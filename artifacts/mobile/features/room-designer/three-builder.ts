import * as THREE from 'three';
import { cameraForPreset, wallsHiddenForCamera } from './camera';
import type { CameraPresetId, FurnitureKind, PlacedItem, RoomDesign, RoomOpening, WallId } from '@/types/room-designer';

const WALL_T = 0.08;

function mat(color: string, extras?: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.72,
    metalness: 0.04,
    ...extras,
  });
}

function box(
  w: number,
  h: number,
  d: number,
  color: string,
  x: number,
  y: number,
  z: number,
  extras?: THREE.MeshStandardMaterialParameters
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, extras));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function cyl(
  rTop: number,
  rBot: number,
  h: number,
  color: string,
  x: number,
  y: number,
  z: number
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 18), mat(color));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function addFurniture(group: THREE.Group, item: PlacedItem, roomHeight: number): void {
  const root = new THREE.Group();
  root.name = `item-${item.id}`;
  const yBase = item.kind === 'ceiling-lamp' ? roomHeight : 0;
  root.position.set(item.x, yBase, item.y);
  root.rotation.y = (item.rotationDeg * Math.PI) / 180;

  const w = item.widthM;
  const d = item.depthM;
  const h = item.heightM;
  const c = item.color;

  const kind: FurnitureKind = item.kind;
  switch (kind) {
    case 'sofa':
      root.add(box(w, h * 0.42, d, c, 0, h * 0.21, 0));
      root.add(box(w, h * 0.55, d * 0.18, c, 0, h * 0.55, -d * 0.38));
      root.add(box(w * 0.08, h * 0.5, d * 0.9, c, -w * 0.46, h * 0.4, 0));
      root.add(box(w * 0.08, h * 0.5, d * 0.9, c, w * 0.46, h * 0.4, 0));
      root.add(box(w * 0.42, h * 0.16, d * 0.55, lighten(c), -w * 0.2, h * 0.5, 0.05));
      root.add(box(w * 0.42, h * 0.16, d * 0.55, lighten(c), w * 0.2, h * 0.5, 0.05));
      break;
    case 'armchair':
      root.add(box(w, h * 0.4, d, c, 0, h * 0.22, 0));
      root.add(box(w, h * 0.55, d * 0.18, c, 0, h * 0.55, -d * 0.38));
      root.add(box(w * 0.12, h * 0.42, d * 0.85, c, -w * 0.44, h * 0.38, 0));
      root.add(box(w * 0.12, h * 0.42, d * 0.85, c, w * 0.44, h * 0.38, 0));
      break;
    case 'bed':
      root.add(box(w, h * 0.35, d, '#E7E5E4', 0, h * 0.22, 0));
      root.add(box(w, h * 0.7, 0.08, c, 0, h * 0.55, -d / 2 + 0.04));
      root.add(box(w * 0.38, 0.12, 0.32, '#F8FAFC', -w * 0.22, h * 0.46, -d * 0.28));
      root.add(box(w * 0.38, 0.12, 0.32, '#F8FAFC', w * 0.22, h * 0.46, -d * 0.28));
      break;
    case 'coffee-table':
    case 'dining-table':
    case 'desk':
      root.add(box(w, 0.05, d, c, 0, h - 0.03, 0));
      root.add(box(0.06, h - 0.05, 0.06, darken(c), -w / 2 + 0.08, (h - 0.05) / 2, -d / 2 + 0.08));
      root.add(box(0.06, h - 0.05, 0.06, darken(c), w / 2 - 0.08, (h - 0.05) / 2, -d / 2 + 0.08));
      root.add(box(0.06, h - 0.05, 0.06, darken(c), -w / 2 + 0.08, (h - 0.05) / 2, d / 2 - 0.08));
      root.add(box(0.06, h - 0.05, 0.06, darken(c), w / 2 - 0.08, (h - 0.05) / 2, d / 2 - 0.08));
      break;
    case 'chair':
    case 'office-chair':
      root.add(box(w * 0.9, 0.06, d * 0.9, c, 0, h * 0.48, 0));
      root.add(box(w * 0.9, h * 0.45, 0.06, c, 0, h * 0.72, -d * 0.38));
      root.add(cyl(0.03, 0.03, h * 0.45, '#334155', 0, h * 0.22, 0));
      break;
    case 'wardrobe':
    case 'tv-stand':
    case 'dresser':
    case 'nightstand':
    case 'shelf':
    case 'fridge':
    case 'washer':
      root.add(box(w, h, d, c, 0, h / 2, 0));
      root.add(box(0.02, h * 0.7, 0.02, '#F8FAFC', w * 0.18, h * 0.5, d / 2 + 0.01));
      break;
    case 'kitchen-counter':
    case 'sink':
      root.add(box(w, h * 0.88, d, c, 0, h * 0.44, 0));
      root.add(box(w, 0.04, d + 0.02, '#E7E5E4', 0, h * 0.9, 0));
      if (kind === 'sink') root.add(box(w * 0.55, 0.08, d * 0.45, '#94A3B8', 0, h * 0.92, 0));
      break;
    case 'stove':
      root.add(box(w, h, d, c, 0, h / 2, 0));
      root.add(cyl(0.08, 0.08, 0.02, '#0F172A', -w * 0.18, h + 0.01, -d * 0.15));
      root.add(cyl(0.08, 0.08, 0.02, '#0F172A', w * 0.18, h + 0.01, -d * 0.15));
      root.add(cyl(0.08, 0.08, 0.02, '#0F172A', -w * 0.18, h + 0.01, d * 0.15));
      root.add(cyl(0.08, 0.08, 0.02, '#0F172A', w * 0.18, h + 0.01, d * 0.15));
      break;
    case 'bathtub':
      root.add(box(w, h, d, c, 0, h / 2, 0, { roughness: 0.25 }));
      root.add(box(w * 0.86, h * 0.55, d * 0.72, '#E0F2FE', 0, h * 0.55, 0, { roughness: 0.15 }));
      break;
    case 'shower':
      root.add(box(w, 0.06, d, '#CBD5E1', 0, 0.03, 0));
      root.add(box(0.04, h, d, '#BAE6FD', -w / 2, h / 2, 0, { transparent: true, opacity: 0.35 }));
      root.add(box(w, h, 0.04, '#BAE6FD', 0, h / 2, -d / 2, { transparent: true, opacity: 0.35 }));
      break;
    case 'toilet':
      root.add(box(w * 0.85, h * 0.45, d * 0.7, c, 0, h * 0.28, 0.05, { roughness: 0.2 }));
      root.add(box(w * 0.7, h * 0.45, d * 0.28, c, 0, h * 0.7, -d * 0.32, { roughness: 0.2 }));
      break;
    case 'washbasin':
      root.add(box(w, h * 0.7, d, '#E2E8F0', 0, h * 0.35, 0));
      root.add(box(w * 0.9, 0.1, d * 0.85, c, 0, h * 0.78, 0, { roughness: 0.2 }));
      break;
    case 'floor-lamp':
      root.add(cyl(0.12, 0.14, 0.04, '#44403C', 0, 0.02, 0));
      root.add(cyl(0.02, 0.02, h * 0.75, '#78716C', 0, h * 0.4, 0));
      root.add(cyl(0.16, 0.2, 0.22, c, 0, h * 0.88, 0));
      break;
    case 'ceiling-lamp':
      root.add(cyl(0.02, 0.02, 0.25, '#A8A29E', 0, -0.12, 0));
      root.add(cyl(0.18, 0.22, 0.12, c, 0, -0.28, 0));
      break;
    case 'plant':
      root.add(cyl(0.12, 0.1, 0.22, '#B45309', 0, 0.11, 0));
      root.add(cyl(0.02, 0.02, h * 0.45, '#166534', 0, h * 0.4, 0));
      root.add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), mat(c)));
      (root.children[root.children.length - 1] as THREE.Mesh).position.set(0, h * 0.72, 0);
      break;
    case 'radiator':
      root.add(box(w, h, d, c, 0, h / 2 + 0.1, 0));
      break;
    case 'partition':
      root.add(box(w, h, d, c, 0, h / 2, 0));
      break;
    default:
      root.add(box(w, h, d, c, 0, h / 2, 0));
  }

  group.add(root);
}

function lighten(hex: string): string {
  const color = new THREE.Color(hex);
  color.offsetHSL(0, 0, 0.12);
  return `#${color.getHexString()}`;
}

function darken(hex: string): string {
  const color = new THREE.Color(hex);
  color.offsetHSL(0, 0, -0.12);
  return `#${color.getHexString()}`;
}

function addWall(
  group: THREE.Group,
  design: RoomDesign,
  wall: WallId,
  hidden: readonly WallId[]
): void {
  const visible = !hidden.includes(wall);
  const h = design.heightM;
  let mesh: THREE.Mesh;
  if (wall === 'north') mesh = box(design.lengthM, h, WALL_T, design.wallColor, design.lengthM / 2, h / 2, 0);
  else if (wall === 'south') mesh = box(design.lengthM, h, WALL_T, design.wallColor, design.lengthM / 2, h / 2, design.widthM);
  else if (wall === 'west') mesh = box(WALL_T, h, design.widthM, design.wallColor, 0, h / 2, design.widthM / 2);
  else mesh = box(WALL_T, h, design.widthM, design.wallColor, design.lengthM, h / 2, design.widthM / 2);
  mesh.name = `wall-${wall}`;
  mesh.visible = visible;
  mesh.receiveShadow = true;
  group.add(mesh);

  const board =
    wall === 'north'
      ? box(design.lengthM, 0.08, 0.03, '#E7E5E4', design.lengthM / 2, 0.04, 0.05)
      : wall === 'south'
        ? box(design.lengthM, 0.08, 0.03, '#E7E5E4', design.lengthM / 2, 0.04, design.widthM - 0.05)
        : wall === 'west'
          ? box(0.03, 0.08, design.widthM, '#E7E5E4', 0.05, 0.04, design.widthM / 2)
          : box(0.03, 0.08, design.widthM, '#E7E5E4', design.lengthM - 0.05, 0.04, design.widthM / 2);
  board.name = `baseboard-${wall}`;
  board.visible = visible;
  group.add(board);
}

function addOpening(group: THREE.Group, design: RoomDesign, opening: RoomOpening, hidden: readonly WallId[]): void {
  const mesh =
    opening.wall === 'north' || opening.wall === 'south'
      ? box(
          opening.widthM,
          opening.heightM,
          0.05,
          opening.kind === 'door' ? '#92400E' : '#7DD3FC',
          opening.offsetM + opening.widthM / 2,
          opening.sillM + opening.heightM / 2,
          opening.wall === 'north' ? 0.02 : design.widthM - 0.02,
          opening.kind === 'window' ? { transparent: true, opacity: 0.55, roughness: 0.1 } : undefined
        )
      : box(
          0.05,
          opening.heightM,
          opening.widthM,
          opening.kind === 'door' ? '#92400E' : '#7DD3FC',
          opening.wall === 'west' ? 0.02 : design.lengthM - 0.02,
          opening.sillM + opening.heightM / 2,
          opening.offsetM + opening.widthM / 2,
          opening.kind === 'window' ? { transparent: true, opacity: 0.55, roughness: 0.1 } : undefined
        );
  mesh.name = opening.id;
  mesh.visible = !hidden.includes(opening.wall);
  group.add(mesh);
}

export function buildThreeRoom(design: RoomDesign, cameraPreset: CameraPresetId = 'isometric'): THREE.Group {
  const group = new THREE.Group();
  group.name = 'room-root';

  const floor = box(design.lengthM, 0.04, design.widthM, design.floorColor, design.lengthM / 2, -0.02, design.widthM / 2, {
    roughness: design.floorFinish === 'tiles' ? 0.35 : design.floorFinish === 'concrete' ? 0.9 : 0.65,
  });
  floor.name = 'floor';
  floor.receiveShadow = true;
  group.add(floor);

  const camera = cameraForPreset(cameraPreset, design);
  const hidden = wallsHiddenForCamera(camera.position, design, cameraPreset);
  (['north', 'south', 'west', 'east'] as WallId[]).forEach((wall) => addWall(group, design, wall, hidden));
  design.openings.forEach((opening) => addOpening(group, design, opening, hidden));
  design.items.forEach((item) => addFurniture(group, item, design.heightM));

  const hemi = new THREE.HemisphereLight('#F8FAFC', '#94A3B8', 0.85);
  hemi.name = 'hemi';
  group.add(hemi);
  const sun = new THREE.DirectionalLight('#FFF7ED', 1.15);
  sun.name = 'sun';
  sun.position.set(design.lengthM * 0.8, design.heightM * 2.2, design.widthM * 0.3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  group.add(sun);
  const fill = new THREE.PointLight('#FDE68A', 0.35, 12);
  fill.position.set(design.lengthM / 2, design.heightM - 0.2, design.widthM / 2);
  group.add(fill);

  return group;
}

export function updateWallCutaway(
  root: THREE.Object3D,
  design: RoomDesign,
  cameraPosition: readonly [number, number, number],
  cameraPreset: CameraPresetId
): void {
  const hidden = wallsHiddenForCamera(cameraPosition, design, cameraPreset);
  (['north', 'south', 'west', 'east'] as WallId[]).forEach((wall) => {
    const wallMesh = root.getObjectByName(`wall-${wall}`);
    const board = root.getObjectByName(`baseboard-${wall}`);
    const visible = !hidden.includes(wall);
    if (wallMesh) wallMesh.visible = visible;
    if (board) board.visible = visible;
  });
  design.openings.forEach((opening) => {
    const mesh = root.getObjectByName(opening.id);
    if (mesh) mesh.visible = !hidden.includes(opening.wall);
  });
}

export function disposeObject(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const material = mesh.material;
    if (Array.isArray(material)) material.forEach((entry) => entry.dispose());
    else if (material) material.dispose();
  });
}
