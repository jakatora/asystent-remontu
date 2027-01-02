import { describe, it, expect } from 'vitest';
import { HANDLES } from '@/data/designer-handles';
import { createRoomDesign } from './factory';
import { kitchenRows, installRow } from './kitchen-rows';
import { modulesFor } from './kitchen-modules';
import { handleChoices, handleNeeds, handleQuote } from './handle-products';
import { handleByUrl, handleById, handleId } from './handle-index';
import { localDepartment, searchLocalGoods } from './shop-browser';
import { buildOrders, shoppingText } from './room-orders';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { parseDesign, serializeDesign } from './serialize';
import { cartonContents } from './cartons';
import { groupDelivery } from './designer-delivery';
const now = Date.parse('2027-01-02T04:00:00Z');
const settings = { postcode: '00-002', shareTools: false, pickup: false };
const room = createRoomDesign({ roomType: 'kuchnia', withStarterLayout: true });
const chest = modulesFor('lower', '98352710')[0];
const placed = {
  ...room,
  ...installRow(room, {
    ...kitchenRows(room)[0],
    parts: Array.from({ length: 3 }, () => ({ url: chest.sourceUrl })),
  })!,
};
const pack = handleById('store:leroymerlin:84335822')!;
const black = handleById('store:merkurymarket:193905')!;
describe('Furniture handles and knobs', () => {
  it('exposes all verified cards in the shopping catalog with correct unit, price, URL and photo', () => {
    const all = localDepartment().filter((c) => c.section === 'Uchwyty i gałki');
    expect(HANDLES.filter((c) => c.store === 'merkurymarket' || c.store === 'leroymerlin')).toHaveLength(160);
    expect(all).toHaveLength(HANDLES.length);
    for (const c of HANDLES) {
      expect(handleByUrl(c.sourceUrl)).toBe(c);
      expect(all.find((o) => o.good.id === handleId(c))?.good).toMatchObject({
        name: c.name,
        url: c.sourceUrl,
        price: c.value,
        unit: c.unit,
        image: c.image,
      });
      expect(handleChoices(room, c.sku, 1).some((l) => l.c === c)).toBe(true);
    }
    expect(searchLocalGoods('2721292').some((c) => c.id === handleId(black))).toBe(true);
    expect(handleChoices(room, 'galka', 2).length).toBeGreaterThan(0);
  });
  it('sorts by full package cost and filters actual hole spacing, store and article', () => {
    expect(handleChoices(room, '', 9)).toHaveLength(HANDLES.length);
    const list = handleChoices(room, 'czarny uchwyt', 9, 160);
    expect(list.length).toBeGreaterThan(2);
    expect(list.every((l, i) => l.c.spacing?.includes(160) && (!i || list[i - 1].total <= l.total))).toBe(
      true
    );
    expect(handleChoices(room, '2721292', 1, 160, 'merkurymarket')[0].c).toBe(black);
    expect(handleChoices(room, '2721292', 1, 128)).toHaveLength(0);
    expect(handleChoices(room, '2721292', 1, 160, 'leroymerlin')).toHaveLength(0);
    expect(handleQuote(room, pack, 9)).toMatchObject({ add: 3, spare: 3, total: 10797 });
    expect(cartonContents(pack.sourceUrl, 3)).toBe('3 opak. × 4 szt. = 12 szt.');
    expect(cartonContents(black.sourceUrl, 1)).toBeUndefined();
  });
  it('counts outstanding fronts, persists whole packs with the row, exports the bill once and undoes', () => {
    expect(handleNeeds(placed)).toEqual({ fronts: 9, listed: 0, missing: 9 });
    const id = placed.items.find((i) => i.model?.url === chest.sourceUrl)!.id;
    expect(handleNeeds({ ...placed, ownedItemIds: [id] }).missing).toBe(6);
    const { good } = handleQuote(placed, pack, 9)!;
    const state = reduceEditor(createEditorState(placed), { type: 'setGood', good });
    const saved = parseDesign(serializeDesign(currentDesign(state)))!;
    expect(handleNeeds(saved)).toEqual({ fronts: 9, listed: 12, missing: 0 });
    const orders = buildOrders([saved], settings, [], [], now);
    expect(orders.orders.find((o) => o.store === 'leroymerlin')?.subtotal).toBe(406494);
    expect(shoppingText(orders, settings)).toContain('3 opak. × 4 szt. = 12 szt.');
    expect(handleNeeds(currentDesign(reduceEditor(state, { type: 'undo' }))).missing).toBe(9);
  });
  it('adds only the extra packs at project price and never overwrites an owned item', () => {
    const { good } = handleQuote(room, pack, 3)!;
    const design = { ...room, goods: [good], priceOverrides: { [good.id]: 10.12 } };
    expect(handleQuote(design, pack, 5)).toMatchObject({
      add: 2,
      previous: 1,
      total: 2024,
      good: { quantity: 3 },
    });
    expect(handleQuote({ ...design, ownedItemIds: [good.id] }, pack, 1)).toBeUndefined();
    for (const n of [0, 1.5, NaN, -1, 10000]) expect(handleQuote(room, pack, n)).toBeUndefined();
    expect(handleQuote(room, { ...pack, pieces: 100 }, 1)).toBeUndefined();
  });
  it('uses single and verified multi-item shipping, leaves other quantities open and refuses expired offers', () => {
    const { good } = handleQuote(room, black, 1)!;
    const basket = buildOrders([{ ...room, goods: [good] }], settings, [], [], now);
    expect(basket.orders.find((o) => o.store === 'merkurymarket')?.delivery).toMatchObject({
      reason: 'courier',
      grosze: 1499,
    });
    const one = { sku: black.sku, amount: 1349, quantity: 1, unit: 'szt.' };
    const two = { ...one, quantity: 2, amount: 2698 };
    const cost = (p: typeof one, time = now, postcode = settings.postcode) =>
      groupDelivery('merkurymarket', p.amount, false, { postcode }, [p], time).grosze;
    expect(cost(two)).toBe(1499);
    expect(cost(two, now, '30-001')).toBe(1499);
    const unknown = { ...one, quantity: 47, amount: 1349 * 47 };
    expect(cost(unknown)).toBeUndefined();
    expect(cost(unknown, now, '30-001')).toBe(4500);
    expect(cost({ ...one, amount: 1348 })).toBeUndefined();
    expect(cost({ ...one, unit: 'opak.' })).toBeUndefined();
    expect(cost(one, now, '00-')).toBeUndefined();
    for (const time of [NaN, now - 86400000, now + 31 * 86400000]) expect(cost(one, time)).toBeUndefined();
  });
});
