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

import { Badge, Card, Heading, SecondaryButton, Subtext } from "@/components/ui";
import { colors } from "@/constants/theme";
import { api } from "@/lib/api";

export default function ExploreScreen() {
  const router = useRouter();
  const tripsQuery = useQuery({
    queryKey: ["public-trips"],
    queryFn: () => api.listTrips({ visibility: "public" }),
  });

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>DISCOVER</Text>
      <Heading>Explore</Heading>
      <Subtext>
        Public trips anyone can find. Have a private invite? Redeem a code.
      </Subtext>

      <View style={{ marginTop: 16, marginBottom: 8 }}>
        <SecondaryButton
          label="Join with invite code"
          onPress={() => router.push("/join")}
        />
      </View>

      {tripsQuery.isLoading ? (
        <ActivityIndicator color={colors.ocean} style={{ marginTop: 32 }} />
      ) : (
        <FlatList
          data={tripsQuery.data || []}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ paddingBottom: 40, gap: 12, marginTop: 8 }}
          ListEmptyComponent={
            <Subtext>No public trips yet. Create one and set it public.</Subtext>
          }
          renderItem={({ item }) => (
            <Pressable onPress={() => router.push(`/trip/${item.id}`)}>
              <Card>
                {item.cover_image ? (
                  <Image source={{ uri: item.cover_image }} style={styles.cover} />
                ) : (
                  <View style={[styles.cover, styles.fallback]} />
                )}
                <View style={styles.body}>
                  <View style={styles.row}>
                    <Text style={styles.title}>{item.title}</Text>
                    <Badge label="public" tone="glacier" />
                  </View>
                  <Text style={styles.meta} numberOfLines={2}>
                    {item.description || "A public adventure looking for crew."}
                  </Text>
                  <Text style={styles.meta}>
                    {item.member_count} members · {item.status}
                  </Text>
                </View>
              </Card>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream, padding: 16 },
  eyebrow: {
    color: colors.coral,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  cover: { width: "100%", height: 140 },
  fallback: { backgroundColor: colors.nightMist },
  body: { padding: 14 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  title: { flex: 1, fontSize: 18, fontWeight: "800", color: colors.night },
  meta: { marginTop: 6, color: colors.slate, fontSize: 13 },
});
