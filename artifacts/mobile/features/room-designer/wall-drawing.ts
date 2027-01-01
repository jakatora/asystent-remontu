import type { RoomDesign, WallId, WallTileZone } from '@/types/room-designer';
import { resolveWallSurface, WALL_LABELS_PL } from './walls';
import { shapedWallLength, wallSegments } from './room-shape';
import { resolveWallMaterial } from './finish-catalog';
import { offsetFraction, orientedTileSize } from './tile-layout';
import { zonePaint, paintBase } from './wall-zones';

const px = (m: number) => Math.round(m * 1000) / 10;
const cm = (m: number) => String(px(m)).replace('.', ',');
type Rectangle = {
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
};
export function wallDrawing(d: RoomDesign, side: WallId, z: WallTileZone) {
  const w = shapedWallLength(d, side),
    h = d.heightM;
  const x = px(Math.min(w, z.startM ?? 0)),
    y = px(Math.max(0, h - (z.topM ?? h)));
  const width = px(Math.min(w, z.endM ?? w)) - x,
    height = Math.max(0, px(h - z.bottomM) - y);
  const base = zonePaint(d, z.paintId)?.color ?? paintBase;
  const product = resolveWallMaterial(d, side);
  const color = product?.color ?? resolveWallSurface(d, side).color;
  const size = product && orientedTileSize(product, d.wallTileDirection);
  const col = Math.max(1, px(size?.w || 0.3)),
    row = Math.max(1, px(size?.h || 0.3));
  const rows = Math.ceil(height / row),
    cols = Math.ceil(width / col);
  const grout = parseInt(color.slice(1, 3), 16) > 160 ? '#475569' : '#ffffff';
  const multi = wallSegments(d).filter((p) => p.wall === side).length > 1;
  const caption =
    WALL_LABELS_PL[side] + ' · ' + cm(w) + ' × ' + cm(h) + ' cm' + (multi ? ' · najdłuższy odcinek' : '');
  const shapes: Rectangle[] = [
    { x: 0, y: 0, width: px(w), height: px(h), fill: base, stroke: '#64748B', strokeWidth: 2 },
  ];
  let grid = '';
  if (width > 0 && height > 0) {
    shapes.push({ x, y, width, height, fill: color, stroke: '#C2410C', strokeWidth: 2.5 });
    if (rows * cols < 550)
      for (let i = 0; i < rows; i++) {
        const at = y + row * i,
          dy = Math.min(row, y + height - at);
        const shift = (i * offsetFraction(d.wallTileOffset)) % 1;
        if (i) grid += 'M' + x + ' ' + at + 'h' + width;
        for (let j = 0; j <= cols; j++) {
          const line = x + (j + shift) * col;
          if (line > x && line < x + width) grid += 'M' + line + ' ' + at + 'v' + dy;
        }
      }
  }
  const holes: Rectangle[] = d.openings
    .filter((o) => o.wall === side)
    .map((o) => ({
      x: px(o.offsetM),
      y: px(h - o.sillM - o.heightM),
      width: px(o.widthM),
      height: px(o.heightM),
      fill: o.kind === 'door' ? '#D4B896' : '#BAE6FD',
      stroke: '#475569',
      strokeWidth: 2,
    }));
  return { shapes, grid, holes, grout, caption, viewBox: [-2, -2, px(w) + 4, px(h) + 4].join(' ') };
}

// Use only numeric coordinates and literal colours. Never inject arbitrary
// persisted strings or a remote image into the printable inline SVG.
export function drawingSvg(d: ReturnType<typeof wallDrawing>) {
  const paint = (color: string) => (/^#[a-fA-F0-9]{6}$/.test(color) ? color : paintBase);
  const rect = (r: Rectangle) =>
    '<rect x="' +
    r.x +
    '" y="' +
    r.y +
    '" width="' +
    r.width +
    '" height="' +
    r.height +
    '" fill="' +
    paint(r.fill) +
    '" stroke="' +
    paint(r.stroke) +
    '" stroke-width="' +
    r.strokeWidth +
    '"/>';
  return (
    '<svg aria-label="Zakres płytek" role="img" viewBox="' +
    d.viewBox +
    '">' +
    d.shapes.map(rect).join('') +
    (d.grid ? '<path d="' + d.grid + '" stroke="' + d.grout + '" stroke-opacity=".55" fill="none"/>' : '') +
    d.holes.map(rect).join('') +
    '</svg>'
  );
}
