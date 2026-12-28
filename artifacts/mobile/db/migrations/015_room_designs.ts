import type * as SQLite from 'expo-sqlite';

export async function migration_015(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS room_designs (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      room_type   TEXT NOT NULL,
      project_id  TEXT,
      payload     TEXT NOT NULL,
      created_at  TEXT NOT NULL,
      updated_at  TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_room_designs_updated
      ON room_designs (updated_at DESC);

    CREATE INDEX IF NOT EXISTS idx_room_designs_project
      ON room_designs (project_id);
  `);
}
