import { HANDLES } from '@/data/designer-handles';
export type HandleCard = {
  store: 'merkurymarket' | 'leroymerlin' | 'castorama' | 'bricomarche';
  sku: string;
  name: string;
  image: string;
  sourceUrl: string;
  article?: string;
  currency: 'PLN';
  value: number;
  fetchedAt: string;
  pieces: number;
  unit: 'szt.' | 'opak.';
  spacing?: readonly number[];
  frontMm?: readonly [number, number];
  singlePLN?: number;
  regional?: boolean;
};
export const handleId = (c: HandleCard) => 'store:' + c.store + ':' + c.sku;
const mapped = new Map(HANDLES.map((c) => [handleId(c), c]));
export const handleById = (id: string) => mapped.get(id);
const urls = new Map(HANDLES.map((c) => [c.sourceUrl, c]));
export const handleByUrl = (url?: string) => (url ? urls.get(url) : undefined);
export function handleTerms(c?: HandleCard) {
  if (!c) return '';
  return [
    /gałka/i.test(c.name) ? 'gałki meblowe' : 'uchwyty meblowe',
    c.article,
    c.spacing?.map((n) => n + ' mm').join(' '),
  ].join(' ');
}
