import * as THREE from 'three';
import { cameraForPreset, wallsHiddenForCamera } from './camera';
import { createFloorTexture, createWallTexture, floorRoughness } from './textures';
import { resolveWallSurface } from './walls';
import { isCeilingKind, isInstallationKind, isWallMountedKind, itemBaseYM, visiblePlanItems } from './placement';
import type { CameraPresetId, FurnitureKind, PlacedItem, RoomDesign, RoomOpening, WallId } from '@/types/room-designer';

const WALL_T = 0.1;

function mat(color: string, extras?: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.7,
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
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(Math.max(w, 0.01), Math.max(h, 0.01), Math.max(d, 0.01)), mat(color, extras));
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
  z: number,
  extras?: THREE.MeshStandardMaterialParameters
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 20), mat(color, extras));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function lighten(hex: string): string {
  const color = new THREE.Color(hex);
  color.offsetHSL(0, 0, 0.12);
  return `#${color.getHexString()}`;
}

function darken(hex: string): string {
  const color = new THREE.Color(hex);
  color.offsetHSL(0, 0, -0.14);
  return `#${color.getHexString()}`;
}

function addLegs(root: THREE.Group, w: number, d: number, legH: number, color: string): void {
  const insetX = w / 2 - 0.08;
  const insetZ = d / 2 - 0.08;
  [[-insetX, -insetZ], [insetX, -insetZ], [-insetX, insetZ], [insetX, insetZ]].forEach(([x, z]) => {
    root.add(cyl(0.025, 0.03, legH, color, x, legH / 2, z));
  });
}

function addFurniture(group: THREE.Group, item: PlacedItem, roomHeight: number): void {
  const root = new THREE.Group();
  root.name = `item-${item.id}`;
  root.userData.itemId = item.id;
  const yBase = itemBaseYM(item, roomHeight);
  root.position.set(item.x, yBase, item.y);
  root.rotation.y = (item.rotationDeg * Math.PI) / 180;

  const w = item.widthM;
  const d = item.depthM;
  const h = item.heightM;
  const c = item.color;
  const kind: FurnitureKind = item.kind;

  switch (kind) {
    case 'sofa': {
      addLegs(root, w * 0.92, d * 0.86, 0.1, '#44403C');
      root.add(box(w, 0.22, d, c, 0, 0.22, 0));
      root.add(box(w * 0.96, 0.16, d * 0.62, lighten(c), 0, 0.4, 0.08));
      root.add(box(w * 0.96, h * 0.52, 0.16, c, 0, 0.58, -d * 0.38));
      root.add(box(0.14, 0.42, d * 0.92, darken(c), -w * 0.46, 0.4, 0));
      root.add(box(0.14, 0.42, d * 0.92, darken(c), w * 0.46, 0.4, 0));
      root.add(box(w * 0.4, 0.14, d * 0.5, lighten(c), -w * 0.2, 0.5, 0.06));
      root.add(box(w * 0.4, 0.14, d * 0.5, lighten(c), w * 0.2, 0.5, 0.06));
      root.add(box(0.28, 0.22, 0.12, '#F8FAFC', -w * 0.22, 0.62, -d * 0.22));
      root.add(box(0.28, 0.22, 0.12, '#E7E5E4', w * 0.22, 0.62, -d * 0.22));
      break;
    }
    case 'armchair': {
      addLegs(root, w * 0.8, d * 0.8, 0.1, '#44403C');
      root.add(box(w, 0.2, d, c, 0, 0.22, 0));
      root.add(box(w * 0.92, 0.14, d * 0.58, lighten(c), 0, 0.38, 0.06));
      root.add(box(w * 0.92, h * 0.5, 0.14, c, 0, 0.58, -d * 0.38));
      root.add(box(0.12, 0.36, d * 0.86, darken(c), -w * 0.44, 0.38, 0));
      root.add(box(0.12, 0.36, d * 0.86, darken(c), w * 0.44, 0.38, 0));
      break;
    }
    case 'bed': {
      root.add(box(w, 0.18, d, darken(c), 0, 0.12, 0));
      root.add(box(w * 0.96, 0.16, d * 0.96, '#F8FAFC', 0, 0.28, 0));
      root.add(box(w * 0.98, 0.08, d * 0.72, lighten(c), 0, 0.38, 0.12));
      root.add(box(w, h * 0.85, 0.08, c, 0, h * 0.5, -d / 2 + 0.04));
      root.add(box(w * 0.36, 0.12, 0.28, '#FFFFFF', -w * 0.22, 0.42, -d * 0.32));
      root.add(box(w * 0.36, 0.12, 0.28, '#FFFFFF', w * 0.22, 0.42, -d * 0.32));
      break;
    }
    case 'coffee-table':
    case 'dining-table':
    case 'desk': {
      root.add(box(w, 0.05, d, c, 0, h - 0.025, 0));
      addLegs(root, w, d, h - 0.05, darken(c));
      break;
    }
    case 'chair':
    case 'office-chair': {
      root.add(box(w * 0.88, 0.06, d * 0.88, c, 0, 0.46, 0));
      root.add(box(w * 0.88, h * 0.42, 0.05, c, 0, 0.7, -d * 0.38));
      addLegs(root, w * 0.8, d * 0.8, 0.44, '#334155');
      break;
    }
    case 'wardrobe':
    case 'dresser':
    case 'nightstand': {
      root.add(box(w, h, d, c, 0, h / 2, 0));
      root.add(box(0.015, h * 0.86, d * 0.02, '#F8FAFC', 0, h * 0.5, d / 2 + 0.005));
      root.add(cyl(0.015, 0.015, 0.04, '#A8A29E', w * 0.18, h * 0.5, d / 2 + 0.02));
      root.add(cyl(0.015, 0.015, 0.04, '#A8A29E', -w * 0.18, h * 0.5, d / 2 + 0.02));
      break;
    }
    case 'tv-stand': {
      root.add(box(w, h * 0.7, d, c, 0, h * 0.35, 0));
      root.add(box(w * 0.92, h * 0.55, 0.04, '#0F172A', 0, h + 0.28, -d * 0.1));
      root.add(box(0.08, 0.12, 0.08, '#1E293B', 0, h + 0.04, 0));
      break;
    }
    case 'shelf': {
      root.add(box(0.04, h, d, c, -w / 2 + 0.02, h / 2, 0));
      root.add(box(0.04, h, d, c, w / 2 - 0.02, h / 2, 0));
      for (let i = 0; i < 4; i++) {
        root.add(box(w, 0.03, d, lighten(c), 0, 0.08 + i * (h / 4), 0));
      }
      break;
    }
    case 'fridge': {
      root.add(box(w, h, d, c, 0, h / 2, 0, { metalness: 0.35, roughness: 0.35 }));
      root.add(box(w * 0.92, 0.02, 0.02, '#94A3B8', 0, h * 0.62, d / 2 + 0.01));
      root.add(box(0.03, 0.18, 0.03, '#64748B', w * 0.32, h * 0.72, d / 2 + 0.02));
      break;
    }
    case 'washer': {
      root.add(box(w, h, d, '#F8FAFC', 0, h / 2, 0));
      const door = cyl(0.17, 0.17, 0.03, '#334155', 0, h * 0.46, d / 2 + 0.02);
      door.rotation.x = Math.PI / 2;
      root.add(door);
      root.add(box(w * 0.7, 0.06, 0.02, '#CBD5E1', 0, h * 0.86, d / 2 + 0.015));
      break;
    }
    case 'kitchen-counter': {
      root.add(box(w, h * 0.82, d, c, 0, h * 0.41, 0));
      root.add(box(w + 0.04, 0.05, d + 0.04, '#E7E5E4', 0, h * 0.86, 0));
      root.add(box(w * 0.28, 0.04, d * 0.42, '#94A3B8', -w * 0.22, h * 0.9, 0));
      root.add(box(w * 0.28, 0.02, d * 0.42, '#0F172A', w * 0.22, h * 0.9, 0));
      root.add(box(w, 0.42, 0.28, lighten(c), 0, h + 0.48, -d / 2 + 0.14));
      break;
    }
    case 'sink': {
      root.add(box(w, h * 0.82, d, c, 0, h * 0.41, 0));
      root.add(box(w, 0.05, d, '#E7E5E4', 0, h * 0.86, 0));
      root.add(box(w * 0.55, 0.08, d * 0.45, '#94A3B8', 0, h * 0.9, 0));
      root.add(cyl(0.015, 0.015, 0.18, '#CBD5E1', 0, h * 1.02, -d * 0.18));
      break;
    }
    case 'stove': {
      root.add(box(w, h, d, c, 0, h / 2, 0));
      root.add(box(w * 0.92, 0.03, d * 0.92, '#0F172A', 0, h + 0.01, 0));
      root.add(cyl(0.08, 0.08, 0.015, '#334155', -w * 0.18, h + 0.03, -d * 0.15));
      root.add(cyl(0.08, 0.08, 0.015, '#334155', w * 0.18, h + 0.03, -d * 0.15));
      root.add(cyl(0.08, 0.08, 0.015, '#334155', -w * 0.18, h + 0.03, d * 0.15));
      root.add(cyl(0.08, 0.08, 0.015, '#334155', w * 0.18, h + 0.03, d * 0.15));
      break;
    }
    case 'bathtub': {
      root.add(box(w, h, d, '#F8FAFC', 0, h / 2, 0, { roughness: 0.18 }));
      root.add(box(w * 0.86, h * 0.42, d * 0.68, '#DBEAFE', 0, h * 0.62, 0, { roughness: 0.1 }));
      root.add(cyl(0.025, 0.025, 0.18, '#94A3B8', w * 0.38, h + 0.08, 0));
      break;
    }
    case 'shower': {
      root.add(box(w, 0.05, d, '#CBD5E1', 0, 0.025, 0));
      root.add(box(0.03, h, d, '#E0F2FE', -w / 2, h / 2, 0, { transparent: true, opacity: 0.28, roughness: 0.05 }));
      root.add(box(w, h, 0.03, '#E0F2FE', 0, h / 2, -d / 2, { transparent: true, opacity: 0.28, roughness: 0.05 }));
      root.add(box(0.03, h, d, '#94A3B8', w / 2, h / 2, 0));
      root.add(cyl(0.04, 0.04, 0.08, '#94A3B8', 0, h - 0.1, -d * 0.3));
      break;
    }
    case 'toilet': {
      root.add(box(w * 0.78, h * 0.38, d * 0.62, '#F8FAFC', 0, h * 0.24, 0.06, { roughness: 0.16 }));
      root.add(cyl(w * 0.28, w * 0.32, 0.08, '#FFFFFF', 0, h * 0.46, 0.08, { roughness: 0.16 }));
      root.add(box(w * 0.62, h * 0.42, d * 0.26, '#F8FAFC', 0, h * 0.68, -d * 0.32, { roughness: 0.16 }));
      break;
    }
    case 'washbasin': {
      root.add(box(w, h * 0.62, d, '#F1F5F9', 0, h * 0.31, 0));
      root.add(box(w * 0.92, 0.1, d * 0.86, '#FFFFFF', 0, h * 0.7, 0, { roughness: 0.16 }));
      root.add(box(w * 0.7, 0.55, 0.03, '#BAE6FD', 0, h * 1.15, -d / 2 + 0.02, { metalness: 0.4, roughness: 0.1 }));
      root.add(cyl(0.012, 0.012, 0.14, '#CBD5E1', 0, h * 0.84, -d * 0.2));
      break;
    }
    case 'floor-lamp': {
      root.add(cyl(0.13, 0.15, 0.03, '#44403C', 0, 0.015, 0));
      root.add(cyl(0.018, 0.018, h * 0.72, '#78716C', 0, h * 0.38, 0));
      root.add(cyl(0.18, 0.22, 0.24, c, 0, h * 0.86, 0, { emissive: '#FDE68A', emissiveIntensity: 0.25 }));
      break;
    }
    case 'ceiling-lamp': {
      root.add(cyl(0.07, 0.07, 0.025, '#E7E5E4', 0, -0.012, 0));
      root.add(cyl(0.008, 0.008, 0.28, '#A8A29E', 0, -0.16, 0));
      root.add(cyl(0.16, 0.2, 0.1, c, 0, -0.34, 0, { emissive: '#FDE68A', emissiveIntensity: 0.35 }));
      break;
    }
    case 'plant': {
      root.add(cyl(0.13, 0.1, 0.22, '#B45309', 0, 0.11, 0));
      root.add(cyl(0.018, 0.018, h * 0.4, '#166534', 0, h * 0.38, 0));
      [[0, 0.72, 0, 0.2], [0.12, 0.62, 0.06, 0.14], [-0.1, 0.66, -0.05, 0.15], [0.04, 0.84, -0.08, 0.12]].forEach(
        ([x, y, z, r]) => {
          const leaf = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 12), mat(c));
          leaf.position.set(x, y * h, z);
          leaf.castShadow = true;
          root.add(leaf);
        }
      );
      break;
    }
    case 'radiator': {
      root.add(box(w, h, d, c, 0, h / 2 + 0.08, 0));
      for (let i = 0; i < 6; i++) {
        root.add(box(0.04, h * 0.9, d + 0.01, '#F8FAFC', -w / 2 + 0.1 + i * (w / 6), h / 2 + 0.08, 0));
      }
      break;
    }
    case 'partition':
      root.add(box(w, h, d, c, 0, h / 2, 0));
      break;
    case 'rug':
      root.add(box(w, 0.015, d, c, 0, 0.01, 0, { roughness: 0.95 }));
      break;
    case 'wall-tv': {
      root.add(box(w, h, d, '#111827', 0, h / 2, 0, { roughness: 0.28, metalness: 0.2 }));
      root.add(box(w * 0.92, h * 0.86, 0.012, '#0B1220', 0, h / 2, d / 2 + 0.004, { emissive: '#1E3A5F', emissiveIntensity: 0.35, roughness: 0.12 }));
      root.add(box(0.18, 0.03, 0.04, '#334155', 0, 0.04, -d * 0.1));
      break;
    }
    case 'mirror': {
      root.add(box(w, h, d, '#E2E8F0', 0, h / 2, 0, { metalness: 0.15, roughness: 0.35 }));
      root.add(box(w * 0.88, h * 0.88, 0.01, '#DBEAFE', 0, h / 2, d / 2 + 0.004, { metalness: 0.55, roughness: 0.08 }));
      break;
    }
    case 'towel-radiator': {
      root.add(box(w, h, 0.04, '#CBD5E1', 0, h / 2, -d / 2 + 0.02, { metalness: 0.35, roughness: 0.32 }));
      root.add(box(0.035, h, 0.05, '#94A3B8', -w / 2 + 0.03, h / 2, 0.01, { metalness: 0.4, roughness: 0.3 }));
      root.add(box(0.035, h, 0.05, '#94A3B8', w / 2 - 0.03, h / 2, 0.01, { metalness: 0.4, roughness: 0.3 }));
      for (let i = 0; i < 7; i++) {
        root.add(box(w * 0.82, 0.028, 0.04, '#F8FAFC', 0, 0.1 + i * ((h - 0.2) / 6), 0.03, { metalness: 0.35, roughness: 0.28 }));
      }
      break;
    }
    case 'wall-cabinet': {
      root.add(box(w, h, d, c, 0, h / 2, 0));
      root.add(box(0.015, h * 0.82, 0.02, '#E7E5E4', 0, h / 2, d / 2 + 0.006));
      root.add(cyl(0.012, 0.012, 0.03, '#A8A29E', w * 0.22, h * 0.5, d / 2 + 0.02));
      break;
    }
    case 'range-hood': {
      root.add(box(w, h * 0.28, d, c, 0, h * 0.18, 0, { metalness: 0.45, roughness: 0.28 }));
      root.add(box(w * 0.42, h * 0.72, d * 0.42, darken(c), 0, h * 0.62, -d * 0.12, { metalness: 0.4, roughness: 0.3 }));
      break;
    }
    case 'outlet': {
      root.add(box(0.08, 0.08, 0.018, '#F8FAFC', 0, 0.04, 0.01));
      root.add(cyl(0.008, 0.008, 0.012, '#334155', -0.014, 0.04, 0.022));
      root.add(cyl(0.008, 0.008, 0.012, '#334155', 0.014, 0.04, 0.022));
      break;
    }
    case 'light-switch': {
      root.add(box(0.08, 0.08, 0.018, '#FFFbeb', 0, 0.04, 0.01));
      root.add(box(0.028, 0.036, 0.012, '#F59E0B', 0, 0.04, 0.022));
      break;
    }
    case 'ceiling-light-point': {
      root.add(cyl(0.055, 0.055, 0.02, '#F8FAFC', 0, -0.01, 0));
      root.add(cyl(0.006, 0.006, 0.16, '#A8A29E', 0, -0.1, 0));
      root.add(cyl(0.07, 0.09, 0.06, '#FDE68A', 0, -0.2, 0, { emissive: '#FDE68A', emissiveIntensity: 0.4 }));
      break;
    }
    case 'wall-light-point': {
      root.add(box(0.08, 0.16, 0.03, '#E7E5E4', 0, 0.08, 0.012));
      root.add(box(0.025, 0.025, 0.06, '#A8A29E', 0, 0.1, 0.05));
      root.add(cyl(0.045, 0.055, 0.08, '#FFF7ED', 0, 0.06, 0.09, { emissive: '#FDE68A', emissiveIntensity: 0.35 }));
      break;
    }
    default:
      root.add(box(w, h, d, c, 0, h / 2, 0));
  }

  if (!isCeilingKind(kind) && kind !== 'rug' && !isWallMountedKind(kind) && !isInstallationKind(kind)) {
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(Math.max(w, d) * 0.48, 24),
      new THREE.MeshBasicMaterial({ color: '#0F172A', transparent: true, opacity: 0.18, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.012;
    shadow.name = `contact-${item.id}`;
    root.add(shadow);
  }

  root.traverse((obj) => {
    obj.userData.itemId = item.id;
  });
  group.add(root);
}

function addWall(group: THREE.Group, design: RoomDesign, wall: WallId, hidden: readonly WallId[]): void {
  const visible = !hidden.includes(wall);
  const h = design.heightM;
  const surface = resolveWallSurface(design, wall);
  const wallMap = createWallTexture(surface.finish, surface.color);
  const wallMat = mat(surface.color, {
    roughness: surface.finish === 'tiles' ? 0.35 : surface.finish === 'slats' ? 0.55 : 0.82,
  });
  if (wallMap) wallMat.map = wallMap;

  let mesh: THREE.Mesh;
  if (wall === 'north') mesh = new THREE.Mesh(new THREE.BoxGeometry(design.lengthM, h, WALL_T), wallMat);
  else if (wall === 'south') mesh = new THREE.Mesh(new THREE.BoxGeometry(design.lengthM, h, WALL_T), wallMat);
  else if (wall === 'west') mesh = new THREE.Mesh(new THREE.BoxGeometry(WALL_T, h, design.widthM), wallMat);
  else mesh = new THREE.Mesh(new THREE.BoxGeometry(WALL_T, h, design.widthM), wallMat);

  if (wall === 'north') mesh.position.set(design.lengthM / 2, h / 2, 0);
  else if (wall === 'south') mesh.position.set(design.lengthM / 2, h / 2, design.widthM);
  else if (wall === 'west') mesh.position.set(0, h / 2, design.widthM / 2);
  else mesh.position.set(design.lengthM, h / 2, design.widthM / 2);

  mesh.name = `wall-${wall}`;
  mesh.visible = visible;
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  group.add(mesh);

  const board =
    wall === 'north'
      ? box(design.lengthM, 0.1, 0.035, '#F5F5F4', design.lengthM / 2, 0.05, 0.06)
      : wall === 'south'
        ? box(design.lengthM, 0.1, 0.035, '#F5F5F4', design.lengthM / 2, 0.05, design.widthM - 0.06)
        : wall === 'west'
          ? box(0.035, 0.1, design.widthM, '#F5F5F4', 0.06, 0.05, design.widthM / 2)
          : box(0.035, 0.1, design.widthM, '#F5F5F4', design.lengthM - 0.06, 0.05, design.widthM / 2);
  board.name = `baseboard-${wall}`;
  board.visible = visible;
  group.add(board);

  const crown =
    wall === 'north'
      ? box(design.lengthM, 0.05, 0.03, '#FAFAF9', design.lengthM / 2, h - 0.03, 0.06)
      : wall === 'south'
        ? box(design.lengthM, 0.05, 0.03, '#FAFAF9', design.lengthM / 2, h - 0.03, design.widthM - 0.06)
        : wall === 'west'
          ? box(0.03, 0.05, design.widthM, '#FAFAF9', 0.06, h - 0.03, design.widthM / 2)
          : box(0.03, 0.05, design.widthM, '#FAFAF9', design.lengthM - 0.06, h - 0.03, design.widthM / 2);
  crown.name = `crown-${wall}`;
  crown.visible = visible;
  group.add(crown);
}

function openingAnchor(design: RoomDesign, opening: RoomOpening): { x: number; y: number; z: number; alongX: boolean } {
  const y = opening.sillM + opening.heightM / 2;
  if (opening.wall === 'north') return { x: opening.offsetM + opening.widthM / 2, y, z: 0.02, alongX: true };
  if (opening.wall === 'south') return { x: opening.offsetM + opening.widthM / 2, y, z: design.widthM - 0.02, alongX: true };
  if (opening.wall === 'west') return { x: 0.02, y, z: opening.offsetM + opening.widthM / 2, alongX: false };
  return { x: design.lengthM - 0.02, y, z: opening.offsetM + opening.widthM / 2, alongX: false };
}

function addOpening(group: THREE.Group, design: RoomDesign, opening: RoomOpening, hidden: readonly WallId[]): void {
  const root = new THREE.Group();
  root.name = opening.id;
  const anchor = openingAnchor(design, opening);
  root.position.set(anchor.x, 0, anchor.z);
  const frame = '#F8FAFC';
  const along = anchor.alongX;

  if (opening.kind === 'door') {
    const doorW = opening.widthM;
    const doorH = opening.heightM;
    if (along) {
      root.add(box(doorW + 0.1, doorH + 0.06, 0.08, frame, 0, doorH / 2, 0));
      root.add(box(doorW - 0.04, doorH - 0.04, 0.04, '#8B5E34', 0, doorH / 2, 0.02));
      root.add(box(doorW * 0.7, doorH * 0.38, 0.01, '#A16207', 0, doorH * 0.68, 0.045));
      root.add(box(doorW * 0.7, doorH * 0.28, 0.01, '#A16207', 0, doorH * 0.28, 0.045));
      root.add(cyl(0.018, 0.018, 0.05, '#D6D3D1', doorW * 0.32, doorH * 0.48, 0.06));
    } else {
      root.add(box(0.08, doorH + 0.06, doorW + 0.1, frame, 0, doorH / 2, 0));
      root.add(box(0.04, doorH - 0.04, doorW - 0.04, '#8B5E34', 0.02, doorH / 2, 0));
      root.add(cyl(0.018, 0.018, 0.05, '#D6D3D1', 0.06, doorH * 0.48, doorW * 0.32));
    }
  } else {
    const winW = opening.widthM;
    const winH = opening.heightM;
    const y = opening.sillM + winH / 2;
    if (along) {
      root.add(box(winW + 0.08, winH + 0.08, 0.08, frame, 0, y, 0));
      root.add(box(winW - 0.04, winH - 0.04, 0.02, '#BAE6FD', 0, y, 0.03, { transparent: true, opacity: 0.38, roughness: 0.05, metalness: 0.1, emissive: '#FDE68A', emissiveIntensity: 0.18 }));
      root.add(box(0.03, winH - 0.04, 0.03, frame, 0, y, 0.04));
      root.add(box(winW - 0.04, 0.03, 0.03, frame, 0, y, 0.04));
    } else {
      root.add(box(0.08, winH + 0.08, winW + 0.08, frame, 0, y, 0));
      root.add(box(0.02, winH - 0.04, winW - 0.04, '#BAE6FD', 0.03, y, 0, { transparent: true, opacity: 0.38, roughness: 0.05, emissive: '#FDE68A', emissiveIntensity: 0.18 }));
      root.add(box(0.03, winH - 0.04, 0.03, frame, 0.04, y, 0));
      root.add(box(0.03, 0.03, winW - 0.04, frame, 0.04, y, 0));
    }
  }

  root.visible = !hidden.includes(opening.wall);
  group.add(root);
}

export function buildThreeRoom(design: RoomDesign, cameraPreset: CameraPresetId = 'isometric'): THREE.Group {
  const group = new THREE.Group();
  group.name = 'room-root';

  const floorMap = createFloorTexture(design.floorFinish, design.floorColor, design.lengthM, design.widthM);
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(design.lengthM, 0.04, design.widthM),
    (() => {
      const floorMat = mat(design.floorColor, { roughness: floorRoughness(design.floorFinish) });
      if (floorMap) floorMat.map = floorMap;
      return floorMat;
    })()
  );
  floor.position.set(design.lengthM / 2, -0.02, design.widthM / 2);
  floor.name = 'floor';
  floor.receiveShadow = true;
  group.add(floor);

  const surround = new THREE.Mesh(
    new THREE.CircleGeometry(Math.max(design.lengthM, design.widthM) * 1.8, 48),
    mat('#CBD5E1', { roughness: 1 })
  );
  surround.rotation.x = -Math.PI / 2;
  surround.position.set(design.lengthM / 2, -0.05, design.widthM / 2);
  surround.receiveShadow = true;
  surround.name = 'surround';
  group.add(surround);

  const camera = cameraForPreset(cameraPreset, design);
  const hidden = wallsHiddenForCamera(camera.position, design, cameraPreset);
  (['north', 'south', 'west', 'east'] as WallId[]).forEach((wall) => addWall(group, design, wall, hidden));
  design.openings.forEach((opening) => addOpening(group, design, opening, hidden));
  visiblePlanItems(design).forEach((item) => addFurniture(group, item, design.heightM));

  addLighting(group, design);
  return group;
}

export function lightingBackground(mood: RoomDesign['lightingMood']): string {
  if (mood === 'evening') return '#1E293B';
  if (mood === 'day') return '#E8F1FA';
  return '#D6DEE8';
}

function addLighting(group: THREE.Group, design: RoomDesign): void {
  const mood = design.lightingMood ?? 'studio';
  if (mood === 'evening') {
    const hemi = new THREE.HemisphereLight('#FDE68A', '#1E293B', 0.22);
    hemi.name = 'hemi';
    group.add(hemi);
    const sun = new THREE.DirectionalLight('#FDBA74', 0.18);
    sun.name = 'sun';
    sun.position.set(design.lengthM * 0.4, design.heightM * 1.6, design.widthM * 0.2);
    group.add(sun);
    visiblePlanItems(design)
      .filter(
        (item) =>
          item.kind === 'floor-lamp' ||
          item.kind === 'ceiling-lamp' ||
          item.kind === 'ceiling-light-point' ||
          item.kind === 'wall-light-point'
      )
      .forEach((item) => {
        const ceiling = item.kind === 'ceiling-lamp' || item.kind === 'ceiling-light-point';
        const lamp = new THREE.PointLight('#FBBF24', ceiling ? 1.4 : 1.1, 4.5);
        lamp.position.set(
          item.x,
          ceiling ? design.heightM - 0.25 : item.kind === 'wall-light-point' ? 1.85 : 1.35,
          item.y
        );
        lamp.castShadow = true;
        lamp.name = `lamp-light-${item.id}`;
        group.add(lamp);
      });
    return;
  }

  const hemi = new THREE.HemisphereLight(mood === 'day' ? '#F8FAFC' : '#FFF7ED', '#94A3B8', mood === 'day' ? 0.95 : 0.72);
  hemi.name = 'hemi';
  group.add(hemi);
  const sun = new THREE.DirectionalLight(mood === 'day' ? '#FFFBEB' : '#FFF7ED', mood === 'day' ? 1.55 : 1.25);
  sun.name = 'sun';
  sun.position.set(design.lengthM * 0.9, design.heightM * 2.4, design.widthM * 0.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 24;
  sun.shadow.camera.left = -8;
  sun.shadow.camera.right = 8;
  sun.shadow.camera.top = 8;
  sun.shadow.camera.bottom = -8;
  sun.shadow.bias = -0.0004;
  group.add(sun);
  const fill = new THREE.PointLight(mood === 'day' ? '#E0F2FE' : '#FDE68A', mood === 'day' ? 0.35 : 0.45, 14);
  fill.position.set(design.lengthM / 2, design.heightM - 0.15, design.widthM / 2);
  group.add(fill);
  const bounce = new THREE.DirectionalLight('#E0F2FE', mood === 'studio' ? 0.28 : 0.4);
  bounce.position.set(-design.lengthM * 0.4, design.heightM, design.widthM * 0.8);
  group.add(bounce);
}

export function updateWallCutaway(
  root: THREE.Object3D,
  design: RoomDesign,
  cameraPosition: readonly [number, number, number],
  cameraPreset: CameraPresetId
): void {
  const hidden = wallsHiddenForCamera(cameraPosition, design, cameraPreset);
  (['north', 'south', 'west', 'east'] as WallId[]).forEach((wall) => {
    const visible = !hidden.includes(wall);
    ['wall', 'baseboard', 'crown'].forEach((prefix) => {
      const mesh = root.getObjectByName(`${prefix}-${wall}`);
      if (mesh) mesh.visible = visible;
    });
  });
  design.openings.forEach((opening) => {
    const mesh = root.getObjectByName(opening.id);
    if (mesh) mesh.visible = !hidden.includes(opening.wall);
  });
}

export function highlightSelectedItem(root: THREE.Object3D, selectedItemId: string | null): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    const material = mesh.material as THREE.MeshStandardMaterial;
    if (!material || !('emissive' in material)) return;
    const selected = Boolean(selectedItemId && mesh.userData.itemId === selectedItemId);
    if (selected) {
      material.emissive = new THREE.Color('#F97316');
      material.emissiveIntensity = 0.08;
    } else if (material.emissiveIntensity > 0 && material.emissive.getHexString() === 'f97316') {
      material.emissiveIntensity = 0;
    }
  });
}

export function floorPointFromNdc(
  camera: THREE.Camera,
  ndcX: number,
  ndcY: number
): { x: number; y: number } | null {
  camera.updateMatrixWorld(true);
  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
  const hit = new THREE.Vector3();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  if (!raycaster.ray.intersectPlane(plane, hit)) return null;
  return { x: hit.x, y: hit.z };
}

export function pickItemId(
  root: THREE.Object3D,
  camera: THREE.Camera,
  ndcX: number,
  ndcY: number
): string | null {
  root.updateMatrixWorld(true);
  camera.updateMatrixWorld(true);
  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
  const hits = raycaster.intersectObject(root, true);
  for (const hit of hits) {
    const id = hit.object.userData.itemId as string | undefined;
    if (id) return id;
  }
  return null;
}

export function disposeObject(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const material = mesh.material;
    if (Array.isArray(material)) material.forEach((entry) => entry.dispose());
    else if (material) {
      const std = material as THREE.MeshStandardMaterial;
      std.map?.dispose();
      material.dispose();
    }
  });
}
