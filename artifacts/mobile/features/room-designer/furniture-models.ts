import { bedFor,partByKey } from './bed-products';
import { tubMesh } from './tub-mesh';
import { buildKitchenTap } from './tap-mesh';
import { fittedBasinMesh } from './basin-mesh';
import { sinkDrawing } from './sink-drawing';
import { visualTopThickness, sinkOutline } from './sink-tops';
import { sinkFinish, sinkProduct, type SinkCard } from './sink-products';
import { sinkLocal } from './sink-layout';
import { createFurnitureWoodTexture } from './textures';
import { beddingTexture, upholsteryTexture } from './fabric-textures';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { PlacedItem } from '@/types/room-designer';

function material(color: string, extras?: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.62,
    metalness: 0.04,
    envMapIntensity: 0.7,
    ...extras,
  });
}

function mesh(
  geometry: THREE.BufferGeometry,
  color: string,
  x: number,
  y: number,
  z: number,
  extras?: THREE.MeshStandardMaterialParameters
): THREE.Mesh {
  const item = new THREE.Mesh(geometry, material(color, extras));
  item.position.set(x, y, z);
  item.castShadow = true;
  item.receiveShadow = true;
  return item;
}

function rounded(
  w: number,
  h: number,
  d: number,
  color: string,
  x: number,
  y: number,
  z: number,
  radius = 0.03,
  extras?: THREE.MeshStandardMaterialParameters
): THREE.Mesh {
  const r = Math.min(radius, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
  return mesh(new RoundedBoxGeometry(Math.max(w, 0.02), Math.max(h, 0.02), Math.max(d, 0.02), 4, Math.max(0.004, r)), color, x, y, z, extras);
}

function lathe(
  points: Array<[number, number]>,
  color: string,
  x: number,
  y: number,
  z: number,
  extras?: THREE.MeshStandardMaterialParameters
): THREE.Mesh {
  const profile = points.map(([px, py]) => new THREE.Vector2(px, py));
  return mesh(new THREE.LatheGeometry(profile, 28), color, x, y, z, extras);
}

function shade(hex: string, amount: number): string {
  const value = hex.replace('#', '');
  const n = parseInt(value.length === 3 ? value.split('').map((c) => c + c).join('') : value, 16);
  const clamp = (channel: number) => Math.max(0, Math.min(255, channel + amount));
  const r = clamp((n >> 16) & 255);
  const g = clamp((n >> 8) & 255);
  const b = clamp(n & 255);
  return `#${[r, g, b].map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
}

function colors(item: PlacedItem): { body: string; accent: string; top: string } {
  return {
    body: item.materials?.body ?? item.color,
    accent: item.materials?.accent ?? shade(item.color, -28),
    top: item.materials?.top ?? '#E7E5E4',
  };
}

function oval(meshItem: THREE.Mesh, sx: number, sz: number): THREE.Mesh {
  meshItem.scale.set(sx, 1, sz);
  return meshItem;
}

// Nested rounded outlines give a recessed bowl, a visible rim and a drain well.
function basinShell(
  width: number,
  depth: number,
  height: number,
  color: string,
  extras?: THREE.MeshStandardMaterialParameters
): THREE.Mesh {
  const vertices: number[] = [];
  const indices: number[] = [];
  const samples = 40;
  const profile: Array<[number, number, number]> = [
    [0.58, 0.56, 0],
    [0.9, 0.88, 0.08],
    [1, 1, 0.42],
    [1, 1, 0.92],
    [0.98, 0.98, 1],
    [0.78, 0.74, 1],
    [0.72, 0.68, 0.9],
    [0.5, 0.46, 0.38],
    [0.22, 0.2, 0.18],
    [0.05, 0.05, 0.14],
  ];
  profile.forEach(([sx, sz, hy], ring) => {
    for (let i = 0; i < samples; i++) {
      const angle = (Math.PI * 2 * i) / samples;
      const power = (value: number) => Math.sign(value) * Math.pow(Math.abs(value), 0.42);
      vertices.push((power(Math.cos(angle)) * width * sx) / 2, height * hy, (power(Math.sin(angle)) * depth * sz) / 2);
      if (ring === 0) continue;
      const a = (ring - 1) * samples + i;
      const b = (ring - 1) * samples + ((i + 1) % samples);
      indices.push(a, a + samples, b, b, a + samples, b + samples);
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const bowl = mesh(geometry, color, 0, 0, 0, extras);
  bowl.name = 'basin-bowl';
  return bowl;
}

function mixerTap(x: number, y: number, z: number, chrome: THREE.MeshStandardMaterialParameters): THREE.Group {
  const tap = new THREE.Group();
  tap.name = 'basin-faucet';
  tap.add(mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.028, 14), '#F8FAFC', x, y, z, chrome));
  tap.add(mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.16, 12), '#F8FAFC', x, y + 0.09, z, chrome));
  const spout = mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.13, 10), '#F8FAFC', x, y + 0.16, z + 0.055, chrome);
  spout.rotation.x = Math.PI / 2.15;
  tap.add(spout);
  tap.add(mesh(new THREE.BoxGeometry(0.07, 0.012, 0.018), '#F8FAFC', x, y + 0.175, z - 0.01, chrome));
  return tap;
}

// Only the outside size follows the card. The interior is an illustration.
function addInset(root: THREE.Group, item: PlacedItem, card: SinkCard) {
  const spec = item.fittedSink!;
  const { x, z } = sinkLocal(item, card, spec.topDepthCm, spec.side);
  const { width, depth, basins, grooves, radius } = sinkDrawing(card, item.widthM, spec.side);
  const metal = { metalness: 0.45, roughness: 0.27 };
  const color = sinkFinish(card);
  const group = new THREE.Group();
  group.name = 'fitted-sink';
  group.position.set(x, item.heightM + visualTopThickness, z);
  const drop = Math.min((card.bowlDepthCm ?? 16) / 100, item.heightM * 0.65);
  const shape = new THREE.Shape();
  sinkOutline(shape, 0, 0, width, depth, radius);
  for (const b of basins) {
    // Extrusion along +Z rotates into +Y. Shape coordinates face the back wall.
    const hole = new THREE.Path();
    sinkOutline(hole, b.x, -b.z, b.width, b.depth, b.radius);
    shape.holes.push(hole);
    const inner = new THREE.Shape();
    sinkOutline(inner, 0, 0, b.width, b.depth, b.radius);
    const bottom = new THREE.ShapeGeometry(inner, 32);
    bottom.rotateX(-Math.PI / 2);
    const bowl = mesh(bottom, shade(color,-16), b.x, -drop, b.z, metal);
    bowl.name = 'basin-interior';
    group.add(bowl);
    const sides = new THREE.ExtrudeGeometry(inner, { depth: drop + 0.008, bevelEnabled:false, curveSegments:32 });
    // Keep only the interior side faces, open at the top.
    const side = sides.groups.find(g=>g.materialIndex===1);
    if (side) sides.setDrawRange(side.start, side.count);
    sides.rotateX(-Math.PI/2);
    group.add(mesh(sides, shade(color, -9), b.x, -drop, b.z, { ...metal, side: THREE.BackSide }));
    const r = Math.min(0.032, b.width * 0.2);
    const plug = mesh(new THREE.CylinderGeometry(r,r,0.008,20), '#B6C2CB', b.x, 0.005-drop, b.z-b.depth*0.12, metal);
    plug.name = 'basin-outlet';
    group.add(plug);
  }
  const rim = new THREE.ExtrudeGeometry(shape, { depth: 0.008, bevelEnabled:false, curveSegments:32 });
  rim.rotateX(-Math.PI/2);
  const border = mesh(rim, color, 0, 0, 0, metal);
  border.name = 'sink-rim';
  group.add(border);
  for (const g of grooves) {
    const rib = mesh(new THREE.BoxGeometry(g.width,0.004,0.006), shade(color,18), g.x,0.009,g.z,metal);
    rib.name = 'drainer-rib';
    group.add(rib);
  }
  const tap=buildKitchenTap(item,card);
  if(tap)group.add(tap);
  root.add(group);
}

export function buildFurnitureModel(item: PlacedItem, variant: 'cook' | 'prep' | null): THREE.Group | null {
  const root = new THREE.Group();
  const w = item.widthM;
  const d = item.depthM;
  const h = item.heightM;
  const tone = colors(item);
  const chrome = { metalness: 0.96, roughness: 0.12, envMapIntensity: 1.35 };
  const ceramic = { roughness: 0.14, metalness: 0.02, envMapIntensity: 0.55 };
  const glass = { roughness: 0.06, metalness: 0.18, transparent: true, opacity: 0.72, envMapIntensity: 1.2 };

  if (item.kind === 'toilet') {
    const base = oval(
      lathe(
        [
          [0.022, 0],
          [0.062, 0],
          [0.078, 0.035],
          [0.052, 0.11],
          [0.048, 0.2],
          [0.07, 0.28],
          [0.052, 0.33],
        ],
        '#F8FAFC',
        0,
        0,
        0.06,
        ceramic
      ),
      1.02,
      1.22
    );
    base.name = 'toilet-base';
    root.add(base);
    const bowl = oval(
      lathe(
        [
          [0.022, 0],
          [0.048, 0.015],
          [0.078, 0.055],
          [0.128, 0.12],
          [0.176, 0.2],
          [0.17, 0.238],
          [0.118, 0.22],
          [0.062, 0.13],
          [0.028, 0.07],
        ],
        '#FFFFFF',
        0,
        0.3,
        0.1,
        ceramic
      ),
      1.04,
      1.34
    );
    bowl.name = 'toilet-bowl';
    bowl.scale.y = 1.18;
    root.add(bowl);
    const water = oval(lathe([[0.01, 0], [0.1, 0], [0.1, 0.012]], '#BAE6FD', 0, 0.46, 0.1, { roughness: 0.08, metalness: 0.04 }), 1, 1.22);
    water.name = 'toilet-water';
    root.add(water);
    const seat = mesh(new THREE.TorusGeometry(0.148, 0.015, 12, 32), '#FFFFFF', 0, 0.575, 0.1, ceramic);
    seat.rotation.x = Math.PI / 2;
    seat.scale.set(1.04, 1.3, 1);
    seat.name = 'toilet-seat';
    root.add(seat);
    const lid = oval(mesh(new THREE.CylinderGeometry(0.152, 0.158, 0.018, 28), '#FFFFFF', 0, 0.598, 0.1, ceramic), 1.04, 1.3);
    lid.name = 'toilet-lid';
    root.add(lid);
    const tank = rounded(Math.min(0.38, w * 0.92), 0.28, 0.16, '#F8FAFC', 0, 0.62, -d * 0.36, 0.03, ceramic);
    tank.name = 'toilet-tank';
    root.add(tank);
    root.add(rounded(0.36, 0.03, 0.17, '#FFFFFF', 0, 0.775, -d * 0.36, 0.01, ceramic));
    const flush = mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.016, 16), '#CBD5E1', 0, 0.798, -d * 0.36, chrome);
    flush.name = 'toilet-flush';
    root.add(flush);
    return root;
  }

  if (item.kind === 'bathtub') {
    root.add(tubMesh(item,tone.body));
    const tap = mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.16, 12), '#F8FAFC', w * 0.38, h + 0.06, -d * 0.28, chrome);
    tap.name = 'tub-tap';
    root.add(tap);
    const spout = mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.12, 10), '#F8FAFC', w * 0.38, h + 0.12, -d * 0.18, chrome);
    spout.rotation.x = Math.PI / 2.2;
    root.add(spout);
    return root;
  }

  if (item.kind === 'washbasin') {
    const installed=fittedBasinMesh(item);
    if(installed)return installed;
    const bowlH = Math.min(0.16, h * 0.22);
    const pedestal = lathe(
      [
        [0.07, 0],
        [0.09, 0.02],
        [0.055, 0.08],
        [0.048, h - bowlH - 0.04],
        [0.07, h - bowlH],
      ],
      '#E8EEF2',
      0,
      0,
      0.01,
      ceramic
    );
    pedestal.name = 'basin-pedestal';
    root.add(pedestal);
    const bowl = basinShell(w * 0.96, d * 0.92, bowlH, '#FFFFFF', ceramic);
    bowl.position.set(0, h - bowlH, 0.02);
    root.add(bowl);
    const drain = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.008, 16), '#94A3B8', 0, h - bowlH + 0.028, 0.02, chrome);
    drain.name = 'basin-drain';
    root.add(drain);
    if (!item.bathTap) root.add(mixerTap(0, h - 0.01, -d * 0.28, chrome));
    return root;
  }

  if (item.kind === 'washer') {
    root.add(rounded(w, h * 0.94, d, '#F8FAFC', 0, h * 0.5, 0, 0.035, { roughness: 0.26, metalness: 0.12, envMapIntensity: 0.8 }));
    root.add(rounded(w * 0.98, 0.04, d * 0.98, '#E2E8F0', 0, h - 0.01, 0, 0.01));
    // Top panel stays readable from the isometric camera, where the front door is foreshortened.
    const controls = rounded(w * 0.88, 0.012, d * 0.16, '#1E293B', 0, h + 0.012, -d * 0.3, 0.004, { roughness: 0.32, metalness: 0.18 });
    controls.name = 'washer-top-controls';
    root.add(controls);
    const topDial = mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.014, 16), '#94A3B8', w * 0.28, h + 0.02, -d * 0.3, { metalness: 0.5, roughness: 0.24 });
    topDial.name = 'washer-top-dial';
    root.add(topDial);
    root.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.01, 10), '#64748B', w * 0.08, h + 0.018, -d * 0.3));
    root.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.01, 10), '#64748B', w * 0.16, h + 0.018, -d * 0.3));
    const topDrawer = rounded(w * 0.3, 0.01, d * 0.28, '#CBD5E1', -w * 0.26, h + 0.012, d * 0.16, 0.004, { roughness: 0.34 });
    topDrawer.name = 'washer-top-drawer';
    root.add(topDrawer);
    root.add(rounded(w * 0.22, 0.006, 0.012, '#64748B', -w * 0.26, h + 0.018, d * 0.28, 0.002));
    root.add(rounded(w * 0.9, h * 0.16, 0.02, '#F1F5F9', 0, h * 0.86, d / 2 + 0.008, 0.006));
    const door = mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.03, 32), '#0F172A', 0, h * 0.44, d / 2 + 0.012, { roughness: 0.16, metalness: 0.4, envMapIntensity: 1 });
    door.rotation.x = Math.PI / 2;
    door.name = 'washer-drum';
    root.add(door);
    const glassDoor = mesh(new THREE.CylinderGeometry(0.132, 0.132, 0.014, 32), '#1E3A5F', 0, h * 0.44, d / 2 + 0.03, glass);
    glassDoor.rotation.x = Math.PI / 2;
    glassDoor.name = 'washer-glass';
    root.add(glassDoor);
    const ring = mesh(new THREE.TorusGeometry(0.178, 0.016, 12, 32), '#CBD5E1', 0, h * 0.44, d / 2 + 0.022, chrome);
    ring.name = 'washer-ring';
    root.add(ring);
    const drawer = rounded(w * 0.32, 0.05, 0.018, '#E2E8F0', -w * 0.24, h * 0.86, d / 2 + 0.016, 0.006);
    drawer.name = 'washer-drawer';
    root.add(drawer);
    const dial = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.016, 16), '#334155', w * 0.26, h * 0.86, d / 2 + 0.026, { metalness: 0.45, roughness: 0.28 });
    dial.rotation.x = Math.PI / 2;
    dial.name = 'washer-dial';
    root.add(dial);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      root.add(mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.03, 10), '#94A3B8', sx * w * 0.36, 0.015, sz * d * 0.36));
    });
    return root;
  }

  // A purchased cabinet is a single module, with no implied hob, sink or worktop.
  if (item.model && (item.kind==='kitchen-counter'||item.kind==='wall-cabinet'||
      (item.kind==='wardrobe'&&/szafka kuchenn|słupek kuchenn/i.test(item.model.name)))) {
    const base = item.kind === 'wall-cabinet' ? 0 : Math.min(h * 0.12, 0.1);
    if (base) root.add(rounded(w * 0.94, base, d * 0.9, shade(tone.body, -26), 0, base / 2, 0, 0.005));
    const label = item.model.name;
    if (/\botw\b|\botwarta\b/i.test(label)) {
      // Keep open modules visibly hollow rather than fitting a door across the opening.
      const t = Math.min(0.016, w / 6, d / 6, (h - base) / 8);
      root.add(rounded(w, h - base, t, tone.accent, 0, (h + base) / 2, (t - d) / 2, 0.002));
      for (const sign of [-1, 1]) {
        root.add(rounded(t, h - base, d, tone.body, sign * (w - t) / 2, (h + base) / 2, 0, 0.002));
      }
      for (let i = 0; i <= 3; i++) {
        const y = base + t / 2 + i * (h - base - t) / 3;
        const shelf = rounded(w - 2 * t, t, d, tone.body, 0, y, 0, 0.002);
        shelf.name = 'open-shelf';
        root.add(shelf);
      }
      return root;
    }
    const basin=item.kind==='kitchen-counter'?sinkProduct(item.fittedSink?.shopKey):undefined;
    if (basin) {
      // Keep the cabinet hollow so the bowl really sits inside the cabinet.
      const panel=.015;
      root.add(rounded(w,h-base,panel,tone.accent,0,(base+h)/2,(panel-d)/2,.003));
      for(const sign of [-1,1])
        root.add(rounded(panel,h-base,d*.95,tone.accent,sign*(w-panel)/2,(base+h)/2,-d*.01,.003));
      root.add(rounded(w,.02,d*.96,tone.accent,0,base+.01,0,.003));
      addInset(root,item,basin);
    } else root.add(rounded(w, h - base, d * 0.95, tone.accent, 0, (h + base) / 2, -d * 0.025, 0.005));
    const drawers = Number(label.match(/\b([1-6])\s+(?:równe\s+)?szuflad|(?:^|\D)([1-6])s\b/i)?.slice(1).find(Boolean) ?? 0);
    const doors = Number(label.match(/\b([1-4])d(?:[1-4]s)?\b/i)?.[1] ?? (w > 0.56 ? 2 : 1));
    const front = (cols: number, bottom: number, height: number, handle: number) => {
      const fw = w / cols;
      for (let i = 0; i < cols; i++) {
        const x = -w / 2 + fw * (i + 0.5);
        const y = bottom + height / 2;
        const panel = rounded(fw - 0.006, height - 0.006, 0.018, tone.body, x, y, d / 2 - 0.01, 0.003);
        panel.name = 'cabinet-front';
        root.add(panel);
        root.add(rounded(Math.min(0.14, fw * 0.56), 0.012, 0.02, '#B2AEA8', x, y + handle * height, d / 2 + 0.009, 0.003, chrome));
      }
    };
    if (drawers > 1) {
      const fh = (h - base) / drawers;
      for (let j = 0; j < drawers; j++) front(1, base + j * fh, fh, 0.24);
    } else {
      const top = drawers ? (h - base) * 0.24 : 0;
      if (top) front(1, h - top, top, 0);
      front(doors, base, h - base - top, item.kind === 'wall-cabinet' ? -0.34 : 0.34);
    }
    return root;
  }
  if (item.kind === 'kitchen-counter' || item.kind === 'sink') {
    root.add(rounded(w * 0.96, 0.1, d * 0.92, '#44403C', 0, 0.05, -0.01, 0.01));
    root.add(rounded(w, h * 0.72, d * 0.96, tone.body, 0, h * 0.44, 0, 0.012));
    const top = rounded(w + 0.05, 0.045, d + 0.08, tone.top, 0, h * 0.86, 0.02, 0.01, { roughness: 0.22, metalness: 0.06, envMapIntensity: 0.9 });
    top.name = 'counter-top';
    root.add(top);
    // The isometric cutaway often sees the back of a wall run. A framed rear panel and a proud lip keep that face from reading as a blank block.
    const back = rounded(w * 0.98, h * 0.68, 0.02, shade(tone.body, -46), 0, h * 0.42, -d / 2 - 0.008, 0.004);
    back.name = 'counter-back';
    root.add(back);
    const inset = rounded(w * 0.86, h * 0.5, 0.012, shade(tone.body, -18), 0, h * 0.42, -d / 2 - 0.02, 0.003);
    inset.name = 'counter-back-inset';
    root.add(inset);
    root.add(rounded(0.028, h * 0.66, 0.016, shade(tone.body, -58), -w * 0.47, h * 0.42, -d / 2 - 0.016, 0.003));
    root.add(rounded(0.028, h * 0.66, 0.016, shade(tone.body, -58), w * 0.47, h * 0.42, -d / 2 - 0.016, 0.003));
    const lip = rounded(w + 0.08, 0.022, 0.046, shade(tone.top, -42), 0, h * 0.832, -d / 2 - 0.036, 0.003, { roughness: 0.28 });
    lip.name = 'counter-overhang';
    root.add(lip);
    root.add(rounded(w * 0.98, 0.09, 0.024, '#3F3A36', 0, 0.048, -d / 2 - 0.01, 0.004));
    const cook = variant === 'cook' && item.kind === 'kitchen-counter';
    const fronts = variant === 'prep' ? 3 : 2;
    for (let i = 0; i < fronts; i++) {
      const x = -w / 2 + (w / fronts) * (i + 0.5);
      if (cook && i === fronts - 1) continue;
      root.add(rounded((w / fronts) * 0.88, h * 0.3, 0.022, tone.accent, x, h * 0.28, d / 2 + 0.01, 0.006));
      root.add(rounded((w / fronts) * 0.88, h * 0.26, 0.022, tone.accent, x, h * 0.6, d / 2 + 0.01, 0.006));
      root.add(rounded(0.16, 0.018, 0.028, '#334155', x, h * 0.28, d / 2 + 0.034, 0.004, chrome));
      root.add(rounded(0.16, 0.018, 0.028, '#334155', x, h * 0.6, d / 2 + 0.034, 0.004, chrome));
    }
    if (cook) {
      const ovenX = w * 0.25;
      const oven = rounded(w * 0.42, h * 0.58, 0.028, '#1F2937', ovenX, h * 0.4, d / 2 + 0.012, 0.006, { metalness: 0.35, roughness: 0.28 });
      oven.name = 'counter-oven';
      root.add(oven);
      const glass = rounded(w * 0.32, h * 0.34, 0.012, '#0B1220', ovenX, h * 0.38, d / 2 + 0.03, 0.004, {
        roughness: 0.08,
        metalness: 0.22,
        transparent: true,
        opacity: 0.78,
        emissive: '#1E293B',
        emissiveIntensity: 0.18,
      });
      glass.name = 'oven-glass';
      root.add(glass);
      root.add(rounded(w * 0.28, 0.016, 0.03, '#CBD5E1', ovenX, h * 0.62, d / 2 + 0.042, 0.004, chrome));
      root.add(rounded(w * 0.38, 0.04, 0.02, '#111827', ovenX, h * 0.7, d / 2 + 0.028, 0.004));
    }
    if (variant === 'prep' && item.kind === 'kitchen-counter') {
      const prep = rounded(w * 0.92, 0.012, d * 0.82, tone.top, 0, h * 0.9, 0, 0.004, { roughness: 0.24 });
      prep.name = 'counter-prep';
      root.add(prep);
    }
    if (item.kind === 'sink' || cook) {
      const sinkX = item.kind === 'sink' ? 0 : -w * 0.28;
      const sinkW = Math.min(w * 0.3, 0.52);
      const sinkD = Math.min(d * 0.46, 0.36);
      const rim = rounded(sinkW, 0.012, sinkD, '#E2E8F0', sinkX, h * 0.892, 0.02, 0.006, { metalness: 0.62, roughness: 0.18, envMapIntensity: 1.1 });
      rim.name = 'counter-sink';
      root.add(rim);
      root.add(rounded(sinkW * 0.9, 0.11, 0.012, '#94A3B8', sinkX, h * 0.835, 0.02 + sinkD * 0.42, 0.004, { metalness: 0.5, roughness: 0.22 }));
      root.add(rounded(sinkW * 0.9, 0.11, 0.012, '#94A3B8', sinkX, h * 0.835, 0.02 - sinkD * 0.42, 0.004, { metalness: 0.5, roughness: 0.22 }));
      root.add(rounded(0.012, 0.11, sinkD * 0.84, '#94A3B8', sinkX - sinkW * 0.45, h * 0.835, 0.02, 0.004, { metalness: 0.5, roughness: 0.22 }));
      root.add(rounded(0.012, 0.11, sinkD * 0.84, '#94A3B8', sinkX + sinkW * 0.45, h * 0.835, 0.02, 0.004, { metalness: 0.5, roughness: 0.22 }));
      root.add(rounded(sinkW * 0.82, 0.01, sinkD * 0.76, '#334155', sinkX, h * 0.782, 0.02, 0.004, { metalness: 0.42, roughness: 0.28 }));
      const drain = mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.008, 14), '#94A3B8', sinkX, h * 0.79, 0.02, chrome);
      drain.name = 'counter-drain';
      root.add(drain);
      root.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 12), '#F8FAFC', sinkX, h * 1.08, -d * 0.16, chrome));
      const spout = mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.12, 10), '#F8FAFC', sinkX, h * 1.16, -d * 0.08, chrome);
      spout.rotation.x = Math.PI / 2.3;
      root.add(spout);
      if (cook) {
        const hob = rounded(w * 0.3, 0.018, d * 0.46, '#0F172A', 0.08, h * 0.9, 0.01, 0.006, { roughness: 0.16, metalness: 0.28, envMapIntensity: 1 });
        hob.name = 'counter-hob';
        root.add(hob);
        [[-0.07, -0.08], [0.07, -0.08], [-0.07, 0.08], [0.07, 0.08]].forEach(([hx, hz]) => {
          root.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.008, 16), '#1E293B', 0.08 + hx, h * 0.915, hz, { roughness: 0.2, metalness: 0.3 }));
        });
      }
    }
    return root;
  }

  if (item.kind === 'dining-table' || item.kind === 'coffee-table') {
    const wood = createFurnitureWoodTexture(item.kind === 'dining-table' ? '#C4A574' : tone.body);
    const top = new THREE.Mesh(
      new RoundedBoxGeometry(w, 0.042, d, 3, 0.012),
      new THREE.MeshStandardMaterial({ color: '#FFFFFF', map: wood, roughness: 0.48, metalness: 0.04 })
    );
    top.position.set(0, h - 0.021, 0);
    top.castShadow = true;
    top.receiveShadow = true;
    top.name = 'table-top';
    root.add(top);
    const edge = rounded(w + 0.01, 0.012, d + 0.01, shade(item.kind === 'dining-table' ? '#A67C52' : tone.accent, -18), 0, h - 0.046, 0, 0.006);
    edge.name = 'table-edge';
    root.add(edge);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      root.add(rounded(0.055, h - 0.05, 0.055, '#6B4F32', sx * (w / 2 - 0.08), (h - 0.05) / 2, sz * (d / 2 - 0.08), 0.01));
    });
    return root;
  }

  if (item.kind === 'towel-radiator' && !item.model) {
    const rail = '#F8FAFC';
    const chromeRail = { metalness: 0.98, roughness: 0.1, envMapIntensity: 1.4 };
    root.add(rounded(0.016, h, 0.016, rail, -w / 2 + 0.02, h / 2, 0, 0.004, chromeRail));
    root.add(rounded(0.016, h, 0.016, rail, w / 2 - 0.02, h / 2, 0, 0.004, chromeRail));
    const bars = 7;
    for (let i = 0; i < bars; i++) {
      const y = 0.1 + (i * (h - 0.2)) / (bars - 1);
      const bar = mesh(new THREE.CylinderGeometry(0.007, 0.007, w - 0.05, 12), rail, 0, y, 0.012, chromeRail);
      bar.rotation.z = Math.PI / 2;
      bar.name = 'towel-bar';
      root.add(bar);
    }
    root.add(rounded(w * 0.72, 0.34, 0.018, '#F8FAFC', 0.02, h * 0.58, 0.04, 0.01, { roughness: 0.86 }));
    return root;
  }

  if (item.kind === 'wall-cabinet' && !item.model) {
    root.add(rounded(w, h, d, tone.body, 0, h / 2, 0, 0.012));
    const doors = w > 0.56 ? 2 : 1;
    for (let i = 0; i < doors; i++) {
      const x = doors === 1 ? 0 : i === 0 ? -w * 0.24 : w * 0.24;
      root.add(rounded(w / doors - 0.03, h * 0.86, 0.018, tone.accent, x, h * 0.5, d / 2 + 0.008, 0.006));
      root.add(rounded(0.012, 0.09, 0.018, '#B2AEA8', x + (doors === 1 ? w * 0.28 : w * 0.08), h * 0.5, d / 2 + 0.024, 0.003, chrome));
    }
    return root;
  }

  if (item.kind === 'sofa' || item.kind === 'armchair') {
    const cloth = { map: upholsteryTexture(), roughness: 0.94, metalness: 0 };
    root.add(rounded(w * 0.92, 0.08, d * 0.86, '#44403C', 0, 0.06, 0, 0.02));
    root.add(rounded(w, 0.2, d, tone.accent, 0, 0.2, 0, 0.06, cloth));
    root.add(rounded(w * 0.9, 0.16, d * 0.62, tone.body, 0, 0.4, 0.08, 0.07, cloth));
    root.add(rounded(w * 0.9, h * 0.46, 0.18, tone.body, 0, 0.6, -d * 0.34, 0.06, cloth));
    root.add(rounded(0.16, 0.42, d * 0.9, tone.accent, -w * 0.44, 0.42, 0.02, 0.06, cloth));
    root.add(rounded(0.16, 0.42, d * 0.9, tone.accent, w * 0.44, 0.42, 0.02, 0.06, cloth));
    const cushion = rounded(w * (item.kind === 'sofa' ? 0.38 : 0.68), 0.15, d * 0.52, tone.body, item.kind === 'sofa' ? -w * 0.2 : 0, 0.53, 0.06, 0.07, cloth);
    cushion.name = 'cushion';
    root.add(cushion);
    const seam = (x: number, y: number, z: number, sw: number, sd: number) => {
      const line = rounded(sw, 0.008, sd, shade(tone.body, -22), x, y, z, 0.003);
      line.name = 'cushion-seam';
      root.add(line);
    };
    seam(item.kind === 'sofa' ? -w * 0.2 : 0, 0.605, 0.06, w * (item.kind === 'sofa' ? 0.34 : 0.6), 0.012);
    if (item.kind === 'sofa') {
      root.add(rounded(w * 0.38, 0.15, d * 0.52, tone.body, w * 0.2, 0.53, 0.06, 0.07, cloth));
      seam(w * 0.2, 0.605, 0.06, w * 0.34, 0.012);
      seam(0, 0.53, 0.06, 0.012, d * 0.42);
      root.add(rounded(0.28, 0.22, 0.12, shade(tone.body, 18), -w * 0.2, 0.66, -d * 0.18, 0.055, cloth));
      root.add(rounded(0.28, 0.22, 0.12, shade(tone.body, 10), w * 0.2, 0.66, -d * 0.18, 0.055, cloth));
    }
    return root;
  }

  if (item.kind === 'fridge') {
    const steel = { metalness: 0.48, roughness: 0.28, envMapIntensity: 0.9 };
    root.add(rounded(w, h, d, tone.body, 0, h / 2, 0, 0.028, steel));
    root.add(rounded(w * 0.94, h * 0.6, 0.02, shade(tone.body, 10), 0, h * 0.66, d / 2 + 0.008, 0.012, steel));
    root.add(rounded(w * 0.94, h * 0.28, 0.02, shade(tone.body, 4), 0, h * 0.18, d / 2 + 0.008, 0.012, steel));
    const split = rounded(w * 0.92, 0.012, 0.012, '#64748B', 0, h * 0.4, d / 2 + 0.02, 0.003, steel);
    split.name = 'fridge-split';
    root.add(split);
    const handle = (y: number, hh: number) => {
      const bar = rounded(0.014, hh, 0.018, '#CBD5E1', w * 0.38, y, d / 2 + 0.028, 0.004, chrome);
      bar.name = 'fridge-handle';
      root.add(bar);
    };
    handle(h * 0.66, h * 0.28);
    handle(h * 0.18, h * 0.16);
    return root;
  }

  if (item.kind === 'bed') {
    const spec = bedFor(item.model?.url)?.sleep;
    const size = spec ?? item.bedding;
    if (size) {
      // The outside footprint belongs to the frame. Only the mattress uses the sleeping dimensions.
      const mw = Math.min(w, size.width/100), md = Math.min(d, size.length/100);
      const rail = Math.min(.055,Math.max(.018,(w-mw)/2)), head=Math.min(.085,Math.max(.018,(d-md)*.6));
      const y = Math.min(h*.48,.30);
      const add = (name:string,mesh:THREE.Object3D) => { mesh.name=name;root.add(mesh); };
      const cloth = { map: beddingTexture(), roughness: 0.94, metalness: 0 };
      add('headboard',rounded(w,h,Math.max(head,.1),tone.accent,0,h/2,-d/2+Math.max(head,.1)/2,.04,cloth));
      for(const sign of [-1,1]) add('rail',rounded(rail,y,d,tone.accent,sign*(w-rail)/2,y/2,0,.012));
      add('rail',rounded(w,y*.8,head,tone.accent,0,y*.6,d/2-head/2,.012));
      if(spec?.storage) add('storage',rounded(w-2*rail,.045,d-2*head,tone.body,0,.05,0,.009));
      if(spec?.support || item.bedding?.support) {
        const part = partByKey(item.bedding?.support);
        const length = part?part.lengthCm/100:md;
        const span = part?part.widthCm/100:mw;
        for(let i=0;i<14;i++)add('slat',rounded(span,.018,length/22,'#CEAD83',0,y-.025,length*((i+.5)/14-.5),.004));
      }
      if(spec?.mattress || item.bedding?.mattress) {
        const thickness = (partByKey(item.bedding?.mattress)?.heightCm??17)/100;
        const top=y-.016+thickness;
        add('mattress',rounded(mw,thickness,md,'#F4F1EA',0,top-thickness/2,0,.022));
        add('blanket',rounded(mw*1.02,.1,md*.68,shade(tone.body,-10),0,top+.035,md*.14,.06,cloth));
        add('duvet-fold',rounded(mw*.92,.028,md*.1,shade(tone.body,-22),0,top+.08,md*.04,.012,cloth));
        add('duvet-fold',rounded(mw*.86,.022,md*.08,shade(tone.body,8),0,top+.075,md*.22,.01,cloth));
        add('duvet-hem',rounded(mw*1.01,.07,md*.08,shade(tone.body,-16),0,top+.01,md*.46,.03,cloth));
        for(const offset of mw>=1.2?[-.23,.23]:[0]) {
          const pillow = rounded(mw*(mw>=1.2?.42:.74),.13,.34,'#F8F5F0',offset*mw,top+.055,-md*.34,.07,cloth);
          pillow.rotation.z = offset < 0 ? 0.05 : -0.04;
          pillow.scale.set(1, 0.86, 1.04);
          add('pillow', pillow);
        }
      }
      return root;
    }
    const cloth = { map: beddingTexture(), roughness: 0.94, metalness: 0 };
    root.add(rounded(w, 0.14, d, tone.accent, 0, 0.1, 0, 0.03));
    root.add(rounded(0.06, 0.16, 0.06, tone.accent, -w * 0.42, 0.08, d * 0.42, 0.015));
    root.add(rounded(0.06, 0.16, 0.06, tone.accent, w * 0.42, 0.08, d * 0.42, 0.015));
    root.add(rounded(w * 0.96, 0.16, d * 0.96, '#F4F1EA', 0, 0.28, 0, 0.05));
    const duvet = rounded(w * 1.02, 0.12, d * 0.72, shade(tone.body, -8), 0, 0.42, 0.1, 0.07, cloth);
    duvet.name = 'duvet';
    root.add(duvet);
    const foldA = rounded(w * 0.9, 0.03, 0.07, shade(tone.body, -22), 0, 0.485, d * 0.02, 0.012, cloth);
    foldA.name = 'duvet-fold';
    root.add(foldA);
    const foldB = rounded(w * 0.84, 0.024, 0.06, shade(tone.body, 10), 0, 0.478, d * 0.2, 0.01, cloth);
    foldB.name = 'duvet-fold';
    root.add(foldB);
    const hem = rounded(w * 1.01, 0.08, 0.09, shade(tone.body, -18), 0, 0.39, d * 0.44, 0.035, cloth);
    hem.name = 'duvet-hem';
    root.add(hem);
    const headboard = rounded(w, 0.92, 0.12, shade(tone.accent, -8), 0, 0.5, -d / 2 + 0.06, 0.045, cloth);
    headboard.name = 'headboard';
    root.add(headboard);
    const pillowL = rounded(w * 0.38, 0.15, 0.32, '#F8F5F0', -w * 0.22, 0.49, -d * 0.28, 0.075, cloth);
    const pillowR = rounded(w * 0.38, 0.145, 0.32, '#F3EFE8', w * 0.22, 0.485, -d * 0.28, 0.075, cloth);
    pillowL.rotation.z = 0.06;
    pillowR.rotation.z = -0.05;
    pillowL.rotation.x = -0.08;
    pillowR.rotation.x = -0.06;
    pillowL.scale.set(1, 0.88, 1.05);
    pillowR.scale.set(1.02, 0.86, 1.04);
    pillowL.name = 'pillow';
    pillowR.name = 'pillow';
    root.add(pillowL, pillowR);
    return root;
  }

  if (item.kind === 'chair' || item.kind === 'office-chair') {
    const seat = rounded(w * 0.86, 0.026, d * 0.78, tone.body, 0, 0.455, 0.03, 0.012);
    seat.name = 'chair-seat';
    root.add(seat);
    // Open back: a solid pad reads as a box when the interior camera sees the chair from behind.
    const back = rounded(w * 0.58, 0.042, 0.016, tone.accent, 0, 0.84, -d * 0.34, 0.012);
    back.name = 'chair-back';
    root.add(back);
    root.add(rounded(w * 0.5, 0.022, 0.014, tone.accent, 0, 0.68, -d * 0.34, 0.008));
    root.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.34, 8), tone.accent, -w * 0.28, 0.62, -d * 0.32));
    root.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.34, 8), tone.accent, w * 0.28, 0.62, -d * 0.32));
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      const leg = mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.44, 8), '#A8A29E', sx * w * 0.34, 0.22, sz * d * 0.3);
      leg.name = 'chair-leg';
      root.add(leg);
    });
    return root;
  }

  if (item.kind === 'wardrobe' || item.kind === 'dresser' || item.kind === 'nightstand') {
    root.add(rounded(w * 0.96, 0.08, d * 0.92, shade(tone.body, -40), 0, 0.04, 0, 0.01));
    root.add(rounded(w, h - 0.04, d, tone.body, 0, h / 2 + 0.02, 0, 0.018));
    if (item.kind === 'nightstand') {
      const drawer = rounded(w * 0.86, h * 0.38, 0.02, tone.accent, 0, h * 0.58, d / 2 + 0.01, 0.006);
      drawer.name = 'drawer';
      root.add(drawer);
      const line = rounded(w * 0.78, 0.008, 0.012, shade(tone.accent, -24), 0, h * 0.4, d / 2 + 0.02, 0.002);
      line.name = 'drawer-line';
      root.add(line);
      const knob = mesh(new THREE.SphereGeometry(0.014, 10, 8), '#C4B8A8', 0, h * 0.58, d / 2 + 0.028, chrome);
      knob.name = 'drawer-knob';
      root.add(knob);
      return root;
    }
    const doors = item.kind === 'wardrobe' ? 2 : 1;
    const wood = item.kind === 'wardrobe' ? '#C4A574' : tone.accent;
    const panel = item.kind === 'wardrobe' ? '#8C6239' : shade(wood, -18);
    for (let i = 0; i < doors; i++) {
      const x = doors === 1 ? 0 : i === 0 ? -w * 0.24 : w * 0.24;
      const leaf = rounded(w / doors - 0.06, h * 0.84, 0.024, wood, x, h * 0.52, d / 2 + 0.012, 0.008);
      leaf.name = item.kind === 'wardrobe' ? 'wardrobe-door' : 'dresser-door';
      root.add(leaf);
      if (item.kind === 'wardrobe') {
        root.add(rounded(w / doors - 0.04, h * 0.86, 0.012, shade(wood, -36), x, h * 0.52, d / 2 + 0.02, 0.004));
        root.add(rounded(w / doors - 0.16, h * 0.34, 0.014, panel, x, h * 0.68, d / 2 + 0.03, 0.004));
        root.add(rounded(w / doors - 0.16, h * 0.28, 0.014, panel, x, h * 0.32, d / 2 + 0.03, 0.004));
      }
      const hx = x + (doors === 1 ? w * 0.28 : w * 0.16);
      if (item.kind === 'wardrobe') {
        const rose = mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.012, 14), '#F8FAFC', hx, h * 0.5, d / 2 + 0.036, chrome);
        rose.rotation.x = Math.PI / 2;
        rose.name = 'wardrobe-rose';
        root.add(rose);
      }
      const handle = mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.11, 10), '#57534E', hx, h * 0.5, d / 2 + 0.05, chrome);
      handle.name = item.kind === 'wardrobe' ? 'wardrobe-handle' : 'dresser-handle';
      root.add(handle);
    }
    if (item.kind === 'wardrobe') {
      // The interior camera often sees the wardrobe end, not the doors. Panel that face too.
      for (const sign of [-1, 1]) {
        const side = rounded(0.02, h * 0.9, d * 0.86, wood, sign * (w / 2 + 0.006), h * 0.52, 0, 0.006);
        side.name = 'wardrobe-side';
        root.add(side);
        root.add(rounded(0.012, h * 0.36, d * 0.56, panel, sign * (w / 2 + 0.02), h * 0.68, 0, 0.004));
        root.add(rounded(0.012, h * 0.28, d * 0.56, panel, sign * (w / 2 + 0.02), h * 0.32, 0, 0.004));
      }
    }
    return root;
  }

  return null;
}
