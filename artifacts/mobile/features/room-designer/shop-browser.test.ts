import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  additionalTiles,
  browseHit,
  localDepartment,
  productActions,
  searchLocalGoods,
} from './shop-browser';
import { cartonFor } from './cartons';
import { kindFor } from './surface-input';
import { isWithdrawn } from './local-shop';
import { ceramicCandidate, isTileTitle } from './search';
import { parseProductLink } from './product-link';
import { browseStorePage } from './products';
import { createRoomDesign } from './factory';
import { transferPurchase } from './surface-measure';
import { stores, type Store } from './store-finishes';

describe('Store browsing and using a product in a room', () => {
  it('separates additional titles from all known product identities without inventing prices or coverage', () => {
    const known = new Set(localDepartment().map((r) => r.good.id));
    const extra = additionalTiles();
    // Verified offers move from title-only search to the measured department.
    const measured = localDepartment().filter((r) =>
      r.finish?.floorFinish === 'tiles' || r.finish?.wallFinish === 'tiles'
    );
    const incomplete = localDepartment().filter(r=>!!cartonFor(r.good.id));
    expect(new Set([...extra, ...measured, ...incomplete].map((r) => r.good.id)).size).toBeGreaterThan(5100);
    expect(
      extra.every(
        (r) =>
          !/(?:spłukuj|tapeta|perforowan|naklejk|samoprzylepn|winylow|płytka naprawcza)/i.test(r.good.name)
      )
    ).toBe(true);
    expect(
      extra.every((r) => !known.has(r.good.id) && !r.finish && r.good.price == null && !r.good.packM2)
    ).toBe(true);
    expect(additionalTiles('leroymerlin').every((r) => r.shop === 'leroymerlin')).toBe(true);
    expect(new Set(extra.map((r) => r.good.id)).size).toBe(extra.length);
  });
  it('distinguishes a black ceramic tile from similar phrases and other coverings', () => {
    for (const title of [
      'Płytka spłukująca matowa czarna',
      'Płytka naprawcza do zawiasów',
      'Tapeta ścienna mozaika',
      'Patelnia płytka czarna',
      'Płytka perforowana ocynkowana',
    ]) {
      expect(isTileTitle(title), title).toBe(false);
    }
    expect(kindFor('Glazura Splendid Mint Mat 30x90', 'floor')).toBeUndefined();
    expect(kindFor('Glazura Splendid Mint Mat 30x90', 'wall')).toBe('tile');
    expect(kindFor('Płytka ceramiczna ścienna 30x30', 'floor')).toBeUndefined();
    expect(kindFor('Gres podłogowo-ścienny 30x60', 'floor')).toBe('tile');
    expect(isTileTitle('czarna płytka')).toBe(true);
    expect(ceramicCandidate('Gres szkliwiony 60×60 drewno')).toBe(true);
    expect(ceramicCandidate('Płytki winylowe samoprzylepne do łazienki')).toBe(false);
    expect(ceramicCandidate('Mozaika ceramiczna 30/30')).toBe(true);
  });
  it('carries a refreshed price only for the matching SKU and package, preserving a manual override', () => {
    const design = createRoomDesign({ roomType: 'lazienka' });
    const { good, finish: p } = localDepartment('merkurymarket', 'lazienka', true).find(
      (row) => row.finish && row.good.packM2
    )!;
    const verified = { ...good, price: good.price! + 1 };
    const price = (quote: typeof verified) => transferPurchase(design, p!, quote).priceOverrides?.[p!.id];
    expect(price(verified)).toBe(verified.price);
    expect(price({ ...verified, packM2: verified.packM2! * 2 })).toBeUndefined();
    expect(price({ ...verified, id: 'different' })).toBeUndefined();
    expect(price({ ...verified, unit: 'szt.' })).toBeUndefined();
    expect(transferPurchase({ ...design, goods: [verified] }, p!).priceOverrides?.[p!.id]).toBe(
      verified.price
    );
    expect(
      transferPurchase({ ...design, priceOverrides: { [p!.id]: 25 } }, p!, verified).priceOverrides?.[p!.id]
    ).toBe(25);
  });
  it('keeps distinct stores and collapses the same SKU in local sources', () => {
    const rows = localDepartment();
    expect(rows.length).toBeGreaterThan(2400);
    expect(new Set(rows.map((r) => r.good.id)).size).toBe(rows.length);
    expect(rows.every((r) => !isWithdrawn(r.good.url!))).toBe(true);
    for (const shop of Object.keys(stores) as Store[]) {
      const dept = localDepartment(shop);
      expect(dept.every((d) => d.shop === shop)).toBe(true);
      expect(dept.some((d) => d.group === 'tiles' && d.finish)).toBe(true);
      expect(dept.some((d) => d.model)).toBe(true);
    }
  });
  it('only filters priced cards when requested and does not assign tools to material estimates', () => {
    const rows = localDepartment('bricomarche');
    const priced = localDepartment('bricomarche', undefined, true);
    expect(priced.length).toBeGreaterThan(300);
    expect(priced.length).toBeLessThan(rows.length);
    expect(priced.every((r) => r.good.price != null)).toBe(true);
    const tools = rows.filter((r) => r.group === 'tools');
    expect(tools.length).toBeGreaterThan(30);
    expect(tools.every((r) => r.good.kind === 'tool' && !r.finish && !r.model)).toBe(true);
    expect(searchLocalGoods('pędzel', 'bricomarche', true).length).toBeGreaterThan(0);
  });
  it('respects room restrictions even on a pasted link and uses real SKU metadata for store pages', () => {
    const dry = localDepartment().find((r) => r.finish?.dryOnly)!;
    expect(productActions(dry.good, 'lazienka')).toBeUndefined();
    expect(productActions(dry.good, 'salon')?.finish).toEqual(dry.finish);
    expect(localDepartment(undefined, 'lazienka').some((r) => r.finish?.dryOnly)).toBe(false);
    const tile = parseProductLink('https://www.bricomarche.pl/gres-szkliwiony-calacata-gold-mat-60-x-60-cm')!;
    expect(productActions(browseHit(tile), 'lazienka')?.finish?.floorFinish).toBe('tiles');
    const hits = searchLocalGoods('Beloya', 'castorama');
    const shower = hits.find((h) => h.id === 'store:castorama:3663602317128')!;
    expect(productActions(shower, 'lazienka')?.model?.heightCm).toBe(195);
  });
  it('finds black tiles without typing a shop or exact product name', () => {
    const hits = searchLocalGoods('czarna płytka');
    expect(hits.length).toBeGreaterThan(5);
    expect(hits.some((g) => productActions(g, 'lazienka')?.finish?.floorFinish === 'tiles')).toBe(true);
  });
});

describe('Store cursor paging', () => {
  const entry = localDepartment('castorama')[0];
  const hit = { ...parseProductLink(entry.good.url!)!, cursor: 51 };
  const page = { items: [hit], after: 51, sources: [{ store: 'castorama', products: 85 }] };
  const run = (data: unknown) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => data }));
    return browseStorePage('/products', 'castorama', 50, new AbortController().signal);
  };
  afterEach(() => vi.unstubAllGlobals());
  it('uses the reserved source token and exact cursor', async () => {
    expect((await run(page)).items[0].cursor).toBe(51);
    expect(fetch).toHaveBeenCalledWith('/products?terms=shopcastorama&after=50', expect.anything());
    expect((await run({ ...page, after: null })).after).toBeNull();
  });
  it('rejects a mixed response, invalid store, page loop or index error', async () => {
    for (const invalid of [
      { items: [{ ...hit, store: 'bricomarche' }] },
      { items: [hit, hit] },
      { after: 52 },
      { items: [] },
      { sources: [] },
      { items: [{ ...hit, cursor: 50 }], after: null },
    ]) {
      await expect(run({ ...page, ...invalid })).rejects.toThrow();
    }
  });
});
