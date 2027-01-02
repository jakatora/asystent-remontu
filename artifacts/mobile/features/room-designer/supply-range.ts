import type { RoomDesign, SupplyFamily, SupplyPlan } from '@/types/room-designer';
import { STEGU_SUPPLIES } from '@/data/designer-stegu';
import { LINERIO_GLUE } from '@/data/designer-linerio';
import { INSTALLATION_CARDS } from '@/data/designer-supplies';
import { MATCHED_CARDS } from '@/data/designer-compared';
import { SHOP_PRICES } from '@/data/designer-shop-prices';
import type { Store } from './store-finishes';
import { parseProductLink } from './product-link';

export type PackOffer = {
  family: SupplyFamily;
  store: Store;
  sku: string;
  sourceUrl: string;
  name: string;
  image: string;
  fetchedAt: string;
  unit: string;
  size: number;
  value: number;
  id: string;
  goodId: string;
  manual?: boolean;
};
export type PackChoice = { offer: PackOffer; quantity: number };
export interface PackSet {
  store: Store;
  demand: number;
  capacity: number;
  cost: number; // grosze
  count: number;
  choices: PackChoice[];
}
const catalogue = require('../../data/designer-links.json') as Record<
  string,
  { name: string; image?: string; ean?: string }
>;
const brico = new Map(
  Object.entries(catalogue)
    .filter(([url, r]) => r.ean && parseProductLink(url)?.store === 'bricomarche')
    .map(([url, r]) => [r.ean!, { ...r, url }])
);
const prices = new Map(SHOP_PRICES.map((p) => [p.sourceUrl, p]));
const byCode = new Map([...MATCHED_CARDS, ...INSTALLATION_CARDS].map((p) => [p.sku, p]));
// Each row is one named formulation and colour. A size refers to the retail pack,
// not shipping weight. Similar products from different ranges are not substitutes.
const codes: [SupplyFamily, Store, string, number, boolean?][] = [
  ['adhesive', 'castorama', '5905400658866', 25, true],
  ['adhesive', 'castorama', '5905400488562', 20],
  ['adhesive', 'castorama', '5905400488555', 5],
  ['adhesive', 'bricomarche', '5905400488562', 20],
  ['adhesive', 'leroymerlin', '45634631', 25],
  ['adhesive', 'leroymerlin', '45884286', 5],
  ['adhesive', 'leroymerlin', '45884272', 20],
  ['adhesive', 'merkurymarket', '59114', 20],
  ['adhesive', 'merkurymarket', '59115', 5],
  ['waterproofing', 'castorama', '5900089142033', 2],
  ['waterproofing', 'castorama', '5900089151042', 5, true],
  ['waterproofing', 'castorama', '5900089151172', 15],
  ['waterproofing', 'bricomarche', '5900089142033', 2],
  ['waterproofing', 'bricomarche', '5900089151042', 5],
  ['waterproofing', 'bricomarche', '5900089151172', 15],
  ['waterproofing', 'leroymerlin', '44541602', 2],
  ['silicone', 'castorama', '5411183157064', 1, true],
  ['silicone', 'bricomarche', '5411183157064', 1],
  ['silicone', 'leroymerlin', '45987865', 1],
];
export const families: SupplyFamily[] = ['adhesive', 'waterproofing', 'silicone'];
export const packOffers: PackOffer[] = codes.flatMap(([family, store, code, size, original]) => {
  const br = store === 'bricomarche' ? brico.get(code) : undefined;
  const entry = br ? prices.get(br.url) : byCode.get(code);
  const card = br ?? byCode.get(code);
  if (
    !entry ||
    !card?.image ||
    entry.store !== store ||
    !['szt.', 'opak.'].includes(entry.unit) ||
    !entry.value
  )
    return [];
  const { sku, sourceUrl, fetchedAt, value } = entry;
  return [
    {
      family,
      store,
      sku,
      sourceUrl,
      fetchedAt,
      value,
      size,
      image: card.image,
      name: card.name,
      unit: family === 'adhesive' ? 'worek' : entry.unit,
      id: 'supply-' + family + (original ? '' : ':' + store + ':' + sku),
      goodId: 'store:' + store + ':' + sku,
    },
  ];
});
export const packByGood = new Map(packOffers.map((o) => [o.goodId, o]));
const pictures = new Map([...MATCHED_CARDS, ...INSTALLATION_CARDS, LINERIO_GLUE, ...STEGU_SUPPLIES].map((p) => [p.sourceUrl, p.image]));
export const packPicture = (url: string) => pictures.get(url);
export function supplyOffer(url?: string) {
  const ref = url && parseProductLink(url);
  return ref ? packByGood.get('store:' + ref.store + ':' + ref.sku) : undefined;
}

export function readSupplyPlans(raw: unknown): RoomDesign['supplyPlans'] {
  if (!raw || typeof raw !== 'object') return;
  const result: Partial<Record<SupplyFamily, SupplyPlan>> = {};
  for (const family of families) {
    const value = (raw as Record<string, SupplyPlan>)[family];
    if (!value || typeof value !== 'object') continue;
    const shop = packOffers.some((p) => p.family === family && p.store === value.shop)
      ? value.shop
      : undefined;
    const kgPerM2 =
      family === 'adhesive' &&
      typeof value.kgPerM2 === 'number' &&
      Number.isFinite(value.kgPerM2) &&
      value.kgPerM2 >= 0.1 &&
      value.kgPerM2 <= 100
        ? value.kgPerM2
        : undefined;
    if (shop || value.owned === true || kgPerM2 != null)
      result[family] = { shop, owned: value.owned === true || undefined, kgPerM2 };
  }
  return Object.keys(result).length ? result : undefined;
}
const cents = (p: PackOffer) => Math.round(p.value * 100);
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
export function packOrder(a: PackSet, b: PackSet) {
  return a.cost - b.cost || a.capacity - b.capacity || a.count - b.count;
}
// Exact unbounded cover for the few positive integer sizes in a single shop.
// Replacing sizeBest/gcd packs of any one competing size with best
// packs preserves mass and never increases cost or the tie-break pack count.
// This bounds work independently of the size of the room.
export function bestPacks(offers: readonly PackOffer[], demand: number): PackSet {
  if (
    !offers.length ||
    !(demand > 0) ||
    !Number.isFinite(demand) ||
    offers.some(
      (p) =>
        !Number.isSafeInteger(p.size) ||
        p.size < 1 ||
        p.store !== offers[0].store ||
        p.family !== offers[0].family ||
        !Number.isSafeInteger(cents(p)) ||
        cents(p) < 0
    )
  )
    throw Error('invalid pack range');
  const [best, ...others] = [...offers].sort(
    (a, b) => cents(a) * b.size - cents(b) * a.size || b.size - a.size
  );
  let winner: PackSet | undefined;
  const basket: PackChoice[] = [];
  function walk(i: number, capacity: number, cost: number, count: number) {
    const p = others[i];
    if (!p || capacity + 1e-8 >= demand) {
      const n = Math.max(0, Math.ceil((demand - capacity - 1e-8) / best.size));
      const option: PackSet = {
        store: best.store,
        demand,
        capacity: capacity + n * best.size,
        cost: cost + n * cents(best),
        count: count + n,
        choices: n ? [{ offer: best, quantity: n }, ...basket] : [...basket],
      };
      if (!winner || packOrder(option, winner) < 0) winner = option;
      return;
    }
    const limit = Math.min(best.size / gcd(best.size, p.size) - 1, Math.ceil((demand - capacity) / p.size));
    for (let n = 0; n <= limit; n++) {
      if (n) basket.push({ offer: p, quantity: n });
      walk(i + 1, capacity + n * p.size, cost + n * cents(p), count + n);
      if (n) basket.pop();
    }
  }
  walk(0, 0, 0, 0);
  return winner!;
}
export function supplyOffers(d: RoomDesign, family: SupplyFamily) {
  return packOffers
    .filter((p) => p.family === family)
    .map((p) => {
      const extra = d.goods?.find((g) => g.id === p.goodId);
      const value =
        d.priceOverrides?.[p.id] ??
        d.priceOverrides?.[p.goodId] ??
        (extra?.price !== p.value ? extra?.price : undefined);
      return value != null ? { ...p, value, manual: true } : p;
    });
}
export function supplySets(d: RoomDesign, family: SupplyFamily, demand: number) {
  const available = supplyOffers(d, family);
  const choices = [...new Set(available.map((p) => p.store))]
    .map((s) =>
      bestPacks(
        available.filter((p) => p.store === s),
        demand
      )
    )
    .sort(packOrder);
  const standard = bestPacks(
    available.filter((p) => p.id === 'supply-' + family),
    demand
  );
  const active = choices.find((c) => c.store === d.supplyPlans?.[family]?.shop) ?? standard;
  return { choices, standard, active };
}
