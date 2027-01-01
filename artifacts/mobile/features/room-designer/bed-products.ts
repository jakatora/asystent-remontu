import { matchesTerms, productTerms, searchTerms } from './search';
import { stores } from './store-finishes';
import { FIXTURES } from '@/data/designer-models';
import type { FixtureCard } from './fixture-products';
import type { PlacedItem, RoomDesign, RoomGood } from '@/types/room-designer';
import type { Store } from './store-finishes';
import { parseProductLink } from './product-link';
import { BED_MODELS, BED_PARTS } from '@/data/designer-bedroom';

export type BedSize = { width: number; length: number };
export type BedSpec = BedSize & { mattress?: boolean; support?: boolean; storage?: boolean };
export type BedModel = FixtureCard & { kind: 'bed'; seller?: string; article?: string; sleep: BedSpec };
export type BedSide = 'mattress' | 'support';
export type BedPart = BedSize & {
  kind: BedSide;
  sourceUrl: string;
  store: Store;
  sku: string;
  image: string;
  article?: string;
  seller?: string;
  name: string;
  currency: 'PLN';
  fetchedAt: string;
  value: number;
  widthCm: number;
  lengthCm: number;
  heightCm: number;
  firmness?: string;
};
export const partKey = (t: { store: Store; sku: string }) => 'store:' + t.store + ':' + t.sku;
export const bedModels = new Map(BED_MODELS.map((t) => [partKey(t), t]));
export const roomFixtures: readonly FixtureCard[] = [
  ...FIXTURES.filter((c) => !bedModels.has(partKey(c))),
  ...BED_MODELS,
];
export const bedParts = new Map(BED_PARTS.map((t) => [partKey(t), t]));
export const partByKey = (key?: string) => (key ? bedParts.get(key) : undefined);
export function bedFor(url?: string) {
  const ref = url && parseProductLink(url);
  return ref ? bedModels.get(partKey(ref)) : undefined;
}
export function bedSeller(url?: string) {
  const ref = url && parseProductLink(url);
  if (!ref) return;
  return (bedModels.get(partKey(ref)) ?? bedParts.get(partKey(ref)))?.seller;
}
export const extraKey = (item: PlacedItem, bed: BedModel, side: BedSide) =>
  'bed-' + item.id + '-' + side + '-' + bed.sku;
export const sleepDimensions = (s: BedSize) => s.width + ' × ' + s.length + ' cm';
export const partLabel = (side: BedSide) => (side === 'mattress' ? 'Materac' : 'Stelaż');
export const bedSides: BedSide[] = ['mattress', 'support'];
export const kitState = (v?: boolean) => (v === true ? 'w cenie' : v === false ? 'osobno' : 'sprawdź zestaw');
export function bedDescription(b?: BedModel) {
  return b
    ? [
        'Spanie ' + sleepDimensions(b.sleep),
        ...bedSides.map((s) => partLabel(s) + ' ' + kitState(b.sleep[s])),
        b.sleep.storage ? 'Schowek' : '',
        b.seller ? 'Sprzedawca ' + b.seller : '',
      ]
        .filter(Boolean)
        .join(' · ')
    : '';
}
export function bedTerms(url?: string) {
  const r = url && parseProductLink(url);
  if (!r) return '';
  const b = bedModels.get(partKey(r)),
    p = bedParts.get(partKey(r));
  if (!b && !p) return '';
  const s = b?.sleep ?? p!;
  return [
    b?.article,
    p?.article,
    s.width + 'x' + s.length,
    s.width,
    s.length,
    b?.seller,
    p?.seller,
    p?.firmness,
    b?.sleep.mattress === true ? 'materacem' : b?.sleep.mattress === false ? 'bez materaca' : '',
    b?.sleep.support === true ? 'stelażem' : b?.sleep.support === false ? 'bez stelaża' : '',
    b?.sleep.storage ? 'pojemnik pojemnikiem' : '',
    p?.kind === 'support' ? 'stelaż łóżka pod materac' : '',
  ]
    .filter(Boolean)
    .join(' ');
}
export const compatible = (size: BedSize, p: BedPart) => p.width === size.width && p.length === size.length;
export function bedSizeFits(item: PlacedItem, s: BedSize) {
  return (
    item.kind === 'bed' &&
    [s.width, s.length].every(Number.isInteger) &&
    s.width >= 60 &&
    s.length >= 150 &&
    s.width <= 220 &&
    s.length <= 240 &&
    s.width <= item.widthM * 100 + 0.01 &&
    s.length <= item.depthM * 100 + 0.01
  );
}

export type Bedding = BedSize & { mattress?: string; support?: string };
// Only catalog references or an explicit use of the owner's own item are persisted.
// Recheck sizes against the current frame and never silently substitute a product.
export function readBedding(item: PlacedItem, raw: unknown): Bedding | undefined {
  if (item.kind !== 'bed' || !raw || typeof raw !== 'object') return;
  const value = raw as Bedding;
  if (!bedSizeFits(item, value)) return;
  const spec = bedFor(item.model?.url)?.sleep;
  if (spec && (spec.width !== value.width || spec.length !== value.length)) return;
  const out: Bedding = { width: value.width, length: value.length };
  for (const k of bedSides) {
    const key = value[k];
    if (key == null) continue;
    if (spec?.[k] === true) return;
    if (key !== 'owned') {
      const p = partByKey(key);
      if (!p || p.kind !== k || !compatible(value, p)) return;
    }
    out[k] = key;
  }
  return out;
}
export function updateBedding(room: RoomDesign, id: string, choice?: Bedding) {
  const item = room.items.find((t) => t.id === id);
  if (!item || item.kind !== 'bed') return;
  const next = readBedding(item, choice);
  if (choice && !next) return;
  let goods = room.goods,
    priceOverrides = room.priceOverrides;
  for (const side of bedSides) {
    const key = next?.[side],
      p = partByKey(key);
    if (!p || item.bedding?.[side] === key) continue;
    const prior = goods?.find((g) => g.id === key);
    if (!prior) continue;
    if (prior.unit !== 'szt.' || !Number.isInteger(prior.quantity) || prior.quantity < 1) return;
    goods = goods
      ?.map((g) => (g === prior ? { ...g, quantity: g.quantity - 1 } : g))
      .filter((g) => g.quantity > 0);
    if (prior.price != null && priceOverrides?.[prior.id] == null && prior.price !== p.value)
      priceOverrides = { ...priceOverrides, [prior.id]: prior.price };
  }
  return {
    items: room.items.map((t) => (t === item ? { ...item, bedding: next } : t)),
    goods,
    priceOverrides,
  };
}
export function bedPartPrice(room: RoomDesign, p: BedPart) {
  const k = partKey(p);
  return room.ownedItemIds?.includes(k)
    ? 0
    : (room.priceOverrides?.[k] ??
        room.goods?.find((g) => g.id === k && g.unit === 'szt.')?.price ??
        p.value);
}
export function partOffers(room: RoomDesign, size: BedSize, side: BedSide, query = '', store?: Store) {
  const words = searchTerms(query);
  return [...bedParts.values()]
    .filter(
      (p) =>
        p.kind === side &&
        compatible(size, p) &&
        (!store || p.store === store) &&
        (!words.length ||
          matchesTerms(
            productTerms([p.name, p.sku, stores[p.store], bedTerms(p.sourceUrl)].join(' ')),
            words
          ))
    )
    .sort((a, b) => bedPartPrice(room, a) - bedPartPrice(room, b) || a.sku.localeCompare(b.sku));
}
export function fillBedding(room: RoomDesign, bed: BedModel, basket: Bedding) {
  const next = { ...basket };
  for (const side of bedSides) {
    if (bed.sleep[side] !== false || basket[side]) continue;
    const first = partOffers(room, basket, side)[0];
    if (first) next[side] = partKey(first);
  }
  return next;
}
export type BedQuote = {
  choice: Bedding;
  parts: BedPart[];
  frame: number;
  extras: number;
  total: number;
  stores: string[];
};

// Sort only comparable, fully priced sets. Build the short list once per size,
// even when a large number of upholstered variants share an identical frame.
export function bedQuotes(room: RoomDesign, cards: readonly { sourceUrl: string }[]) {
  const ready = new Map<string, BedQuote>();
  const cheapest = new Map<string, BedPart | undefined>();
  for (const card of cards) {
    const bed = bedFor(card.sourceUrl);
    if (!bed || bed.value == null || bedSides.some((k) => bed.sleep[k] == null)) continue;
    const frameKey = partKey(bed);
    const listed = room.goods?.find((g) => g.id === frameKey);
    if (listed && (listed.unit !== 'szt.' || !Number.isInteger(listed.quantity) || listed.quantity < 1))
      continue;
    const frame =
      listed && room.ownedItemIds?.includes(frameKey)
        ? 0
        : ((listed && room.priceOverrides?.[frameKey]) ?? listed?.price ?? bed.value);
    const choice: Bedding = { width: bed.sleep.width, length: bed.sleep.length };
    const parts: BedPart[] = [];
    for (const k of bedSides) {
      if (bed.sleep[k]) continue;
      const code = k + sleepDimensions(choice);
      if (!cheapest.has(code))
        cheapest.set(
          code,
          partOffers(room, choice, k).find((p) => {
            const good = room.goods?.find((g) => g.id === partKey(p));
            return !good || (good.unit === 'szt.' && Number.isInteger(good.quantity) && good.quantity >= 1);
          })
        );
      const part = cheapest.get(code);
      if (part) {
        choice[k] = partKey(part);
        parts.push(part);
      }
    }
    if (bedSides.some((k) => !bed.sleep[k] && !choice[k])) continue;
    const extras = parts.reduce((sum, p) => sum + Math.round(bedPartPrice(room, p) * 100), 0) / 100;
    const storesOfSet = [
      ...new Set([bed, ...parts].map((p) => stores[p.store] + (p.seller ? ' · ' + p.seller : ''))),
    ];
    ready.set(card.sourceUrl, {
      choice,
      parts,
      frame,
      extras,
      total: Math.round((frame + extras) * 100) / 100,
      stores: storesOfSet,
    });
  }
  return ready;
}
export function purchasesWithBedding(room: RoomDesign, goods: readonly RoomGood[]) {
  const rows = new Map(goods.map((g) => [g.id, g]));
  for (const item of room.items) {
    if (item.kind !== 'bed' || !item.bedding) continue;
    for (const side of bedSides) {
      const p = partByKey(item.bedding[side]);
      if (!p) continue;
      const id = partKey(p),
        old = rows.get(id);
      rows.set(
        id,
        old
          ? { ...old, quantity: old.quantity + 1 }
          : {
              id,
              kind: 'material',
              unit: 'szt.',
              quantity: 1,
              price: p.value,
              url: p.sourceUrl,
              image: p.image,
              name: p.name,
              store: [stores[p.store], p.seller, p.fetchedAt.split('-').reverse().join('.')]
                .filter(Boolean)
                .join(' · '),
            }
      );
    }
  }
  return [...rows.values()];
}
