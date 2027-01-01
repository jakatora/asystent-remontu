import type { ShoppingItem } from '@/types/domain';

type PieceLine = {
  materialId: string;
  quantity: number;
  unit: string;
  alternateId?: string;
  legacyId?: string;
  modelUrl?: string;
};

const cartPrefix = 'designer-cost-store:';
const marker = ':sku:';
function pieceSku(item: PieceLine) {
  if (item.unit !== 'szt.') return;
  if (item.materialId.startsWith(cartPrefix)) return item.materialId.slice(cartPrefix.length);
  const position = item.materialId.indexOf(marker);
  if (position >= 0 && item.modelUrl) return item.materialId.slice(position + marker.length);
}

type Group = { cart: string; alternate: string; suffix: string; demands: PieceLine[] };

export function pieceGroups(lines: PieceLine[]) {
  const groups = new Map<string, Group>();
  const byMaterial = new Map<string, Group>();
  for (const line of lines) {
    const sku = pieceSku(line);
    if (!sku) continue;
    const cart = cartPrefix + sku;
    const group = groups.get(sku) ?? {
      cart,
      alternate: cart,
      suffix: marker + sku,
      demands: [] as PieceLine[],
    };
    if (line.alternateId) group.alternate = line.alternateId;
    group.demands.push(line);
    groups.set(sku, group);
    byMaterial.set(line.materialId, group);
  }
  return byMaterial;
}

// Model slots are separate cost lines. Apply payments to their exact slot first,
// then share surplus (including purchases made before placement) once per SKU.
// Work backwards to keep the first uncovered slot covered by any spare pieces.
export function pieceCredits(
  lines: PieceLine[],
  rows: readonly ShoppingItem[],
  roomId: string,
  projectId: string
) {
  const prefix = 'designer:' + roomId + ':';
  const paid = rows.filter(
    (r) =>
      r.projectId === projectId &&
      r.unit === 'szt.' &&
      (r.purchased || r.owned) &&
      r.materialId?.startsWith(prefix)
  );
  const result = new Map<string, number>();
  if (!paid.length) return result;
  for (const group of new Set(pieceGroups(lines).values())) {
    const exact = new Map<string, number>();
    let missing = group.demands.reduce((n, d) => n + d.quantity, 0);
    for (const row of paid) {
      let id = row.materialId.slice(prefix.length);
      if (id === group.alternate) id = group.cart;
      if (id !== group.cart && !(id.startsWith('designer-cost-') && id.endsWith(group.suffix))) {
        const old = group.demands.find(
          (d) => d.legacyId === id && d.modelUrl && row.notes?.endsWith(d.modelUrl)
        );
        if (!old) continue;
        id = old.materialId;
      }
      const qty = row.customQuantity ?? row.quantity;
      missing -= qty;
      exact.set(id, (exact.get(id) ?? 0) + qty);
    }
    for (let i = group.demands.length - 1; i >= 0; i--) {
      const line = group.demands[i];
      const available = Math.max(0, line.quantity - (exact.get(line.materialId) ?? 0));
      const remaining = Math.min(available, Math.max(0, missing));
      result.set(line.materialId, line.quantity - remaining);
      missing -= remaining;
    }
  }
  return result;
}

// SQLite computes the same balance inside the write batch using current data.
// Each line keeps its own price, notes, ID and edits. Paid rows are never split.
export function pieceBalance(group: Group, project: string, prefix: string, material: string) {
  const slots = group.demands.map((d) => [prefix + d.materialId, d.quantity]);
  const cart = prefix + group.cart;
  const alternate = prefix + group.alternate;
  const start = prefix + 'designer-cost-';
  return {
    delta: `WITH stock AS (
      SELECT CASE WHEN material_id=? THEN ? ELSE material_id END AS line_id,
        SUM(COALESCE(custom_quantity,quantity)) AS qty
      FROM shopping_items
      WHERE project_id=? AND unit='szt.' AND (purchased=1 OR owned=1)
        AND (material_id IN (?,?) OR (substr(material_id,1,length(?))=? AND substr(material_id,-length(?))=?))
      GROUP BY line_id
    ), demand AS (
      SELECT key AS pos,json_extract(value,'$[0]') AS line_id,json_extract(value,'$[1]') AS need
      FROM json_each(?)
    ), slots AS (
      SELECT demand.*, MAX(0,need-COALESCE(stock.qty,0)) AS uncovered
      FROM demand LEFT JOIN stock USING (line_id)
    ), required(qty) AS (
      SELECT ROUND(MIN(slot.uncovered,MAX(0,
        (SELECT SUM(need) FROM demand) - COALESCE((SELECT SUM(qty) FROM stock),0)
        - COALESCE((SELECT SUM(uncovered) FROM slots WHERE pos>slot.pos),0)
      )),6) FROM slots slot WHERE slot.line_id=?
    ) `,
    measure: [
      alternate,
      cart,
      project,
      cart,
      alternate,
      start,
      start,
      group.suffix,
      group.suffix,
      JSON.stringify(slots),
      material,
    ],
  };
}
