import type { PlacedItem, RoomDesign, WallId } from '@/types/room-designer';
import { canAdjustMount, itemBaseYM, rotationForWall, wallForRotation, isCeilingKind } from './placement';
import { clampOpening, footprintInsideRoom, itemAabb, collisionLayer } from './geometry';
import { mainSegment, wallSegments } from './room-shape';
import { WALL_LABELS_PL } from './walls';
import { isDevice } from './electric-kind';
import { parseDecimal } from './products';

type Segment = ReturnType<typeof wallSegments>[number];
export type MountDraft = { segment: string; left: string; bottom: string };
export type WallProfile = {
  start: number;
  width: number;
  height: number;
  base: number;
  label: string;
  kind: 'window' | 'door' | 'item';
  id: string;
  conflict: boolean;
};
const EPS = 0.00001;
const flip = (wall: WallId) => wall === 'south' || wall === 'west';
const horizontal = (s: Segment) => s.wall === 'north' || s.wall === 'south';
const span = (s: Segment) => Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
export const cmText = (m: number) => String(Math.round(m * 10000) / 100).replace('.', ',');
export function mountSegments(d: RoomDesign) {
  const all = wallSegments(d);
  return all.map((s) => {
    const alike = all.filter((a) => a.wall === s.wall);
    const suffix = alike.length === 1 ? '' : ' ' + (alike.indexOf(s) + 1);
    return { ...s, name: WALL_LABELS_PL[s.wall] + suffix, length: span(s) };
  });
}
// The left edge is the one the viewer sees while standing in the room,
// facing the wall. This reverses plan coordinates for the south and west.
export function wallRelative(s: Segment, item: PlacedItem) {
  const b = itemAabb(item);
  const start =
    s.wall === 'north'
      ? b.minX - s.x1
      : s.wall === 'south'
        ? s.x1 - b.maxX
        : s.wall === 'east'
          ? b.minY - s.y1
          : s.y1 - b.maxY;
  const width = horizontal(s) ? b.maxX - b.minX : b.maxY - b.minY;
  const gap =
    s.wall === 'north'
      ? b.minY - s.y1
      : s.wall === 'south'
        ? s.y1 - b.maxY
        : s.wall === 'east'
          ? s.x1 - b.maxX
          : b.minX - s.x1;
  const depth = horizontal(s) ? b.maxY - b.minY : b.maxX - b.minX;
  return { start, width, gap, depth };
}
export function initialMount(
  d: RoomDesign,
  item: PlacedItem,
  wall = wallForRotation(item.rotationDeg)
): MountDraft {
  const choices = mountSegments(d)
    .filter((s) => s.wall === wall)
    .map((s) => {
      const r = wallRelative(s, item);
      return {
        s,
        r,
        cost: Math.abs(r.gap) + Math.max(0, -r.start) + Math.max(0, r.start + r.width - s.length),
      };
    });
  const { s, r } = choices.sort((a, b) => a.cost - b.cost)[0];
  const center = isDevice(item.kind);
  return { segment: s.id, left: cmText(Math.max(0, r.start) + (center?r.width/2:0)), bottom: cmText(itemBaseYM(item, d.heightM) + (center?item.heightM/2:0)) };
}
const overLabels: Partial<Record<PlacedItem['kind'], string>> = {
  washbasin: 'Nad umywalką',
  sink: 'Nad zlewem',
  washer: 'Nad pralką',
  dresser: 'Nad komodą',
  desk: 'Nad biurkiem',
  'tv-stand': 'Nad szafką RTV',
  'kitchen-counter': 'Nad blatem',
  stove: 'Nad kuchenką',
};
export function mountAnchors(d: RoomDesign, item: PlacedItem, replaceId?: string) {
  if(isDevice(item.kind)||item.kind==='towel-radiator'||item.kind==='wall-radiator')return [];
  return d.items.flatMap((other) => {
    const label = item.kind === 'washbasin'
      ? other.kind === 'mirror' ? 'Pod lustrem' : undefined
      : overLabels[other.kind];
    if (!label || other.id === replaceId || other.id === item.id) return [];
    const s = mountSegments(d)
      .filter((s) => s.wall === wallForRotation(other.rotationDeg))
      .find((s) => {
        const r = wallRelative(s, other);
        return r.gap >= -EPS && r.gap <= 0.25 && r.start >= -EPS && r.start + r.width <= s.length + EPS;
      });
    if (!s) return [];
    const r = wallRelative(s, other);
    const left = r.start + (r.width - item.widthM) / 2;
    if (left < -EPS || left + item.widthM > s.length + EPS) return [];
    return [{ id: other.id, label, wall: s.name, segment: s.id, left: cmText(Math.max(left, 0)) }];
  });
}
/** Wall coordinate zero is on the viewer's left when facing this wall. */
export function atWall(wall: Segment, item: PlacedItem, start: number, base: number): PlacedItem {
  const center = start + item.widthM / 2;
  const inset = item.depthM / 2;
  const sign = flip(wall.wall) ? -1 : 1;
  return {
    ...item,
    mountM: canAdjustMount(item) ? base : undefined,
    rotationDeg: rotationForWall(wall.wall),
    x: wall.x1 + (horizontal(wall) ? center * sign : wall.wall === 'west' ? inset : -inset),
    y: wall.y1 + (!horizontal(wall) ? center * sign : wall.wall === 'north' ? inset : -inset),
  };
}
export function mountLayout(d: RoomDesign, item: PlacedItem, draft: MountDraft, replaceId?: string) {
  const wall = mountSegments(d).find((s) => s.id === draft.segment);
  if (!wall || !canAdjustMount(item)) return;
  const left = parseDecimal(draft.left, 0, 10000);
  const bottom = parseDecimal(draft.bottom, 0, 10000);
  if (
    left == null ||
    bottom == null ||
    ![item.widthM, item.heightM, item.depthM].every((n) => Number.isFinite(n) && n > 0)
  )
    return;
  const center = isDevice(item.kind);
  const start = left / 100 - (center?item.widthM/2:0),
    base = bottom / 100 - (center?item.heightM/2:0),
    end = start + item.widthM,
    top = base + item.heightM;
  const placed = atWall(wall, item, start, base);
  const other: WallProfile[] = [];
  function add(p: Omit<WallProfile, 'conflict'>, inDepth: boolean) {
    const conflict =
      inDepth &&
      p.start < end - EPS &&
      p.start + p.width > start + EPS &&
      p.base < top - EPS &&
      p.base + p.height > base + EPS;
    other.push({ ...p, conflict });
  }
  if (mainSegment(d, wall.wall).id === wall.id) {
    for (const raw of d.openings.filter((o) => o.wall === wall.wall)) {
      const o = clampOpening(d, raw);
      add(
        {
          start: flip(wall.wall) ? wall.length - o.offsetM - o.widthM : o.offsetM,
          width: o.widthM,
          height: o.heightM,
          base: o.sillM,
          label: o.kind === 'window' ? 'okno' : 'drzwi',
          kind: o.kind,
          id: o.id,
        },
        true
      );
    }
  }
  for (const o of d.items) {
    if (o.id === item.id || o.id === replaceId || isCeilingKind(o.kind)) continue;
    const r = wallRelative(wall, o);
    if (
      r.start + r.width <= EPS ||
      r.start >= wall.length - EPS ||
      r.gap >= Math.max(0.25, item.depthM) + EPS ||
      r.gap + r.depth <= EPS
    )
      continue;
    add(
      {
        start: r.start,
        width: r.width,
        height: o.heightM,
        base: itemBaseYM(o, d.heightM),
        label: o.name,
        kind: 'item',
        id: o.id,
      },
      (collisionLayer(o.kind) !== 'none' || (center && isDevice(o.kind))) && r.gap < item.depthM - EPS
    );
  }
  const conflict = other.find((p) => p.conflict);
  const error =
    start < -EPS || base < -EPS ? 'Środek punktu jest za blisko krawędzi. Odsuń go od podłogi lub narożnika.' :
    item.kind === 'washbasin' && base <= 0
      ? 'Podaj wysokość dolnej krawędzi nad podłogą.'
      : end > wall.length + EPS
      ? 'Element wychodzi poza ścianę o ' + cmText(end - wall.length) + ' cm.'
      : top > d.heightM + EPS
        ? 'Element wystaje nad sufit o ' + cmText(top - d.heightM) + ' cm.'
        : !footprintInsideRoom(d, placed)
          ? 'Element nie mieści się w obrysie pokoju.'
          : conflict
            ? 'W tym miejscu jest ' + conflict.label + '. Zmień wysokość albo odległość od krawędzi.'
            : undefined;
  return { wall, placed, other, start, base, end, top, error };
}
export type MountLayout = NonNullable<ReturnType<typeof mountLayout>>;
export function centerDescription(p: MountLayout) {
 return 'Środek · '+cmText((p.start+p.end)/2)+' cm od lewej · '+cmText((p.base+p.top)/2)+' cm od podłogi';
}
export function mountLines(d: RoomDesign) {
  return d.items
    .filter((i) => canAdjustMount(i) && (!isDevice(i.kind) || d.showInstallations || i.model))
    .flatMap((i) => {
      const plan = mountLayout(d, i, initialMount(d, i));
      if (!plan) return [];
      return [
        {
          name: i.model?.name ?? i.name,
          wall: plan.wall.name,
          details: isDevice(i.kind) ? centerDescription(plan) :
            'Od lewej ' +
            cmText(plan.start) +
            ' cm · dół ' +
            cmText(plan.base) +
            ' cm · góra ' +
            cmText(plan.top) +
            ' cm',
          error: plan.error,
        },
      ];
    });
}
