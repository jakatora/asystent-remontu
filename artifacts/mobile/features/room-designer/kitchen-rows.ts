import type { PlacedItem, RoomDesign } from '@/types/room-designer';
import { generateId } from '@/shared/lib/id';
import { alreadyOnList, type FixtureCard } from './fixture-products';
import { candidateForCard, fixtureLabel, swatch } from './store-furniture';
import { moduleCard, type KitchenDraft, type RowLevel } from './kitchen-modules';
import { fitsAtPosition } from './fixture-placement';
import { aabbOverlap, clampOpening, findClearanceIssues, itemAabb, openingClearance } from './geometry';
import { swingConflicts } from './opening-products';
import { parseDecimal, parsePurchasePrice } from './products';
import { roomOutline } from './room-shape';
import { installedSink } from './sink-layout';
import { itemBaseYM } from './placement';
import { atWall, cmText, initialMount, mountSegments, wallRelative } from './wall-mount';

type Segment = ReturnType<typeof mountSegments>[number];
export type RowSpace = { segment: Segment; left: number; span: number };
const eps = 0.00001;
const centimetres = (s: string) => {
  const cm = parseDecimal(s, 0, 2000);
  return cm != null ? cm / 100 : undefined;
};
const levelOf = (card: FixtureCard): RowLevel => (card.cabinet === 'upper' ? 'upper' : 'lower');
const cut = (d: RoomDesign, ids: readonly string[]) => ({
  ...d,
  items: d.items.filter((i) => !ids.includes(i.id)),
});

export function kitchenRows(d: RoomDesign) {
  const walls = mountSegments(d);
  const units = d.items
    .flatMap((item) => {
      const card = item.model && moduleCard(item.model.url);
      const placeholder = !item.model && item.kind === 'kitchen-counter';
      if ((!placeholder && !card) || item.rotationDeg % 90) return [];
      const fields = initialMount(d, item);
      const wall = walls.find((w) => w.id === fields.segment);
      if (!wall) return [];
      const { start, width, gap } = wallRelative(wall, item);
      if (
        !placeholder &&
        (Math.abs(gap) > eps ||
          start < -eps ||
          card?.kind !== item.kind ||
          Math.abs(width - card.widthCm / 100) > eps ||
          Math.abs(item.heightM - card.heightCm / 100) > eps ||
          Math.abs(item.depthM - card.depthCm / 100) > eps)
      )
        return [];
      return [
        {
          item,
          card,
          wall,
          width,
          start: Math.max(0, start),
          level: card ? levelOf(card) : ('lower' as const),
          bottom: itemBaseYM(item, d.heightM),
        },
      ];
    })
    .sort((a, b) => a.wall.id.localeCompare(b.wall.id) || a.bottom - b.bottom || a.start - b.start);
  const rows: KitchenDraft[] = [];
  const widths: number[] = [];
  const saved: PlacedItem['kitchenRow'][] = [];
  for (const u of units) {
    const row = rows.at(-1);
    const idx = rows.length - 1;
    if (
      u.card &&
      row &&
      row.parts.length &&
      row.segment === u.wall.id &&
      row.level === u.level &&
      saved[idx]?.group === u.item.kitchenRow?.group &&
      row.bottom === cmText(u.bottom) &&
      Math.abs(centimetres(row.left)! + widths[idx] - u.start) < 0.0001
    ) {
      widths[idx] += u.width;
      row.span = cmText(widths[idx]);
      row.edit.push(u.item.id);
      row.parts.push({ id: u.item.id, url: u.item.model!.url });
    } else {
      rows.push({
        segment: u.wall.id,
        level: u.level,
        bottom: cmText(u.bottom),
        left: cmText(u.start),
        span: cmText(u.width),
        edit: [u.item.id],
        parts: u.card ? [{ id: u.item.id, url: u.item.model!.url }] : [],
      });
      widths.push(u.width);
      saved.push(u.item.kitchenRow);
    }
  }
  // Geometry is authoritative if the user moved a cabinet in 2D or resized the room.
  rows.forEach((row, i) => {
    const run = saved[i];
    if (!run || run.segment !== row.segment || run.count !== row.parts.length) return;
    const wall = walls.find((s) => s.id === row.segment);
    if (
      wall &&
      Math.abs(run.leftM - centimetres(row.left)!) < eps &&
      run.spanM >= widths[i] - eps &&
      run.leftM + run.spanM <= wall.length + eps
    )
      row.span = cmText(run.spanM);
  });
  return rows;
}
function projected(s: Segment, x: number, y: number) {
  return s.wall === 'north'
    ? x - s.x1
    : s.wall === 'south'
      ? s.x1 - x
      : s.wall === 'east'
        ? y - s.y1
        : s.y1 - y;
}
function inSwing(d: RoomDesign, i: PlacedItem) {
  return d.openings.some((o) => o.swing === 'in' && swingConflicts({ ...d, items: [i] }, o).length > 0);
}
// Partition a wall at room corners, furniture edges and openings. Check the
// actual height and depth for each interval, including perpendicular doors.
export function rowSpaces(d: RoomDesign, draft: Pick<KitchenDraft, 'level' | 'bottom' | 'edit'>) {
  const room = cut(d, draft.edit);
  const upper = draft.level === 'upper';
  const base = upper ? centimetres(draft.bottom) : 0;
  if (base == null) return [];
  const probe: PlacedItem = {
    id: 'preview-probe',
    kind: upper ? 'wall-cabinet' : 'kitchen-counter',
    widthM: 0.1,
    heightM: upper ? 0.72 : 0.85,
    depthM: upper ? 0.35 : 0.6,
    rotationDeg: 0,
    x: 0,
    y: 0,
    name: '',
    color: '#ffffff',
  };
  const spaces: RowSpace[] = [];
  for (const segment of mountSegments(room)) {
    const edges = [0, segment.length, ...roomOutline(room).map((p) => projected(segment, p.x, p.y))];
    const boxes = [
      ...room.items.map(itemAabb),
      ...room.openings.map((o) => openingClearance(room, clampOpening(room, o))),
    ];
    for (const box of boxes)
      edges.push(projected(segment, box.minX, box.minY), projected(segment, box.maxX, box.maxY));
    const cuts = [...new Set(edges.filter((t) => t >= 0 && t <= segment.length))].sort((a, b) => a - b);
    for (let n = 1; n < cuts.length; n++) {
      const left = cuts[n - 1],
        span = cuts[n] - left;
      if (span <= eps) continue;
      const placed = atWall(segment, { ...probe, widthM: span }, left, base);
      if (!fitsAtPosition(room, placed) || inSwing(room, placed)) continue;
      const last = spaces.at(-1);
      if (last?.segment === segment && Math.abs(last.left + last.span - left) < eps) last.span += span;
      else spaces.push({ segment, left, span });
    }
  }
  return spaces.filter((s) => s.span >= 0.14999).sort((a, b) => b.span - a.span);
}

export function startKitchenRow(d: RoomDesign, level: RowLevel): KitchenDraft {
  const bottom = level === 'upper' ? cmText(Math.min(1.45, d.heightM - 0.77)) : '0';
  const free = rowSpaces(d, { level, bottom, edit: [] })[0];
  const wall = free?.segment ?? mountSegments(d)[0];
  return {
    level,
    bottom,
    left: cmText(free?.left ?? 0),
    span: cmText(free?.span ?? wall.length),
    segment: wall.id,
    edit: [],
    parts: [],
  };
}

function fromCard(card: FixtureCard, id: string): PlacedItem {
  const body = swatch(card.colour);
  return {
    id,
    kind: card.kind,
    x: 0,
    y: 0,
    widthM: card.widthCm / 100,
    heightM: card.heightCm / 100,
    depthM: card.depthCm / 100,
    rotationDeg: 0,
    name: fixtureLabel(card),
    color: body ?? '#F5F5F4',
    materials: { body, accent: swatch(card.caseColour) },
    model: candidateForCard(card).model,
  };
}

export function kitchenPreview(design: RoomDesign, draft: KitchenDraft) {
  const room = cut(design, draft.edit);
  const wall = mountSegments(design).find((s) => s.id === draft.segment);
  const left = centimetres(draft.left),
    span = centimetres(draft.span);
  const bottom = draft.level === 'upper' ? centimetres(draft.bottom) : 0;
  const error = (message: string) => ({ valid: false as const, message });
  if (!wall || left == null || span == null || span < 0.05 || bottom == null)
    return error('Sprawdź odległość, szerokość rzędu i wysokość w cm.');
  if (
    draft.edit.length &&
    !kitchenRows(design).some(
      (r) => r.edit.length === draft.edit.length && r.edit.every((v, i) => draft.edit[i] === v)
    )
  )
    return error('Układ ściany uległ zmianie. Otwórz rząd ponownie.');
  if (left + span > wall.length + eps)
    return error('Wybrany odcinek jest za długi o ' + cmText(left + span - wall.length) + ' cm.');
  if (draft.parts.length > 24) return error('W jednym rzędzie można ustawić do 24 szafek.');
  const kept = new Set<string>();
  const consumed = new Set<string>();
  const goods = design.goods?.map((g) => ({ ...g }));
  const units: {
    card: FixtureCard;
    item: PlacedItem;
    start: number;
    price?: number;
    owned: boolean;
    problem?: string;
    fromList: boolean;
    manual?: number;
  }[] = [];
  let width = 0,
    cost = 0,
    missing = 0;
  for (const [index, part] of draft.parts.entries()) {
    const card = moduleCard(part.url);
    if (!card || levelOf(card) !== draft.level)
      return error('Brak właściwego modelu. Wybierz szafkę ponownie.');
    const old = part.id ? design.items.find((i) => i.id === part.id && i.model?.url === part.url) : undefined;
    if (part.id && (!old || !draft.edit.includes(part.id) || kept.has(part.id)))
      return error('Sprawdź powtórzoną pozycję w rzędzie.');
    if (old) kept.add(old.id);
    const item = atWall(wall, old ?? fromCard(card, 'preview-' + index), left + width, bottom);
    const prior = !old && alreadyOnList({ ...design, goods }, part.url);
    const extra = prior && goods?.find((g) => g.id === prior.id && g.quantity > 0);
    const sourceId = old?.id ?? (extra ? extra.id : undefined);
    const owned = !!sourceId && !!design.ownedItemIds?.includes(sourceId);
    if (extra) {
      extra.quantity--;
      if (extra.quantity === 0) consumed.add(extra.id);
    }
    const savedPrice = old
      ? design.priceOverrides?.[old.id]
      : extra
        ? (design.priceOverrides?.[extra.id] ?? (extra.price !== card.value ? extra.price : undefined))
        : undefined;
    const typed = part.unitPrice !== undefined && !owned;
    const value = typed ? parsePurchasePrice(part.unitPrice!) : savedPrice;
    const invalidPrice = typed && Number.isNaN(value);
    const manual = invalidPrice ? undefined : value;
    const price = owned ? 0 : invalidPrice ? undefined : (manual ?? item.model?.price);
    if (price == null) missing++;
    else cost += Math.round(price * 100);
    const end = width + item.widthM;
    const problem = invalidPrice
      ? 'Wpisz cenę, np. 249,95 zł, albo wyczyść pole.'
      : end > span + eps
        ? 'Poza odcinkiem o ' + cmText(end - span) + ' cm'
        : bottom + item.heightM > design.heightM + eps
          ? 'Ponad sufitem o ' + cmText(bottom + item.heightM - design.heightM) + ' cm'
          : inSwing(room, item)
            ? 'Utrudnia otwarcie drzwi'
            : !fitsAtPosition(room, item)
              ? obstruction(room, item, bottom)
              : undefined;
    units.push({ item, card, start: width, price, manual, owned, problem, fromList: !!extra });
    width = end;
  }
  const items = [...room.items, ...units.map((u) => u.item)];
  if (units.length) {
    const updated = { ...room, items };
    for (const i of items) {
      if (!i.fittedSink) continue;
      const problem = installedSink(updated, i)?.problem;
      if (!problem) continue;
      const attached = units.find(u => u.item.id === i.id);
      if (attached) attached.problem ??= problem;
      else if (!installedSink(design, i)?.problem) units[0].problem ??= 'Zlew na sąsiedniej szafce · ' + problem;
    }
  }
  const conflicts = units.filter((u) => u.problem);
  const warning =
    !conflicts.length &&
    findClearanceIssues({ ...room, items }).some(
      (i) => i.reason === 'front' && units.some((u) => u.item.id === i.itemId)
    );
  const mixedHeight =
    new Set(units.filter((u) => u.card.cabinet === 'lower').map((u) => u.card.heightCm)).size > 1;
  return {
    valid: true as const,
    wall,
    left,
    span,
    bottom,
    units,
    width,
    cost,
    missing,
    room,
    warning,
    mixedHeight,
    goods: goods?.filter((g) => g.quantity),
    consumed,
    free: Math.max(0, span - width),
    kept,
    conflicts,
  };
}
function obstruction(d: RoomDesign, item: PlacedItem, base: number) {
  const box = itemAabb(item);
  const other = d.items.find((o) => {
    const y = itemBaseYM(o, d.heightM);
    return y + o.heightM > base + eps && y < base + item.heightM - eps && aabbOverlap(itemAabb(o), box, eps);
  });
  if (other) return 'Kolizja z wyposażeniem · ' + other.name;
  const hole = d.openings.find(
    (o) =>
      o.sillM < base + item.heightM - eps &&
      o.sillM + o.heightM > base + eps &&
      aabbOverlap(openingClearance(d, o), box, eps)
  );
  if (hole) return hole.kind === 'window' ? 'Zasłania okno' : 'Blokuje drzwi';
  return 'Poza obrysem pomieszczenia';
}
export type KitchenPreview = Extract<ReturnType<typeof kitchenPreview>, { valid: true }>;
export function installRow(design: RoomDesign, draft: KitchenDraft) {
  const plan = kitchenPreview(design, draft);
  if (!plan.valid || !plan.units.length || plan.conflicts.length) return;
  return applyKitchenPlan(design, draft, plan, false);
}
// Preview and commit use the same list transfers, ownership and price overrides.
// Preview IDs remain stable until the reducer performs the actual installation.
export function applyKitchenPlan(design: RoomDesign, draft: KitchenDraft, plan: KitchenPreview, preview: boolean) {
  const prices = { ...design.priceOverrides };
  const removed = draft.edit.filter((id) => !plan.kept.has(id));
  const owned = new Set(design.ownedItemIds);
  for (const id of [...removed, ...plan.consumed]) {
    delete prices[id];
    owned.delete(id);
  }
  const kitchenRow = {
    group: preview ? 'preview-row' : generateId('run'),
    segment: draft.segment,
    leftM: plan.left,
    spanM: plan.span,
    count: plan.units.length,
  };
  const placed = plan.units.map((u,index) => {
    if (plan.kept.has(u.item.id)) {
      if(!u.owned && draft.parts[index].unitPrice !== undefined){
        if(u.manual==null)delete prices[u.item.id];
        else prices[u.item.id]=u.manual;
      }
      return { ...u.item, kitchenRow };
    }
    const id = preview ? u.item.id : generateId('itm');
    if (u.manual != null) prices[id] = u.manual;
    if (u.owned) owned.add(id);
    return { ...u.item, id, kitchenRow };
  });
  return {
    items: [...plan.room.items, ...placed],
    priceOverrides: prices,
    goods: plan.goods,
    ownedItemIds: owned.size ? [...owned] : undefined,
  };
}
