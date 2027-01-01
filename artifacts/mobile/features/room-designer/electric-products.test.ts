import { describe, it, expect, vi } from 'vitest';
import { createPlacedItem, createRoomDesign } from './factory';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { deviceKind } from './electric-kind';
import { deviceChoices, deviceOffer } from './electric-products';
import { parseDesign, serializeDesign } from './serialize';
import { positionCopy, stackedWith } from './fixture-placement';
import { initialMount, mountLayout, mountLines, mountSegments } from './wall-mount';
import { estimateRoomCost } from './room-cost';
import { buildMaterialSuggestions } from './materials-bridge';
import { buildOrders } from './room-orders';
import { searchShops } from './products';
import { supplementalHits } from './local-shop';

const room = createRoomDesign({ roomType: 'lazienka', withStarterLayout: true });
const good = deviceChoices(room, 'outlet', 'hermetyczne GH 2Z')[0];
const sw = deviceChoices(room, 'light-switch', 'krzyżowy czarny')[0];
const p = createPlacedItem('outlet', 1.3, 1.1);
const mount = { segment: 'seg-2', left: '45,5', bottom: '125' };
const action = {
  type: 'bindModel' as const,
  id: p.id,
  draft: p,
  model: deviceOffer(room, good)!.model,
  mount,
  widthM: p.widthM,
  heightM: p.heightM,
  depthM: p.depthM,
};
const before = createEditorState({ ...room, showInstallations: false, goods: [{ ...good, quantity: 2 }] });
const state = reduceEditor(before, action);
const design = currentDesign(state);
const item = design.items.find((i) => i.id === p.id)!;

describe('Products assigned to electrical symbols', () => {
  it('finds photographed offers by everyday and retail names and keeps other parts in shopping only', () => {
    expect(good.price).toBe(15.99);
    expect(sw.price).toBe(24.99);
    expect(good.image).toMatch(/^https:/);
    expect(deviceChoices(room, 'outlet', 'gniazdko podwójne białe')).toContainEqual(good);
    expect(deviceChoices(room, 'light-switch', 'włącznik krzyżowy czarny')).toContainEqual(sw);
    expect(supplementalHits('gniazdko hermetyczne podwójne').some((h) => h.url === good.url)).toBe(true);
    for (const name of [
      'Łącznik żaluzjowy',
      'Ramka do włącznika',
      'Gniazdo siłowe',
      'Gniazdo podwójne meblowe',
      'Gniazdo pojedyncze RJ45',
      'Łącznik rur',
      'Wyłącznik nadprądowy',
      'Przedłużacz 3 gniazda',
      'Gniazdo antenowe',
    ])
      expect(deviceKind(name)).toBeUndefined();
  });
  it('merges online aliases once per cursor and does not lose a page', async () => {
    const base = {
      name: good.name,
      url: good.url,
      sku: good.id.split(':')[2],
      store: 'bricomarche',
      image: good.image,
    };
    const fetcher = vi.fn(async (url: string) => ({
      ok: true,
      json: async () => ({
        items: (url.includes('gniazdko') ? [5, 9] : [7, 9]).map((cursor) => ({ ...base, cursor })),
        after: 9,
        sources: [],
      }),
    }));
    vi.stubGlobal('fetch', fetcher);
    try {
      const page = await searchShops(
        'https://example.test/',
        'gniazdko',
        new AbortController().signal,
        'bricomarche',
        3
      );
      expect(page.items.map((x) => x.cursor)).toEqual([5, 7, 9]);
      expect(page.after).toBe(9);
      expect(fetcher).toHaveBeenCalledTimes(2);
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('honours centre coordinates looking at all four walls, recesses included', () => {
    const shell = { ...createRoomDesign({ roomType: 'pokoj', shape: 'niche' }), openings: [], items: [] };
    for (const wall of mountSegments(shell)) {
      const draft = { ...mount, segment: wall.id, left: '20' };
      const result = mountLayout(shell, p, draft)!;
      expect(result.error).toBeUndefined();
      expect(initialMount(shell, result.placed)).toEqual(draft);
    }
    expect(item.x).toBeCloseTo(2.145);
    expect(item.mountM).toBeCloseTo(1.19);
    expect(initialMount(design, item)).toEqual(mount);
  });
  it('blocks doors, windows, corners, ceiling, invalid values and selecting a switch on an outlet', () => {
    for (const part of [
      { left: '130' },
      { left: '130', segment: 'seg-0' },
      { bottom: '259' },
      { bottom: '1' },
      { left: '3' },
      { left: '?' },
    ])
      expect(reduceEditor(before, { ...action, mount: { ...mount, ...part } })).toBe(before);
    expect(reduceEditor(before, { ...action, model: deviceOffer(room, sw)!.model })).toBe(before);
    expect(reduceEditor(before, { ...action, mount: undefined })).toBe(before);
    expect(reduceEditor(state, { type: 'moveItem', id: item.id, x: 1.3, y: 2.17 })).toBe(state);
  });
  it('retains placement, SKU, price, photo and print coordinates when reopened', () => {
    const restored = parseDesign(serializeDesign(design))!;
    const point = restored.items.find((i) => i.id === p.id)!;
    expect(restored.showInstallations).toBe(true);
    expect(point.model).toMatchObject({
      name: good.name,
      url: good.url,
      price: good.price,
      image: good.image,
      fetchedAt: '2027-01-01',
    });
    expect(initialMount(restored, point)).toEqual(mount);
    expect(mountLines(restored).find((x) => x.name === good.name)?.details).toContain(
      '45,5 cm od lewej · 125 cm od podłogi'
    );
  });
  it('moves one unit from purchases, combines remaining pieces in the shared basket and undoes both changes', () => {
    expect(design.goods?.[0].quantity).toBe(1);
    const basket = buildOrders([design], { postcode: '', pickup: true, shareTools: false });
    expect(basket.lines.filter((x) => x.url === good.url)).toMatchObject([{ quantity: 2, amount: 3198 }]);
    expect(buildMaterialSuggestions(design).some((x) => x.materialId === 'designer-outlets')).toBe(false);
    const undone = currentDesign(reduceEditor(state, { type: 'undo' }));
    // Undo records a fresh revision for recovery and restores every other field.
    expect(undone.updatedAt >= currentDesign(before).updatedAt).toBe(true);
    expect(undone).toEqual({ ...currentDesign(before), updatedAt: undone.updatedAt });
    expect(
      estimateRoomCost({ ...design, showInstallations: false }).lines.find((x) => x.id === p.id)?.totalPLN
    ).toBe(15.99);
  });
  it('keeps entered prices separate from observations and clears the model without moving the symbol', () => {
    const offer = deviceOffer({ ...design, priceOverrides: { [good.id]: 13 } }, good)!;
    expect(offer.model.price).toBe(13);
    expect(offer.model.fetchedAt).toBeUndefined();
    expect(deviceOffer(design, good, item)?.move).toBe(false);
    const detached = currentDesign(reduceEditor(state, { type: 'unbindModel', id: item.id }));
    const point = detached.items.find((i) => i.id === item.id)!;
    expect(point.model).toBeUndefined();
    expect(initialMount(detached, point)).toEqual(mount);
    expect(buildMaterialSuggestions(detached).some((x) => x.materialId === 'designer-outlets')).toBe(true);
  });
  it('keeps already owned units out of the bill and counts a replacement as a new SKU', () => {
    const owned = reduceEditor(
      createEditorState({
        ...room,
        goods: [good],
        ownedItemIds: [good.id],
        priceOverrides: { [good.id]: 11 },
      }),
      action
    );
    const d = currentDesign(owned);
    expect(d.ownedItemIds).toEqual([p.id]);
    expect(d.priceOverrides?.[good.id]).toBeUndefined();
    expect(estimateRoomCost(d).lines.find((l) => l.id === p.id)?.totalPLN).toBe(0);
    const fresh = deviceChoices(room, 'outlet', 'USB')[0];
    const changed = currentDesign(
      reduceEditor(owned, { ...action, draft: undefined, model: deviceOffer(d, fresh, item)!.model })
    );
    expect(changed.ownedItemIds).not.toContain(p.id);
    expect(estimateRoomCost(changed).lines.find((l) => l.id === p.id)?.totalPLN).toBe(fresh.price);
  });
  it('detects overlapping symbols, lets the user select stacked points and copies beside them', () => {
    const second = createPlacedItem('light-switch', 1, 1);
    expect(mountLayout(design, second, mount)?.error).toMatch(/Gniazdko/);
    const higher = mountLayout(design, second, { ...mount, bottom: '145' })!;
    expect(higher.error).toBeUndefined();
    expect(stackedWith([...design.items, higher.placed], item)).toEqual([higher.placed]);
    const copy = positionCopy(design, item, 'copy')!;
    expect(copy.model?.url).toBe(good.url);
    expect(initialMount(design, copy).left).not.toBe(mount.left);
    expect(initialMount(design, copy).bottom).toBe(mount.bottom);
  });
});
