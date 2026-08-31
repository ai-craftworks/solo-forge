/** A single bone's local rotation, stored as a quaternion. */
export interface BoneTransform {
  boneName: string;
  qx: number;
  qy: number;
  qz: number;
  qw: number;
}

/** Body proportion sliders applied on top of the base rig. */
export interface BodyProportions {
  height: number; // 0.8–1.2 scale multiplier
  shoulderWidth: number;
  torsoLength: number;
  limbLength: number;
  build: number; // slim <-> muscular
}

/** A single saved pose (the "raw model" unit — a full snapshot of a rig). */
export interface ModelPose {
  id: string;
  name: string;
  baseRigId: string; // which base GLB this pose is built on
  proportions: BodyProportions;
  bones: BoneTransform[];
  thumbnailUri?: string;
  createdAt: string;
  updatedAt: string;
  tags: string[]; // e.g. ["yoga", "warrior-2"]
}

/** One frame in an animation's timeline. */
export interface AnimationKeyframe {
  id: string;
  poseId: string;
  timeMs: number; // position on the timeline
  easing: "linear" | "easeIn" | "easeOut" | "easeInOut";
}

/** A sequence of keyframes applied to one model instance. */
export interface Animation {
  id: string;
  name: string;
  durationMs: number;
  loop: boolean;
  keyframes: AnimationKeyframe[];
  createdAt: string;
  updatedAt: string;
}

/** A prop/background object placed in a scene (equipment, mat, backdrop). */
export interface SceneProp {
  id: string;
  assetId: string; // references a bundled or imported GLB
  x: number;
  y: number;
  z: number;
  rotationY: number;
  scale: number;
}

/** One posed/animated model instance placed within a scene. */
export interface SceneModelInstance {
  id: string;
  poseId?: string; // static pose, or...
  animationId?: string; // ...an animation driving this instance
  x: number;
  y: number;
  z: number;
  rotationY: number;
  scale: number;
  label?: string; // e.g. "Dancer 1"
}

/** A composed scene — multiple models + props, for group choreography. */
export interface Scene {
  id: string;
  name: string;
  models: SceneModelInstance[];
  props: SceneProp[];
  backgroundAssetId?: string;
  createdAt: string;
  updatedAt: string;
}

export type ExportKind = "image" | "gif" | "raw_model";

export interface ExportRecord {
  id: string;
  kind: ExportKind;
  sourceId: string; // poseId, animationId, or sceneId depending on kind
  fileUri: string;
  createdAt: string;
}
