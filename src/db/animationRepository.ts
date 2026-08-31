import { getDb } from "./database";
import { Animation, AnimationKeyframe } from "@/types/domain";

interface AnimationRow {
  id: string;
  name: string;
  duration_ms: number;
  loop: number;
  created_at: string;
  updated_at: string;
}

interface KeyframeRow {
  id: string;
  animation_id: string;
  pose_id: string;
  time_ms: number;
  easing: string;
}

function loadKeyframes(animationId: string): AnimationKeyframe[] {
  const db = getDb();
  const rows = db.getAllSync<KeyframeRow>(
    "SELECT * FROM animation_keyframes WHERE animation_id = ? ORDER BY time_ms ASC;",
    [animationId]
  );
  return rows.map((r) => ({
    id: r.id,
    poseId: r.pose_id,
    timeMs: r.time_ms,
    easing: r.easing as AnimationKeyframe["easing"],
  }));
}

export function listAnimations(): Animation[] {
  const db = getDb();
  const rows = db.getAllSync<AnimationRow>(
    "SELECT * FROM animations ORDER BY updated_at DESC;"
  );
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    durationMs: row.duration_ms,
    loop: !!row.loop,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    keyframes: loadKeyframes(row.id),
  }));
}

export function getAnimation(id: string): Animation | null {
  const db = getDb();
  const row = db.getFirstSync<AnimationRow>(
    "SELECT * FROM animations WHERE id = ?;",
    [id]
  );
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    durationMs: row.duration_ms,
    loop: !!row.loop,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    keyframes: loadKeyframes(row.id),
  };
}

export function saveAnimation(animation: Animation): void {
  const db = getDb();
  db.runSync(
    `INSERT INTO animations (id, name, duration_ms, loop, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       name = excluded.name,
       duration_ms = excluded.duration_ms,
       loop = excluded.loop,
       updated_at = excluded.updated_at;`,
    [
      animation.id,
      animation.name,
      animation.durationMs,
      animation.loop ? 1 : 0,
      animation.createdAt,
      animation.updatedAt,
    ]
  );

  // Replace keyframes wholesale — simplest correct approach for a
  // low-frequency edit like "restructure this animation's timeline".
  db.runSync("DELETE FROM animation_keyframes WHERE animation_id = ?;", [
    animation.id,
  ]);
  for (const kf of animation.keyframes) {
    db.runSync(
      `INSERT INTO animation_keyframes (id, animation_id, pose_id, time_ms, easing)
       VALUES (?, ?, ?, ?, ?);`,
      [kf.id, animation.id, kf.poseId, kf.timeMs, kf.easing]
    );
  }
}

export function deleteAnimation(id: string): void {
  const db = getDb();
  db.runSync("DELETE FROM animations WHERE id = ?;", [id]);
}
