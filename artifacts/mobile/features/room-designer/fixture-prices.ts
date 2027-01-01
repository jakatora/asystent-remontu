import type { FurnitureKind } from '@/types/room-designer';

export interface FixturePriceRef {
  readonly kind: FurnitureKind;
  readonly unitPricePLN: number;
  readonly priceKind: 'zweryfikowana' | 'orientacyjna';
  readonly productLabel: string;
  readonly sourceUrl: string;
  readonly fetchedAt: string;
  readonly notePl: string;
}

const D = '2026-12-29';

/** Reference prices. Verified rows come from a product page fetched on 2026-12-29.
 *  Other kinds use a clearly labeled orientacyjna estimate and stay editable. */
export const FIXTURE_PRICES: readonly FixturePriceRef[] = [
  { kind: 'sofa', unitPricePLN: 1278.99, priceKind: 'zweryfikowana', productLabel: 'Sofa Maura 2-os. jasnobeżowa', sourceUrl: 'https://www.castorama.pl/departments/sofa-dla-2-os-b-maura-jasnobe-owy-1-szt-/4255664849878_CAPL.prd', fetchedAt: D, notePl: 'Produkt referencyjny, węższy niż sofa w konfiguratorze. Cenę można poprawić.' },
  { kind: 'toilet', unitPricePLN: 268, priceKind: 'zweryfikowana', productLabel: 'Kompakt WC Pedro', sourceUrl: 'https://www.castorama.pl/kompakt-wc-pedro-wirowy-bezkolnierzowy/5901912834842_CAPL.prd', fetchedAt: D, notePl: 'Cena z karty Castorama, 29.12.2026.' },
  { kind: 'washbasin', unitPricePLN: 158, priceKind: 'zweryfikowana', productLabel: 'Umywalka Cersanit Atlantic New 50 cm', sourceUrl: 'https://www.castorama.pl/umywalka-cersanit-atlantic-new-50-cm/5901771226987_CAPL.prd', fetchedAt: D, notePl: 'Cena z karty Castorama, 29.12.2026.' },
  { kind: 'washer', unitPricePLN: 1399, priceKind: 'zweryfikowana', productLabel: 'Pralka Bosch WGE02201PL', sourceUrl: 'https://www.castorama.pl/departments/pralka-wolnostoj-ca-bosch-wge02201pl-1szt-/4242005446919_CAPL.prd', fetchedAt: D, notePl: 'Cena z karty Castorama, 29.12.2026.' },
  { kind: 'armchair', unitPricePLN: 699, priceKind: 'orientacyjna', productLabel: 'Fotel', sourceUrl: 'https://www.castorama.pl/s/fotel', fetchedAt: D, notePl: 'Cena orientacyjna — brak jednej zweryfikowanej karty produktu.' },
  { kind: 'coffee-table', unitPricePLN: 349, priceKind: 'orientacyjna', productLabel: 'Stolik kawowy', sourceUrl: 'https://www.castorama.pl/s/stolik%20kawowy', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'tv-stand', unitPricePLN: 499, priceKind: 'orientacyjna', productLabel: 'Szafka RTV', sourceUrl: 'https://www.castorama.pl/s/szafka%20rtv', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'shelf', unitPricePLN: 249, priceKind: 'orientacyjna', productLabel: 'Regał', sourceUrl: 'https://www.castorama.pl/s/regal', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'bed', unitPricePLN: 899, priceKind: 'orientacyjna', productLabel: 'Łóżko 160×200', sourceUrl: 'https://www.castorama.pl/s/lozko%20160x200', fetchedAt: D, notePl: 'Cena orientacyjna — oferty sklepu nie zostały potwierdzone na karcie produktu.' },
  { kind: 'nightstand', unitPricePLN: 179, priceKind: 'orientacyjna', productLabel: 'Szafka nocna', sourceUrl: 'https://www.castorama.pl/s/szafka%20nocna', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'wardrobe', unitPricePLN: 1299, priceKind: 'orientacyjna', productLabel: 'Szafa', sourceUrl: 'https://www.castorama.pl/s/szafa', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'dresser', unitPricePLN: 599, priceKind: 'orientacyjna', productLabel: 'Komoda', sourceUrl: 'https://www.castorama.pl/s/komoda', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'kitchen-counter', unitPricePLN: 890, priceKind: 'orientacyjna', productLabel: 'Zabudowa kuchenna za mb', sourceUrl: 'https://www.castorama.pl/s/zabudowa%20kuchenna', fetchedAt: D, notePl: 'Cena orientacyjna za metr bieżący frontu.' },
  { kind: 'fridge', unitPricePLN: 1499, priceKind: 'orientacyjna', productLabel: 'Lodówka', sourceUrl: 'https://www.castorama.pl/s/lodowka', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'stove', unitPricePLN: 999, priceKind: 'orientacyjna', productLabel: 'Kuchenka', sourceUrl: 'https://www.castorama.pl/s/kuchenka', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'sink', unitPricePLN: 399, priceKind: 'orientacyjna', productLabel: 'Zlew kuchenny', sourceUrl: 'https://www.castorama.pl/s/zlew', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'dining-table', unitPricePLN: 799, priceKind: 'orientacyjna', productLabel: 'Stół', sourceUrl: 'https://www.castorama.pl/s/stol', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'chair', unitPricePLN: 149, priceKind: 'orientacyjna', productLabel: 'Krzesło', sourceUrl: 'https://www.castorama.pl/s/krzeslo', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'bathtub', unitPricePLN: 548, priceKind: 'orientacyjna', productLabel: 'Wanna 170 cm', sourceUrl: 'https://www.castorama.pl/s/wanna%20170%20cm', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'shower', unitPricePLN: 899, priceKind: 'orientacyjna', productLabel: 'Kabina prysznicowa', sourceUrl: 'https://www.castorama.pl/s/kabina%20prysznicowa', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'desk', unitPricePLN: 449, priceKind: 'orientacyjna', productLabel: 'Biurko', sourceUrl: 'https://www.castorama.pl/s/biurko', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'office-chair', unitPricePLN: 299, priceKind: 'orientacyjna', productLabel: 'Krzesło biurowe', sourceUrl: 'https://www.castorama.pl/s/krzeslo%20biurowe', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'floor-lamp', unitPricePLN: 129, priceKind: 'orientacyjna', productLabel: 'Lampa podłogowa', sourceUrl: 'https://www.castorama.pl/s/lampa%20podlogowa', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'ceiling-lamp', unitPricePLN: 159, priceKind: 'orientacyjna', productLabel: 'Lampa sufitowa', sourceUrl: 'https://www.castorama.pl/s/lampa%20sufitowa', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'plant', unitPricePLN: 49, priceKind: 'orientacyjna', productLabel: 'Roślina', sourceUrl: 'https://www.castorama.pl/s/roslina', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'radiator', unitPricePLN: 289, priceKind: 'orientacyjna', productLabel: 'Grzejnik', sourceUrl: 'https://www.castorama.pl/s/grzejnik', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'wall-radiator', unitPricePLN: 289, priceKind: 'orientacyjna', productLabel: 'Grzejnik ścienny', sourceUrl: 'https://www.castorama.pl/s/grzejnik', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'partition', unitPricePLN: 180, priceKind: 'orientacyjna', productLabel: 'Ścianka działowa za m²', sourceUrl: 'https://www.castorama.pl/s/plyta%20gipsowa', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'rug', unitPricePLN: 199, priceKind: 'orientacyjna', productLabel: 'Dywan', sourceUrl: 'https://www.castorama.pl/s/dywan', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'wall-tv', unitPricePLN: 1499, priceKind: 'orientacyjna', productLabel: 'Telewizor', sourceUrl: 'https://www.castorama.pl/s/telewizor', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'mirror', unitPricePLN: 129, priceKind: 'orientacyjna', productLabel: 'Lustro', sourceUrl: 'https://www.castorama.pl/s/lustro', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'towel-radiator', unitPricePLN: 349, priceKind: 'orientacyjna', productLabel: 'Grzejnik drabinkowy', sourceUrl: 'https://www.castorama.pl/s/grzejnik%20lazienkowy', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'wall-cabinet', unitPricePLN: 279, priceKind: 'orientacyjna', productLabel: 'Szafka wisząca', sourceUrl: 'https://www.castorama.pl/s/szafka%20wiszaca', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'range-hood', unitPricePLN: 399, priceKind: 'orientacyjna', productLabel: 'Okap', sourceUrl: 'https://www.castorama.pl/s/okap', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'outlet', unitPricePLN: 18, priceKind: 'orientacyjna', productLabel: 'Gniazdko', sourceUrl: 'https://www.castorama.pl/s/gniazdko', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'light-switch', unitPricePLN: 16, priceKind: 'orientacyjna', productLabel: 'Włącznik', sourceUrl: 'https://www.castorama.pl/s/wlacznik', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'ceiling-light-point', unitPricePLN: 45, priceKind: 'orientacyjna', productLabel: 'Punkt świetlny sufitowy', sourceUrl: 'https://www.castorama.pl/s/plafon', fetchedAt: D, notePl: 'Cena orientacyjna.' },
  { kind: 'wall-light-point', unitPricePLN: 79, priceKind: 'orientacyjna', productLabel: 'Kinkiet', sourceUrl: 'https://www.castorama.pl/s/kinkiet', fetchedAt: D, notePl: 'Cena orientacyjna.' },
];

const BY_KIND = new Map(FIXTURE_PRICES.map((item) => [item.kind, item]));

export type FixtureTier = 'budget' | 'standard' | 'premium';

const TIER_KINDS: readonly FurnitureKind[] = ['bathtub', 'shower', 'toilet', 'washbasin', 'kitchen-counter'];

/** Budget and premium are orientacyjna. Standard keeps the reference price above. */
const TIER_PRICES: Partial<Record<FurnitureKind, Record<FixtureTier, number>>> = {
  bathtub: { budget: 438, standard: 548, premium: 1298 },
  shower: { budget: 599, standard: 899, premium: 1499 },
  toilet: { budget: 268, standard: 268, premium: 778 },
  washbasin: { budget: 118, standard: 158, premium: 378 },
  'kitchen-counter': { budget: 590, standard: 890, premium: 1490 },
};

export function fixtureSupportsTier(kind: FurnitureKind): boolean {
  return TIER_KINDS.includes(kind);
}

export function tierPrice(kind: FurnitureKind, tier: FixtureTier | undefined): { price: number; priceKind: 'zweryfikowana' | 'orientacyjna'; note: string } {
  const ref = getFixturePrice(kind);
  if (!tier || tier === 'standard' || !TIER_PRICES[kind]) {
    return { price: ref.unitPricePLN, priceKind: ref.priceKind, note: ref.notePl };
  }
  return {
    price: TIER_PRICES[kind]![tier],
    priceKind: 'orientacyjna',
    note: `Cena orientacyjna, poziom ${tier === 'budget' ? 'budżetowy' : 'premium'}. Można poprawić.`,
  };
}

export function getFixturePrice(kind: FurnitureKind): FixturePriceRef {
  return (
    BY_KIND.get(kind) ?? {
      kind,
      unitPricePLN: 0,
      priceKind: 'orientacyjna',
      productLabel: kind,
      sourceUrl: 'https://www.castorama.pl/',
      fetchedAt: D,
      notePl: 'Cena orientacyjna.',
    }
  );
}
