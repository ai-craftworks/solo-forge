import { getDb } from "./database";
import { Scene, SceneModelInstance, SceneProp } from "@/types/domain";

interface SceneRow {
  id: string;
  name: string;
  background_asset_id: string | null;
  created_at: string;
  updated_at: string;
}

interface ModelInstanceRow {
  id: string;
  scene_id: string;
  pose_id: string | null;
  animation_id: string | null;
  x: number;
  y: number;
  z: number;
  rotation_y: number;
  scale: number;
  label: string | null;
}

interface PropRow {
  id: string;
  scene_id: string;
  asset_id: string;
  x: number;
  y: number;
  z: number;
  rotation_y: number;
  scale: number;
}

function loadModels(sceneId: string): SceneModelInstance[] {
  const db = getDb();
  const rows = db.getAllSync<ModelInstanceRow>(
    "SELECT * FROM scene_model_instances WHERE scene_id = ?;",
    [sceneId]
  );
  return rows.map((r) => ({
    id: r.id,
    poseId: r.pose_id ?? undefined,
    animationId: r.animation_id ?? undefined,
    x: r.x,
    y: r.y,
    z: r.z,
    rotationY: r.rotation_y,
    scale: r.scale,
    label: r.label ?? undefined,
  }));
}

function loadProps(sceneId: string): SceneProp[] {
  const db = getDb();
  const rows = db.getAllSync<PropRow>(
    "SELECT * FROM scene_props WHERE scene_id = ?;",
    [sceneId]
  );
  return rows.map((r) => ({
    id: r.id,
    assetId: r.asset_id,
    x: r.x,
    y: r.y,
    z: r.z,
    rotationY: r.rotation_y,
    scale: r.scale,
  }));
}

export function listScenes(): Scene[] {
  const db = getDb();
  const rows = db.getAllSync<SceneRow>(
    "SELECT * FROM scenes ORDER BY updated_at DESC;"
  );
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    backgroundAssetId: row.background_asset_id ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    models: loadModels(row.id),
    props: loadProps(row.id),
  }));
}

export function getScene(id: string): Scene | null {
  const db = getDb();
  const row = db.getFirstSync<SceneRow>("SELECT * FROM scenes WHERE id = ?;", [
    id,
  ]);
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    backgroundAssetId: row.background_asset_id ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    models: loadModels(row.id),
    props: loadProps(row.id),
  };
}

export function saveScene(scene: Scene): void {
  const db = getDb();
  db.runSync(
    `INSERT INTO scenes (id, name, background_asset_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       name = excluded.name,
       background_asset_id = excluded.background_asset_id,
       updated_at = excluded.updated_at;`,
    [
      scene.id,
      scene.name,
      scene.backgroundAssetId ?? null,
      scene.createdAt,
      scene.updatedAt,
    ]
  );

  db.runSync("DELETE FROM scene_model_instances WHERE scene_id = ?;", [
    scene.id,
  ]);
  for (const m of scene.models) {
    db.runSync(
      `INSERT INTO scene_model_instances
        (id, scene_id, pose_id, animation_id, x, y, z, rotation_y, scale, label)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        m.id,
        scene.id,
        m.poseId ?? null,
        m.animationId ?? null,
        m.x,
        m.y,
        m.z,
        m.rotationY,
        m.scale,
        m.label ?? null,
      ]
    );
  }

  db.runSync("DELETE FROM scene_props WHERE scene_id = ?;", [scene.id]);
  for (const p of scene.props) {
    db.runSync(
      `INSERT INTO scene_props (id, scene_id, asset_id, x, y, z, rotation_y, scale)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
      [p.id, scene.id, p.assetId, p.x, p.y, p.z, p.rotationY, p.scale]
    );
  }
}

export function deleteScene(id: string): void {
  const db = getDb();
  db.runSync("DELETE FROM scenes WHERE id = ?;", [id]);
}
