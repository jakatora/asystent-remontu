import * as THREE from 'three';
import type { PlacedItem } from '@/types/room-designer';
import { radiatorFor } from './radiators';

// Approximate profiles within the measured outer envelope, including rear wall brackets.
// Batch repeated tubes/ribs so the mesh cost does not grow with radiator length.
export function radiatorMesh(p: PlacedItem) {
  const { widthM: w, heightM: h, depthM: d } = p;
  const profile =
    radiatorFor(p.model?.url)?.heat.profile ?? (p.kind === 'towel-radiator' ? 'ladder' : 'panel');
  const group = new THREE.Group();
  group.name = 'heat-' + profile;
  const towel = p.kind === 'towel-radiator';
  const paint = new THREE.Color(towel ? '#F4F7FA' : p.color);
  const metal = new THREE.MeshStandardMaterial({
    color: paint,
    roughness: towel ? 0.12 : 0.36,
    metalness: towel ? 0.94 : 0.27,
    envMapIntensity: towel ? 1.4 : 1,
  });
  const shadow = new THREE.MeshStandardMaterial({
    color: towel ? new THREE.Color('#D6DEE6') : paint.clone().multiplyScalar(0.5),
    roughness: towel ? 0.22 : 0.53,
    metalness: towel ? 0.82 : 0.31,
    envMapIntensity: towel ? 1.2 : 1,
  });
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const light: THREE.Matrix4[] = [],
    dark: THREE.Matrix4[] = [];
  const bar = (
    width: number,
    height: number,
    depth: number,
    x: number,
    y: number,
    z: number,
    shade = false
  ) => (shade ? dark : light).push(new THREE.Matrix4().makeScale(width, height, depth).setPosition(x, y, z));
  const face = d * 0.5;
  const body = Math.min(d * 0.82, profile === 'panel' ? 0.16 : 0.085);
  const rail = Math.min(w * 0.09, towel ? 0.016 : 0.035);
  for (const side of [-1, 1])
    for (const y of [0.14, 0.86]) {
      bar(
        rail,
        Math.min(0.039, h * 0.1),
        d - body * 0.4,
        side * (profile === 'ladder' ? w / 2 - rail / 2 : w * 0.31),
        h * y,
        -body * 0.2,
        true
      );
    }
  if (profile === 'ladder') {
    for (const side of [-1, 1]) bar(rail, h, body * 0.72, (side * (w - rail)) / 2, h / 2, face - body * 0.64);
    const n = Math.max(5, Math.min(39, Math.floor(h / 0.047)));
    for (let i = 0; i < n; i++) {
      if (i % 8 === 6 && i + 1 < n) continue;
      bar(
        w - rail,
        Math.min((h / n) * 0.42, towel ? 0.012 : 0.025),
        body * 0.53,
        0,
        ((i + 0.5) * h) / n,
        face - body * 0.265
      );
    }
  } else {
    const panel = profile === 'panel';
    const n = Math.max(
      3,
      Math.min(72, Math.round(w / (panel ? 0.033 : profile === 'vertical' ? 0.062 : 0.077)))
    );
    const step = w / n;
    if (panel) {
      bar(w, h, body * 0.8, 0, h / 2, face - body * 0.6, true);
      for (const y of [0.025, 0.975]) bar(w, h * 0.05, body * 0.95, 0, h * y, face - body * 0.475);
    } else
      for (const y of [0.08, 0.92])
        bar(w, Math.min(0.04, h * 0.1), body * 0.56, 0, h * y, face - body * 0.72, true);
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * step - w / 2;
      bar(
        step * (panel ? 0.82 : 0.87),
        panel ? h * 0.91 : h,
        body * (panel ? 0.26 : 0.71),
        x,
        h / 2,
        face - body * (panel ? 0.13 : 0.355)
      );
      if (panel) bar(step * 0.47, h * 0.006, body * 0.56, x, h * 0.997, face - body * 0.52, true);
    }
  }
  for (const [mat, parts] of [
    [metal, light],
    [shadow, dark],
  ] as const) {
    const batch = new THREE.InstancedMesh(geometry, mat, parts.length);
    parts.forEach((m, i) => batch.setMatrixAt(i, m));
    batch.instanceMatrix.needsUpdate = true;
    batch.castShadow = batch.receiveShadow = true;
    group.add(batch);
  }
  return group;
}
