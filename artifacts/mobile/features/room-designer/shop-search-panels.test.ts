import { describe, it, expect, vi } from 'vitest';
import { stagedIndex, prepareIndexes } from './staged-index';
import { searchLocalGoods, filterDepartment, localDepartment } from './shop-browser';
import { supplementalHits } from './local-shop';
import { createRoomDesign } from './factory';
import { purchaseSurface, previewPurchase, missingPanelPrice } from './plan-purchase';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { estimateRoomCost } from './room-cost';
import { parseDesign, serializeDesign } from './serialize';

describe('Przygotowanie indeksu podczas pisania', () => {
  it('łączy porcje pracy z odczytem synchronicznym i nie przelicza gotowych danych', () => {
    const build = vi.fn(function* () {
      yield;
      yield;
      return 42;
    });
    const index = stagedIndex(build);
    expect(index.ready()).toBe(false);
    expect(index.step()).toBe(false);
    expect(index.read()).toBe(42);
    expect(index.step()).toBe(true);
    expect(index.read()).toBe(42);
    expect(index.ready()).toBe(true);
    expect(build).toHaveBeenCalledTimes(1);
  });
  it('po zmianie zapytania wznawia pozostałe partie bez wywołania starego ekranu', () => {
    vi.useFakeTimers();
    try {
      const first = vi.fn(),
        last = vi.fn();
      const parts: number[] = [];
      const index = stagedIndex(function* () {
        parts.push(1);
        yield;
        parts.push(2);
        return 3;
      });
      index.step();
      const stop = prepareIndexes([index], first);
      stop();
      vi.runAllTimers();
      expect(parts).toEqual([1]);
      prepareIndexes([index], last);
      vi.runAllTimers();
      expect(parts).toEqual([1, 2]);
      expect(first).not.toHaveBeenCalled();
      expect(last).toHaveBeenCalledTimes(1);
      expect(index.read()).toBe(3);
    } finally {
      vi.useRealTimers();
    }
  });
  it('po przerwaniu odczytu błędem nie zapamiętuje niepełnej wartości', () => {
    let fail = true;
    const index = stagedIndex(function* () {
      yield;
      if (fail) throw Error('przerwa');
      return 0;
    });
    expect(() => index.read()).toThrow('przerwa');
    expect(index.ready()).toBe(false);
    fail = false;
    expect(index.read()).toBe(0);
    expect(index.ready()).toBe(true);
  });
});

const bath = () => createRoomDesign({ roomType: 'lazienka', withStarterLayout: true });
const black = () =>
  searchLocalGoods('5905952304563').find((g) => g.id.endsWith('s-line-2650-x-122-x-12-mm-black-vox'))!;
const request = () => ({ id: black().id, panel: black() });

describe('Od wyszukania lameli do obmiaru w łazience', () => {
  it('znajduje te same modele w trzech źródłach, także bez polskich znaków', () => {
    const q = 'lamele do łazienki';
    const goods = searchLocalGoods(q);
    const ids = goods.map((g) => g.id).sort();
    expect(ids).toHaveLength(40);
    expect(new Set(ids.map((id) => id.split(':')[1])).size).toBe(4);
    expect(goods.filter((g) => g.price != null)).toHaveLength(33);
    expect(searchLocalGoods('Brico lamele do lazienki')).toHaveLength(7);
    expect(searchLocalGoods('czarne lamele do lazienki')).toHaveLength(9);
    expect(searchLocalGoods('lamele pod prysznic')).toEqual([]);
    expect(
      supplementalHits(q)
        .map((g) => 'store:' + g.store + ':' + g.sku)
        .sort()
    ).toEqual(ids);
    const walls = (picker: boolean) =>
      filterDepartment(localDepartment(undefined, 'lazienka', false, picker), 'walls', q, '', false, false)
        .items.map((x) => x.good.id)
        .sort();
    expect(walls(true)).toEqual(ids);
    expect(walls(false)).toEqual([]);
  }, 15000);
  it('odrzuca podmienioną kartę, inną jednostkę, rzecz posiadaną i niewłaściwy pokój', () => {
    const room = bath(),
      panel = black(),
      r = request();
    expect(purchaseSurface(room, { ...r, id: 'store:leroymerlin:85233536' })).toBeUndefined();
    expect(
      purchaseSurface(room, { ...r, panel: { ...panel, url: searchLocalGoods('5600275')[0].url } })
    ).toBeUndefined();
    expect(purchaseSurface(room, { ...r, panel: { ...panel, unit: 'opak.' } })).toBeUndefined();
    expect(purchaseSurface({ ...room, ownedItemIds: [r.id] }, r)).toBeUndefined();
    expect(purchaseSurface({ ...room, roomType: 'salon' }, r)).toBeUndefined();
  });
  it('pozwala wybrać pojedynczą ścianę i zapisać ilość bez ceny, ze wspólnym klejem', () => {
    const room = bath();
    const p = purchaseSurface(room, request())!;
    expect(p.fromCatalog).toBe(true);
    expect(p.targets).toEqual(['wall']);
    expect(missingPanelPrice(room, p)).toBe(true);
    expect(previewPurchase(room, p, 'floor', 'east')).toBeUndefined();
    for (const side of ['all', 'north', 'west'] as const)
      expect(previewPurchase(room, p, 'wall', side)?.error).toBeTruthy();
    expect(previewPurchase(room, p, 'wall', 'east')).toMatchObject({
      qty: { packages: 19, totalPLN: null },
      glue: { quantity: 5 },
    });
    for (const basis of ['pack', 'm2'] as const)
      expect(
        previewPurchase(room, p, 'wall', 'east', undefined, { basis, value: '72,50' })?.error
      ).toBeTruthy();
    for (const value of ['0', '49.990', '-8', '9999999', 'abc'])
      expect(
        previewPurchase(room, p, 'wall', 'east', undefined, { basis: 'piece', value })?.error
      ).toBeTruthy();
  });
  it('zachowuje własną cenę za sztukę po zapisie i nie powiela pozycji', () => {
    const room = bath(),
      r = request();
    const p = purchaseSurface(room, r)!;
    const preview = previewPurchase(room, p, 'wall', 'east', undefined, { basis: 'piece', value: '72,50' });
    if (!preview?.action) throw Error('Brak obmiaru');
    expect(preview.qty.totalPLN).toBe(1377.5);
    const changed = currentDesign(reduceEditor(createEditorState(room), preview.action));
    const saved = parseDesign(serializeDesign(changed))!;
    expect(saved.goods?.some((g) => g.id === r.id)).toBeFalsy();
    const lines = estimateRoomCost(saved).lines.filter((l) => l.url === r.panel.url);
    expect(lines).toMatchObject([{ quantity: 19, totalPLN: 1377.5 }]);
    const second = purchaseSurface(saved, r)!;
    expect(second.price).toBe(72.5);
    expect(missingPanelPrice(saved, second)).toBe(false);
    expect(previewPurchase(saved, second, 'wall', 'south')?.qty?.unitPricePLN).toBe(72.5);
    expect(black().price).toBeUndefined();
  });
  it('jeżeli materiał jest na liście, stosuje zapisaną cenę i ilość do wymiany', () => {
    const r = request();
    const room = { ...bath(), goods: [{ ...r.panel, quantity: 8, price: 61 }] };
    const p = purchaseSurface(room, r)!;
    expect(p.fromCatalog).toBeFalsy();
    expect(p.price).toBe(61);
    expect(p.good.quantity).toBe(8);
    expect(previewPurchase(room, p, 'wall', 'east')).toMatchObject({ qty: { packages: 19, totalPLN: 1159 } });
  });
});
