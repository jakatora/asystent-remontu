import { DatabaseSync } from 'node:sqlite';
import { shoppingCommands } from './sync-shopping';
import { describe, expect, it } from 'vitest';
import { LINERIO_GLUE as glue } from '@/data/designer-linerio';
import type { RoomDesign } from '@/types/room-designer';
import { previewFinishes } from './compare-finishes';
import { shoppingLinesFromCost } from './cost-export';
import { fillEstimate, gapSurface, mountingPreview, wallOptionForQuery } from './estimate-gaps';
import { createRoomDesign } from './factory';
import { FINISH_CATALOG, getFinishProduct } from './finish-catalog';
import { linerioEligible, linerioGlueId } from './linerio-glue';
import { asShopGood, barcode, supplementalHits } from './local-shop';
import { parseProductLink } from './product-link';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { estimateRoomCost } from './room-cost';
import { buildOrders } from './room-orders';
import { parseDesign, serializeDesign } from './serialize';
import { searchLocalGoods } from './shop-browser';
import { toolKit } from './tool-kit';

const room = (heightM = 2.7) =>
  createRoomDesign({ roomType: 'pokoj', withStarterLayout: true, lengthM: 3.8, widthM: 3.2, heightM });
const panel = getFinishProduct('finish:store:leroymerlin:91044206')!;
const second = getFinishProduct('finish:store:merkurymarket:106004')!;
const paint = 'legacy-sciany-paint';
const mount = 'wall-mount-' + panel.id;
const apply = (d: RoomDesign, p = panel) => fillEstimate(d, [{ lineId: paint, materialId: p.id }])!;
const supply = (d: RoomDesign) => estimateRoomCost(d).lines.find((l) => l.id === linerioGlueId);
const preview = (d: RoomDesign) =>
  mountingPreview(d, gapSurface(d, estimateRoomCost(d).lines.find((l) => l.id === paint)!)!, panel);
const prior = asShopGood(parseProductLink(glue.sourceUrl)!);
const shipping = { pickup: false, postcode: '30-001', shareTools: false };
const cart = (...designs: RoomDesign[]) =>
  buildOrders(designs, shipping).lines.filter((l) => l.url === glue.sourceUrl);

describe('Klej montażowy do Linerio', () => {
  it('znajduje kartusz po zastosowaniu, nazwie i EAN, a panel po serii', () => {
    for (const q of ['Linerio', 'linerio czarny', '91044206']) expect(wallOptionForQuery(q)).toBe('slats');
    for (const q of ['klej do lameli', 'klej linerio', '5905952206423', 'klej montażowy do paneli VOX']) {
      expect(searchLocalGoods(q).filter((g) => g.url === glue.sourceUrl)).toHaveLength(1);
      expect(supplementalHits(q).filter((g) => g.url === glue.sourceUrl)).toHaveLength(1);
    }
    expect(barcode(glue.sourceUrl)).toBe('5905952206423');
    expect(prior).toMatchObject({ unit: 'opak.', price: 44.99, image: glue.image });
  }, 15000);
  it('ogranicza automatyczny dobór do potwierdzonych kart, wymiarów i profili', () => {
    const d = room();
    const eligible = FINISH_CATALOG.filter((p) => linerioEligible(d, p));
    expect(eligible).toHaveLength(40);
    expect(eligible.filter(p => p.packagePricePLN != null)).toHaveLength(33);
    expect(new Set(eligible.map((p) => p.id.split(':')[2]))).toEqual(
      new Set(['merkurymarket', 'leroymerlin', 'castorama', 'bricomarche'])
    );
    expect(linerioEligible(d, { ...panel, sourceUrl: second.sourceUrl })).toBe(false);
    expect(linerioEligible(d, { ...panel, tileWM: 0.307 })).toBe(false);
    for (const sku of ['92726304', '98733932']) {
      const p = getFinishProduct('finish:store:leroymerlin:' + sku)!;
      const selected = apply(d, p);
      expect(supply(selected.design)).toBeUndefined();
      expect(selected.cost.lines.find((l) => l.id === 'wall-mount-' + p.id)?.missing).toBe(true);
    }
  });
  it('liczy długość pionowych spoin bez dodatkowych pasów za docinki i bez dublowania mocowania', () => {
    const d = room();
    const plan = apply(d);
    const line = supply(plan.design)!;
    expect(line).toMatchObject({
      quantity: 29,
      unit: 'opak.',
      totalPLN: 1304.71,
      unitPricePLN: 44.99,
      priceKind: 'zweryfikowana',
      url: glue.sourceUrl,
    });
    expect(line.packDemand?.packs).toBeCloseTo(637.2 / 22, 8);
    expect(line.note).toMatch(/118.*637,2 m/);
    expect(plan.cost.lines.some((l) => l.id === mount)).toBe(false);
    expect(plan.changes[0].line).toMatchObject({ quantity: 121, totalPLN: 10162.79 });
    expect(preview(d)?.delta).toBe(line.totalPLN);
    expect(shoppingLinesFromCost(plan.design).filter((l) => l.notes.includes(glue.sourceUrl))).toHaveLength(
      1
    );
    expect(cart(plan.design)).toMatchObject([{ quantity: 29, amount: 130471 }]);
    expect(buildOrders([plan.design], shipping).final).toBeUndefined();
    expect(toolKit(plan.design).find((g) => g.id === 'seal')?.products[0].name).toMatch(/Condor/i);
    expect(plan.cost.lines.some((l) => /Condor/i.test(l.name))).toBe(false);
    expect(supply(parseDesign(serializeDesign(plan.design))!)).toEqual(line);
  });
  it('sumuje pasy różnych paneli i łączy niepełne kartusze także między pokojami', () => {
    const accent = (d: RoomDesign, wall: 'north' | 'east', materialId: string) =>
      currentDesign(reduceEditor(createEditorState(d), { type: 'setWallMaterial', wall, materialId }));
    const a = accent(room(2.5), 'north', panel.id);
    const b = accent(room(2.5), 'east', second.id);
    expect(supply(a)?.quantity).toBe(8);
    expect(supply(b)?.quantity).toBe(7);
    expect(supply(accent(a, 'east', second.id))).toMatchObject({ quantity: 14, totalPLN: 629.86 });
    expect(cart(a, b)).toMatchObject([{ quantity: 14, separate: 15, amount: 62986, saving: 4499 }]);
    const samples = previewFinishes(room(), 'wall', 'north', [panel, second]);
    expect(samples.map((s) => supply(s.preview)?.totalPLN)).toEqual([359.92, 359.92]);
  });
  it('zachowuje starą stawkę mocowania, również zerową, po odczycie projektu', () => {
    for (const rate of [0, 4.2]) {
      const chosen = apply(room()).design;
      const d = parseDesign(serializeDesign({ ...chosen, priceOverrides: { [mount]: rate } }))!;
      expect(supply(d)).toBeUndefined();
      expect(estimateRoomCost(d).lines.find((l) => l.id === mount)).toMatchObject({
        unitPricePLN: rate,
        missing: false,
        totalPLN: rate ? 143.98 : 0,
      });
    }
  });
  it('pozwala podać własną cenę kartusza i pominąć klej, który już jest na miejscu', () => {
    const d = { ...room(), priceOverrides: { [linerioGlueId]: 50 } };
    expect(preview(d)?.delta).toBe(1450);
    expect(cart(apply(d).design)).toMatchObject([{ amount: 145000 }]);
    const owned = { ...d, ownedItemIds: [linerioGlueId] };
    expect(preview(owned)?.delta).toBe(0);
    const saved = parseDesign(serializeDesign(apply(owned).design))!;
    expect(supply(saved)).toMatchObject({ owned: true, totalPLN: 0 });
    expect(cart(saved)).toHaveLength(0);
  });
  it('po cofnięciu wyboru pamięta opłacone kartusze, także przy powtórzeniu synchronizacji', () => {
    const db = new DatabaseSync(':memory:');
    db.exec(
      'CREATE TABLE shopping_items(id TEXT PRIMARY KEY,project_id,material_id,name,quantity,unit,estimated_price,purchased,notes,created_at,owned,item_type,tier,custom_quantity,custom_price)'
    );
    let id = 0;
    const d = { ...room(), goods: [{ ...prior, quantity: 2 }], projectId: 'renovation' };
    const chosen = apply(d).design;
    const sync = (design: RoomDesign) => {
      for (const { sql, params } of shoppingCommands(design, () => String(++id), '2027-01-02'))
        db.prepare(sql).run(...(params as (string | number)[]));
      return db
        .prepare('SELECT quantity,purchased FROM shopping_items WHERE name=? ORDER BY rowid')
        .all(glue.name);
    };
    try {
      expect(sync(d)).toMatchObject([{ quantity: 2, purchased: 0 }]);
      db.prepare('UPDATE shopping_items SET purchased=1 WHERE name=?').run(glue.name);
      const measured = [
        { quantity: 2, purchased: 1 },
        { quantity: 27, purchased: 0 },
      ];
      expect(sync(chosen)).toMatchObject(measured);
      expect(sync(chosen)).toMatchObject(measured);
      expect(sync(d)).toMatchObject([{ quantity: 2, purchased: 1 }]);
      expect(sync(chosen)).toMatchObject(measured);
      db.prepare('UPDATE shopping_items SET purchased=1 WHERE name=?').run(glue.name);
      expect(sync(d)).toMatchObject([
        { quantity: 2, purchased: 1 },
        { quantity: 27, purchased: 1 },
      ]);
    } finally {
      db.close();
    }
  });
  it('liczy tylko dopłatę do wcześniejszego zakupu, respektuje większą liczbę opakowań i własną cenę', () => {
    const d = { ...room(), goods: [{ ...prior, quantity: 2 }] };
    expect(preview(d)?.delta).toBe(1214.73);
    expect(apply(d).related.filter((l) => l.name.includes('VOX'))).toMatchObject([{ delta: 1214.73 }]);
    expect(supply(apply(d).design)).toMatchObject({ quantity: 29, priceKind: 'zweryfikowana' });
    const many = { ...room(), goods: [{ ...prior, quantity: 33, price: 42 }] };
    expect(preview(many)?.delta).toBe(0);
    expect(apply(many).related.filter((l) => l.name.includes('VOX'))).toHaveLength(0);
    const result = apply(many);
    expect(result.cost.lines.filter((l) => l.url === glue.sourceUrl)).toHaveLength(1);
    expect(cart(result.design)).toMatchObject([{ quantity: 33, amount: 138600 }]);
    const old = { ...room(), goods: [{ ...prior, unit: 'szt.' }] };
    expect(preview(old)).toBeUndefined();
    expect(apply(old).cost.lines.find((l) => l.id === mount)?.missing).toBe(true);
    expect(preview({ ...d, ownedItemIds: [prior.id] })).toBeUndefined();
  });
});
