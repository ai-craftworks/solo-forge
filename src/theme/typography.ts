export const typography = {
  // Falls back to system fonts; swap in a bundled display font
  // (e.g. Orbitron / Rajdhani for that "System window" look) later.
  fontDisplay: undefined as string | undefined,
  fontBody: undefined as string | undefined,

  sizes: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 18,
    xl: 22,
    xxl: 28,
    display: 34,
  },

  weights: {
    regular: "400" as const,
    medium: "500" as const,
    semibold: "600" as const,
    bold: "700" as const,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radii = {
  sm: 6,
  md: 10,
  lg: 16,
  pill: 999,
};
