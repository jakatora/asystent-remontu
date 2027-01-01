import type { DatabaseCommand } from '@/db/connection';
import type { RoomDesign } from '@/types/room-designer';
import { shoppingLinesFromCost } from './cost-export';

// Called inside one database batch. Never regenerate another room's purchases
// or remove rows marked purchased, owned or manually edited.
export function shoppingCommands(design: RoomDesign, makeId: () => string, now: string) {
  const project = design.projectId;
  if (!project || !design.id) throw Error('missing_project');
  const prefix = 'designer:' + design.id + ':';
  const lines = shoppingLinesFromCost(design);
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
    const type = item.materialId.startsWith('designer-cost-tool:') ? 'tool' : 'material';
    commands.push(
      {
        sql: `UPDATE shopping_items SET name=?,quantity=?,unit=?,estimated_price=?,notes=?,item_type=?
        WHERE project_id=? AND material_id=? AND purchased=0 AND owned=0`,
        params: [item.name, item.quantity, item.unit, item.estimatedPrice, item.notes, type, project, material],
      },
      {
        sql: `INSERT INTO shopping_items (id,project_id,material_id,name,quantity,unit,estimated_price,purchased,notes,created_at,owned,item_type,tier)
        SELECT ?,?,?,?,?,?,?,0,?,?,0,?,'standard'
        WHERE NOT EXISTS (SELECT 1 FROM shopping_items WHERE project_id=? AND material_id=?)`,
        params: [
          makeId(),
          project,
          material,
          item.name,
          item.quantity,
          item.unit,
          item.estimatedPrice,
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
