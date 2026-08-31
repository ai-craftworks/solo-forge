import { getDb } from "./database";
import { ModelPose, BoneTransform, BodyProportions } from "@/types/domain";

interface PoseRow {
  id: string;
  name: string;
  base_rig_id: string;
  proportions_json: string;
  bones_json: string;
  thumbnail_uri: string | null;
  tags_json: string;
  created_at: string;
  updated_at: string;
}

function rowToPose(row: PoseRow): ModelPose {
  return {
    id: row.id,
    name: row.name,
    baseRigId: row.base_rig_id,
    proportions: JSON.parse(row.proportions_json) as BodyProportions,
    bones: JSON.parse(row.bones_json) as BoneTransform[],
    thumbnailUri: row.thumbnail_uri ?? undefined,
    tags: JSON.parse(row.tags_json) as string[],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function listPoses(): ModelPose[] {
  const db = getDb();
  const rows = db.getAllSync<PoseRow>(
    "SELECT * FROM poses ORDER BY updated_at DESC;"
  );
  return rows.map(rowToPose);
}

export function getPose(id: string): ModelPose | null {
  const db = getDb();
  const row = db.getFirstSync<PoseRow>(
    "SELECT * FROM poses WHERE id = ?;",
    [id]
  );
  return row ? rowToPose(row) : null;
}

export function savePose(pose: ModelPose): void {
  const db = getDb();
  db.runSync(
    `INSERT INTO poses
      (id, name, base_rig_id, proportions_json, bones_json, thumbnail_uri, tags_json, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       name = excluded.name,
       base_rig_id = excluded.base_rig_id,
       proportions_json = excluded.proportions_json,
       bones_json = excluded.bones_json,
       thumbnail_uri = excluded.thumbnail_uri,
       tags_json = excluded.tags_json,
       updated_at = excluded.updated_at;`,
    [
      pose.id,
      pose.name,
      pose.baseRigId,
      JSON.stringify(pose.proportions),
      JSON.stringify(pose.bones),
      pose.thumbnailUri ?? null,
      JSON.stringify(pose.tags),
      pose.createdAt,
      pose.updatedAt,
    ]
  );
}

export function deletePose(id: string): void {
  const db = getDb();
  db.runSync("DELETE FROM poses WHERE id = ?;", [id]);
}

export function searchPosesByTag(tag: string): ModelPose[] {
  // Simple LIKE search over the tags JSON blob — fine at this scale.
  // Swap for a proper join table if the library grows large.
  const db = getDb();
  const rows = db.getAllSync<PoseRow>(
    "SELECT * FROM poses WHERE tags_json LIKE ? ORDER BY updated_at DESC;",
    [`%"${tag}"%`]
  );
  return rows.map(rowToPose);
}
