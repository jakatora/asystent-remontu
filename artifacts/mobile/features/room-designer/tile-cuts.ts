import type { RoomDesign, WallId } from '@/types/room-designer';
import { gypsumCard } from './gypsum';
import { DEFAULT_DEPTH_MM } from './grout';
import { resolveFloorMaterial, resolveWallMaterial, type FinishProduct } from './finish-catalog';
import { GROUT, layoutTiles, orientedTileSize, type TileRect } from './tile-layout';
import { mainSegment, outlineBounds, pointInPolygon, roomOutline, wallSegments } from './room-shape';
import { wallPatches } from './wall-zones';
import { WALL_LABELS_PL } from './walls';

export type CutSurface = 'floor' | WallId;
type Panel = { width: number; height: number; mask: TileRect[]; label: string; left: number; bottom: number };
export type CutKind = 'whole' | 'cut' | 'special';
type Piece = { kind: CutKind; group: string; parts: TileRect[] };
export type CutPanel = Panel & { pieces: Piece[] };
export type CutPlan = {
  product: FinishProduct;
  surface: CutSurface;
  label: string;
  panels: CutPanel[];
  width: number;
  height: number;
  total: number;
  whole: number;
  special: number;
  cut: number;
  skinny: number;
  net: number;
  ceramic: number;
  thinnest?: number;
  tooDense: boolean;
  groups: { label: string; count: number }[];
};

const EPS = 1e-8;
const cm = (value: number) => String(Math.round(value * 1000) / 10).replace('.', ',');
export const rectangleLabel = (w: number, h: number) => cm(w) + ' × ' + cm(h) + ' cm';
const area = (r: TileRect) => r.w * r.h;
function intersection(a: TileRect, b: TileRect): TileRect | undefined {
  const x = Math.max(a.x, b.x),
    y = Math.max(a.y, b.y);
  const w = Math.min(a.x + a.w, b.x + b.w) - x,
    h = Math.min(a.y + a.h, b.y + b.h) - y;
  return w > EPS && h > EPS ? { x, y, w, h } : undefined;
}

// Partition an orthogonal outline into disjoint vertical strips. Each strip
// keeps its uncovered intervals, so overlapping windows are only deducted once.
function mask(width: number, height: number, edges: TileRect[], keep: (x: number, y: number) => boolean) {
  const distinct = (values: number[]) => [...new Set(values)].sort((a, b) => a - b);
  const xs = distinct([0, width, ...edges.flatMap((r) => [r.x, r.x + r.w])]);
  const ys = distinct([0, height, ...edges.flatMap((r) => [r.y, r.y + r.h])]);
  const result: TileRect[] = [];
  for (let i = 1; i < xs.length; i++) {
    const x = xs[i - 1],
      w = xs[i] - x;
    let start: number | undefined;
    for (let j = 1; j < ys.length; j++) {
      const inside = keep(x + w / 2, (ys[j - 1] + ys[j]) / 2);
      if (inside) start ??= ys[j - 1];
      if (start != null && (!inside || j === ys.length - 1)) {
        const h = (inside ? ys[j] : ys[j - 1]) - start;
        if (w > EPS && h > EPS) result.push({ x, y: start, w, h });
        start = undefined;
      }
    }
  }
  return result;
}
function panels(d: RoomDesign, side: CutSurface): Panel[] {
  if (side === 'floor') {
    const points = roomOutline(d),
      { minX, maxX, minY, maxY } = outlineBounds(points);
    const width = maxX - minX,
      height = maxY - minY;
    const corners = points.map((p) => ({ x: p.x - minX, y: p.y - minY, w: 0, h: 0 }));
    const allowed = mask(width, height, corners, (x, y) => pointInPolygon(x + minX, y + minY, points));
    return [{ width, height, mask: allowed, label: 'Podłoga', left: 0, bottom: 0 }];
  }
  const main = mainSegment(d, side);
  const runs = wallSegments(d)
    .filter((s) => s.wall === side)
    .sort((a, b) => Number(b.id === main.id) - Number(a.id === main.id));
  return runs.flatMap((s, i) => {
    const length = Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
    const patch = wallPatches(d, side, length, s.id).find((p) => !p.outside);
    if (!patch) return [];
    const { width, height } = patch;
    const holes =
      i === 0
        ? d.openings
            .filter((o) => o.wall === side)
            .flatMap((o) => {
              const clip = intersection(
                { x: 0, y: 0, w: width, h: height },
                {
                  x: o.offsetM - patch.x,
                  y: patch.y + height - o.sillM - o.heightM,
                  w: o.widthM,
                  h: o.heightM,
                }
              );
              return clip ? [clip] : [];
            })
        : [];
    const allowed = mask(
      width,
      height,
      holes,
      (x, y) => !holes.some((o) => x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h)
    );
    return [
      {
        width,
        height,
        mask: allowed,
        label: WALL_LABELS_PL[side] + (runs.length > 1 ? ' · odcinek ' + (i + 1) : ''),
        left: patch.x,
        bottom: patch.y,
      },
    ];
  });
}

function cutGrid(d:RoomDesign,floor:boolean,product?:FinishProduct) {
  // For a built-in joint or a butt joint the entire face is in the box size.
  if (floor) return d.floorTileGrid;
  return gypsumCard(product) && d.wallTileGrid ? {...d.wallTileGrid, jointMm:0} : d.wallTileGrid;
}

export function cutPlan(d: RoomDesign, side: CutSurface): CutPlan | undefined {
  const floor = side === 'floor';
  const product = floor ? resolveFloorMaterial(d) : resolveWallMaterial(d, side);
  if (!product || (floor ? product.floorFinish : product.wallFinish) !== 'tiles') return;
  const { w, h } = orientedTileSize(product, floor ? d.floorTileDirection : d.wallTileDirection);
  const grid = cutGrid(d, floor, product);
  const offset = floor ? d.floorTileOffset : d.wallTileOffset;
  const surfaces = panels(d, side);
  if (!surfaces.length || !(w > 0 && h > 0)) return;
  const cells = surfaces.reduce(
    (n, p) => n + (Math.ceil(p.width / w) + 2) * (Math.ceil(p.height / h) + 1),
    0
  );
  const plan: CutPlan = {
    product,
    surface: side,
    label: floor ? 'Podłoga' : WALL_LABELS_PL[side],
    panels: [],
    width: w,
    height: h,
    total: 0,
    whole: 0,
    cut: 0,
    special: 0,
    skinny: 0,
    ceramic: 0,
    net: surfaces.reduce((n, p) => n + p.mask.reduce((sum, r) => sum + area(r), 0), 0),
    tooDense: cells > 6000,
    groups: [],
  };
  if (plan.tooDense) return plan;
  const groups = new Map<string, number>();
  for (const panel of surfaces) {
    const pieces: Piece[] = [];
    for (const tile of layoutTiles(panel.width, panel.height, w, h, offset, grid)) {
      const parts = panel.mask.flatMap((box) => {
        const r = intersection(box, tile);
        return r ? [r] : [];
      });
      if (!parts.length) continue;
      const x = Math.min(...parts.map((p) => p.x)),
        y = Math.min(...parts.map((p) => p.y));
      const width = Math.max(...parts.map((p) => p.x + p.w)) - x,
        height = Math.max(...parts.map((p) => p.y + p.h)) - y;
      const covered = parts.reduce((sum, p) => sum + area(p), 0);
      plan.ceramic += covered;
      const kind: CutKind =
        width * height - covered > 1e-10 ? 'special' : width < w - EPS || height < h - EPS ? 'cut' : 'whole';
      const group = kind === 'cut' ? rectangleLabel(width, height) : kind;
      plan[kind]++;
      plan.total++;
      if (kind === 'cut') {
        const narrow = Math.min(width < w - EPS ? width : Infinity, height < h - EPS ? height : Infinity);
        if (narrow < 0.05 - EPS) plan.skinny++;
        plan.thinnest = Math.min(plan.thinnest ?? Infinity, narrow);
        groups.set(group, (groups.get(group) ?? 0) + 1);
      }
      pieces.push({ kind, group, parts: kind === 'special' ? parts : [{ x, y, w: width, h: height }] });
    }
    plan.panels.push({ ...panel, pieces });
  }
  plan.groups = Array.from(groups, ([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count);
  return plan;
}

export const palette = {
  whole: '#DCF0EC',
  cut: '#FED7AA',
  special: '#C4B5FD',
  highlight: '#F97316',
  muted: '#E2E8F0',
};
// A corner piece is computed from several vertical strips. Trace the union
// so the diagram never shows a seam between two parts of the same tile.
function outlinePath(parts: TileRect[]) {
  const mm = (m: number) => Math.round(m * 10000) / 10;
  const cuts = [...new Set(parts.flatMap((p) => [mm(p.y), mm(p.y + p.h)]))].sort((a, b) => a - b);
  const links = new Map<string, Set<string>>();
  function connect(a: string, b: string) {
    if (a === b) return;
    const back = links.get(b);
    if (back?.delete(a)) {
      if (!back.size) links.delete(b);
      return;
    }
    const ends = links.get(a) ?? new Set<string>();
    ends.add(b);
    links.set(a, ends);
  }
  for (const p of parts) {
    const l = mm(p.x) + ' ',
      r = mm(p.x + p.w) + ' ',
      t = mm(p.y),
      b = mm(p.y + p.h);
    connect(l + t, r + t);
    connect(r + b, l + b);
    for (let i = 1; i < cuts.length; i++) {
      const y = cuts[i - 1],
        z = cuts[i];
      if (y < t || z > b) continue;
      connect(r + y, r + z);
      connect(l + z, l + y);
    }
  }
  let path = '';
  while (links.size) {
    const start = links.keys().next().value!;
    let point = start;
    path += 'M' + start;
    while (links.has(point)) {
      const ends = links.get(point)!;
      const next = ends.values().next().value!;
      ends.delete(next);
      if (!ends.size) links.delete(point);
      if (next === start) break;
      path += 'L' + next;
      point = next;
    }
    path += 'Z';
  }
  return path;
}
export function cutDrawing(panel: CutPanel, active?: string) {
  const mm = (m: number) => Math.round(m * 10000) / 10;
  const path = (r: TileRect) =>
    'M' + mm(r.x) + ' ' + mm(r.y) + 'h' + mm(r.w) + 'v' + mm(r.h) + 'h-' + mm(r.w) + 'Z';
  const paths = { whole: '', cut: '', special: '', highlight: '', muted: '' };
  for (const piece of panel.pieces) {
    const key = active ? (piece.group === active ? 'highlight' : 'muted') : piece.kind;
    paths[key] += piece.kind === 'special' ? outlinePath(piece.parts) : piece.parts.map(path).join('');
  }
  return {
    viewBox: [-3, -3, mm(panel.width) + 6, mm(panel.height) + 6].join(' '),
    stroke: Math.min(7, Math.max(1.3, mm(panel.width) / 460)),
    paths: (Object.keys(paths) as (keyof typeof paths)[])
      .filter((k) => paths[k])
      .map((k) => ({ fill: palette[k], d: paths[k] })),
  };
}
export function layoutLabel(d: RoomDesign, side: CutSurface) {
  const floor = side === 'floor';
  const shift = floor ? d.floorTileOffset : d.wallTileOffset;
  const product = floor ? resolveFloorMaterial(d) : resolveWallMaterial(d,side);
  const g = cutGrid(d, floor, product);
  const gypsum = gypsumCard(product);
  const rate = product && g?.mosaicRates?.[product.id];
  return [
    g?.centered ? 'Od środka' : 'Od krawędzi',
    shift && shift !== 'brak' ? 'Przesunięcie ' + shift : 'Prosto',
    gypsum ? (gypsum.kind === 'joint' ? 'Gotowa fuga' : 'Bez fugowania') : product?.look==='mozaika'
      ? 'Odstęp między arkuszami ' + (g?.jointMm ?? 0) + ' mm'
      : g?.jointMm ? 'Fuga ' + g.jointMm + ' mm · ' + GROUT[g.grout].label.toLowerCase() : 'Bez szerokości fugi',
    ...(product?.look==='mozaika' ? [rate ? 'Fuga '+GROUT[g?.grout ?? 'grey'].label.toLowerCase()+' · '+String(rate).replace('.',',')+' kg/m²' : 'Sprawdź zużycie fugi do mozaiki'] : g?.jointMm
      ? ['Głębokość do wyceny ' + String(g.depthMm ?? DEFAULT_DEPTH_MM).replace('.', ',') + ' mm']
      : []),
  ].join(' · ');
}

export function panelCaption(panel: CutPanel) {
  return [
    panel.label,
    rectangleLabel(panel.width, panel.height),
    panel.left
      ? (/^(Wschód|Zachód)/.test(panel.label) ? 'od góry planu ' : 'od lewej ') + cm(panel.left) + ' cm'
      : '',
    panel.bottom ? 'od podłogi ' + cm(panel.bottom) + ' cm' : '',
  ]
    .filter(Boolean)
    .join(' · ');
}
export function cutNotes(plan: CutPlan) {
  if (plan.tooDense) return ['Zbyt drobny format do rozrysowania. Zakupy według metrażu.'];
  return [
    ...(plan.product.look==='mozaika' ? ['Pola na rysunku oznaczają arkusze mozaiki.'] : []),
    'Pełne pola · ' + plan.whole + '   Docinki · ' + plan.cut + '   Nietypowe · ' + plan.special,
    ...plan.groups.map((g) => g.label + ' · ' + g.count + ' szt.'),
    ...(plan.special ? ['Kształty przy otworach i narożnikach sprawdź na miejscu.'] : []),
    'Wymiary nominalne bez luzu obwodowego i rzazu. Liczba pól nie określa liczby płytek do zakupu.',
  ];
}
