import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

import { colors, spacing } from "@/theme";

import type { ApiStatus } from "../types";

type ApiStatusCardProps = {
  status: ApiStatus;
  onRetry: () => void;
  /** Disables the Retry button while a check is running. */
  isRetrying?: boolean;
};

/** Shows the API's health. Presentational only: the caller fetches and passes the status in. */
export function ApiStatusCard({ status, onRetry, isRetrying = false }: ApiStatusCardProps) {
  if (status.state === "loading") {
    return (
      <View style={[styles.card, styles.row]} accessibilityLabel="Checking API status">
        <ActivityIndicator color={colors.primary} />
        <Text style={styles.detail}>Checking API status…</Text>
      </View>
    );
  }

  if (status.state === "healthy") {
    return (
      <View style={[styles.card, styles.row]}>
        <View style={[styles.dot, { backgroundColor: colors.success }]} />
        <View>
          <Text style={styles.title}>API healthy</Text>
          <Text style={styles.detail}>
            v{status.version} · {status.environment}
          </Text>
        </View>
      </View>
    );
  }

  const detail = errorDetail(status);

  return (
    <View style={[styles.card, styles.errorCard]}>
      <View style={styles.row}>
        <View style={[styles.dot, { backgroundColor: colors.danger }]} />
        {/* Role on the heading, not the card: an accessible card would hide the Retry button inside it. */}
        <Text
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          style={[styles.title, { color: colors.danger }]}
        >
          API unavailable
        </Text>
      </View>
      <Text style={styles.detail}>{detail}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: isRetrying, busy: isRetrying }}
        disabled={isRetrying}
        onPress={onRetry}
        style={({ pressed }) => [styles.button, (pressed || isRetrying) && styles.buttonDimmed]}
      >
        <Text style={styles.buttonText}>{isRetrying ? "Retrying…" : "Retry"}</Text>
      </Pressable>
    </View>
  );
}

function errorDetail(status: Extract<ApiStatus, { state: "unhealthy" | "unreachable" }>): string {
  if (status.state === "unhealthy") {
    return `The API responded with status ${status.status}. A dependency such as the database may be down.`;
  }
  if (status.reason === "timeout") {
    return "The API is taking too long to respond. The database may be waking up. Try again in a moment.";
  }
  return (
    "The API could not be reached. Check that it is running and that EXPO_PUBLIC_API_BASE_URL " +
    "is reachable from this device (see the README)."
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    maxWidth: 360,
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: spacing.sm,
  },
  errorCard: {
    borderColor: colors.danger,
    backgroundColor: colors.dangerSurface,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
  detail: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  button: {
    alignSelf: "flex-start",
    marginTop: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: 8,
    backgroundColor: colors.primary,
  },
  buttonDimmed: {
    opacity: 0.6,
  },
  buttonText: {
    color: colors.background,
    fontSize: 14,
    fontWeight: "600",
  },
});
