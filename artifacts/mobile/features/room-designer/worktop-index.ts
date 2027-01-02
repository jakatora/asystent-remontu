import { WORKTOPS } from '@/data/designer-worktops';
import type { Store } from './store-finishes';

export type Worktop = {
  sourceUrl: string;
  store: Store;
  sku: string;
  article?: string;
  name: string;
  image: string;
  value: number;
  currency: 'PLN';
  fetchedAt: string;
  unit: 'szt.';
  length: number;
  depth: number;
  thickness: number;
  regional?: boolean;
  onRequest?: boolean;
  leadDays?: number;
  bulkyPLN?: number;
};

export const topId = (c: Worktop) => 'store:' + c.store + ':' + c.sku;
const byKey = new Map(WORKTOPS.map((c) => [topId(c), c]));
const byUrl = new Map(WORKTOPS.map((c) => [c.sourceUrl, c]));
export const worktopById = (id: string) => byKey.get(id);
export const worktopByUrl = (url?: string) => (url ? byUrl.get(url) : undefined);
export const cmLength = (n: number) => String(n / 10).replace('.', ',');
export const topSize = (c: Pick<Worktop, 'length' | 'depth'>) =>
  cmLength(c.length) + ' × ' + cmLength(c.depth) + ' cm';
export const worktopTerms = (c?: Worktop) =>
  c
    ? [
        'blaty kuchenne blat kuchenny roboczy',
        c.article,
        c.length,
        c.depth,
        c.thickness + ' mm',
        topSize(c),
        /drewniany/i.test(c.name) ? 'drewniany drewno' : 'laminowany laminat',
      ].join(' ')
    : '';
