import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  Badge,
  Field,
  PrimaryButton,
  SecondaryButton,
  Subtext,
} from "@/components/ui";
import { colors, radii } from "@/constants/theme";
import { api, formatMoney } from "@/lib/api";

type Tab = "overview" | "itinerary" | "expenses" | "stays" | "photos" | "docs";

function canBrowsePublicContent(trip: {
  visibility: string;
  status: string;
  my_role: string | null;
}) {
  if (trip.my_role) return true;
  return (
    trip.visibility === "public" &&
    (trip.status === "published" || trip.status === "ongoing")
  );
}

export default function TripScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const tripId = Number(id);
  const qc = useQueryClient();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const [inviteInfo, setInviteInfo] = useState<string | null>(null);
  const [dayDate, setDayDate] = useState("");
  const [itemTitle, setItemTitle] = useState("");
  const [selectedDayId, setSelectedDayId] = useState<number | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [expenseTitle, setExpenseTitle] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [stayName, setStayName] = useState("");
  const [stayIn, setStayIn] = useState("");
  const [stayOut, setStayOut] = useState("");

  const tripQuery = useQuery({
    queryKey: ["trip", tripId],
    queryFn: () => api.getTrip(tripId),
    enabled: Number.isFinite(tripId),
  });
  const membersQuery = useQuery({
    queryKey: ["members", tripId],
    queryFn: () => api.listMembers(tripId),
    enabled: Number.isFinite(tripId) && !!tripQuery.data?.my_role,
  });
  const daysQuery = useQuery({
    queryKey: ["days", tripId],
    queryFn: () => api.listDays(tripId),
    enabled:
      Number.isFinite(tripId) &&
      !!tripQuery.data &&
      canBrowsePublicContent(tripQuery.data),
  });
  const expensesQuery = useQuery({
    queryKey: ["expenses", tripId],
    queryFn: () => api.listExpenses(tripId),
    enabled:
      Number.isFinite(tripId) &&
      tab === "expenses" &&
      !!tripQuery.data &&
      canBrowsePublicContent(tripQuery.data),
  });
  const balancesQuery = useQuery({
    queryKey: ["balances", tripId],
    queryFn: () => api.getBalances(tripId),
    enabled:
      Number.isFinite(tripId) &&
      tab === "expenses" &&
      !!tripQuery.data &&
      canBrowsePublicContent(tripQuery.data),
  });
  const staysQuery = useQuery({
    queryKey: ["stays", tripId],
    queryFn: () => api.listStays(tripId),
    enabled:
      Number.isFinite(tripId) &&
      tab === "stays" &&
      !!tripQuery.data &&
      canBrowsePublicContent(tripQuery.data),
  });
  const photosQuery = useQuery({
    queryKey: ["photos", tripId],
    queryFn: () => api.listPhotos(tripId),
    enabled:
      Number.isFinite(tripId) &&
      tab === "photos" &&
      !!tripQuery.data &&
      canBrowsePublicContent(tripQuery.data),
  });
  const docsQuery = useQuery({
    queryKey: ["docs", tripId],
    queryFn: () => api.listDocuments(tripId),
    enabled: Number.isFinite(tripId) && tab === "docs" && !!tripQuery.data?.my_role,
  });

  const canModerate =
    tripQuery.data?.my_role === "admin" ||
    tripQuery.data?.my_role === "co_admin";
  const isAdmin = tripQuery.data?.my_role === "admin";
  const isMember = !!tripQuery.data?.my_role;

  const joinRequestsQuery = useQuery({
    queryKey: ["join-requests", tripId],
    queryFn: () => api.listJoinRequests(tripId),
    enabled: Number.isFinite(tripId) && canModerate,
  });

  const inviteMutation = useMutation({
    mutationFn: () => api.createInvite(tripId),
    onSuccess: (invite) => setInviteInfo(`Invite code: ${invite.code}`),
  });

  if (tripQuery.isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.ocean} />
      </View>
    );
  }

  const trip = tripQuery.data;
  if (!trip) {
    return (
      <View style={styles.center}>
        <Text>Trip not found</Text>
      </View>
    );
  }

  const activeDayId = selectedDayId ?? daysQuery.data?.[0]?.id ?? null;
  const currency = trip.base_currency || "INR";

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 48 }}
    >
      {trip.cover_image ? (
        <Image source={{ uri: trip.cover_image }} style={styles.cover} />
      ) : (
        <View style={[styles.cover, styles.coverFallback]} />
      )}

      <View style={styles.body}>
        <Text style={styles.title}>{trip.title}</Text>
        <View style={styles.badges}>
          <Badge label={trip.status} />
          <Badge label={trip.visibility} tone="glacier" />
          <Badge label={trip.my_role || "visitor"} tone="ember" />
        </View>
        <Text style={styles.meta}>
          {trip.member_count} members
          {trip.start_date ? ` · ${trip.start_date}` : ""}
          {trip.end_date ? ` → ${trip.end_date}` : ""}
        </Text>
        <Text style={styles.description}>
          {trip.description || "No description yet."}
        </Text>

        {!isMember && trip.visibility === "public" && (
          <View style={{ marginTop: 12 }}>
            <PrimaryButton
              label={trip.instant_join ? "Join trip" : "Request to join"}
              onPress={async () => {
                try {
                  const res = await api.requestJoin(tripId, "I'd like to join!");
                  if (res.trip) {
                    qc.invalidateQueries({ queryKey: ["trip", tripId] });
                  } else {
                    setMsg("Join request sent.");
                  }
                } catch (err) {
                  setMsg(err instanceof Error ? err.message : "Join failed");
                }
              }}
            />
          </View>
        )}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.tabs}
          contentContainerStyle={{ gap: 4 }}
        >
          {(
            [
              ["overview", "Overview"],
              ["itinerary", "Itinerary"],
              ["expenses", "Expenses"],
              ["stays", "Stays"],
              ["photos", "Photos"],
              ["docs", "Docs"],
            ] as const
          ).map(([key, label]) => (
            <Pressable
              key={key}
              onPress={() => setTab(key)}
              style={[styles.tab, tab === key && styles.tabOn]}
            >
              <Text style={[styles.tabText, tab === key && styles.tabTextOn]}>
                {label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {msg ? <Text style={styles.invite}>{msg}</Text> : null}

        {tab === "overview" && (
          <View style={{ gap: 16 }}>
            {isAdmin && (
              <View style={styles.actions}>
                <PrimaryButton
                  label="Create invite"
                  onPress={() => inviteMutation.mutate()}
                  busy={inviteMutation.isPending}
                />
                {trip.status !== "cancelled" && (
                  <SecondaryButton
                    label="Cancel trip"
                    danger
                    onPress={async () => {
                      await api.cancelTrip(tripId);
                      qc.invalidateQueries({ queryKey: ["trip", tripId] });
                    }}
                  />
                )}
              </View>
            )}
            {inviteInfo ? <Text style={styles.invite}>{inviteInfo}</Text> : null}

            {!isAdmin && trip.my_role && (
              <SecondaryButton
                label="Leave trip"
                danger
                onPress={async () => {
                  await api.leaveTrip(tripId);
                  router.replace("/(tabs)");
                }}
              />
            )}

            <Text style={styles.section}>Members</Text>
            {!isMember ? (
              <Subtext>
                Join to see members. Itinerary, stays, expenses, and photos are
                open on public trips.
              </Subtext>
            ) : (
              (membersQuery.data || []).map((m) => (
              <View key={m.id} style={styles.memberRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.memberName}>
                    {m.user.display_name || m.user.email}
                  </Text>
                  <Text style={styles.memberEmail}>{m.user.email}</Text>
                </View>
                <Badge label={m.role} />
              </View>
              ))
            )}

            {canModerate && (
              <>
                <Text style={styles.section}>Join requests</Text>
                {(joinRequestsQuery.data || []).length === 0 ? (
                  <Subtext>No pending requests.</Subtext>
                ) : (
                  (joinRequestsQuery.data || []).map((jr) => (
                    <View key={jr.id} style={styles.requestCard}>
                      <Text style={styles.memberName}>
                        {jr.user.display_name || jr.user.email}
                      </Text>
                      <View style={styles.actions}>
                        <PrimaryButton
                          label="Approve"
                          onPress={async () => {
                            await api.approveJoinRequest(tripId, jr.id);
                            joinRequestsQuery.refetch();
                            membersQuery.refetch();
                          }}
                        />
                        <SecondaryButton
                          label="Reject"
                          onPress={async () => {
                            await api.rejectJoinRequest(tripId, jr.id);
                            joinRequestsQuery.refetch();
                          }}
                        />
                      </View>
                    </View>
                  ))
                )}
              </>
            )}
          </View>
        )}

        {tab === "itinerary" && (
          <View style={{ gap: 14 }}>
            {canModerate && (
              <View style={styles.editor}>
                <Text style={styles.section}>Add day</Text>
                <Field
                  placeholder="YYYY-MM-DD"
                  value={dayDate}
                  onChangeText={setDayDate}
                  autoCapitalize="none"
                />
                <View style={{ marginTop: 10 }}>
                  <PrimaryButton
                    label="Add day"
                    onPress={async () => {
                      setMsg(null);
                      try {
                        await api.createDay(tripId, { date: dayDate.trim() });
                        setDayDate("");
                        daysQuery.refetch();
                      } catch (err) {
                        setMsg(
                          err instanceof Error ? err.message : "Failed to add day",
                        );
                      }
                    }}
                    disabled={dayDate.trim().length < 8}
                  />
                </View>
                <Text style={[styles.section, { marginTop: 16 }]}>Add item</Text>
                <Field
                  placeholder="Activity title"
                  value={itemTitle}
                  onChangeText={setItemTitle}
                />
                <View style={{ marginTop: 10 }}>
                  <PrimaryButton
                    label="Add item"
                    onPress={async () => {
                      if (!activeDayId) return;
                      await api.createItem(tripId, activeDayId, {
                        title: itemTitle.trim(),
                        type: "activity",
                      });
                      setItemTitle("");
                      daysQuery.refetch();
                    }}
                    disabled={!activeDayId || !itemTitle.trim()}
                  />
                </View>
              </View>
            )}
            {(daysQuery.data || []).map((day) => (
              <View key={day.id} style={styles.dayCard}>
                <Pressable onPress={() => setSelectedDayId(day.id)}>
                  <Text style={styles.dayTitle}>
                    {day.date}
                    {activeDayId === day.id ? " · selected" : ""}
                  </Text>
                  {day.note ? <Subtext>{day.note}</Subtext> : null}
                </Pressable>
                {(day.items || []).map((item) => (
                  <View key={item.id} style={styles.itemRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.memberName}>{item.title}</Text>
                      <Text style={styles.memberEmail}>{item.type}</Text>
                    </View>
                    {isMember && (
                      <Pressable
                        style={[
                          styles.rsvp,
                          item.my_rsvp === "going" && styles.rsvpActive,
                        ]}
                        onPress={() =>
                          api
                            .setRsvp(tripId, item.id, "going")
                            .then(() => daysQuery.refetch())
                        }
                      >
                        <Text
                          style={{
                            color:
                              item.my_rsvp === "going" ? "#fff" : colors.oceanNavy,
                            fontWeight: "700",
                            fontSize: 12,
                          }}
                        >
                          Going
                        </Text>
                      </Pressable>
                    )}
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}

        {tab === "expenses" && (
          <View style={{ gap: 14 }}>
            <Text style={styles.section}>Trip total</Text>
            <Text style={styles.total}>
              {formatMoney(balancesQuery.data?.total_spent_minor || 0, currency)}
            </Text>
            <Text style={styles.meta}>
              Avg / person{" "}
              {formatMoney(
                Math.round(
                  (balancesQuery.data?.total_spent_minor || 0) /
                    Math.max(balancesQuery.data?.balances?.length || 1, 1),
                ),
                currency,
              )}
            </Text>

            <Text style={styles.section}>Balances</Text>
            {(balancesQuery.data?.balances || []).map((b) => (
              <View key={b.user_id} style={styles.memberRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.memberName}>{b.display_name}</Text>
                  {b.paid_minor != null && (
                    <Text style={styles.memberEmail}>
                      paid {formatMoney(b.paid_minor, currency)} · owed{" "}
                      {formatMoney(b.owed_minor || 0, currency)}
                    </Text>
                  )}
                </View>
                <Text
                  style={{
                    fontWeight: "700",
                    color: b.net_minor >= 0 ? colors.success : colors.coral,
                  }}
                >
                  {b.net_minor >= 0 ? "+" : "-"}
                  {formatMoney(Math.abs(b.net_minor), currency)}
                </Text>
              </View>
            ))}
            {(balancesQuery.data?.settle_up || []).map((s, i) => (
              <Text key={i} style={styles.meta}>
                {s.from_display_name} → {s.to_display_name}:{" "}
                {formatMoney(s.amount_minor, s.currency)}
              </Text>
            ))}

            {canModerate ? (
              <>
                <Text style={styles.section}>Add expense</Text>
                <Field
                  placeholder="Title"
                  value={expenseTitle}
                  onChangeText={setExpenseTitle}
                />
                <Field
                  placeholder="Amount (e.g. 1200)"
                  value={expenseAmount}
                  onChangeText={setExpenseAmount}
                  keyboardType="decimal-pad"
                  style={{ marginTop: 8 }}
                />
                <PrimaryButton
                  label="Add (split equally)"
                  onPress={async () => {
                    const minor = Math.round(Number(expenseAmount) * 100);
                    if (!expenseTitle.trim() || !minor) return;
                    await api.createExpense(tripId, {
                      title: expenseTitle.trim(),
                      amount_minor: minor,
                      spent_at: new Date().toISOString().slice(0, 10),
                      share_user_ids: (membersQuery.data || []).map(
                        (m) => m.user.id,
                      ),
                    });
                    setExpenseTitle("");
                    setExpenseAmount("");
                    expensesQuery.refetch();
                    balancesQuery.refetch();
                  }}
                />
              </>
            ) : (
              <Subtext>Only admins can add or edit expenses.</Subtext>
            )}
            {(expensesQuery.data || []).map((e) => (
              <View key={e.id} style={styles.requestCard}>
                <Text style={styles.memberName}>{e.title}</Text>
                <Text style={styles.meta}>
                  {formatMoney(e.amount_minor, e.currency)} ·{" "}
                  {e.paid_by.display_name || e.paid_by.email}
                </Text>
                {(e.shares || []).map((s) => (
                  <Text key={s.id} style={styles.memberEmail}>
                    {s.user.display_name || s.user.email}:{" "}
                    {formatMoney(s.share_minor, e.currency)}
                  </Text>
                ))}
                {canModerate && (
                  <SecondaryButton
                    label="Delete"
                    danger
                    onPress={async () => {
                      await api.deleteExpense(tripId, e.id);
                      expensesQuery.refetch();
                      balancesQuery.refetch();
                    }}
                  />
                )}
              </View>
            ))}
          </View>
        )}

        {tab === "stays" && (
          <View style={{ gap: 14 }}>
            {canModerate && (
              <View style={styles.editor}>
                <Text style={styles.section}>Add stay</Text>
                <Field placeholder="Name" value={stayName} onChangeText={setStayName} />
                <Field
                  placeholder="Check-in YYYY-MM-DD"
                  value={stayIn}
                  onChangeText={setStayIn}
                  style={{ marginTop: 8 }}
                />
                <Field
                  placeholder="Check-out YYYY-MM-DD"
                  value={stayOut}
                  onChangeText={setStayOut}
                  style={{ marginTop: 8 }}
                />
                <View style={{ marginTop: 10 }}>
                  <PrimaryButton
                    label="Save stay"
                    onPress={async () => {
                      await api.createStay(tripId, {
                        name: stayName.trim(),
                        check_in: stayIn.trim(),
                        check_out: stayOut.trim(),
                      });
                      setStayName("");
                      setStayIn("");
                      setStayOut("");
                      staysQuery.refetch();
                    }}
                    disabled={!stayName.trim() || !stayIn || !stayOut}
                  />
                </View>
              </View>
            )}
            {(staysQuery.data || []).length === 0 ? (
              <Subtext>No stays yet.</Subtext>
            ) : (
              (staysQuery.data || []).map((s) => (
                <View key={s.id} style={styles.requestCard}>
                  <Text style={styles.memberName}>{s.name}</Text>
                  <Text style={styles.meta}>
                    {s.check_in} → {s.check_out}
                    {s.confirmation_code ? ` · ${s.confirmation_code}` : ""}
                  </Text>
                  {s.cost_amount_minor != null && (
                    <Text style={styles.meta}>
                      {formatMoney(s.cost_amount_minor, s.cost_currency || currency)}
                    </Text>
                  )}
                </View>
              ))
            )}
          </View>
        )}

        {tab === "photos" && (
          <View style={{ gap: 12 }}>
            <Subtext>
              Photos are visible on public trips. Admins can upload from the web
              app.
            </Subtext>
            {(photosQuery.data || []).length === 0 ? (
              <Subtext>No photos yet.</Subtext>
            ) : (
              <View style={styles.photoGrid}>
                {(photosQuery.data || []).map((p) => (
                  <View key={p.id} style={styles.photoCell}>
                    <Image source={{ uri: p.image_url }} style={styles.photo} />
                    {p.caption ? (
                      <Text style={styles.photoCaption} numberOfLines={1}>
                        {p.caption}
                      </Text>
                    ) : null}
                    {canModerate && (
                      <SecondaryButton
                        label="Remove"
                        danger
                        onPress={async () => {
                          await api.deletePhoto(tripId, p.id);
                          photosQuery.refetch();
                        }}
                      />
                    )}
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        {tab === "docs" && (
          <View style={{ gap: 14 }}>
            <Subtext>
              Upload documents from the web app for now. You can open shared
              files here.
            </Subtext>
            {(docsQuery.data || []).length === 0 ? (
              <Subtext>No documents yet.</Subtext>
            ) : (
              (docsQuery.data || []).map((d) => (
                <Pressable
                  key={d.id}
                  style={styles.requestCard}
                  onPress={() => Linking.openURL(d.file_url)}
                >
                  <Text style={styles.memberName}>{d.title}</Text>
                  <Text style={styles.meta}>{d.category} · tap to open</Text>
                </Pressable>
              ))
            )}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cream,
  },
  cover: { width: "100%", height: 180 },
  coverFallback: { backgroundColor: colors.oceanNavy },
  body: { padding: 16 },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: colors.oceanNavy,
    letterSpacing: -0.5,
  },
  badges: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  meta: { marginTop: 8, color: colors.slate, fontSize: 13 },
  description: {
    marginTop: 12,
    color: colors.stoneDeep,
    fontSize: 15,
    lineHeight: 22,
  },
  tabs: { marginTop: 20, marginBottom: 8 },
  tab: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabOn: { borderBottomColor: colors.ocean },
  tabText: { fontWeight: "700", color: colors.stoneSoft, textTransform: "capitalize" },
  tabTextOn: { color: colors.ocean },
  section: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color: colors.stone,
  },
  total: {
    fontSize: 32,
    fontWeight: "700",
    color: colors.oceanNavy,
    letterSpacing: -0.8,
  },
  photoGrid: { gap: 12 },
  photoCell: { gap: 6 },
  photo: {
    width: "100%",
    height: 180,
    borderRadius: radii.md,
    backgroundColor: colors.creamMute,
  },
  photoCaption: { color: colors.stone, fontSize: 12 },
  actions: { gap: 10 },
  invite: {
    marginTop: 8,
    color: colors.ocean,
    fontWeight: "600",
  },
  memberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.creamElev,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "rgba(11,79,108,0.08)",
  },
  memberName: { fontWeight: "700", color: colors.oceanNavy },
  memberEmail: { color: colors.slate, fontSize: 12, marginTop: 2 },
  requestCard: {
    backgroundColor: colors.creamElev,
    borderRadius: 16,
    padding: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: "rgba(11,79,108,0.08)",
  },
  editor: {
    backgroundColor: colors.creamMute,
    borderRadius: 16,
    padding: 14,
  },
  dayCard: {
    backgroundColor: colors.creamElev,
    borderRadius: 16,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: "rgba(11,79,108,0.08)",
  },
  dayTitle: { fontWeight: "800", color: colors.oceanNavy, fontSize: 16 },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.creamMute,
  },
  rsvp: {
    backgroundColor: colors.creamMute,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  rsvpActive: { backgroundColor: colors.ocean },
});
