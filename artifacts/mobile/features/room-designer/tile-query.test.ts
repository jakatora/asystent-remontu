import { describe, expect, it, vi } from 'vitest';
import { filterFinishCatalog } from './finish-catalog';
import { popularTileSizes, tileRequest, tileSizeOf, withoutTileSize } from './tile-query';
import { packedResults, searchShops, shopQuery } from './products';
import { matchesTerms, productTerms, searchTerms } from './search';

const search = (query: string) => filterFinishCatalog({ roomType: 'lazienka', appliesTo: 'floor', query });

describe('Ceramic tile dimensions in a Polish search', () => {
  it('handles either order, millimetres, metres, slash separator and spoken dimensions', () => {
    const expected = search('czarna płytka 60x120');
    expect(expected.length).toBeGreaterThanOrEqual(54);
    for (const format of [
      '60 na 120 cm',
      '120×60',
      '60/120',
      '120 cm x 60 cm',
      '600x1200mm',
      '0,6 × 1,20 m',
      '1,2 m na 60 cm',
    ]) {
      expect(search('czarne płytki do łazienki ' + format)).toEqual(expected);
      expect(tileRequest('czarna płytka ' + format)?.size).toBe('60x120');
    }
    expect(search('płytki łazienkowe czarne')).toEqual(search('czarna płytka'));
    expect(withoutTileSize('czarna płytka (60 na 120 cm) do łazienki')).toBe('czarna płytka do łazienki');
    expect(tileRequest('płytka łazienkowa', false)?.query).toBe('płytka łazienkowa');
    expect(tileRequest('gres 59,7 na 119,7 cm')?.size).toBe('59.7x119.7');
    expect(tileRequest('gres 597 mm × 119,7 cm')?.size).toBe('59.7x119.7');
  });
  it('separates the catalogue name from actual dimensions used for the cutting plan', () => {
    const all = search('czarna płytka');
    expect(popularTileSizes(all)).toContain('60x120');
    const hits = search('czarna płytka 120 × 60');
    const exact = hits.filter((p) => tileSizeOf(p) === '60x120');
    expect(exact.length).toBeGreaterThanOrEqual(51);
    expect(exact.length).toBeLessThan(hits.length);
    const atlet = hits.find((p) => p.namePl.includes('Atlet GoodHome'))!;
    expect(tileSizeOf(atlet)).toBe('59.7x119.7');
    expect(exact).not.toContain(atlet);
    expect(search('czarna płytka 119,7x59,7')).toContain(atlet);
    expect(all.some((p) => p.dryOnly)).toBe(false);
  });
  it('never rotates furniture, door and tool dimensions or converts SKUs', () => {
    for (const q of [
      'okno 120x60',
      'lustro 60x120',
      'wiertło do płytek 10/20',
      'klej do płytek 600x1200 mm',
      '12345678',
      'https://www.bricomarche.pl/plytka-60-120',
      'płytki 30 x 60 x 2 cm',
    ]) {
      expect(tileRequest(q)).toBeUndefined();
    }
    expect(matchesTerms(productTerms('lustro 120x60'), searchTerms('lustro 60x120'))).toBe(false);
    expect(matchesTerms(productTerms('gres 120x60'), searchTerms('gres 60x120'))).toBe(true);
    expect(shopQuery('Castorama gres 600 x 1200 mm')).toEqual({
      tokens: ['gres', '60x120'],
      store: 'castorama',
    });
    expect(packedResults('czarna płytka 600x1200 mm').items).toEqual(
      packedResults('czarna płytka 120/60').items
    );
    expect(packedResults('czarna płytka 120/60').items.length).toBeGreaterThan(0);
  });
  it('merges both orientations across pages and never requests a second page for a square without a cursor', async () => {
    const seen = new Set<string>();
    const fetch = vi.fn(async (raw: string) => {
      const params = new URL(raw).searchParams;
      const terms = params.get('terms')!;
      seen.add(terms);
      const alternate = terms.includes('120x60');
      const after = Number(params.get('after'));
      const available = Array.from({ length: 45 }, (_, i) => i + 1).filter(
        (id) => id > after && (alternate ? id % 2 === 1 : id % 2 === 0 || id % 5 === 0)
      );
      const items = available.slice(0, 20).map((cursor) => ({
        cursor,
        sku: String(cursor),
        name: 'Gres',
        store: 'bricomarche',
        url: 'https://www.bricomarche.pl/gres-' + cursor,
      }));
      return {
        ok: true,
        json: async () => ({ items, sources: [], after: available.length > 20 ? items[19].cursor : null }),
      };
    });
    vi.stubGlobal('fetch', fetch);
    try {
      const get = (after = 0) =>
        searchShops(
          'https://example.test/',
          'czarna płytka 1200x600 mm',
          new AbortController().signal,
          undefined,
          after
        );
      const a = await get(),
        b = await get(a.after!),
        c = await get(b.after!);
      expect([...a.items, ...b.items, ...c.items].map((i) => i.cursor)).toEqual(
        Array.from({ length: 45 }, (_, i) => i + 1)
      );
      expect(c.after).toBeNull();
      expect(seen).toEqual(
        new Set(['czarn plytka 60x120 finishcandidate', 'czarn plytka 120x60 finishcandidate'])
      );
      fetch.mockClear();
      await searchShops('https://example.test/', 'czarna płytka 60x60', new AbortController().signal);
      expect(fetch).toHaveBeenCalledTimes(1);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
