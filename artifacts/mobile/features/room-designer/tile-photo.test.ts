import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { TILE_PHOTOS } from '../../data/designer-tile-photos';
import { withdrawnTiles } from './tile-offers';
import { parseProductLink } from './product-link';
import {
  saleUnit,
  quantityForFinish,
  FINISH_CATALOG,
  filterFinishCatalog,
  getFinishProduct,
} from './finish-catalog';
import { createRoomDesign } from './factory';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { parseDesign, serializeDesign } from './serialize';
import { cutPlan } from './tile-cuts';
import { estimateRoomCost } from './room-cost';
import {
  tilePeriod,
  tileSource,
  tileSurface,
  checkedPhoto,
  photoFor,
  readTilePhotos,
  crop,
  type TryTile,
} from './tile-photo';
import { buildThreeRoom, disposeObject } from './three-builder';
import { loadTilePhotos } from './tile-texture';
import { readTilePixels } from './tile-pixels';

vi.mock('./tile-pixels', () => ({ readTilePixels: vi.fn() }));

const d = createRoomDesign({
  roomType: 'lazienka',
  lengthM: 2.6,
  widthM: 2.2,
  heightM: 2.5,
  withStarterLayout: false,
});
const square = getFinishProduct('galactic-black-60')!;
const p = getFinishProduct(
  'tile:store:bricomarche:gres-szkliwiony-kazan-gold-black-60-x-120-cm-grit-granula-egen'
)!;
const action: TryTile = {
  type: 'tryTile',
  target: 'floor',
  materialId: p.id,
  grid: { jointMm: 5, grout: 'light', centered: true },
  offset: '1/3',
  direction: 'wpoprzek',
  photo: { enabled: true, turn: 2, zoom: 108 },
};
const apply = (a = action) => currentDesign(reduceEditor(createEditorState(d), a));
const pixels = {
  width: 2,
  height: 2,
  data: new Uint8Array([3, 3, 3, 255, 4, 4, 4, 255, 1, 1, 1, 255, 2, 2, 2, 255]),
};
describe('Room tile photographs', () => {
  it('references current, distinct black tile cards in the four verified galleries', () => {
    const black = new Set(
      (['floor', 'wall'] as const).flatMap((appliesTo) =>
        filterFinishCatalog({ query: 'czarna płytka', appliesTo, roomType: 'lazienka' })
      )
    );
    // Glina black was retired. Its photo is still needed in previously saved designs.
    const retiredBlack = getFinishProduct('tile:store:castorama:5036581063153')!;
    expect(black.has(retiredBlack)).toBe(false);
    expect(checkedPhoto(retiredBlack)).toBeDefined();
    expect(black.size).toBeGreaterThanOrEqual(203);
    const hosts = new Set<string>();
    expect(TILE_PHOTOS.size).toBeGreaterThanOrEqual(204);
    for (const id of TILE_PHOTOS.keys()) {
      const item = getFinishProduct(id)!;
      expect(checkedPhoto(item), id).toBeDefined();
      hosts.add(new URL(tileSource(item)!).hostname);
      expect(readTilePhotos({ [id]: photoFor(d, item) })?.[id]).toEqual(checkedPhoto(item));
    }
    expect([...black, retiredBlack].filter(checkedPhoto).length).toBeGreaterThanOrEqual(204);
    expect(hosts.size).toBe(4);
    // Saved designs retain the previews of retired Castorama and Brico offers.
    const active = FINISH_CATALOG.filter(tileSource);
    const savedOnly = [...withdrawnTiles].map((url) => {
      const { store, sku } = parseProductLink(url)!;
      const previous = getFinishProduct('tile:store:' + store + ':' + sku)!;
      expect(tileSource(previous)).toBeDefined();
      return previous;
    });
    const tweed = getFinishProduct('brico-tweed-grey')!;
    expect(tileSource(tweed)).toBeDefined();
    expect(active).not.toContain(tweed);
    savedOnly.push(tweed);
    expect(active.length).toBeGreaterThanOrEqual(3755);
    expect(new Set([...active, ...savedOnly].map((t) => t.id)).size).toBeGreaterThanOrEqual(3758);
  });
  it('does not auto-apply a new gallery photo, a showroom or an unknown host', () => {
    const other = { ...p, image: square.image };
    expect(checkedPhoto(other)).toBeUndefined();
    expect(photoFor(d, other).enabled).toBe(false);
    expect(tileSource({ ...p, image: 'https://media.adeo.com.invalid/media/99/media.jpg' })).toBeUndefined();
    expect(tileSource({ ...p, image: 'https://media.adeo.com/media/99/media.png' })).toContain('width=512');
    expect(tileSource(getFinishProduct('tile:store:castorama:5902610514098')!)).toContain(
      '5902610514098_21c'
    );
  });
  it('uses the front face of the cement sample, and never its reverse or gallery background', () => {
    const sample = getFinishProduct('tile:store:leroymerlin:91904459')!;
    const surface = tileSurface(d, sample, 'wall', 2.6, 2.2)!;
    for (const turn of [0, 1, 2, 3]) {
      const rect = crop({ ...surface, turn }, 410 / 512);
      expect(rect.cy + rect.v / 2).toBeLessThan(0.47);
      expect(rect.cy - rect.v / 2).toBeGreaterThan(0.115);
      expect(rect.u * 410).toBeCloseTo(rect.v * 512);
    }
  });
  it('counts Genovia sheets by declared coverage but draws cuts using measured dimensions', () => {
    const sheet = getFinishProduct('genovia-mosaic')!;
    const a = apply({ ...action, target: 'wall', wall: 'north', materialId: sheet.id });
    expect(cutPlan(a, 'north')?.width).toBe(0.295);
    expect(saleUnit(sheet)).toBe('szt.');
    expect(quantityForFinish(sheet, 0.81)).toMatchObject({ packages: 10, totalPLN: 249.8 });
  });
  it('keeps preferences only and restores appearance and layout with a single undo', () => {
    const e = reduceEditor(createEditorState(d), action);
    const a = currentDesign(e);
    const b = parseDesign(serializeDesign(a))!;
    expect(photoFor(b, p)).toEqual(action.photo);
    expect(b.floorTileOffset).toBe('1/3');
    expect(b.floorTileGrid).toEqual(action.grid);
    expect(b.floorMaterialId).toBe(p.id);
    const before = currentDesign(reduceEditor(e, { type: 'undo' }));
    expect(before.tilePhotos).toEqual(d.tilePhotos);
    expect(before.floorTileGrid).toEqual(d.floorTileGrid);
    expect(before.floorMaterialId).toEqual(d.floorMaterialId);
  });
  it('cannot inject URLs into saved preferences or assign a wall-only tile to the floor', () => {
    expect(readTilePhotos({ a: { ...action.photo, url: 'https://unknown.example' } })).toEqual({
      a: action.photo,
    });
    expect(
      readTilePhotos({
        constructor: action.photo,
        one: { ...action.photo, turn: 4 },
        two: { ...action.photo, zoom: Infinity },
        three: { ...action.photo, enabled: 1 },
      })
    ).toBeUndefined();
    const wall = FINISH_CATALOG.find((t) => t.appliesTo === 'wall' && tileSource(t))!;
    expect(apply({ ...action, materialId: wall.id })).toBe(d);
  });
  it('retains the same cuts and prices on zoom and rotation and when disabled', () => {
    const a = apply({ ...action, materialId: square.id });
    const b = apply({ ...action, materialId: square.id, photo: { enabled: false, zoom: 182, turn: 3 } });
    expect(estimateRoomCost(b)).toEqual(estimateRoomCost(a));
    expect(cutPlan(a, 'floor')).toEqual(cutPlan(b, 'floor'));
    expect(tileSurface(b, square, 'floor', 2, 2)).toBeUndefined();
  });
  it('removes photo padding before any manual quarter turn on a non-square tile', () => {
    const frame = tileSurface(apply(), p, 'floor', 2.6, 2.2)!;
    const { u, v } = crop(frame, 545 / 400);
    expect(frame.turn).toBe(3);
    expect(frame.w).toBe(1.2);
    expect(frame.h).toBe(0.6);
    expect(v).toBeLessThan(545 / 800);
    expect((u * 545) / (v * 400)).toBeCloseTo(0.5);
    expect(frame.x).toBeCloseTo(-0.505);
  });
  it('keeps the image upright across the bottom-up pixel buffer and rotates clockwise', () => {
    const s = tileSurface(d, square, 'floor', 2.6, 2.2)!;
    for (const [turn, expected] of [
      [0, 1],
      [1, 3],
      [2, 4],
      [3, 2],
    ]) {
      const { data, width, height } = tilePeriod({ ...s, turn }, pixels);
      expect(data[(height - 1) * width * 4]).toBe(expected);
    }
  });
  it('repeats three shifted rows, preserving grout and centred cuts in UV space', () => {
    const s = tileSurface(apply(), p, 'floor', 2.6, 2.2)!;
    const image = tilePeriod(s, pixels);
    expect(image.height % 3).toBe(0);
    expect(image.repeatX).toBeCloseTo(2.6 / 1.205);
    expect(image.repeatY).toBeCloseTo(2.2 / (3 * 0.605));
    expect(image.offsetX).toBeCloseTo(-s.x / s.dx);
    expect(image.offsetY + image.repeatY).toBeCloseTo(1 + s.y / (3 * s.dy));
    for (let row = 0; row < 3; row++) {
      const i =
        ((image.height - 1 - (image.height * row) / 3) * image.width +
          image.width -
          1 -
          Math.round((row * image.width) / 3)) *
        4;
      expect(Array.from(image.data.slice(i, i + 4))).toEqual([238, 236, 228, 255]);
    }
  });
  it('shares one GPU map for all floor cuts, then releases it exactly once', async () => {
    const root = buildThreeRoom(apply());
    new THREE.Scene().add(root);
    const mats = new Set<THREE.MeshStandardMaterial>();
    root.traverse((n) => {
      const m = (n as THREE.Mesh).material;
      if (m instanceof THREE.MeshStandardMaterial && m.userData.tilePhoto?.url === tileSource(p)) mats.add(m);
    });
    expect(mats.size).toBeGreaterThan(3);
    vi.mocked(readTilePixels).mockResolvedValue(pixels);
    const refresh = vi.fn();
    loadTilePhotos(root, refresh);
    await Promise.resolve();
    await Promise.resolve();
    const maps = new Set([...mats].map((m) => m.map));
    expect(maps.size).toBe(1);
    const tex = [...maps][0]!;
    expect(tex).toBeInstanceOf(THREE.DataTexture);
    expect(tex.repeat.y).toBeCloseTo(2.2 / (3 * 0.605));
    expect(refresh).toHaveBeenCalled();
    const spy = vi.spyOn(tex, 'dispose');
    disposeObject(root);
    expect(spy).toHaveBeenCalledTimes(1);
  });
  it('leaves the procedural fallback intact on a detached scene', async () => {
    const root = buildThreeRoom(apply({ ...action, target: 'wall', wall: 'north', materialId: square.id }));
    vi.mocked(readTilePixels).mockResolvedValue(pixels);
    const refresh = vi.fn();
    loadTilePhotos(root, refresh);
    await Promise.resolve();
    await Promise.resolve();
    expect(refresh).not.toHaveBeenCalled();
    disposeObject(root);
  });
});
