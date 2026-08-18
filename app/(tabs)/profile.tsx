import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  Field,
  Heading,
  PrimaryButton,
  SecondaryButton,
  Subtext,
} from "@/components/ui";
import { colors } from "@/constants/theme";
import { api } from "@/lib/api";
import { clearTokens } from "@/lib/auth";

export default function ProfileScreen() {
  const router = useRouter();
  const meQuery = useQuery({ queryKey: ["me"], queryFn: () => api.me() });
  const pendingQuery = useQuery({
    queryKey: ["my-join-requests"],
    queryFn: () => api.myJoinRequests(),
  });
  const notifQuery = useQuery({
    queryKey: ["notifications"],
    queryFn: () => api.listNotifications(),
  });

  const [name, setName] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (meQuery.data) setName(meQuery.data.profile?.display_name || "");
  }, [meQuery.data]);

  async function save() {
    setBusy(true);
    setMsg(null);
    try {
      await api.updateMe({ profile: { display_name: name.trim() } });
      await meQuery.refetch();
      setMsg("Saved");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Could not save");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await api.logout().catch(() => clearTokens());
    router.replace("/login");
  }

  if (meQuery.isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.ocean} />
      </View>
    );
  }

  const me = meQuery.data;

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>ACCOUNT</Text>
      <Heading>Profile</Heading>
      <Subtext>{me?.email}</Subtext>

      <View style={styles.card}>
        <Text style={styles.label}>Display name</Text>
        <Field value={name} onChangeText={setName} placeholder="Your name" />
        {msg ? <Text style={styles.msg}>{msg}</Text> : null}
        <View style={{ marginTop: 12 }}>
          <PrimaryButton label="Save profile" onPress={save} busy={busy} />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>Notifications</Text>
        {(notifQuery.data || []).length === 0 ? (
          <Subtext>No notifications yet.</Subtext>
        ) : (
          <>
            {(notifQuery.data || []).slice(0, 8).map((n) => (
              <Text
                key={n.id}
                style={[styles.pending, !n.is_read && { fontWeight: "700", color: colors.ocean }]}
              >
                {n.title}
              </Text>
            ))}
            <View style={{ marginTop: 8 }}>
              <SecondaryButton
                label="Mark all read"
                onPress={async () => {
                  await api.markAllRead();
                  notifQuery.refetch();
                }}
              />
            </View>
          </>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>Pending join requests</Text>
        {(pendingQuery.data || []).length === 0 ? (
          <Subtext>None pending.</Subtext>
        ) : (
          (pendingQuery.data || []).map((jr) => (
            <Text key={jr.id} style={styles.pending}>
              {jr.trip_title || "Trip"} — {jr.status}
            </Text>
          ))
        )}
      </View>

      <SecondaryButton label="Log out" onPress={logout} danger />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream, padding: 16, gap: 16 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  eyebrow: {
    color: colors.coral,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  card: {
    backgroundColor: colors.creamElev,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(12,18,34,0.08)",
    gap: 8,
  },
  label: { fontWeight: "700", color: colors.night, marginBottom: 4 },
  section: { fontWeight: "800", fontSize: 16, color: colors.night },
  msg: { color: colors.success, fontWeight: "600", marginTop: 4 },
  pending: { color: colors.slate, marginTop: 6 },
});
