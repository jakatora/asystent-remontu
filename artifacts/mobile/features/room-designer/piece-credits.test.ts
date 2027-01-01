import { describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { FIXTURES } from '@/data/designer-models';
import type { RoomDesign } from '@/types/room-designer';
import type { ShoppingItem } from '@/types/domain';
import { createPlacedItem, createRoomDesign } from './factory';
import { candidateForCard } from './store-furniture';
import { shoppingCommands } from './sync-shopping';
import { buildOrders } from './room-orders';
import { parseProductLink } from './product-link';
import { browseHit } from './shop-browser';

const sku = '238046';
const other = '86870817';
const card = (code: string) => FIXTURES.find((f) => f.sku === code)!;
const fixture = (code: string) => candidateForCard(card(code)).model;
const product = browseHit(parseProductLink(card(sku).sourceUrl)!);
const kitchen = {
  ...createRoomDesign({ roomType: 'kuchnia', lengthM: 5.2, widthM: 3.2 }),
  id: 'room',
  projectId: 'renovation',
};
const slots = [0, 1, 2].map((n) => ({ ...createPlacedItem('kitchen-counter', 1 + n, 1), id: 'slot' + n }));
function room(quantity: number, ...models: string[]): RoomDesign {
  return {
    ...kitchen,
    goods: quantity ? [{ ...product, quantity }] : [],
    items: models.map((code, i) => ({ ...slots[i], model: fixture(code) })),
  };
}
function project() {
  const db = new DatabaseSync(':memory:');
  db.exec(
    'CREATE TABLE shopping_items(id TEXT PRIMARY KEY,project_id,material_id,name,quantity,unit,estimated_price,purchased,notes,created_at,owned,item_type,tier,custom_quantity,custom_price)'
  );
  let seq = 0;
  const rows = () =>
    db
      .prepare(
        'SELECT id,project_id AS projectId,material_id AS materialId,name,quantity,unit,estimated_price AS estimatedPrice,purchased,owned,custom_quantity AS customQuantity,custom_price AS customPrice,notes FROM shopping_items'
      )
      .all() as unknown as ShoppingItem[];
  const check = (r: RoomDesign, expected: number, second = 0) => {
    function order() {
      const cart = buildOrders(
        [r],
        { shareTools: false, pickup: true, postcode: '' },
        rows(),
        [],
        Date.parse('2027-01-01T10:00Z')
      );
      return [sku, other].map((code) =>
        cart.lines.filter((l) => l.sku === code).reduce((s, l) => s + l.quantity, 0)
      );
    }
    expect(order()).toEqual([expected, second]);
    for (let i = 0; i < 2; i++) {
      for (const { sql, params } of shoppingCommands(r, () => String(++seq), '2027-01-01'))
        db.prepare(sql).run(...(params as (string | number)[]));
      const pending = rows().filter((l) => !l.purchased && !l.owned);
      expect(
        [sku, other].map((code) =>
          pending.filter((l) => l.materialId.endsWith(':' + code)).reduce((s, l) => s + l.quantity, 0)
        )
      ).toEqual([expected, second]);
      expect(order()).toEqual([expected, second]);
    }
  };
  return { db, check, rows };
}
describe('Paid furniture shared between basket and room', () => {
  it('credits purchases made before placement once, including undo, a manual extra and a different replacement', () => {
    const { db, check, rows } = project();
    check(room(2), 2);
    db.prepare('UPDATE shopping_items SET purchased=1 WHERE material_id=?').run(
      'designer:room:designer-cost-' + product.id
    );
    const old = rows().filter((r) => r.purchased);
    expect(old).toHaveLength(1);
    check(room(1, sku), 0);
    check(room(0, sku, sku), 0);
    check(room(0, sku, sku, sku), 1);
    check(room(0, other, sku), 0, 1);
    check(room(2), 0);
    check(room(3, sku, sku), 3);
    expect(rows().filter((r) => r.purchased)).toEqual(old);
    db.close();
  });
  it('migrates a paid pre-SKU record even if its model already has a pending row', () => {
    const { db, check, rows } = project();
    check(room(0, sku), 1);
    db.prepare(
      `INSERT INTO shopping_items (id,project_id,material_id,quantity,unit,purchased,owned,notes)
      SELECT 'old',project_id,'designer:room:designer-cost-slot0',1,unit,1,0,notes FROM shopping_items
      WHERE material_id LIKE '%slot0:sku:%'`
    ).run();
    check(room(0, sku), 0);
    expect(rows().find((r) => r.id === 'old')?.materialId).toContain('slot0:sku:');
    check(room(0, other), 0, 1);
    db.close();
  });
  it('reserves an already paid model for its slot, then uses it once when removed or transferred back', () => {
    const { db, check, rows } = project();
    check(room(0, sku, sku), 2);
    db.prepare("UPDATE shopping_items SET owned=1 WHERE material_id LIKE '%slot1:sku:%'").run();
    check(room(0, sku, sku), 1);
    expect(rows().find((r) => !r.owned && r.materialId.endsWith(':' + sku))?.materialId).toContain(
      'slot0:sku:'
    );
    check(room(0, sku), 0);
    check(room(2), 1);
    check(room(0, other), 0, 1);
    db.close();
  });
  it('honours custom purchased amounts and isolates projects, rooms, units and stores', () => {
    const { db, check } = project();
    check(room(3), 3);
    db.prepare(
      'UPDATE shopping_items SET purchased=1, custom_quantity=1, custom_price=99 WHERE material_id=?'
    ).run('designer:room:designer-cost-' + product.id);
    check(room(1, sku, sku), 2);
    for (const [project, id, unit] of [
      ['another', 'room', 'szt.'],
      ['renovation', 'separate', 'szt.'],
      ['renovation', 'room', 'opak.'],
      ['renovation', 'room', 'szt.'],
    ]) {
      const category =
        project === 'renovation' && id === 'room' && unit === 'szt.' ? 'castorama' : card(sku).store;
      db.prepare(
        'INSERT INTO shopping_items (id,project_id,material_id,quantity,unit,owned,purchased) VALUES (?,?,?,?,?,1,0)'
      ).run(
        id + unit + project,
        project,
        'designer:' + id + ':designer-cost-other:sku:' + category + ':' + sku,
        4,
        unit
      );
    }
    check(room(1, sku, sku), 2);
    db.close();
  });
});
