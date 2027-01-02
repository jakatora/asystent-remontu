import type { RoomDesign, WallId } from '@/types/room-designer';
import { cartonIssue } from './cartons';
import {
  filterFinishCatalog,
  FINISH_CATALOG,
  getFinishProduct,
  isBrickTile,
  resolveWallMaterial,
  type FinishProduct,
  type FinishQuantity,
} from './finish-catalog';
import { linerioEligible, linerioGlueId } from './linerio-glue';
import { clinkerEligible } from './clinker';
import { INITIAL_GRID } from './tile-layout';
import { fixedGoodId, isClinkerSupply, isSteguSupply, steguEligible } from './wall-supplies';
import { gypsumCard } from './gypsum';
import { estimateRoomCost, type CostLine } from './room-cost';
import { finishAreas, finishScope, previousPurchase, quantityOnSurfaces } from './surface-measure';
import { storeFor, type Store } from './store-finishes';
import { isWithdrawn } from './withdrawn-products';
import { resolveWallSurface } from './walls';
import { zoneSettings } from './wall-zones';

export type WallOption = 'paint' | 'slats' | 'brick' | 'gypsum';
const wallKind = (p: FinishProduct) => (isBrickTile(p) ? 'brick' : gypsumCard(p) ? 'gypsum' : p.wallFinish);
function switchable(finish: string | undefined): finish is WallOption {
  return finish === 'paint' || finish === 'slats' || finish === 'brick' || finish === 'gypsum';
}

// Preserve the current tab for ambiguous names and partial codes. A complete
// store number or EAN can refer to a different finish than the starter room.
export function wallOptionForQuery(query: string, store?: Store): WallOption | undefined {
  if (/lamel|linerio|\blinea\b|\bmodern\s+line\b/i.test(query)) return 'slats';
  if (/kamie[ńn]|hampton|savona|\bcity\b|gips|stegu/i.test(query)) return 'gypsum';
  if (/klinkier|ceg[łli]|brick|panama|parma|villa verde/i.test(query)) return 'brick';
  if (/farb/i.test(query)) return 'paint';
  const code = query.trim();
  if (!/^\d{4,14}$/.test(code)) return;
  const kinds = new Set<WallOption>();
  for (const p of FINISH_CATALOG) {
    if (
      !(
        p.id.endsWith(':' + code) ||
        p.tileArticle === code ||
        p.packEan === code ||
        p.tileEan === code ||
        p.otherEan === code
      )
    )
      continue;
    if (store && storeFor(p.sourceUrl) !== store) continue;
    const kind = wallKind(p);
    if (switchable(kind)) kinds.add(kind);
  }
  return kinds.size === 1 ? [...kinds][0] : undefined;
}

type Area = ReturnType<typeof finishAreas>[number];
export type GapChoice = { lineId: string } & (
  | { materialId: string; clinkerJoint?: 8 }
  | { pricePLN: number }
);
export type GapProduct = {
  product: FinishProduct;
  qty: FinishQuantity;
  manual: boolean;
  shared: boolean;
  additionalPLN: number;
};
export function parseGapPrice(text: string) {
  const clean = text.trim().replace(',', '.');
  if (!/^\d{1,8}(?:\.\d{1,2})?$/.test(clean)) return;
  return Number(clean);
}

const surfaceKey = (g: Area) => 'legacy-' + (g.floor ? 'podloga-' : 'sciany-') + g.finish;

export function gapSurface(d: RoomDesign, line: CostLine) {
  if (!line.missing || !line.id.startsWith('legacy-')) return;
  const groups = finishAreas(d);
  const target = groups.find((g) => !g.product && surfaceKey(g) === line.id);
  if (!target) return;
  const backdrop: WallId[] = [];
  const walls: WallId[] = [];
  const tones = new Set<string>();
  let conflict = false;
  // A single unpriced paint line may cover both plain walls and only the
  // exposed portion above a tiled backsplash. Never replace the tiled part.
  for (const w of target.sides) {
    const material = resolveWallMaterial(d, w);
    const surface = resolveWallSurface(d, w);
    if (target.finish === 'paint' && (material?.wallFinish ?? surface.finish) === 'tiles') {
      if (zoneSettings(d, w).paintId) conflict = true;
      backdrop.push(w);
    } else {
      if (material || d.wallMaterialOverrides?.[w] || (!d.wallOverrides?.[w] && d.wallMaterialId))
        conflict = true;
      walls.push(w);
      tones.add(surface.color.toUpperCase());
    }
  }
  const floor = target.floor > 0;
  const side = floor ? ('floor' as const) : ('wall' as const);
  // Switch only a plain set of walls. A backsplash, mural or accent can
  // have independent dimensions and assignments that must be preserved.
  const canChange =
    !floor &&
    d.roomType !== 'lazienka' &&
    switchable(target.finish) &&
    !backdrop.length &&
    walls.length === 4 &&
    !d.wallMaterialId &&
    !d.wallTileHeightM &&
    ![d.wallTileZones, d.murals, d.wallOverrides, d.wallMaterialOverrides].some(
      (value) => Object.keys(value ?? {}).length
    );
  const blocked =
    conflict || (floor && !!d.floorMaterialId)
      ? 'Zapisany produkt wymaga sprawdzenia w Materiałach.'
      : tones.size > 1
        ? 'Ściany mają różne kolory. Dobierz dla nich produkty osobno w Materiałach.'
        : !FINISH_CATALOG.some((p) => allowed(d, { side, target, canChange }, p))
          ? 'Brak pasującego produktu z ceną w katalogu. Możesz wpisać własną stawkę.'
          : undefined;
  const existing = new Map(groups.filter((g) => g.product).map((g) => [g.product!.id, g]));
  return {
    target,
    side,
    canChange,
    scope: finishScope(target) + (backdrop.length ? ' · poza płytkami' : ''),
    existing,
    area: target.floor + target.wall,
    blocked,
    walls,
    backdrop,
  };
}
type Surface = NonNullable<ReturnType<typeof gapSurface>>;
const priced = new Set(
  FINISH_CATALOG.filter(
    (p) =>
      p.packagePricePLN != null &&
      p.packagePricePLN > 0 &&
      p.priceKind !== 'sprawdz' &&
      storeFor(p.sourceUrl) &&
      !isWithdrawn(p.sourceUrl)
  )
);
function allowed(
  d: RoomDesign,
  s: { side: 'floor' | 'wall'; target: Area; canChange: boolean; blocked?: string },
  p: FinishProduct
) {
  if (s.side === 'wall' && p.wallFinish !== s.target.finish && !(s.canChange && switchable(wallKind(p))))
    return false;
  // Non-tile products need explicit wet-room suitability (legacy cards may omit it).
  const unconfirmed = p.wallFinish !== 'tiles' && p.floorFinish !== 'tiles' && p.dryOnly !== false;
  if (
    s.blocked ||
    !priced.has(p) ||
    ((p.dryOnly || unconfirmed) && d.roomType === 'lazienka') ||
    (p.appliesTo !== s.side && p.appliesTo !== 'both') ||
    cartonIssue(p.sourceUrl, d.roomType, s.side) ||
    previousPurchase(d, p) ||
    d.ownedItemIds?.includes(p.id) ||
    d.tiles?.some((t) => t.id === p.id || t.url === p.sourceUrl)
  )
    return false;
  // A different floor finish is always an explicit picker choice. Never
  // change the type of just one wall in a shared wall/paint measurement.
  return s.side === 'wall' || p.floorFinish === 'oak-panels' || p.floorFinish === 'tiles';
}
function measure(d: RoomDesign, s: Surface, product: FinishProduct): GapProduct | undefined {
  const prior = s.existing.get(product.id);
  const area = prior ? prior.floor + prior.wall + (prior.ceiling ?? 0) : 0;
  const sides = [...new Set([...s.target.sides, ...(prior?.sides ?? [])])];
  const qty = quantityOnSurfaces(d, product, area + s.area, sides);
  const before = prior ? quantityOnSurfaces(d, product, area, prior.sides).totalPLN : 0;
  if (
    qty.totalPLN == null ||
    before == null ||
    !Number.isSafeInteger(qty.packages) ||
    qty.packages <= 0 ||
    !Number.isFinite(qty.totalPLN) ||
    qty.totalPLN < before
  )
    return;
  return {
    product,
    qty,
    shared: !!prior,
    manual: d.priceOverrides?.[product.id] != null,
    additionalPLN: Math.round((qty.totalPLN - before) * 100) / 100,
  };
}
export function gapProducts(
  d: RoomDesign,
  s: Surface,
  query: string,
  store?: Store,
  floor?: 'tiles' | 'oak-panels',
  wall?: WallOption
) {
  if (s.blocked) return [];
  const found: GapProduct[] = [];
  const items = filterFinishCatalog({ roomType: d.roomType, appliesTo: s.side, query, store });
  for (const p of items) {
    if (s.side === 'floor' && floor && p.floorFinish !== floor) continue;
    if (s.canChange && (wall === 'gypsum' ? !gypsumCard(p) : wallKind(p) !== (wall ?? s.target.finish)))
      continue;
    if (!allowed(d, s, p)) continue;
    const result = measure(d, s, p);
    if (result) found.push(result);
  }
  return found.sort((a, b) => a.additionalPLN - b.additionalPLN || a.qty.packages - b.qty.packages);
}

function install(d: RoomDesign, s: Surface, p: FinishProduct): RoomDesign {
  if (s.side === 'floor')
    return {
      ...d,
      floorMaterialId: p.id,
      floorColor: p.color,
      floorFinish: p.floorFinish!,
      floorTileOffset: d.floorTileOffset ?? (p.look === 'drewno' ? '1/3' : undefined),
    };
  const next = { ...d };
  for (const w of s.walls) {
    if (d.wallOverrides?.[w]) {
      next.wallOverrides = { ...next.wallOverrides, [w]: { finish: p.wallFinish!, color: p.color } };
      next.wallMaterialOverrides = { ...next.wallMaterialOverrides, [w]: p.id };
    } else {
      next.wallMaterialId = p.id;
      next.wallFinish = p.wallFinish!;
      next.wallColor = p.color;
    }
  }
  for (const w of s.backdrop)
    next.wallTileZones = { ...next.wallTileZones, [w]: { ...zoneSettings(d, w), paintId: p.id } };
  return next;
}

// Use the full cost model for the visible rows only. A cartridge can already be
// on the list, shared with another wall, marked as owned or priced by hand.
export function mountingPreview(d: RoomDesign, s: Surface, p: FinishProduct) {
  if (!linerioEligible(d, p)) return;
  const line = estimateRoomCost(install(d, s, p)).lines.find((l) => l.id === linerioGlueId);
  if (!line) return;
  const prior = estimateRoomCost(d).lines.find((l) => l.url === line.url);
  const delta = Math.round((line.totalPLN - (prior?.totalPLN ?? 0)) * 100) / 100;
  return { line, delta };
}

// Compare net changes for the whole wall, including any pack that drops out of the mix.
function wallDelta(d: RoomDesign, next: RoomDesign, match: (id: string) => boolean) {
  const prior = estimateRoomCost(d).lines;
  const after = estimateRoomCost(next).lines;
  const lines = after.filter((l) => match(l.id));
  if (!lines.length) return;
  const urls = new Set([...prior, ...after].filter((l) => match(l.id)).map((l) => l.url));
  const sum = (rows: readonly CostLine[]) =>
    rows.reduce((n, l) => n + (l.url && urls.has(l.url) ? Math.round(l.totalPLN * 100) : 0), 0);
  return { lines, delta: (sum(after) - sum(prior)) / 100 };
}

export function gypsumPreview(d: RoomDesign, s: Surface, p: FinishProduct) {
  if (steguEligible(d, p)) return wallDelta(d, install(d, s, p), isSteguSupply);
}

function preset(d: RoomDesign, s: Surface, p: FinishProduct, width: 8) {
  if (width !== 8 || !s.canChange || d.wallTileGrid?.jointMm || d.wallTileGrid?.depthMm != null) return;
  const next = { ...d, wallTileGrid: { ...INITIAL_GRID, ...d.wallTileGrid, jointMm: width, depthMm: 5 } };
  if (clinkerEligible(next, p)) return next;
}

export function clinkerPreview(d: RoomDesign, s: Surface, p: FinishProduct, width?: 8) {
  const next = width != null ? preset(d, s, p, width) : d;
  if (next && clinkerEligible(next, p)) return wallDelta(d, install(next, s, p), isClinkerSupply);
}

// The reducer replays the same decisions as the preview. Neither a stale ID
// nor a price copied from the UI can replace an already priced line.
export function fillEstimate(base: RoomDesign, choices: readonly GapChoice[]) {
  let design = base;
  const initial = estimateRoomCost(base);
  let cost = initial;
  const changes: {
    source: CostLine;
    line: CostLine;
    product?: FinishProduct;
    scope?: string;
  }[] = [];
  const seen = new Set<string>();
  for (const step of choices) {
    const source = cost.lines.find((l) => l.id === step.lineId);
    if (
      !source?.missing ||
      source.owned ||
      source.category === 'robocizna' ||
      seen.has(step.lineId) ||
      isWithdrawn(source.url)
    )
      return;
    seen.add(step.lineId);
    let product: FinishProduct | undefined;
    let scope: string | undefined;
    if ('materialId' in step) {
      const s = gapSurface(design, source);
      product = getFinishProduct(step.materialId);
      if (!s || !product || !allowed(design, s, product) || !measure(design, s, product)) return;
      scope = s.scope;
      if (step.clinkerJoint != null) {
        const next = preset(design, s, product, step.clinkerJoint);
        if (!next) return;
        design = next;
      }
      design = install(design, s, product);
    } else {
      const n = step.pricePLN;
      if (!Number.isFinite(n) || n < 0 || n >= 1e8 || Math.round(n * 100) / 100 !== n) return;
      design = { ...design, priceOverrides: { ...design.priceOverrides, [source.editableKey]: n } };
    }
    const after = estimateRoomCost(design);
    const line = after.lines.find((l) => l.editableKey === (product?.id ?? source.editableKey));
    if (!line || line.missing || line.owned || after.lines.some((l) => l.missing && l.id === source.id))
      return;
    changes.push({
      line,
      source,
      product,
      scope,
    });
    cost = after;
  }
  // Shared packs and supplies can change again after the second choice.
  // Show the final quantity once, and never accept a superseded decision.
  const final = new Map<string, (typeof changes)[number]>();
  for (const change of changes) {
    const key = change.line.editableKey;
    const line = cost.lines.find((l) => l.editableKey === key);
    if (!line || line.missing || line.owned || (!change.product && line.quantity !== change.line.quantity))
      return;
    const prior = final.get(key);
    final.set(key, {
      ...change,
      line,
      scope: prior?.scope ? [prior.scope, change.scope].join(' + ') : change.scope,
    });
  }
  // Report changes to dependent supplies and labour separately from selected packs.
  // A loose pack can become a measured supply. Show just the net change.
  const keyOf = (l: CostLine) => fixedGoodId(l.id) ?? l.editableKey;
  const before = new Map(initial.lines.map((l) => [keyOf(l), l]));
  const after = new Map(cost.lines.map((l) => [keyOf(l), l]));
  const related = [];
  for (const key of new Set([...before.keys(), ...after.keys()])) {
    if (final.has(key)) continue;
    const was = before.get(key);
    const now = after.get(key);
    const delta = Math.round(((now?.totalPLN ?? 0) - (was?.totalPLN ?? 0)) * 100) / 100;
    if (delta) related.push({ key, name: (now ?? was)!.name, delta });
  }
  return { design, cost, changes: [...final.values()], related };
}
