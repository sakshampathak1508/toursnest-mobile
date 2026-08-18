import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  Field,
  PrimaryButton,
  SecondaryButton,
  Subtext,
} from "@/components/ui";
import { colors } from "@/constants/theme";
import { api } from "@/lib/api";

const STEPS = ["Basics", "When", "Sharing"] as const;

export default function CreateTripScreen() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [destInput, setDestInput] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    start_date: "",
    end_date: "",
    timezone: "Asia/Kolkata",
    base_currency: "INR",
    visibility: "private" as "public" | "unlisted" | "private",
    instant_join: false,
    destinations: [] as string[],
  });

  const canNext = useMemo(() => {
    if (step === 0) return form.title.trim().length >= 3;
    if (step === 1 && form.start_date && form.end_date) {
      return form.end_date >= form.start_date;
    }
    return true;
  }, [step, form]);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const trip = await api.createTrip({
        title: form.title.trim(),
        description: form.description,
        timezone: form.timezone,
        base_currency: form.base_currency.toUpperCase(),
        visibility: form.visibility,
        instant_join: form.instant_join,
        destinations: form.destinations.map((name) => ({ name })),
        ...(form.start_date ? { start_date: form.start_date } : {}),
        ...(form.end_date ? { end_date: form.end_date } : {}),
      });
      router.replace(`/trip/${trip.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create trip");
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.steps}>
        {STEPS.map((label, i) => (
          <Pressable
            key={label}
            onPress={() => i <= step && setStep(i)}
            style={[styles.step, i === step && styles.stepActive]}
          >
            <Text style={[styles.stepText, i === step && styles.stepTextActive]}>
              {i + 1}. {label}
            </Text>
          </Pressable>
        ))}
      </View>

      {step === 0 && (
        <View style={styles.block}>
          <Text style={styles.label}>Trip title</Text>
          <Field
            placeholder="e.g. Himalayan Trek 2026"
            value={form.title}
            onChangeText={(v) => update("title", v)}
          />
          <Text style={[styles.label, { marginTop: 14 }]}>Description</Text>
          <Field
            placeholder="What is this trip about?"
            value={form.description}
            onChangeText={(v) => update("description", v)}
            multiline
            style={{ minHeight: 100, textAlignVertical: "top" }}
          />
        </View>
      )}

      {step === 1 && (
        <View style={styles.block}>
          <Text style={styles.label}>Start date (YYYY-MM-DD)</Text>
          <Field
            placeholder="2026-09-01"
            value={form.start_date}
            onChangeText={(v) => update("start_date", v)}
            autoCapitalize="none"
          />
          <Text style={[styles.label, { marginTop: 14 }]}>End date</Text>
          <Field
            placeholder="2026-09-10"
            value={form.end_date}
            onChangeText={(v) => update("end_date", v)}
            autoCapitalize="none"
          />
          <Text style={[styles.label, { marginTop: 14 }]}>Timezone</Text>
          <Field
            value={form.timezone}
            onChangeText={(v) => update("timezone", v)}
            autoCapitalize="none"
          />
          <Text style={[styles.label, { marginTop: 14 }]}>Currency</Text>
          <Field
            value={form.base_currency}
            onChangeText={(v) => update("base_currency", v)}
            autoCapitalize="characters"
            maxLength={3}
          />
          <Text style={[styles.label, { marginTop: 14 }]}>Destinations</Text>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Field
                placeholder="Add a place"
                value={destInput}
                onChangeText={setDestInput}
              />
            </View>
            <SecondaryButton
              label="Add"
              onPress={() => {
                const name = destInput.trim();
                if (!name || form.destinations.includes(name)) return;
                update("destinations", [...form.destinations, name]);
                setDestInput("");
              }}
            />
          </View>
          <View style={styles.chips}>
            {form.destinations.map((d) => (
              <Pressable
                key={d}
                style={styles.chip}
                onPress={() =>
                  update(
                    "destinations",
                    form.destinations.filter((x) => x !== d),
                  )
                }
              >
                <Text style={styles.chipText}>{d} ×</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      {step === 2 && (
        <View style={styles.block}>
          <Text style={styles.label}>Visibility</Text>
          {(["private", "unlisted", "public"] as const).map((v) => (
            <Pressable
              key={v}
              style={[styles.option, form.visibility === v && styles.optionOn]}
              onPress={() => update("visibility", v)}
            >
              <Text
                style={[
                  styles.optionText,
                  form.visibility === v && styles.optionTextOn,
                ]}
              >
                {v}
              </Text>
            </Pressable>
          ))}
          {form.visibility === "public" && (
            <Pressable
              style={[styles.option, form.instant_join && styles.optionOn]}
              onPress={() => update("instant_join", !form.instant_join)}
            >
              <Text
                style={[
                  styles.optionText,
                  form.instant_join && styles.optionTextOn,
                ]}
              >
                Instant join (no approval)
              </Text>
            </Pressable>
          )}
          <Subtext>
            You can generate invite codes from the trip screen after creating.
          </Subtext>
        </View>
      )}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.nav}>
        <View style={{ flex: 1 }}>
          <SecondaryButton
            label="Back"
            onPress={() => setStep((s) => Math.max(0, s - 1))}
          />
        </View>
        <View style={{ flex: 1 }}>
          {step < STEPS.length - 1 ? (
            <PrimaryButton
              label="Continue"
              onPress={() => setStep((s) => s + 1)}
              disabled={!canNext}
            />
          ) : (
            <PrimaryButton
              label="Create trip"
              onPress={submit}
              busy={busy}
              disabled={!canNext}
            />
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 16, paddingBottom: 40 },
  steps: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  step: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.creamMute,
  },
  stepActive: { backgroundColor: colors.ocean },
  stepText: { fontSize: 12, fontWeight: "700", color: colors.slate },
  stepTextActive: { color: "#fff" },
  block: {
    backgroundColor: colors.creamElev,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(12,18,34,0.08)",
  },
  label: { fontWeight: "700", color: colors.night, marginBottom: 8 },
  row: { flexDirection: "row", gap: 8, alignItems: "center" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  chip: {
    backgroundColor: colors.creamMute,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipText: { fontWeight: "600", color: colors.night },
  option: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(12,18,34,0.1)",
    padding: 14,
    marginBottom: 8,
  },
  optionOn: {
    borderColor: colors.ocean,
    backgroundColor: "rgba(232,93,4,0.08)",
  },
  optionText: { fontWeight: "700", color: colors.slate, textTransform: "capitalize" },
  optionTextOn: { color: colors.ocean },
  error: { color: colors.danger, marginTop: 12, fontWeight: "600" },
  nav: {
    marginTop: 20,
    flexDirection: "row",
    gap: 10,
    justifyContent: "space-between",
  },
});
