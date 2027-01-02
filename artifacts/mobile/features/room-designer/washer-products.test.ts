import { describe, expect, it } from 'vitest';
import { WASHERS } from '@/data/designer-washers';
import { homeDeliveryFrom, storeCondition } from './cartons';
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
import { applianceFitsHere, washerLoads } from './appliance-products';

const room = createRoomDesign({
  roomType: 'lazienka',
  heightM: 2.6,
  widthM: 2.2,
  lengthM: 2.6,
  withStarterLayout: true,
});
const item = room.items.find((x) => x.kind === 'washer')!;
const now = Date.parse('2027-01-02T17:00:00Z');
const destination = { postcode: '00-002', now, pickup: false, shareTools: false };
const bySku = (sku: string) => WASHERS.find((x) => x.sku === sku)!;
const bind = (c: FixtureCard) =>
  ({
    type: 'bindModel',
    id: item.id,
    model: candidateForCard(c).model,
    widthM: c.widthCm / 100,
    depthM: c.depthCm / 100,
    heightM: c.heightCm / 100,
  }) as const;

describe('pralki wolnostojące', () => {
  it('każda karta daje gotowy model, zdjęcie, sztukę i cenę w dziale Pralki', () => {
    const entries = localDepartment().filter((e) => e.group === 'bath' && e.section === 'Pralki');
    expect(new Set(WASHERS.map((c) => c.sku)).size).toBe(WASHERS.length);
    expect(washerLoads).toEqual([6, 7, 8, 9]);
    for (const c of WASHERS) {
      expect(identifiedFixture('washer', c.sourceUrl)).toBe(c);
      expect(entries.find((e) => e.good.url === c.sourceUrl)?.good).toMatchObject({
        name: c.name,
        image: c.image,
        price: c.value,
        unit: 'szt.',
      });
      expect(c.image).toMatch(/^https:\/\/(media\.adeo\.com|media2\.castorama\.pl)\//);
      expect(c.value).toBeGreaterThan(0);
      expect(searchLocalGoods(c.sku).some((g) => g.url === c.sourceUrl)).toBe(true);
    }
  });

  it('uwzględnia pisownię 7kg i 7 kg, kolor, obroty i producenta w obu wyszukiwarkach', () => {
    for (const query of ['pralki slim 7kg', 'pralka slim 7 kg', 'pralkę slim 7 kg 1200 obr/min']) {
      const skus = ['74258405', '8690842670428'];
      expect(
        furnitureMatches('washer', query)
          .map((c) => c.sku)
          .sort()
      ).toEqual(skus);
      expect(
        searchLocalGoods(query)
          .map((g) => g.url)
          .sort()
      ).toEqual(skus.map((s) => bySku(s).sourceUrl).sort());
    }
    expect(furnitureMatches('washer', 'pralka czarna 8 kg')).toEqual([bySku('98729130')]);
    expect(
      furnitureMatches('washer', 'pralka 8kg', 'castorama')
        .map((c) => c.sku)
        .sort()
    ).toEqual(['4242005531820', '8059019093895', '8059019097367', '8059019117805', '8806095210384']);
    expect(furnitureMatches('washer', 'pralka Bosch 6 kg')).toEqual([]);
    expect(furnitureMatches('washer', 'pralka ładowana od góry')).toEqual([]);
  });

  it('dla pralek Beko uwzględnia pełną głębokość z drzwiczkami i zachowuje starszy obrys', () => {
    for (const sku of ['93554188', '93554189', '93554190', '8690842670428']) {
      const c = bySku(sku);
      expect(c.depthCm).toBe(49.6);
      expect(c.washer.fullDepth).toBe(true);
      const old = {
        ...item,
        rotationDeg: 0,
        x: 1,
        y: 0.235,
        model: candidateForCard(c).model,
        depthM: 0.468,
      };
      const design = { ...room, items: [old] };
      expect(applianceFitsHere(design, old, c)).toBe(false);
      expect(applianceFitsHere(design, { ...old, y: 0.25 }, c)).toBe(true);
      expect(old.depthM).toBe(0.468);
    }
  });

  it('sprawdza obrys bez przesuwania, obrotu i zmiany wymiarów', () => {
    const deep = bySku('70759167');
    const slim = bySku('8690842670428');
    expect(applianceFitsHere(room, item, deep)).toBe(false);
    expect(applianceFitsHere(room, item, slim)).toBe(true);
    expect(applianceFitsHere(room, { ...item, rotationDeg: 90 }, deep)).toBe(false);
    expect(applianceFitsHere({ ...room, heightM: 0.8 }, item, slim)).toBe(false);
    expect(applianceFitsHere({ ...room, items: [item, { ...item, id: 'other' }] }, item, slim)).toBe(false);
    for (const card of WASHERS.filter((c) => applianceFitsHere(room, item, c))) {
      const next = checkFit(room, item, [card.widthCm, card.depthCm, card.heightCm].map(String));
      expect(next).toMatchObject({
        state: 'placed',
        placed: { x: item.x, y: item.y, rotationDeg: item.rotationDeg },
      });
    }
    const saved = { ...item, model: candidateForCard(slim).model, widthM: 0.8 };
    expect(applianceFitsHere({ ...room, items: [saved] }, saved, slim)).toBe(false);
  });

  it('zastępuje ogólną pralkę, zachowuje model po cofnięciu, ponowieniu i odczycie, liczy zakup tylko raz', () => {
    for (const c of [bySku('98729130'), bySku('8690842670428')]) {
      const added = reduceEditor(createEditorState(room), bind(c));
      const undo = reduceEditor(added, { type: 'undo' });
      expect(currentDesign(undo).items).toEqual(room.items);
      const restored = parseDesign(serializeDesign(currentDesign(reduceEditor(undo, { type: 'redo' }))))!;
      expect(restored.items).toHaveLength(room.items.length);
      expect(restored.items.find((i) => i.id === item.id)).toMatchObject({
        x: item.x,
        y: item.y,
        rotationDeg: item.rotationDeg,
        widthM: c.widthCm / 100,
        depthM: c.depthCm / 100,
        model: { url: c.sourceUrl, price: c.value, image: c.image },
      });
      const line = estimateRoomCost(restored).lines.find((l) => l.id === item.id)!;
      expect(line.totalPLN).toBe(c.value);
      expect(line.note).toContain(c.washer.kg + ' kg · ' + c.washer.rpm + ' obr./min');
      const orders = buildOrders([restored], destination, [], [], now);
      const products = orders.orders.flatMap((o) => o.lines).filter((l) => l.sku === c.sku);
      expect(products).toMatchObject([{ quantity: 1, amount: c.value * 100 }]);
      const own = buildOrders([{ ...restored, ownedItemIds: [item.id] }], destination, [], [], now);
      expect(own.orders.flatMap((o) => o.lines).some((l) => l.sku === c.sku)).toBe(false);
    }
  });

  it('pokazuje różnicę w kosztach pokoju i nie przenosi flagi mam już na nowy model', () => {
    for (const c of [bySku('76593303'), bySku('98729130')]) {
      for (const owned of [false, true]) {
        const design = {
          ...room,
          ownedItemIds: owned ? [item.id] : [],
          priceOverrides: { [item.id]: 1399.2 },
        };
        const diff = applianceChange(design, item, c, c.value)!;
        const changed = currentDesign(reduceEditor(createEditorState(design), bind(c)));
        expect(changed.ownedItemIds).not.toContain(item.id);
        expect(diff.delta).toBeCloseTo(c.value - (owned ? 0 : 1399.2), 2);
        expect(estimateRoomCost(changed).totalPLN - estimateRoomCost(design).totalPLN).toBeCloseTo(
          diff.delta,
          2
        );
      }
    }
  });

  it('przenosi z zakupów tylko jedną sztukę z jej ceną i statusem, także po zmianie ceny', () => {
    const c = bySku('98729130');
    const good = searchLocalGoods(c.sku)[0];
    for (const owned of [true, false]) {
      for (const quantity of [1, 2]) {
        const design = {
          ...room,
          goods: [{ ...good, quantity }],
          priceOverrides: { [good.id]: 1599.29 },
          ownedItemIds: owned ? [good.id] : [],
        };
        const offer = applianceOffer(design, item, c);
        expect(offer).toMatchObject({ price: 1599.29, manual: true, owned });
        const action = bind(c);
        const price = offer.price! - 0.05;
        const diff = applianceChange(design, item, c, price)!;
        const added = reduceEditor(createEditorState(design), {
          ...action,
          model: { ...action.model, price, fetchedAt: undefined },
        });
        const changed = parseDesign(serializeDesign(currentDesign(added)))!;
        expect(changed.goods?.[0]?.quantity ?? 0).toBe(quantity - 1);
        expect(changed.ownedItemIds?.includes(item.id) ?? false).toBe(owned);
        expect(changed.ownedItemIds?.includes(good.id) ?? false).toBe(owned && quantity === 2);
        expect(changed.priceOverrides?.[good.id]).toBe(quantity === 2 ? 1599.29 : undefined);
        expect(diff.owned).toBe(owned);
        expect(diff.delta).toBe(owned ? -1399 : -1399.05);
        expect(estimateRoomCost(changed).totalPLN - estimateRoomCost(design).totalPLN).toBeCloseTo(
          diff.delta,
          2
        );
        expect(currentDesign(reduceEditor(added, { type: 'undo' })).goods).toEqual(design.goods);
        expect(applianceOffer(changed, changed.items.find((i) => i.id === item.id)!, c)).toMatchObject({
          price: 1599.24,
          manual: true,
          owned,
          saved: true,
        });
      }
    }
  });

  it('dodanie drugiej pralki i zastąpienie istniejącej dają różne, zgodne z zapisem kwoty', () => {
    const draft = { ...item, id: 'another-washer' };
    const old = currentDesign(reduceEditor(createEditorState(room), bind(bySku('98729130'))));
    const card = bySku('8690842670428');
    for (const replaceId of [undefined, item.id]) {
      const preview = applianceChange(old, draft, card, card.value, replaceId)!;
      const after = currentDesign(
        reduceEditor(createEditorState(old), { ...bind(card), id: draft.id, draft, replaceId, wall: 'auto' })
      );
      expect(after.items.length).toBe(old.items.length + (replaceId ? 0 : 1));
      expect(preview.delta).toBe(replaceId ? -291 : 1688);
      expect(estimateRoomCost(after).totalPLN - estimateRoomCost(old).totalPLN).toBeCloseTo(preview.delta, 2);
    }
  });

  it('zachowuje ułamkową liczbę sztuk do poprawienia na liście', () => {
    const c = bySku('8690842670428');
    const good = searchLocalGoods(c.sku)[0];
    const design = { ...room, goods: [{ ...good, quantity: 0.5 }] };
    expect(applianceChange(design, item, c, c.value)).toBeUndefined();
    const before = createEditorState(design);
    expect(reduceEditor(before, bind(c))).toBe(before);
  });

  it('stawka minimalna wygasa i pozostaje poza sumą z dostawą', () => {
    for (const card of WASHERS) {
      expect(quoteModel(card, card.value, destination).deliveredTotal).toBe(
        card.washer.freeShipping ? card.value : undefined
      );
      const from = homeDeliveryFrom(card.sourceUrl, undefined, now);
      if (card.store === 'leroymerlin') {
        expect(from?.value).toBe(99);
        expect(storeCondition(card.sourceUrl, now)).toContain('Wysyłka od 99,00 zł');
        expect(homeDeliveryFrom(card.sourceUrl, 'Partner', now)).toBeUndefined();
        expect(homeDeliveryFrom(card.sourceUrl, undefined, Date.parse('2027-02-02'))).toBeUndefined();
      } else expect(from).toBeUndefined();
    }
  });
});
