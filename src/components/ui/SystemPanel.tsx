import React from "react";
import { View, StyleSheet, ViewProps } from "react-native";
import { colors, radii } from "@/theme";

interface SystemPanelProps extends ViewProps {
  glow?: "violet" | "cyan" | "none";
}

/**
 * The recurring "System window" card — used for every grouped block of
 * content (library items, form sections, timeline tracks, etc.).
 */
export function SystemPanel({
  glow = "none",
  style,
  children,
  ...rest
}: SystemPanelProps) {
  return (
    <View
      style={[
        styles.base,
        glow === "violet" && styles.glowViolet,
        glow === "cyan" && styles.glowCyan,
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.bgPanel,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 16,
  },
  glowViolet: {
    borderColor: colors.accentVioletDim,
    shadowColor: colors.accentViolet,
    shadowOpacity: 0.5,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
    elevation: 4,
  },
  glowCyan: {
    borderColor: colors.accentCyanDim,
    shadowColor: colors.accentCyan,
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
    elevation: 4,
  },
});
