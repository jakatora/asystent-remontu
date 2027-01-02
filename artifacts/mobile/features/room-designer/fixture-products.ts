import type { FixtureModel, FurnitureKind, PlacedItem, RoomDesign, RoomGood } from '@/types/room-designer';
import { parseProductLink } from './product-link';
import type { Store } from './store-finishes';
import { roomFixtures as FIXTURES } from './all-fixtures';
import { browseFixtures, completeCard } from './store-furniture';

export type FixtureCard = {
  sourceUrl: string;
  store: Store;
  sku: string;
  name: string;
  kind: FurnitureKind;
  colour?: string;
  stove?: import('@/data/designer-stoves').StoveSpec;
  fridge?: import('@/data/designer-fridges').FridgeSpec;
  washer?: import('@/data/designer-washers').WasherSpec;
  heat?: import('./radiators').HeatSpec;
  rug?: import('./rug-size').RugInfo;
  bath?: import('./shower-trays').BathSpec;
  vanity?: 'standing' | 'hanging';
  basinDimensions?: true;
  front?: string;
  tapIncluded?: boolean;
  kitUnit?: true;
  mirrorShape?: 'round'|'oval';
  light?: {
    form:'floor'|'flush'|'pendant'|'ceiling';
    lumens?:number;
    kelvin?:number;
    ip?:string;
    adjustable?:boolean;
  };
  caseColour?: string;
  cabinet?: 'lower' | 'upper' | 'tower';
  series?: string;
  image?: string;
  widthCm: number;
  depthCm: number;
  heightCm: number;
  minHeight?: true;
  maxHeightCm?: number;
  table?: FixtureModel['table'];
  value?: number;
  currency: 'PLN';
  fetchedAt: string;
};
export type PartialFixtureCard = Omit<FixtureCard, 'widthCm' | 'heightCm' | 'depthCm'> & {
  widthCm: number | null;
  depthCm: number | null;
  heightCm: number | null;
};
export function furnitureMatches(kind: FurnitureKind, text: string, store?: Store) {
  return browseFixtures('inne', text, store, kind).filter(completeCard);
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
  const { table, basinType, rug } = raw as Partial<FixtureModel>;
  const validTable =
    table &&
    table.closedCm < table.openCm &&
    [table.closedCm, table.openCm, table.depthCm, table.heightCm].every(
      (n) => typeof n === 'number' && Number.isFinite(n) && n >= 5 && n <= 600
    );
  return {
    rug: rug && ['round','oval','rectangle'].includes(rug.shape) ? {shape:rug.shape,stripes:rug.stripes===true||undefined, visualHeight:rug.visualHeight===true||undefined} : undefined,
    basinType: basinType && ['counter','bowl','hanging','standing'].includes(basinType) ? basinType : undefined,
    table: validTable
      ? { closedCm: table.closedCm, openCm: table.openCm, depthCm: table.depthCm, heightCm: table.heightCm }
      : undefined,
    name: name.trim().slice(0, 240),
    url: ref.url,
    image:
      typeof image === 'string' &&
      /^https:\/\/(?:www\.merkurymarket\.pl|media\.adeo\.com|media\d*\.castorama\.pl|(?:media|api)\.bricomarche\.pl)\//.test(
        image
      )
        ? image
        : undefined,
    price:
      typeof price === 'number' && Number.isFinite(price) && price >= 0 && price < 1e8 ? price : undefined,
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
