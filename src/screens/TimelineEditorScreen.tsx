import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TextInput } from "react-native";
import { RouteProp, useRoute } from "@react-navigation/native";
import { SystemPanel } from "@/components/ui/SystemPanel";
import { SystemButton } from "@/components/ui/SystemButton";
import { colors, spacing, typography, radii } from "@/theme";
import { RootStackParamList } from "@/navigation/types";
import { Animation } from "@/types/domain";
import { getAnimation, saveAnimation } from "@/db/animationRepository";

type Route = RouteProp<RootStackParamList, "TimelineEditor">;

function blankAnimation(): Animation {
  const now = new Date().toISOString();
  return {
    id: `anim_${Date.now()}`,
    name: "Untitled Animation",
    durationMs: 3000,
    loop: false,
    keyframes: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function TimelineEditorScreen() {
  const route = useRoute<Route>();
  const [animation, setAnimation] = useState<Animation>(() => {
    if (route.params?.animationId) {
      const existing = getAnimation(route.params.animationId);
      if (existing) return existing;
    }
    return blankAnimation();
  });
  const [isPlaying, setIsPlaying] = useState(false);

  function handleSave() {
    saveAnimation({ ...animation, updatedAt: new Date().toISOString() });
  }

  return (
    <View style={styles.root}>
      <TextInput
        value={animation.name}
        onChangeText={(name) => setAnimation((a) => ({ ...a, name }))}
        style={styles.nameInput}
        placeholderTextColor={colors.textMuted}
      />

      <SystemPanel style={{ minHeight: 220, alignItems: "center", justifyContent: "center" }}>
        <Text style={styles.previewPlaceholder}>
          {/* TODO: render HumanoidViewer here, driven by interpolated
              bone transforms at the current scrub position */}
          Timeline preview{"\n"}(3D viewer wires in here)
        </Text>
      </SystemPanel>

      <View style={styles.transportRow}>
        <SystemButton
          label={isPlaying ? "Pause" : "Play"}
          variant="secondary"
          onPress={() => setIsPlaying((p) => !p)}
        />
        <Text style={styles.duration}>{(animation.durationMs / 1000).toFixed(1)}s</Text>
      </View>

      <Text style={styles.sectionLabel}>
        Keyframes ({animation.keyframes.length})
      </Text>
      <ScrollView style={styles.trackScroll} horizontal>
        <View style={styles.track}>
          {animation.keyframes.length === 0 ? (
            <Text style={styles.trackEmpty}>
              No keyframes yet — save a pose from the Pose Editor, then add
              it here.
            </Text>
          ) : (
            animation.keyframes
              .sort((a, b) => a.timeMs - b.timeMs)
              .map((kf) => (
                <View key={kf.id} style={styles.keyframeChip}>
                  <Text style={styles.keyframeTime}>{kf.timeMs}ms</Text>
                </View>
              ))
          )}
        </View>
      </ScrollView>

      <SystemButton label="Save Animation" onPress={handleSave} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bgBase,
    padding: spacing.md,
    gap: spacing.md,
  },
  nameInput: {
    color: colors.textPrimary,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
    paddingBottom: spacing.xs,
  },
  previewPlaceholder: {
    color: colors.textMuted,
    textAlign: "center",
    fontSize: typography.sizes.sm,
  },
  transportRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  duration: {
    color: colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  sectionLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  trackScroll: {
    maxHeight: 72,
  },
  track: {
    flexDirection: "row",
    gap: spacing.sm,
    backgroundColor: colors.bgPanel,
    borderRadius: radii.md,
    padding: spacing.sm,
    alignItems: "center",
    minWidth: "100%",
  },
  trackEmpty: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
  },
  keyframeChip: {
    backgroundColor: colors.accentVioletDim,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  keyframeTime: {
    color: colors.textPrimary,
    fontSize: typography.sizes.xs,
  },
});
