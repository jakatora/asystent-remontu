import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { PlacedItem } from '@/types/room-designer';
import { basinCard, basinKind, basinBase } from './basin';

// Nested rounded outlines produce a real recessed bowl and a flat rim.
// The SKU determines outside dimensions. Interior profiles are illustrative.
function bowlGeometry(width: number, depth: number, height: number, round: boolean, deck: boolean) {
  const vertices: number[] = [],
    indices: number[] = [];
  const samples = 56;
  const profile = [
    deck ? [0.96, 0.96, 0, 0] : [0.6, 0.6, 0, 0],
    deck ? [0.99, 0.99, 0.034, 0] : [0.82, 0.8, 0.034, 0],
    deck ? [1, 1, 0.45, 0] : [0.96, 0.97, 0.45, 0],
    [1, 1, 0.95, 0],
    [0.99, 0.99, 1, 0],
    [deck ? 0.78 : 0.9, deck ? 0.68 : 0.88, 1, deck ? 0.04 : 0],
    [deck ? 0.74 : 0.86, deck ? 0.65 : 0.84, 0.94, deck ? 0.04 : 0],
    [0.59, 0.55, 0.42, 0],
    [0.4, 0.38, 0.26, 0],
    [0.06, 0.08, 0.2, 0],
  ];
  profile.forEach(([w, d, h, z], j) => {
    const exponent = round && !(deck && j < 5) ? 1 : 0.33;
    const power = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), exponent);
    for (let i = 0; i < samples; i++) {
      const angle = (Math.PI * 2 * i) / samples;
      vertices.push(
        (power(Math.cos(angle)) * width * w) / 2,
        height * h,
        depth * (z + (power(Math.sin(angle)) * d) / 2)
      );
      if (j === 0) continue;
      const a = (j - 1) * samples + i,
        b = (j - 1) * samples + ((i + 1) % samples);
      indices.push(a, a + samples, b, b, a + samples, b + samples);
    }
  });
  const result = new THREE.BufferGeometry();
  result.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  result.setIndex(indices);
  result.computeVertexNormals();
  return result;
}

export function fittedBasinMesh(item: PlacedItem) {
  const role = basinKind(item);
  if (!role) return;
  const card = basinCard(item);
  const w = item.widthM,
    d = item.depthM,
    h = item.heightM;
  const root = new THREE.Group();
  root.name = 'fitted-basin';
  const cabinet = role === 'hanging' || role === 'standing';
  const ceramic = cabinet ? '#F7FAFC' : (item.materials?.body ?? item.color);
  const stainless = '#75818B';
  const add = (
    name: string,
    geometry: THREE.BufferGeometry,
    colour: string,
    x: number,
    y: number,
    z: number,
    metal = false
  ) => {
    const mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({
        color: colour,
        side: THREE.DoubleSide,
        roughness: metal ? 0.26 : 0.48,
        metalness: metal ? 0.74 : 0.04,
      })
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.name = name;
    root.add(mesh);
    return mesh;
  };
  const box = (
    name: string,
    a: number,
    b: number,
    c: number,
    colour: string,
    x: number,
    y: number,
    z: number
  ) => add(name, new RoundedBoxGeometry(a, b, c, 2, Math.min(0.005, a / 4, b / 4, c / 4)), colour, x, y, z);
  const bh = cabinet ? Math.min(0.11, h * 0.24) : h;
  const rounded =
    /okrąg|owal|oval|round|okr[aą]g/i.test(item.model?.name ?? '') ||
    (!cabinet && !/prostok|kwadrat/i.test(item.model?.name ?? '') && Math.abs(w - d) < 0.02);
  add('basin-bowl', bowlGeometry(w, d, bh, rounded, cabinet), ceramic, 0, h - bh, 0);
  const r = Math.min(0.019, w * 0.07, d * 0.095);
  add('basin-drain', new THREE.CylinderGeometry(r, r, 0.005, 18), stainless, 0, h - bh * 0.8, 0, true);
  if (cabinet) {
    const body = item.materials?.body ?? item.color;
    const plinth = role === 'standing' ? Math.min(0.095, h * 0.12) : 0;
    const cw = w * 0.972,
      ch = h - bh - plinth,
      cd = d * 0.92;
    if (plinth) box('vanity-plinth', cw * 0.94, plinth, cd * 0.82, '#616769', 0, plinth / 2, 0);
    box('vanity-body', cw, ch, cd, item.materials?.accent ?? body, 0, plinth + ch / 2, -d * 0.03);
    const drawers = /szuflad/.test(card?.front ?? '') || (!card?.front && role === 'hanging');
    const cols = drawers ? 1 : w > 0.51 ? 2 : 1,
      rows = drawers ? 2 : 1;
    const fw = cw / cols,
      fh = ch / rows;
    for (let col = 0; col < cols; col++)
      for (let row = 0; row < rows; row++) {
        const x = -cw / 2 + (col + 0.5) * fw,
          y = plinth + (row + 0.5) * fh;
        box('vanity-front', fw * 0.98, fh * 0.974, Math.min(0.016, d * 0.045), body, x, y, d * 0.45);
        box('vanity-handle', fw * 0.31, 0.009, 0.009, stainless, x, y + fh * 0.32, d * 0.476);
      }
  } else if (role === 'counter') {
    const thickness = Math.min(0.032, basinBase(item));
    box('illustrative-worktop', w, thickness, d, '#CDAE87', 0, -thickness / 2, 0);
  }
  return root;
}
