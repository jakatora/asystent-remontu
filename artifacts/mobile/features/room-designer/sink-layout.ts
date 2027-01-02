import type { PlacedItem, RoomDesign, RoomGood } from '@/types/room-designer';
import { worktopById } from './worktop-index';
import { tapClearance, tapSize, type TapSelection } from './tap-fit';
import { kitchenTap, tapPurchase, tapDims } from './tap-products';
export { sinkLocal } from './sink-drawing';
import { roundedSink, sinkLocal } from './sink-drawing';
import { sinkOffers } from './reviewed-sinks';
import { itemBaseYM } from './placement';
import {
  aabbOverlap,
  itemAabb,
  itemOutOfBounds,
  clampOpening,
  openingClearance,
  collisionLayer,
} from './geometry';
import {
  isSinkBase,
  sinkBaseKind,
  sinkDims,
  sinkExtras,
  sinkKey,
  sinkNumber,
  sinkProduct,
  sinkPurchase,
  type SinkCard,
} from './sink-products';

export type FittedSink = NonNullable<PlacedItem['fittedSink']>;
type Side = FittedSink['side'];
const eps = 0.00001;

export function restoreSink(raw: unknown, fromSavedDesign = false) {
  if (!raw || typeof raw !== 'object') return;
  const { shopKey, topDepthCm, side } = raw as Record<string, unknown>;
  if (
    typeof shopKey !== 'string' ||
    !sinkProduct(shopKey) ||
    typeof topDepthCm !== 'number' ||
    !(topDepthCm >= 25 && topDepthCm <= 150) ||
    (side !== 'left' && side !== 'right')
  )
    return;
  const {tapKey,tapHeightMm}=raw as Record<string,unknown>;
  const tap=typeof tapKey==='string'?kitchenTap(tapKey):undefined;
  const manual=typeof tapHeightMm==='number'?tapHeightMm:undefined;
  // Two older product cards omitted the mixer in their bundle. Retain the
  // user's explicit prior choice with a conflict warning until they edit it.
  const c=sinkProduct(shopKey)!;
  const legacyTap=fromSavedDesign && sinkOffers.get(c.sourceUrl)?.includedTap;
  const choice:TapSelection=tap && (!c.tap || legacyTap) && tapSize(tap,manual) ?
    {tapKey:sinkKey(tap),...(tap.heightMm==null?{tapHeightMm:manual}:{})} : {};
  const value: FittedSink = { shopKey, topDepthCm, side, ...choice };
  return value;
}

function axes(item: PlacedItem) {
  const a = (item.rotationDeg * Math.PI) / 180;
  return { c: Math.cos(a), s: Math.sin(a) };
}
function basinBox(base: PlacedItem, card: SinkCard, depth: number, side: Side) {
  const v = sinkLocal(base, card, depth, side),
    { c, s } = axes(base);
  return {
    ...base,
    x: base.x + c * v.x + s * v.z,
    y: base.y - s * v.x + c * v.z,
    widthM: v.width,
    depthM: v.depth,
  };
}

// Count only connected, level, rear-aligned cabinets on the same side of the room.
export function sinkSupport(room: RoomDesign, item: PlacedItem) {
  const { c, s } = axes(item);
  const intervals = room.items.flatMap((o) => {
    if (
      o.id === item.id ||
      o.kind !== 'kitchen-counter' ||
      !o.model ||
      o.rotationDeg !== item.rotationDeg ||
      Math.abs(o.heightM - item.heightM) > eps
    )
      return [];
    const dx = o.x - item.x,
      dy = o.y - item.y;
    if (Math.abs(s * dx + c * dy + (item.depthM - o.depthM) / 2) > eps) return [];
    const center = dx * c - dy * s;
    return [{ item: o, left: center - o.widthM / 2, right: center + o.widthM / 2, depth: o.depthM }];
  });
  function edge(side: Side) {
    let end = item.widthM / 2;
    const supports: { item: PlacedItem; start: number; depth: number }[] = [];
    for (const v of intervals
      .map((o) =>
        side === 'left'
          ? { item: o.item, start: -o.right, end: -o.left, depth: o.depth }
          : { item: o.item, start: o.left, end: o.right, depth: o.depth }
      )
      .sort((a, b) => a.start - b.start)) {
      if (Math.abs(v.start - end) > eps) continue;
      supports.push({ item: v.item, start: v.start - item.widthM / 2, depth: v.depth });
      end = v.end;
    }
    return { span: end - item.widthM / 2, supports };
  }
  return { left: edge('left'), right: edge('right') };
}
export function sinkRun(item: PlacedItem, depth: number, support: ReturnType<typeof sinkSupport>) {
  const { c, s } = axes(item);
  const x = (support.right.span - support.left.span) / 2;
  const z = (depth / 100 - item.depthM) / 2;
  const widthM = item.widthM + support.left.span + support.right.span;
  const members = [
    ...support.left.supports.map((v) => v.item).reverse(),
    item,
    ...support.right.supports.map((v) => v.item),
  ];
  const surface = {
    ...item,
    widthM,
    depthM: depth / 100,
    x: item.x + c * x + s * z,
    y: item.y - s * x + c * z,
  };
  return { surface, members, description: sinkNumber(widthM * 100) + ' × ' + sinkNumber(depth) + ' cm' };
}

// One continuous rectangular top per connected run, even with multiple sinks.
export function sinkWorktops(room: RoomDesign) {
  const seen = new Set<string>();
  return room.items.flatMap((item) => {
    if (!item.fittedSink || seen.has(item.id) || !sinkProduct(item.fittedSink.shopKey)) return [];
    const run = sinkRun(item, item.fittedSink.topDepthCm, sinkSupport(room, item));
    const holes: { x: number; width: number; depth: number; round: boolean }[] = [];
    const { c, s } = axes(item);
    for (const base of run.members) {
      seen.add(base.id);
      const fitted = base.fittedSink,
        card = sinkProduct(fitted?.shopKey);
      if (!card || !fitted) continue;
      const local = sinkLocal(base, card, fitted.topDepthCm, fitted.side);
      const dx = base.x - run.surface.x,
        dy = base.y - run.surface.y;
      holes.push({
        x: c * dx - s * dy + local.x,
        width: local.width,
        depth: local.depth,
        round: roundedSink(card),
      });
    }
    return [{ ...run, holes }];
  });
}

export function sinkFit(
  room: RoomDesign,
  item: PlacedItem,
  card: SinkCard,
  depth: number,
  side: Side,
  support = sinkSupport(room, item)
) {
  const width = item.widthM * 100;
  const extra = Math.max(0, card.widthCm - width);
  const warning = [
    !card.minCm ? 'Brak minimalnej szerokości szafki na karcie.' : '',
    card.mount === 'naszafkowy' || card.mount === 'nakładany' ? 'Wymaga sprawdzenia oparcia na szafce.' : '',
    card.fromTitle ? 'Wymiary z nazwy produktu.' : '',
    sinkBaseKind(item.model?.name ?? '') === 'verify' ? 'Potwierdź przeznaczenie szafki u producenta.' : '',
    extra > eps ? 'Sprawdź położenie komory względem boków szafki.' : '',
  ]
    .filter(Boolean)
    .join(' ');
  function issue() {
    if (card.form === 'narożny') return 'Wymaga narożnej zabudowy. Dodaj do listy zakupów osobno.';
    if (card.mount === 'naszafkowy' || card.mount === 'nakładany') {
      if (Math.abs(width - card.widthCm) > eps)
        return 'Zlew nakładany wymaga szafki o szerokości ' + sinkNumber(card.widthCm) + ' cm.';
    }
    if (!isSinkBase(item)) return 'Wybierz szafkę pod zlew.';
    if (!Number.isFinite(depth) || depth < 25 || depth > 150) return 'Podaj głębokość blatu od 25 do 150 cm.';
    if (card.minCm && card.minCm > width + eps)
      return (
        'Szafka za wąska o ' +
        sinkNumber(card.minCm - width) +
        ' cm. Minimum ' +
        sinkNumber(card.minCm) +
        ' cm.'
      );
    if (card.depthCm > depth + eps) return 'Blat za płytki o ' + sinkNumber(card.depthCm - depth) + ' cm.';
    if (item.depthM * 100 > depth + eps)
      return 'Blat nie przykrywa szafki. Minimum ' + sinkNumber(item.depthM * 100) + ' cm.';
    if (card.bowlDepthCm && card.bowlDepthCm >= item.heightM * 100)
      return 'Komora jest głębsza od wysokości szafki.';
    if (extra > eps) {
      if (!card.drainer || card.mount === 'nakładany')
        return 'Zlew szerszy od szafki o ' + sinkNumber(extra) + ' cm.';
      if (support[side].span * 100 + eps < extra)
        return (
          'Brakuje ' +
          sinkNumber(extra - support[side].span * 100) +
          ' cm pod ociekacz ' +
          (side === 'left' ? 'po lewej.' : 'po prawej.')
        );
      if (support[side].supports.some((o) => o.start * 100 < extra - eps && o.depth * 100 > depth + eps))
        return 'Blat nie przykrywa sąsiedniej szafki.';
    }
    const run = sinkRun(item, depth, support);
    if (run.members.some((m) => m.depthM * 100 > depth + eps))
      return 'Blat nie przykrywa wszystkich szafek w rzędzie.';
    const other = run.members.find(
      (m) => m.id !== item.id && m.fittedSink && m.fittedSink.topDepthCm !== depth
    );
    if (other) return 'Wspólny blat ma głębokość ' + sinkNumber(other.fittedSink!.topDepthCm) + ' cm.';
    if (itemOutOfBounds(room, run.surface)) return 'Blat wychodzi poza pokój.';
    const slab = itemAabb(run.surface);
    const top = item.heightM;
    for (const obstacle of room.items) {
      if (run.members.some((m) => m.id === obstacle.id) || collisionLayer(obstacle.kind) === 'none') continue;
      const y = itemBaseYM(obstacle, room.heightM);
      if (y <= top + eps && y + obstacle.heightM > top - eps && aabbOverlap(slab, itemAabb(obstacle), eps))
        return 'Blat nachodzi na wyposażenie · ' + obstacle.name;
    }
    for (const o of room.openings) {
      if (o.sillM >= top || o.sillM + o.heightM <= top) continue;
      if (aabbOverlap(slab, openingClearance(room, clampOpening(room, o)), eps))
        return 'Blat koliduje z otworem w ścianie.';
    }
    const box = basinBox(item, card, depth, side);
    if (itemOutOfBounds(room, box)) return 'Zlew wychodzi poza pokój.';
    for (const o of room.items) {
      if (o.id === item.id || !o.fittedSink) continue;
      const other = sinkProduct(o.fittedSink.shopKey);
      if (
        other &&
        aabbOverlap(
          itemAabb(box),
          itemAabb(basinBox(o, other, o.fittedSink.topDepthCm, o.fittedSink.side)),
          eps
        )
      )
        return 'Zlewy zachodzą na siebie.';
    }
  }
  const problem = issue();
  return { problem, warning, extra, valid: !problem, top: sinkRun(item, depth, support).description };
}
export function installedSink(room: RoomDesign, item: PlacedItem) {
  const spec = item.fittedSink,
    card = sinkProduct(spec?.shopKey);
  if (!spec || !card) return;
  const fit=sinkFit(room,item,card,spec.topDepthCm,spec.side);
  const tap=tapClearance(room,item,card,spec.topDepthCm,spec.side,spec);
  const problem=fit.problem??tap?.problem;
  return { spec, card, ...fit, tap, problem, valid:!problem };
}
export function fitSink(room: RoomDesign, id: string, choice?: FittedSink, tapPrice?: number, sinkPrice?: number): Partial<RoomDesign> | undefined {
  const item = room.items.find((v) => v.id === id);
  if (!item || !isSinkBase(item)) return;
  const spec = restoreSink(choice),
    card = sinkProduct(spec?.shopKey);
  if (
    choice !== undefined &&
    (!spec || !card || !sinkFit(room, item, card, spec.topDepthCm, spec.side).valid)
  )
    return;
  if (choice?.tapKey != null && (!spec?.tapKey || spec.tapKey!==choice.tapKey || !card ||
      tapClearance(room,item,card,spec.topDepthCm,spec.side,spec)?.problem)) return;
  if (!spec && !item.fittedSink) return;
  for (const [key, price] of [[spec?.tapKey,tapPrice],[spec?.shopKey,sinkPrice]] as const) {
    if (price != null && (!key || room.ownedItemIds?.includes(key) ||
      !Number.isFinite(price) || price <= 0 || price > 999999.99 || Number(price.toFixed(2)) !== price)) return;
  }
  let goods = room.goods;
  let priceOverrides = room.priceOverrides;
  function movePurchase(nextKey?:string,priorKey?:string,value?:number) {
    if (!nextKey || nextKey===priorKey) return;
    const previous = goods?.find((g) => g.id === nextKey && g.quantity >= 1);
    if (previous) {
      goods = goods
        ?.map((g) => (g.id !== previous.id ? g : { ...g, quantity: g.quantity - 1 }))
        .filter((g) => g.quantity > 0);
      if (previous.price != null && previous.price !== value && priceOverrides?.[previous.id] == null)
        priceOverrides = { ...priceOverrides, [previous.id]: previous.price };
    }
  }
  movePurchase(spec?.shopKey,item.fittedSink?.shopKey,card?.value);
  movePurchase(spec?.tapKey,item.fittedSink?.tapKey,kitchenTap(spec?.tapKey)?.value);
  if (tapPrice != null && spec?.tapKey) priceOverrides = { ...priceOverrides, [spec.tapKey]: tapPrice };
  if (sinkPrice != null && spec) priceOverrides = { ...priceOverrides, [spec.shopKey]: sinkPrice };
  return {
    items: room.items.map((v) => (v.id === item.id ? { ...v, fittedSink: spec } : v)),
    goods,
    priceOverrides,
  };
}
export function purchasesWithSinks(room: RoomDesign, goods: readonly RoomGood[]) {
  const rows = new Map(goods.map((g) => [g.id, g]));
  for (const item of room.items) {
    const card = sinkProduct(item.fittedSink?.shopKey);
    if (!card) continue;
    const key = sinkKey(card);
    const prior = rows.get(key);
    rows.set(key, prior ? { ...prior, quantity: prior.quantity + 1 } : sinkPurchase(card));
    const tap=kitchenTap(item.fittedSink?.tapKey);
    if(tap&&!card.tap){
      const id=sinkKey(tap), row=rows.get(id);
      rows.set(id,row?{...row,quantity:row.quantity+1}:tapPurchase(tap));
    }
  }
  return [...rows.values()];
}
export function sinkNotes(room: RoomDesign) {
  return room.items.flatMap((item) => {
    const fit = installedSink(room, item);
    if (!fit) return [];
    const { card, spec } = fit;
    return [
      [
        card.name + ' · ' + sinkDims(card),
        (item.model?.name ?? item.name) + ' · szer. ' + sinkNumber(item.widthM * 100) + ' cm',
        'Blat nad rzędem ' + fit.top + ' przed wycięciem, bez naddatków' + (room.goods?.some(g=>worktopById(g.id))?' · sprawdź obmiar w sekcji Blaty kuchenne':' i wyceny'),
        card.minCm ? 'Minimum szafki ' + sinkNumber(card.minCm) + ' cm' : '',
        fit.extra > eps
          ? 'Ociekacz ' +
            (spec.side === 'left' ? 'w lewo' : 'w prawo') +
            ' o ' +
            sinkNumber(fit.extra) +
            ' cm'
          : '',
        sinkExtras(card),
        fit.tap && fit.tap.card.name,
        fit.tap && tapDims(fit.tap.card, spec.tapHeightMm),
        fit.tap?.clearance,
      ]
        .filter(Boolean)
        .join(' · ') +
        '. ' +
        [fit.problem, fit.tap?.warning, fit.warning, 'Przed zakupem sprawdź szablon wycięcia, miejsce na syfon i baterię.']
          .filter(Boolean)
          .join(' '),
    ];
  });
}
