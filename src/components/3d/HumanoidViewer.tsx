import React, { Suspense, useRef } from "react";
import { View, StyleSheet, Text } from "react-native";
import { Canvas } from "@react-three/fiber/native";
import { OrbitControls, useGLTF } from "@react-three/drei/native";
import * as THREE from "three";
import { colors } from "@/theme";
import { BoneTransform } from "@/types/domain";

interface HumanoidViewerProps {
  /** Path/URI to the base rigged GLB — see src/assets/models/README.md */
  modelUri: string;
  /** Bone rotations to apply on top of the rig's bind pose */
  bones?: BoneTransform[];
  interactive?: boolean;
}

/**
 * Applies saved bone quaternions onto the loaded skeleton.
 * This is the core "posing" mechanism — everything else (proportions,
 * gizmo dragging, animation playback) ultimately funnels through this.
 */
function applyBoneTransforms(scene: THREE.Object3D, bones?: BoneTransform[]) {
  if (!bones || bones.length === 0) return;
  const skeleton = new Map<string, THREE.Bone>();
  scene.traverse((obj) => {
    if ((obj as THREE.Bone).isBone) {
      skeleton.set(obj.name, obj as THREE.Bone);
    }
  });
  for (const bt of bones) {
    const bone = skeleton.get(bt.boneName);
    if (bone) {
      bone.quaternion.set(bt.qx, bt.qy, bt.qz, bt.qw);
    }
  }
}

function RigModel({ modelUri, bones }: HumanoidViewerProps) {
  const { scene } = useGLTF(modelUri);
  const cloned = useRef<THREE.Object3D>(scene.clone(true));

  applyBoneTransforms(cloned.current, bones);

  return <primitive object={cloned.current} dispose={null} />;
}

export function HumanoidViewer({
  modelUri,
  bones,
  interactive = true,
}: HumanoidViewerProps) {
  if (!modelUri) {
    return (
      <View style={styles.placeholder}>
        <Text style={styles.placeholderText}>
          No base rig loaded.{"\n"}Add a GLB to src/assets/models and
          register it — see README.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Canvas
        camera={{ position: [0, 1.4, 3], fov: 45 }}
        style={{ backgroundColor: colors.bgVoid }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[2, 4, 2]} intensity={1.1} />
        <directionalLight
          position={[-2, 1, -2]}
          intensity={0.3}
          color={colors.accentViolet}
        />
        <Suspense fallback={null}>
          <RigModel modelUri={modelUri} bones={bones} />
        </Suspense>
        {interactive && (
          <OrbitControls
            enablePan={false}
            minDistance={1.5}
            maxDistance={6}
            target={[0, 1, 0]}
          />
        )}
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: 16,
    overflow: "hidden",
  },
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bgVoid,
    borderRadius: 16,
    padding: 24,
  },
  placeholderText: {
    color: colors.textMuted,
    textAlign: "center",
    fontSize: 13,
    lineHeight: 20,
  },
});
