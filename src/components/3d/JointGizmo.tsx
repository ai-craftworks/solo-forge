import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { colors, spacing, typography, radii } from "@/theme";

interface JointGizmoProps {
  selectedBoneName: string | null;
  onRotateX: (delta: number) => void;
  onRotateY: (delta: number) => void;
  onRotateZ: (delta: number) => void;
}

/**
 * TODO (next build pass): replace this with actual on-canvas 3D gizmos
 * (drag rings around the selected bone, rendered inside the Canvas via
 * drei's <TransformControls>). For the scaffold, this is a simple
 * axis-slider panel so the posing flow is at least testable end-to-end
 * without building full 3D-space drag interaction yet.
 */
export function JointGizmo({
  selectedBoneName,
  onRotateX,
  onRotateY,
  onRotateZ,
}: JointGizmoProps) {
  if (!selectedBoneName) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Tap a joint on the model to pose it</Text>
      </View>
    );
  }

  return (
    <View style={styles.panel}>
      <Text style={styles.boneName}>{selectedBoneName}</Text>
      <AxisRow label="X" color={colors.danger} onDelta={onRotateX} />
      <AxisRow label="Y" color={colors.success} onDelta={onRotateY} />
      <AxisRow label="Z" color={colors.accentCyan} onDelta={onRotateZ} />
    </View>
  );
}

function AxisRow({
  label,
  color,
  onDelta,
}: {
  label: string;
  color: string;
  onDelta: (delta: number) => void;
}) {
  // Placeholder +/- stepper; swap for a drag-slider component.
  return (
    <View style={styles.axisRow}>
      <Text style={[styles.axisLabel, { color }]}>{label}</Text>
      <Text style={styles.stepper} onPress={() => onDelta(-0.1)}>
        −
      </Text>
      <Text style={styles.stepper} onPress={() => onDelta(0.1)}>
        +
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    padding: spacing.lg,
    alignItems: "center",
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: typography.sizes.sm,
  },
  panel: {
    backgroundColor: colors.bgPanelRaised,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  boneName: {
    color: colors.textPrimary,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.xs,
  },
  axisRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  axisLabel: {
    width: 16,
    fontWeight: typography.weights.bold,
  },
  stepper: {
    color: colors.textPrimary,
    fontSize: 20,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.bgInput,
    borderRadius: radii.sm,
    overflow: "hidden",
  },
});
