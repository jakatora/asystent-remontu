import { FINISH_CATALOG, getFinishProduct, type FinishProduct } from './finish-catalog';
import { fixtureSupportsTier } from './fixture-prices';
import { estimateRoomCost } from './room-cost';
import type { FurnitureKind, RoomDesign } from '@/types/room-designer';

export interface BudgetSuggestion {
  readonly id: string;
  readonly labelPl: string;
  readonly savingPLN: number;
  readonly apply:
    | { type: 'tier'; kind: FurnitureKind }
    | { type: 'floor'; materialId: string }
    | { type: 'wall'; materialId: string };
}

export function budgetStatus(design: RoomDesign): { targetPLN: number | null; totalPLN: number; remainingPLN: number | null; overPLN: number } {
  const totalPLN = estimateRoomCost(design).totalPLN;
  const targetPLN = design.targetBudgetPLN ?? null;
  if (targetPLN == null) return { targetPLN, totalPLN, remainingPLN: null, overPLN: 0 };
  const delta = Math.round((targetPLN - totalPLN) * 100) / 100;
  return { targetPLN, totalPLN, remainingPLN: delta, overPLN: delta < 0 ? Math.abs(delta) : 0 };
}

export function suggestBudgetAlternatives(design: RoomDesign): BudgetSuggestion[] {
  const current = estimateRoomCost(design).totalPLN;
  const suggestions: BudgetSuggestion[] = [];

  const kinds = new Set(design.items.map((item) => item.kind));
  for (const kind of kinds) {
    if (!fixtureSupportsTier(kind) || design.fixtureTiers?.[kind] === 'budget') continue;
    const next = estimateRoomCost({ ...design, fixtureTiers: { ...(design.fixtureTiers ?? {}), [kind]: 'budget' } }).totalPLN;
    const saving = Math.round((current - next) * 100) / 100;
    if (saving > 1) suggestions.push({ id: `tier-${kind}`, labelPl: `Tańszy wariant: ${kind}`, savingPLN: saving, apply: { type: 'tier', kind } });
  }

  const floor = getFinishProduct(design.floorMaterialId);
  const cheaperFloor = cheaperFinish(floor, 'floor');
  if (cheaperFloor) {
    const next = estimateRoomCost({ ...design, floorMaterialId: cheaperFloor.id }).totalPLN;
    const saving = Math.round((current - next) * 100) / 100;
    if (saving > 1) suggestions.push({ id: `floor-${cheaperFloor.id}`, labelPl: cheaperFloor.namePl, savingPLN: saving, apply: { type: 'floor', materialId: cheaperFloor.id } });
  }

  const wall = getFinishProduct(design.wallMaterialId);
  const cheaperWall = cheaperFinish(wall, 'wall');
  if (cheaperWall) {
    const next = estimateRoomCost({ ...design, wallMaterialId: cheaperWall.id }).totalPLN;
    const saving = Math.round((current - next) * 100) / 100;
    if (saving > 1) suggestions.push({ id: `wall-${cheaperWall.id}`, labelPl: cheaperWall.namePl, savingPLN: saving, apply: { type: 'wall', materialId: cheaperWall.id } });
  }

  return suggestions.sort((a, b) => b.savingPLN - a.savingPLN).slice(0, 4);
}

function cheaperFinish(current: FinishProduct | undefined, surface: 'floor' | 'wall'): FinishProduct | undefined {
  if (!current?.pricePerM2) return undefined;
  return FINISH_CATALOG.filter((item) => {
    if (item.id === current.id || item.pricePerM2 == null || current.pricePerM2 == null || item.pricePerM2 >= current.pricePerM2) return false;
    if (surface === 'floor') return item.appliesTo !== 'wall' && (item.floorFinish == null || item.floorFinish === current.floorFinish || item.category === current.category);
    return item.appliesTo !== 'floor' && (item.wallFinish == null || item.wallFinish === current.wallFinish || item.category === current.category);
  }).sort((a, b) => (a.pricePerM2 ?? Number.POSITIVE_INFINITY) - (b.pricePerM2 ?? Number.POSITIVE_INFINITY))[0];
}
