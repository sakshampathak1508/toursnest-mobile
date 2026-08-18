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

import { Field, Heading, PrimaryButton, Subtext } from "@/components/ui";
import { colors } from "@/constants/theme";
import { api } from "@/lib/api";

export default function SignupScreen() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSignup() {
    setBusy(true);
    setError(null);
    try {
      await api.register({
        email: email.trim(),
        password,
        display_name: displayName.trim() || email.trim(),
      });
      setDone(true);
      setTimeout(() => router.replace("/login"), 1400);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signup failed");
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
        <Heading>Join the crew</Heading>
        <Subtext>Create an account to plan and join group trips.</Subtext>

        {done ? (
          <View style={styles.success}>
            <Text style={styles.successText}>
              Account created. Check your email, then log in.
            </Text>
          </View>
        ) : (
          <View style={{ marginTop: 24, gap: 12 }}>
            <Field
              placeholder="Display name"
              value={displayName}
              onChangeText={setDisplayName}
            />
            <Field
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
            />
            <Field
              secureTextEntry
              placeholder="Password (min 8)"
              value={password}
              onChangeText={setPassword}
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <PrimaryButton
              label="Create account"
              onPress={onSignup}
              busy={busy}
              disabled={password.length < 8 || !email.trim()}
            />
          </View>
        )}

        <Pressable onPress={() => router.replace("/login")} style={styles.linkRow}>
          <Text style={styles.link}>Already have an account? Log in</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  content: { flexGrow: 1, justifyContent: "center", padding: 24 },
  error: { color: colors.danger, fontWeight: "600" },
  success: {
    marginTop: 24,
    backgroundColor: "rgba(232,93,4,0.12)",
    borderRadius: 16,
    padding: 16,
  },
  successText: { color: colors.ocean, fontWeight: "600" },
  linkRow: { marginTop: 24, alignItems: "center" },
  link: { color: colors.coral, fontWeight: "700" },
});
