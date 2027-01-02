import { describe, it, expect } from 'vitest';
import { createRoomDesign } from './factory';
import { localDepartment, searchLocalGoods } from './shop-browser';
import { sinkRowOptions } from './sink-bases';
import { searchSinks, sinkKey, sinkPurchase } from './sink-products';
import { activeSinks, sinkOffers, sinkOffer } from './reviewed-sinks';
import { listedSinkPrice, rankedSinkSets, selectSinks, sinkQuote } from './sink-selection';
import { fitSink, installedSink, sinkSupport } from './sink-layout';
import { kitchenTap, tapPurchase } from './tap-products';
import { parseDesign, serializeDesign } from './serialize';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { buildOrders, shoppingText } from './room-orders';
import { groupDelivery } from './designer-delivery';
import { homeDeliveryFrom, sellerFor, storeCondition } from './cartons';
import { previewKitchenTapOrder, previewSinkOrder } from './tap-order-preview';
import { estimateRoomCost } from './room-cost';

const now = Date.parse('2027-01-02T09:00:00Z');
const warsaw = { now, postcode: '00-002' };
const cracow = { now, postcode: '30-001' };
const settings = { ...cracow, shareTools: false, pickup: false };
const card = (sku: string) => activeSinks.find((c) => c.sku === sku)!;
const pico = card('226113'),
  go = card('140666'),
  kit = card('194989');
const room = createRoomDesign({ roomType: 'kuchnia', withStarterLayout: true });
const base = sinkRowOptions(room).find((b) => b.key === 'set-238042-0')!;
const draft = base.room!;
const filter = {
  room: draft,
  base: base.item,
  depth: 60,
  support: sinkSupport(draft, base.item),
  query: '',
  fitting: true,
  priced: false,
  withTap: false,
  withSiphon: false,
  destination: cracow,
};
const spec = (c = pico) => ({ shopKey: sinkKey(c), side: 'right' as const, topDepthCm: 60 });
const mixer = kitchenTap('store:merkurymarket:100107')!;
const compact = card('31495');

describe('Sinks in the plan, shop and kitchen orders', () => {
  it('orders complete new sets by delivered total and avoids overpromising outside the regional truck area', () => {
    const options = { ...filter, cabinets: base.cabinets };
    const list = rankedSinkSets(selectSinks(options));
    expect(list.length).toBe(231);
    expect(list[0].c).toBe(compact);
    expect(list[0].set).toEqual({ fixed: 76700, shipping: 4500, total: 94100, split: false });
    expect(list.find((o) => o.c === go)?.set).toMatchObject({
      fixed: 76700,
      shipping: 12900,
      total: 141500,
      split: false,
      label: 'Wycena koszyka z 02.01.2027',
    });
    const nationwide = rankedSinkSets(selectSinks({ ...options, destination: warsaw }));
    expect(nationwide).toHaveLength(231);
    expect(nationwide[0].c).toBe(compact);
    expect(nationwide[0].set).toMatchObject({ total: 101999, shipping: 12399, saving: 501, split: true });
    for (const o of nationwide) {
      expect(o.set?.total).toBe(
        previewSinkOrder(draft, base.item.id, { ...spec(o.c), side: o.side }, warsaw)?.total
      );
    }
    const selected = rankedSinkSets(selectSinks({ ...options, tapKey: sinkKey(mixer) }));
    expect(selected.every((o) => !o.c.tap)).toBe(true);
    expect(selected.find((o) => o.c === pico)?.set?.fixed).toBe(108600);
    for (const o of list) {
      expect(o.set?.total).toBe(
        previewSinkOrder(draft, base.item.id, { ...spec(o.c), side: o.side }, cracow)?.total
      );
    }
  });
  it('consumes an owned cabinet or one with a saved price exactly once before pricing the preview', () => {
    const id = 'store:merkurymarket:238042';
    const good = localDepartment('merkurymarket', 'kuchnia').find((v) => v.good.id === id)!.good;
    for (const owned of [true, false]) {
      const design = {
        ...room,
        goods: [{ ...good, quantity: 1 }],
        ownedItemIds: owned ? [id] : [],
        priceOverrides: { [id]: 119.99 },
      };
      const choice = sinkRowOptions(design).find((b) => b.key === 'set-238042-0')!;
      const price = previewSinkOrder(choice.room!, choice.item.id, spec(pico), cracow)!;
      expect(price.subtotal).toBe(53800 + 29800 + (owned ? 0 : 11999));
      const actual = currentDesign(
        reduceEditor(createEditorState(design), {
          type: 'fitSink',
          create: choice.create,
          id: choice.item.id,
          spec: spec(pico),
        })
      );
      const order = buildOrders([actual], settings, [], [], now).orders.find(
        (o) => o.store === 'merkurymarket'
      )!;
      expect(order.subtotal).toBe(price.subtotal);
      expect(order.delivery.grosze).toBe(price.shipping);
    }
  });
  it('joins source, unit and article number with the same observations as the room catalog', () => {
    expect(sinkOffers.size).toBe(activeSinks.length);
    expect(activeSinks.filter((c) => c.value != null)).toHaveLength(255);
    expect(activeSinks.filter((c) => c.image)).toHaveLength(264);
    expect(sinkOffers.get(pico.sourceUrl)).toMatchObject({
      article: '1000240',
      value: 298,
      priorValue: 369,
      priorAt: '2027-01-01',
    });
    expect(sinkOffers.get(kit.sourceUrl)).toMatchObject({ unit: 'kpl.', priorValue: 989, value: 888 });
    expect(searchSinks('1000240')).toEqual([pico]);
    expect(searchLocalGoods('1000240').find((g) => g.id === sinkKey(pico))?.price).toBe(298);
    expect(
      localDepartment('bricomarche', 'kuchnia').some(
        (v) => v.good.price === 189 && v.good.id === sinkKey(activeSinks[0])
      )
    ).toBe(true);
    for (const c of activeSinks) {
      const o = sinkOffer(c.store, c.sku)!;
      expect(o.sourceUrl).toBe(c.sourceUrl);
      expect(o.unit).toBe(sinkPurchase(c).unit);
      if (c.store === 'merkurymarket')
        expect(sinkQuote(c, c.value, warsaw)?.shipping).toBe(Math.min(o.singlePLN!, o.bulkyPLN ?? Infinity));
      else expect(sinkQuote(c, c.value, cracow)?.shipping).toBeUndefined();
    }
  });
  it('sorts matching, available delivery totals without treating unquoted shipments or owned products as free', () => {
    const result = selectSinks(filter);
    expect(result[0].c).toBe(compact);
    const totals = result.flatMap((o) => (o.quote?.deliveredTotal == null ? [] : [o.quote.deliveredTotal]));
    expect(totals.length).toBeGreaterThan(220);
    expect(totals).toEqual([...totals].sort((a, b) => a - b));
    expect(result.slice(0, totals.length).every((y) => y.quote?.deliveredTotal != null)).toBe(true);
    expect(result[0].quote?.deliveredTotal).toBe(153.99);
    const owned = selectSinks({ ...filter, room: { ...draft, ownedItemIds: [sinkKey(compact)] } });
    expect(owned.find((v) => v.c === compact)?.quote).toBeUndefined();
    expect(owned[0].c).not.toBe(compact);
    expect(
      selectSinks({
        ...filter,
        query: '1000240',
        room: { ...draft, priceOverrides: { [sinkKey(pico)]: 123.45 } },
      })[0].quote?.deliveredTotal
    ).toBe(168.45);
  });
  it('picks the cheaper supported tariff only, including national-only, nonstandard and kit SKUs', () => {
    const atrox = card('144899');
    expect(sinkQuote(atrox, atrox.value, warsaw)?.deliveredTotal).toBe(1028);
    expect(sinkQuote(atrox, atrox.value, cracow)?.deliveredTotal).toBe(944);
    expect(sinkQuote(go, go.value, cracow)?.deliveredTotal).toBe(648);
    expect(sinkQuote(kit, kit.value, warsaw)?.deliveredTotal).toBe(1017);
    expect(sinkQuote(card('138337'), 778, warsaw)?.shipping).toBe(99);
    expect(sinkQuote(card('43059'), 178, cracow)?.shipping).toBe(24.99);
    expect(sinkQuote(pico, 298, { ...cracow, postcode: '00-0' })?.shipping).toBeUndefined();
    for (const time of [Date.parse('2027-01-01T10:00:00Z'), Date.parse('2027-02-01T00:00:00Z'), NaN])
      expect(sinkQuote(atrox, 899, { ...cracow, now: time })?.shipping).toBeUndefined();
    const line = { sku: kit.sku, unit: 'szt.', quantity: 1 };
    expect(groupDelivery('merkurymarket', 88800, false, cracow, [line], now).grosze).toBeUndefined();
    expect(
      groupDelivery('merkurymarket', 177600, false, warsaw, [{ ...line, unit: 'kpl.', quantity: 2 }], now)
        .grosze
    ).toBeUndefined();
    expect(
      groupDelivery('merkurymarket', 88800, true, cracow, [{ ...line, unit: 'kpl.' }], now).grosze
    ).toBeUndefined();
  });
  it('recognises manufacturer bundles, preserves a prior explicit choice for review and rejects a new duplicate mixer', () => {
    const bundles = selectSinks({ ...filter, withTap: true, withSiphon: true });
    expect(bundles).toHaveLength(23);
    expect(bundles.every((o) => o.c.tap && o.c.siphon)).toBe(true);
    expect(bundles.some((o) => o.c === kit)).toBe(false);
    expect(searchSinks('BW6020')[0].sku).toBe('95870114');
    const old = { ...spec(card('74336548')), tapKey: sinkKey(mixer) };
    expect(fitSink(draft, base.item.id, old)).toBeUndefined();
    const prior = {
      ...draft,
      items: draft.items.map((i) => (i.id === base.item.id ? { ...i, fittedSink: old } : i)),
    };
    const saved = parseDesign(serializeDesign(prior))!;
    const item = saved.items.find((i) => i.fittedSink)!;
    expect(item.fittedSink?.tapKey).toBe(old.tapKey);
    expect(installedSink(saved, item)?.problem).toContain('baterię w zestawie');
    expect(
      fitSink(saved, item.id, spec(card('74336548')))?.items?.find((i) => i.id === item.id)?.fittedSink
        ?.tapKey
    ).toBeUndefined();
  });
  it('separates sellers and never converts a minimum quote to final delivery or partner pickup', () => {
    const direct = card('74731741'),
      partner = card('95484807'),
      cast = card('5905683114677'),
      unknown = card('5905683175166');
    expect(sellerFor(partner.sourceUrl)).toBe('Prima Gran');
    expect(sellerFor(cast.sourceUrl)).toBe('Primagran');
    expect(homeDeliveryFrom(direct.sourceUrl, undefined, now)?.value).toBe(14.99);
    expect(homeDeliveryFrom(partner.sourceUrl, 'Prima Gran', now)?.value).toBe(0);
    expect(homeDeliveryFrom(partner.sourceUrl, undefined, now)).toBeUndefined();
    expect(storeCondition(partner.sourceUrl, now)).toContain('Możliwa bezpłatna');
    expect(storeCondition(partner.sourceUrl, now + 31 * 86400000)).not.toContain('bezpłatna');
    const d = { ...room, goods: [partner, direct, cast, unknown].map(sinkPurchase) };
    for (const pickup of [true, false]) {
      const basket = buildOrders([d], { ...settings, pickup }, [], [], now);
      expect(
        basket.orders
          .filter((o) => o.seller)
          .map((o) => o.seller)
          .sort()
      ).toEqual(['Prima Gran', 'Primagran']);
      expect(basket.orders.find((o) => o.verifySeller)?.delivery.reason).toBe('seller');
      expect(basket.orders.find((o) => o.seller === 'Primagran')?.delivery.grosze).toBeUndefined();
      expect(basket.final).toBeUndefined();
    }
  });
  it('can ship only the basin separately, with the remaining order recalculated before using a local price break', () => {
    const preview = previewSinkOrder(draft, base.item.id, spec(go), cracow)!;
    expect(preview).toMatchObject({
      subtotal: 128600,
      shipping: 12900,
      total: 141500,
      split: undefined,
    });
    const placed = { ...draft, ...fitSink(draft, base.item.id, spec(go)) };
    const basket = buildOrders([placed], settings, [], [], now);
    expect(basket.orders.find((o) => o.store === 'merkurymarket')?.delivery.split).toEqual(preview.split);
    expect(shoppingText(basket, settings)).toContain('Wycena koszyka');
    expect(previewSinkOrder(draft, base.item.id, spec(go), warsaw)?.total).toBe(141500);
    expect(previewSinkOrder(draft, base.item.id, spec(pico), cracow)).toMatchObject({
      subtotal: 106500,
      shipping: 4500,
      total: 111000,
    });
    const lines = [
      { sku: go.sku, amount: 51900, unit: 'szt.', quantity: 1 },
      { sku: '238043', unit: 'szt.', amount: 170000, quantity: 1 },
    ];
    expect(groupDelivery('merkurymarket', 221900, false, cracow, lines, now).grosze).toBe(17400);
  });
  it('compares a shared truck with two independent product shipments and counts a moved tap only once', () => {
    const d = {
      ...draft,
      ownedItemIds: draft.items.filter((i) => i.model).map((i) => i.id),
      goods: [tapPurchase(mixer)],
    };
    const choice = { ...spec(compact), tapKey: sinkKey(mixer) };
    const preview = previewSinkOrder(d, base.item.id, choice, cracow)!;
    expect(preview).toMatchObject({
      subtotal: 44800,
      shipping: 3998,
      total: 48798,
      split: { sink: 2499, rest: 1499 },
    });
    expect(preview.lines).toHaveLength(2);
    expect(previewKitchenTapOrder(d, base.item.id, choice, undefined, cracow)).toEqual(preview);
    expect(previewSinkOrder(d, base.item.id, { ...choice, shopKey: sinkKey(pico) }, cracow)?.shipping).toBe(
      4500
    );
  });
  it('retains the user’s unit price when saving, reopening and undoing and rejects invalid input', () => {
    const c = card('zlewozmywak-kitnos-56-x-51-cm-czarny');
    const action = {
      type: 'fitSink' as const,
      id: base.item.id,
      create: base.create,
      spec: spec(c),
      sinkPrice: 329.9,
    };
    const state = reduceEditor(createEditorState(room), action);
    const saved = parseDesign(serializeDesign(currentDesign(state)))!;
    expect(listedSinkPrice(saved, c)).toBe(329.9);
    expect(estimateRoomCost(saved).lines.find((l) => l.id === sinkKey(c))?.totalPLN).toBe(329.9);
    expect(buildOrders([saved], settings, [], [], now).lines.find((l) => l.sku === c.sku)?.amount).toBe(
      32990
    );
    expect(currentDesign(reduceEditor(state, { type: 'undo' })).priceOverrides?.[sinkKey(c)]).toBeUndefined();
    for (const bad of [0, NaN, Infinity, -20, 1.005, 1000000])
      expect(fitSink(draft, base.item.id, spec(c), undefined, bad)).toBeUndefined();
    expect(
      fitSink({ ...draft, ownedItemIds: [sinkKey(c)] }, base.item.id, spec(c), undefined, 99)
    ).toBeUndefined();
  });
});
