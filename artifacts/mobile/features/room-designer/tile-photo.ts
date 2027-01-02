import type {
  RoomDesign,
  TilePhoto,
  TileDirection,
  TileGrid,
  TileOffset,
  WallId,
} from '@/types/room-designer';
import { TILE_PHOTOS } from '../../data/designer-tile-photos';
import type { FinishProduct } from './finish-catalog';
import { orientedTileSize, gridOrigin, rowOffset, GROUT } from './tile-layout';
import { resolveFinishRender } from './finish-look';

export type TryTile = {
  type: 'tryTile';
  target: 'floor' | 'wall';
  wall?: WallId;
  materialId: string;
  photo: TilePhoto;
  direction: TileDirection;
  grid: TileGrid;
  offset: TileOffset;
};

function darkTile(hex: string) {
  const value = hex.replace('#', '');
  const n = parseInt(value.length === 3 ? value.split('').map((c) => c + c).join('') : value, 16);
  if (!Number.isFinite(n)) return false;
  return (((n >> 16) & 255) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 90;
}

function framing(product: FinishProduct) {
  const record = TILE_PHOTOS.get(product.id);
  return record && product.image === record[0] ? record[3] : undefined;
}
export function tileSource(product: FinishProduct) {
  const image = framing(product)?.image ?? product.image;
  if (
    !image ||
    !(product.tileWM > 0 && product.tileHM > 0) ||
    (product.floorFinish !== 'tiles' && product.wallFinish !== 'tiles')
  )
    return;
  if (/^https:\/\/media\.adeo\.com\/(media|mkp)\/[\w-]+\/media\.(?:jpe?g|png)$/i.test(image))
    return image + '?fit=bounds&format=jpg&height=512&quality=80&width=512';
  if (
    /^https:\/\/(?:api\.bricomarche\.pl\/api\/images\/gallery_545_400\/thumbnails\/images|www\.merkurymarket\.pl\/gfx\/merkurymarket\/_thumbs\/sklep_oferta|media2\.castorama\.pl\/is\/image\/CastoramaPL)\/[^\s#]+$/.test(
      image
    )
  )
    return image;
}

export function checkedPhoto(p: FinishProduct): TilePhoto | undefined {
  const record = TILE_PHOTOS.get(p.id);
  if (record && p.image === record[0]) return { enabled: true, turn: record[1], zoom: record[2] };
}
export function photoFor(d: RoomDesign, p: FinishProduct): TilePhoto {
  return (
    d.tilePhotos?.[p.id] ??
    checkedPhoto(p) ?? { enabled: false, turn: p.tileHM > p.tileWM ? 1 : 0, zoom: 101 }
  );
}
export function readTilePhotos(raw: unknown) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return;
  const result: Record<string, TilePhoto> = Object.create(null);
  let count = 0;
  for (const [id, value] of Object.entries(raw)) {
    if (!value || typeof value !== 'object' || id.length > 250 || !id || id in Object.prototype) continue;
    const { enabled, turn, zoom } = value;
    if (
      typeof enabled !== 'boolean' ||
      ![0, 1, 2, 3].includes(turn) ||
      !Number.isInteger(zoom) ||
      zoom < 100 ||
      zoom > 200
    )
      continue;
    result[id] = { enabled, turn, zoom };
    if (++count === 128) break;
  }
  return count ? result : undefined;
}

export function tileSurface(
  d: RoomDesign,
  p: FinishProduct,
  side: 'wall' | 'floor',
  width: number,
  height: number
) {
  const url = tileSource(p),
    photo = photoFor(d, p);
  if (!photo.enabled || !url) return;
  const direction = side === 'floor' ? d.floorTileDirection : d.wallTileDirection;
  const grid = side === 'floor' ? d.floorTileGrid : d.wallTileGrid;
  const offset = side === 'floor' ? d.floorTileOffset : d.wallTileOffset;
  const { w, h } = orientedTileSize(p, direction);
  // A zero joint still needs a visible line, otherwise a dark photo reads as one flat panel.
  // An explicit joint from the layout stays as chosen. Only the default zero joint is widened.
  const requested = (grid?.jointMm ?? 0) / 1000;
  // Default dark joints stay 2.5 mm. A wider forced joint reads as a bright grid in iso.
  const gap = requested > 0 ? requested : darkTile(p.color) ? 0.0025 : 0.002,
    dx = w + gap,
    dy = h + gap;
  const base = checkedPhoto(p);
  const n = offset === '1/3' ? 3 : offset === '1/2' ? 2 : 1;
  return {
    url,
    w,
    h,
    dx,
    dy,
    n,
    // Crop the original retailer's letterboxing first, even when the
    // user later rotates a non-square motif across the tile.
    detail: framing(p)?.area,
    nativeRatio: base ? (base.turn === 1 ? p.tileHM / p.tileWM : p.tileWM / p.tileHM) : undefined,
    zoom: photo.zoom,
    turn: (photo.turn + (direction === 'wpoprzek' ? 1 : 0)) % 4,
    grout: darkTile(p.color) && (grid?.grout ?? 'grey') === 'grey' ? resolveFinishRender(p).grout : GROUT[grid?.grout ?? 'grey'].color,
    dark: darkTile(p.color),
    offset,
    width,
    height,
    x: gridOrigin(width, w, gap, !!grid?.centered),
    y: gridOrigin(height, h, gap, !!grid?.centered),
  };
}
export type TileSurface = NonNullable<ReturnType<typeof tileSurface>>;

// Visible fractions of the source axes after a centred cover crop. Coordinates
// are in the unrotated shop image, so SVG and GPU can use the same framing.
export function crop(s: TileSurface, ratio: number) {
  const target = s.turn % 2 ? s.h / s.w : s.w / s.h;
  const source = s.nativeRatio ?? ratio;
  const [cx, cy, areaWidth] = s.detail ?? [0.5, 0.5, 1];
  const baseWidth = Math.min(
    areaWidth,
    2 * cx,
    2 * (1 - cx),
    (Math.min(2 * cy, 2 * (1 - cy)) * source) / ratio
  );
  const u = baseWidth * Math.min(1, target / source);
  const v = ((baseWidth * ratio) / source) * Math.min(1, source / target);
  return { cx, cy, u: (u * 100) / s.zoom, v: (v * 100) / s.zoom };
}

export type Pixels = { width: number; height: number; data: Uint8Array };
// Only one repeat period goes to the GPU, regardless of room size. Like the
// existing mural texture, input and output buffers start at the bottom left.
export function tilePeriod(s: TileSurface, img: Pixels) {
  const scale = 512 / Math.max(s.dx, s.n * s.dy);
  const width = Math.max(16, Math.round(s.dx * scale)),
    rowH = Math.max(16, Math.round(s.dy * scale)),
    height = s.n * rowH;
  const data = new Uint8Array(width * height * 4);
  const { cx, cy, u, v } = crop(s, img.width / img.height);
  const minGroutPx = s.dark ? 2 : 1;
  const faceW = s.w === s.dx ? width : Math.min(width - minGroutPx, Math.round((width * s.w) / s.dx));
  const faceH = s.h === s.dy ? rowH : Math.min(rowH - minGroutPx, Math.round((rowH * s.h) / s.dy));
  const tint = parseInt(s.grout.slice(1), 16);
  for (let y = 0; y < height; y++) {
    const shift = Math.round(rowOffset(Math.floor(y / rowH), s.offset) * width),
      py = y % rowH;
    for (let x = 0; x < width; x++) {
      const px = (x + shift) % width,
        i = ((height - y - 1) * width + x) * 4;
      data[i + 3] = 255;
      if (px >= faceW || py >= faceH) {
        data[i] = tint >> 16;
        data[i + 1] = (tint >> 8) & 255;
        data[i + 2] = tint & 255;
        continue;
      }
      const a = (px + 0.5) / faceW - 0.5,
        b = (py + 0.5) / faceH - 0.5;
      const sx = s.turn === 0 ? a : s.turn === 1 ? b : s.turn === 2 ? -a : -b;
      const sy = s.turn === 0 ? b : s.turn === 1 ? -a : s.turn === 2 ? -b : a;
      const j =
        ((img.height - 1 - Math.floor((sy * v + cy) * img.height)) * img.width +
          Math.floor((sx * u + cx) * img.width)) *
        4;
      data[i] = img.data[j];
      data[i + 1] = img.data[j + 1];
      data[i + 2] = img.data[j + 2];
    }
  }
  return {
    data,
    width,
    height,
    repeatX: s.width / s.dx,
    repeatY: s.height / (s.n * s.dy),
    offsetX: -s.x / s.dx,
    offsetY: 1 - (s.height - s.y) / (s.n * s.dy),
  };
}
