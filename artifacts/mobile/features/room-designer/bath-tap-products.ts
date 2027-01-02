import type { PlacedItem, RoomGood } from '@/types/room-designer';
import { activeBathTaps, retiredBathTaps } from './reviewed-bath-taps';
import { matchesTerms, productTerms } from './search';
import { parseProductLink } from './product-link';
import { stores, type Store } from './store-finishes';

export type TapMount = 'deck' | 'wall' | 'floor';
export type TapTarget = 'washbasin' | 'bathtub' | 'shower';
export type BathTap = {
  store: Store;
  sku: string;
  sourceUrl: string;
  name: string;
  image?: string;
  currency: 'PLN';
  fetchedAt: string;
  value?: number;
  ean?: string;
  article?: string;
  target: TapTarget;
  mount?: TapMount;
  concealed?: true;
  heightMm?: number;
  spoutMm?: number;
  reachMm?: number;
  colour?: string;
  holes?: number;
  thermostat?: true;
};
export const bathTapId = (t: Pick<BathTap, 'store' | 'sku'>) => 'store:' + t.store + ':' + t.sku;
export const bathTapCards = new Map([...activeBathTaps, ...retiredBathTaps].map((t) => [bathTapId(t), t]));
export const bathTap = (id?: string) => (id ? bathTapCards.get(id) : undefined);
export const tapTargets = { washbasin: 'Umywalka', bathtub: 'Wanna', shower: 'Prysznic' };
export const tapSections = {
  washbasin: 'Baterie umywalkowe',
  bathtub: 'Baterie wannowe',
  shower: 'Baterie prysznicowe',
};
export function canFitTap(item: PlacedItem): item is PlacedItem & { kind: TapTarget } {
  return item.kind === 'washbasin' || item.kind === 'bathtub' || item.kind === 'shower';
}
export const mountLabel = (m?: TapMount) =>
  m === 'wall'
    ? 'Na ścianie'
    : m === 'floor'
      ? 'Na podłodze'
      : m === 'deck'
        ? 'Na rancie lub blacie'
        : 'Montaż do sprawdzenia';
export const tapCm = (mm: number) => String(Math.round(mm * 10) / 100).replace('.', ',') + '\u00a0cm';
export function bathTapInfo(t: BathTap) {
  return [
    t.concealed ? 'Podtynkowa' : mountLabel(t.mount),
    t.holes ? 'Otwory ' + t.holes : '',
    t.heightMm ? 'Wys. ' + tapCm(t.heightMm) : '',
    t.reachMm ? 'Zasięg ' + tapCm(t.reachMm) : '',
    t.thermostat ? 'Termostatyczna' : '',
    t.article ? 'Kod ' + t.article : '',
  ]
    .filter(Boolean)
    .join(' · ');
}
const terms = new Map<BathTap, string[]>();
export function bathTapTerms(t: BathTap) {
  let v = terms.get(t);
  if (!v) {
    v = productTerms(
      [
        t.name,
        t.sku,
        t.article,
        t.ean,
        t.colour,
        stores[t.store],
        bathTapInfo(t),
        'bateria baterie kran łazienka łazienkowa',
        t.target === 'washbasin'
          ? 'umywalka umywalki umywalkowa umywalkowe'
          : t.target === 'shower'
            ? 'natrysk natryskowa prysznic prysznicowa prysznicowe prysznica'
            : 'wanna wanny wannowa wannowe',
        t.mount === 'deck'
          ? 'stojąca sztorcowa'
          : t.mount === 'wall'
            ? 'ścienna'
            : t.mount === 'floor'
              ? 'wolnostojąca'
              : '',
        t.thermostat ? 'termostat' : '',
        t.holes === 1 ? 'jednootworowa' : t.holes === 2 ? 'dwuotworowa' : '',
      ].join(' ')
    );
    terms.set(t, v);
  }
  return v;
}
export function findBathTaps(target: TapTarget, query: string, store?: Store) {
  const link = parseProductLink(query.trim());
  const tokens = productTerms(query);
  return activeBathTaps.filter(
    (t) =>
      t.target === target &&
      (!store || t.store === store) &&
      (link ? t.sku === link.sku && t.store === link.store : matchesTerms(bathTapTerms(t), tokens))
  );
}
export function bathTapPurchase(t: BathTap): RoomGood {
  return {
    id: bathTapId(t),
    name: t.name,
    url: t.sourceUrl,
    quantity: 1,
    unit: 'szt.',
    kind: 'material',
    image: t.image,
    price: t.value,
    store: stores[t.store] + (t.value != null ? ' · ' + t.fetchedAt.split('-').reverse().join('.') : ''),
  };
}
