import type { RoomDesign, WallId, WallMural, RoomGood } from '@/types/room-designer';
import { shapedWallLength, mainSegment } from './room-shape';
import { WALL_IDS, WALL_LABELS_PL } from './walls';
import { parseProductLink } from './product-link';
import { isMuralName } from './paper-size';

export const mainImage = (image?: string) =>
  !!image &&
  /^https:\/\/media\.adeo\.com\/(?:mkp|media)\/[a-zA-Z0-9_-]+\/media\.jpe?g(?:\?[^#\s]*)?$/i.test(image);
export function canPlaceMural(good: RoomGood) {
  const ref = good.url && parseProductLink(good.url);
  return (
    !!ref &&
    good.id === 'store:' + ref.store + ':' + ref.sku &&
    good.kind === 'material' &&
    good.unit === 'szt.' &&
    isMuralName(good.name)
  );
}
const positions = ['start', 'center', 'end'];
export function validMural(value: unknown): value is WallMural {
  if (!value || typeof value !== 'object') return false;
  const { good, widthCm, heightCm, panels, vertical, horizontal, color, usePhoto, subtractPaint } =
    value as WallMural;
  return (
    !!good &&
    typeof good.url === 'string' &&
    typeof good.name === 'string' &&
    good.name.length <= 600 &&
    (good.image == null ||
      (typeof good.image === 'string' &&
        /^https:\/\/(?:media\.adeo\.com|www\.merkurymarket\.pl|(?:media|api)\.bricomarche\.pl|media\d*\.castorama\.pl)\//.test(
          good.image
        ))) &&
    (good.store == null || typeof good.store === 'string') &&
    good.quantity === 1 &&
    (good.price == null || (Number.isFinite(good.price) && good.price > 0 && good.price < 1e8)) &&
    canPlaceMural(good) &&
    Number.isFinite(widthCm) &&
    Number.isFinite(heightCm) &&
    widthCm >= 15 &&
    widthCm <= 2000 &&
    heightCm >= 15 &&
    heightCm <= 1000 &&
    (panels == null || (Number.isInteger(panels) && panels >= 1 && panels <= 100)) &&
    positions.includes(vertical) &&
    positions.includes(horizontal) &&
    typeof subtractPaint === 'boolean' &&
    typeof usePhoto === 'boolean' &&
    (!usePhoto || mainImage(good.image)) &&
    typeof color === 'string' &&
    /^#[a-f0-9]{6}$/i.test(color)
  );
}
export function readMurals(value: unknown) {
  if (!value || typeof value !== 'object') return;
  const accepted: Partial<Record<WallId, WallMural>> = {};
  for (const w of WALL_IDS) {
    const entry = (value as Record<string, unknown>)[w];
    if (validMural(entry)) accepted[w] = entry;
  }
  return Object.keys(accepted).length ? accepted : undefined;
}
const align = (gap: number, side: WallMural['horizontal']) =>
  side === 'start' ? 0 : side === 'center' ? gap / 2 : gap;
export type MuralRect = { left: number; bottom: number; right: number; top: number };
export function rectArea(r: MuralRect) {
  return Math.max(0, r.top - r.bottom) * Math.max(0, r.right - r.left);
}
const overlap = (a: MuralRect, b: MuralRect) => ({
  left: Math.max(a.left, b.left),
  right: Math.min(a.right, b.right),
  bottom: Math.max(a.bottom, b.bottom),
  top: Math.min(a.top, b.top),
});
function subtract(a: MuralRect, b: MuralRect) {
  const clip = overlap(a, b);
  if (rectArea(clip) < 1e-10) return [a];
  return [
    { ...a, right: clip.left },
    { ...a, left: clip.right },
    { ...clip, bottom: a.bottom, top: clip.bottom },
    { ...clip, bottom: clip.top, top: a.top },
  ].filter((p) => rectArea(p) > 1e-10);
}
// Left and right as seen facing the wall from inside. Offsets in plans start
// at west/north, so the two opposite elevations need a coordinate reversal.
export function muralLayout(design: RoomDesign, wall: WallId, m: WallMural) {
  const width = shapedWallLength(design, wall),
    height = design.heightM;
  const reversed = wall === 'south' || wall === 'west';
  const w = m.widthCm / 100,
    h = m.heightCm / 100;
  const left = align(width - w, m.horizontal),
    bottom = align(height - h, m.vertical);
  const picture = { left, bottom, right: left + w, top: bottom + h };
  const wallBox = { left: 0, bottom: 0, right: width, top: height };
  const frame = overlap(picture, wallBox);
  let pieces = [frame],
    free = [wallBox];
  const openings = design.openings
    .filter((o) => o.wall === wall)
    .map((o) => {
      const x = reversed ? width - o.offsetM - o.widthM : o.offsetM;
      const box = overlap(wallBox, {
        left: x,
        right: x + o.widthM,
        bottom: o.sillM,
        top: o.sillM + o.heightM,
      });
      pieces = pieces.flatMap((p) => subtract(p, box));
      free = free.flatMap((p) => subtract(p, box));
      return { ...box, kind: o.kind, cut: rectArea(overlap(frame, box)) > 1e-7 };
    });
  const total = (a: MuralRect[]) => a.reduce((s, p) => s + rectArea(p), 0);
  const covered = total(pieces);
  return {
    width,
    height,
    w,
    h,
    reversed,
    picture,
    frame,
    openings,
    pieces,
    covered,
    gap: Math.max(0, total(free) - covered),
    cut: Math.max(0, w * h - rectArea(frame)),
    holes: Math.max(0, rectArea(frame) - covered),
  };
}
// The outline is clockwise. A wall viewed from the room runs from the
// segment's first point to its last, including on the two reversed faces.
export function muralPlanLines(d: RoomDesign) {
  if (!d.murals) return [];
  return WALL_IDS.flatMap((wall) => {
    const m = d.murals?.[wall];
    if (!m) return [];
    const { covered, width, frame } = muralLayout(d, wall, m);
    if (covered < 1e-6) return [];
    const seg = mainSegment(d, wall);
    const dx = (seg.x2 - seg.x1) / width,
      dy = (seg.y2 - seg.y1) / width;
    return [
      {
        wall,
        color: m.color,
        x1: seg.x1 + dx * frame.left - dy * 0.04,
        y1: seg.y1 + dy * frame.left + dx * 0.04,
        x2: seg.x1 + dx * frame.right - dy * 0.04,
        y2: seg.y1 + dy * frame.right + dx * 0.04,
      },
    ];
  });
}

const fmt = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',');
export function muralNote(d: RoomDesign, w: WallId, m: WallMural) {
  const l = muralLayout(d, w, m);
  return [
    WALL_LABELS_PL[w],
    fmt(m.widthCm) + ' × ' + fmt(m.heightCm) + ' cm',
    m.panels ? 'Pasy w komplecie · ' + m.panels : '',
    'Na ścianie ' + fmt(l.covered) + ' m²',
    l.cut > 0.00001 ? 'Docinka ' + fmt(l.cut) + ' m²' : '',
    l.holes > 0.00001 ? 'Otwory ' + fmt(l.holes) + ' m²' : '',
    !l.covered ? 'Zmień położenie po zmianie otworów' : '',
  ]
    .filter(Boolean)
    .join(' · ');
}
export function muralPurchases(d: RoomDesign, rows: readonly RoomGood[]) {
  const out = [...rows];
  for (const w of WALL_IDS) {
    const p = d.murals?.[w]?.good;
    if (!p) continue;
    const i = out.findIndex((g) => g.id === p.id);
    if (i < 0) out.push(p);
    else out[i] = { ...out[i], quantity: out[i].quantity + 1, price: out[i].price ?? p.price };
  }
  return out;
}
export function muralsFor(d: RoomDesign, id: string) {
  return WALL_IDS.filter((w) => d.murals?.[w]?.good.id === id);
}
export function muralChange(
  d: RoomDesign,
  wall: WallId,
  m?: WallMural,
  manual?: number,
  from?: WallId
): Partial<RoomDesign> | undefined {
  if (!WALL_IDS.includes(wall)) return;
  const murals = { ...d.murals },
    old = murals[wall];
  if (!m) {
    if (!old) return;
    delete murals[wall];
    return { murals };
  }
  if (!validMural(m) || muralLayout(d, wall, m).covered < 1e-6) return;
  const id = m.good.id;
  const moving = from && from !== wall;
  if (moving) {
    if (!WALL_IDS.includes(from) || !murals[from]) return;
    if (old) return;
    delete murals[from];
  }
  const prior = d.goods?.find((g) => g.id === id);
  let goods = d.goods;
  if (prior && old?.good.id !== id && (!moving || d.murals?.[from!]?.good.id !== id)) {
    if (!canPlaceMural(prior) || !Number.isInteger(prior.quantity) || prior.quantity < 1) return;
    goods = goods
      ?.map((g) => (g.id === id ? { ...g, quantity: g.quantity - 1 } : g))
      .filter((g) => g.quantity > 0);
  }
  const priceOverrides = { ...d.priceOverrides };
  if (manual != null) {
    if (!Number.isFinite(manual) || manual <= 0 || manual >= 1e8) return;
    priceOverrides[id] = manual;
  }
  murals[wall] = m;
  return { murals, goods, priceOverrides };
}
