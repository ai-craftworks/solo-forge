import * as FileSystem from "expo-file-system";
import { ModelPose, BodyProportions, BoneTransform } from "@/types/domain";
import { savePose, getPose, listPoses, deletePose } from "@/db/poseRepository";

const THUMBNAILS_DIR = `${FileSystem.documentDirectory}thumbnails/`;

async function ensureThumbnailsDir() {
  const info = await FileSystem.getInfoAsync(THUMBNAILS_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(THUMBNAILS_DIR, {
      intermediates: true,
    });
  }
}

const defaultProportions: BodyProportions = {
  height: 1,
  shoulderWidth: 1,
  torsoLength: 1,
  limbLength: 1,
  build: 0.5,
};

/** Creates a new pose at the rig's bind pose (T-pose / A-pose). */
export function createBlankPose(name: string, baseRigId: string): ModelPose {
  const now = new Date().toISOString();
  return {
    id: `pose_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name,
    baseRigId,
    proportions: defaultProportions,
    bones: [] as BoneTransform[], // empty = bind pose, until posed
    tags: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function saveModel(pose: ModelPose): void {
  savePose({ ...pose, updatedAt: new Date().toISOString() });
}

export function loadModel(id: string): ModelPose | null {
  return getPose(id);
}

export function loadAllModels(): ModelPose[] {
  return listPoses();
}

export function removeModel(id: string): void {
  deletePose(id);
}

/**
 * Saves a captured thumbnail (from a view-shot snapshot) into app storage
 * and returns the URI to store on the pose record.
 */
export async function persistThumbnail(
  poseId: string,
  tempUri: string
): Promise<string> {
  await ensureThumbnailsDir();
  const dest = `${THUMBNAILS_DIR}${poseId}.jpg`;
  await FileSystem.copyAsync({ from: tempUri, to: dest });
  return dest;
}
