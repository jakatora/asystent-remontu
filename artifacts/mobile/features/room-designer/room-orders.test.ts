import { describe, it, expect } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { createPlacedItem, createRoomDesign, duplicateAsVariant } from './factory';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { FIXTURES } from '@/data/designer-models';
import { candidateForCard } from './store-furniture';
import { searchLocalGoods } from './shop-browser';
import { isTileTitle } from './search';
import { filterFinishCatalog } from './finish-catalog';
import { estimateRoomCost } from './room-cost';
import { shoppingCommands } from './sync-shopping';
import { purchaseKey, shoppingLinesFromCost } from './cost-export';
import { buildOrders, changeRooms, pickRooms, shoppingText, unitFor } from './room-orders';
import { estimateDelivery, localZone, postcodeAreas } from './designer-delivery';
import type { RoomDesign } from '@/types/room-designer';
import type { ShoppingItem } from '@/types/domain';

const now = Date.parse('2027-01-01T10:00Z');
const cfg = { shareTools: false, pickup: false, postcode: '30-001' };
const tile = 'solace-black-60';
function bath(id: string): RoomDesign {
  const initial = {
    ...createRoomDesign({ roomType: 'lazienka', lengthM: 2.6, widthM: 2.2, heightM: 2.6 }),
    openings: [],
    items: [],
  };
  return {
    ...currentDesign(reduceEditor(createEditorState(initial), { type: 'setFloorMaterial', materialId: tile })),
    id,
    name: 'Łazienka ' + id,
  };
}
const a = bath('one'),
  b = bath('two');
const find = (r: ReturnType<typeof buildOrders>) => r.lines.find((l) => l.sku === '151995')!;
const ref = estimateRoomCost(a).lines.find((l) => l.editableKey === tile)!;
const paid: ShoppingItem = {
  id: 'row',
  name: ref.name,
  materialId: 'designer:one:' + purchaseKey(ref).materialId,
  projectId: 'project',
  unit: ref.unit,
  quantity: 5,
  estimatedPrice: 784.8,
  owned: false,
  purchased: true,
  itemType: 'material',
  tier: 'standard',
  createdAt: '2027-01-01',
};

describe('Pooled orders from the interior designer', () => {
  it('buys matching packs together once, preserving room reserve and excluding labour', () => {
    const cart = buildOrders([a, { ...b, includeLabor: true }], cfg, [], [], now);
    expect(find(cart)).toMatchObject({ quantity: 9, separate: 10, price: 15696, amount: 141264, saving: 15696 });
    // Without a tub or shower the waterproofing only covers both floors.
    expect(cart.lines.find((l) => l.name.startsWith('Folia w płynie'))).toMatchObject({
      separate: 4,
      quantity: 3,
      saving: 11800,
    });
    expect(cart.lines.find((l) => l.name.startsWith('Klej Atlas'))).toMatchObject({
      quantity: 3, separate: 4, saving: 6398,
    });
    expect(cart.saving).toBe(15696 + 3998 + 6999 + 11800 + 6398);
    expect(cart.orders.find((g) => g.store === 'merkurymarket')?.delivery.grosze).toBe(4500);
    expect(cart.shipping).toBe(4500);
    expect(cart.final).toBeUndefined();
    expect(cart.missing).toBe(2);
    expect(cart.total + cart.saving).toBe(Math.round(estimateRoomCost(a).materialsTotalPLN * 200));
    expect(shoppingText(cart, cfg)).not.toContain(cfg.postcode);
    expect(shoppingText(cart, cfg)).toContain('9 opak.');
    expect(unitFor(22, 'worek')).toBe('worki');
    expect(unitFor(12, 'worek')).toBe('worków');
  });
  it('keeps variant selection mutually exclusive and replaces the previously chosen variant', () => {
    const { source, variant } = duplicateAsVariant(a, [a]);
    const rooms = [source, b, variant];
    const ids = changeRooms(rooms, [a.id, b.id], variant.id);
    expect(new Set(ids)).toEqual(new Set([variant.id, b.id]));
    expect(pickRooms(rooms, ids).length).toBe(2);
    expect(buildOrders([source, b, variant, variant], cfg).rooms).toHaveLength(2);
    expect(changeRooms(rooms, ids, variant.id)).toEqual([b.id]);
  });
  it('does not blend two prices or credit price differences as savings', () => {
    const rows = buildOrders([a, { ...b, priceOverrides: { [tile]: 123.45 } }], cfg).lines.filter(
      (l) => l.sku === '151995'
    );
    expect(rows).toHaveLength(2);
    expect(rows.every((l) => l.quantity === 5 && l.saving === 0 && l.conflict)).toBe(true);
    expect(rows[1].amount).toBe(61725);
  });
  it('counts shopping-list coverage only for the same project and same unit, preserves manual line totals', () => {
    const linked = { ...a, projectId: 'project' };
    expect(find(buildOrders([linked], cfg, [paid]))).toBeUndefined();
    expect(find(buildOrders([linked], cfg, [{ ...paid, quantity: 2 }])).quantity).toBe(3);
    expect(find(buildOrders([linked], cfg, [{ ...paid, unit: 'm²' }])).quantity).toBe(5);
    expect(find(buildOrders([linked], cfg, [{ ...paid, projectId: 'other' }])).quantity).toBe(5);
    const changed = { ...paid, purchased: false, customQuantity: 6, customPrice: 300 };
    expect(find(buildOrders([linked, b], cfg, [changed]))).toMatchObject({ amount: 30000, quantity: 6 });
    expect(find(buildOrders([linked], cfg, [{ ...changed, customPrice: undefined }]))).toMatchObject({
      amount: 94176,
      quantity: 6,
    });
  });
  it('does not apply the regional delivery tariff when online availability is unconfirmed', () => {
    const [good]=searchLocalGoods('151807','merkurymarket');
    expect(good.price).toBeGreaterThan(0);
    const order=buildOrders([{...a,goods:[good]}],cfg,[],[],now).orders.find(o=>o.store==='merkurymarket')!;
    expect(order.delivery.reason).toBe('stock');
    expect(order.delivery.grosze).toBeUndefined();
  });
  it('separates sellers on one marketplace and never treats online shipping as free pickup', () => {
    const goods = ['94993749','97094202','91904459','87975431'].map(sku=>searchLocalGoods(sku,'leroymerlin')[0]);
    const room={...a,goods};
    const settings={...cfg,pickup:true};
    const basket=buildOrders([room],settings);
    const orders=basket.orders.filter(o=>o.store==='leroymerlin');
    expect(orders.filter(o=>o.seller).map(o=>o.seller).sort()).toEqual(['Lux Mosaic PL','MG VALENCIA PL','Mexen PL']);
    expect(orders.find(o=>!o.seller)?.delivery).toMatchObject({reason:'pickup',grosze:0});
    for(const order of orders.filter(o=>o.seller)){
      expect(order.delivery.reason).toBe('marketplace');
      expect(order.delivery.grosze).toBeUndefined();
    }
    expect(basket.final).toBeUndefined();
    expect(shoppingText(basket,settings)).toContain('Wysyłka do potwierdzenia');
    expect(basket.orders.find(o=>o.seller==='DRAGON')?.delivery.reason).toBe('marketplace');
    const marked=basket.orders.filter(o=>o.seller).flatMap(o=>o.lines.map(l=>l.key));
    expect(buildOrders([room],settings,[],marked).unknown).toBe(0);
    expect(isTileTitle('vidaXL Palenisko z mozaiką, czarno-białe')).toBe(false);
  });
  it('offers opt-in sharing only for identical reusable tools', () => {
    const good = { id: 'tool:123', name: 'Pędzel', quantity: 1, unit: 'szt.', kind: 'tool' as const, price: 12 };
    const rooms = [
      { ...a, goods: [good] },
      { ...b, goods: [{ ...good, quantity: 2 }] },
    ];
    expect(buildOrders(rooms, cfg).lines.find((l) => l.name === good.name)!.quantity).toBe(3);
    const tools = buildOrders(rooms, { ...cfg, shareTools: true }).lines.filter((l) => l.sharedTool);
    expect(tools).toHaveLength(1);
    expect(tools[0]).toMatchObject({ quantity: 2, saving: 1200 });
  });
  it('combines paint and equivalent roll cuts but separates different heights', () => {
    const wall = (room: RoomDesign, query: string) =>
      currentDesign(
        reduceEditor(createEditorState({ ...room, roomType: 'salon' }), {
          type: 'setWallMaterial',
          materialId: filterFinishCatalog({ query })[0].id,
        })
      );
    const rooms = [a, b].map((room) => wall(room, '234144'));
    const rolls = buildOrders(rooms, cfg).lines.filter((l) => l.unit === 'rol.');
    expect(rolls).toHaveLength(1);
    expect(rolls[0].quantity).toEqual(Math.ceil(rolls[0].parts[0].raw * 2));
    expect(
      buildOrders([rooms[0], { ...rooms[1], heightM: 3.1 }], cfg).lines.filter((l) => l.unit === 'rol.')
    ).toHaveLength(2);
    const paint = buildOrders(
      [a, b].map((room) => wall(room, '82648374')),
      cfg
    ).lines.filter((l) => l.unit === 'pusz.');
    expect(paint).toHaveLength(1);
    expect(paint[0].quantity).toEqual(Math.ceil(paint[0].parts[0].raw * 2));
  });
  it('keeps local check marks independent of order and invalidates a changed quantity', () => {
    const rooms = [a, b];
    const row = find(buildOrders(rooms, cfg));
    const checked = buildOrders([b, a], cfg, [], [row.key], now);
    expect(find(checked).done).toBe(true);
    expect(checked.shipping).toBe(0);
    expect(shoppingText(checked, cfg)).not.toContain('Solace');
    expect(find(buildOrders([a, { ...b, lengthM: 6 }], cfg, [], [row.key])).done).toBe(false);
  });
  it('keeps an unknown quantity price distinct from a deliberate zero and computes actual totals in grosze', () => {
    const pickup = { ...cfg, pickup: true };
    const online = buildOrders([a], pickup).orders.filter(o=>o.seller).flatMap(o=>o.lines.map(l=>l.key));
    const order = buildOrders([a], pickup, [], online);
    const row = order.lines.find((l) => l.amount == null)!;
    expect(order.final).toBeUndefined();
    const price = (num: number) => buildOrders([a], { ...pickup, prices: { [row.key]: num } }, [], online);
    expect(price(-1).final).toBeUndefined();
    expect(price(NaN).final).toBeUndefined();
    expect(price(0).final).toBe(order.total);
    expect(price(1234).final).toBe(order.total + Math.round(row.quantity * 1234));
  });
});

describe('Delivery tariff and address privacy', () => {
  it('selects only known local tariffs and resolves a shared postcode explicitly', () => {
    const fee = (code: string, subtotal = 50000, area?: string) =>
      estimateDelivery('merkurymarket', subtotal, false, code, area, false, now);
    expect(localZone('30001')).toBe('Kraków');
    expect(fee('30-001', 200000).grosze).toBe(4500);
    expect(fee('30-001', 200001).grosze).toBe(0);
    expect(fee('35-001', 300000).grosze).toBe(4500);
    expect(fee('35-001', 300001).grosze).toBe(0);
    expect(postcodeAreas('30-020')).toContain('Kraków');
    expect(fee('30-020').grosze).toBeUndefined();
    expect(fee('30-020', 200000, 'Kraków').grosze).toBe(4500);
    expect(fee('30-020', 200000, 'małopolskie').grosze).toBe(9900);
    expect(fee('30-020', 200000, 'Rzeszów').grosze).toBeUndefined();
    for (const code of ['30', 'garbage', '00-002', '']) expect(fee(code).grosze).toBeUndefined();
  });
  it('does not silently treat unavailable delivery or an expired tariff as free', () => {
    for (const store of ['castorama', 'leroymerlin', 'bricomarche'] as const) {
      expect(estimateDelivery(store, 12345, false, '30-001', undefined, false, now).grosze).toBeUndefined();
      expect(estimateDelivery(store, 12345, false, '30-001', undefined, true, now).reason).toBe('pickup');
    }
    expect(estimateDelivery('merkurymarket', 12345, true, '30-001', undefined, false, now).grosze).toBeUndefined();
    expect(
      estimateDelivery('merkurymarket', 12345, false, '30-001', undefined, false, now + 31 * 86400000).reason
    ).toBe('expired');
    for (const date of ['2026-12-31T22:59:59Z', '2027-01-30T23:00:00Z', 'invalid']) {
      expect(
        estimateDelivery('merkurymarket', 12345, false, '30-001', undefined, false, Date.parse(date)).grosze
      ).toBeUndefined();
    }
  });
});

describe('SQLite room purchase identity', () => {
  it('orders only the outstanding packs after a larger measurement and preserves purchase history', () => {
    const db = new DatabaseSync(':memory:');
    db.exec(
      'CREATE TABLE shopping_items(id TEXT PRIMARY KEY,project_id,material_id,name,quantity,unit,estimated_price,purchased,notes,created_at,owned,item_type,tier,custom_quantity,custom_price)'
    );
    let id = 0;
    const sync = (lengthM: number) => {
      const room = { ...a, projectId: 'project', lengthM };
      for (const { sql, params } of shoppingCommands(room, () => String(++id), '2027-01-01'))
        db.prepare(sql).run(...(params as (string | number)[]));
      return db
        .prepare(
          'SELECT quantity,estimated_price,purchased,owned FROM shopping_items WHERE material_id=? ORDER BY rowid'
        )
        .all(paid.materialId);
    };
    expect(sync(2.6)).toMatchObject([{ quantity: 5, estimated_price: 784.8 }]);
    db.prepare('UPDATE shopping_items SET purchased=1 WHERE material_id=?').run(paid.materialId);
    expect(sync(4.5)).toMatchObject([
      { quantity: 5, purchased: 1 },
      { quantity: 3, purchased: 0, estimated_price: 470.88 },
    ]);
    expect(sync(4.5)).toHaveLength(2);
    db.prepare('UPDATE shopping_items SET owned=1 WHERE purchased=0 AND material_id=?').run(paid.materialId);
    expect(sync(5.5)).toMatchObject([
      { quantity: 5, purchased: 1 },
      { quantity: 3, owned: 1 },
      { quantity: 2, estimated_price: 313.92 },
    ]);
    expect(sync(4)).toHaveLength(2);
    expect(sync(2.6)).toHaveLength(2);
    expect(
      find(
        buildOrders([{ ...a, lengthM: 5.5, projectId: 'project' }], cfg, [
          paid,
          { ...paid, id: 'next', purchased: false, owned: true, quantity: 3 },
        ])
      ).quantity
    ).toBe(2);
    db.prepare('UPDATE shopping_items SET purchased=0,owned=0 WHERE material_id=?').run(paid.materialId);
    expect(sync(2.6)).toMatchObject([{ quantity: 5, purchased: 0, owned: 0 }]);
    db.close();
  });
  it('does not let the purchase of one real cabinet pay for a replacement in the same slot', () => {
    const db = new DatabaseSync(':memory:');
    db.exec(
      'CREATE TABLE shopping_items(id TEXT PRIMARY KEY,project_id,material_id,name,quantity,unit,estimated_price,purchased,notes,created_at,owned,item_type,tier,custom_quantity,custom_price)'
    );
    let i = 0;
    const slot = createPlacedItem('kitchen-counter', 1, 1);
    function cabinet(sku: string) {
      const model = candidateForCard(FIXTURES.find((f) => f.sku === sku)!).model;
      return { ...a, projectId: 'p', items: [{ ...slot, model }] };
    }
    const sync = (room: RoomDesign) => {
      for (const { sql, params } of shoppingCommands(room, () => String(++i), '2027-01-01'))
        db.prepare(sql).run(...(params as (string | number)[]));
    };
    const first = cabinet('238046'),
      second = cabinet('86870817');
    sync(first);
    const old = 'designer:one:designer-cost-' + slot.id;
    db.prepare(
      "UPDATE shopping_items SET purchased=1,material_id=?,custom_price=220 WHERE name LIKE '%Valorous%'"
    ).run(old);
    sync(first);
    sync(second);
    sync(second);
    const rows = db
      .prepare(
        "SELECT name,purchased,custom_price,estimated_price FROM shopping_items WHERE name LIKE '%Valorous%' OR name LIKE '%Oxford%' ORDER BY purchased DESC"
      )
      .all();
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ purchased: 1, custom_price: 220 });
    expect(rows[1]).toMatchObject({
      purchased: 0,
      custom_price: null,
      estimated_price: second.items[0].model!.price,
    });
    const tool = {
      id: 'store:castorama:12345',
      name: 'Pędzel sklepowy',
      unit: 'szt.',
      kind: 'tool' as const,
      quantity: 1,
    };
    sync({ ...second, goods: [tool] });
    expect(db.prepare('SELECT item_type FROM shopping_items WHERE name=?').get(tool.name)?.item_type).toBe('tool');
    expect(shoppingLinesFromCost(second).find((l) => l.name.includes('Oxford'))?.materialId).toContain('86870817');
    db.close();
  });
});
