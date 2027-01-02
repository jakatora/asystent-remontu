import type { RoomDesign, RoomGood } from '@/types/room-designer';
import { WORKTOPS } from '@/data/designer-worktops';
import { sinkRun, sinkSupport } from './sink-layout';
import { stores } from './store-finishes';
import { matchesTerms, productTerms } from './search';
import { topId, topSize, cmLength, worktopTerms, worktopById, type Worktop } from './worktop-index';

export type CounterRun = { length: number; depth: number; sinks: number; number: number };
const ceilMm = (m: number) => Math.ceil(m * 1000 - 1e-6);
export const kerf = 3;
export const topCaution =
  'Przyjmujemy 3 mm na cięcie. Bez naddatków, kosztów cięcia, obrzeży i montażu. Przed zakupem sprawdź wymiary, grubość, krawędzie i szablon zlewu.';

// Use actual connected cabinets, never the editable wall span, which can include a free gap.
// Run the very same rear-edge and height checks as the preview, including on rotated walls.
export function measureCounters(room: RoomDesign) {
  const segments: CounterRun[] = [];
  const bases = room.items.filter(
    (i) => i.kind === 'kitchen-counter' && !/\bz blatem\b/i.test(i.model?.name ?? '')
  );
  const layout = { ...room, items: bases.filter((i) => i.model) };
  const seen = new Set<string>();
  for (const item of bases) {
    if (seen.has(item.id)) continue;
    const members = item.model ? sinkRun(item, 60, sinkSupport(layout, item)).members : [item];
    if (members.some((m) => seen.has(m.id))) return [];
    members.forEach((m) => seen.add(m.id));
    const sinks = members.flatMap((m) =>
      m.fittedSink ? [Math.ceil(m.fittedSink.topDepthCm * 10 - 1e-6)] : []
    );
    const depth = Math.max(...members.map((m) => ceilMm(m.depthM)), ...(sinks.length ? sinks : [600]));
    const length = ceilMm(members.reduce((n, m) => n + m.widthM, 0));
    if (!Number.isSafeInteger(length) || !Number.isSafeInteger(depth) || length <= 0 || depth <= 0) return [];
    segments.push({ length, depth, number: segments.length + 1, sinks: sinks.length });
  }
  return segments;
}
type Board = { runs: CounterRun[]; used: number };
export function cutWorktops(runs: readonly CounterRun[], stock: Pick<Worktop, 'length' | 'depth'>) {
  const { length, depth } = stock;
  if (
    !runs.length ||
    ![length, depth].every((n) => Number.isSafeInteger(n) && n > 0) ||
    runs.some(
      (r) =>
        !Number.isSafeInteger(r.length) ||
        r.length <= 0 ||
        r.length > length ||
        !Number.isSafeInteger(r.depth) ||
        r.depth <= 0 ||
        r.depth > depth
    )
  )
    return;
  const queue = [...runs].sort((a, b) => b.length - a.length || a.number - b.number);
  const capacity = length + kerf;
  const lower = Math.ceil(queue.reduce((s, r) => s + r.length + kerf, 0) / capacity);
  // Fit each run as a single piece, leaving the factory edge at the front. A separate
  // lengthwise cut to trim the back cannot produce a second front piece.
  const add = (b: Board | undefined, r: CounterRun) => ({
    runs: [...(b?.runs ?? []), r],
    used: (b?.used ?? 0) + (b ? kerf : 0) + r.length,
  });
  let best: Board[] = [];
  for (const r of queue) {
    const i = best.findIndex((b) => b.used + kerf + r.length <= length);
    if (i < 0) best.push(add(undefined, r));
    else best[i] = add(best[i], r);
  }
  // Bounded exact search for small kitchens, with a feasible first-fit plan as a fallback.
  let budget = 16000;
  const bins: Board[] = [];
  function visit(i: number) {
    if (--budget < 0 || best.length === lower || bins.length >= best.length) return;
    if (i === queue.length) {
      best = [...bins];
      return;
    }
    const r = queue[i];
    const tested = new Set<number>();
    for (let j = 0; j < bins.length; j++) {
      const old = bins[j];
      if (tested.has(old.used) || old.used + kerf + r.length > length) continue;
      tested.add(old.used);
      bins[j] = add(old, r);
      visit(i + 1);
      bins[j] = old;
    }
    if (bins.length + 1 < best.length) {
      bins.push(add(undefined, r));
      visit(i + 1);
      bins.pop();
    }
  }
  if (queue.length <= 16 && best.length > lower) visit(0);
  return best.map((b) => ({ ...b, left: Math.max(0, length - b.used - kerf) }));
}
export function boardNote(b: Board & { left: number }, index: number) {
  return (
    'Blat ' +
    (index + 1) +
    ' · ' +
    b.runs.map((r) => 'odc. ' + r.number + ' (' + topSize(r) + ')').join(' + ') +
    (b.left ? ' · zostanie ok. ' + cmLength(b.left) + ' cm długości' : ' · bez reszty na długość')
  );
}
export const selectedTops = (design: RoomDesign) => (design.goods ?? []).filter((g) => worktopById(g.id));
export function canReplaceTop(design: RoomDesign, selected = selectedTops(design)) {
  if (!selected.length) return true;
  const good = selected[0];
  return (
    selected.length === 1 &&
    good.kind === 'material' &&
    good.unit === 'szt.' &&
    good.url === worktopById(good.id)?.sourceUrl &&
    !design.ownedItemIds?.includes(good.id)
  );
}
export function worktopNotes(design: RoomDesign) {
  const selected = selectedTops(design);
  if (!selected.length) return [];
  if (selected.length > 1)
    return ['Na liście są różne blaty. Sprawdź podział na odcinki dla każdego modelu osobno.'];
  const current = selected[0];
  const c = worktopById(current.id)!;
  const runs = measureCounters(design);
  const plan = cutWorktops(runs, c);
  const label = c.name + ' · ' + topSize(c) + ' · grubość ' + c.thickness + ' mm';
  if (!plan || current.unit !== 'szt.')
    return [
      label,
      runs.length
        ? 'Sprawdź blat. Wymiary lub jednostka nie pasują do obecnej zabudowy.'
        : 'Brak dolnych szafek do obmiaru.',
    ];
  const diff = plan.length - current.quantity;
  return [
    label,
    'Obmiar dla obecnego układu · ' +
      plan.length +
      ' szt.' +
      (diff > 0 ? ' Brakuje ' + diff + ' szt.' : diff < 0 ? ' Na liście o ' + -diff + ' szt. więcej.' : ''),
    ...plan.map(boardNote),
    topCaution,
  ];
}
const catalog = WORKTOPS.map((c) => ({
  c,
  terms: productTerms([c.name, stores[c.store], c.sku, worktopTerms(c)].join(' ')),
}));
function worktopPrice(design: RoomDesign, c: Worktop, boards: NonNullable<ReturnType<typeof cutWorktops>>) {
  const id = topId(c);
  const prev = design.goods?.find((g) => g.id === id);
  const price = design.priceOverrides?.[id] ?? prev?.price ?? c.value;
  if (!Number.isFinite(price) || price <= 0 || boards.length > 9999 || design.ownedItemIds?.includes(id))
    return;
  const good: RoomGood = prev
    ? { ...prev, quantity: boards.length, price: prev.price ?? c.value }
    : {
        id,
        name: c.name,
        url: c.sourceUrl,
        quantity: boards.length,
        unit: c.unit,
        kind: 'material',
        price: c.value,
        image: c.image,
        store: stores[c.store] + ' · ' + c.fetchedAt.split('-').reverse().join('.'),
      };
  return {
    c,
    good,
    boards,
    price,
    add: boards.length,
    total: Math.round(price * 100) * boards.length,
    spare: boards.reduce((s, b) => s + c.length - b.used, 0),
  };
}
export function topChoices(design: RoomDesign, query: string, shop?: Worktop['store'], thickness?: number) {
  const runs = measureCounters(design),
    search = productTerms(query);
  if (!runs.length) return [];
  const plans = new Map<string, ReturnType<typeof cutWorktops>>();
  return catalog
    .flatMap(({ c, terms }) => {
      if (
        (shop && c.store !== shop) ||
        (thickness != null && c.thickness !== thickness) ||
        !matchesTerms(terms, search)
      )
        return [];
      const key = c.length + 'x' + c.depth;
      if (!plans.has(key)) plans.set(key, cutWorktops(runs, c));
      const boards = plans.get(key);
      const item = boards && worktopPrice(design, c, boards);
      return item ? [item] : [];
    })
    .sort((a, b) => a.total - b.total || a.spare - b.spare || a.c.name.localeCompare(b.c.name, 'pl'));
}
// Recalculate in the reducer. Never remove an unrelated item or accept a stale replacement.
export function chooseWorktop(design: RoomDesign, id: string, replaceId?: string) {
  const selected = selectedTops(design);
  if (!canReplaceTop(design, selected) || selected[0]?.id !== replaceId) return;
  const c = worktopById(id);
  if (!c) return;
  const boards = cutWorktops(measureCounters(design), c);
  const next = boards && worktopPrice(design, c, boards);
  if (!next || (id === replaceId && next.add === selected[0].quantity)) return;
  return [...(design.goods ?? []).filter((g) => g.id !== replaceId), next.good];
}
