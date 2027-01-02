import { describe, expect, it } from 'vitest';
import { otherAppliance } from './appliance-catalog';
import { FRIDGES } from '@/data/designer-fridges';
import { groupDelivery } from './designer-delivery';
import { applianceShippingNote } from './appliance-delivery';
import { homeDeliveryFrom, sellerFor, storeCondition } from './cartons';
import { createRoomDesign } from './factory';
import { quoteModel } from './fixture-delivery';
import { furnitureMatches, identifiedFixture, type FixtureCard } from './fixture-products';
import { checkFit } from './model-fit';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { estimateRoomCost } from './room-cost';
import { buildOrders } from './room-orders';
import { parseDesign, serializeDesign } from './serialize';
import { localDepartment, searchLocalGoods } from './shop-browser';
import { candidateForCard } from './store-furniture';
import { applianceChange, applianceOffer } from './appliance-budget';
import { applianceFitsHere, matchesFridge, fridgeSummary } from './appliance-products';

const room = createRoomDesign({
  roomType: 'kuchnia',
  heightM: 2.6,
  widthM: 3.2,
  lengthM: 4.2,
  withStarterLayout: true,
});
const item = room.items.find((x) => x.kind === 'fridge')!;
const now = Date.parse('2027-01-02T17:00:00Z');
const destination = { postcode: '00-002', now, pickup: false, shareTools: false };
const bySku = (sku: string) => FRIDGES.find((x) => x.sku === sku)!;
const bind = (c: FixtureCard) =>
  ({
    type: 'bindModel',
    id: item.id,
    model: candidateForCard(c).model,
    widthM: c.widthCm / 100,
    depthM: c.depthCm / 100,
    heightM: c.heightCm / 100,
  }) as const;

const lm = bySku('93553922');
const cast = bySku('8690842568459');
const samsung = bySku('61824492');
const partner = bySku('8806094505641');
const small = bySku('5059340794266');

describe('lodówki z kart sklepów', () => {
  it('każda karta ma wymiary, zdjęcie, pojemność i cenę za sztukę w dziale kuchennym', () => {
    const entries = localDepartment().filter((e) => e.group === 'kitchen' && e.section === 'AGD');
    expect(new Set(FRIDGES.map((c) => c.sku)).size).toBe(FRIDGES.length);
    for (const c of FRIDGES) {
      expect(identifiedFixture('fridge', c.sourceUrl)).toBe(c);
      expect(entries.find((e) => e.good.url === c.sourceUrl)?.good).toMatchObject({
        name: c.name,
        image: c.image,
        price: c.value,
        unit: 'szt.',
      });
      expect(c.value).toBeGreaterThan(0);
      expect(c.image).toMatch(/^https:\/\/(media\.adeo\.com|media2\.castorama\.pl)\//);
      expect(
        [c.widthCm, c.heightCm, c.depthCm, c.fridge.litres].every((v) => Number.isFinite(v) && v > 0)
      ).toBe(true);
      if (c.fridge.cooling != null && c.fridge.freezer != null)
        expect(c.fridge.cooling + c.fridge.freezer).toBe(c.fridge.litres);
      expect(searchLocalGoods(c.sku).some((g) => g.url === c.sourceUrl)).toBe(true);
    }
  });

  it('obsługuje litry, polskie znaki, kolor oraz symbole z odstępem i bez', () => {
    for (const q of [
      'lodowka czarna 344l',
      'czarne lodówki 344 litry',
      'Chłodziarko-zamrażarka czarna 344 l',
    ]) {
      const expected = [samsung, partner, bySku('8806095285986')];
      expect(
        furnitureMatches('fridge', q)
          .map((c) => c.sku)
          .sort()
      ).toEqual(expected.map((c) => c.sku).sort());
      expect(
        searchLocalGoods(q)
          .map((g) => g.url)
          .sort()
      ).toEqual(expected.map((c) => c.sourceUrl).sort());
    }
    expect(
      furnitureMatches('fridge', 'RB33B612EBN')
        .map((c) => c.sku)
        .sort()
    ).toEqual([samsung.sku, partner.sku]);
    expect(furnitureMatches('fridge', 'Elektrohome RB33B612EBN')).toEqual([partner]);
    expect(furnitureMatches('fridge', 'lodówka 93l')).toEqual([small]);
    expect(
      furnitureMatches('fridge', 'lodówka bez zamrażarki')
        .map((c) => c.sku)
        .sort()
    ).toEqual(['93832572', '93832573']);
  });

  it('odróżnia pełny No Frost od samej zamrażarki i nie wnioskuje o drzwiach z szerokości', () => {
    expect(matchesFridge(samsung, ['narrow', 'large', 'frost', 'hinge'])).toBe(true);
    const freezer = bySku('8806095285986');
    expect(matchesFridge(freezer, ['large', 'narrow'])).toBe(true);
    expect(matchesFridge(freezer, ['frost'])).toBe(false);
    expect(fridgeSummary(freezer.fridge)).toContain('w zamrażarce');
    expect(matchesFridge(bySku('5059340794389'), ['frost'])).toBe(false);
    expect(matchesFridge(bySku('88479298'), ['hinge'])).toBe(false);
    expect(matchesFridge({ ...lm, widthCm: 60 }, ['narrow'])).toBe(true);
    expect(matchesFridge({ ...lm, widthCm: 60.1 }, ['narrow'])).toBe(false);
    expect(matchesFridge(small, ['large'])).toBe(false);
    expect(fridgeSummary(small.fridge)).not.toContain('bez zamrażarki');
  });

  it('wiąże ten sam model tylko po sprawdzeniu obu kart, parametrów i oznaczenia producenta', () => {
    expect(furnitureMatches('fridge', 'B3XRCNA364HXB')).toEqual([cast, lm]);
    expect(otherAppliance(lm)).toBe(cast);
    expect(otherAppliance(cast)).toBe(lm);
    expect(otherAppliance({ ...lm, depthCm: lm.depthCm - 1 })).toBeUndefined();
    expect(otherAppliance({ ...lm, fridge: { ...lm.fridge, code: 'B3XRCNA364H' } })).toBeUndefined();
    expect(otherAppliance({ ...lm, fridge: { ...lm.fridge, sameModel: undefined } })).toBeUndefined();
    expect(otherAppliance(samsung)).toBe(partner);
    expect(otherAppliance(partner)).toBe(samsung);
    for (const c of FRIDGES.filter((c) => c.fridge.sameModel)) {
      expect(otherAppliance(otherAppliance(c)!)).toBe(c);
    }
    expect(otherAppliance(small)).toBeUndefined();
    expect(lm.value - cast.value).toBe(1);
  });

  it('akceptuje węższy model w miejscu przy ścianie bez obracania i przesuwania', () => {
    const close = { ...item, x: 0.3 };
    const layout = { ...room, items: [close] };
    expect(applianceFitsHere(layout, close, lm)).toBe(true);
    expect(applianceFitsHere(layout, close, bySku('8806097264552'))).toBe(false);
    expect(applianceFitsHere(layout, { ...close, rotationDeg: 90 }, lm)).toBe(false);
    expect(applianceFitsHere({ ...layout, heightM: 1.75 }, close, lm)).toBe(false);
    expect(applianceFitsHere({ ...layout, heightM: 1.75 }, close, small)).toBe(true);
    expect(checkFit(layout, close, ['59,5', '66,3', '186,5'])).toMatchObject({
      state: 'placed',
      placed: { x: close.x, y: close.y },
    });
  });

  it('dla każdej lodówki przewiduje zmianę kosztu i zachowuje poprawną pozycję zamówienia po odczycie', () => {
    for (const c of FRIDGES) {
      const preview = applianceChange(room, item, c, c.value)!;
      const added = reduceEditor(createEditorState(room), bind(c));
      const undo = reduceEditor(added, { type: 'undo' });
      expect(currentDesign(undo).items).toEqual(room.items);
      const saved = parseDesign(serializeDesign(currentDesign(reduceEditor(undo, { type: 'redo' }))))!;
      const model = saved.items.find((i) => i.id === item.id)!;
      expect(model).toMatchObject({ model: { url: c.sourceUrl, price: c.value, image: c.image } });
      expect(model.depthM).toBeCloseTo(c.depthCm / 100, 4);
      expect(estimateRoomCost(saved).totalPLN - estimateRoomCost(room).totalPLN).toBeCloseTo(
        preview.delta,
        2
      );
      expect(estimateRoomCost(saved).lines.find((l) => l.id === item.id)?.note).toContain(
        c.fridge.litres + ' l'
      );
      const purchases = buildOrders([saved], destination, [], [], now);
      expect(purchases.orders.flatMap((o) => o.lines).filter((l) => l.sku === c.sku)).toMatchObject([
        { quantity: 1, amount: c.value * 100 },
      ]);
    }
  });

  it('nie dubluje kupionej lodówki i nie pomija kosztu innej po zmianie produktu', () => {
    const good = searchLocalGoods(cast.sku)[0];
    const start = { ...room, goods: [good], ownedItemIds: [good.id], priceOverrides: { [good.id]: 2350 } };
    expect(applianceOffer(start, item, cast)).toMatchObject({ price: 2350, owned: true, manual: true });
    const first = reduceEditor(createEditorState(start), bind(cast));
    const owned = currentDesign(first);
    expect(owned.ownedItemIds).toContain(item.id);
    expect(owned.ownedItemIds).not.toContain(good.id);
    expect(owned.goods?.length ?? 0).toBe(0);
    expect(owned.priceOverrides?.[good.id]).toBeUndefined();
    const changed = currentDesign(reduceEditor(first, bind(small)));
    expect(changed.ownedItemIds).not.toContain(item.id);
    expect(estimateRoomCost(changed).totalPLN - estimateRoomCost(owned).totalPLN).toBeCloseTo(small.value, 2);
    const invalid = createEditorState({ ...start, goods: [{ ...good, quantity: 0.5 }] });
    expect(reduceEditor(invalid, bind(cast))).toBe(invalid);
  });

  it('oddziela sprzedawców i wycenia jedną sztukę wyłącznie zgodnie z ofertą', () => {
    for (const c of FRIDGES) {
      expect(sellerFor(c.sourceUrl)).toBe(c.fridge.seller);
      if (!c.fridge.seller) continue;
      const saved = currentDesign(reduceEditor(createEditorState(room), bind(c)));
      const order = buildOrders([saved], destination, [], [], now).orders.find(
        (o) => o.seller === c.fridge.seller
      )!;
      expect(order.lines).toHaveLength(1);
      expect(order.label).toContain(c.fridge.seller);
      expect(order.delivery.grosze).toBe(c.fridge.freeShipping ? 0 : undefined);
      expect(order.delivery.freeOfferAt).toBe(c.fridge.freeShipping ? c.fetchedAt : undefined);
      expect(quoteModel(c, c.value + 1, destination).shipping).toBeUndefined();
      expect(quoteModel(c, c.value, destination, true).shipping).toBeUndefined();
      expect(quoteModel(c, c.value, { ...destination, postcode: '30-020' }).shipping).toBeUndefined();
      expect(applianceShippingNote(c, c.value + 1, now)).toContain('do potwierdzenia');
      expect(applianceShippingNote(c, c.value, Date.parse('2027-02-02'))).toContain('do potwierdzenia');
    }
    const goods = [partner, cast, bySku('4242005291984')].map(
      (c) => searchLocalGoods(c.sku).find((g) => g.url === c.sourceUrl)!
    );
    const orders = buildOrders([{ ...room, goods }], destination, [], [], now).orders.filter(
      (o) => o.store === 'castorama'
    );
    expect(orders).toHaveLength(3);
    expect(
      orders
        .filter((o) => o.delivery.grosze === 0)
        .map((o) => o.seller)
        .sort()
    ).toEqual(['ELEKTROHOME', 'MaxElektro']);
  });

  it('nie przenosi darmowej wysyłki na koszyk, innego sprzedawcę lub nieaktualną cenę', () => {
    const p = {
      sku: partner.sku,
      url: partner.sourceUrl,
      quantity: 1,
      unit: 'szt.',
      amount: partner.value * 100,
    };
    const seller = partner.fridge.seller;
    const rate = (
      lines: (typeof p & { entered?: boolean; conflict?: boolean })[],
      time = now,
      name = seller,
      pickup = false,
      missing = false
    ) =>
      groupDelivery(
        'castorama',
        lines.reduce((s, l) => s + l.amount, 0),
        missing,
        { ...destination, pickup },
        lines,
        time,
        name
      ).grosze;
    expect(rate([p])).toBe(0);
    for (const patch of [
      { quantity: 2 },
      { quantity: 2, amount: 2 * p.amount },
      { amount: p.amount + 1 },
      { url: cast.sourceUrl },
      { sku: cast.sku },
      { entered: true },
      { conflict: true },
      { unit: 'kpl.' },
    ]) {
      expect(rate([{ ...p, ...patch }])).toBeUndefined();
    }
    expect(rate([p, p])).toBeUndefined();
    expect(rate([p], now, 'MaxElektro')).toBeUndefined();
    expect(rate([p], Date.parse('2027-01-01T22:59:59Z'))).toBeUndefined();
    expect(rate([p], Date.parse('2027-01-31T23:00:00Z'))).toBeUndefined();
    expect(rate([p], now, seller, true)).toBeUndefined();
    expect(rate([p], now, seller, false, true)).toBeUndefined();
  });

  it('nie podaje minimalnej stawki wysyłki jako pełnej ceny z dostawą', () => {
    for (const c of FRIDGES) {
      expect(quoteModel(c, c.value, destination).deliveredTotal).toBe(
        c.fridge.freeShipping ? c.value : undefined
      );
      const rate = homeDeliveryFrom(c.sourceUrl, undefined, now);
      expect(rate?.value).toBe(c.fridge.fromPLN);
      if (c.store === 'leroymerlin') {
        expect(storeCondition(c.sourceUrl, now)).toContain('Wysyłka od');
        expect(homeDeliveryFrom(c.sourceUrl, 'Partner', now)).toBeUndefined();
        expect(homeDeliveryFrom(c.sourceUrl, undefined, Date.parse('2027-02-02'))).toBeUndefined();
      }
    }
  });
});
