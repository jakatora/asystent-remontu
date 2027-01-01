import * as THREE from 'three';
import type { RoomDesign } from '@/types/room-designer';
import { sinkWorktops } from './sink-layout';

// Presentation thickness only. Cutting dimensions are not product specifications.
import { plannedTopThickness } from './sink-drawing';
export const visualTopThickness = plannedTopThickness;
export function sinkOutline(path: THREE.Path, x: number, y: number, width: number, depth: number, r: number) {
  const l = x - width / 2,
    b = y - depth / 2,
    h = x + width / 2,
    t = y + depth / 2;
  path.moveTo(l + r, b);
  path.lineTo(h - r, b);
  if (r) path.absarc(h - r, b + r, r, -Math.PI / 2, 0, false);
  path.lineTo(h, t - r);
  if (r) path.absarc(h - r, t - r, r, 0, Math.PI / 2, false);
  path.lineTo(l + r, t);
  if (r) path.absarc(l + r, t - r, r, Math.PI / 2, Math.PI, false);
  path.lineTo(l, b + r);
  if (r) path.absarc(l + r, b + r, r, Math.PI, Math.PI * 1.5, false);
  path.closePath();
}
export function buildSinkTops(design: RoomDesign) {
  return sinkWorktops(design).map(({ surface, holes }) => {
    const w = surface.widthM / 2,
      d = surface.depthM / 2;
    const shape = new THREE.Shape();
    shape.moveTo(-w, -d);
    shape.lineTo(-w, d);
    shape.lineTo(w, d);
    shape.lineTo(w, -d);
    shape.closePath();
    let last = -w;
    for (const hole of holes.sort((a, b) => a.x - b.x)) {
      // Leave the rim on top of the slab. Clamp after a later move or room resize.
      const left = Math.max(last + 0.002, hole.x - hole.width / 2 + 0.006);
      const right = Math.min(w - 0.002, hole.x + hole.width / 2 - 0.006);
      const half = Math.min(d - 0.002, hole.depth / 2 - 0.006);
      if (right <= left || half <= 0) continue;
      last = right;
      const path = new THREE.Path();
      const width = right - left;
      sinkOutline(path, (left + right) / 2, 0, width, half * 2, hole.round ? Math.min(width / 2, half) : 0);
      shape.holes.push(path);
    }
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: visualTopThickness, bevelEnabled: false });
    geometry.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({ color: '#D2B695', roughness: 0.5, metalness: 0.03 })
    );
    mesh.name = 'sink-worktop-' + surface.id;
    mesh.position.set(surface.x, surface.heightM, surface.y);
    mesh.rotation.y = (surface.rotationDeg * Math.PI) / 180;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.itemId = surface.id;
    return mesh;
  });
}
