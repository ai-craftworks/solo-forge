import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { SystemPanel } from "@/components/ui/SystemPanel";
import { colors, spacing, typography } from "@/theme";
import { GIF_EXPORT_LIMITS } from "@/services/gifExport";

export function SettingsScreen() {
  return (
    <View style={styles.root}>
      <SystemPanel>
        <Text style={styles.title}>GIF export limits</Text>
        <Text style={styles.row}>
          Max size: {GIF_EXPORT_LIMITS.maxWidth}×{GIF_EXPORT_LIMITS.maxHeight}
        </Text>
        <Text style={styles.row}>Max FPS: {GIF_EXPORT_LIMITS.maxFps}</Text>
        <Text style={styles.row}>
          Max duration: {GIF_EXPORT_LIMITS.maxDurationMs / 1000}s
        </Text>
        <Text style={styles.note}>
          These caps keep GIF export from freezing the UI on-device. Adjust
          in src/services/gifExport.ts once you've profiled real hardware.
        </Text>
      </SystemPanel>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bgBase,
    padding: spacing.md,
  },
  title: {
    color: colors.textPrimary,
    fontWeight: typography.weights.bold,
    fontSize: typography.sizes.md,
    marginBottom: spacing.sm,
  },
  row: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    marginBottom: 4,
  },
  note: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    marginTop: spacing.sm,
    lineHeight: 18,
  },
});
