import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Field, Heading, PrimaryButton, Subtext } from "@/components/ui";
import { colors } from "@/constants/theme";
import { api } from "@/lib/api";

export default function JoinScreen() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onJoin() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await api.redeemInvite({ code: code.trim().toUpperCase() });
      setMsg(res.detail);
      router.replace(`/trip/${res.trip.id}`);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Could not join");
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.container}>
      <Heading>Join with code</Heading>
      <Subtext>
        Enter the 6-character invite code from your trip admin.
      </Subtext>
      <View style={{ marginTop: 24 }}>
        <Field
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={6}
          placeholder="ABC123"
          value={code}
          onChangeText={setCode}
          style={styles.code}
        />
      </View>
      {msg ? <Text style={styles.msg}>{msg}</Text> : null}
      <View style={{ marginTop: 16 }}>
        <PrimaryButton
          label="Join trip"
          onPress={onJoin}
          busy={busy}
          disabled={code.trim().length < 4}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream, padding: 20 },
  code: {
    letterSpacing: 8,
    textAlign: "center",
    fontSize: 22,
    fontWeight: "700",
  },
  msg: { marginTop: 12, color: colors.slate, fontWeight: "600" },
});
