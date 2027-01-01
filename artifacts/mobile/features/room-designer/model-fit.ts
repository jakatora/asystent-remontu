import { minAxisCm } from './dimension-limits';
import type { MountDraft } from './wall-mount';
import type { FixtureModel, PlacedItem, RoomDesign } from '@/types/room-designer';
import { fitsAtPosition, placePurchasedModel, type FurnitureWall } from './fixture-placement';
import { layoutIssues, swingConflicts } from './opening-products';
import { parseDecimal } from './products';

export function dimensionFields(kind: PlacedItem['kind'], fields: readonly string[]) {
  return fields.slice(0, 3).map((v, i) => parseDecimal(v, minAxisCm(kind, i), 2000));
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
  if (height > design.heightM * 100 + 1e-6) return { state: 'tall' } as const;
  const placed = placePurchasedModel(
    design,
    { ...item, widthM: width / 100, depthM: depth / 100, heightM: height / 100 },
    wall,
    replaceId,
    mount
  );
  if (!placed) return { state: 'blocked' } as const;
  const others = design.items.filter((i) => i.id !== placed.id && i.id !== replaceId);
  const target = { ...design, items: [...others, placed] };
  const problems = layoutIssues(target);
  const old = new Set(layoutIssues({ ...design, items: others }).map((i) => i.itemId + '-' + i.reason));
  const warnings = problems.filter((p) => !old.has(p.itemId + '-' + p.reason));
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
