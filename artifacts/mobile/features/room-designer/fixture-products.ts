import type { FixtureModel, FurnitureKind, PlacedItem, RoomDesign, RoomGood } from '@/types/room-designer';
import { parseProductLink } from './product-link';
import { storeLabel, type Store } from './store-finishes';
import { FIXTURES } from '@/data/designer-models';
import { matchesTerms, productTerms, searchTerms } from './search';

export type FixtureCard = {
  sourceUrl: string;
  store: Store;
  sku: string;
  name: string;
  kind: FurnitureKind;
  colour?: string;
  image?: string;
  widthCm: number;
  depthCm: number;
  heightCm: number;
  value?: number;
  currency: 'PLN';
  fetchedAt: string;
};
export function furnitureMatches(kind: FurnitureKind, text: string, store?: Store) {
  const tokens = searchTerms(text);
  return FIXTURES.filter(
    (f) =>
      f.kind === kind &&
      (!store || f.store === store) &&
      matchesTerms(productTerms([f.name, f.colour, f.sku, storeLabel(f.sourceUrl)].join(' ')), tokens)
  );
}

export function identifiedFixture(kind: FurnitureKind, url: string) {
  const link = parseProductLink(url);
  return link && FIXTURES.find((f) => f.kind === kind && f.store === link.store && f.sku === link.sku);
}

export function restoreModel(raw: unknown): FixtureModel | undefined {
  if (!raw || typeof raw !== 'object') return;
  const { name, url, image, price, fetchedAt } = raw as Record<string, unknown>;
  if (typeof name !== 'string' || name.trim().length === 0 || typeof url !== 'string') return;
  const ref = parseProductLink(url);
  if (!ref) return;
  return {
    name: name.trim().slice(0, 240),
    url: ref.url,
    image:
      typeof image === 'string' &&
      /^https:\/\/(?:www\.merkurymarket\.pl|media\.adeo\.com|media\d*\.castorama\.pl|(?:media|api)\.bricomarche\.pl)\//.test(
        image
      )
        ? image
        : undefined,
    price: typeof price === 'number' && Number.isFinite(price) && price >= 0 && price < 1e8 ? price : undefined,
    fetchedAt: typeof fetchedAt === 'string' && /^\d{4}-\d\d-\d\d$/.test(fetchedAt) ? fetchedAt : undefined,
  };
}

export function alreadyOnList(design: RoomDesign, url: string): RoomGood | undefined {
  const hit = parseProductLink(url);
  return hit && design.goods?.find((g) => g.id === 'store:' + hit.store + ':' + hit.sku);
}

export function fixtureMissing(item: PlacedItem, design: RoomDesign) {
  return !!item.model && item.model.price == null && design.priceOverrides?.[item.id] == null;
}
