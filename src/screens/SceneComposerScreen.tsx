import React, { useState } from "react";
import { View, Text, StyleSheet, TextInput, ScrollView } from "react-native";
import { RouteProp, useRoute } from "@react-navigation/native";
import { SystemPanel } from "@/components/ui/SystemPanel";
import { SystemButton } from "@/components/ui/SystemButton";
import { colors, spacing, typography } from "@/theme";
import { RootStackParamList } from "@/navigation/types";
import { Scene } from "@/types/domain";
import { getScene, saveScene } from "@/db/sceneRepository";

type Route = RouteProp<RootStackParamList, "SceneComposer">;

function blankScene(): Scene {
  const now = new Date().toISOString();
  return {
    id: `scene_${Date.now()}`,
    name: "Untitled Scene",
    models: [],
    props: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function SceneComposerScreen() {
  const route = useRoute<Route>();
  const [scene, setScene] = useState<Scene>(() => {
    if (route.params?.sceneId) {
      const existing = getScene(route.params.sceneId);
      if (existing) return existing;
    }
    return blankScene();
  });

  function addModelSlot() {
    setScene((s) => ({
      ...s,
      models: [
        ...s.models,
        {
          id: `inst_${Date.now()}`,
          x: s.models.length * 0.8,
          y: 0,
          z: 0,
          rotationY: 0,
          scale: 1,
          label: `Model ${s.models.length + 1}`,
        },
      ],
    }));
  }

  function addPropSlot() {
    setScene((s) => ({
      ...s,
      props: [
        ...s.props,
        {
          id: `prop_${Date.now()}`,
          assetId: "yoga_mat", // TODO: prop picker
          x: 0,
          y: 0,
          z: 0,
          rotationY: 0,
          scale: 1,
        },
      ],
    }));
  }

  function handleSave() {
    saveScene({ ...scene, updatedAt: new Date().toISOString() });
  }

  return (
    <View style={styles.root}>
      <TextInput
        value={scene.name}
        onChangeText={(name) => setScene((s) => ({ ...s, name }))}
        style={styles.nameInput}
        placeholderTextColor={colors.textMuted}
      />

      <SystemPanel style={{ minHeight: 240, alignItems: "center", justifyContent: "center" }}>
        <Text style={styles.previewPlaceholder}>
          {/* TODO: render a single Canvas containing all scene.models
              (each HumanoidViewer instance positioned via its x/y/z) plus
              scene.props and a background plane */}
          Scene preview{"\n"}({scene.models.length} model instance
          {scene.models.length !== 1 ? "s" : ""}, {scene.props.length} prop
          {scene.props.length !== 1 ? "s" : ""})
        </Text>
      </SystemPanel>

      <View style={styles.actionsRow}>
        <SystemButton label="Add Model" variant="secondary" onPress={addModelSlot} style={{ flex: 1 }} />
        <SystemButton label="Add Prop" variant="secondary" onPress={addPropSlot} style={{ flex: 1 }} />
      </View>

      <Text style={styles.sectionLabel}>Models in scene</Text>
      <ScrollView style={{ maxHeight: 140 }}>
        {scene.models.map((m) => (
          <View key={m.id} style={styles.instanceRow}>
            <Text style={styles.instanceLabel}>{m.label ?? m.id}</Text>
            <Text style={styles.instanceMeta}>
              {m.poseId ? "posed" : m.animationId ? "animated" : "unassigned"}
            </Text>
          </View>
        ))}
      </ScrollView>

      <SystemButton label="Save Scene" onPress={handleSave} />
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
  actionsRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  sectionLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  instanceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  instanceLabel: {
    color: colors.textPrimary,
    fontSize: typography.sizes.sm,
  },
  instanceMeta: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
  },
});
