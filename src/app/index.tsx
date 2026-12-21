import { StyleSheet, Text } from "react-native";

import { Screen } from "@/components/ui/screen";
import { ApiStatusCard } from "@/features/system/components/api-status-card";
import { useApiStatus } from "@/features/system/hooks/use-api-status";
import { colors } from "@/theme";

export default function HomeScreen() {
  const { status, retry, isChecking } = useApiStatus();

  return (
    <Screen>
      <Text style={styles.eyebrow}>CUSTOMER APP</Text>
      <Text accessibilityRole="header" style={styles.title}>
        Your trips, in one place
      </Text>
      <Text style={styles.body}>
        View bookings and itineraries, upload travel documents and pay invoices. Sign-in is coming
        soon.
      </Text>
      <ApiStatusCard status={status} onRetry={retry} isRetrying={isChecking} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1,
  },
  title: {
    color: colors.text,
    fontSize: 26,
    fontWeight: "700",
    textAlign: "center",
  },
  body: {
    color: colors.textMuted,
    fontSize: 16,
    lineHeight: 22,
    textAlign: "center",
    maxWidth: 320,
  },
});
