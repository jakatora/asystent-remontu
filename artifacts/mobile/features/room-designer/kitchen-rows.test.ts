import { describe, it, expect } from 'vitest';
import type { RoomDesign } from '@/types/room-designer';
import { createRoomDesign } from './factory';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { buildRoomCostHtml, buildRoomCostSummary, shoppingLinesFromCost } from './cost-export';
import { buildOrders } from './room-orders';
import { parseDesign, serializeDesign } from './serialize';
import { kitchenElevation, kitchenNotes } from './kitchen-elevation';
import {
  cabinetModules,
  moduleCard,
  modulesFor,
  plainModule,
  remainingWidth,
  reuseRowParts,
  suggestRows,
  type KitchenDraft,
} from './kitchen-modules';
import { kitchenPreview, kitchenRows, rowSpaces, startKitchenRow, installRow } from './kitchen-rows';

const d = createRoomDesign({ roomType: 'kuchnia', withStarterLayout: true });
const blank: RoomDesign = { ...d, openings: [], items: [] };
const brick = modulesFor('lower', 'brick');
const parma = modulesFor('upper', 'wisząca parma 60', 'bricomarche')[0];
const part = (sku: string) => ({ url: cabinetModules.find((c) => c.sku === sku)!.sourceUrl });
const eighty = part('230357'),
  sixty = part('230362');
const base = kitchenRows(d)[0];
const draft: KitchenDraft = { ...base, parts: [eighty, eighty, eighty] };
const upper: KitchenDraft = {
  ...base,
  level: 'upper',
  bottom: '145',
  left: '120',
  span: '120',
  edit: [],
  parts: [part('230458')],
};
function preview(design: RoomDesign, row: KitchenDraft) {
  const x = kitchenPreview(design, row);
  if (!x.valid) throw Error(x.message);
  return x;
}
function apply(design: RoomDesign, row: KitchenDraft) {
  const updates = installRow(design, row);
  if (!updates) throw Error('Row unexpectedly blocked');
  return { ...design, ...updates };
}
const saved = apply(d, draft);
const reload = (design: RoomDesign) => parseDesign(serializeDesign(design))!;
const config = { shareTools: false, pickup: false, postcode: '' };

describe('Kitchen models and row optimisation', () => {
  it('searches each network and only offers complete, unambiguous records', () => {
    for (const shop of ['bricomarche', 'castorama', 'leroymerlin', 'merkurymarket'] as const) {
      const cards = modulesFor('upper', '', shop);
      expect(cards.length).toBeGreaterThan(0);
      expect(cards.every((x) => x.store === shop && x.image && moduleCard(x.sourceUrl) === x)).toBe(true);
    }
    expect(parma.widthCm).toBe(60);
    expect(modulesFor('lower', '120150')[0].cabinet).toBe('tower');
    for (const code of ['156076', '162285', '62400', '238044', '238047'])
      expect(cabinetModules.some((c) => c.sku === code)).toBe(false);
    expect(cabinetModules.some((c) => /\b(?:D90N|DRP|G60N|D60FZW|G60KN|G25PZ)\b/i.test(c.name))).toBe(false);
    expect(modulesFor('lower', 'brick merKury market')).toEqual(brick);
  });

  it('chooses the cheapest full run before shorter runs and does not mix collections or fronts', () => {
    const [option] = suggestRows(brick, 2.4);
    expect(option).toMatchObject({ width: 2.4, cents: 128700 });
    expect(option.cards.map((c) => c.sku)).toEqual(['230357', '230357', '230357']);
    for (const level of ['upper', 'lower'] as const) {
      const candidates = suggestRows(modulesFor(level), 2.38);
      expect(candidates.length).toBeGreaterThan(2);
      for (const row of candidates) {
        expect(row.width).toBeLessThanOrEqual(2.38);
        expect(
          new Set(
            row.cards.map((c) => [c.store, c.series, c.colour, c.caseColour, c.heightCm, c.depthCm].join('|'))
          ).size
        ).toBe(1);
        expect(
          row.cards.every(
            (c) =>
              plainModule(c) &&
              c.cabinet === level &&
              !!c.value &&
              !/zlew|piekarn|okap|D60P\b|D80Z\b/i.test(c.name)
          )
        ).toBe(true);
      }
    }
  });

  it('agrees with exhaustive enumeration at awkward widths and a hard limit on piece count', () => {
    const set = brick.filter((c) => ['230360', '230361', '230362', '230357'].includes(c.sku));
    expect(set.length).toBe(4);
    for (const max of [30, 39, 85, 110, 113, 179, 185, 230, 240, 290, 330]) {
      const all: { cm: number; cost: number }[] = [];
      function extend(cm: number, cost: number, n: number) {
        if (n) all.push({ cm, cost });
        if (n < 4)
          for (const c of set)
            if (cm + c.widthCm <= max) extend(cm + c.widthCm, cost + Math.round(c.value! * 100), n + 1);
      }
      extend(0, 0, 0);
      const best = all.sort((a, b) => b.cm - a.cm || a.cost - b.cost)[0];
      expect(suggestRows(set, max / 100, 4)[0]).toMatchObject({ width: best.cm / 100, cents: best.cost });
    }
    expect(suggestRows(set, 0.299)).toEqual([]);
    expect(remainingWidth(2.3, 2.4, 0.8)).toBeCloseTo(0.7);
  });

  it('never counts a missing price as a free suggestion or a paid product', () => {
    const u = { ...upper, left: '240', parts: [{ url: parma.sourceUrl }] };
    expect(suggestRows([parma], 1.2)).toEqual([]);
    const p = preview(d, u);
    expect(p.units[0].price).toBeUndefined();
    expect(p.missing).toBe(1);
    const line = buildOrders([reload(apply(d, u))], config).lines.find((l) => l.sku === parma.sku);
    expect(line).toBeDefined();
    expect(line?.price == null).toBe(true);
  });
});

describe('Planning from inside the room', () => {
  it('finds different free spaces above and below the window', () => {
    const north = (r: KitchenDraft) =>
      rowSpaces(d, r)
        .filter((s) => s.segment.wall === 'north')
        .map((s) => [s.left, Math.round(s.span * 100)]);
    expect(north(base)).toEqual([[0.6, 300]]);
    expect(north(upper)).toEqual([
      [2.4, 120],
      [0.6, 60],
    ]);
    expect(startKitchenRow(d, 'upper')).toMatchObject({ segment: 'seg-1', span: '300', bottom: '145' });
    const p = preview(d, draft);
    expect(p.conflicts).toEqual([]);
    expect(p.units.map((u) => u.item.x)).toEqual([
      expect.closeTo(1.3),
      expect.closeTo(2.1),
      expect.closeTo(2.9),
    ]);
    const v = kitchenElevation(p);
    expect(v.back.some((i) => i.kind === 'window')).toBe(true);
    expect(v.units[2].x + v.units[2].w).toBeCloseTo(v.x + v.span);
  });
  it('checks individual cabinets against real openings, other furniture, the ceiling and the requested span', () => {
    for (const [row, why] of [
      [upper, /okno/],
      [{ ...upper, left: '240', bottom: '220' }, /sufitem/],
      [{ ...draft, left: '0' }, /wyposażeniem/],
      [{ ...draft, segment: 'seg-2', left: '20' }, /drzwi/],
      [{ ...draft, span: '230' }, /10 cm/],
    ] as const) {
      const p = preview(d, row);
      expect(p.conflicts[0].problem).toMatch(why);
      expect(kitchenElevation(p).units.some((u) => u.conflict)).toBe(true);
      expect(installRow(d, row)).toBeUndefined();
    }
    for (const hinges of ['left', 'right'] as const) {
      const swing = {
        ...d,
        openings: d.openings.map((o) => (o.kind === 'door' ? { ...o, swing: 'in' as const, hinges } : o)),
      };
      expect(
        preview(swing, { ...draft, segment: 'seg-2', left: '20' }).conflicts.some((u) =>
          u.problem?.includes('otwarcie')
        )
      ).toBe(true);
    }
    for (const fields of [
      { left: '-1' },
      { left: '200' },
      { span: '' },
      { parts: upper.parts },
      { parts: Array(25).fill(eighty) },
    ])
      expect(kitchenPreview(d, { ...draft, ...fields }).valid).toBe(false);
  });

  it('preserves the left edge on each wall and both inside returns of an L-shaped room', () => {
    const l: RoomDesign = { ...blank, shape: 'l', cutout: { corner: 'se', lengthM: 0.9, widthM: 0.8 } };
    for (let i = 0; i < 6; i++) {
      const segment = 'seg-' + i;
      const row = { ...draft, segment, left: '5', span: '70', edit: [], parts: [sixty] };
      const found = kitchenRows(reload(apply(l, row)));
      expect(found[0]).toMatchObject({ segment, left: '5', span: '70' });
    }
  });
  it('keeps neighbouring runs separate and restores the reserved space only on an intact run', () => {
    const left = { ...draft, edit: [], left: '0', span: '60', parts: [sixty] };
    const right = { ...left, left: '60', span: '90', parts: [eighty] };
    const room = reload(apply(apply(blank, left), right));
    expect(kitchenRows(room).map((r) => [r.left, r.span])).toEqual([
      ['0', '60'],
      ['60', '90'],
    ]);
    const moved = { ...room, items: room.items.map((o, i) => (i ? { ...o, x: o.x + 0.1 } : o)) };
    expect(kitchenRows(moved)[1]).toMatchObject({ left: '70', span: '80' });
    const corrupt = {
      ...room,
      items: room.items.map((o) => ({ ...o, kitchenRow: { ...o.kitchenRow!, count: 0 } })),
    };
    expect(reload(corrupt).items.every((o) => !o.kitchenRow)).toBe(true);
    const trimmed = reload({ ...saved, items: saved.items.slice(0, -1) });
    expect(kitchenRows(trimmed)[0].span).toBe('160');
  });
});

describe('Row edits, shopping and handover', () => {
  it('uses a single undo/redo step and blocks stale identifiers or partial edits', () => {
    const s = reduceEditor(createEditorState(d), { type: 'installRow', draft });
    const room = currentDesign(s);
    const run = kitchenRows(room)[0];
    expect(new Set(run.edit).size).toBe(3);
    const undone = reduceEditor(s, { type: 'undo' });
    expect(currentDesign(undone).items).toEqual(d.items);
    expect(currentDesign(reduceEditor(undone, { type: 'redo' })).items).toEqual(room.items);
    for (const bad of [
      { ...run, edit: run.edit.slice(1) },
      { ...run, parts: [run.parts[0], run.parts[0]] },
      { ...run, parts: [{ ...sixty, id: run.edit[0] }] },
      draft,
    ]) {
      expect(reduceEditor(s, { type: 'installRow', draft: bad })).toBe(s);
    }
  });

  it('retains user prices and owned units exactly once across replacements and reordering', () => {
    const initial = kitchenRows(saved)[0];
    const [a, b, c] = initial.edit;
    const source = { ...saved, priceOverrides: { [a]: 321.04, [b]: 412 }, ownedItemIds: [c] };
    const parts = reuseRowParts(initial, [initial.parts[2], sixty, eighty]);
    expect(parts.map((p) => p.id)).toEqual([c, undefined, a]);
    const edit = { ...initial, parts, span: '230' };
    const p = preview(source, edit);
    expect(p.units.map((u) => u.price)).toEqual([0, 349, 321.04]);
    expect(p.cost).toBe(67004);
    const room = reload(apply(source, edit));
    expect(room.priceOverrides?.[a]).toBe(321.04);
    expect(room.priceOverrides?.[b]).toBeUndefined();
    expect(room.ownedItemIds).toEqual([c]);
    const next = kitchenRows(room)[0];
    expect(next.span).toBe('230');
    expect(preview(room, next).free).toBeCloseTo(0.1);
    expect(
      shoppingLinesFromCost(room)
        .filter((x) => x.modelUrl === eighty.url)
        .map((x) => x.unitPrice)
    ).toEqual([321.04]);
    const notes = kitchenNotes(room)[0];
    expect(notes.title).toContain('220 cm · zapas 10 cm z 230 cm');
    expect(notes.lines[2]).toContain('230–310 cm');
    expect(buildRoomCostHtml(room)).toContain(notes.title);
    expect(buildRoomCostSummary(room)).toContain('230–310 cm');
  });

  it('keeps already owned cabinets off the shopping list even on partial transfers', () => {
    const id = 'store:merkurymarket:230357';
    const good = { id, quantity: 2, kind: 'material' as const, name: 'Brick D80', unit: 'szt.', price: 429 };
    const source = { ...d, goods: [good], ownedItemIds: [id], priceOverrides: { [id]: 345 } };
    const one = apply(source, { ...draft, parts: [eighty] });
    expect(one.goods?.[0].quantity).toBe(1);
    expect(one.ownedItemIds).toContain(id);
    expect(one.priceOverrides?.[id]).toBe(345);
    const row = { ...kitchenRows(one)[0], parts: [...kitchenRows(one)[0].parts, eighty, eighty] };
    const plan = preview(one, row);
    expect(plan.units.map((u) => u.owned)).toEqual([true, true, false]);
    expect(plan.cost).toBe(42900);
    const room = reload(apply(one, row));
    expect(room.ownedItemIds).not.toContain(id);
    expect(room.priceOverrides?.[id]).toBeUndefined();
    expect(kitchenRows(room)[0].edit.map((k) => room.ownedItemIds?.includes(k))).toEqual([true, true, false]);
    const lines = buildOrders([room], config).lines.filter((l) => l.sku === '230357');
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({ quantity: 1, amount: 42900 });
  });

  it('moves an already listed product to the drawing without buying it twice', () => {
    const id = 'store:merkurymarket:230357';
    const item = { id, quantity: 1, kind: 'material' as const, name: 'Brick D80', unit: 'szt.', price: 429 };
    const source = { ...d, goods: [item], priceOverrides: { [id]: 333 } };
    const p = preview(source, draft);
    expect(p.units.map((u) => u.price)).toEqual([333, 429, 429]);
    expect(source.goods[0].quantity).toBe(1);
    const room = reload(apply(source, draft));
    expect(room.goods?.length ?? 0).toBe(0);
    expect(preview(room, kitchenRows(room)[0]).cost).toBe(119100);
    const cart = buildOrders([saved], config).lines.filter((l) => l.sku === '230357');
    expect(cart).toHaveLength(1);
    expect(cart[0]).toMatchObject({ quantity: 3, price: 42900, amount: 128700 });
    const rows = shoppingLinesFromCost(saved).filter((x) => x.modelUrl === eighty.url);
    expect(new Set(rows.map((x) => x.materialId)).size).toBe(3);
  });
});
