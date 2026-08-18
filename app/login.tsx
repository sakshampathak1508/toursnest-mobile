import { useRouter } from "expo-router";
import { useState } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { Field, PrimaryButton, Subtext } from "@/components/ui";
import { colors } from "@/constants/theme";
import { api } from "@/lib/api";

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@toursnest.test");
  const [password, setPassword] = useState("AdminPass123!");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onLogin() {
    setBusy(true);
    setError(null);
    try {
      await api.login(email.trim(), password);
      router.replace("/(tabs)");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.root}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>GROUP TRIP OS</Text>
          <Text style={styles.brand}>Tours Nest</Text>
          <Text style={styles.heroSub}>
            Plan together on the go — trips, itineraries, and invites in one
            place.
          </Text>
        </View>

        <Field
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
        />
        <Field
          secureTextEntry
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          style={{ marginTop: 12 }}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={{ marginTop: 16 }}>
          <PrimaryButton label="Log in" onPress={onLogin} busy={busy} />
        </View>
        <Pressable onPress={() => router.push("/signup")} style={styles.linkRow}>
          <Text style={styles.link}>New here? Create an account</Text>
        </Pressable>
        <Subtext>
          Demo: admin@toursnest.test / AdminPass123!
        </Subtext>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  content: { flexGrow: 1, justifyContent: "center", padding: 24, gap: 0 },
  hero: {
    backgroundColor: colors.oceanNavy,
    borderRadius: 28,
    padding: 28,
    marginBottom: 28,
  },
  eyebrow: {
    color: colors.coralHot,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 12,
  },
  brand: {
    fontSize: 42,
    fontWeight: "800",
    color: colors.cream,
    letterSpacing: -1,
  },
  heroSub: {
    marginTop: 12,
    color: "rgba(246,241,232,0.72)",
    fontSize: 15,
    lineHeight: 22,
  },
  error: { color: colors.danger, marginTop: 10, fontWeight: "600" },
  linkRow: { marginTop: 20, alignItems: "center", marginBottom: 16 },
  link: { color: colors.ocean, fontWeight: "700" },
});
