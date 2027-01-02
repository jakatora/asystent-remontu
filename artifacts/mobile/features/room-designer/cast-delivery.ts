import { CAST_WEIGHTS } from '@/data/designer-cast-weights';

// These rates are an illustration of ONE shipment. The retailer selects the
// carrier and bills the shipping weight. Do not assign these amounts to
// DeliveryEstimate.grosze, even if the postcode is known.
// source: https://www.castorama.pl/informacje/zamow-z-dostawa
export const castTariffUrl = 'https://www.castorama.pl/informacje/zamow-z-dostawa';
export const castChecked = '2027-01-02';
const rates = [
  // source: https://www.castorama.pl/informacje/zamow-z-dostawa
  {
    sourceUrl: castTariffUrl,
    store: 'castorama',
    fetchedAt: castChecked,
    currency: 'PLN',
    kg: 100,
    value: 59,
  },
  // source: https://www.castorama.pl/informacje/zamow-z-dostawa
  {
    sourceUrl: castTariffUrl,
    store: 'castorama',
    fetchedAt: castChecked,
    currency: 'PLN',
    kg: 200,
    value: 99,
  },
  // source: https://www.castorama.pl/informacje/zamow-z-dostawa
  {
    sourceUrl: castTariffUrl,
    store: 'castorama',
    fetchedAt: castChecked,
    currency: 'PLN',
    kg: 300,
    value: 129,
  },
  // source: https://www.castorama.pl/informacje/zamow-z-dostawa
  {
    sourceUrl: castTariffUrl,
    store: 'castorama',
    fetchedAt: castChecked,
    currency: 'PLN',
    kg: 500,
    value: 149,
  },
  // source: https://www.castorama.pl/informacje/zamow-z-dostawa
  {
    sourceUrl: castTariffUrl,
    store: 'castorama',
    fetchedAt: castChecked,
    currency: 'PLN',
    kg: 700,
    value: 179,
  },
] as const;
const start = Date.parse(castChecked + 'T00:00:00+01:00');
export const currentCastTariff = (now: number) =>
  Number.isFinite(now) && now >= start && now < start + 30 * 86400000;

// source: https://www.castorama.pl/departments/grunt-g-boko-penetruj-cy-akrylowy-dragon-5l/5903649007612_CAPL.prd
export const dragon = {
  sourceUrl:
    'https://www.castorama.pl/departments/grunt-g-boko-penetruj-cy-akrylowy-dragon-5l/5903649007612_CAPL.prd',
  store: 'castorama',
  seller: 'DRAGON',
  sku: '5903649007612',
  fetchedAt: '2027-01-02',
  unit: 'szt.',
  currency: 'PLN',
  value: 69.99,
  freeShipping: true,
} as const;

type Item = {
  sku?: string;
  url?: string;
  unit: string;
  quantity: number;
  amount?: number;
  entered?: boolean;
  conflict?: boolean;
  finishId?: string;
  observedPrice?: boolean;
};
type Weight = {
  sourceUrl: string;
  sku: string;
  unit: string;
  grams: number;
  maxGrams?: number;
  pack?: number;
  fetchedAt: string;
};
const additional: Weight[] = [
  // source: https://www.castorama.pl/fuga-ceramiczna-atlas-202-popielaty-2-kg/5905400572674_CAPL.prd
  {
    sourceUrl: 'https://www.castorama.pl/fuga-ceramiczna-atlas-202-popielaty-2-kg/5905400572674_CAPL.prd',
    sku: '5905400572674',
    unit: 'opak.',
    grams: 2000,
    fetchedAt: '2027-01-02',
  },
  // source: https://www.castorama.pl/fuga-ceramiczna-atlas-001-biala-2-kg/5905400572254_CAPL.prd
  {
    sourceUrl: 'https://www.castorama.pl/fuga-ceramiczna-atlas-001-biala-2-kg/5905400572254_CAPL.prd',
    sku: '5905400572254',
    unit: 'opak.',
    grams: 2000,
    fetchedAt: '2027-01-02',
  },
  // source: https://www.castorama.pl/fuga-ceramiczna-atlas-037-grafitowy-2-kg/5905400572506_CAPL.prd
  {
    sourceUrl: 'https://www.castorama.pl/fuga-ceramiczna-atlas-037-grafitowy-2-kg/5905400572506_CAPL.prd',
    sku: '5905400572506',
    unit: 'opak.',
    grams: 2000,
    fetchedAt: '2027-01-02',
  },
  // source: https://www.castorama.pl/fuga-ceramiczna-atlas-035-szary-2-kg/5905400572452_CAPL.prd
  {
    sourceUrl: 'https://www.castorama.pl/fuga-ceramiczna-atlas-035-szary-2-kg/5905400572452_CAPL.prd',
    sku: '5905400572452',
    unit: 'opak.',
    grams: 2000,
    fetchedAt: '2027-01-02',
  },
  // source: https://www.castorama.pl/fuga-ceramiczna-atlas-019-jasnobezowy-2-kg/5905400572308_CAPL.prd
  {
    sourceUrl: 'https://www.castorama.pl/fuga-ceramiczna-atlas-019-jasnobezowy-2-kg/5905400572308_CAPL.prd',
    sku: '5905400572308',
    unit: 'opak.',
    grams: 2000,
    fetchedAt: '2027-01-02',
  },
  // source: https://www.castorama.pl/folia-izolacyjna-w-plynie-ceresit-cl-51-5-kg/5900089151042_CAPL.prd
  {
    sourceUrl: 'https://www.castorama.pl/folia-izolacyjna-w-plynie-ceresit-cl-51-5-kg/5900089151042_CAPL.prd',
    sku: '5900089151042',
    unit: 'szt.',
    grams: 5000,
    fetchedAt: '2027-01-02',
  },
  // Other retailers give different weights for the same EAN. Keep the range.
  // source: https://onninen.pl/produkt/SOUDAL-Silikon-sanitarny-280ml-bialy-137515%2C223355
  // source: https://www.obi.pl/p/3246998/soudal-silikon-sanitarny-280-ml-bialy
  // source: https://www.castorama.pl/silikon-sanitarny-soudal-280-ml-bialy/5411183157064_CAPL.prd
  {
    sourceUrl: 'https://www.castorama.pl/silikon-sanitarny-soudal-280-ml-bialy/5411183157064_CAPL.prd',
    sku: '5411183157064',
    unit: 'szt.',
    grams: 336,
    maxGrams: 420,
    fetchedAt: '2027-01-02',
  },
];
const bySku = new Map<string, Weight>([...CAST_WEIGHTS, ...additional].map((c) => [c.sku, c]));

export function freeDragon(items: readonly Item[], subtotal: number, now: number) {
  const item = items[0];
  return (
    items.length === 1 &&
    currentCastTariff(now) &&
    item.sku === dragon.sku &&
    item.url === dragon.sourceUrl &&
    item.unit === dragon.unit &&
    item.quantity === 1 &&
    !item.conflict &&
    !item.entered &&
    subtotal === Math.round(dragon.value * 100) &&
    subtotal === item.amount
  );
}

export type CastRange = {
  grams: number;
  maxGrams: number;
  minFee: number;
  maxFee: number;
  lowTotal: number;
  highTotal: number;
};

// No tariff extrapolation for two pallets or small parcels. The table uses
// inclusive boundaries at both ends. Retain both rates at a shared boundary.
export function castByMass(grams: number, maxGrams: number, subtotal: number): CastRange | undefined {
  if (
    ![grams, maxGrams, subtotal].every(Number.isSafeInteger) ||
    subtotal <= 0 ||
    grams <= 30000 ||
    maxGrams < grams ||
    maxGrams > 700000
  )
    return;
  const minFee = rates.find((rate) => grams <= rate.kg * 1000)!.value * 100;
  const maxFee = (rates.find((rate) => maxGrams < rate.kg * 1000) ?? rates[rates.length - 1]).value * 100;
  if (!Number.isSafeInteger(subtotal + maxFee)) return;
  return { grams, maxGrams, minFee, maxFee, lowTotal: subtotal + minFee, highTotal: subtotal + maxFee };
}

export function estimateCastTiles(items: readonly Item[], subtotal: number, now: number) {
  if (!currentCastTariff(now)) return;
  let grams = 0,
    maxGrams = 0,
    cost = 0,
    hasTile = false;
  for (const item of items) {
    const card = item.sku && bySku.get(item.sku);
    if (
      !card ||
      card.sourceUrl !== item.url ||
      card.fetchedAt !== castChecked ||
      item.unit !== card.unit ||
      item.entered ||
      item.conflict ||
      (item.finishId != null && item.observedPrice === false) ||
      !Number.isSafeInteger(item.quantity) ||
      item.quantity < 1 ||
      item.amount == null ||
      !Number.isSafeInteger(item.amount) ||
      item.amount <= 0
    )
      return;
    if (card.pack) hasTile = true;
    grams += item.quantity * card.grams;
    maxGrams += item.quantity * (card.maxGrams ?? card.grams);
    cost += item.amount;
  }
  if (!hasTile || cost !== subtotal || !Number.isSafeInteger(grams) || !Number.isSafeInteger(maxGrams))
    return;
  return { grams, maxGrams, rate: castByMass(grams, maxGrams, cost) };
}
export type CastEstimate = NonNullable<ReturnType<typeof estimateCastTiles>>;
export function massLabel({ grams, maxGrams }: Pick<CastEstimate, 'grams' | 'maxGrams'>) {
  if (grams === maxGrams) return String(grams / 1000).replace('.', ',') + ' kg';
  const a = Math.floor(grams / 100) / 10,
    b = Math.ceil(maxGrams / 100) / 10;
  return (a === b ? String(a) : a + '–' + b).replace(/\./g, ',') + ' kg';
}
export function castAmount(low: number, high: number) {
  const n = (v: number) => (v / 100).toFixed(2).replace('.', ',');
  return (low === high ? n(low) : n(low) + '–' + n(high)) + ' zł';
}
