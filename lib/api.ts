import { Platform } from "react-native";

import { clearTokens, getTokens, setTokens } from "@/lib/auth";

function resolveApiBase(): string {
  if (Platform.OS === "web") {
    return (
      process.env.EXPO_PUBLIC_API_URL_WEB?.replace(/\/$/, "") ||
      "http://localhost:8000/api/v1"
    );
  }
  return (
    process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "") ||
    "http://192.168.1.8:8000/api/v1"
  );
}

const API_BASE = resolveApiBase();

export type User = {
  id: number;
  email: string;
  is_email_verified?: boolean;
  profile: {
    display_name: string;
    avatar: string | null;
    bio?: string;
    phone?: string;
    timezone?: string;
  };
};

export type Trip = {
  id: number;
  title: string;
  description: string;
  cover_image: string | null;
  my_role: string | null;
  member_count: number;
  status: string;
  visibility: string;
  timezone: string;
  start_date: string | null;
  end_date: string | null;
  base_currency?: string;
  instant_join?: boolean;
};

export type Member = {
  id: number;
  role: string;
  user: { id: number; email: string; display_name: string };
};

export type JoinRequest = {
  id: number;
  status: string;
  message: string;
  trip_title?: string;
  user: { id: number; email: string; display_name: string };
};

export type Invite = {
  id: number;
  code: string;
  invite_url_path: string;
};

export type ItineraryItem = {
  id: number;
  title: string;
  type: string;
  location_name: string;
  description: string;
  start_time: string | null;
  end_time: string | null;
  my_rsvp: string | null;
};

export type ItineraryDay = {
  id: number;
  date: string;
  note: string;
  items: ItineraryItem[];
};

async function refreshAccess(): Promise<string | null> {
  const { refresh } = await getTokens();
  if (!refresh) return null;
  const res = await fetch(`${API_BASE}/auth/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });
  if (!res.ok) {
    await clearTokens();
    return null;
  }
  const data = await res.json();
  await setTokens(data.access, data.refresh || refresh);
  return data.access as string;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  retry = true,
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  const { access } = await getTokens();
  if (access) headers.set("Authorization", `Bearer ${access}`);

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (res.status === 401 && retry) {
    const next = await refreshAccess();
    if (next) return apiFetch<T>(path, options, false);
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(formatMobileApiError(data, res.status));
  }
  return data as T;
}

function formatMobileApiError(data: unknown, status: number): string {
  if (!data || typeof data !== "object") {
    return `Request failed (${status})`;
  }
  const record = data as Record<string, unknown>;
  if ("detail" in record) {
    const detail = record.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) return detail.map(String).join(", ");
  }
  const parts: string[] = [];
  for (const [key, value] of Object.entries(record)) {
    if (Array.isArray(value)) parts.push(`${key}: ${value.map(String).join(", ")}`);
    else if (typeof value === "string") parts.push(`${key}: ${value}`);
  }
  return parts.join("; ") || `Request failed (${status})`;
}

function asList<T>(data: { results: T[] } | T[]): T[] {
  return Array.isArray(data) ? data : data.results;
}

export const api = {
  register: (body: {
    email: string;
    password: string;
    display_name: string;
  }) =>
    apiFetch<{ detail: string }>("/auth/register/", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  login: async (email: string, password: string) => {
    const tokens = await apiFetch<{ access: string; refresh: string }>(
      "/auth/login/",
      { method: "POST", body: JSON.stringify({ email, password }) },
    );
    await setTokens(tokens.access, tokens.refresh);
    return tokens;
  },
  logout: async () => {
    const { refresh } = await getTokens();
    try {
      if (refresh) {
        await apiFetch("/auth/logout/", {
          method: "POST",
          body: JSON.stringify({ refresh }),
        });
      }
    } finally {
      await clearTokens();
    }
  },
  me: () => apiFetch<User>("/me/"),
  updateMe: (body: { profile: { display_name: string } }) =>
    apiFetch<User>("/me/", { method: "PATCH", body: JSON.stringify(body) }),
  listTrips: async (params?: Record<string, string>) => {
    const q = params ? `?${new URLSearchParams(params)}` : "";
    return asList(await apiFetch<{ results: Trip[] } | Trip[]>(`/trips/${q}`));
  },
  getTrip: (id: number) => apiFetch<Trip>(`/trips/${id}/`),
  createTrip: (body: Record<string, unknown>) =>
    apiFetch<Trip>("/trips/", { method: "POST", body: JSON.stringify(body) }),
  updateTrip: (id: number, body: Partial<Trip>) =>
    apiFetch<Trip>(`/trips/${id}/`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  cancelTrip: (id: number) =>
    apiFetch<Trip>(`/trips/${id}/cancel/`, { method: "POST" }),
  leaveTrip: (id: number) =>
    apiFetch<void>(`/trips/${id}/leave/`, { method: "POST" }),
  listMembers: async (id: number) =>
    asList(
      await apiFetch<{ results: Member[] } | Member[]>(`/trips/${id}/members/`),
    ),
  createInvite: (id: number) =>
    apiFetch<Invite>(`/trips/${id}/invites/`, {
      method: "POST",
      body: JSON.stringify({}),
    }),
  redeemInvite: (body: { code?: string; token?: string }) =>
    apiFetch<{ detail: string; trip: Trip }>("/invites/redeem/", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  listJoinRequests: async (id: number) =>
    asList(
      await apiFetch<{ results: JoinRequest[] } | JoinRequest[]>(
        `/trips/${id}/join-requests/`,
      ),
    ),
  approveJoinRequest: (tripId: number, requestId: number) =>
    apiFetch(`/trips/${tripId}/join-requests/${requestId}/approve/`, {
      method: "POST",
    }),
  rejectJoinRequest: (tripId: number, requestId: number) =>
    apiFetch(`/trips/${tripId}/join-requests/${requestId}/reject/`, {
      method: "POST",
    }),
  myJoinRequests: async () =>
    asList(
      await apiFetch<{ results: JoinRequest[] } | JoinRequest[]>(
        "/me/join-requests/",
      ),
    ),
  listDays: async (tripId: number) =>
    asList(
      await apiFetch<{ results: ItineraryDay[] } | ItineraryDay[]>(
        `/trips/${tripId}/itinerary/days/`,
      ),
    ),
  createDay: (tripId: number, body: { date: string; note?: string }) =>
    apiFetch<ItineraryDay>(`/trips/${tripId}/itinerary/days/`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  createItem: (
    tripId: number,
    dayId: number,
    body: {
      title: string;
      type?: string;
      location_name?: string;
      description?: string;
    },
  ) =>
    apiFetch(`/trips/${tripId}/itinerary/days/${dayId}/items/`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  deleteItem: (tripId: number, itemId: number) =>
    apiFetch(`/trips/${tripId}/itinerary/items/${itemId}/`, {
      method: "DELETE",
    }),
  setRsvp: (tripId: number, itemId: number, status: string) =>
    apiFetch(`/trips/${tripId}/itinerary/items/${itemId}/rsvp/`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),

  requestJoin: (id: number, message = "") =>
    apiFetch<{ detail?: string; trip?: Trip }>(`/trips/${id}/join-requests/`, {
      method: "POST",
      body: JSON.stringify({ message }),
    }),

  listExpenses: async (tripId: number) =>
    asList(
      await apiFetch<{ results: Expense[] } | Expense[]>(
        `/trips/${tripId}/expenses/`,
      ),
    ),
  createExpense: (
    tripId: number,
    body: {
      title: string;
      amount_minor: number;
      spent_at: string;
      category?: string;
      share_user_ids?: number[];
    },
  ) =>
    apiFetch<Expense>(`/trips/${tripId}/expenses/`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  deleteExpense: (tripId: number, expenseId: number) =>
    apiFetch(`/trips/${tripId}/expenses/${expenseId}/`, { method: "DELETE" }),
  getBalances: (tripId: number) =>
    apiFetch<TripBalances>(`/trips/${tripId}/balances/`),

  listStays: async (tripId: number) =>
    asList(
      await apiFetch<{ results: Stay[] } | Stay[]>(`/trips/${tripId}/stays/`),
    ),
  createStay: (
    tripId: number,
    body: {
      name: string;
      check_in: string;
      check_out: string;
      address?: string;
      confirmation_code?: string;
      cost_amount_minor?: number | null;
    },
  ) =>
    apiFetch<Stay>(`/trips/${tripId}/stays/`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  deleteStay: (tripId: number, stayId: number) =>
    apiFetch(`/trips/${tripId}/stays/${stayId}/`, { method: "DELETE" }),

  listDocuments: async (tripId: number) =>
    asList(
      await apiFetch<{ results: TripDocument[] } | TripDocument[]>(
        `/trips/${tripId}/documents/`,
      ),
    ),
  deleteDocument: (tripId: number, documentId: number) =>
    apiFetch(`/trips/${tripId}/documents/${documentId}/`, {
      method: "DELETE",
    }),

  listPhotos: async (tripId: number) =>
    asList(
      await apiFetch<{ results: TripPhoto[] } | TripPhoto[]>(
        `/trips/${tripId}/photos/`,
      ),
    ),
  deletePhoto: (tripId: number, photoId: number) =>
    apiFetch(`/trips/${tripId}/photos/${photoId}/`, { method: "DELETE" }),

  listNotifications: async () =>
    asList(
      await apiFetch<{ results: AppNotification[] } | AppNotification[]>(
        "/notifications/",
      ),
    ),
  unreadCount: () =>
    apiFetch<{ unread: number }>("/notifications/unread-count/"),
  markAllRead: () =>
    apiFetch("/notifications/mark-all-read/", { method: "POST" }),
};

export type Expense = {
  id: number;
  title: string;
  amount_minor: number;
  currency: string;
  category: string;
  spent_at: string;
  paid_by: { id: number; display_name: string; email: string };
  shares?: Array<{
    id: number;
    user: { id: number; display_name: string; email: string };
    share_minor: number;
  }>;
};

export type TripBalances = {
  currency: string;
  total_spent_minor?: number;
  balances: Array<{
    user_id: number;
    display_name: string;
    paid_minor?: number;
    owed_minor?: number;
    net_minor: number;
  }>;
  settle_up: Array<{
    from_display_name: string;
    to_display_name: string;
    amount_minor: number;
    currency: string;
  }>;
};

export type TripPhoto = {
  id: number;
  image_url: string;
  caption: string;
};

export type Stay = {
  id: number;
  name: string;
  address: string;
  check_in: string;
  check_out: string;
  confirmation_code: string;
  cost_amount_minor: number | null;
  cost_currency: string;
};

export type TripDocument = {
  id: number;
  title: string;
  category: string;
  file_url: string;
};

export type AppNotification = {
  id: number;
  title: string;
  body: string;
  is_read: boolean;
  trip_id: number | null;
  created_at: string;
};

export function formatMoney(amountMinor: number, currency = "INR") {
  return `${currency} ${(amountMinor / 100).toFixed(2)}`;
}
