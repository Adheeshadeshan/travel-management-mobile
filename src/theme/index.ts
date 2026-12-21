// Design tokens shared across screens. Extend as the UI kit grows (P5).
export const colors = {
  primary: "#208AEF",
  background: "#FFFFFF",
  surface: "#F4F7FB",
  text: "#0F172A",
  textMuted: "#64748B",
  border: "#E2E8F0",
  success: "#10B981",
  danger: "#DC2626",
  dangerSurface: "#FEF2F2",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;
