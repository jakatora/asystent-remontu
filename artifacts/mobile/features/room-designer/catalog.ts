import type { CatalogItem, DesignerRoomType, FurnitureKind } from '@/types/room-designer';

export const FURNITURE_CATALOG: readonly CatalogItem[] = [
  { kind: 'sofa', namePl: 'Sofa', nameEn: 'Sofa', widthM: 2.1, depthM: 0.9, heightM: 0.85, color: '#64748B', category: 'living', clearanceFrontM: 0.6, roomTypes: ['salon', 'pokoj', 'inne'] },
  { kind: 'armchair', namePl: 'Fotel', nameEn: 'Armchair', widthM: 0.85, depthM: 0.85, heightM: 0.9, color: '#78716C', category: 'living', clearanceFrontM: 0.5, roomTypes: ['salon', 'sypialnia', 'biuro', 'pokoj', 'inne'] },
  { kind: 'coffee-table', namePl: 'Stolik kawowy', nameEn: 'Coffee table', widthM: 1.1, depthM: 0.6, heightM: 0.42, color: '#A16207', category: 'living', clearanceFrontM: 0.4, roomTypes: ['salon', 'pokoj', 'inne'] },
  { kind: 'tv-stand', namePl: 'Szafka RTV', nameEn: 'TV stand', widthM: 1.6, depthM: 0.42, heightM: 0.5, color: '#44403C', category: 'living', clearanceFrontM: 0.5, roomTypes: ['salon', 'sypialnia', 'pokoj', 'inne'] },
  { kind: 'shelf', namePl: 'Regał', nameEn: 'Shelf', widthM: 0.8, depthM: 0.35, heightM: 1.8, color: '#92400E', category: 'living', clearanceFrontM: 0.5, roomTypes: ['salon', 'biuro', 'pokoj', 'przedpokoj', 'inne'] },
  { kind: 'bed', namePl: 'Łóżko', nameEn: 'Bed', widthM: 1.6, depthM: 2.0, heightM: 0.55, color: '#E7E5E4', category: 'sleep', clearanceFrontM: 0.6, roomTypes: ['sypialnia', 'pokoj', 'inne'] },
  { kind: 'nightstand', namePl: 'Szafka nocna', nameEn: 'Nightstand', widthM: 0.45, depthM: 0.4, heightM: 0.5, color: '#A8A29E', category: 'sleep', clearanceFrontM: 0.4, roomTypes: ['sypialnia', 'pokoj', 'inne'] },
  { kind: 'wardrobe', namePl: 'Szafa', nameEn: 'Wardrobe', widthM: 1.8, depthM: 0.6, heightM: 2.2, color: '#D6D3D1', category: 'sleep', clearanceFrontM: 0.7, roomTypes: ['sypialnia', 'przedpokoj', 'pokoj', 'inne'] },
  { kind: 'dresser', namePl: 'Komoda', nameEn: 'Dresser', widthM: 1.2, depthM: 0.45, heightM: 0.85, color: '#A8A29E', category: 'sleep', clearanceFrontM: 0.6, roomTypes: ['sypialnia', 'salon', 'pokoj', 'inne'] },
  { kind: 'kitchen-counter', namePl: 'Zabudowa kuchenna', nameEn: 'Kitchen counter', widthM: 2.4, depthM: 0.6, heightM: 0.9, color: '#F5F5F4', category: 'kitchen', clearanceFrontM: 0.9, roomTypes: ['kuchnia', 'inne'] },
  { kind: 'fridge', namePl: 'Lodówka', nameEn: 'Fridge', widthM: 0.6, depthM: 0.65, heightM: 1.85, color: '#E2E8F0', category: 'kitchen', clearanceFrontM: 0.8, roomTypes: ['kuchnia', 'inne'] },
  { kind: 'stove', namePl: 'Kuchenka', nameEn: 'Stove', widthM: 0.6, depthM: 0.6, heightM: 0.9, color: '#1E293B', category: 'kitchen', clearanceFrontM: 0.9, roomTypes: ['kuchnia', 'inne'] },
  { kind: 'sink', namePl: 'Zlew', nameEn: 'Sink', widthM: 0.8, depthM: 0.6, heightM: 0.9, color: '#CBD5E1', category: 'kitchen', clearanceFrontM: 0.8, roomTypes: ['kuchnia', 'inne'] },
  { kind: 'dining-table', namePl: 'Stół', nameEn: 'Dining table', widthM: 1.4, depthM: 0.8, heightM: 0.75, color: '#B45309', category: 'kitchen', clearanceFrontM: 0.7, roomTypes: ['kuchnia', 'salon', 'inne'] },
  { kind: 'chair', namePl: 'Krzesło', nameEn: 'Chair', widthM: 0.45, depthM: 0.5, heightM: 0.9, color: '#78716C', category: 'kitchen', clearanceFrontM: 0.5, roomTypes: ['kuchnia', 'salon', 'biuro', 'pokoj', 'inne'] },
  { kind: 'bathtub', namePl: 'Wanna', nameEn: 'Bathtub', widthM: 1.7, depthM: 0.75, heightM: 0.58, color: '#F8FAFC', category: 'bath', clearanceFrontM: 0.7, roomTypes: ['lazienka', 'inne'] },
  { kind: 'shower', namePl: 'Prysznic', nameEn: 'Shower', widthM: 0.9, depthM: 0.9, heightM: 2.0, color: '#E0F2FE', category: 'bath', clearanceFrontM: 0.6, roomTypes: ['lazienka', 'inne'] },
  { kind: 'toilet', namePl: 'WC', nameEn: 'Toilet', widthM: 0.4, depthM: 0.65, heightM: 0.8, color: '#F8FAFC', category: 'bath', clearanceFrontM: 0.6, roomTypes: ['lazienka', 'inne'] },
  { kind: 'washbasin', namePl: 'Umywalka', nameEn: 'Washbasin', widthM: 0.6, depthM: 0.45, heightM: 0.85, color: '#F1F5F9', category: 'bath', clearanceFrontM: 0.7, roomTypes: ['lazienka', 'inne'] },
  { kind: 'washer', namePl: 'Pralka', nameEn: 'Washer', widthM: 0.6, depthM: 0.6, heightM: 0.85, color: '#E2E8F0', category: 'bath', clearanceFrontM: 0.7, roomTypes: ['lazienka', 'kuchnia', 'inne'] },
  { kind: 'desk', namePl: 'Biurko', nameEn: 'Desk', widthM: 1.4, depthM: 0.7, heightM: 0.75, color: '#D6D3D1', category: 'office', clearanceFrontM: 0.8, roomTypes: ['biuro', 'pokoj', 'sypialnia', 'inne'] },
  { kind: 'office-chair', namePl: 'Krzesło biurowe', nameEn: 'Office chair', widthM: 0.6, depthM: 0.6, heightM: 1.1, color: '#334155', category: 'office', clearanceFrontM: 0.5, roomTypes: ['biuro', 'pokoj', 'inne'] },
  { kind: 'floor-lamp', namePl: 'Lampa podłogowa', nameEn: 'Floor lamp', widthM: 0.4, depthM: 0.4, heightM: 1.6, color: '#FBBF24', category: 'decor', clearanceFrontM: 0.2, roomTypes: ['salon', 'sypialnia', 'biuro', 'pokoj', 'inne'] },
  { kind: 'ceiling-lamp', namePl: 'Lampa sufitowa', nameEn: 'Ceiling lamp', widthM: 0.45, depthM: 0.45, heightM: 0.25, color: '#FDE68A', category: 'decor', clearanceFrontM: 0, roomTypes: ['salon', 'sypialnia', 'kuchnia', 'lazienka', 'przedpokoj', 'biuro', 'pokoj', 'inne'] },
  { kind: 'plant', namePl: 'Roślina', nameEn: 'Plant', widthM: 0.45, depthM: 0.45, heightM: 1.2, color: '#16A34A', category: 'decor', clearanceFrontM: 0.15, roomTypes: ['salon', 'sypialnia', 'biuro', 'pokoj', 'przedpokoj', 'inne'] },
  { kind: 'radiator', namePl: 'Grzejnik', nameEn: 'Radiator', widthM: 1.0, depthM: 0.12, heightM: 0.6, color: '#E2E8F0', category: 'build', clearanceFrontM: 0.3, roomTypes: ['salon', 'sypialnia', 'kuchnia', 'lazienka', 'przedpokoj', 'biuro', 'pokoj', 'inne'] },
  { kind: 'wall-radiator', namePl: 'Grzejnik ścienny', nameEn: 'Wall radiator', widthM: 1.0, depthM: 0.12, heightM: 0.6, color: '#E2E8F0', category: 'wall', clearanceFrontM: 0, roomTypes: ['salon', 'sypialnia', 'kuchnia', 'lazienka', 'przedpokoj', 'biuro', 'pokoj', 'inne'] },
  { kind: 'partition', namePl: 'Ścianka działowa', nameEn: 'Partition', widthM: 1.2, depthM: 0.1, heightM: 2.4, color: '#F8FAFC', category: 'build', clearanceFrontM: 0.2, roomTypes: ['salon', 'sypialnia', 'kuchnia', 'biuro', 'pokoj', 'inne'] },
  { kind: 'rug', namePl: 'Dywan', nameEn: 'Rug', widthM: 2.0, depthM: 1.4, heightM: 0.02, color: '#C4B5A0', category: 'decor', clearanceFrontM: 0, roomTypes: ['salon', 'sypialnia', 'pokoj', 'biuro', 'inne'] },
  { kind: 'wall-tv', namePl: 'TV na ścianie', nameEn: 'Wall TV', widthM: 1.25, depthM: 0.08, heightM: 0.72, color: '#0F172A', category: 'wall', clearanceFrontM: 0, roomTypes: ['salon', 'sypialnia', 'pokoj', 'inne'] },
  { kind: 'mirror', namePl: 'Lustro', nameEn: 'Mirror', widthM: 0.7, depthM: 0.04, heightM: 0.9, color: '#BAE6FD', category: 'wall', clearanceFrontM: 0, roomTypes: ['lazienka', 'sypialnia', 'przedpokoj', 'pokoj', 'inne'] },
  { kind: 'towel-radiator', namePl: 'Grzejnik drabinkowy', nameEn: 'Towel radiator', widthM: 0.5, depthM: 0.12, heightM: 1.2, color: '#E2E8F0', category: 'wall', clearanceFrontM: 0, roomTypes: ['lazienka', 'inne'] },
  { kind: 'wall-cabinet', namePl: 'Szafka wisząca', nameEn: 'Wall cabinet', widthM: 0.8, depthM: 0.35, heightM: 0.7, color: '#F5F5F4', category: 'wall', clearanceFrontM: 0, roomTypes: ['kuchnia', 'lazienka', 'inne'] },
  { kind: 'range-hood', namePl: 'Okap', nameEn: 'Range hood', widthM: 0.6, depthM: 0.5, heightM: 0.45, color: '#94A3B8', category: 'wall', clearanceFrontM: 0, roomTypes: ['kuchnia', 'inne'] },
  { kind: 'outlet', namePl: 'Gniazdko', nameEn: 'Outlet', widthM: 0.12, depthM: 0.08, heightM: 0.12, color: '#F8FAFC', category: 'install', clearanceFrontM: 0, roomTypes: ['salon', 'sypialnia', 'lazienka', 'kuchnia', 'przedpokoj', 'biuro', 'pokoj', 'inne'] },
  { kind: 'light-switch', namePl: 'Włącznik', nameEn: 'Light switch', widthM: 0.1, depthM: 0.06, heightM: 0.1, color: '#FEF3C7', category: 'install', clearanceFrontM: 0, roomTypes: ['salon', 'sypialnia', 'lazienka', 'kuchnia', 'przedpokoj', 'biuro', 'pokoj', 'inne'] },
  { kind: 'ceiling-light-point', namePl: 'Punkt świetlny sufitowy', nameEn: 'Ceiling light point', widthM: 0.18, depthM: 0.18, heightM: 0.08, color: '#FDE68A', category: 'install', clearanceFrontM: 0, roomTypes: ['salon', 'sypialnia', 'lazienka', 'kuchnia', 'przedpokoj', 'biuro', 'pokoj', 'inne'] },
  { kind: 'wall-light-point', namePl: 'Punkt świetlny ścienny', nameEn: 'Wall light point', widthM: 0.16, depthM: 0.1, heightM: 0.16, color: '#FDBA74', category: 'install', clearanceFrontM: 0, roomTypes: ['salon', 'sypialnia', 'lazienka', 'kuchnia', 'przedpokoj', 'biuro', 'pokoj', 'inne'] },
];

const BY_KIND = new Map<FurnitureKind, CatalogItem>(
  FURNITURE_CATALOG.map((item) => [item.kind, item])
);

export function getCatalogItem(kind: FurnitureKind): CatalogItem {
  const item = BY_KIND.get(kind);
  if (!item) {
    throw new Error(`Unknown furniture kind: ${kind}`);
  }
  return item;
}

export function catalogForRoom(roomType: DesignerRoomType): CatalogItem[] {
  const preferred = FURNITURE_CATALOG.filter((item) => item.roomTypes.includes(roomType));
  const rest = FURNITURE_CATALOG.filter((item) => !item.roomTypes.includes(roomType));
  return [...preferred, ...rest];
}

export const ROOM_TYPE_META: Record<
  DesignerRoomType,
  { labelPl: string; icon: string; defaultLengthM: number; defaultWidthM: number; defaultHeightM: number }
> = {
  salon: { labelPl: 'Salon', icon: 'tv', defaultLengthM: 5.2, defaultWidthM: 4.0, defaultHeightM: 2.7 },
  sypialnia: { labelPl: 'Sypialnia', icon: 'moon', defaultLengthM: 4.2, defaultWidthM: 3.6, defaultHeightM: 2.7 },
  lazienka: { labelPl: 'Łazienka', icon: 'droplet', defaultLengthM: 2.6, defaultWidthM: 2.2, defaultHeightM: 2.6 },
  kuchnia: { labelPl: 'Kuchnia', icon: 'coffee', defaultLengthM: 3.6, defaultWidthM: 3.0, defaultHeightM: 2.7 },
  przedpokoj: { labelPl: 'Przedpokój', icon: 'home', defaultLengthM: 3.4, defaultWidthM: 1.6, defaultHeightM: 2.7 },
  biuro: { labelPl: 'Biuro', icon: 'briefcase', defaultLengthM: 3.4, defaultWidthM: 3.0, defaultHeightM: 2.7 },
  pokoj: { labelPl: 'Pokój', icon: 'smile', defaultLengthM: 3.8, defaultWidthM: 3.2, defaultHeightM: 2.7 },
  inne: { labelPl: 'Inne', icon: 'more-horizontal', defaultLengthM: 4.0, defaultWidthM: 3.5, defaultHeightM: 2.7 },
};
