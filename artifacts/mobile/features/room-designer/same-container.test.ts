import { describe, it, expect } from 'vitest';
import { sameContainer } from './same-container';
import { parseDesign, serializeDesign } from './serialize';
import { supplyOffer } from './supply-range';
import { compareBaskets } from './basket-comparison';
import { basketOptions, basketByKey } from './basket-options';
import { buildOrders, shoppingText } from './room-orders';
import { createRoomDesign } from './factory';
import { FINISH_CATALOG } from './finish-catalog';
import { matchingPack, packAlternative } from './pack-alternative';
import { localDepartment, searchLocalGoods } from './shop-browser';
import { alternativePurchase, barcode, cheaperPurchase, comparableOffer, roomComparison } from './local-shop';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import type { RoomDesign } from '@/types/room-designer';
const room = (id: string) => ({
  ...createRoomDesign({ roomType: 'pokoj', heightM: 2.6, widthM: 3, lengthM: 3, withStarterLayout: false }),
  items: [],
  openings: [],
  id,
  name: 'Pokój ' + id,
});
const bath = (id: string) => ({
  ...createRoomDesign({
    roomType: 'lazienka',
    heightM: 2.6,
    widthM: 2.2,
    lengthM: 2.6,
    withStarterLayout: false,
  }),
  items: [],
  openings: [],
  id,
  name: 'Łazienka ' + id,
});
const now = Date.parse('2027-01-02T12:30:00Z');
const settings = { postcode: '30-001', pickup: false, shareTools: false };
const card = (ean: string, brico: boolean, n = 1) => ({
  ...searchLocalGoods(ean, brico ? 'bricomarche' : 'castorama')[0]!,
  quantity: n,
});
const panel = (ean: string, brico = true) =>
  FINISH_CATALOG.find((p) => p.packEan === ean && p.sourceUrl.includes(brico ? 'bricomarche' : 'castorama'))!;
const m = card('5905400514506', true, 2),
  s = card('5905400277180', false, 2),
  tool = card('5035048546925', true);
const a: RoomDesign = { ...room('a'), goods: [m, s] },
  b: RoomDesign = { ...room('b'), goods: [m, s] };
const setWall = (d: RoomDesign, materialId: string) =>
  currentDesign(reduceEditor(createEditorState(d), { type: 'setWallMaterial', wall: 'east', materialId }));

describe('Różne oznaczenia jednej sztuki w dwóch sklepach', () => {
  it('obejmuje tylko sprawdzone pary i zachowuje jednostki sklepów', () => {
    const pairs = localDepartment('bricomarche').flatMap(({ good }) => {
      const quote = comparableOffer(good, good.price);
      return quote ? [{ good, quote }] : [];
    });
    const containers = pairs.filter((p) => p.quote.content);
    expect(containers).toHaveLength(35);
    expect(pairs.filter((p) => p.good.unit === 'pusz.')).toHaveLength(3);
    expect(pairs.filter((p) => !supplyOffer(p.good.url) && !supplyOffer(p.quote.url))).toHaveLength(74);
    for (const { good, quote } of containers) {
      expect(good.unit).toBe('opak.');
      expect(quote.unit).toBe('szt.');
      const alt = alternativePurchase(room('x'), good)!;
      expect(alt).toMatchObject({
        url: quote.url,
        price: quote.amount,
        unit: 'szt.',
        quantity: good.quantity,
      });
      expect(barcode(alt.url)).toBe(barcode(good.url));
      expect(comparableOffer(alt, alt.price)).toMatchObject({
        unit: 'opak.',
        content: quote.content,
        url: good.url,
      });
      expect(alternativePurchase(room('x'), alt)).toMatchObject({
        id: good.id,
        unit: 'opak.',
        price: good.price,
      });
    }
  }, 16000);
  it('odrzuca wielopak, złą masę, jednostkę, niepewny kod i inną kartę', () => {
    const bb = { name: m.name, url: m.url!, unit: m.unit, ean: barcode(m.url) };
    const other = card('5905400514506', false);
    const cc = { name: other.name, url: other.url!, unit: other.unit, ean: barcode(other.url) };
    expect(sameContainer(bb, cc)).toBe('15 kg');
    for (const patch of [
      { name: bb.name + ' + 5 kg' },
      { name: '2 × ' + bb.name },
      { name: 'zestaw ' + bb.name },
      { name: bb.name.replace('kg', 'l') },
      { unit: 'szt.' },
      { url: cc.url },
      { ean: '5905400514490' },
      { ean: undefined },
    ])
      expect(sameContainer({ ...bb, ...patch }, cc)).toBeUndefined();
    for (const patch of [
      { id: other.id },
      { name: '2 x ' + m.name },
      { packM2: 1 },
      { kind: 'tool' as const },
      { unit: 'szt.' },
      { store: 'Bricomarché · 31.12.2026' },
    ])
      expect(comparableOffer({ ...m, ...patch }, m.price)).toBeUndefined();
    expect(comparableOffer(m, 1)).toBeUndefined();
    expect(comparableOffer(card('4003992570830', true), 108.5)).toBeUndefined();
  });
  it('zmienia sklep bez zmiany liczby pojemników, pozwala cofnąć i zachowuje stawki wczytanej listy', () => {
    const cheaper = cheaperPurchase(a, m)!;
    expect(cheaper).toMatchObject({ quantity: 2, unit: 'szt.', price: 278 });
    expect(roomComparison(a, m)).toMatchObject({ count: 2, content: '15 kg', delta: -39 });
    const state = reduceEditor(createEditorState(a), { type: 'setGood', good: cheaper, replaceId: m.id });
    const saved = parseDesign(serializeDesign(currentDesign(state)))!;
    expect(saved.goods?.find((g) => g.id === cheaper.id)).toMatchObject({
      quantity: 2,
      unit: 'szt.',
      price: 278,
    });
    expect(currentDesign(reduceEditor(state, { type: 'undo' })).goods).toEqual(a.goods);
    for (const room of [
      { ...a, priceOverrides: { [m.id]: 317 } },
      { ...a, ownedItemIds: [cheaper.id] },
      { ...a, goods: [m, cheaper] },
    ])
      expect(alternativePurchase(room, m)).toBeUndefined();
    expect(roomComparison({ ...a, goods: [m, cheaper] }, m)).toBeUndefined();
  });
  it('łączy trzy pary lameli jedynie po zgodnych wymiarach i kodzie, zachowuje ograniczenia łazienki', () => {
    for (const ean of ['5905952270486', '5905952304563', '5905952306604']) {
      const one = panel(ean),
        two = panel(ean, false);
      expect(matchingPack(one, two)).toBe(true);
      for (const props of [
        { tileWM: 0.123 },
        { piecesPerPack: 2 },
        { soldByPiece: false },
        { tileHM: 2.55 },
        { otherEan: ean },
        { packEan: '5905952306680' },
        { sourceUrl: one.sourceUrl },
        { roll: true as never },
      ])
        expect(matchingPack(one, { ...two, ...props })).toBe(false);
      const d = setWall(bath('q'), one.id);
      expect(packAlternative(d, one, 'wall', 'east')?.delta).toBeUndefined();
      const quote = packAlternative({ ...d, priceOverrides: { [one.id]: 72.5 } }, one, 'wall', 'east', {
        ...settings,
        now,
      })!;
      expect(quote.line).toMatchObject({ quantity: 19, totalPLN: 1519.62 });
      expect(quote.delta).toBe(142.12);
      expect(quote.shippedDelta).toBeUndefined();
      expect(quote.preview.wallMaterialOverrides?.east).toBe(two.id);
      expect(packAlternative(d, one, 'wall', 'all')).toBeUndefined();
      expect(packAlternative(d, one, 'wall', 'north')).toBeUndefined();
      expect(packAlternative(d, one, 'floor', 'east')).toBeUndefined();
      expect(packAlternative(quote.preview, two, 'wall', 'east')?.line.unitPricePLN).toBe(72.5);
    }
  });
});

describe('Wspólny koszyk wybranych pomieszczeń', () => {
  it('porównuje wszystkie pary na dwóch listach i chroni odhaczoną ilość', () => {
    const cards = new Map(localDepartment('castorama').map(({ good }) => [good.url, good]));
    const one = room('1'),
      two = room('2');
    let tested = 0;
    for (const { good } of localDepartment('bricomarche')) {
      const offer = comparableOffer(good, good.price);
      if (!offer || supplyOffer(good.url) || supplyOffer(offer.url)) continue;
      const twin = cards.get(offer.url)!;
      expect(twin).toBeDefined();
      for (const quantity of [1, 3]) {
        for (const shareTools of [false, true]) {
          const prefs = { ...settings, shareTools };
          const x = { ...one, goods: [{ ...good, quantity }] };
          const y = { ...two, goods: [{ ...twin, quantity: 2 }] };
          // Independent oracle, without relying on the proposed substitutions.
          const totals = [good, twin].flatMap((first) =>
            [good, twin].map(
              (second) =>
                buildOrders(
                  [
                    { ...one, goods: [{ ...first, quantity }] },
                    { ...two, goods: [{ ...second, quantity: 2 }] },
                  ],
                  prefs,
                  [],
                  [],
                  now
                ).total
            )
          );
          const q = compareBaskets(x, prefs, now, undefined, [y]);
          expect(q.products.cart.total, good.name).toBe(Math.min(...totals));
          const key = q.base.cart.lines.find((l) => l.url === twin.url)!.key;
          const history = { items: [], prices: {}, checked: [key] };
          const paid = compareBaskets(x, prefs, now, history, [y]).products.cart;
          expect(paid.completed).toBe(1);
          expect(paid.lines.some((l) => l.url === twin.url && l.done && l.key === key)).toBe(true);
          tested++;
        }
      }
    }
    expect(tested).toBe(296);
  }, 30000);
  it('znajduje najtańsze produkty dla dwóch pokoi i odpowiada wyczerpującemu sprawdzeniu wariantów', () => {
    const original = JSON.stringify([a, b]);
    const q = compareBaskets(a, settings, now, undefined, [b]);
    const all = basketOptions(a).flatMap((x) =>
      basketOptions(b).map((y) => buildOrders([x.design, y.design], settings, [], [], now))
    );
    expect(q.count).toBe(all.length);
    expect(q.limited).toBe(false);
    expect(q.products.cart.total).toBe(Math.min(...all.map((x) => x.total)));
    expect(q.shops.count).toBe(1);
    expect(q.base.cart.total - q.products.cart.total).toBe(17196);
    expect(q.products.cart.lines.filter((l) => barcode(l.url) === '5905400514506')).toMatchObject([
      { quantity: 4, amount: 111200, unit: 'szt.' },
    ]);
    expect(q.products.cart.lines.filter((l) => barcode(l.url) === '5905400277180')).toMatchObject([
      { quantity: 4, amount: 18396, unit: 'opak.' },
    ]);
    expect(q.delivered).toBeUndefined();
    expect(q.known).toBe(0);
    expect(basketByKey(a, q.products.key)).toBeUndefined();
    expect(JSON.stringify([a, b])).toBe(original);
    expect(shoppingText(q.products.cart, settings)).not.toContain('30-001');
  });
  it('nie dubluje jednego pomieszczenia lub wariantu i korzysta z bieżącej wersji w edytorze', () => {
    const q = compareBaskets(a, settings, now, undefined, [
      { ...a, goods: [] },
      { ...b, id: 'old', variantGroupId: a.id },
      b,
      { ...b, id: 'new', variantGroupId: b.id },
    ]);
    expect(q.base.cart.rooms.map((d) => d.id).sort()).toEqual(['a', 'new']);
    expect(q.base.cart.rooms.find((d) => d.id === a.id)).toBe(a);
  });
  it('szanuje zaznaczenia, obce ceny i ręczne ilości, zachowując pozostałe oszczędności', () => {
    const base = buildOrders([a, b], settings, [], [], now);
    const paid = base.lines.find((l) => l.url === m.url)!;
    const q = compareBaskets(a, settings, now, { checked: [paid.key], items: [], prices: {} }, [b]);
    expect(q.products.cart.completed).toBe(1);
    expect(q.base.cart.total - q.products.cart.total).toBe(1596);
    expect(q.products.changes.every((c) => c.code === '5905400277180')).toBe(true);
    const full = compareBaskets(
      a,
      settings,
      now,
      { checked: base.lines.map((l) => l.key), items: [], prices: {} },
      [b]
    );
    expect(full.count).toBe(1);
    expect(full.known).toBe(0);
    const edited = { ...b, priceOverrides: { [m.id]: 18 } };
    const keep = compareBaskets(a, settings, now, undefined, [edited]);
    expect(keep.products.cart.rooms.find((d) => d.id === b.id)?.priceOverrides?.[m.id]).toBe(18);
    expect(keep.products.cart.lines.filter((l) => l.url === m.url)).toHaveLength(2);
  });
  it('współdzieli tylko te same narzędzia i przelicza zakup po zmianie sprzedawcy', () => {
    const x = { ...a, goods: [tool] },
      y = { ...b, goods: [tool] };
    const q = compareBaskets(x, { ...settings, shareTools: true }, now, undefined, [y]);
    const normal = compareBaskets(x, settings, now, undefined, [y]);
    const first = q.products.cart.lines.find((l) => l.sharedTool)!;
    expect(first).toMatchObject({ quantity: 1, separate: 2, store: 'castorama' });
    expect(normal.products.cart.total - q.products.cart.total).toBe(first.amount);
    expect(q.products.changes).toHaveLength(2);
    expect(q.base.cart.total - q.products.cart.total).toBe(8900);
    expect(shoppingText(q.products.cart, { ...settings, shareTools: true })).toContain('Wspólne narzędzie');
  });
  it('po odhaczeniu zakupów liczy rzeczywiste wspólne worki i jedną dostawę do dwóch łazienek', () => {
    const x = bath('one'),
      y = bath('two');
    const cart = buildOrders([x, y], settings, [], [], now);
    const checked = cart.lines
      .filter((l) => !l.parts.some((p) => p.lineId.startsWith('supply-adhesive')))
      .map((l) => l.key);
    const history = { items: [], prices: {}, checked };
    const q = compareBaskets(x, settings, now, history, [y]);
    expect(q).toMatchObject({ known: 1, count: 16, limited: false });
    expect(q.delivered?.cart).toMatchObject({
      total: 16297,
      shipping: 4500,
      final: 20797,
      completed: checked.length,
    });
    expect(q.products.cart.final).toBeUndefined();
    const country = compareBaskets(x, { ...settings, postcode: '00-002' }, now, history, [y]);
    expect(country.delivered?.cart).toMatchObject({ total: 16297, shipping: 11900, final: 28197 });
    expect(compareBaskets(x, settings, Date.parse('2028-01-01'), history, [y]).known).toBe(0);
  }, 25000);
  it('zachowuje pełne porównanie trzech pokoi po odhaczeniu zakupów poza klejem', () => {
    const rooms = [bath('m'), bath('s'), bath('t')];
    const cart = buildOrders(rooms, settings, [], [], now);
    const checked = cart.lines
      .filter((l) => !l.parts.some((p) => p.lineId.startsWith('supply-adhesive')))
      .map((l) => l.key);
    const q = compareBaskets(rooms[0], settings, now, { items: [], prices: {}, checked }, rooms.slice(1));
    expect(q.limited).toBe(false);
    expect(q.count).toBe(64);
    expect(q.products.cart.completed).toBe(checked.length);
  });
  it('oznacza zakres ograniczony przy dużej liczbie wariantów', () => {
    const q = compareBaskets(bath('m'), settings, now, undefined, [bath('s'), bath('t')]);
    expect(q.limited).toBe(true);
    expect(q.count).toBeLessThanOrEqual(1024);
    expect(q.products.cart.total).toBeLessThanOrEqual(q.base.cart.total);
  }, 13000);
});
