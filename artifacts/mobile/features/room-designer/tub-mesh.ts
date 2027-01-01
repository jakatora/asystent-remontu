import * as THREE from 'three';
import type { PlacedItem } from '@/types/room-designer';
import { tubSegments as n, tubProfile, tubRim, tubRing } from './tub-profile';

// A closed acrylic shell with a rounded lip and a recessed bowl. The internal section,
// drain position and wall thickness are illustrative and are never used for plumbing quantities.
export function tubMesh(item: PlacedItem, body: string) {
  const shape = tubProfile(item);
  const { widthM: w, depthM: d, heightM: h } = item;
  const rim = tubRim(w, d),
    taper = Math.min(w, d) * (shape === 'rectangle' ? 0.025 : 0.102);
  const section = [
    [taper + 0.12 * rim, 0],
    [taper, 0.015],
    [taper * 0.45, 0.45],
    [taper * 0.06, 0.86],
    [0, 0.961],
    [rim * 0.02, 0.985],
    [rim * 0.12, 0.998],
    [rim * 0.27, 1],
    [rim * 0.81, 1],
    [rim * 0.956, 0.99],
    [rim, 0.976],
    [rim + taper * 0.04, 0.935],
    [rim + taper * 0.65, 0.47],
    [rim + taper, 0.26],
    [rim + taper + 0.24 * rim, 0.212],
    [rim * 1.6 + taper, 0.19],
    [rim * 2 + taper, 0.18],
  ];
  const points: number[] = [],
    triangles: number[] = [];
  for (const [j, [inset, lift]] of section.entries()) {
    for (const [i, [x, z]] of tubRing(shape, w, d, inset).entries()) {
      points.push(x, h * lift, z);
      const a = j * n + i,
        b = j * n + ((i + 1) % n);
      if (j) triangles.push(a - n, a, b - n, b - n, a, b);
    }
  }
  const face = points.length / 3,
    edge = face - n;
  points.push(0, 0.18 * h, 0, 0, 0, 0);
  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n;
    triangles.push(face, edge + next, edge + i, face + 1, i, next);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setIndex(triangles);
  const split = n * 6 * 6;
  geometry.addGroup(0, split, 0);
  geometry.addGroup(split, triangles.length - split, 1);
  geometry.computeVertexNormals();
  const acrylic = (color: string) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.27, metalness: 0.04, envMapIntensity: 0.68 });
  const bowl = new THREE.Mesh(geometry, [acrylic(body), acrylic('#F7FAFC')]);
  bowl.name = 'tub-basin';
  bowl.castShadow = true;
  bowl.receiveShadow = true;
  const drain = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.006, 24),
    new THREE.MeshStandardMaterial({ color: '#899BA6', metalness: 0.62, roughness: 0.2 })
  );
  drain.position.y = 0.18 * h + 0.002;
  drain.name = 'tub-drain';
  const shell = new THREE.Group();
  shell.name = 'tub-' + shape;
  shell.add(bowl, drain);
  return shell;
}
