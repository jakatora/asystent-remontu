import { describe, expect, it } from 'vitest';
import type { RoomDesign } from '@/types/room-designer';
import { createRoomDesign } from './factory';
import { basketOptions } from './basket-options';
import { compareBaskets } from './basket-comparison';
import { buildOrders } from './room-orders';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { parseDesign, serializeDesign } from './serialize';
import { asShopGood, barcode, linkedCards } from './local-shop';
import { parseProductLink } from './product-link';

const plain = {
  ...createRoomDesign({ roomType: 'pokoj', heightM: 2.6, widthM: 3, lengthM: 3 }),
  items: [],
  openings: [],
  id: 'room',
};
const settings = { pickup: false, postcode: '00-002', shareTools: false };
const now = Date.parse('2027-01-02T10:00:00Z');
const card = (code: string, shop: string) =>
  asShopGood(
    parseProductLink(
      Object.keys(linkedCards).find((url) => url.includes(shop + '.pl/') && barcode(url) === code)!
    )!,
    true
  );
const drill = '5035048546925',
  shears = '5902062010339';
const expensive = { ...card(drill, 'bricomarche'), quantity: 2 };
const other = card(shears, 'castorama');
const cheaper = card(drill, 'castorama');
const design: RoomDesign = { ...plain, goods: [expensive, other] };
const plans = (d: RoomDesign) => compareBaskets(d, settings, now);
const summary = (d: RoomDesign) => buildOrders([d], settings, [], [], now);
describe('The room basket includes products picked from the shop search', () => {
  it('compares two tools in opposite directions and shows the cost of using a single store', () => {
    const r = plans(design);
    expect(r.count).toBe(4);
    expect(r.products.changes.map((c) => c.code)).toEqual([drill, shears]);
    expect(r.products.design.goods?.map((g) => g.quantity)).toEqual([2, 1]);
    expect(r.products.design.goods?.map((g) => g.kind)).toEqual(['tool', 'tool']);
    expect(r.base.cart.total - r.products.cart.total).toBe(19099);
    expect(r.products.count).toBe(2);
    expect(r.shops.count).toBe(1);
    expect(r.shops.cart.total - r.products.cart.total).toBe(1299);
    expect(r.delivered).toBeUndefined();
    expect(r.known).toBe(0);
    expect(r.base.cart.missing).toBeGreaterThan(0);
  });
  it('respects checkout history without losing a valid saving on another tool, then supports undo and reload', () => {
    const checked = summary(design).lines.find((l) => l.url === other.url)!.key;
    const r = compareBaskets(design, settings, now, { items: [], checked: [checked], prices: {} });
    expect(r.products.changes.map((c) => c.code)).toEqual([drill]);
    expect(r.base.cart.total - r.products.cart.total).toBe(17800);
    expect(r.products.cart.completed).toBe(1);
    const initial = createEditorState(design);
    const action = { type: 'chooseBasket' as const, base: design, key: r.products.key };
    const next = reduceEditor(initial, action);
    const selected = currentDesign(next);
    expect(selected.goods).toEqual([{ ...cheaper, quantity: 2 }, other]);
    const saved = parseDesign(serializeDesign(selected))!;
    expect(saved.goods?.map((g) => [g.id, g.price, g.quantity, g.kind])).toEqual(
      selected.goods!.map((g) => [g.id, g.price, g.quantity, g.kind])
    );
    expect(buildOrders([saved], settings, [], [checked], now).total).toBe(r.products.cart.total);
    expect(reduceEditor(next, action)).toBe(next);
    expect(reduceEditor(initial, { ...action, key: action.key + ',invalid' })).toBe(initial);
    expect(currentDesign(reduceEditor(next, { type: 'undo' })).goods).toEqual(design.goods);
  });
  it('does not silently move a pending item to a previously purchased store row', () => {
    const alternate = summary({ ...plain, goods: [{ ...cheaper, quantity: 2 }] }).lines.find(
      (l) => l.url === cheaper.url
    )!;
    const r = compareBaskets({ ...plain, goods: [expensive] }, settings, now, {
      items: [],
      prices: {},
      checked: [alternate.key],
    });
    expect(r.count).toBe(1);
    expect(r.base.cart.remaining).toBe(r.products.cart.remaining);
  });
  it('preserves ownership, own prices, prior observations, units and purchases split by the user', () => {
    for (const patch of [
      { ownedItemIds: [expensive.id] },
      { ownedItemIds: [cheaper.id] },
      { priceOverrides: { [expensive.id]: 687 } },
      { priceOverrides: { [cheaper.id]: 0 } },
      { goods: [expensive, cheaper] },
      { goods: [{ ...expensive, price: 750 }] },
      { goods: [{ ...expensive, unit: 'opak.' }] },
      { goods: [{ ...expensive, store: 'Bricomarché · 20.12.2026' }] },
    ])
      expect(basketOptions({ ...plain, goods: [expensive], ...patch })).toHaveLength(1);
  });
  it('bounds plans for a large basket while preserving the cheapest combination', () => {
    const codes = [
      '5901182000022',
      '5906083904004',
      drill,
      '4053423242041',
      '4004025083013',
      '5906083821905',
      '5902062130099',
      shears,
      '5906083729201',
      '4054278656106',
      '4824032105948',
      '5905033310438',
      '5905033310407',
      '5905033310780',
      '5905033310711',
      '5905033313057',
      '5905033310193',
      '5905033310209',
      '5905033310094',
      '5903571206022',
    ];
    const pairs = codes.map((c) => [card(c, 'bricomarche'), card(c, 'castorama')]);
    const d = { ...plain, goods: pairs.map((p, i) => p[i % 2]) };
    const r = plans(d);
    expect(r.count).toBeLessThanOrEqual(4);
    expect(r.products.design.goods?.map((g) => g.price)).toEqual(
      pairs.map((p) => Math.min(p[0].price!, p[1].price!))
    );
    expect(r.shops.count).toBe(1);
  });
});
