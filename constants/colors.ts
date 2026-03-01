const primary = "#0A1628";
const accent = "#00D4AA";
const accentDark = "#00B896";
const surface = "#FFFFFF";
const background = "#F0F4F8";
const cardBg = "#FFFFFF";
const textPrimary = "#0A1628";
const textSecondary = "#64748B";
const textMuted = "#94A3B8";
const border = "#E2E8F0";
const success = "#10B981";
const warning = "#F59E0B";
const danger = "#EF4444";
const purple = "#8B5CF6";
const orange = "#F97316";
const teal = "#00D4AA";
const navy = "#1E3A5F";
const blue = "#3B82F6";

export const Colors = {
  primary,
  accent,
  accentDark,
  surface,
  background,
  cardBg,
  textPrimary,
  textSecondary,
  textMuted,
  border,
  success,
  warning,
  danger,
  purple,
  orange,
  teal,
  navy,
  blue,

  light: {
    text: textPrimary,
    background,
    tint: accent,
    tabIconDefault: textMuted,
    tabIconSelected: accent,
  },
  dark: {
    text: "#F8FAFC",
    background: "#060E1A",
    tint: accent,
    tabIconDefault: "#475569",
    tabIconSelected: accent,
  },

  categories: {
    food: "#F97316",
    transport: "#3B82F6",
    shopping: "#8B5CF6",
    entertainment: "#EC4899",
    health: "#10B981",
    bills: "#F59E0B",
    other: "#64748B",
    income: "#00D4AA",
  },
};

export default Colors;
