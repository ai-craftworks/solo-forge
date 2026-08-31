/**
 * "Hunter System" theme — dark navy base, violet/cyan glow accents,
 * gold for rank/highlight moments. Same visual language as Beyond,
 * carried over here for consistency across your apps.
 */
export const colors = {
  // Backgrounds
  bgVoid: "#05070D", // deepest background, behind everything
  bgBase: "#0A0E1A", // primary screen background
  bgPanel: "#121729", // card / panel surface
  bgPanelRaised: "#1A2038", // elevated surface (modals, active cards)
  bgInput: "#0E1322",

  // Borders / dividers
  borderSubtle: "#232B47",
  borderGlow: "#3D4A7A",

  // System accent (primary actions, active states)
  accentViolet: "#7B5CFA",
  accentVioletDim: "#4A3B99",
  accentCyan: "#3FE0D0",
  accentCyanDim: "#25897F",

  // Rank / highlight
  gold: "#E8C170",
  goldDim: "#8A6E3A",

  // Status
  danger: "#FF5C6C",
  success: "#4ADE80",
  warning: "#FBBF24",

  // Text
  textPrimary: "#EAEDF7",
  textSecondary: "#9AA3C0",
  textMuted: "#5C6488",
  textOnAccent: "#0A0E1A",

  // Glow shadows (use with shadowColor on iOS; Android needs elevation)
  glowViolet: "rgba(123, 92, 250, 0.45)",
  glowCyan: "rgba(63, 224, 208, 0.35)",
} as const;

export const gradients = {
  systemPanel: ["#121729", "#0A0E1A"] as const,
  accentButton: ["#7B5CFA", "#5A3FE0"] as const,
  rankGold: ["#E8C170", "#B8935A"] as const,
};
