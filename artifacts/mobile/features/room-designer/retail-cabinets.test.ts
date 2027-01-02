import { describe, it, expect } from 'vitest';
import { RETAIL_CABINETS } from '@/data/designer-retail-cabinets';
import { createRoomDesign } from './factory';
import { kitchenRows, kitchenPreview, installRow } from './kitchen-rows';
import { modulesFor, cabinetModules } from './kitchen-modules';
import { kitchenDelivery } from './kitchen-delivery';
import { cabinetKit, cabinetRetail } from './retail-cabinets';
import { searchLocalGoods } from './shop-browser';
import { buildOrders, shoppingText } from './room-orders';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { parseDesign, serializeDesign } from './serialize';
import { quoteModel } from './fixture-delivery';
import { sellerFor, storeCondition } from './cartons';
import { groupDelivery } from './designer-delivery';
const now = Date.parse('2027-01-02T04:00:00Z');
const dest = { postcode: '00-002', now };
const settings = { ...dest, shareTools: false, pickup: false };
const room = createRoomDesign({ roomType: 'kuchnia', withStarterLayout: true });
const start = kitchenRows(room)[0];
const one = (sku: string) => cabinetModules.find((c) => c.sku === sku)!;
const lower = (q: string) => modulesFor('lower', q)[0];
const chest = one('98352710'),
  mirjan = one('5903211473142'),
  dsm = lower('5906365465759');
function row(...models: (typeof chest)[]) {
  return { ...start, parts: models.map((c) => ({ url: c.sourceUrl })) };
}
const unit = (card: typeof chest) => ({ card, price: card.value, owned: false });
const saved = (d: typeof room) => parseDesign(serializeDesign(d))!;
describe('Reviewed cabinets outside Merkury Market', () => {
  it('exposes 81 primary sources and all store codes without inventing Brico prices', () => {
    expect(RETAIL_CABINETS).toHaveLength(81);
    expect(RETAIL_CABINETS.filter((c) => c.value != null)).toHaveLength(67);
    for (const c of RETAIL_CABINETS) {
      expect(cabinetRetail(c.sourceUrl)).toBe(c);
      expect(one(c.sku).value).toBe(c.value);
      expect(sellerFor(c.sourceUrl)).toBe(c.seller);
      if (c.store === 'bricomarche') {
        expect(c.value).toBeUndefined();
        for (const ean of c.codes!) {
          expect(modulesFor(one(c.sku).cabinet === 'upper' ? 'upper' : 'lower', ean)).toContain(one(c.sku));
          expect(searchLocalGoods(ean).some((o) => o.url === c.sourceUrl && o.price == null)).toBe(true);
        }
      }
    }
  });
  it('charges only complete kits, expands counts and excludes purchased cabinets from the packing list', () => {
    expect(modulesFor('lower', '96187497')).toContain(chest);
    const design = { ...room, ...installRow(room, row(chest, chest, chest))! };
    const basket = buildOrders([design], settings, [], [], now);
    const order = basket.orders.find((o) => o.store === 'leroymerlin')!;
    expect(order.subtotal).toBe(395697);
    expect(order.delivery.grosze).toBeUndefined();
    expect(order.lines).toHaveLength(1);
    const kit = cabinetKit(order.lines)!;
    expect(kit.frontsWithoutHandles).toBe(9);
    expect(kit.parts.find((p) => p.article === '80129292')?.quantity).toBe(6);
    expect(shoppingText(basket, settings)).toContain('Fronty bez uchwytów · 9 szt.');
    const id = design.items.find((i) => i.model?.url === chest.sourceUrl)!.id;
    const two = buildOrders([{ ...design, ownedItemIds: [id] }], settings, [], [], now);
    expect(shoppingText(two, settings)).toContain('Fronty bez uchwytów · 6 szt.');
    expect(two.orders.find((o) => o.store === 'leroymerlin')?.subtotal).toBe(263798);
  });
  it('restricts free shipping to the named partner, exact verified price, postcode and dates', () => {
    const value = mirjan.value!;
    expect(storeCondition(mirjan.sourceUrl, now)).toContain('MIRJAN24');
    expect(quoteModel(mirjan, value, dest).shipping).toBe(0);
    expect(quoteModel(mirjan, value - 1, dest).shipping).toBeUndefined();
    expect(kitchenDelivery([unit(mirjan)], { ...dest, postcode: '00-0' })).toBeUndefined();
    for (const time of [NaN, now - 86400000, now + 31 * 86400000]) {
      expect(kitchenDelivery([unit(mirjan)], { ...dest, now: time })).toBeUndefined();
      expect(storeCondition(mirjan.sourceUrl, time)).not.toContain('bezpłatna');
    }
    const line = { sku: mirjan.sku, quantity: 1, unit: 'szt.', amount: 117500 };
    for (const other of [
      { ...line, quantity: 2 },
      { ...line, unit: 'kpl.' },
      { ...line, amount: 90000 },
      line,
    ]) {
      const seller = other === line ? 'TYLETEGOTU' : 'MIRJAN24';
      expect(groupDelivery('castorama', 117500, false, dest, [other], now, seller).grosze).toBeUndefined();
    }
    const placed = { ...room, ...installRow(room, row(mirjan, mirjan, mirjan, mirjan))! };
    const order = buildOrders([placed], settings, [], [], now).orders.find((o) => o.seller === 'MIRJAN24')!;
    expect(order.delivery).toMatchObject({ reason: 'free', grosze: 0 });
    expect(order.subtotal).toBe(470000);
    const pickup = buildOrders([placed], { ...settings, pickup: true }, [], [], now);
    expect(pickup.orders.find((o) => o.seller === 'MIRJAN24')?.delivery.grosze).toBeUndefined();
  });
  it('sums only known deliveries by seller and leaves incomplete baskets open', () => {
    const purchases = [unit(mirjan), unit(one('5907385013692')), unit(one('238042'))];
    expect(kitchenDelivery(purchases, dest)).toMatchObject({ orders: 3, delivery: 1499, total: 232698 });
    for (const c of [chest, dsm, one('5905204930762'), one('5905406025631'), one('5906365563288')]) {
      expect(kitchenDelivery([...purchases, { ...unit(c), price: c.value ?? 100 }], dest)).toBeUndefined();
    }
  });
  it('keeps per-unit custom prices with the right cabinet when moving, reopening, clearing and undoing', () => {
    const draft = {
      ...start,
      parts: [
        { url: chest.sourceUrl },
        { url: dsm.sourceUrl, unitPrice: '249,95' },
        { url: chest.sourceUrl, unitPrice: '981.14' },
      ],
    };
    const state = reduceEditor(createEditorState(room), { type: 'installRow', draft });
    const design = saved(currentDesign(state));
    const next = kitchenRows(design)[0];
    expect(kitchenPreview(design, next)).toMatchObject({ valid: true, missing: 0, cost: 255008 });
    const [a, b, c] = next.parts;
    const edit = { ...next, parts: [{ ...b, unitPrice: '' }, { ...c, unitPrice: '901,14' }, a] };
    const moved = reduceEditor(state, { type: 'installRow', draft: edit });
    const restored = saved(currentDesign(moved));
    expect(restored.priceOverrides?.[b.id!]).toBeUndefined();
    expect(restored.priceOverrides?.[c.id!]).toBe(901.14);
    expect(kitchenPreview(restored, kitchenRows(restored)[0])).toMatchObject({
      valid: true,
      missing: 1,
      cost: 222013,
    });
    expect(currentDesign(reduceEditor(moved, { type: 'undo' })).priceOverrides?.[b.id!]).toBe(249.95);
    for (const amount of ['0', '5,', '1.234', '-3', 'Infinity', '1000000', 'abc']) {
      expect(
        installRow(room, { ...start, parts: [{ url: chest.sourceUrl, unitPrice: amount }] })
      ).toBeUndefined();
    }
  });
});
