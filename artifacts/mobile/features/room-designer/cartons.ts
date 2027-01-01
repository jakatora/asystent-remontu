import { CAST_CHECK, CAST_IN_STORE, CAST_PARTIAL } from '@/data/designer-cast-tiles';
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
  unit?: 'szt.' | 'opak.';
  soldByPiece?: true;
  usage: 'both' | 'floor' | 'wall' | 'external' | 'unspecified';
  wet?: true;
  conflicting?: true;
  format?: readonly [number, number];
};
export const ALL_CARTONS = [...CARTONS, ...CAST_PARTIAL];
const stationary = new Set(CAST_IN_STORE.map((url) => parseProductLink(url)!.sku));
export function inStoreOnly(url?: string) {
  const ref = url && parseProductLink(url);
  return !!ref && ref.store === 'castorama' && stationary.has(ref.sku);
}
const byKey = new Map(ALL_CARTONS.map((c) => ['store:' + c.store + ':' + c.sku, c]));
const uncertain = new Set(CAST_CHECK.map((url) => parseProductLink(url)!.sku));
export function storeCondition(url?: string) {
  if (inStoreOnly(url)) return 'Tylko w sklepie stacjonarnym';
  const ref = url && parseProductLink(url);
  return ref && ref.store === 'castorama' && uncertain.has(ref.sku) ? 'Potwierdź dostępność w sklepie' : '';
}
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
    return 'Niespójne dane o wymiarach, metrażu lub cenie. Sprawdź je w sklepie przed zakupem.';
  if (room === 'lazienka' && !c.wet) return 'Brak potwierdzenia do pomieszczeń wilgotnych.';
  if (target === 'floor' && c.usage === 'wall') return 'Sklep podaje zastosowanie na ścianie.';
  if (target === 'wall' && c.usage === 'floor') return 'Sklep podaje zastosowanie na podłodze.';
}
export function cartonNotice(c: Carton) {
  const use =
    c.usage === 'both'
      ? 'Na ścianę i podłogę'
      : c.usage === 'wall'
        ? 'Na ścianę'
        : c.usage === 'floor'
          ? 'Na podłogę'
          : 'Sprawdź przeznaczenie w sklepie';
  return (
    use +
    (c.format ? ' · wymiary z tabeli sklepu.' : '.') +
    (c.soldByPiece ? ' Sprawdź powierzchnię jednej sztuki.' : ' Sprawdź wymiary i metraż na kartonie.')
  );
}
