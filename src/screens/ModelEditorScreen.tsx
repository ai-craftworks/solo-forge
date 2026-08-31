import React, { useRef, useState } from "react";
import { View, StyleSheet, Text, TextInput } from "react-native";
import { RouteProp, useRoute } from "@react-navigation/native";
import { HumanoidViewer } from "@/components/3d/HumanoidViewer";
import { JointGizmo } from "@/components/3d/JointGizmo";
import { SystemButton } from "@/components/ui/SystemButton";
import { colors, spacing, typography, radii } from "@/theme";
import { RootStackParamList } from "@/navigation/types";
import { BoneTransform, ModelPose } from "@/types/domain";
import { createBlankPose, saveModel, loadModel } from "@/services/modelStorage";
import { exportViewAsImage } from "@/services/imageExport";

type Route = RouteProp<RootStackParamList, "ModelEditor">;

// Registered base rig — see src/assets/models/README.md for how to add one.
const BASE_RIG_ID = "base_humanoid_v1";
const BASE_RIG_URI = require("../assets/models/HumanModels.glb"); // TODO: set to require(...) or a bundled asset URI

export function ModelEditorScreen() {
  const route = useRoute<Route>();
  const viewShotRef = useRef<View>(null);

  const [pose, setPose] = useState<ModelPose>(() => {
    if (route.params?.poseId) {
      const existing = loadModel(route.params.poseId);
      if (existing) return existing;
    }
    return createBlankPose("Untitled Pose", BASE_RIG_ID);
  });
  const [selectedBone, setSelectedBone] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function updateBoneRotation(axis: "x" | "y" | "z", delta: number) {
    if (!selectedBone) return;
    setPose((prev) => {
      const bones = [...prev.bones];
      const idx = bones.findIndex((b) => b.boneName === selectedBone);
      // NOTE: this is a placeholder delta-apply; real implementation
      // should compose quaternions properly via three.js Quaternion math
      // rather than nudging raw components.
      const base: BoneTransform =
        idx >= 0
          ? bones[idx]
          : { boneName: selectedBone, qx: 0, qy: 0, qz: 0, qw: 1 };
      const updated = { ...base, [`q${axis}`]: base[`q${axis}` as "qx"] + delta };
      if (idx >= 0) bones[idx] = updated;
      else bones.push(updated);
      return { ...prev, bones };
    });
  }

  async function handleSave() {
    setSaving(true);
    try {
      saveModel(pose);
      if (viewShotRef.current) {
        await exportViewAsImage(viewShotRef, pose.id);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.root}>
      <TextInput
        value={pose.name}
        onChangeText={(name) => setPose((p) => ({ ...p, name }))}
        placeholder="Pose name"
        placeholderTextColor={colors.textMuted}
        style={styles.nameInput}
      />

      <View ref={viewShotRef} style={styles.viewerWrap}>
        <HumanoidViewer modelUri={BASE_RIG_URI} bones={pose.bones} />
      </View>

      <Text style={styles.hint}>
        {BASE_RIG_URI
          ? "Tap a joint on the model to select it, then adjust below."
          : "⚠ No base rig registered yet — see src/assets/models/README.md"}
      </Text>

      <JointGizmo
        selectedBoneName={selectedBone}
        onRotateX={(d) => updateBoneRotation("x", d)}
        onRotateY={(d) => updateBoneRotation("y", d)}
        onRotateZ={(d) => updateBoneRotation("z", d)}
      />

      <View style={styles.actions}>
        <SystemButton
          label="Save Pose"
          onPress={handleSave}
          loading={saving}
          style={{ flex: 1 }}
        />
      </View>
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
  viewerWrap: {
    flex: 1,
    borderRadius: radii.lg,
    overflow: "hidden",
    backgroundColor: colors.bgVoid,
  },
  hint: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    textAlign: "center",
  },
  actions: {
    flexDirection: "row",
    gap: spacing.sm,
  },
});
