import type { RoomDesign, WallId } from '@/types/room-designer';
import { mainSegment, type WallSegment } from './room-shape';
import { mainImage, muralLayout } from './mural-layout';
import * as THREE from 'three';

const angle: Record<WallId, number> = { north: 0, east: -Math.PI / 2, south: Math.PI, west: Math.PI / 2 };

export function addMural(root: THREE.Group, d: RoomDesign, s: WallSegment, thickness: number) {
  const m = d.murals?.[s.wall];
  if (!m || mainSegment(d, s.wall).id !== s.id) return;
  const { width, pieces, picture, w, h } = muralLayout(d, s.wall, m);
  const group = new THREE.Group();
  group.name = 'mural-' + s.wall;
  group.position.set((s.x1 + s.x2) / 2, 0, (s.y1 + s.y2) / 2);
  group.rotation.y = angle[s.wall];
  const material = new THREE.MeshStandardMaterial({ color: m.color, roughness: 0.94 });
  if (m.usePhoto && mainImage(m.good.image)) material.userData.muralPhoto = m.good.image;
  for (const p of pieces) {
    const geo = new THREE.PlaneGeometry(p.right - p.left, p.top - p.bottom);
    const uv = geo.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) {
      const x = uv.getX(i) ? p.right : p.left,
        y = uv.getY(i) ? p.top : p.bottom;
      uv.setXY(i, (x - picture.left) / w, (y - picture.bottom) / h);
    }
    const plane = new THREE.Mesh(geo, material);
    plane.position.set((p.left + p.right - width) / 2, (p.bottom + p.top) / 2, thickness / 2 + 0.002);
    plane.receiveShadow = true;
    group.add(plane);
  }
  root.add(group);
}
