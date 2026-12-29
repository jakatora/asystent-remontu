import { getLaborRate } from '@/data/prices/labor-rates';
import { computeRoomAreas } from './geometry';
import { getFinishProduct, quantityForFinish, resolveFloorMaterial, resolveWallMaterial } from './finish-catalog';
import { getFixturePrice, tierPrice } from './fixture-prices';
import { estimateSupplies } from './supplies';
import { tiledWallAreaM2 } from './tile-layout';
import { isInstallationKind } from './placement';
import { WALL_IDS, resolveWallSurface } from './walls';
import type { FurnitureKind, PlacedItem, RoomDesign } from '@/types/room-designer';

export type CostCategory = 'podloga' | 'sciany' | 'wykonczenie' | 'wyposazenie' | 'instalacje' | 'robocizna';

export interface CostLine {
  readonly id: string;
  readonly category: CostCategory;
  readonly name: string;
  readonly quantity: number;
  readonly unit: string;
  readonly priceUnit: string;
  readonly unitPricePLN: number;
  readonly totalPLN: number;
  readonly priceKind: 'zweryfikowana' | 'orientacyjna' | 'sprawdz';
  readonly editableKey: string;
  readonly note: string;
}

export interface RoomCostEstimate {
  readonly lines: readonly CostLine[];
  readonly byCategory: Record<CostCategory, number>;
  readonly materialsTotalPLN: number;
  readonly laborTotalPLN: number;
  readonly totalPLN: number;
  readonly includeLabor: boolean;
}

const CATEGORIES: readonly CostCategory[] = ['podloga', 'sciany', 'wykonczenie', 'wyposazenie', 'instalacje', 'robocizna'];

export function estimateRoomCost(design: RoomDesign): RoomCostEstimate {
  const areas = computeRoomAreas(design);
  const lines: CostLine[] = [];
  const overrides = design.priceOverrides ?? {};

  const floor = resolveFloorMaterial(design);
  if (floor) {
    const override = overrides[floor.id];
    const qty = quantityForFinish(floor, areas.floorM2, override);
    lines.push({
      id: `floor-${floor.id}`,
      category: 'podloga',
      name: floor.namePl,
      quantity: qty.packages,
      unit: floor.canLiters ? 'pusz.' : 'opak.',
      priceUnit: 'zł/opak.',
      unitPricePLN: qty.unitPricePLN ?? 0,
      totalPLN: qty.totalPLN ?? 0,
      priceKind: override != null ? 'orientacyjna' : floor.priceKind,
      editableKey: floor.id,
      note: `${formatPlNumber(qty.withWasteM2)} m² z zapasem · ${floor.notesPl}`,
    });
  } else {
    lines.push(legacyFinishLine('podloga', design.floorFinish, areas.floorM2, overrides[`legacy-floor-${design.floorFinish}`]));
  }

  const wallAreas = wallFinishAreas(design);
  for (const entry of wallAreas) {
    if (entry.product) {
      const override = overrides[entry.product.id];
      const tileArea = entry.product.wallFinish === 'tiles' ? tiledWallAreaM2(design, entry.areaM2) : entry.areaM2;
      const qty = quantityForFinish(entry.product, tileArea, override);
      lines.push({
        id: `wall-${entry.product.id}-${entry.key}`,
        category: 'sciany',
        name: entry.product.namePl,
        quantity: qty.liters ?? qty.packages,
        unit: qty.liters != null ? 'l' : 'opak.',
        priceUnit: 'zł/opak.',
        unitPricePLN: qty.unitPricePLN ?? 0,
        totalPLN: qty.totalPLN ?? 0,
        priceKind: override != null ? 'orientacyjna' : entry.product.priceKind,
        editableKey: entry.product.id,
        note: `${formatPlNumber(qty.withWasteM2)} m² z zapasem · ${entry.product.notesPl}`,
      });
    } else {
      lines.push(legacyFinishLine('sciany', entry.finish, entry.areaM2, overrides[`legacy-wall-${entry.finish}`]));
    }
  }

  for (const item of design.items) {
    if (!design.showInstallations && isInstallationKind(item.kind)) continue;
    lines.push(itemCostLine(item, design, overrides));
  }

  for (const supply of estimateSupplies(design)) {
    const override = overrides[supply.id];
    const unit = override ?? supply.unitPricePLN;
    lines.push({
      id: supply.id,
      category: 'wykonczenie',
      name: supply.name,
      quantity: supply.quantity,
      unit: supply.unit,
      priceUnit: supply.unit === 'worek' ? 'zł/worek' : supply.unit === 'szt.' ? 'zł/szt.' : 'zł/opak.',
      unitPricePLN: unit,
      totalPLN: round2(supply.quantity * unit),
      priceKind: override != null ? 'orientacyjna' : supply.priceKind,
      editableKey: supply.id,
      note: supply.note,
    });
  }

  if (design.includeLabor) {
    lines.push(...laborLines(design, areas.floorM2, areas.netWallM2));
  }

  const byCategory = Object.fromEntries(CATEGORIES.map((category) => [category, 0])) as Record<CostCategory, number>;
  for (const line of lines) byCategory[line.category] = round2(byCategory[line.category] + line.totalPLN);
  const laborTotalPLN = byCategory.robocizna;
  const materialsTotalPLN = round2(CATEGORIES.filter((c) => c !== 'robocizna').reduce((sum, c) => sum + byCategory[c], 0));
  return {
    lines,
    byCategory,
    materialsTotalPLN,
    laborTotalPLN,
    totalPLN: round2(materialsTotalPLN + laborTotalPLN),
    includeLabor: design.includeLabor === true,
  };
}

export function itemUnitPrice(
  item: PlacedItem,
  overrides: Readonly<Record<string, number>> | undefined,
  design?: Pick<RoomDesign, 'fixtureTiers'>
): number {
  if (overrides?.[item.id] != null) return overrides[item.id];
  if (overrides?.[`kind:${item.kind}`] != null) return overrides[`kind:${item.kind}`];
  const tiered = tierPrice(item.kind, design?.fixtureTiers?.[item.kind]);
  if (item.kind === 'kitchen-counter') return round2(tiered.price * item.widthM);
  return tiered.price;
}

function itemCostLine(item: PlacedItem, design: RoomDesign, overrides: Readonly<Record<string, number>>): CostLine {
  const ref = getFixturePrice(item.kind);
  const tiered = tierPrice(item.kind, design.fixtureTiers?.[item.kind]);
  const unit = itemUnitPrice(item, overrides, design);
  const edited = overrides[item.id] != null || overrides[`kind:${item.kind}`] != null;
  const owned = design.ownedItemIds?.includes(item.id) === true;
  return {
    id: item.id,
    category: isInstallationKind(item.kind) ? 'instalacje' : 'wyposazenie',
    name: owned ? `${item.name} · mam już` : item.name,
    quantity: 1,
    unit: 'szt.',
    priceUnit: 'zł/szt.',
    unitPricePLN: unit,
    totalPLN: owned ? 0 : unit,
    priceKind: edited || tiered.priceKind === 'orientacyjna' ? 'orientacyjna' : ref.priceKind,
    editableKey: item.id,
    note: owned ? 'Wyłączone z kosztu: mam już' : edited ? 'Cena poprawiona przez użytkownika' : tiered.note,
  };
}

function wallFinishAreas(design: RoomDesign): Array<{ key: string; areaM2: number; product: ReturnType<typeof getFinishProduct>; finish: string }> {
  const areas = computeRoomAreas(design);
  const grossEach = areas.grossWallM2 / 4;
  const openingShare = areas.openingM2 / 4;
  return WALL_IDS.map((wall) => {
    const surface = resolveWallSurface(design, wall);
    const product = resolveWallMaterial(design, wall);
    return {
      key: wall,
      areaM2: Math.max(0, grossEach - openingShare),
      product,
      finish: surface.finish,
    };
  }).reduce<Array<{ key: string; areaM2: number; product: ReturnType<typeof getFinishProduct>; finish: string }>>((groups, entry) => {
    const id = entry.product?.id ?? `legacy:${entry.finish}`;
    const existing = groups.find((group) => (group.product?.id ?? `legacy:${group.finish}`) === id);
    if (existing) {
      existing.areaM2 = round2(existing.areaM2 + entry.areaM2);
      return groups;
    }
    groups.push({ ...entry, areaM2: round2(entry.areaM2) });
    return groups;
  }, []);
}

function legacyFinishLine(category: CostCategory, finish: string, areaM2: number, override?: number): CostLine {
  const unit = override ?? 0;
  return {
    id: `legacy-${category}-${finish}`,
    category,
    name: `Wykończenie: ${finishLabel(finish)}`,
    quantity: round2(areaM2 * 1.1),
    unit: 'm²',
    priceUnit: 'zł/m²',
    unitPricePLN: unit,
    totalPLN: round2(areaM2 * 1.1 * unit),
    priceKind: 'orientacyjna',
    editableKey: `legacy-${category}-${finish}`,
    note: unit > 0 ? 'Cena orientacyjna wpisana ręcznie' : 'Wybierz produkt z katalogu, aby policzyć koszt. Możesz też wpisać cenę orientacyjną.',
  };
}

function laborLines(design: RoomDesign, floorM2: number, wallM2: number): CostLine[] {
  const lines: CostLine[] = [];
  const floor = resolveFloorMaterial(design);
  const floorKey = floor?.floorFinish === 'tiles' || design.floorFinish === 'tiles' ? 'floor-tiles' : 'laminate-flooring';
  const floorRate = getLaborRate(floorKey, 'average');
  if (floorRate) {
    const unit = midpoint(floorRate.priceMin, floorRate.priceMax);
    lines.push(laborLine('robocizna-podloga', floorRate.workType, floorM2, unit, floorRate.source));
  }
  const wallProduct = resolveWallMaterial(design);
  const wallKey = wallProduct?.wallFinish === 'tiles' || design.wallFinish === 'tiles' ? 'wall-tiles-bathroom' : 'paint-walls';
  const wallRate = getLaborRate(wallKey, 'average');
  if (wallRate) {
    const unit = midpoint(wallRate.priceMin, wallRate.priceMax);
    lines.push(laborLine('robocizna-sciany', wallRate.workType, wallM2, unit, wallRate.source));
  }
  return lines;
}

function laborLine(id: string, name: string, quantity: number, unitPrice: number, source: string): CostLine {
  return {
    id,
    category: 'robocizna',
    name,
    quantity: round2(quantity),
    unit: 'm²',
    priceUnit: 'zł/m²',
    unitPricePLN: unitPrice,
    totalPLN: round2(quantity * unitPrice),
    priceKind: 'orientacyjna',
    editableKey: id,
    note: `Cena orientacyjna, średnia stawka z cennika aplikacji. Źródło: ${source}`,
  };
}

function finishLabel(finish: string): string {
  if (finish === 'tiles') return 'płytki';
  if (finish === 'paint') return 'farba';
  if (finish === 'wallpaper') return 'tapeta';
  if (finish === 'panels') return 'panele ścienne';
  if (finish === 'slats') return 'lamele';
  if (finish === 'brick') return 'cegła';
  if (finish === 'architectural-concrete') return 'beton';
  if (finish === 'oak-panels') return 'panele dębowe';
  if (finish === 'parquet') return 'parkiet';
  if (finish === 'concrete') return 'beton';
  if (finish === 'carpet') return 'wykładzina';
  return finish;
}

function midpoint(min: number, max: number): number {
  return round2((min + max) / 2);
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function formatPln(value: number): string {
  return `${formatPlNumber(value, 2)} zł`;
}

export function formatPlNumber(value: number, digits = 2): string {
  return value.toFixed(digits).replace('.', ',');
}

export function formatPlDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  return `${match[3]}.${match[2]}.${match[1]}`;
}

export function categoryLabel(category: CostCategory): string {
  if (category === 'podloga') return 'Podłoga';
  if (category === 'sciany') return 'Ściany';
  if (category === 'wykonczenie') return 'Materiały montażowe';
  if (category === 'wyposazenie') return 'Wyposażenie';
  if (category === 'instalacje') return 'Instalacje';
  return 'Robocizna';
}

export type { FurnitureKind };
