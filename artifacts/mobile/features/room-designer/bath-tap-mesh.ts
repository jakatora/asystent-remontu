import * as THREE from 'three';
import type { PlacedItem } from '@/types/room-designer';
import { bathTap } from './bath-tap-products';
import { mixerGeometry } from './bath-tap-fit';
import { tapFinish } from './tap-products';

// Simplified mixer. Measurements on the product determine reach and overall
// height. The valve shape and handle are only a preview.
export function bathMixerMesh(item: PlacedItem) {
  const choice = item.bathTap,
    t = bathTap(choice?.key);
  if (!t || !choice || item.kind !== t.target) return;
  const root = new THREE.Group();
  root.name = 'bath-mixer-' + t.sku;
  const spec = mixerGeometry(item, t, choice);
  const { x, y, z, h, wall, reach, outlet, floor } = spec;
  root.position.set(x, y, z);
  const main = new THREE.MeshStandardMaterial({ color: tapFinish(t), roughness: 0.23, metalness: 0.52 });
  function pipe(a: number[], b: number[], r: number, material = main) {
    const start = new THREE.Vector3(...a),
      end = new THREE.Vector3(...b);
    const v = end.clone().sub(start);
    if (v.length() < 0.0001) return;
    const obj = new THREE.Mesh(new THREE.CylinderGeometry(r, r, v.length(), 16), material);
    obj.position.copy(start.clone().lerp(end, 0.5));
    obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize());
    obj.castShadow = true;
    root.add(obj);
  }
  if (wall) {
    const half = t.concealed ? 0.046 : Math.min(item.widthM * 0.32, 0.129);
    const r = Math.min(0.028, h / 2);
    if (t.concealed) {
      pipe([0, 0, 0], [0, 0, 0.03], Math.min(h / 2, 0.067));
      pipe([0, 0, 0.025], [0, 0, 0.07], 0.022);
    } else {
      for (const side of [-0.65, 0.65]) {
        pipe([side * half, 0, 0], [side * half, 0, 0.045], 0.016);
        pipe([side * half, 0, 0], [side * half, 0, 0.012], r);
      }
      pipe([-half, 0, 0.044], [half, 0, 0.044], r);
      pipe([half * 0.78, 0, 0.044], [half, 0, 0.044], r + 0.003);
    }
  } else {
    const r = floor ? 0.028 : 0.019;
    pipe([0, 0, 0], [0, 0.008, 0], r * 1.45);
    pipe([0, 0, 0], [0, h * 0.9, 0], r);
    pipe([0, h * 0.87, 0], [0, h - 0.006, 0], r * 0.55);
    pipe([0, h - 0.006, 0], [0, h - 0.006, 0.057], 0.006);
  }
  if (reach > 0) {
    const y0 = outlet - y;
    const stem = wall ? 0.044 : 0;
    if (!wall && y0 > h * 0.87) pipe([0, h * 0.85, 0], [0, y0, 0], 0.014);
    pipe([0, y0, stem], [0, y0, reach], 0.012);
    pipe([0, y0 + 0.008, reach], [0, y0 - 0.012, reach], 0.012);
  }
  return root;
}
