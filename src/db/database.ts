import * as SQLite from "expo-sqlite";

const DB_NAME = "solo_forge.db";

let dbInstance: SQLite.SQLiteDatabase | null = null;

export function getDb(): SQLite.SQLiteDatabase {
  if (!dbInstance) {
    dbInstance = SQLite.openDatabaseSync(DB_NAME);
  }
  return dbInstance;
}

/**
 * Adds a column if it doesn't already exist. Lets us evolve the schema
 * across app versions without destructive migrations — same pattern used
 * in Beyond.
 */
export function safeAlter(
  db: SQLite.SQLiteDatabase,
  table: string,
  column: string,
  definition: string
) {
  const existing = db.getAllSync<{ name: string }>(
    `PRAGMA table_info(${table});`
  );
  const hasColumn = existing.some((col) => col.name === column);
  if (!hasColumn) {
    db.execSync(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition};`);
  }
}

export function initDatabase(): void {
  const db = getDb();

  db.execSync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS poses (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      base_rig_id TEXT NOT NULL,
      proportions_json TEXT NOT NULL,
      bones_json TEXT NOT NULL,
      thumbnail_uri TEXT,
      tags_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS animations (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      duration_ms INTEGER NOT NULL,
      loop INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS animation_keyframes (
      id TEXT PRIMARY KEY NOT NULL,
      animation_id TEXT NOT NULL,
      pose_id TEXT NOT NULL,
      time_ms INTEGER NOT NULL,
      easing TEXT NOT NULL DEFAULT 'linear',
      FOREIGN KEY (animation_id) REFERENCES animations(id) ON DELETE CASCADE,
      FOREIGN KEY (pose_id) REFERENCES poses(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS scenes (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      background_asset_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS scene_model_instances (
      id TEXT PRIMARY KEY NOT NULL,
      scene_id TEXT NOT NULL,
      pose_id TEXT,
      animation_id TEXT,
      x REAL NOT NULL DEFAULT 0,
      y REAL NOT NULL DEFAULT 0,
      z REAL NOT NULL DEFAULT 0,
      rotation_y REAL NOT NULL DEFAULT 0,
      scale REAL NOT NULL DEFAULT 1,
      label TEXT,
      FOREIGN KEY (scene_id) REFERENCES scenes(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS scene_props (
      id TEXT PRIMARY KEY NOT NULL,
      scene_id TEXT NOT NULL,
      asset_id TEXT NOT NULL,
      x REAL NOT NULL DEFAULT 0,
      y REAL NOT NULL DEFAULT 0,
      z REAL NOT NULL DEFAULT 0,
      rotation_y REAL NOT NULL DEFAULT 0,
      scale REAL NOT NULL DEFAULT 1,
      FOREIGN KEY (scene_id) REFERENCES scenes(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS exports (
      id TEXT PRIMARY KEY NOT NULL,
      kind TEXT NOT NULL,
      source_id TEXT NOT NULL,
      file_uri TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_keyframes_animation
      ON animation_keyframes(animation_id);
    CREATE INDEX IF NOT EXISTS idx_scene_models_scene
      ON scene_model_instances(scene_id);
    CREATE INDEX IF NOT EXISTS idx_scene_props_scene
      ON scene_props(scene_id);
  `);

  // Example of the safeAlter pattern for future non-destructive migrations:
  // safeAlter(db, "poses", "difficulty", "TEXT DEFAULT 'normal'");
}
