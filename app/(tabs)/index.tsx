import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Badge, Card, Heading, PrimaryButton, SecondaryButton, Subtext } from "@/components/ui";
import { colors } from "@/constants/theme";
import { api, type Trip } from "@/lib/api";

function TripCard({ trip, onPress }: { trip: Trip; onPress: () => void }) {
  return (
    <Pressable onPress={onPress}>
      <Card>
        {trip.cover_image ? (
          <Image source={{ uri: trip.cover_image }} style={styles.cover} />
        ) : (
          <View style={[styles.cover, styles.coverFallback]} />
        )}
        <View style={styles.cardBody}>
          <View style={styles.row}>
            <Text style={styles.title} numberOfLines={1}>
              {trip.title}
            </Text>
            <Badge label={trip.my_role || trip.status} tone="ember" />
          </View>
          <Text style={styles.meta}>
            {trip.member_count} members · {trip.visibility} · {trip.status}
          </Text>
        </View>
      </Card>
    </Pressable>
  );
}

export default function MyTripsScreen() {
  const router = useRouter();
  const tripsQuery = useQuery({
    queryKey: ["trips"],
    queryFn: () => api.listTrips(),
  });

  const created = (tripsQuery.data || []).filter((t) => t.my_role === "admin");
  const joined = (tripsQuery.data || []).filter((t) => t.my_role !== "admin");

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.eyebrow}>WORKSPACE</Text>
          <Heading>My Trips</Heading>
        </View>
      </View>

      <View style={styles.actions}>
        <View style={{ flex: 1 }}>
          <PrimaryButton
            label="Create trip"
            onPress={() => router.push("/create-trip")}
          />
        </View>
        <View style={{ flex: 1 }}>
          <SecondaryButton
            label="Join with code"
            onPress={() => router.push("/join")}
          />
        </View>
      </View>

      {tripsQuery.isLoading ? (
        <ActivityIndicator color={colors.ocean} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={[
            {
              kind: "section" as const,
              key: "created",
              title: "Created",
              empty: created.length === 0,
            },
            ...created.map((t) => ({
              kind: "trip" as const,
              key: `c-${t.id}`,
              trip: t,
            })),
            {
              kind: "section" as const,
              key: "joined",
              title: "Joined",
              empty: joined.length === 0,
            },
            ...joined.map((t) => ({
              kind: "trip" as const,
              key: `j-${t.id}`,
              trip: t,
            })),
          ]}
          keyExtractor={(item) => item.key}
          contentContainerStyle={{ paddingBottom: 48, gap: 12 }}
          renderItem={({ item }) => {
            if (item.kind === "section") {
              return (
                <View style={{ marginTop: 12 }}>
                  <Text style={styles.section}>{item.title}</Text>
                  {item.empty ? (
                    <Subtext>
                      {item.key === "created"
                        ? "No trips yet — create your first adventure."
                        : "Join with an invite code or explore public trips."}
                    </Subtext>
                  ) : null}
                </View>
              );
            }
            return (
              <TripCard
                trip={item.trip}
                onPress={() => router.push(`/trip/${item.trip.id}`)}
              />
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream, padding: 16 },
  header: { flexDirection: "row", alignItems: "flex-end", marginBottom: 16 },
  eyebrow: {
    color: colors.coral,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  actions: { flexDirection: "row", gap: 10, marginBottom: 8 },
  section: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.oceanNavy,
    marginBottom: 8,
  },
  cover: { width: "100%", height: 150 },
  coverFallback: { backgroundColor: colors.oceanNavy },
  cardBody: { padding: 14 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  title: { flex: 1, fontSize: 18, fontWeight: "800", color: colors.oceanNavy },
  meta: { marginTop: 6, color: colors.slate, fontSize: 13 },
});
