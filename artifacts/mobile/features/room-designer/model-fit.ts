import { sizeWithBase } from './shower-trays';
import { minAxisCm } from './dimension-limits';
import { initialMount, mountLayout, type MountDraft } from './wall-mount';
import type { FixtureModel, PlacedItem, RoomDesign } from '@/types/room-designer';
import { fitsAtPosition, placePurchasedModel, type FurnitureWall } from './fixture-placement';
import { layoutIssues, swingConflicts } from './opening-products';
import { parseDecimal } from './products';

export function dimensionFields(kind: PlacedItem['kind'], fields: readonly string[]) {
  return fields.slice(0, 3).map((v, i) => parseDecimal(v, minAxisCm(kind, i), 2000));
}
function addedIssues(room: RoomDesign) {
  const previous = new Set(layoutIssues(room).map((i) => i.itemId + '-' + i.reason));
  return (placed: PlacedItem) =>
    layoutIssues({ ...room, items: [...room.items, placed] }).filter(
      (i) => !previous.has(i.itemId + '-' + i.reason)
    );
}

// Look for a free position without changing the product, its elevation, or the user's plan.
export function mountSuggestion(design: RoomDesign, item: PlacedItem, draft: MountDraft, replaceId?: string) {
  if (item.kind !== 'washbasin') return;
  const current = mountLayout(design, item, draft, replaceId);
  if (!current || current.base <= 0 || current.top > design.heightM) return;
  const items = design.items.filter((p) => p.id !== item.id && p.id !== replaceId);
  const room = { ...design, items };
  const issues = addedIssues(room);
  const warnings = issues(current.placed);
  if (!current.error && !warnings.length) return;
  const front = warnings.find((p) => p.reason === 'front');
  const label = front && (items.find((x) => x.id === front.itemId)?.name ?? item.name);
  for (const wall of [current.wall.wall, 'auto', 'south', 'north', 'east', 'west'] as const) {
    const option = placePurchasedModel(room, current.placed, wall);
    if (!option) continue;
    const candidate = { ...initialMount(room, option), bottom: draft.bottom };
    const test = mountLayout(room, option, candidate);
    if (!test || test.error || issues(test.placed).length) continue;
    return { draft: candidate, wall: test.wall.name, front: current.error ? undefined : label };
  }
}

export function checkFit(
  design: RoomDesign,
  item: PlacedItem,
  fields: readonly string[],
  wall?: FurnitureWall,
  replaceId?: string,
  table?: FixtureModel['table'],
  mount?: MountDraft
) {
  const [width, depth, height] = dimensionFields(item.kind, fields);
  if (!width || !depth || !height) return { state: 'input' } as const;
  const source = item.showerBase ? design.items.find(i => i.id === item.id) : undefined;
  const size = sizeWithBase(source, item.model?.url, width / 100, depth / 100, height / 100);
  if (size.heightM > design.heightM + 1e-8) return { state: 'tall' } as const;
  const placed = placePurchasedModel(
    design,
    { ...item, ...size },
    wall,
    replaceId,
    mount
  );
  if (!placed) return { state: 'blocked' } as const;
  const others = design.items.filter((i) => i.id !== placed.id && i.id !== replaceId);
  const warnings = addedIssues({ ...design, items: others })(placed);
  const alternative =
    table && width === table.closedCm && depth === table.depthCm && height === table.heightCm
      ? { ...placed, widthM: table.openCm / 100 }
      : undefined;
  const unfolds = alternative
    ? fitsAtPosition(design, alternative, replaceId) &&
      !design.openings.some((o) => swingConflicts({ ...design, items: [alternative] }, o).length)
    : undefined;
  return { state: 'placed', placed, others, alternative, unfolds, warnings } as const;
}
export type ModelFit = ReturnType<typeof checkFit>;
