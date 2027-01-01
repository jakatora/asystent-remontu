import type { DatabaseCommand } from '@/db/connection';
import type { RoomDesign } from '@/types/room-designer';
import { pieceBalance, pieceGroups } from './piece-credits';
import { shoppingLinesFromCost } from './cost-export';

// Called inside one database batch. Never regenerate another room's purchases
// or remove rows marked purchased, owned or manually edited.
export function shoppingCommands(design: RoomDesign, makeId: () => string, now: string) {
  const project = design.projectId;
  if (!project || !design.id) throw Error('missing_project');
  const prefix = 'designer:' + design.id + ':';
  const lines = shoppingLinesFromCost(design);
  const groups = pieceGroups(lines);
  const commands: DatabaseCommand[] = [
    {
      sql: `DELETE FROM shopping_items WHERE project_id=? AND substr(material_id,1,length(?))=?
      AND purchased=0 AND owned=0 AND custom_price IS NULL AND custom_quantity IS NULL
      AND material_id NOT IN (SELECT value FROM json_each(?))`,
      params: [project, prefix, prefix, JSON.stringify(lines.map((l) => prefix + l.materialId))],
    },
  ];
  for (const item of lines) {
    const material = prefix + item.materialId;
    if (item.legacyId && item.modelUrl) {
      // Upgrade only a matching pre-SKU record. Do not copy a previous
      // model's custom price, purchase status or ownership to its replacement.
      commands.push({
        sql: `UPDATE shopping_items SET material_id=? WHERE project_id=? AND material_id=?
          AND substr(notes,-length(?))=? AND unit=?
          AND (purchased=1 OR owned=1 OR NOT EXISTS(SELECT 1 FROM shopping_items WHERE project_id=? AND material_id=?))`,
        params: [
          material,
          project,
          prefix + item.legacyId,
          item.modelUrl,
          item.modelUrl,
          item.unit,
          project,
          material,
        ],
      });
    }
  }
  // All legacy model rows must have their SKU before any group is balanced.
  for (const item of lines) {
    const material = prefix + item.materialId;
    const type = item.tool ? 'tool' : 'material';
    const alternate = item.alternateId ? prefix + item.alternateId : material;
    if (item.alternateId) {
      // Transfer outstanding manual edits only. Paid rows retain their original
      // ID so a second sync (also after Undo) counts each purchase exactly once.
      commands.push({
        sql: `UPDATE shopping_items SET material_id=? WHERE project_id=? AND material_id=? AND unit=?
          AND purchased=0 AND owned=0 AND NOT EXISTS (
            SELECT 1 FROM shopping_items WHERE project_id=? AND material_id=? AND purchased=0 AND owned=0
          )`,
        params: [material, project, alternate, item.unit, project, material],
      });
    }
    // Multiple paid rows can cover successive increases in demand. Keep their IDs,
    // unit prices and quantities. Only the outstanding row follows a new measurement.
    const group = groups.get(item.materialId);
    const { delta, measure } = group
      ? pieceBalance(group, project, prefix, material)
      : {
          delta: `WITH required(qty) AS (
      SELECT ROUND(? - COALESCE(SUM(COALESCE(custom_quantity,quantity)),0),6)
      FROM shopping_items WHERE project_id=? AND material_id IN (?,?) AND unit=? AND (purchased=1 OR owned=1)
    ) `,
          measure: [item.quantity, project, material, alternate, item.unit],
        };
    const outstanding = 'project_id=? AND material_id=? AND purchased=0 AND owned=0';
    commands.push(
      {
        sql:
          delta +
          `DELETE FROM shopping_items WHERE ${outstanding}
          AND custom_price IS NULL AND custom_quantity IS NULL
          AND ((SELECT qty FROM required)<=0 OR id<>(
            SELECT id FROM shopping_items WHERE ${outstanding}
            ORDER BY (custom_price IS NOT NULL OR custom_quantity IS NOT NULL) DESC,created_at,id LIMIT 1
          ))`,
        params: [...measure, project, material, project, material],
      },
      {
        sql:
          delta +
          `UPDATE shopping_items SET name=?,quantity=(SELECT qty FROM required),unit=?,
          estimated_price=ROUND(?*(SELECT qty FROM required),2),notes=?,item_type=?
          WHERE ${outstanding} AND (SELECT qty FROM required)>0`,
        params: [...measure, item.name, item.unit, item.unitPrice, item.notes, type, project, material],
      },
      {
        sql:
          delta +
          `INSERT INTO shopping_items (id,project_id,material_id,name,quantity,unit,estimated_price,purchased,notes,created_at,owned,item_type,tier)
          SELECT ?,?,?,?,qty,?,ROUND(?*qty,2),0,?,?,0,?,'standard' FROM required
          WHERE qty>0 AND NOT EXISTS (SELECT 1 FROM shopping_items WHERE ${outstanding})`,
        params: [
          ...measure,
          makeId(),
          project,
          material,
          item.name,
          item.unit,
          item.unitPrice,
          item.notes,
          now,
          type,
          project,
          material,
        ],
      }
    );
  }
  return commands;
}
