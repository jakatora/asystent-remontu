import { describe, it, expect } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { CARTONS } from '@/data/designer-cartons';
import type { ShoppingItem } from '@/types/domain';
import type { RoomDesign, RoomGood } from '@/types/room-designer';
import { createRoomDesign } from './factory';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { parseProductLink } from './product-link';
import { buildSurface } from './surface-input';
import { purchaseSurface, previewPurchase } from './plan-purchase';
import { cartonIssue } from './cartons';
import { browseHit, localDepartment, productActions } from './shop-browser';
import { shoppingCommands } from './sync-shopping';
import { shoppingLinesFromCost } from './cost-export';
import { buildOrders } from './room-orders';

function requireProduct(...args: Parameters<typeof buildSurface>) {
  const result = buildSurface(...args);
  if ('error' in result) throw Error(result.error);
  return result.product;
}
const ready =
  'https://www.leroymerlin.pl/produkty/gres-szkliwiony-marie-show-black-mat-59-8x119-8-gat-i-cersanit-78158486.html';
const wall =
  'https://www.leroymerlin.pl/produkty/gres-szkliwiony-hiszpanski-emigres-black-golden-lappato-59-6x119-5-gat-i-65964341.html';
const paper = 'https://www.bricomarche.pl/tapeta-winylowa-na-flizelinie-czarno-zloty-marmur';
const now = Date.parse('2027-01-01T10:00Z');
const cfg = { shareTools: false, pickup: false, postcode: '' };
const goodFor = (url: string) => ({ ...browseHit(parseProductLink(url)!), quantity: 2 });
const roomFor = (good: RoomGood): RoomDesign => ({
  ...createRoomDesign({
    roomType: 'lazienka',
    lengthM: 3.2,
    widthM: 2.2,
    heightM: 2.6,
    withStarterLayout: true,
  }),
  goods: [good],
  id: 'one',
  projectId: 'project',
});
const g = goodFor(ready);
const before = roomFor(g);
const saved = purchaseSurface(before, { id: g.id })!;
function measured(room = before) {
  const change = previewPurchase(room, purchaseSurface(room, { id: g.id })!, 'floor', 'all')!;
  if (!change.action) throw Error(change.error);
  return reduceEditor(createEditorState(room), change.action);
}
const after = currentDesign(measured());
const key = 'designer:one:designer-cost-' + g.id;
const paid: ShoppingItem = {
  id: 'row',
  name: g.name,
  materialId: key,
  projectId: 'project',
  unit: g.unit,
  quantity: 2,
  estimatedPrice: 345.78,
  owned: false,
  purchased: true,
  itemType: 'material',
  tier: 'standard',
  createdAt: '2027-01-01',
};
const orders = (room: RoomDesign, row: Partial<ShoppingItem>) =>
  buildOrders([room], cfg, [{ ...paid, ...row }], [], now).lines.find((l) => l.sku === '78158486');

describe('Moving purchases onto a plan', () => {
  it('shows the same reserve, carton price and total as the saved plan and restores the original on undo', () => {
    expect(previewPurchase(before, saved, 'floor', 'all')?.qty).toMatchObject({
      areaM2: 7.04,
      packages: 6,
      totalPLN: 1037.34,
    });
    const room = { ...before, priceOverrides: { [g.id]: 165 } };
    const state = measured(room);
    expect(currentDesign(state).goods).toEqual([]);
    expect(
      shoppingLinesFromCost(currentDesign(state)).find((l) => l.name.includes('MARIE SHOW'))
    ).toMatchObject({ quantity: 6, unitPrice: 165, estimatedPrice: 990 });
    const undo = reduceEditor(state, { type: 'undo' });
    expect(currentDesign(undo)).toEqual({ ...room, updatedAt: expect.any(String) });
    expect(currentDesign(reduceEditor(undo, { type: 'redo' }))).toEqual({
      ...currentDesign(state),
      updatedAt: expect.any(String),
    });
  });
  it.each(['castorama', 'leroymerlin', 'merkurymarket'] as const)(
    'pools both surfaces in a single line for %s',
    (shop) => {
      const { good, finish } = localDepartment(shop, 'lazienka', true).find(
        (e) => e.finish?.appliesTo === 'both' && e.good.unit === 'opak.'
      )!;
      const room = roomFor(good);
      const selection = purchaseSurface(room, { id: good.id })!;
      expect(selection.targets).toEqual(['floor', 'wall']);
      const state = reduceEditor(
        createEditorState(room),
        previewPurchase(room, selection, 'floor', 'all')!.action!
      );
      const next = currentDesign(
        reduceEditor(state, { type: 'setWallMaterial', materialId: finish!.id, wall: 'east' })
      );
      expect(
        shoppingLinesFromCost(next).filter((l) => l.alternateId === 'designer-cost-' + good.id)
      ).toHaveLength(1);
    }
  );
  it('requires an exact SKU, a material and a purchase still present in the room', () => {
    for (const room of [
      after,
      { ...before, ownedItemIds: [g.id] },
      roomFor({ ...g, url: wall }),
      roomFor({ ...g, kind: 'tool' }),
    ])
      expect(purchaseSurface(room, { id: g.id })).toBeUndefined();
  });
  it('keeps the confirmed wall-only carton, rejects invalid substitutions and pools two rooms before rounding', () => {
    const good = goodFor(wall);
    const room = roomFor(good);
    const source = purchaseSurface(room, { id: good.id })!;
    expect(source.targets).toEqual(['wall']);
    const product = (pack: string) =>
      requireProduct(good, 'tile', ['59,6', '119,5', pack], '184,46', '#202020');
    const tile = product('1,42');
    expect(previewPurchase(room, source, 'floor', 'all', tile)).toBeUndefined();
    expect(previewPurchase(room, source, 'wall', 'east', product('2'))?.error).toMatch(/Metraż/);
    const view = previewPurchase(room, source, 'wall', 'east', tile)!;
    expect(view.qty).toMatchObject({ areaM2: 5.72, packages: 5, totalPLN: 922.3 });
    const state = createEditorState(room);
    const action = { type: 'applyTile', tile, target: 'wall', wall: 'east', replaceId: good.id } as const;
    for (const change of [
      { target: 'floor' } as const,
      { replaceId: undefined },
      { replaceId: g.id },
      { tile: product('2') },
    ])
      expect(reduceEditor(state, { ...action, ...change })).toBe(state);
    const next = reduceEditor(state, view.action!);
    expect(reduceEditor(next, action)).toBe(next);
    const r = currentDesign(next);
    const together = buildOrders([r, { ...r, id: 'two' }], cfg, [], [], now);
    expect(together.lines.find((l) => l.sku === '65964341')).toMatchObject({
      quantity: 9,
      separate: 10,
      amount: 166014,
    });
  });
  it('does not convert a single item override into a roll price or use it as an already purchased roll', () => {
    const good = goodFor(paper);
    const room = { ...roomFor(good), priceOverrides: { [good.id]: 100 } };
    const purchase = purchaseSurface(room, { id: good.id })!;
    const tile = requireProduct(good, 'wallpaper', ['53', '10,05', '0', '0'], '79,99', '#222222');
    const view = previewPurchase(room, purchase, 'wall', 'east', tile)!;
    expect(view.unitChange).toBe(true);
    expect(view.qty).toMatchObject({ packages: 2, totalPLN: 159.98 });
    const next = currentDesign(reduceEditor(createEditorState(room), view.action!));
    expect(next.priceOverrides?.[good.id]).toBeUndefined();
    const old = { ...paid, materialId: 'designer:one:designer-cost-' + good.id, unit: 'szt.' };
    const orders = buildOrders([next], cfg, [old], [], now);
    expect(orders.lines.find((l) => l.sku === good.id.split(':')[2])).toMatchObject({
      quantity: 2,
      amount: 15998,
    });
  });
  it('keeps partial carton facts separate from ready-to-measure SKUs', () => {
    expect(new Set(CARTONS.map((c) => c.sku)).size).toBe(CARTONS.length);
    for (const c of CARTONS) {
      const good = goodFor(c.sourceUrl);
      expect(good.id).toBe('store:' + c.store + ':' + c.sku);
      expect(good.image).toBeTruthy();
      expect(productActions(good, 'inne')?.finish).toBeUndefined();
      if (c.value != null) expect(good.price).toBe(c.value);
      if (c.pack) expect(good.packM2).toBe(c.pack);
      if (c.conflicting || c.usage === 'external' || !c.wet) {
        expect(cartonIssue(good.id, 'lazienka')).toBeTruthy();
        expect(purchaseSurface(roomFor(good), { id: good.id })).toBeUndefined();
      }
    }
  });
});

describe('Prices supplied by the user for unpriced cartons', () => {
  const url = 'https://www.bricomarche.pl/gres-szkliwiony-kazan-gold-black-60-x-120-cm-grit-granula-egen';
  const good = goodFor(url);
  const room = roomFor(good);
  const selection = purchaseSurface(room, { id: good.id })!;
  const quote = (value: string, basis: 'm2' | 'pack' = 'm2') =>
    previewPurchase(room, selection, 'floor', 'all', undefined, { value, basis });
  it('rounds each 1.44 m² carton before multiplying, supports direct prices and allows skipping', () => {
    expect(quote('')?.qty?.totalPLN).toBeNull();
    expect(quote('120,59', 'pack')?.qty?.totalPLN).toBe(723.54);
    expect(quote('81.89')?.qty).toMatchObject({ packages: 6, unitPricePLN: 117.92, totalPLN: 707.52 });
    for (const invalid of ['1.256', '-1', 'abc', '0', '999999,99', '0,001'])
      expect(quote(invalid)?.action).toBeUndefined();
    expect(
      previewPurchase(before, saved, 'floor', 'all', undefined, { value: '50', basis: 'm2' })?.action
    ).toBeUndefined();
  });
  it('saves the unit price only in this room and restores the original when undone', () => {
    const action = quote('81,89')!.action!;
    const state = reduceEditor(createEditorState(room), action);
    const current = currentDesign(state);
    expect(current.priceOverrides?.[selection.ready!.id]).toBe(117.92);
    expect(shoppingLinesFromCost(current).find((l) => l.name.includes('Kazan'))).toMatchObject({
      quantity: 6,
      unitPrice: 117.92,
      estimatedPrice: 707.52,
    });
    expect(currentDesign(reduceEditor(state, { type: 'undo' })).goods).toEqual([good]);
    expect(goodFor(url).price).toBeUndefined();
    expect(quote('')?.qty?.totalPLN).toBeNull();
  });
});
describe('Preserving purchases between manual and measured quantities', () => {
  it('credits only matching store, SKU, room, project and unit, including a partial custom quantity', () => {
    expect(orders(after, {})).toMatchObject({ quantity: 4, amount: 69156 });
    expect(orders(after, { purchased: false, owned: true, customQuantity: 1 })).toMatchObject({
      quantity: 5,
    });
    for (const mismatch of [
      { unit: 'szt.' },
      { projectId: 'elsewhere' },
      { materialId: key.replace('one', 'two') },
      { materialId: key.replace('leroymerlin', 'castorama') },
    ])
      expect(orders(after, mismatch)?.quantity).toBe(6);
    expect(orders(before, { materialId: key.replace('cost-', 'cost-tile:'), quantity: 1 })?.quantity).toBe(1);
  });
  it('keeps two paid batches in SQLite on repeated synchronisation and undo', () => {
    const db = new DatabaseSync(':memory:');
    db.exec(
      'CREATE TABLE shopping_items(id TEXT PRIMARY KEY,project_id,material_id,name,quantity,unit,estimated_price,purchased,notes,created_at,owned,item_type,tier,custom_quantity,custom_price)'
    );
    let id = 0;
    const sync = (room: RoomDesign) => {
      for (const { sql, params } of shoppingCommands(room, () => String(++id), '2027-01-01'))
        db.prepare(sql).run(...(params as (string | number)[]));
      return db
        .prepare(
          "SELECT quantity,estimated_price,purchased,owned FROM shopping_items WHERE material_id LIKE '%:78158486' ORDER BY rowid"
        )
        .all();
    };
    sync(before);
    db.prepare('UPDATE shopping_items SET purchased=1 WHERE material_id=?').run(key);
    const credited = { quantity: 2, estimated_price: 345.78, purchased: 1, owned: 0 };
    const rest = { quantity: 4, estimated_price: 691.56, purchased: 0, owned: 0 };
    expect(sync(after)).toEqual([credited, rest]);
    expect(sync(after)).toEqual([credited, rest]);
    expect(sync(before)).toEqual([credited]);
    sync(after);
    db.prepare("UPDATE shopping_items SET owned=1 WHERE purchased=0 AND material_id LIKE '%:78158486'").run();
    expect(sync(before)).toEqual([credited, { ...rest, owned: 1 }]);
    expect(sync(after)).toEqual([credited, { ...rest, owned: 1 }]);
    db.close();
  });
  it('retains the custom price on a pending row through changing the quantity source', () => {
    const db = new DatabaseSync(':memory:');
    db.exec(
      'CREATE TABLE shopping_items(id TEXT PRIMARY KEY,project_id,material_id,name,quantity,unit,estimated_price,purchased,notes,created_at,owned,item_type,tier,custom_quantity,custom_price)'
    );
    let id = 0;
    for (const room of [before, after, before]) {
      for (const { sql, params } of shoppingCommands(room, () => String(++id), '2027-01-01'))
        db.prepare(sql).run(...(params as (string | number)[]));
      if (!db.prepare('SELECT id FROM shopping_items WHERE custom_price IS NOT NULL').get())
        db.prepare('UPDATE shopping_items SET custom_price=170 WHERE material_id=?').run(key);
      expect(
        db
          .prepare("SELECT quantity,custom_price FROM shopping_items WHERE material_id LIKE '%:78158486'")
          .all()
      ).toEqual([{ quantity: room === before ? 2 : 6, custom_price: 170 }]);
    }
    db.close();
  });
});
