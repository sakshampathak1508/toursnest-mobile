import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

import { colors } from "@/constants/theme";
import { getTokens } from "@/lib/auth";

const queryClient = new QueryClient();

const PUBLIC = new Set(["login", "signup"]);

function AuthGate({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    getTokens()
      .then(({ access }) => {
        if (!cancelled) {
          setAuthed(!!access);
          setReady(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAuthed(false);
          setReady(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [segments.join("/")]);

  useEffect(() => {
    if (!ready) return;
    const root = segments[0] as string | undefined;
    const isPublic = !!root && PUBLIC.has(root);
    if (!authed && !isPublic) router.replace("/login");
    if (authed && isPublic) router.replace("/(tabs)");
  }, [ready, authed, segments, router]);

  if (!ready) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.cream,
        }}
      >
        <ActivityIndicator color={colors.ocean} />
      </View>
    );
  }
  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="dark" />
      <AuthGate>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.cream },
            headerTintColor: colors.oceanNavy,
            headerTitleStyle: { fontWeight: "700" },
            contentStyle: { backgroundColor: colors.cream },
          }}
        >
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="signup" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="trip/[id]"
            options={{ title: "Trip", headerBackTitle: "Back" }}
          />
          <Stack.Screen
            name="create-trip"
            options={{ title: "New trip", presentation: "modal" }}
          />
          <Stack.Screen
            name="join"
            options={{ title: "Join trip", presentation: "modal" }}
          />
        </Stack>
      </AuthGate>
    </QueryClientProvider>
  );
}
