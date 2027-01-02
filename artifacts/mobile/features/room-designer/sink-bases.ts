import type { PlacedItem, RoomDesign } from '@/types/room-designer';
import { isSinkBase, sinkBaseKind } from './sink-products';
import { applyKitchenPlan, kitchenPreview, kitchenRows, rowSpaces } from './kitchen-rows';
import { modulesFor, suggestRows, type KitchenDraft } from './kitchen-modules';
import { cmText, initialMount, mountSegments } from './wall-mount';
import { findClearanceIssues } from './geometry';

export type SinkBase = {
  key: string;
  item: PlacedItem;
  location: string;
  create?: KitchenDraft;
  price?: number;
  owned?: boolean;
  custom?: boolean;
  store?: string;
  room?: RoomDesign;
  description?: string;
  depths?: string;
  warning?: string;
  issues?: number;
  parts?: string[];
  cabinets?: { sku: string; amount: number; unit: string; quantity: number }[];
};
export function sinkBases(design: RoomDesign) {
  const walls = mountSegments(design);
  return design.items.filter(isSinkBase).map((item): SinkBase => {
    const fields = initialMount(design, item);
    const wall = walls.find((w) => w.id === fields.segment);
    return {
      item,
      key: item.id,
      location: (wall?.name ?? 'Na planie') + ' · ' + fields.left + ' cm od lewej',
    };
  });
}
const options = () =>
  modulesFor('lower').filter((c) => c.cabinet === 'lower' && sinkBaseKind(c.name) === 'stated');

function preview(
  d: RoomDesign,
  create: KitchenDraft,
  target: number,
  key: string,
  location: string
): SinkBase | undefined {
  const plan = kitchenPreview(d, create);
  if (!plan.valid || plan.conflicts.length) return;
  const room = { ...d, ...applyKitchenPlan(d, create, plan, true) };
  const pre = new Set(
    findClearanceIssues(d)
      .filter((i) => i.reason === 'front')
      .map((i) => i.itemId)
  );
  const tight = findClearanceIssues(room).filter((i) => i.reason === 'front' && !pre.has(i.itemId));
  const unit = plan.units[target];
  return {
    key,
    item: unit.item,
    create,
    room,
    location,
    store: unit.card.store,
    price: plan.missing ? undefined : plan.cost / 100,
    owned: plan.units.every((u) => u.owned),
    custom: plan.units.some((u) => u.manual != null || u.owned),
    warning: tight.length ? 'Mniej miejsca przed meblami. Sprawdź przejścia.' : undefined,
    issues: tight.length,
    parts: plan.units.map((u) => u.card.name),
    cabinets: plan.units.every((u) => u.card.store === 'merkurymarket' && u.price != null)
      ? plan.units
          .filter((u) => !u.owned)
          .map((u) => ({ sku: u.card.sku, amount: Math.round(u.price! * 100), quantity: 1, unit: 'szt.' }))
      : undefined,
  };
}
export function newSinkBases(d: RoomDesign) {
  const gaps = rowSpaces(d, { level: 'lower', bottom: '0', edit: [] });
  const results: SinkBase[] = [];
  for (const card of options()) {
    let best: SinkBase | undefined;
    for (const g of gaps) {
      const span = card.widthCm / 100;
      if (g.span + 0.00001 < span) continue;
      for (const left of new Set([g.left, g.left + g.span - span])) {
        const create: KitchenDraft = {
          level: 'lower',
          bottom: '0',
          edit: [],
          segment: g.segment.id,
          left: cmText(left),
          span: cmText(span),
          parts: [{ url: card.sourceUrl }],
        };
        const next = preview(d, create, 0, card.sku, g.segment.name + ' · ' + create.left + ' cm od lewej');
        if (next && (!best || next.issues! < best.issues!)) best = next;
        if (best?.issues === 0) break;
      }
      if (best?.issues === 0) break;
    }
    if (best) results.push(best);
  }
  return results;
}

// The starter counter is a single schematic block. Replace it
// only after explicit selection, never replace real purchased cabinets.
export function sinkRowOptions(d: RoomDesign) {
  const results: SinkBase[] = [];
  const walls = mountSegments(d);
  const lower = modulesFor('lower');
  for (const row of kitchenRows(d).filter((r) => r.parts.length === 0 && r.edit.length === 1)) {
    const item = d.items.find((i) => i.id === row.edit[0]);
    if (
      !item ||
      item.model ||
      item.kind !== 'kitchen-counter' ||
      d.ownedItemIds?.includes(item.id) ||
      d.priceOverrides?.[item.id] != null
    )
      continue;
    const wall = walls.find((w) => w.id === row.segment);
    if (!wall) continue;
    for (const base of options()) {
      if (!base.series || !base.value) continue;
      const rest = item.widthM - base.widthCm / 100;
      if (rest <= 0) continue;
      const matching = lower.filter(
        (c) =>
          c.store === base.store &&
          c.series === base.series &&
          c.heightCm === base.heightCm &&
          c.colour === base.colour &&
          c.caseColour === base.caseColour &&
          c.depthCm === base.depthCm
      );
      // Do not mix unrelated depths; a few ranges have a shallower sink cabinet
      // (open back for plumbing). Show that difference in the summary.
      const bySeries = lower.filter(
        (c) =>
          c.store === base.store &&
          c.series === base.series &&
          c.heightCm === base.heightCm &&
          c.colour === base.colour &&
          c.caseColour === base.caseColour &&
          c.depthCm >= base.depthCm &&
          c.depthCm - base.depthCm <= 0.50001
      );
      const other = [...suggestRows(matching, rest, 23), ...suggestRows(bySeries, rest, 23)].find(
        (o) => Math.abs(o.width - rest) < 0.00001
      );
      if (!other) continue;
      const parts = other.cards.map((c) => ({ url: c.sourceUrl }));
      const index = Math.floor(parts.length / 2);
      parts.splice(index, 0, { url: base.sourceUrl });
      const key = 'set-' + base.sku + '-' + results.length;
      const result = preview(d, { ...row, parts }, index, key, wall.name + ' · rząd ' + row.span + ' cm');
      if (result)
        results.push({
          ...result,
          description: other.series + ' · ' + parts.length + ' szt. · ' + row.span + ' cm',
          depths: [...new Set([base.depthCm, ...other.cards.map((c) => c.depthCm)])]
            .map((n) => String(n).replace('.', ','))
            .join(' i '),
        });
    }
  }
  return results.sort(
    (a, b) => (a.issues ?? 0) - (b.issues ?? 0) || (a.price ?? Infinity) - (b.price ?? Infinity)
  );
}
