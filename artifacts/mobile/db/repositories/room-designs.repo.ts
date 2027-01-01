import { getDb } from '../client';
import { parseDesign, serializeDesign } from '@/features/room-designer/serialize';
import type { RoomDesign } from '@/types/room-designer';

interface RoomDesignRow {
  id: string;
  name: string;
  room_type: string;
  project_id: string | null;
  payload: string;
  created_at: string;
  updated_at: string;
}

function fromRow(row: RoomDesignRow): RoomDesign | null {
  return parseDesign(row.payload);
}

export const roomDesignsRepo = {
  async findAll(): Promise<RoomDesign[]> {
    const db = await getDb();
    const rows = await db.getAllAsync<RoomDesignRow>(
      'SELECT * FROM room_designs ORDER BY updated_at DESC'
    );
    return rows.map(fromRow).filter((design): design is RoomDesign => design !== null);
  },

  async findById(id: string): Promise<RoomDesign | null> {
    const db = await getDb();
    const row = await db.getFirstAsync<RoomDesignRow>(
      'SELECT * FROM room_designs WHERE id = ?',
      [id]
    );
    return row ? fromRow(row) : null;
  },

  async findByProject(projectId: string): Promise<RoomDesign[]> {
    const db = await getDb();
    const rows = await db.getAllAsync<RoomDesignRow>(
      'SELECT * FROM room_designs WHERE project_id = ? ORDER BY updated_at DESC',
      [projectId]
    );
    return rows.map(fromRow).filter((design): design is RoomDesign => design !== null);
  },

  async save(design: RoomDesign): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      `INSERT OR REPLACE INTO room_designs
         (id, name, room_type, project_id, payload, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        design.id,
        design.name,
        design.roomType,
        design.projectId ?? null,
        serializeDesign(design),
        design.createdAt,
        design.updatedAt,
      ]
    );
  },

  async remove(id: string): Promise<void> {
    const db = await getDb();
    await db.runAsync('DELETE FROM room_designs WHERE id = ?', [id]);
  },
};
