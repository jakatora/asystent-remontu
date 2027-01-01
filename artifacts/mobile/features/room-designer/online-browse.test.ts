import { afterEach, describe, expect, it, vi } from 'vitest';
import { allTopics, onlineGroups } from './online-kinds';
import {
  catalogStores,
  combinePages,
  discoverProducts,
  groupsFor,
  initialCursors,
  topicCount,
  topicPage,
  topicTokens,
  topicsFor,
} from './online-browse';
import { browseHit, toolFromTitle } from './shop-browser';
import type { Page } from './products';
import type { Store } from './store-finishes';
import { localDepartment } from './shop-browser';
import { parseProductLink } from './product-link';
const manifest = require('../../data/designer-topics.json');
const black = allTopics.find((t) => t.words === 'finishcandidate czarn')!;
const sample = (store: Store, amount: number, more: boolean, from = 0): Page => {
  const entries = localDepartment(store).slice(from, from + amount);
  return {
    items: entries.map((x, i) => ({ ...parseProductLink(x.good.url!)!, cursor: from + i + 1 })),
    after: more ? amount + from : null,
    sources: [{ store, products: manifest[store].products, created: manifest[store].created }],
  };
};
describe('Kinds and store selection', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('exposes every topic with a shop-independent count and a room-specific order', () => {
    expect(new Set(allTopics.map((t) => t.words)).size).toBe(allTopics.length);
    expect(allTopics.length).toBeGreaterThan(130);
    for (const t of allTopics) {
      expect(topicCount(t)).toBeGreaterThan(0);
      for (const s of catalogStores) expect(Number.isSafeInteger(manifest[s].counts[t.words])).toBe(true);
      expect(topicTokens(t, '').join(' ')).toBe(t.words);
    }
    expect(topicsFor('lighting', 'Plafony').map((x) => x.words)).toContain('plafon');
    expect(topicsFor('tools', 'pędzle').map((x) => x.words)).toContain('pedzel');
    expect(groupsFor('kuchnia')[0]).toBe('kitchen');
    expect(groupsFor('lazienka')[0]).toBe('tiles');
    expect(groupsFor('pokoj')).toHaveLength(onlineGroups.length);
    expect(topicTokens(black, '5903855109148')).toEqual(['5903855109148']);
    expect(topicTokens(black, '0718472888872 Castorama')).toEqual(['0718472888872']);
    expect(topicTokens(black, '237490')).toEqual(['237490']);
    expect(topicTokens(black, 'czarny 237490')).toContain('finishcandidate');
    expect(topicTokens(black, 'Czarny 60 × 60 Leroy Merlin')).toEqual(['finishcandidate', 'czarn', '60x60']);
  });
  it('does not starve small shops or discard hits between pages, including the tail', () => {
    let cursor = initialCursors();
    const lengths = [3, 62, 7, 28];
    const seen = new Set<string>();
    for (let page = 0; page < 12 && Object.keys(cursor).length; page++) {
      const parts = catalogStores.flatMap((s, i) => {
        const start = cursor[s];
        if (start == null) return [];
        return [
          topicPage(sample(s, Math.min(lengths[i] - start, 20), lengths[i] - start > 20, start), s, start),
        ];
      });
      const data = combinePages(cursor, parts);
      if (page === 0) expect(data.items.slice(0, 4).map((h) => h.store)).toEqual(catalogStores);
      for (const h of data.items) seen.add(h.url);
      expect(data.failed).toEqual([]);
      cursor = data.next;
    }
    expect(Object.keys(cursor)).toEqual([]);
    expect(seen.size).toBe(100);
  });
  it('keeps a failed shop cursor available and serves other shops', async () => {
    const page = sample('castorama', 2, false);
    const request = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => page })
      .mockRejectedValueOnce(Error('offline'));
    vi.stubGlobal('fetch', request);
    const v = await discoverProducts(
      'endpoint',
      black,
      '',
      { castorama: 0, leroymerlin: 23 },
      new AbortController().signal
    );
    expect(v.next).toEqual({ leroymerlin: 23 });
    expect(v.failed).toEqual(['leroymerlin']);
    expect(v.items).toHaveLength(2);
    expect(request.mock.calls[0][0]).toBe('endpoint?terms=finishcandidate%20czarn&store=castorama&after=0');
    expect(request.mock.calls[1][0]).toContain('&after=23');
  });
  it('checks product identifiers, store, cursor progression and manifest revision', () => {
    const p = sample('bricomarche', 3, true);
    expect(topicPage(p, 'bricomarche', 0).current).toBe(true);
    expect(
      topicPage({ ...p, sources: [{ store: 'bricomarche', products: 5000 }] }, 'bricomarche', 0).current
    ).toBe(false);
    for (const changed of [
      { after: 1 },
      { items: [p.items[0], p.items[0]] },
      { items: [{ ...p.items[0], sku: 'wrong' }], after: null },
      { sources: [] },
      { items: [{ ...p.items[0], store: 'castorama' as const }] },
    ]) {
      expect(() => topicPage({ ...p, ...changed }, 'bricomarche', 0)).toThrow();
    }
  });
  it('keeps materials separate from reusable tools even when their titles contain the same word', () => {
    for (const name of [
      'Wałek sosnowy bezsęczny',
      'Wkład do wałka',
      'Farba do ścian',
      'Tarcza do piły',
      'Uchwyt do młotka',
      'Dywan Młotek',
      'Klej do płytek',
    ])
      expect(toolFromTitle(name)).toBe(false);
    for (const name of [
      'Pędzel do farb',
      'Wiertarka udarowa Bosch',
      'Poziomica 60 cm',
      'Wałek malarski',
      'Przecinarka do płytek',
    ])
      expect(toolFromTitle(name)).toBe(true);
    const ref = parseProductLink('https://www.leroymerlin.pl/produkty/podklad-podlogowy-99122111.html')!;
    expect(browseHit(ref).kind).toBe('material');
    expect(browseHit({ ...ref, name: 'Wiertarka udarowa' }).kind).toBe('tool');
  });
});
