import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { queryClient } from "@/lib/query-client";
import { colors } from "@/theme";

export default function RootLayout() {
  return (
    // Wraps every screen so any of them can use useQuery.
    <QueryClientProvider client={queryClient}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerTintColor: colors.primary,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: "Travel Management" }} />
      </Stack>
    </QueryClientProvider>
  );
}
