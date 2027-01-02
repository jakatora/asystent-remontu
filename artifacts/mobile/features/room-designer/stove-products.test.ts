import { describe, expect, it } from 'vitest';
import { STOVES } from '@/data/designer-stoves';
import { applianceFitsHere, matchesStove, stoveOptions, stoveSummary } from './appliance-products';
import { applianceShippingNote } from './appliance-delivery';
import { otherAppliance } from './appliance-catalog';
import { homeDeliveryFrom, sellerFor, storeCondition } from './cartons';
import { createPlacedItem, createRoomDesign } from './factory';
import { priceModels, quoteModel } from './fixture-delivery';
import { furnitureMatches } from './fixture-products';
import { supplementalHits } from './local-shop';
import { layoutIssues } from './opening-products';
import { validGtin } from './product-barcode';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { buildOrders } from './room-orders';
import { parseDesign, serializeDesign } from './serialize';
import { searchLocalGoods } from './shop-browser';
import { sectionFor } from './shop-sections';
import { candidateForCard } from './store-furniture';
import { stoveSpace } from './stove-placement';
type Cooker = (typeof STOVES)[number];
const now = Date.parse('2027-01-02T18:00:00Z');
const destination = { postcode: '00-002', now, pickup: false, shareTools: false };
const find = (sku: string) => STOVES.find((c) => c.sku === sku)!;
const cast = find('3838782650338'),
  partner = find('71502881'),
  direct = find('74039258');
const setup = (lengthM = 3.6) =>
  createRoomDesign({ roomType: 'kuchnia', heightM: 2.6, widthM: 3, lengthM, withStarterLayout: true });
const kitchen = setup();
const counter = kitchen.items.find((i) => i.kind === 'kitchen-counter')!;
const draft = createPlacedItem('stove', 2, 1.3);
const bind = (c: Cooker) =>
  ({
    type: 'bindModel',
    id: draft.id,
    draft,
    model: candidateForCard(c).model,
    widthM: c.widthCm / 100,
    depthM: c.depthCm / 100,
    heightM: c.heightCm / 100,
    wall: 'auto',
  }) as const;
const device = (c: Cooker) => ({ ...draft, ...bind(c) });

describe('kuchenki wolnostojące', () => {
  it('indeksuje 46 urządzeń z kodami, zdjęciami i wymiarami, oddziela rodzaj płyty od piekarnika', () => {
    expect(new Set(STOVES.map((c) => c.stove.ean)).size).toBe(46);
    expect(new Set(STOVES.map((c) => c.sourceUrl)).size).toBe(62);
    expect(new Set(STOVES.map((c) => c.store + ':' + c.sku)).size).toBe(62);
    for (const c of STOVES) {
      expect(validGtin(c.stove.ean)).toBe(true);
      expect(c.image).toMatch(/^https:\/\//);
      expect(c.currency).toBe('PLN');
      expect(c.value).toBeGreaterThan(0);
      expect(sectionFor('', undefined, c)).toEqual(['kitchen', 'Kuchenki']);
      expect([50, 60]).toContain(c.widthCm);
      expect(stoveOptions.filter((o) => matchesStove(c, o.id, c.widthCm))).toHaveLength(1);
      expect(matchesStove(c, undefined, c.widthCm === 60 ? 50 : 60)).toBe(false);
      expect(stoveSummary(c.stove).endsWith(' l')).toBe(!!c.stove.litres);
      if (c.stove.sameModel)
        expect(otherAppliance({ ...c, stove: { ...c.stove, code: c.stove.code + 'A' } })).toBeUndefined();
    }
    expect(stoveOptions.map((o) => STOVES.filter((c) => matchesStove(c, o.id)).length)).toEqual([
      42, 8, 5, 6, 1,
    ]);
    expect(furnitureMatches('stove', 'kuchenka indukcyjna 60 cm')).toEqual(
      expect.arrayContaining([cast, partner])
    );
    expect(furnitureMatches('stove', 'kuchenka indukcyjna 60 cm')).toHaveLength(2);
    expect(furnitureMatches('stove', 'kuchenka gazowo-elektryczna 50cm')).toContain(direct);
    expect(searchLocalGoods('kuchenka 50 cm').map((g) => g.url)).toContain(direct.sourceUrl);
  });
  it('rozróżnia 60 cm szerokości i 60 l piekarnika również w zakupach', () => {
    for (const [query, expected] of [
      ['kuchenka 60 cm', STOVES.filter((c) => c.widthCm === 60)],
      ['kuchenka 50cm 60 l', STOVES.filter((c) => c.widthCm === 50 && c.stove.litres === 60)],
      ['kuchenka 60 litrów', STOVES.filter((c) => c.stove.litres === 60)],
    ] as const) {
      const expectedUrls = expected.map((c) => c.sourceUrl).sort();
      const indexed = new Set(STOVES.map((c) => c.sourceUrl));
      expect(
        furnitureMatches('stove', query)
          .map((c) => c.sourceUrl)
          .sort()
      ).toEqual(expectedUrls);
      expect(
        searchLocalGoods(query)
          .map((g) => g.url)
          .filter((u) => u && indexed.has(u))
          .sort()
      ).toEqual(expectedUrls);
      expect(
        supplementalHits(query)
          .map((g) => g.url)
          .filter((u) => indexed.has(u))
          .sort()
      ).toEqual(expectedUrls);
    }
  });
  it('odróżnia „od 0” partnera Leroy od wysyłki jednej sztuki w Castoramie', () => {
    expect(priceModels(kitchen, [partner, cast], destination).complete).toBe(1);
    for (const c of STOVES) {
      const quoted = quoteModel(c, c.value, destination);
      expect(sellerFor(c.sourceUrl)).toBe(c.stove.seller);
      if (c.store === 'castorama') {
        expect(quoted.shipping).toBe(0);
        expect(quoted.deliveredTotal).toBe(c.value);
        expect(quoteModel(c, c.value + 1, destination).shipping).toBeUndefined();
        expect(quoteModel(c, c.value, { ...destination, now: now + 30 * 86400000 }).shipping).toBeUndefined();
        expect(quoteModel(c, c.value, { ...destination, postcode: '30-020' }).shipping).toBeUndefined();
      } else {
        expect(quoted.deliveredTotal).toBeUndefined();
        expect(applianceShippingNote(c, c.value, now)).toBeUndefined();
        expect(homeDeliveryFrom(c.sourceUrl, c.stove.seller, now)?.value).toBe(c.stove.seller ? 0 : 99);
        expect(storeCondition(c.sourceUrl, now)).toContain(
          c.stove.seller ? 'Możliwa bezpłatna wysyłka' : 'Wysyłka od 99,00 zł'
        );
      }
    }
    const goods = [cast, partner].map((c) => ({
      ...searchLocalGoods(c.sku).find((g) => g.url === c.sourceUrl)!,
      quantity: 1,
    }));
    const orders = buildOrders([{ ...kitchen, goods }], destination, [], [], now).orders.filter(
      (o) => o.seller === 'ELEKTROHOME'
    );
    expect(orders).toHaveLength(2);
    expect(orders.filter((o) => o.delivery.grosze === 0)).toHaveLength(1);
  });
  it('sprawdza też prawdziwą szerokość zapisanego, zmniejszonego obrysu', () => {
    const mini = { ...device(cast), widthM: 0.4, x: 0.21, y: 1.6 };
    const room = { ...kitchen, items: [mini] };
    expect(applianceFitsHere(room, mini, cast)).toBe(false);
    const larger = { ...mini, widthM: 0.8, x: 0.32 };
    expect(applianceFitsHere({ ...room, items: [larger] }, larger, cast)).toBe(false);
  });
  it('nie przesuwa szafek dla 50 cm, dla 60 cm po wyborze zapisuje i cofa obie zmiany', () => {
    const editor = createEditorState(kitchen);
    for (const c of STOVES) {
      const shift = stoveSpace(kitchen, device(c));
      expect(shift?.deltaCm, c.sku).toBe(c.widthCm === 60 ? -30 : undefined);
      const next = reduceEditor(editor, { ...bind(c), shiftCounterIn: shift ? kitchen : undefined });
      const saved = parseDesign(serializeDesign(currentDesign(next)))!;
      expect(saved.items.find((i) => i.id === draft.id)?.model?.url).toBe(c.sourceUrl);
      expect(saved.items.find((i) => i.id === counter.id)?.x).toBeCloseTo(
        counter.x + (shift?.deltaCm ?? 0) / 100
      );
      expect(layoutIssues(saved)).toEqual([]);
      expect(currentDesign(reduceEditor(next, { type: 'undo' })).items).toEqual(kitchen.items);
    }
    const manual = currentDesign(reduceEditor(editor, bind(cast)));
    expect(manual.items.find((i) => i.id === counter.id)).toEqual(counter);
    expect(layoutIssues(manual)).toContainEqual(
      expect.objectContaining({ itemId: counter.id, reason: 'front' })
    );
  });
  it('nie zmienia zabudowy kupionej, wycenionej, powiązanej lub przy zmienionym podglądzie', () => {
    const item = device(cast);
    const editor = createEditorState(kitchen);
    expect(stoveSpace(setup(4.2), item)).toBeUndefined();
    expect(stoveSpace({ ...kitchen, ownedItemIds: [counter.id] }, item)).toBeUndefined();
    expect(stoveSpace({ ...kitchen, priceOverrides: { [counter.id]: 900 } }, item)).toBeUndefined();
    expect(
      stoveSpace(
        {
          ...kitchen,
          items: kitchen.items.map((i) =>
            i === counter
              ? { ...i, kitchenRow: { group: 'a', segment: 'b', leftM: 0, spanM: 2.4, count: 1 } }
              : i
          ),
        },
        item
      )
    ).toBeUndefined();
    const action = { ...bind(cast), shiftCounterIn: kitchen };
    expect(reduceEditor(editor, { ...action, shiftCounterIn: { ...kitchen } })).toBe(editor);
    expect(reduceEditor(editor, { ...action, widthM: 0.49 })).toBe(editor);
    expect(reduceEditor(editor, { ...action, wall: 'east' })).toBe(editor);
    expect(reduceEditor(editor, { ...action, replaceId: counter.id })).toBe(editor);
  });
});
