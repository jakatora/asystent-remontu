import { muralPlanLines } from './mural-layout';
import { describe, it, expect, vi } from 'vitest';
import type { RoomDesign, WallMural, RoomOpening } from '@/types/room-designer';
import { MURALS, PAPER_ROLLS } from '@/data/designer-murals';
import { muralCards } from './mural-catalog';
import { createRoomDesign } from './factory';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { asShopGood, measuredGood } from './local-shop';
import { parseDesign, serializeDesign } from './serialize';
import { estimateRoomCost } from './room-cost';
import { finishAreas } from './surface-measure';
import { buildOrders, pickupNotice, shoppingText } from './room-orders';
import { buildRoomCostHtml, buildRoomCostSummary } from './cost-export';
import { sellerFor } from './cartons';
import { paperSize, isMuralName } from './paper-size';
import { kindFor } from './surface-input';
import { buildThreeRoom, disposeObject } from './three-builder';
import { muralLayout, readMurals, validMural, muralChange, rectArea } from './mural-layout';
import { mainSegment, shapedWallLength } from './room-shape';
import { localDepartment } from './shop-browser';
import { WALL_IDS } from './walls';

const card = MURALS.find((m) => m.sku === '87899680')!;
const good = asShopGood({ ...card, url: card.sourceUrl });
const room: RoomDesign = {
  ...createRoomDesign({ roomType: 'salon', lengthM: 5, widthM: 4 }),
  heightM: 3,
  openings: [],
  items: [],
};
const m: WallMural = {
  good,
  widthCm: 400,
  heightCm: 250,
  color: '#669988',
  horizontal: 'center',
  vertical: 'start',
  usePhoto: true,
  subtractPaint: false,
};
const win: RoomOpening = {
  id: 'w',
  kind: 'window',
  widthM: 1.5,
  heightM: 1,
  offsetM: 0,
  sillM: 1,
  wall: 'north',
};
const place = { type: 'mural', wall: 'north', mural: m } as const;
const order = { postcode: '', pickup: true, shareTools: true };

describe('Fixed-size mural and wallpaper roll', () => {
  it('decodes cm, labels, decimal metres, millimetres and reversed rolls', () => {
    for (const text of [
      'Fototapeta 130 na 182 cm',
      'S130 cm x W182 cm',
      'wys. 182 × szer. 130 cm',
      '1300x1820mm',
      '1,3 m x 1,82 m',
    ])
      expect(paperSize(text, 'mural'), text).toEqual({ widthCm: 130, heightCm: 182, assumed: false });
    expect(paperSize('Fototapeta, Kwiaty 150x105', 'mural')?.assumed).toBe(true);
    for (const text of ['53 cm x 10.05 m', '10,05 x 0,53m', '53 × 1005 cm'])
      expect(paperSize(text, 'roll'), text).toEqual({ widthCm: 53, heightCm: 1005, assumed: false });
    for (const text of [
      '200 x 150 x 3 cm',
      '120 cm x 180 cm x 2 mm',
      '100x70 / 200x160 cm',
      '100x80 inches',
      '100 x 80 ft',
      '100x70 szt.',
      '100x150 W',
    ])
      expect(paperSize(text, 'mural'), text).toBeUndefined();
  });
  it('never sends murals, samples or accessories through wallpaper roll measurement', () => {
    expect(kindFor('Tapeta żółta 53 cm x 10 m', 'wall')).toBe('wallpaper');
    expect(isMuralName('Klej do fototapety')).toBe(false);
    expect(isMuralName('Naklejki na drzwi, fototapeta 80 x 120 cm')).toBe(false);
    for (const name of [
      'Fototapeta Tapeta Kwiaty',
      'Fototapeta płytka czarna',
      'Tapeta mural 280 x 159 cm',
      'FOTOTAPETA 300x250cm',
    ])
      expect(kindFor(name, 'wall')).toBeUndefined();
  });
  it('validates every reviewed roll and mural with a single seller and measurement path', () => {
    const entries = localDepartment('leroymerlin');
    expect(muralCards.size).toBe(MURALS.length);
    for (const c of [...MURALS, ...PAPER_ROLLS]) {
      const id = 'store:' + c.store + ':' + c.sku;
      const row = entries.find((x) => x.good.id === id)!;
      expect(row?.section, c.sku).toBe(c.kind === 'mural' ? 'Fototapety' : 'Tapety');
      expect(row.good.price).toBe(c.value);
      expect(sellerFor(row.good.url)).toBe(c.seller);
      if (c.kind === 'mural')
        expect(
          validMural({ ...m, good: row.good, widthCm: c.widthCm, heightCm: c.heightCm, panels: c.panels }),
          c.sku
        ).toBe(true);
      else expect(row.finish?.roll?.repeatCm).toBe(0);
    }
    expect(card.panels).toBeUndefined();
    expect(card.checkPanels).toBe(true);
  });
  it('marks a partial run in plan view from the same side as the room elevation', () => {
    const [south, west] = muralPlanLines({
      ...room,
      murals: {
        south: { ...m, horizontal: 'start', widthCm: 300 },
        west: { ...m, horizontal: 'end', widthCm: 100 },
      },
    });
    expect([south.x1, south.x2]).toEqual([5, 2]);
    expect([west.y1, west.y2]).toEqual([1, 0]);
    expect(south.y1).toBeLessThan(4);
    expect(west.x1).toBeGreaterThan(0);
    expect(buildRoomCostHtml({ ...room, murals: { south: m } })).toContain('Zasięg fototapety i otwory');
  });
  it('keeps distinct transfer and pickup rules for an online offer without a seller or price', () => {
    const different = {
      ...good,
      price: undefined,
      image: 'https://media.adeo.com/mkp/443f8dfea5a619b093d60e1e62cce1c3/media.jpeg',
      name: 'Fototapeta, Kwiaty Ginko Botanika Art Deco 150x105',
      id: 'store:leroymerlin:96756214',
      url: 'https://www.leroymerlin.pl/produkty/fototapeta-kwiaty-ginko-botanika-art-deco-150x105-96756214.html',
    };
    const d = {
      ...room,
      murals: { west: { ...m, good: different, usePhoto: false, widthCm: 150, heightCm: 105 } },
    };
    const basket = buildOrders([d], order);
    expect(basket.orders.find((x) => x.verifySeller)?.delivery).toEqual({ reason: 'seller' });
    expect(pickupNotice(basket)).toContain('Sprawdź odbiór');
    expect(pickupNotice(basket)).not.toContain('wymagają osobnej wysyłki');
    expect(estimateRoomCost(d).lines.find((v) => v.id === different.id)?.missing).toBe(true);
    expect(basket.final).toBeUndefined();
  });
  it('keeps photos off for non-gallery cards and decodes the native texture with bottom row first', async () => {
    expect(card.pattern).toBe(true);
    expect(MURALS.filter((p) => p.pattern).every((p) => p.image.startsWith('https://media.adeo.com/'))).toBe(
      true
    );
    const { encode } = await import('jpeg-js');
    const { readPixels } = await import('./mural-pixels');
    const rgba = new Uint8Array(16 * 16 * 4);
    for (let i = 0; i < 256; i++) {
      rgba[4 * i + (i < 128 ? 0 : 2)] = 255;
      rgba[4 * i + 3] = 255;
    }
    const jpeg = encode({ width: 16, height: 16, data: rgba }, 95);
    try {
      vi.stubGlobal('fetch', async () => new Response(new Uint8Array(jpeg.data)));
      const pixels = await readPixels(card.image);
      expect(pixels.data[2]).toBeGreaterThan(240);
      expect(pixels.data[4 * 16 * 15]).toBeGreaterThan(240);
      vi.stubGlobal('fetch', async () => new Response('not an image'));
      await expect(readPixels(card.image)).rejects.toThrow('Unsupported photo');
      vi.stubGlobal(
        'fetch',
        async () => new Response('too large', { headers: { 'content-length': '5000000' } })
      );
      await expect(readPixels(card.image)).rejects.toThrow('Photo unavailable');
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('clips once around overlapping openings, even when the picture is cropped', () => {
    const d = { ...room, openings: [win, { ...win, offsetM: 1, id: 'extra' }] };
    const a = muralLayout(d, 'north', { ...m, widthCm: 600, heightCm: 400 });
    expect(a.covered).toBeCloseTo(12.5);
    expect(a.cut).toBeCloseTo(9);
    expect(a.holes).toBeCloseTo(2.5);
    expect(a.gap).toBe(0);
    expect(a.pieces.reduce((t, p) => t + rectArea(p), 0)).toBeCloseTo(a.covered);
    expect(muralLayout(d, 'north', m).covered).toBeCloseTo(8);
  });
  it('mirrors the elevation on south and west and leaves accurate uncovered wall areas', () => {
    for (const wall of WALL_IDS) {
      const l = muralLayout({ ...room, openings: [{ ...win, wall }] }, wall, {
        ...m,
        horizontal: 'start',
        widthCm: 200,
      });
      const reverse = wall === 'west' || wall === 'south';
      expect(l.holes).toBe(reverse ? 0 : 1.5);
      expect(l.gap + l.covered).toBeCloseTo(l.width * 3 - 1.5);
      expect(l.openings[0].left).toBe(reverse ? l.width - 1.5 : 0);
    }
  });
  it('uses the longest segment once on a recessed wall and keeps the original photo UVs', () => {
    const d: RoomDesign = {
      ...room,
      shape: 'niche',
      niche: { wall: 'north', offsetM: 1, depthM: 0.4, widthM: 1 },
      murals: { north: m },
    };
    const l = muralLayout(d, 'north', m);
    expect(l.width).toBe(shapedWallLength(d, 'north'));
    const scene = buildThreeRoom(d);
    const g = scene.getObjectByName('mural-north')!;
    const seg = mainSegment(d, 'north');
    expect(g.position.x).toBe((seg.x1 + seg.x2) / 2);
    expect(g.children).toHaveLength(1);
    const mesh = g.children[0] as import('three').Mesh;
    const uv = mesh.geometry.getAttribute('uv');
    expect(uv.getX(0)).toBeCloseTo((1 - l.width / 4) / 2);
    expect(uv.getX(1)).toBeCloseTo(1 - uv.getX(0));
    disposeObject(scene);
  });
  it('rejects broken references, unknown walls, invalid photo sources and a completely hidden picture', () => {
    expect(
      readMurals({
        other: m,
        north: { ...m, good: { ...good, id: 'no' } },
        south: { ...m, widthCm: Infinity },
        east: { ...m, good: { ...good, image: 'https://example.com/not-a-card.jpg' } },
      })
    ).toBeUndefined();
    expect(
      muralChange({ ...room, openings: [{ ...win, widthM: 5, heightM: 3, sillM: 0 }] }, 'north', m)
    ).toBeUndefined();
    expect(muralChange({ ...room, goods: [{ ...good, quantity: 1.5 }] }, 'north', m)).toBeUndefined();
    expect(muralChange(room, 'east', m, NaN)).toBeUndefined();
  });
  it('takes exactly one kit from purchases, moves it without buying another and supports undo', () => {
    const start = createEditorState({ ...room, goods: [{ ...good, quantity: 2 }] });
    const state = reduceEditor(start, { ...place, price: 1050.5 });
    const saved = parseDesign(serializeDesign(currentDesign(state)))!;
    expect(saved.murals?.north).toEqual(m);
    expect(saved.goods?.[0].quantity).toBe(1);
    expect(measuredGood(good, saved)).toBe(true);
    const changed = reduceEditor(state, { ...place, wall: 'east', from: 'north' });
    const d = currentDesign(changed);
    expect(d.murals?.north).toBeUndefined();
    expect(d.murals?.east).toEqual(m);
    expect(d.goods?.[0].quantity).toBe(1);
    expect(estimateRoomCost(d).lines.find((v) => v.id === good.id)).toMatchObject({
      totalPLN: 2101,
      quantity: 2,
      category: 'sciany',
      unit: 'kpl.',
    });
    expect(currentDesign(reduceEditor(changed, { type: 'undo' })).murals?.north).toEqual(m);
    const removed = currentDesign(reduceEditor(changed, { type: 'mural', wall: 'east' }));
    expect(measuredGood(good, removed)).toBe(false);
    expect(estimateRoomCost(removed).lines.find((v) => v.id === good.id)?.quantity).toBe(1);
  });
  it('only deducts the net area from paint when requested', () => {
    const d: RoomDesign = { ...room, wallFinish: 'paint', wallMaterialId: undefined, openings: [win] };
    const painted = (v: RoomDesign) =>
      finishAreas(v)
        .filter((t) => t.finish === 'paint')
        .reduce((s, g) => s + g.wall, 0);
    expect(painted(d)).toBeGreaterThan(0);
    expect(painted({ ...d, murals: { north: m } })).toBeCloseTo(painted(d));
    expect(painted({ ...d, murals: { north: { ...m, subtractPaint: true } } })).toBeCloseTo(painted(d) - 9);
  });
  it('exports placement instructions and never promises free pickup from a partner seller', () => {
    const d = { ...room, murals: { north: m, south: m } };
    const basket = buildOrders([d, { ...d, id: 'another' }], order);
    expect(basket.lines.find((t) => t.url === good.url)).toMatchObject({
      quantity: 4,
      amount: Math.round(good.price! * 400),
    });
    expect(basket.orders.find((t) => t.seller === card.seller)?.delivery).toEqual({ reason: 'marketplace' });
    expect(basket.final).toBeUndefined();
    expect(pickupNotice(basket)).toContain('Oferty tylko online wymagają osobnej wysyłki');
    expect(shoppingText(basket, order)).toContain(pickupNotice(basket));
    expect(buildRoomCostHtml(d)).toContain('od podłogi');
    expect(buildRoomCostHtml(d)).toContain('Leroy Merlin · Tapetyexpo · tylko online');
    expect(buildRoomCostSummary(d)).toContain('Południe');
  });
});
