import { CARTONS } from '@/data/designer-cartons';
import { parseProductLink } from './product-link';
import type { Store } from './store-finishes';
import type { DesignerRoomType } from '@/types/room-designer';

export type Carton = {
  sourceUrl: string;
  store: Store;
  sku: string;
  name: string;
  image?: string;
  fetchedAt: string;
  currency: 'PLN';
  value?: number;
  priceM2?: number;
  pack?: number;
  usage: 'floor' | 'wall' | 'external' | 'unspecified';
  wet?: true;
  conflicting?: true;
  format?: readonly [number, number];
};
const byKey = new Map(CARTONS.map((c) => ['store:' + c.store + ':' + c.sku, c]));
export function cartonFor(key?: string) {
  if (!key) return;
  if (key.startsWith('store:')) return byKey.get(key);
  const ref = parseProductLink(key);
  if (ref) return byKey.get('store:' + ref.store + ':' + ref.sku);
}
export function cartonIssue(key: string, room: DesignerRoomType, target?: 'floor' | 'wall') {
  const c = cartonFor(key);
  if (!c) return;
  if (c.usage === 'external') return 'Sklep podaje wyłącznie zastosowanie zewnętrzne.';
  if (c.conflicting)
    return 'Niespójne dane o formacie i zawartości kartonu. Sprawdź je w sklepie przed zakupem.';
  if (room === 'lazienka' && !c.wet) return 'Brak potwierdzenia do pomieszczeń wilgotnych.';
  if (target === 'floor' && c.usage === 'wall') return 'Sklep podaje zastosowanie na ścianie.';
  if (target === 'wall' && c.usage === 'floor') return 'Sklep podaje zastosowanie na podłodze.';
}
export function cartonNotice(c: Carton) {
  const use =
    c.usage === 'wall' ? 'Na ścianę' : c.usage === 'floor' ? 'Na podłogę' : 'Sprawdź przeznaczenie w sklepie';
  return use + ' · format z tabeli sklepu. Przed zastosowaniem sprawdź wymiary i metraż na kartonie.';
}
