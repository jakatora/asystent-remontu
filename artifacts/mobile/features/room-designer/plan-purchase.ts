import type { RoomDesign, RoomGood, RoomTile, WallId } from '@/types/room-designer';
import { cartonIssue } from './cartons';
import { parseProductLink } from './product-link';
import { kindFor, fits, type SurfaceKind } from './surface-input';
import { asFinish } from './store-finishes';
import { saleUnit, type FinishProduct } from './finish-catalog';
import { isLinerioPanel, linerioWall } from './linerio-placement';
import { linerioEligible, linerioGlueId } from './linerio-glue';
import { estimateRoomCost } from './room-cost';
import { productActions } from './shop-browser';
import { isWithdrawn } from './local-shop';
import { finishAreas, samePack, quantityOnSurfaces } from './surface-measure';
import { currentDesign, createEditorState, reduceEditor, type EditorAction } from './reducer';
import type { ProductFacts } from './product-facts';

export type SurfaceSide = 'floor' | 'wall';
export type MeasureRequest = {
  id: string;
  target?: SurfaceSide;
  wall?: WallId | 'all';
  facts?: ProductFacts;
  // A local, verified product may be measured straight from search before adding it.
  panel?: RoomGood;
};
export type PurchaseSurface = {
  good: RoomGood;
  fromCatalog?: boolean;
  ready?: FinishProduct;
  previous?: RoomTile;
  types: Partial<Record<SurfaceSide, SurfaceKind>>;
  targets: SurfaceSide[];
  price?: number;
  facts?: ProductFacts;
};

export function purchaseSurface(room: RoomDesign, request: MeasureRequest): PurchaseSurface | undefined {
  const saved = room.goods?.find((g) => g.id === request.id);
  const good = saved ?? (request.panel?.id === request.id ? request.panel : undefined);
  if (
    !good?.url ||
    good.kind !== 'material' ||
    !good.id.startsWith('store:') ||
    room.ownedItemIds?.includes(good.id)
  )
    return;
  const ref = parseProductLink(good.url);
  if (!ref || 'store:' + ref.store + ':' + ref.sku !== good.id || isWithdrawn(good.url)) return;
  const details = request.facts;
  const facts = details && details.sku === ref.sku && details.store === ref.store ? details : undefined;
  const card = productActions(good, 'inne');
  const ready = card?.finish;
  const singleWall = room.roomType === 'lazienka' && isLinerioPanel(ready);
  if (card?.model || (ready?.dryOnly && room.roomType === 'lazienka' && !singleWall)) return;
  if (!saved && !singleWall) return;
  if (singleWall && (!samePack(good, ready) || facts?.conflicting)) return;
  const previous = room.tiles?.find((t) => t.id === 'tile:' + good.id);
  const types: PurchaseSurface['types'] = {};
  const targets = (['floor', 'wall'] as const).filter((side) => {
    if (cartonIssue(good.id, room.roomType, side)) return false;
    if (facts?.tile && facts.tile.appliesTo !== 'both' && facts.tile.appliesTo !== side) return false;
    if (ready) return ready.appliesTo === 'both' || ready.appliesTo === side;
    const kind = kindFor(good.name, side);
    if (!kind || (previous && !fits(previous.kind ?? 'tile', side))) return false;
    types[side] = previous?.kind ?? kind;
    return true;
  });
  if (!targets.length) return;
  return {
    good,
    ...(!saved && { fromCatalog: true }),
    ready,
    previous,
    types,
    targets,
    price:
      (singleWall ? room.priceOverrides?.[ready.id] : undefined) ??
      room.priceOverrides?.[good.id] ??
      good.price,
    facts,
  };
}

export function missingCartonPrice(room: RoomDesign, selection: PurchaseSurface) {
  const { good, ready, price } = selection;
  return (
    !!ready &&
    price == null &&
    ready.packagePricePLN == null &&
    room.priceOverrides?.[ready.id] == null &&
    good.unit === 'opak.' &&
    samePack(good, ready)
  );
}

export function missingPanelPrice(room: RoomDesign, selection: PurchaseSurface) {
  const panel = selection.ready;
  return (
    isLinerioPanel(panel) &&
    panel.packagePricePLN == null &&
    selection.price == null &&
    room.priceOverrides?.[panel.id] == null &&
    samePack(selection.good, panel)
  );
}

export type PriceBasis = 'pack' | 'm2' | 'piece';

export function previewPurchase(
  room: RoomDesign,
  selection: PurchaseSurface,
  target: SurfaceSide,
  wall: WallId | 'all',
  tile?: RoomTile,
  amount?: { basis: PriceBasis; value: string }
) {
  const { good, ready } = selection;
  if (!selection.targets.includes(target)) return;
  const side = wall === 'all' ? undefined : wall;
  const product = ready ?? asFinish(tile);
  if (!product) return;
  if (good.packM2 != null && !samePack(good, product))
    return { error: 'Metraż opakowania różni się od zapisanego w zakupach.' } as const;
  const singleWall = room.roomType === 'lazienka' && isLinerioPanel(ready);
  if (singleWall) {
    const { block } = linerioWall(room, wall);
    if (block) return { error: block } as const;
  }
  let checked: RoomGood | undefined = selection.fromCatalog ? good : undefined;
  const raw = amount?.value.trim();
  if (raw) {
    const quoteAllowed =
      amount?.basis === 'piece' ? missingPanelPrice(room, selection) : missingCartonPrice(room, selection);
    if (!quoteAllowed || !/^\d{1,6}(?:[.,]\d{1,2})?$/.test(raw))
      return { error: 'Wpisz cenę z najwyżej dwoma miejscami po przecinku.' } as const;
    const rate = Math.round(Number(raw.replace(',', '.')) * 100);
    const cents = amount?.basis === 'm2' ? Math.round(rate * product.packageM2 + 1e-8) : rate;
    if (!Number.isSafeInteger(cents) || cents < 1 || cents > 99999999)
      return {
        error:
          amount?.basis === 'piece'
            ? 'Wpisz dodatnią cenę za sztukę.'
            : 'Cena opakowania musi wynosić od 0,01 do 999 999,99 zł.',
      } as const;
    checked = { ...good, price: cents / 100 };
  }
  const action: EditorAction | undefined = ready
    ? target === 'floor'
      ? { type: 'setFloorMaterial', materialId: ready.id, checked }
      : { type: 'setWallMaterial', materialId: ready.id, wall: side, checked }
    : tile && { type: 'applyTile', tile, target, wall: side, replaceId: good.id };
  if (!action) return;
  // Project exactly the action that Save will run, including wall zones and other surfaces.
  const next = currentDesign(reduceEditor(createEditorState(room), action));
  if (next === room || next.goods?.some((g) => g.id === good.id))
    return { error: 'Nie można zastosować tych parametrów. Sprawdź rodzaj i wymiary produktu.' } as const;
  const group = finishAreas(next).find((g) => g.product?.id === product.id);
  if (
    !group ||
    (target === 'floor' ? group.floor : group.wall) <= 0 ||
    (target === 'wall' && side && !group.sides.includes(side))
  )
    return { error: 'Brak powierzchni do pokrycia. Zmień ścianę lub zasięg wykończenia.' } as const;
  const qty = quantityOnSurfaces(next, product, group.floor + group.wall + (group.ceiling ?? 0), group.sides);
  const unit = saleUnit(product);
  const glue =
    singleWall && linerioEligible(next, ready)
      ? estimateRoomCost(next).lines.find((l) => l.id === linerioGlueId)
      : undefined;
  return { action, qty, unit, group, product, glue, unitChange: good.unit !== unit } as const;
}
