import { shoppingCommands } from '@/features/room-designer/sync-shopping';
import type { RoomDesign } from '@/types/room-designer';
import { getDb } from '../client';
import type { ShoppingItemRow } from '@/types/db';
import type { ShoppingItem, ShoppingItemType, ShoppingTier } from '@/types/domain';
import { generateId } from '@/shared/lib/id';
import { nowISO } from '@/shared/lib/date';

function fromRow(row: ShoppingItemRow): ShoppingItem {
  return {
    id: row.id,
    projectId: row.project_id,
    materialId: row.material_id,
    name: row.name,
    quantity: row.quantity,
    unit: row.unit,
    estimatedPrice: row.estimated_price,
    purchased: row.purchased === 1,
    owned: row.owned === 1,
    itemType: (row.item_type as ShoppingItemType) ?? 'material',
    tier: (row.tier as ShoppingTier) ?? 'standard',
    category: row.category ?? undefined,
    customPrice: row.custom_price ?? undefined,
    customQuantity: row.custom_quantity ?? undefined,
    notes: row.notes ?? undefined,
    createdAt: row.created_at,
  };
}

export const shoppingRepo = {
  /** Append newly measured laminate requirements without regenerating a list. */
  async ensureLaminateSupply(item: Omit<ShoppingItem, 'id'>): Promise<void> {
    if (!['laminate-joint-tape', 'threshold-fixings'].includes(item.materialId) || item.itemType !== 'material') throw Error('Unexpected required laminate material');
    const db = await getDb();
    await db.runAsync(`INSERT INTO shopping_items
      (id, project_id, material_id, name, quantity, unit, estimated_price, purchased, notes, created_at, owned, item_type, tier, category)
      SELECT ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, 0, 'material', 'standard', ?
      WHERE NOT EXISTS (SELECT 1 FROM shopping_items WHERE project_id = ? AND material_id = ? AND item_type = 'material')`,
    [generateId('shop'), item.projectId, item.materialId, item.name, item.quantity, item.unit, item.estimatedPrice, item.notes ?? null,
      item.createdAt || nowISO(), item.category ?? null, item.projectId, item.materialId]);
  },
  /** Append one newly required line to saved lists, atomically across tabs.
   * Existing quantities, prices, ownership and manual rows are preserved. */
  async ensureBasinFixings(item: Omit<ShoppingItem, 'id'>): Promise<void> {
    if (item.materialId !== 'basin-fixings' || item.itemType !== 'material') throw Error('Unexpected required shopping material');
    const db = await getDb();
    await db.runAsync(`INSERT INTO shopping_items
      (id, project_id, material_id, name, quantity, unit, estimated_price, purchased, notes, created_at, owned, item_type, tier, category)
      SELECT ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, 0, 'material', 'standard', ?
      WHERE NOT EXISTS (SELECT 1 FROM shopping_items WHERE project_id = ? AND material_id = ? AND item_type = 'material')`,
      [generateId('shop'), item.projectId, item.materialId, item.name, item.quantity, item.unit, item.estimatedPrice, item.notes ?? null,
        item.createdAt || nowISO(), item.category ?? null, item.projectId, item.materialId]);
  },
  async findByProject(projectId: string): Promise<ShoppingItem[]> {
    const db = await getDb();
    const rows = await db.getAllAsync<ShoppingItemRow>(
      `SELECT * FROM shopping_items
       WHERE project_id = ?
       ORDER BY owned ASC, purchased ASC, item_type ASC, name ASC`,
      [projectId]
    );
    return rows.map(fromRow);
  },

  async insert(item: Omit<ShoppingItem, 'id'>): Promise<string> {
    const db = await getDb();
    const id = generateId('shop');
    const createdAt = item.createdAt || nowISO();

    await db.runAsync(
      `INSERT INTO shopping_items
         (id, project_id, material_id, name, quantity, unit, estimated_price,
          purchased, notes, created_at, owned, item_type, tier, category,
          custom_price, custom_quantity)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        item.projectId,
        item.materialId,
        item.name,
        item.quantity,
        item.unit,
        item.estimatedPrice,
        item.purchased ? 1 : 0,
        item.notes ?? null,
        createdAt,
        item.owned ? 1 : 0,
        item.itemType ?? 'material',
        item.tier ?? 'standard',
        item.category ?? null,
        item.customPrice ?? null,
        item.customQuantity ?? null,
      ]
    );
    return id;
  },

  async insertMany(items: Omit<ShoppingItem, 'id'>[]): Promise<string[]> {
    const ids: string[] = [];
    for (const item of items) {
      const id = await this.insert(item);
      ids.push(id);
    }
    return ids;
  },

  async toggle(id: string, purchased: boolean): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      'UPDATE shopping_items SET purchased = ? WHERE id = ?',
      [purchased ? 1 : 0, id]
    );
  },

  async setOwned(id: string, owned: boolean): Promise<void> {
    const db = await getDb();
    if (owned) {
      await db.runAsync(
        'UPDATE shopping_items SET owned = 1, purchased = 0 WHERE id = ?',
        [id]
      );
    } else {
      await db.runAsync(
        'UPDATE shopping_items SET owned = 0 WHERE id = ?',
        [id]
      );
    }
  },

  async syncDesign(design:RoomDesign):Promise<void> {
    const db=await getDb();
    await db.runBatchAsync(shoppingCommands(design,()=>generateId('shop'),nowISO()));
  },

  async updatePrice(id: string, price: number): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      'UPDATE shopping_items SET custom_price = ? WHERE id = ?',
      [price, id]
    );
  },

  async updateQuantity(id: string, quantity: number, basis?: Pick<ShoppingItem, 'unit' | 'name'>): Promise<void> {
    if (!Number.isFinite(quantity) || quantity < 0) throw new Error('Invalid shopping quantity');
    const db = await getDb();
    if (basis) {
      if (!basis.unit.trim() || !basis.name.trim()) throw new Error('Missing quantity basis');
      await db.runAsync(`UPDATE shopping_items SET
        custom_price = CASE WHEN name <> ? OR unit <> ? THEN NULL ELSE custom_price END,
        estimated_price = CASE WHEN name <> ? OR unit <> ? THEN 0 ELSE estimated_price END,
        owned = CASE WHEN name <> ? OR unit <> ? OR COALESCE(custom_quantity, quantity) <> ? THEN 0 ELSE owned END,
        purchased = CASE WHEN name <> ? OR unit <> ? OR COALESCE(custom_quantity, quantity) <> ? THEN 0 ELSE purchased END,
        custom_quantity = ?, unit = ?, name = ? WHERE id = ?`,
      [basis.name, basis.unit, basis.name, basis.unit, basis.name, basis.unit, quantity,
        basis.name, basis.unit, quantity, quantity, basis.unit, basis.name, id]);
      return;
    }
    await db.runAsync(
      'UPDATE shopping_items SET custom_quantity = ? WHERE id = ?',
      [quantity, id]
    );
  },

  async setTier(id: string, tier: ShoppingTier): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      'UPDATE shopping_items SET tier = ? WHERE id = ?',
      [tier, id]
    );
  },

  async delete(id: string): Promise<void> {
    const db = await getDb();
    await db.runAsync('DELETE FROM shopping_items WHERE id = ?', [id]);
  },

  async deleteByProject(projectId: string): Promise<void> {
    const db = await getDb();
    await db.runAsync('DELETE FROM shopping_items WHERE project_id = ?', [projectId]);
  },
};
