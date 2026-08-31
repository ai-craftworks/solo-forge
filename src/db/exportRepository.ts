import { getDb } from "./database";
import { ExportRecord, ExportKind } from "@/types/domain";

interface ExportRow {
  id: string;
  kind: string;
  source_id: string;
  file_uri: string;
  created_at: string;
}

function rowToExport(row: ExportRow): ExportRecord {
  return {
    id: row.id,
    kind: row.kind as ExportKind,
    sourceId: row.source_id,
    fileUri: row.file_uri,
    createdAt: row.created_at,
  };
}

export function listExports(kind?: ExportKind): ExportRecord[] {
  const db = getDb();
  const rows = kind
    ? db.getAllSync<ExportRow>(
        "SELECT * FROM exports WHERE kind = ? ORDER BY created_at DESC;",
        [kind]
      )
    : db.getAllSync<ExportRow>(
        "SELECT * FROM exports ORDER BY created_at DESC;"
      );
  return rows.map(rowToExport);
}

export function recordExport(record: ExportRecord): void {
  const db = getDb();
  db.runSync(
    `INSERT INTO exports (id, kind, source_id, file_uri, created_at)
     VALUES (?, ?, ?, ?, ?);`,
    [record.id, record.kind, record.sourceId, record.fileUri, record.createdAt]
  );
}

export function deleteExport(id: string): void {
  const db = getDb();
  db.runSync("DELETE FROM exports WHERE id = ?;", [id]);
}
