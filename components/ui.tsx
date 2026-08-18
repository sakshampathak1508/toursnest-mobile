import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from "react-native";

import { colors, radii } from "@/constants/theme";

export function Screen({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  return <View style={[styles.screen, style]}>{children}</View>;
}

export function BrandTitle({ children }: { children: React.ReactNode }) {
  return <Text style={styles.brand}>{children}</Text>;
}

export function Heading({ children }: { children: React.ReactNode }) {
  return <Text style={styles.heading}>{children}</Text>;
}

export function Subtext({ children }: { children: React.ReactNode }) {
  return <Text style={styles.sub}>{children}</Text>;
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <Text style={styles.eyebrow}>{children}</Text>;
}

export function Field(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={colors.stoneSoft}
      {...props}
      style={[styles.input, props.style]}
    />
  );
}

export function PrimaryButton({
  label,
  onPress,
  busy,
  disabled,
}: {
  label: string;
  onPress: () => void;
  busy?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      style={[styles.primaryBtn, (busy || disabled) && { opacity: 0.55 }]}
      onPress={onPress}
      disabled={busy || disabled}
    >
      {busy ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={styles.primaryBtnText}>{label}</Text>
      )}
    </Pressable>
  );
}

export function AccentButton({
  label,
  onPress,
  busy,
  disabled,
}: {
  label: string;
  onPress: () => void;
  busy?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      style={[styles.accentBtn, (busy || disabled) && { opacity: 0.55 }]}
      onPress={onPress}
      disabled={busy || disabled}
    >
      {busy ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={styles.primaryBtnText}>{label}</Text>
      )}
    </Pressable>
  );
}

export function SecondaryButton({
  label,
  onPress,
  danger,
}: {
  label: string;
  onPress: () => void;
  danger?: boolean;
}) {
  return (
    <Pressable
      style={[styles.secondaryBtn, danger && { borderColor: colors.danger }]}
      onPress={onPress}
    >
      <Text
        style={[styles.secondaryBtnText, danger && { color: colors.danger }]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function Card({ children }: { children: React.ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

export function Badge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: "neutral" | "ember" | "glacier" | "ocean" | "coral";
}) {
  const bg =
    tone === "ember" || tone === "coral"
      ? "rgba(255,107,91,0.15)"
      : tone === "glacier" || tone === "ocean"
        ? "rgba(43,163,184,0.18)"
        : colors.creamMute;
  const color =
    tone === "ember" || tone === "coral"
      ? colors.coralDeep
      : tone === "glacier" || tone === "ocean"
        ? colors.ocean
        : colors.stoneDeep;
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  brand: {
    fontSize: 42,
    fontWeight: "800",
    color: colors.oceanNavy,
    letterSpacing: -1,
  },
  heading: {
    fontSize: 28,
    fontWeight: "800",
    color: colors.oceanNavy,
    letterSpacing: -0.5,
  },
  eyebrow: {
    color: colors.coral,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  sub: {
    color: colors.stoneDeep,
    fontSize: 15,
    lineHeight: 22,
  },
  input: {
    backgroundColor: colors.creamElev,
    borderRadius: radii.md,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: "rgba(11,79,108,0.12)",
    color: colors.oceanNavy,
    fontSize: 16,
  },
  primaryBtn: {
    backgroundColor: colors.ocean,
    borderRadius: radii.md,
    paddingVertical: 16,
    alignItems: "center",
    shadowColor: colors.ocean,
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  accentBtn: {
    backgroundColor: colors.coral,
    borderRadius: radii.md,
    paddingVertical: 16,
    alignItems: "center",
    shadowColor: colors.coral,
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  primaryBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  secondaryBtn: {
    borderRadius: radii.md,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(11,79,108,0.14)",
    backgroundColor: colors.creamElev,
  },
  secondaryBtnText: {
    color: colors.oceanNavy,
    fontWeight: "700",
    fontSize: 14,
  },
  card: {
    backgroundColor: colors.creamElev,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: "rgba(11,79,108,0.08)",
    overflow: "hidden",
    shadowColor: colors.oceanNavy,
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  badge: {
    borderRadius: radii.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
});
