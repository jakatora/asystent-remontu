import type { RoomDesign, WallId, WallTileZone } from '@/types/room-designer';
import { resolveWallSurface, WALL_LABELS_PL } from './walls';
import { shapedWallLength, wallSegments } from './room-shape';
import { resolveWallMaterial } from './finish-catalog';
import { GROUT, layoutTiles, orientedTileSize } from './tile-layout';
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
  const sizing = d.wallTileGrid;
  const grout = sizing?.jointMm ? GROUT[sizing.grout].color : parseInt(color.slice(1, 3), 16) > 160 ? '#475569' : '#ffffff';
  const multi = wallSegments(d).filter((p) => p.wall === side).length > 1;
  const caption =
    WALL_LABELS_PL[side] + ' · ' + cm(w) + ' × ' + cm(h) + ' cm' + (multi ? ' · najdłuższy odcinek' : '');
  const shapes: Rectangle[] = [
    { x: 0, y: 0, width: px(w), height: px(h), fill: base, stroke: '#64748B', strokeWidth: 2 },
  ];
  let grid = '';
  if (width > 0 && height > 0) {
    shapes.push({ x, y, width, height, fill: color, stroke: '#C2410C', strokeWidth: 2.5 });
    const tw=size?.w || .3, th=size?.h || .3;
    if (width*height/(10000*tw*th)<550) {
      for (const tile of layoutTiles(width/100,height/100,tw,th,d.wallTileOffset,sizing)) {
        const left=x+px(tile.x), top=y+px(tile.y);
        if (tile.x>0) grid += 'M'+left+' '+top+'v'+px(tile.h);
        if (tile.y>0) grid += 'M'+left+' '+top+'h'+px(tile.w);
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
