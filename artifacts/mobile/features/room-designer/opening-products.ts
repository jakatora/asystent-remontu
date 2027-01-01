import type { RoomDesign, RoomOpening, RoomGood } from '@/types/room-designer';
import { stores, type Store } from './store-finishes';
import { OPENING_MODELS } from '@/data/designer-openings';
import { matchesTerms, productTerms } from './search';
import { parseProductLink } from './product-link';
import {
  clampOpening,
  collisionLayer,
  aabbOverlap,
  findClearanceIssues,
  openingClearance,
  itemAabb,
  wallLength,
} from './geometry';
import {wallItemsBlockingOpenings} from './openings-audit';
import { openingStart } from './room-shape';

export type OpeningProduct = {
  sourceUrl: string;
  store: Store;
  sku: string;
  kind: RoomOpening['kind'];
  name: string;
  widthMm: number;
  heightMm: number;
  openingWidth?: number;
  openingHeight?: number;
  currency: 'PLN';
  fetchedAt: string;
  value?: number;
  image?: string;
  colour?: string;
  direction?: string;
  detail?: string;
  code?: string;
  ean?: string;
  glass?: boolean;
};
export const openingKey = (p: OpeningProduct) => 'store:' + p.store + ':' + p.sku;
const products = new Map(OPENING_MODELS.map((p) => [openingKey(p), p]));
export function openingProduct(key?: string, kind?: RoomOpening['kind']) {
  const p = key ? products.get(key) : undefined;
  return p && (!kind || p.kind === kind) ? p : undefined;
}

export function hingesFor(p?: OpeningProduct): RoomOpening['hinges'] {
  if (p?.kind !== 'door') return;
  const direction = p.direction || p.name.match(/\b(?:lew|praw)[aye]\b/i)?.[0];
  if (/^lew[aye]$/i.test(direction ?? '')) return 'left';
  if (/^praw[aye]$/i.test(direction ?? '')) return 'right';
}
export const sizeCm = (mm: number) => String(Math.round(mm) / 10).replace('.', ',');
export const sizeLabel = (w: number, h: number) => sizeCm(w) + ' × ' + sizeCm(h) + ' cm';
export function productTone(p?: OpeningProduct) {
  const text = (p?.colour ?? p?.name ?? '').toLowerCase();
  return /antracyt|grafit|czarn/.test(text)
    ? '#383F49'
    : /biał|bia[lł]|white/.test(text)
      ? '#F2F1EB'
      : /kasztan|orzech|wenge/.test(text)
        ? '#74523E'
        : /szar|silver/.test(text)
          ? '#ACB0B5'
          : /sosna|sonoma|buk/.test(text)
            ? '#DFBD92'
            : /dąb|oak/.test(text)
              ? '#BF9368'
              : /kaszmir|beż|ecru/.test(text)
                ? '#D9CBB7'
                : undefined;
}
export function openingTerms(p: OpeningProduct) {
  const hand = hingesFor(p);
  return productTerms(
    [
      p.kind === 'door' ? 'drzwi skrzydło' : 'okno okna',
      p.name,
      p.sku,
      p.code,
      p.ean,
      stores[p.store],
      p.colour,
      p.direction,
      p.detail,
      hand === 'left' ? 'lewe lewy' : hand === 'right' ? 'prawe prawy' : '',
      p.kind === 'door' ? p.name.match(/\b(\d{2,3})[LP]\b/i)?.[1] : '',
      p.widthMm,
      p.heightMm,
      p.widthMm + 'x' + p.heightMm,
      sizeCm(p.widthMm),
      sizeCm(p.heightMm),
      sizeCm(p.widthMm) + 'x' + sizeCm(p.heightMm),
    ].join(' ')
  );
}
const indexed = OPENING_MODELS.map((p) => ({ p, keys: openingTerms(p) }));
export function findOpenings(
  kind: RoomOpening['kind'],
  q: string,
  store?: Store,
  hand?: RoomOpening['hinges']
) {
  const link = parseProductLink(q);
  const terms = productTerms(q);
  return indexed
    .filter(
      ({ p, keys }) =>
        p.kind === kind &&
        (!store || p.store === store) &&
        (!hand || hingesFor(p) === hand) &&
        (link
          ? p.store === link.store && p.sku === link.sku
          : !q.trim() || (terms.length > 0 && matchesTerms(keys, terms)))
    )
    .map((x) => x.p);
}

export function openingFit(o: RoomOpening, p = openingProduct(o.shopKey, o.kind)) {
  if (!p) return;
  const minimum = p.openingWidth != null && p.openingHeight != null;
  const w = minimum ? p.openingWidth! : p.widthMm,
    h = minimum ? p.openingHeight! : p.heightMm;
  const dx = w - Math.round(o.widthM * 1000),
    dy = h - Math.round(o.heightM * 1000);
  const missing = [
    dx > 0 ? sizeCm(dx) + ' cm na szerokość' : '',
    dy > 0 ? sizeCm(dy) + ' cm na wysokość' : '',
  ]
    .filter(Boolean)
    .join(' i ');
  const problem = !!missing;
  const note = missing
    ? (minimum ? 'Do minimum sklepu brakuje ' : 'Otwór jest za mały. Brakuje ') + missing + '.'
    : minimum
      ? 'Otwór spełnia podane minimum. Sprawdź tolerancję montażu.'
      : 'Brak potwierdzonego wymiaru otworu. Sprawdź ' +
        (o.kind === 'door' ? 'ościeżnicę i luz montażowy.' : 'luz montażowy.');
  return { minimum, problem, note };
}

export function openingPrice(d: RoomDesign, p: OpeningProduct) {
  const key = openingKey(p);
  return d.priceOverrides?.[key] ?? d.goods?.find((g) => g.id === key)?.price ?? p.value;
}
export function openingError(design: RoomDesign, o: RoomOpening) {
  if (![o.widthM, o.heightM, o.sillM, o.offsetM].every((n) => Number.isFinite(n)))
    return 'Uzupełnij wszystkie wymiary w centymetrach.';
  const limits = clampOpening(design, o);
  const maxW = Math.round(wallLength(design, o.wall) * 1000) - 100;
  if (limits.widthM !== o.widthM)
    return 'Szerokość od ' + (o.kind === 'door' ? 50 : 20) + ' do ' + sizeCm(maxW) + ' cm.';
  if (limits.heightM !== o.heightM)
    return (
      'Wysokość od ' + (o.kind === 'door' ? 60 : 20) + ' do ' + sizeCm(design.heightM * 1000 - 100) + ' cm.'
    );
  if (limits.offsetM !== o.offsetM)
    return 'Początek otworu od 5 do ' + sizeCm((wallLength(design, o.wall) - o.widthM) * 1000 - 50) + ' cm.';
  if (limits.sillM !== o.sillM)
    return 'Parapet od 0 do ' + sizeCm((design.heightM - o.heightM) * 1000) + ' cm.';
  const collision = design.openings.some(
    (a) =>
      a.id !== o.id &&
      o.wall === a.wall &&
      Math.min(a.offsetM + a.widthM, o.offsetM + o.widthM) > Math.max(a.offsetM, o.offsetM) + 1e-8 &&
      Math.min(a.sillM + a.heightM, o.sillM + o.heightM) > Math.max(a.sillM, o.sillM) + 1e-8
  );
  if (collision) return 'Otwory nachodzą na siebie. Przesuń otwór lub wybierz inną ścianę.';
  if (o.shopKey && !openingProduct(o.shopKey, o.kind)) return 'Wybierz model z aktualnego katalogu.';
}

// Left/right is defined while standing on the side the door opens toward.
// Screen x increases east and screen y south, unlike the view from the doorway.
export function swingPlan(d: RoomDesign, o: RoomOpening) {
  if (o.kind !== 'door' || !o.swing || !o.hinges) return;
  const { along, x, y } = openingStart(d, o);
  const inward = o.swing === 'in';
  const startLeft = o.wall === 'north' || o.wall === 'east';
  const atStart = (o.hinges === 'left') === (inward ? startLeft : !startLeft);
  const sign = atStart ? 1 : -1;
  const normal = (o.wall === 'north' || o.wall === 'west' ? 1 : -1) * (inward ? 1 : -1);
  const hx = x + (along && !atStart ? o.widthM : 0),
    hy = y + (!along && !atStart ? o.widthM : 0);
  const p = openingProduct(o.shopKey, 'door');
  const r = p && p.detail !== 'Z ościeżnicą' ? p.widthMm / 1000 : o.widthM;
  const dx = along ? sign : normal,
    dy = along ? normal : sign;
  return { hx, hy, r, dx, dy, along, atStart };
}
export function swingConflicts(d: RoomDesign, o: RoomOpening) {
  const a = swingPlan(d, o);
  if (!a || o.swing !== 'in') return [];
  return d.items.filter((item) => {
    if (collisionLayer(item.kind) !== 'floor') return false;
    const box = itemAabb(item);
    const maxX = a.dx > 0 ? box.maxX - a.hx : a.hx - box.minX;
    const maxY = a.dy > 0 ? box.maxY - a.hy : a.hy - box.minY;
    if (maxX <= 1e-7 || maxY <= 1e-7) return false;
    const x = Math.max(0, a.dx > 0 ? box.minX - a.hx : a.hx - box.maxX);
    const y = Math.max(0, a.dy > 0 ? box.minY - a.hy : a.hy - box.maxY);
    return x * x + y * y < a.r * a.r - 1e-8;
  });
}
export function passageConflicts(d: RoomDesign, o: RoomOpening) {
  if (o.kind !== 'door') return [];
  const clearance = openingClearance(d, o);
  return d.items.filter(
    (item) => collisionLayer(item.kind) === 'floor' && aabbOverlap(clearance, itemAabb(item), 1e-5)
  );
}
export function layoutIssues(d: RoomDesign) {
  const issues = d.openings.flatMap((o) => [
    ...swingConflicts(d, o).map((item) => ({ itemId: item.id, reason: 'swing' as const })),
    ...passageConflicts(d, o).map((item) => ({ itemId: item.id, reason: 'passage' as const })),
  ]);
  return [...wallItemsBlockingOpenings(d).map(({itemId})=>({itemId,reason:'wall' as const})), ...issues, ...findClearanceIssues(d)];
}
export function asOpeningPurchase(p: OpeningProduct): RoomGood {
  return {
    id: openingKey(p),
    url: p.sourceUrl,
    image: p.image,
    kind: 'material',
    store: stores[p.store] + ' · ' + p.fetchedAt.split('-').reverse().join('.'),
    name: p.name,
    quantity: 1,
    unit: 'szt.',
    price: p.value,
  };
}
// Manually added extras and installed units share a SKU and one editable price.
export function purchasesWithOpenings(design: RoomDesign) {
  const grouped = new Map((design.goods ?? []).map((g) => [g.id, g]));
  for (const o of design.openings) {
    const p = openingProduct(o.shopKey, o.kind);
    if (!p) continue;
    const g = grouped.get(openingKey(p));
    grouped.set(openingKey(p), g ? { ...g, quantity: g.quantity + 1 } : asOpeningPurchase(p));
  }
  return [...grouped.values()];
}
