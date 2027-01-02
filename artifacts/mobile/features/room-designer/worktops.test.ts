import { describe, expect, it } from 'vitest';
import { WORKTOPS } from '@/data/designer-worktops';
import { WORKTOP_BASKETS } from '@/data/designer-worktop-delivery';
import { createRoomDesign } from './factory';
import { kitchenRows, installRow } from './kitchen-rows';
import { cabinetModules } from './kitchen-modules';
import { compareAdditions, priorRoomOrders } from './handle-comparison';
import { buildOrders } from './room-orders';
import { parseDesign, serializeDesign } from './serialize';
import { storeCondition } from './cartons';
import { compareWorktops } from './worktop-comparison';
import { groupDelivery } from './designer-delivery';
import { checkedCheckout } from './cabinet-delivery';
import {
  canReplaceTop,
  chooseWorktop,
  cutWorktops,
  measureCounters,
  topChoices,
  worktopNotes,
} from './worktops';
import { topId, worktopByUrl } from './worktop-index';
import { localDepartment, searchLocalGoods } from './shop-browser';
import { buildRoomCostSummary, buildRoomCostHtml, shoppingLinesFromCost } from './cost-export';
import { currentDesign, createEditorState, reduceEditor } from './reducer';
import { estimateRoomCost } from './room-cost';
import { sinkWorktops } from './sink-layout';
import { sinkRowOptions } from './sink-bases';
const now = Date.parse('2027-01-02T04:05:00Z');
const warsaw = { postcode: '00-002', now };
const krakow = { postcode: '30-001', now };
const base = createRoomDesign({ roomType: 'kuchnia', withStarterLayout: true });
const parts = ['238042', '238043', '238043'].map((sku) => ({
  url: cabinetModules.find((c) => c.sku === sku)!.sourceUrl,
}));
const room = { ...base, ...installRow(base, { ...kitchenRows(base)[0], parts })! };
const item = (sku: string) => WORKTOPS.find((c) => c.sku === sku)!;
const concrete = item('237979');
const choice = { type: 'selectWorktop' as const, id: topId(concrete) };
const one = reduceEditor(createEditorState(room), choice);
const saved = parseDesign(serializeDesign(currentDesign(one)))!;
const stock = { length: 3000, depth: 620 };
const pieces = (...list: number[]) =>
  list.map((length, i) => ({ length, number: i + 1, sinks: 0, depth: 600 }));
describe('Kitchen worktops from the actual layout', () => {
  it('ignores the editable wall span, counts a contiguous lower row once and splits gaps or changed heights', () => {
    expect(measureCounters(room)).toEqual(pieces(2400));
    const stands = room.items.filter((i) => i.kind === 'kitchen-counter');
    expect(stands).toHaveLength(3);
    expect(measureCounters({ ...room, items: [stands[0], stands[2]] })).toEqual(pieces(800, 800));
    expect(
      measureCounters({
        ...room,
        items: stands.map((s, i) => (i === 1 ? { ...s, heightM: s.heightM + 0.07 } : s)),
      })
    ).toEqual(pieces(800, 800, 800));
    expect(
      measureCounters({ ...room, items: stands.map((s) => ({ ...s, rotationDeg: 90, x: s.y, y: -s.x })) })
    ).toEqual(pieces(2400));
    expect(measureCounters({ ...room, items: [] })).toEqual([]);
    expect(
      measureCounters({
        ...room,
        items: [{ ...stands[0], model: { ...stands[0].model!, name: 'Szafka z blatem' } }],
      })
    ).toEqual([]);
  });
  it('respects sink depth in the preview and rejects shallow pieces even after buying one', () => {
    const set = sinkRowOptions(base).find((b) => b.key.startsWith('set-238042'))!;
    const d = currentDesign(
      reduceEditor(createEditorState(base), {
        type: 'fitSink',
        id: set.item.id,
        spec: { shopKey: 'store:leroymerlin:95484807', topDepthCm: 60.5, side: 'right' },
        create: set.create,
      })
    );
    const [counter] = sinkWorktops(d);
    expect(measureCounters(d)).toEqual([
      { number: 1, sinks: 1, depth: 605, length: Math.round(counter.surface.widthM * 1000) },
    ]);
    expect(topChoices(d, '237979')).toHaveLength(0);
    expect(topChoices(d, '83282281')).toHaveLength(1);
    expect(chooseWorktop(d, choice.id)).toBeUndefined();
    expect(worktopNotes({ ...d, goods: saved.goods }).join(' ')).toContain('nie pasują');
  });
  it('allows exact ends, reserves saw kerf between cuts and never splices a single row', () => {
    expect(cutWorktops(pieces(3000), stock)).toMatchObject([{ used: 3000, left: 0 }]);
    expect(cutWorktops(pieces(2400), { length: 3040, depth: 600 })).toMatchObject([{ left: 637 }]);
    expect(cutWorktops(pieces(1500, 1497), stock)).toHaveLength(1);
    expect(cutWorktops(pieces(1500, 1498), stock)).toHaveLength(2);
    expect(cutWorktops(pieces(3001), stock)).toBeUndefined();
    expect(cutWorktops(pieces(2000), { ...stock, depth: 599 })).toBeUndefined();
    for (const v of [0, -5, 2.1, NaN, Infinity]) expect(cutWorktops(pieces(v), stock)).toBeUndefined();
    // Greedy packing would waste one board.
    expect(cutWorktops(pieces(2397, 1997, 1197, 797, 797, 797), { ...stock, length: 4000 })).toHaveLength(2);
  });
  it('covers exactly the same cards in browsing and ordering, with all four stores and working Polish search', () => {
    expect(new Set(WORKTOPS.map((c) => c.store)).size).toBe(4);
    const all = localDepartment();
    const linked = new Map(all.filter((o) => o.section === 'Blaty').map((o) => [o.good.id, o.good]));
    for (const c of WORKTOPS) {
      expect(worktopByUrl(c.sourceUrl)).toBe(c);
      expect(linked.get(topId(c))).toMatchObject({
        name: c.name,
        unit: 'szt.',
        image: c.image,
        price: c.value,
        url: c.sourceUrl,
      });
    }
    expect(topChoices(room, 'czarny blat', 'merkurymarket', 28).map((i) => i.c)).toContain(concrete);
    expect(topChoices(room, '5601782')[0].c).toBe(concrete);
    expect(topChoices(room, '237979', undefined, 38)).toHaveLength(0);
    expect(storeCondition(concrete.sourceUrl)).toContain('304 × 60 cm');
    expect(searchLocalGoods('czarny blat').map((g) => g.id)).toContain(choice.id);
  });
  it('preserves one shopping line through save, export, replacement, undo and protects owned materials', () => {
    expect(saved.goods?.filter((g) => g.id === choice.id)).toMatchObject([{ quantity: 1, price: 249.95 }]);
    expect(estimateRoomCost(saved).totalPLN).toBeCloseTo(estimateRoomCost(room).totalPLN + 249.95);
    expect(shoppingLinesFromCost(saved).filter((l) => l.name.includes('K205'))).toHaveLength(1);
    for (const out of [buildRoomCostSummary(saved), buildRoomCostHtml(saved)])
      expect(out).toContain('63,7 cm długości');
    expect(reduceEditor(one, choice)).toBe(one);
    const id = topId(item('237976'));
    expect(reduceEditor(one, { ...choice, id })).toBe(one);
    const replaced = reduceEditor(one, { ...choice, id, replaceId: choice.id });
    expect(currentDesign(replaced).goods?.some((g) => g.id === choice.id)).toBe(false);
    expect(currentDesign(replaced).goods?.some((g) => g.id === id)).toBe(true);
    expect(currentDesign(reduceEditor(replaced, { type: 'undo' })).goods).toEqual(currentDesign(one).goods);
    expect(chooseWorktop({ ...saved, ownedItemIds: [choice.id] }, id, choice.id)).toBeUndefined();
    expect(canReplaceTop({ ...saved, goods: [...saved.goods!, ...currentDesign(replaced).goods!] })).toBe(
      false
    );
  });
  it('recomputes when adding a second run and retains the manual unit price', () => {
    const changed = {
      ...saved,
      items: [
        ...saved.items,
        ...saved.items
          .filter((i) => i.kind === 'kitchen-counter')
          .map((m) => ({ ...m, y: m.y + 2, id: m.id + '-2' })),
      ],
      priceOverrides: { [choice.id]: 222.22 },
    };
    expect(worktopNotes(changed).join(' ')).toContain('Brakuje 1 szt.');
    expect(topChoices(changed, '237979')[0]).toMatchObject({ add: 2, total: 44444 });
    expect(chooseWorktop(changed, choice.id, choice.id)?.find((g) => g.id === choice.id)?.quantity).toBe(2);
  });
});
describe('Freight for whole kitchen worktops', () => {
  it('shows the difference against the saved top, not its full price twice', () => {
    const before = priorRoomOrders(room, warsaw);
    const other = topChoices(saved, '237976');
    expect(compareWorktops(saved, other, warsaw, before)[0].difference).toBe(5000);
    expect(compareWorktops(saved, topChoices(saved, '237979'), warsaw, before)[0].difference).toBe(0);
    expect(
      compareWorktops(saved, topChoices(saved, '83282281'), warsaw, before)[0].difference
    ).toBeUndefined();
    expect(compareWorktops(saved, topChoices(saved, '83282281'))[0].difference).toBe(12505);
    const changed = { ...saved, priceOverrides: { [choice.id]: 210 } };
    expect(compareWorktops(changed, other)[0].difference).toBe(8995);
    expect(compareWorktops(changed, other, warsaw, before)[0].difference).toBeUndefined();
  });
  it('compares separate shipping without adding a tariff twice or sharing minimums', () => {
    const options = topChoices(room, '168688');
    const [joint] = compareAdditions(options, warsaw, priorRoomOrders(room, warsaw));
    expect(joint.quote).toMatchObject({
      shipping: { grosze: 19800, orders: 2, worktopFee: 9900 },
      delivered: 144400,
    });
    const [regional] = compareAdditions(options, krakow, priorRoomOrders(room, krakow));
    expect(regional.quote).toMatchObject({ shipping: { grosze: 4500, reason: 'area' }, delivered: 129100 });
  });
  it('validates every observed basket, including one shared courier charge for cabinets, a worktop and handles', () => {
    expect(WORKTOP_BASKETS.length).toBeGreaterThanOrEqual(16);
    for (const bill of WORKTOP_BASKETS) {
      const rows = bill.products
        .map((p) => ({
          sku: p.sku,
          unit: 'szt.',
          quantity: p.quantity,
          amount: Math.round(p.unitPLN * 100) * p.quantity,
        }))
        .reverse();
      const subtotal = rows.reduce((n, r) => n + r.amount, 0);
      const exact = checkedCheckout(rows, subtotal, now, [bill]);
      expect(exact?.grosze).toBe(Math.round(bill.value * 100));
      expect(groupDelivery('merkurymarket', subtotal, false, warsaw, rows, now).grosze).toBe(exact?.grosze);
      expect(groupDelivery('merkurymarket', subtotal, false, krakow, rows, now).grosze).toBe(4500);
      expect(checkedCheckout([...rows, rows[0]], subtotal, now, [bill])).toBeUndefined();
    }
  });
  it('quotes the same additional amount and total before and after purchase', () => {
    const options = topChoices(room, '237979');
    const [alone] = compareAdditions(options, warsaw);
    expect(alone.quote).toMatchObject({ delivered: 34895, change: 34895 });
    const [joint] = compareAdditions(options, warsaw, priorRoomOrders(room, warsaw));
    expect(joint.quote).toMatchObject({ delivered: 111595, change: 24995, baseline: 86600 });
    const mm = buildOrders(
      [saved],
      { postcode: warsaw.postcode, shareTools: false, pickup: false },
      [],
      [],
      now
    ).orders.find((o) => o.store === 'merkurymarket')!;
    expect(mm.subtotal + mm.delivery.grosze!).toBe(joint.quote!.delivered);
    expect(mm.delivery.checkoutAt).toBe('2027-01-02');
    expect(compareAdditions(topChoices(room, '83282281'), warsaw)[0].quote?.delivered).toBeUndefined();
  });
  it('refuses to extrapolate national freight to a different quantity, price, unknown address or expired rate', () => {
    const quote = (quantity: number, amount: number, postcode = '00-002', time = now) =>
      groupDelivery(
        'merkurymarket',
        amount,
        false,
        { postcode },
        [{ sku: '237979', quantity, unit: 'szt.', amount }],
        time
      );
    expect(quote(1, 24995).grosze).toBe(9900);
    expect(quote(2, 49990).grosze).toBe(9900);
    expect(quote(3, 74985).grosze).toBeUndefined();
    expect(quote(1, 24996).grosze).toBeUndefined();
    expect(quote(1, 24995, '30-020').reason).toBe('choose');
    expect(quote(1, 24995, '00-002', now + 31 * 86400000).reason).toBe('expired');
    expect(quote(1, 24995, '00').grosze).toBeUndefined();
  });
});
