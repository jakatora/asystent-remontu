import {radiatorMesh} from './radiator-mesh';
import { tileSurface } from './tile-photo';
import {addMural} from './mural-mesh';
import { detailCamera, detailHiddenWalls } from './detail-camera';
import { bathMixerMesh } from './bath-tap-mesh';
import { bathFor, trayProduct, showerOutline } from './shower-trays';
import { buildSinkTops } from './sink-tops';
import {rugSurface} from './rug-layout';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { cameraForPreset, wallsHiddenForCamera } from './camera';
import {matchingCard} from './store-furniture';
import { lightPreview } from './lamp-data';
import { openingProduct, productTone, swingPlan } from './opening-products';
import { createFloorTexture, createWallTexture, floorRoughness } from './textures';
import { resolveFinishRender } from './finish-look';
import { GROUT, layoutTiles, orientedTileSize } from './tile-layout';
import { wallFaces } from './wall-zones';
import { mainSegment, outlineBounds, type WallSegment } from './room-shape';
import { buildFurnitureModel } from './furniture-models';
import { rugFabricTexture, sharedLightPoolTexture } from './fabric-textures';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { openingStart, pointInPolygon, roomOutline, roomShapeOf, wallSegments } from './room-shape';
import { addTopPlanDrawing, applyTopPlanDrawing } from './top-plan';
import { resolveWallMaterial, type FinishProduct } from './finish-catalog';
import type { TileDirection } from '@/types/room-designer';

function floorMatClearMap(floor: THREE.Mesh, grout: string): void {
  const material = floor.material;
    if (material instanceof THREE.MeshStandardMaterial) {
    material.map = null;
    delete material.userData.tilePhoto;
    material.color.set(grout);
    material.needsUpdate = true;
  }
}

const TILE_TOP = 0.017;
const TILE_BODY = 0.01;
function addFloorTiles(group: THREE.Group, design: RoomDesign, product: FinishProduct, map: THREE.Texture): void {
  const size = orientedTileSize(product, design.floorTileDirection);
  const surface=tileSurface(design,product,'floor',design.lengthM,design.widthM);
  const grout = design.floorTileGrid?.jointMm ? Math.max(0.003, design.floorTileGrid.jointMm / 1000) : 0.003;
  const pieces: THREE.BufferGeometry[] = [];
  for (const tile of layoutTiles(design.lengthM, design.widthM, size.w, size.h, design.floorTileOffset,design.floorTileGrid)) {
    const geometry = new THREE.BoxGeometry(
      Math.max(0.0001, tile.w - grout),
      TILE_BODY,
      Math.max(0.0001, tile.h - grout)
    );
    const px = tile.x + tile.w / 2;
    const py = TILE_TOP - TILE_BODY / 2;
    const pz = tile.y + tile.h / 2;
    geometry.translate(px, py, pz);
    const positions=geometry.getAttribute('position');
    const uv=geometry.getAttribute('uv');
    for(let i=0;i<positions.count;i++){
      uv.setXY(i, positions.getX(i) / design.lengthM, 1 - positions.getZ(i) / design.widthM);
    }
    pieces.push(geometry);
  }
  if (!pieces.length) return;
  const merged = mergeGeometries(pieces, false);
  pieces.forEach((geometry) => geometry.dispose());
  if (!merged) return;
  const finishLook = resolveFinishRender(product);
  const material = finishMaterial('#FFFFFF', { map, roughness: finishLook.roughness, metalness: finishLook.metalness, envMapIntensity: finishLook.envMapIntensity }, product);
  if (surface) material.userData.tilePhoto = surface;
  const floorTiles = new THREE.Mesh(merged, material);
  floorTiles.name = 'floor-tiles';
  floorTiles.castShadow = false;
  floorTiles.receiveShadow = true;
  group.add(floorTiles);
}

function orientedVisual(product: FinishProduct, direction: TileDirection | undefined): { tileWM: number; tileHM: number } {
  const size = orientedTileSize(product, direction);
  return { tileWM: size.w, tileHM: size.h };
}
import { resolveFloorMaterial, ceilingPaint } from './finish-catalog';
import {
  isCeilingKind,
  isInstallationKind,
  canAdjustMount,
  itemBaseYM,
  itemHiddenByCutaway,
  kitchenCounterVariant,
  nearestWall,
  snapsToWall,
  visiblePlanItems,
  wallForAttachedItem,
} from './placement';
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

let tvSheenMap: THREE.DataTexture | null = null;

/** Soft diagonal reflection so a day still does not read the panel as a black hole. */
function tvScreenSheenTexture(): THREE.DataTexture {
  if (tvSheenMap) return tvSheenMap;
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / (size - 1);
      const v = y / (size - 1);
      const band = Math.max(0, 1 - Math.abs(u * 0.72 + (1 - v) * 0.55 - 0.62) / 0.28);
      const lift = Math.round(28 + band * 92);
      const i = (y * size + x) * 4;
      data[i] = lift;
      data[i + 1] = lift + 4;
      data[i + 2] = lift + 10;
      data[i + 3] = Math.round(18 + band * 110);
    }
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  texture.userData.shared = true;
  tvSheenMap = texture;
  return texture;
}

function finishMaterial(
  color: string,
  extras: THREE.MeshStandardMaterialParameters,
  product?: FinishProduct
): THREE.MeshStandardMaterial {
  const look = product ? resolveFinishRender(product) : undefined;
  if (look?.look === 'marmur' && look.surface === 'polysk') {
    const physical = new THREE.MeshPhysicalMaterial({
      color,
      roughness: extras.roughness ?? 0.12,
      metalness: extras.metalness ?? 0.04,
      envMapIntensity: extras.envMapIntensity ?? 1,
      clearcoat: 0.22,
      clearcoatRoughness: 0.2,
    });
    if (extras.map) physical.map = extras.map;
    if (extras.side) physical.side = extras.side;
    return physical;
  }
  return mat(color, extras);
}

const contactShadowMaps = new Map<string, THREE.DataTexture>();

/**
 * Neutral multiply blob. White at the rim leaves the floor alone; the centre
 * only darkens. A blue-black alpha blob picked up the sky and read as a stain.
 */
function contactShadowTexture(interior: boolean): THREE.DataTexture {
  const key = interior ? 'interior' : 'iso';
  const cached = contactShadowMaps.get(key);
  if (cached) return cached;
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  // Interior views foreshorten the floor, so the centre has to go darker to stay visible.
  // Values are stored as sRGB so the multiply factor survives the renderer's colour encode.
  const centre = interior ? 0.08 : 0.36;
  const core = interior ? 0.38 : 0.28;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = ((x + 0.5) / size) * 2 - 1;
      const v = ((y + 0.5) / size) * 2 - 1;
      const radius = Math.sqrt(u * u + v * v);
      const fade = radius <= core ? 1 : Math.max(0, 1 - (radius - core) / (1 - core));
      const alpha = fade * fade * (3 - 2 * fade);
      const shade = Math.round(255 * (1 - (1 - centre) * alpha));
      const i = (y * size + x) * 4;
      data[i] = shade;
      data[i + 1] = shade;
      data[i + 2] = shade;
      data[i + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  texture.userData.shared = true;
  contactShadowMaps.set(key, texture);
  return texture;
}

function applyContactShadowPreset(root: THREE.Object3D, preset: CameraPresetId): void {
  const map = contactShadowTexture(preset === 'interior');
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    const material = mesh.material as THREE.MeshBasicMaterial | undefined;
    if (material && material.blending === THREE.MultiplyBlending && material.map?.userData?.shared) material.map = map;
  });
}

function contactShadowMesh(widthM: number, depthM: number, interior: boolean): THREE.Mesh {
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: contactShadowTexture(interior),
      transparent: true,
      depthWrite: false,
      blending: THREE.MultiplyBlending,
      toneMapped: false,
      premultipliedAlpha: false,
    })
  );
  shadow.scale.set(widthM, depthM, 1);
  shadow.rotation.x = -Math.PI / 2;
  // Floor tiles sit at 17 mm. A blob at 12 mm disappears under the grout plane.
  shadow.position.y = 0.022;
  shadow.renderOrder = 1;
  return shadow;
}

function contactShadowForItem(
  kind: FurnitureKind,
  widthM: number,
  depthM: number,
  interior: boolean
): THREE.Object3D {
  if (kind === 'chair' || kind === 'office-chair') {
    const group = new THREE.Group();
    // Four small dots under the legs. One footprint blob under a chair reads as a puddle.
    for (const [sx, sz] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ] as const) {
      // Legs are about 2 cm. An 11 cm disc still reads as a puddle under the seat.
      const dot = contactShadowMesh(0.065, 0.065, interior);
      dot.position.set(sx * widthM * 0.34, 0.022, sz * depthM * 0.3);
      dot.name = 'contact-leg';
      group.add(dot);
    }
    return group;
  }
  // Match the footprint. A halo past the feet made kitchen chairs look like blue plates.
  const fit = kind === 'dining-table' || kind === 'desk' || kind === 'coffee-table' ? 0.92 : 1;
  return contactShadowMesh(widthM * fit, depthM * fit, interior);
}

function rugFabric(): THREE.DataTexture {
  return rugFabricTexture();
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

function torus(
  radius: number,
  tube: number,
  color: string,
  x: number,
  y: number,
  z: number,
  extras?: THREE.MeshStandardMaterialParameters
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 12, 28), mat(color, extras));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function addLampShade(
  root: THREE.Group,
  spec: {
    radiusTop: number;
    radiusBottom: number;
    height: number;
    y: number;
    color: string;
    lightOff: boolean;
    evening: boolean;
    dayColor: string;
    dayIntensity: number;
    eveningIntensity: number;
    rim?: boolean;
    glow?: boolean;
  }
): void {
  const lit = !spec.lightOff && spec.evening;
  // A see-through shade shows the bottom cap as a second, offset outline.
  const sheer = lit && spec.glow !== false;
  const shade = cyl(spec.radiusTop, spec.radiusBottom, spec.height, spec.lightOff ? '#78716C' : spec.color, 0, spec.y, 0, {
    emissive: spec.lightOff ? '#000000' : spec.evening ? '#FFD7A1' : spec.dayColor,
    emissiveIntensity: spec.lightOff ? 0 : spec.evening ? spec.eveningIntensity : spec.dayIntensity,
    transparent: sheer,
    opacity: sheer ? 0.78 : 1,
    // Front faces only: the far side of a transparent shade otherwise reads as a second shade.
    side: THREE.FrontSide,
    depthWrite: !sheer,
    roughness: 0.62,
  });
  shade.name = 'lamp-shade';
  root.add(shade);
  if (!lit) return;
  if (spec.glow === false) return;
  const glow = cyl(
    spec.radiusTop * 0.62,
    spec.radiusBottom * 0.62,
    spec.height * 0.7,
    '#FFE8C4',
    0,
    spec.y,
    0,
    { emissive: '#FFD7A1', emissiveIntensity: 3.4, roughness: 0.28 }
  );
  glow.name = 'lamp-shade-glow';
  glow.castShadow = false;
  root.add(glow);
  if (spec.rim === false) return;
  const rimRadius = Math.max(spec.radiusTop, spec.radiusBottom) * 0.98;
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(rimRadius, 0.011, 8, 28),
    mat('#FFF6E4', { emissive: '#FFE2B0', emissiveIntensity: 3.8, roughness: 0.22 })
  );
  rim.rotation.x = Math.PI / 2;
  // Sit the rim on the shade lip. An inset ring reads as a second, offset shade.
  rim.position.y = spec.y - spec.height / 2;
  rim.name = 'lamp-shade-rim';
  rim.castShadow = false;
  root.add(rim);
}

function plantLeafGeometry(length: number): THREE.BufferGeometry {
  const geometry = new THREE.PlaneGeometry(length * 0.38, length, 1, 6);
  const position = geometry.getAttribute('position');
  const colors = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i);
    const t = (y + length / 2) / length;
    const bend = Math.sin(t * Math.PI) * length * 0.16;
    // Droop the outer half so the tip hangs below the petiole.
    const droop = t > 0.45 ? (t - 0.45) * (t - 0.45) * length * 0.55 : 0;
    position.setZ(i, bend);
    position.setY(i, y - droop);
    position.setX(i, position.getX(i) * (0.35 + 0.65 * Math.sin(t * Math.PI)));
    const edge = Math.min(1, Math.abs(position.getX(i)) / (length * 0.16));
    colors[i * 3] = 0.72 + edge * 0.28;
    colors[i * 3 + 1] = 0.78 + edge * 0.18;
    colors[i * 3 + 2] = 0.55 + edge * 0.2;
  }
  // Leaf base sits at the local origin so a petiole can meet it.
  geometry.translate(0, length / 2, 0);
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function plantSegment(from: THREE.Vector3, to: THREE.Vector3, radius: number): THREE.BufferGeometry {
  const direction = to.clone().sub(from);
  const length = Math.max(0.012, direction.length());
  const geometry = new THREE.CylinderGeometry(radius * 0.82, radius, length, 5);
  const mid = from.clone().add(to).multiplyScalar(0.5);
  const align = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  geometry.applyQuaternion(align);
  geometry.translate(mid.x, mid.y, mid.z);
  return geometry;
}

function addPlant(root: THREE.Group, height: number, color: string): void {
  root.add(cyl(0.13, 0.1, 0.22, '#B45309', 0, 0.11, 0));
  const soil = cyl(0.112, 0.112, 0.016, '#3F2A1D', 0, 0.214, 0, { roughness: 0.95 });
  soil.name = 'plant-soil';
  root.add(soil);

  const stemParts: THREE.BufferGeometry[] = [];
  const leafMesh = new THREE.InstancedMesh(
    plantLeafGeometry(0.26),
    // Lit standard material. A small green emissive keeps the blades readable when evening fill is low.
    mat(color, {
      roughness: 0.62,
      vertexColors: true,
      side: THREE.DoubleSide,
      emissive: '#166534',
      emissiveIntensity: 0.28,
    }),
    20
  );
  leafMesh.name = 'plant-leaf';
  leafMesh.castShadow = true;
  leafMesh.userData.leafCount = 20;
  const dummy = new THREE.Object3D();
  let leafIndex = 0;
  const stems = 5;
  for (let stem = 0; stem < stems; stem++) {
    const yaw = (stem / stems) * Math.PI * 2 + 0.35;
    const reach = 0.11 + (stem % 2) * 0.03;
    const base = new THREE.Vector3(Math.cos(yaw) * 0.025, 0.22, Math.sin(yaw) * 0.025);
    const top = new THREE.Vector3(Math.cos(yaw) * reach, height * (0.58 + stem * 0.045), Math.sin(yaw) * reach);
    stemParts.push(plantSegment(base, top, 0.007));
    for (let slot = 0; slot < 4; slot++) {
      const along = 0.58 + slot * 0.13;
      const node = base.clone().lerp(top, along);
      const leafYaw = yaw + (slot - 1.5) * 0.62;
      const petioleLen = 0.042 + (slot % 2) * 0.014;
      const tip = node.clone().add(new THREE.Vector3(Math.cos(leafYaw) * petioleLen, 0.008, Math.sin(leafYaw) * petioleLen));
      stemParts.push(plantSegment(node, tip, 0.0032));
      dummy.position.copy(tip);
      // Pitch the leaf outward so the crown opens instead of stacking into a column.
      dummy.rotation.set(0.95 + slot * 0.06, leafYaw, 0.16 * (slot % 2 === 0 ? 1 : -1));
      dummy.scale.setScalar(0.92 + slot * 0.05);
      dummy.updateMatrix();
      leafMesh.setMatrixAt(leafIndex, dummy.matrix);
      leafIndex += 1;
    }
  }
  leafMesh.instanceMatrix.needsUpdate = true;
  root.add(leafMesh);
  const stemsMerged = mergeGeometries(stemParts, false);
  stemParts.forEach((part) => part.dispose());
  if (stemsMerged) {
    const stemMesh = new THREE.Mesh(stemsMerged, mat('#3F6212', { roughness: 0.7 }));
    stemMesh.name = 'plant-stem';
    stemMesh.castShadow = true;
    root.add(stemMesh);
  }
}

function hideCoveredLightPoints(group: THREE.Group, design: RoomDesign): void {
  const lamps = design.items.filter((item) => item.kind === 'ceiling-lamp');
  design.items
    .filter((item) => item.kind === 'ceiling-light-point')
    .forEach((point) => {
      const covered = lamps.some((lamp) => Math.hypot(lamp.x - point.x, lamp.y - point.y) < 0.28);
      const root = group.getObjectByName(`item-${point.id}`);
      if (root && covered) root.visible = false;
    });
}

function fitHoodOverHobAndClearCabinets(group: THREE.Group, design: RoomDesign): void {
  const hoods = design.items.filter((item) => item.kind === 'range-hood');
  const cabinets = design.items.filter((item) => item.kind === 'wall-cabinet');
  const cooks = design.items.filter((item) => item.kind === 'kitchen-counter' || item.kind === 'stove');
  for (const hood of hoods) {
    const hoodRoot = group.getObjectByName(`item-${hood.id}`);
    if (!hoodRoot) continue;
    let hob: THREE.Object3D | undefined;
    for (const cook of cooks) {
      hob = group.getObjectByName(`item-${cook.id}`)?.getObjectByName('counter-hob') ?? hob;
    }
    if (hob) {
      const hobWorld = new THREE.Vector3();
      hob.getWorldPosition(hobWorld);
      const local = hoodRoot.worldToLocal(hobWorld.clone());
      if (Math.hypot(local.x, local.z) < 0.45) {
        hoodRoot.children.forEach((child) => {
          child.position.x += local.x;
          child.position.z += local.z;
        });
      }
    }
    hoodRoot.updateMatrixWorld(true);
    const hoodBox = new THREE.Box3().setFromObject(hoodRoot);
    for (const cabinet of cabinets) {
      const cabinetRoot = group.getObjectByName(`item-${cabinet.id}`);
      if (!cabinetRoot) continue;
      cabinetRoot.updateMatrixWorld(true);
      const cabinetBox = new THREE.Box3().setFromObject(cabinetRoot);
      if (!hoodBox.intersectsBox(cabinetBox)) continue;
      const hoodCenter = hoodBox.getCenter(new THREE.Vector3());
      const localHood = cabinetRoot.worldToLocal(hoodCenter.clone());
      const overlapX = Math.min(cabinetBox.max.x, hoodBox.max.x) - Math.max(cabinetBox.min.x, hoodBox.min.x);
      const overlapZ = Math.min(cabinetBox.max.z, hoodBox.max.z) - Math.max(cabinetBox.min.z, hoodBox.min.z);
      const useX = overlapX >= overlapZ;
      const overlap = Math.max(0, useX ? overlapX : overlapZ);
      if (overlap < 0.004) continue;
      const sign = (useX ? localHood.x : localHood.z) >= 0 ? 1 : -1;
      const span = Math.max(0.2, useX ? cabinet.widthM : cabinet.depthM);
      const keep = Math.max(0.42, 1 - (overlap + 0.03) / span);
      cabinetRoot.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        if (useX) {
          mesh.scale.x *= keep;
          mesh.position.x -= sign * (overlap + 0.03) * 0.5;
        } else {
          mesh.scale.z *= keep;
          mesh.position.z -= sign * (overlap + 0.03) * 0.5;
        }
      });
      cabinetRoot.userData.clippedForHood = true;
    }
  }
}

function addLegs(root: THREE.Group, w: number, d: number, legH: number, color: string): void {
  const insetX = w / 2 - 0.08;
  const insetZ = d / 2 - 0.08;
  [[-insetX, -insetZ], [insetX, -insetZ], [-insetX, insetZ], [insetX, insetZ]].forEach(([x, z]) => {
    root.add(cyl(0.025, 0.03, legH, color, x, legH / 2, z));
  });
}

function addFurniture(
  group: THREE.Group,
  item: PlacedItem,
  roomHeight: number,
  design: RoomDesign,
  floorTop: number,
  cameraPreset: CameraPresetId
): void {
  const root = new THREE.Group();
  root.name = `item-${item.id}`;
  root.userData.itemId = item.id;
  const yBase = item.kind === 'rug' ? floorTop : itemBaseYM(item, roomHeight);
  root.position.set(item.x, yBase, item.y);
  root.rotation.y = (item.rotationDeg * Math.PI) / 180;

  const w = item.widthM;
  const d = item.depthM;
  const h = item.heightM;
  const c = item.color;
  const kind: FurnitureKind = item.kind;

  // Wall meshes are centred on the outline. Move the back of a mounted
  // object to the visible surface so a thin pane is never hidden in the wall.
  if(canAdjustMount(item))root.translateZ(WALL_T/2+0.001);
  const detailed = buildFurnitureModel(item, kind === 'kitchen-counter' ? kitchenCounterVariant(item, design.items) : null);
  if (detailed) {
    root.add(detailed);
  } else switch (kind) {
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
      const evening = design.lightingMood === 'evening';
      // Day stills crushed the carcass to a black silhouette. Keep the body under
      // the stage-12 dark cap, and lift the satin with a warm fill plus a lighter lip.
      const satin = {
        roughness: 0.42,
        metalness: 0.12,
        emissive: evening ? '#3F3A36' : '#3A414C',
        emissiveIntensity: evening ? 0.2 : 0.28,
      };
      root.add(box(w, h * 0.7, d, '#3A3F3F', 0, h * 0.35, 0, satin));
      root.add(box(w * 0.98, 0.018, d * 0.98, '#5B6570', 0, h * 0.7, 0, { roughness: 0.34, metalness: 0.16, emissive: evening ? '#3F3A36' : '#4B5563', emissiveIntensity: evening ? 0.14 : 0.16 }));
      root.add(box(w * 0.42, h * 0.42, 0.012, '#454C56', -w * 0.24, h * 0.36, d / 2 + 0.004, satin));
      root.add(box(w * 0.42, h * 0.42, 0.012, '#454C56', w * 0.24, h * 0.36, d / 2 + 0.004, satin));
      root.add(box(0.012, h * 0.5, 0.01, '#2A3038', 0, h * 0.36, d / 2 + 0.006, { roughness: 0.5, metalness: 0.08 }));
      root.add(box(0.062, 0.014, 0.014, '#D6D3CD', -w * 0.08, h * 0.36, d / 2 + 0.016, { roughness: 0.28, metalness: 0.42 }));
      root.add(box(0.062, 0.014, 0.014, '#D6D3CD', w * 0.4, h * 0.36, d / 2 + 0.016, { roughness: 0.28, metalness: 0.42 }));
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
      root.add(box(w, h, d, c, 0, h / 2, 0, { metalness: 0.42, roughness: 0.28 }));
      root.add(box(w * 0.96, h * 0.62, 0.018, lighten(c), 0, h * 0.66, d / 2 + 0.01, { metalness: 0.38, roughness: 0.26 }));
      root.add(box(w * 0.96, h * 0.3, 0.018, lighten(c), 0, h * 0.18, d / 2 + 0.01, { metalness: 0.38, roughness: 0.26 }));
      root.add(box(0.028, h * 0.28, 0.04, '#334155', w * 0.36, h * 0.66, d / 2 + 0.036, { metalness: 0.62, roughness: 0.2 }));
      root.add(box(0.028, h * 0.2, 0.04, '#334155', w * 0.36, h * 0.18, d / 2 + 0.036, { metalness: 0.62, roughness: 0.2 }));
      break;
    }
    case 'washer': {
      root.add(box(w, h * 0.94, d, '#F8FAFC', 0, h * 0.49, 0, { roughness: 0.28, metalness: 0.08 }));
      root.add(box(w * 0.98, 0.035, d * 0.98, '#E2E8F0', 0, h - 0.012, 0, { roughness: 0.22 }));
      root.add(box(w * 0.86, 0.014, d * 0.2, '#1E293B', 0, h + 0.006, d * 0.3, { roughness: 0.28, metalness: 0.2 }));
      root.add(cyl(0.022, 0.022, 0.012, '#94A3B8', w * 0.28, h + 0.014, d * 0.3, { metalness: 0.45, roughness: 0.25 }));
      root.add(box(w * 0.88, 0.04, d * 0.92, '#E2E8F0', 0, 0.03, 0, { roughness: 0.35 }));
      root.add(box(0.012, h * 0.62, d * 0.7, '#E2E8F0', w / 2 + 0.004, h * 0.46, 0, { roughness: 0.3 }));
      root.add(box(0.012, h * 0.62, d * 0.7, '#E2E8F0', -w / 2 - 0.004, h * 0.46, 0, { roughness: 0.3 }));
      [[-w * 0.38, -d * 0.38], [w * 0.38, -d * 0.38], [-w * 0.38, d * 0.38], [w * 0.38, d * 0.38]].forEach(([x, z]) => {
        root.add(cyl(0.018, 0.02, 0.03, '#94A3B8', x, 0.015, z));
      });
      const drum = cyl(0.145, 0.145, 0.028, '#0F172A', 0, h * 0.44, d / 2 + 0.012, { roughness: 0.18, metalness: 0.35 });
      drum.rotation.x = Math.PI / 2;
      drum.name = 'washer-drum';
      root.add(drum);
      const ring = torus(0.168, 0.016, '#CBD5E1', 0, h * 0.44, d / 2 + 0.02, { metalness: 0.72, roughness: 0.18 });
      ring.name = 'washer-ring';
      root.add(ring);
      const glass = cyl(0.118, 0.118, 0.012, '#1E293B', 0, h * 0.44, d / 2 + 0.028, {
        roughness: 0.08,
        metalness: 0.45,
        transparent: true,
        opacity: 0.82,
      });
      glass.rotation.x = Math.PI / 2;
      root.add(glass);
      const drawer = box(w * 0.34, 0.055, 0.02, '#E2E8F0', -w * 0.26, h * 0.88, d / 2 + 0.012);
      drawer.name = 'washer-drawer';
      root.add(drawer);
      root.add(box(w * 0.5, 0.07, 0.018, '#F1F5F9', w * 0.16, h * 0.88, d / 2 + 0.01));
      const dial = cyl(0.028, 0.028, 0.016, '#334155', w * 0.28, h * 0.88, d / 2 + 0.024, { metalness: 0.4, roughness: 0.28 });
      dial.rotation.x = Math.PI / 2;
      dial.name = 'washer-dial';
      root.add(dial);
      root.add(cyl(0.01, 0.01, 0.012, '#64748B', w * 0.08, h * 0.88, d / 2 + 0.022));
      root.add(cyl(0.01, 0.01, 0.012, '#64748B', w * 0.16, h * 0.88, d / 2 + 0.022));
      break;
    }
    case 'kitchen-counter': {
      const variant = kitchenCounterVariant(item, design.items) ?? 'cook';
      root.add(box(w, h * 0.82, d, c, 0, h * 0.41, 0));
      root.add(box(w + 0.04, 0.05, d + 0.04, '#E7E5E4', 0, h * 0.86, 0));
      const drawerCount = variant === 'prep' ? 3 : 2;
      for (let i = 0; i < drawerCount; i++) {
        const x = -w / 2 + (w / drawerCount) * (i + 0.5);
        root.add(box((w / drawerCount) * 0.86, h * 0.28, 0.018, lighten(c), x, h * 0.28, d / 2 + 0.006));
        root.add(box((w / drawerCount) * 0.86, h * 0.28, 0.018, lighten(c), x, h * 0.6, d / 2 + 0.006));
        root.add(box(0.08, 0.012, 0.012, '#A8A29E', x, h * 0.28, d / 2 + 0.02));
        root.add(box(0.08, 0.012, 0.012, '#A8A29E', x, h * 0.6, d / 2 + 0.02));
      }
      if (variant === 'cook') {
        const sink = box(w * 0.26, 0.035, d * 0.4, '#94A3B8', -w * 0.28, h * 0.9, 0.02, { metalness: 0.45, roughness: 0.22 });
        sink.name = 'counter-sink';
        root.add(sink);
        root.add(cyl(0.012, 0.012, 0.16, '#CBD5E1', -w * 0.28, h * 1.02, -d * 0.16, { metalness: 0.5, roughness: 0.2 }));
        const hob = box(w * 0.3, 0.018, d * 0.46, '#0F172A', 0, h * 0.9, 0.01, { roughness: 0.18, metalness: 0.25 });
        hob.name = 'counter-hob';
        root.add(hob);
        [[-0.07, -0.08], [0.07, -0.08], [-0.07, 0.08], [0.07, 0.08]].forEach(([x, z]) => {
          root.add(cyl(0.055, 0.055, 0.008, '#1E293B', x, h * 0.915, z, { roughness: 0.2 }));
        });
      } else {
        const prep = box(w * 0.92, 0.012, d * 0.82, '#F5F5F4', 0, h * 0.895, 0, { roughness: 0.35 });
        prep.name = 'counter-prep';
        root.add(prep);
      }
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
      const spec=bathFor(item);
      const tray=trayProduct(item.showerBase?.key);
      const chrome={metalness:0.66,roughness:0.24};
      const glass={transparent:true,opacity:.23,roughness:.08,metalness:.06,depthWrite:false};
      const finish=spec?.frame??item.model?.name??'';
      const frame=/czarn|black/i.test(finish)?'#253341':/złot|gold/i.test(finish)?'#D2A054':'#BAC8D5';
      const profile=showerOutline(item);
      const base=spec?.walkIn?0:item.showerBase?item.showerBase.liftCm/100:spec?.trayHeightCm?spec.trayHeightCm/100:spec?.trayIncluded===false?0:Math.min(.04,h*.1);
      const start=Math.min(base,h*.7);
      const surface=new THREE.Shape(profile.map(([x,z])=>new THREE.Vector2(x,-z)));
      const ceramic=new THREE.ExtrudeGeometry(surface,{depth:Math.max(.006,start),bevelEnabled:false});
      const colour=/czarn|grafit|antracyt/i.test(tray?.colour??tray?.name??'')?'#455365':'#F1F6F9';
      const foot=new THREE.Mesh(ceramic,mat(spec?.walkIn?'#94ACBC':colour,{roughness:.29,transparent:start===0,opacity:start===0?.18:1}));
      foot.rotation.x=-Math.PI/2;
      foot.name=tray?'shower-tray-'+tray.sku:'shower-floor';
      root.add(foot);
      const rim = box(w * 0.96, 0.028, 0.03, '#E2E8F0', 0, Math.max(start, 0.02), d / 2 - 0.02, { roughness: 0.28 });
      rim.name = 'shower-tray-rim';
      root.add(rim);
      root.add(cyl(Math.min(.05,w*.09),Math.min(.05,w*.09),.008,'#667888',-w*.22,start+.008,-d*.22,chrome));
      const ph=Math.max(.02,h-start-.025);
      const points=spec?.walkIn?[profile[profile.length-2],profile[profile.length-1]]:profile.slice(1).concat([profile[0]]);
      for(let j=0;j<points.length;j++){
        const [x,z]=points[j];
        if(j===0||j===1||j>=points.length-2){
          root.add(box(.013,ph,.013,frame,x,start+ph/2,z,chrome));
        }
        if(!j)continue;
        const [px,pz]=points[j-1];
        const width=Math.hypot(x-px,z-pz);
        const angle=-Math.atan2(z-pz,x-px);
        const sheet=box(width,ph,.007,'#CBE8F9',(px+x)/2,start+ph/2,(pz+z)/2,glass);
        sheet.name=spec?.walkIn?'walk-in-panel':j===1?'shower-glass-east':j===points.length-1?'shower-glass-west':'shower-glass-south';
        sheet.rotation.y=angle;
        sheet.castShadow=false;root.add(sheet);
        for(const y of [start+.006,start+ph]){
          const rail=box(width,.012,.012,frame,(px+x)/2,y,(pz+z)/2,chrome);
          rail.rotation.y=angle;root.add(rail);
        }
      }
      if(!spec?.walkIn)root.add(box(.018,.12,.018,frame,-w*.16,start+ph*.53,d/2,chrome));
      root.add(cyl(.012,.012,ph*.55,'#94A3B8',-w*.28,start+ph*.62,-d*.32,chrome));
      root.add(cyl(.035,.04,.03,'#CBD5E1',-w*.18,start+ph*.90,-d*.32,chrome));
      root.add(box(w*.12,.012,.012,'#94A3B8',-w*.23,start+ph*.90,-d*.32,chrome));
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
      const beam=lightPreview(item, design);
      const evening = design.lightingMood === 'evening';
      root.add(cyl(0.13, 0.15, 0.03, '#44403C', 0, 0.015, 0));
      root.add(cyl(0.018, 0.018, h * 0.72, '#78716C', 0, h * 0.38, 0));
      addLampShade(root, {
        radiusTop: 0.18,
        radiusBottom: 0.22,
        height: 0.24,
        y: h * 0.86,
        color: item.lightOff ? '#78716C' : c,
        lightOff: Boolean(item.lightOff),
        evening,
        dayColor: beam.color,
        dayIntensity: 0.25,
        eveningIntensity: 1.35,
      });
      break;
    }
    case 'ceiling-lamp': {
      const beam=lightPreview(item, design);
      const evening = design.lightingMood === 'evening';
      const drop = Math.min(0.72, Math.max(0.42, roomHeight * 0.22));
      const rose = cyl(0.07, 0.085, 0.022, '#FAFAF9', 0, -0.014, 0, { roughness: 0.38, metalness: 0.12, emissive: evening ? '#FDE68A' : '#000000', emissiveIntensity: evening ? 0.25 : 0 });
      rose.name = 'ceiling-rose';
      root.add(rose);
      const cord = cyl(0.008, 0.008, drop, '#44403C', 0, -drop / 2, 0);
      cord.name = 'lamp-cord';
      root.add(cord);
      if(beam.light?.form==='flush'||beam.light?.form==='ceiling'){
        const ring=cyl(.22,.22,.08,c,0,-drop-0.04,0);
        ring.name='ceiling-housing';
        root.add(ring);
        addLampShade(root, {
          radiusTop: 0.2,
          radiusBottom: 0.18,
          height: 0.08,
          y: -drop - 0.1,
          color: '#F1F5F9',
          lightOff: Boolean(item.lightOff),
          evening,
          dayColor: beam.color,
          dayIntensity: 0.2,
          eveningIntensity: 1.45,
          rim: false,
          glow: false,
        });
      }else{
        addLampShade(root, {
          radiusTop: 0.11,
          radiusBottom: 0.22,
          height: 0.26,
          y: -drop - 0.13,
          color: c,
          lightOff: Boolean(item.lightOff),
          evening,
          dayColor: beam.color,
          dayIntensity: 0.2,
          eveningIntensity: 1.45,
          rim: false,
          glow: false,
        });
      }
      break;
    }
    case 'plant': {
      addPlant(root, h, c);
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
    case 'rug': {
      // Preserve very thin rugs even if the tile pattern uses raised meshes.
      const curved=item.model?.rug?.shape==='round'||item.model?.rug?.shape==='oval';
      const geometry=curved?new THREE.CylinderGeometry(.5,.5,h,64).scale(w,1,d):new THREE.BoxGeometry(w,h,d);
      const {body,accent,bands}=rugSurface(item);
      const fabric = rugFabric();
      const rug = new THREE.Mesh(
        geometry,
        mat(body, {
          map: fabric,
          roughness: 0.98,
          metalness: 0,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      rug.position.y = h / 2;
      rug.receiveShadow = true;
      rug.renderOrder = 2;
      rug.name = 'rug-fabric';
      root.add(rug);
      const edge = darken(body);
      const borderMat = mat(edge, { map: fabric, roughness: 0.98, metalness: 0 });
      const borderH = Math.min(h, Math.max(0.004, h * 0.85));
      const strips: Array<[number, number, number, number]> = [
        [w, borderH, 0.035, 0],
        [w, borderH, -0.035, 0],
        [0.035, borderH, d, 1],
        [-0.035, borderH, d, 1],
      ];
      for (const [sx, sy, sz, along] of strips) {
        const strip = new THREE.Mesh(
          new THREE.BoxGeometry(along ? 0.04 : w, sy, along ? d : 0.04),
          borderMat
        );
        strip.position.set(along ? (sx > 0 ? w / 2 - 0.02 : -w / 2 + 0.02) : 0, borderH / 2, along ? 0 : (sz > 0 ? d / 2 - 0.02 : -d / 2 + 0.02));
        strip.name = 'rug-border';
        strip.receiveShadow = true;
        root.add(strip);
      }
      for(const b of bands){
        const stripe=new THREE.Mesh(
          new THREE.PlaneGeometry(b.width*.98,b.depth),
          mat(accent,{ map: fabric, roughness:.95, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-1 })
        );
        stripe.rotation.x=-Math.PI/2;
        stripe.position.set(0,h+.0002,b.offset);
        stripe.receiveShadow=true;
        stripe.name = 'rug-band';
        root.add(stripe);
      }
      break;
    }
    case 'wall-tv': {
      const evening = design.lightingMood === 'evening';
      const bezel = {
        roughness: 0.34,
        metalness: 0.22,
        emissive: evening ? '#1F2937' : '#1A222C',
        emissiveIntensity: evening ? 0.1 : 0.12,
      };
      root.add(box(w, h, d, '#1C2128', 0, h / 2, 0, bezel));
      root.add(box(w * 0.98, 0.014, d * 0.7, '#3F4A57', 0, h - 0.012, 0, { roughness: 0.28, metalness: 0.28 }));
      root.add(box(0.014, h * 0.96, d * 0.7, '#3F4A57', -w / 2 + 0.01, h / 2, 0, { roughness: 0.28, metalness: 0.28 }));
      root.add(box(0.014, h * 0.96, d * 0.7, '#3F4A57', w / 2 - 0.01, h / 2, 0, { roughness: 0.28, metalness: 0.28 }));
      const screen = box(w * 0.88, h * 0.8, 0.012, '#07090C', 0, h / 2, d / 2 + 0.004, {
        emissive: '#101826',
        emissiveIntensity: evening ? 0.12 : 0.06,
        roughness: 0.08,
        metalness: 0.42,
        envMapIntensity: 1.35,
      });
      screen.name = 'tv-screen';
      root.add(screen);
      const sheen = new THREE.Mesh(
        new THREE.PlaneGeometry(w * 0.86, h * 0.78),
        new THREE.MeshBasicMaterial({
          map: tvScreenSheenTexture(),
          transparent: true,
          opacity: evening ? 0.22 : 0.34,
          depthWrite: false,
        })
      );
      sheen.position.set(0, h / 2, d / 2 + 0.012);
      sheen.name = 'tv-screen-sheen';
      sheen.castShadow = false;
      sheen.receiveShadow = false;
      root.add(sheen);
      root.add(box(0.18, 0.03, 0.04, '#2A313A', 0, 0.04, -d * 0.1, bezel));
      break;
    }
    case 'mirror': {
      const curve=item.model&&matchingCard(item.model.url)?.mirrorShape;
      const frame=box(w,h,Math.max(d,0.028),'#94A3B8',0,h/2,0,{metalness:.42,roughness:.28});
      const glass=box(w*.9,h*.9,Math.max(d*.18,0.008),'#D7E7F2',0,h/2,Math.max(d,0.028)*.52,{
        metalness:.72,roughness:.06,emissive:'#E0F2FE',emissiveIntensity:.12,
      });
      if(curve){
        for(const [mesh,scale,depth] of [[frame,1,d],[glass,.96,d*.1]] as const){
          mesh.geometry.dispose();
          mesh.geometry=new THREE.CylinderGeometry(.5,.5,1,48);
          mesh.rotation.x=Math.PI/2;
          mesh.scale.set(w*scale,depth,h*scale);
        }
      }
      glass.name='mirror-glass';
      root.add(frame,glass);
      break;
    }
    case 'wall-radiator':
    case 'towel-radiator':
      root.add(radiatorMesh(item));
      break;
    case 'wall-cabinet': {
      root.add(box(w, h, d, c, 0, h / 2, 0));
      root.add(box(0.015, h * 0.82, 0.02, '#E7E5E4', 0, h / 2, d / 2 + 0.006));
      root.add(cyl(0.012, 0.012, 0.03, '#A8A29E', w * 0.22, h * 0.5, d / 2 + 0.02));
      break;
    }
    case 'range-hood': {
      const steel = { metalness: 0.62, roughness: 0.22 };
      const canopy = box(w, 0.045, d * 0.9, '#E2E8F0', 0, 0.07, 0.03, steel);
      canopy.name = 'hood-canopy';
      root.add(canopy);
      root.add(box(w * 0.86, 0.07, d * 0.62, '#CBD5E1', 0, 0.12, -d * 0.04, steel));
      root.add(box(w * 0.96, 0.02, 0.035, '#94A3B8', 0, 0.04, d * 0.42, steel));
      const chimneyH = Math.max(0.45, roomHeight - yBase - 0.14);
      const chimney = box(Math.min(0.28, w * 0.46), chimneyH, 0.2, '#F8FAFC', 0, 0.14 + chimneyH / 2, -d * 0.06, steel);
      chimney.name = 'hood-chimney';
      root.add(chimney);
      break;
    }
    case 'outlet': {
      const plate = new THREE.Mesh(
        new RoundedBoxGeometry(0.086, 0.086, 0.018, 3, 0.008),
        mat('#FFFFFF', { roughness: 0.36 })
      );
      plate.position.set(0, h / 2, -d / 2 + 0.012);
      plate.castShadow = true;
      plate.receiveShadow = true;
      plate.name = 'outlet-plate';
      root.add(plate);
      root.add(box(0.064, 0.064, 0.005, '#F8FAFC', 0, h / 2, -d / 2 + 0.022));
      for(const x of [-0.014,0.014]) {
        const pin=cyl(0.006,0.006,0.003, '#111827',x,h/2,-d/2+0.026);
        pin.rotation.x=Math.PI/2;
        root.add(pin);
      }
      break;
    }
    case 'light-switch': {
      const plate = new THREE.Mesh(
        new RoundedBoxGeometry(0.086, 0.086, 0.018, 3, 0.008),
        mat('#FFFFFF', { roughness: 0.36 })
      );
      plate.position.set(0, h / 2, -d / 2 + 0.012);
      plate.castShadow = true;
      plate.receiveShadow = true;
      plate.name = 'switch-plate';
      root.add(plate);
      root.add(box(0.042, 0.046, 0.008, '#F1F5F9', 0, h / 2, -d / 2 + 0.024));
      break;
    }
    case 'ceiling-light-point': {
      // A bare installation point is the ceiling rose only. A pendant belongs to a lamp item.
      const rose = cyl(0.045, 0.055, 0.018, '#F8FAFC', 0, -0.012, 0, { roughness: 0.4, metalness: 0.08 });
      rose.name = 'light-point-rose';
      root.add(rose);
      const cap = cyl(0.018, 0.018, 0.01, design.lightingMood === 'evening' ? '#FDE68A' : '#E7E5E4', 0, -0.024, 0, {
        emissive: design.lightingMood === 'evening' ? '#FDE68A' : '#000000',
        emissiveIntensity: design.lightingMood === 'evening' ? 0.35 : 0,
      });
      cap.name = 'light-point-cap';
      root.add(cap);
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

  if (kind==='wall-cabinet' && /^szafka lustrzana /i.test(item.model?.name??'')){
    const front=new THREE.Box3().setFromObject(root.children[0]);
    const glass=box(w*.96,h*.96,.004,'#CDE2F1',0,h/2,front.max.z+.003,{metalness:.6,roughness:.09});
    glass.name='mirror-glass';
    root.add(glass);
  }
  if (item.model && root.children.length) {
    // Normalize the illustrative mesh, including handles and legs, before adding the contact shadow.
    const shell = new THREE.Group();
    shell.name = 'purchased-model';
    shell.add(...root.children.slice());
    const bounds = new THREE.Box3().setFromObject(shell);
    const size = bounds.getSize(new THREE.Vector3());
    if (Math.min(size.x, size.y, size.z) > 0) {
      shell.scale.set(w / size.x, h / size.y, d / size.z);
      const center = bounds.getCenter(new THREE.Vector3());
      shell.position.set(-center.x*shell.scale.x, -(isCeilingKind(kind)?bounds.max.y:bounds.min.y)*shell.scale.y, -center.z*shell.scale.z);
    }
    root.add(shell);
  }
  const mixer = bathMixerMesh(item);
  if (mixer) root.add(mixer);
  if (!isCeilingKind(kind) && kind !== 'rug' && !canAdjustMount(item) && !isInstallationKind(kind)) {
    const shadow = contactShadowForItem(kind, w, d, cameraPreset === 'interior');
    shadow.name = `contact-${item.id}`;
    root.add(shadow);
  }

  root.traverse((obj) => {
    obj.userData.itemId = item.id;
  });
  group.add(root);
}

function wallGroup(design:RoomDesign,segment:WallSegment,name:string){
  const root=new THREE.Group();
  root.name=name;
  for(const face of wallFaces(design,segment)){
    const {width,height,product,finish,color}=face;
    const visual=product?{...product,...orientedVisual(product,design.wallTileDirection),
      offset:design.wallTileOffset,grid:finish==='tiles'?design.wallTileGrid:undefined,surfaceWM:width,surfaceHM:height}:undefined;
    const finishLook = product ? resolveFinishRender(product) : undefined;
    const material=finishMaterial('#FFFFFF',{
      roughness: finishLook?.roughness ?? (finish==='tiles'?.42:finish==='slats'?.55:finish==='paint'?.9:.82),
      metalness: finishLook?.metalness ?? 0.03,
      envMapIntensity: finishLook?.envMapIntensity ?? 0.28,
      side: THREE.DoubleSide,
    }, product);
    material.map=createWallTexture(finish,color,visual);
    // Leave wall faces on the true corner. A depth offset opened a hairline that showed the evening background.
    if (design.lightingMood === 'evening') {
      material.color.set('#6B5344');
      material.emissive.set('#8E8880');
      material.emissiveIntensity = 0.78;
    }
    if(finish==='tiles' && product) material.userData.tilePhoto=tileSurface(design,product,'wall',width,height);
    // Rectangular runs stop on the outline. Extending them by one wall thickness
    // closes the inner corner so the adjoining wall end-face cannot draw a seam.
    const fullRun = Math.abs(width - Math.hypot(segment.x2 - segment.x1, segment.y2 - segment.y1)) < 0.02;
    const span = roomShapeOf(design) === 'rect' && fullRun ? width + WALL_T : width;
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(span,height,WALL_T),material);
    // Both sides use increasing plan coordinates. BoxGeometry mirrors its
    // back face, moving staggered cuts away from south/west openings.
    if (finish==='tiles' && product) {
      const positions=mesh.geometry.getAttribute('position');
      const uv=mesh.geometry.getAttribute('uv');
      for (let i=0;i<positions.count;i++) {
        uv.setX(i, positions.getX(i) / span + 0.5);
        uv.setY(i, positions.getY(i) / height + 0.5);
      }
    }
    mesh.name=face.outside?'zone-paint':'zone-main';
    mesh.position.set(face.cx,face.cy,face.cz);
    if (!face.across) mesh.rotation.y=-Math.PI/2;
    mesh.receiveShadow=true;
    // Wall boxes meeting at a corner otherwise throw a hard self-shadow line.
    mesh.castShadow=false;
    root.add(mesh);
  }
  addMural(root,design,segment,WALL_T);
  return root;
}

function addWall(group: THREE.Group, design: RoomDesign, wall: WallId, hidden: readonly WallId[]): void {
  const visible = !hidden.includes(wall);
  const h = design.heightM;
  const mesh=wallGroup(design,mainSegment(design,wall),`wall-${wall}`);
  mesh.visible = visible;
  group.add(mesh);

  const board =
    wall === 'north'
      ? box(design.lengthM - 0.08, 0.1, 0.035, '#F5F5F4', design.lengthM / 2, 0.05, 0.06)
      : wall === 'south'
        ? box(design.lengthM - 0.08, 0.1, 0.035, '#F5F5F4', design.lengthM / 2, 0.05, design.widthM - 0.06)
        : wall === 'west'
          ? box(0.035, 0.1, design.widthM - 0.08, '#F5F5F4', 0.06, 0.05, design.widthM / 2)
          : box(0.035, 0.1, design.widthM - 0.08, '#F5F5F4', design.lengthM - 0.06, 0.05, design.widthM / 2);
  board.name = `baseboard-${wall}`;
  board.visible = visible;
  group.add(board);
  group.add(wallShade(design, wall, visible));

  const crown =
    wall === 'north'
      ? box(design.lengthM - 0.08, 0.05, 0.03, '#FAFAF9', design.lengthM / 2, h - 0.03, 0.06)
      : wall === 'south'
        ? box(design.lengthM - 0.08, 0.05, 0.03, '#FAFAF9', design.lengthM / 2, h - 0.03, design.widthM - 0.06)
        : wall === 'west'
          ? box(0.03, 0.05, design.widthM - 0.08, '#FAFAF9', 0.06, h - 0.03, design.widthM / 2)
          : box(0.03, 0.05, design.widthM - 0.08, '#FAFAF9', design.lengthM - 0.06, h - 0.03, design.widthM / 2);
  crown.name = `crown-${wall}`;
  crown.visible = visible;
  group.add(crown);
}

function openingBox(design: RoomDesign, opening: RoomOpening): THREE.Box3 {
  const start = openingStart(design, opening);
  const along = opening.widthM;
  const x0 = start.x;
  const z0 = start.y;
  const x1 = start.along ? start.x + along : start.x;
  const z1 = start.along ? start.y : start.y + along;
  // Include the room in front of the opening. A shower standing before the window
  // crosses the view even when its frame stays clear of the wall plane.
  const depth = 0.55;
  const minX = Math.min(x0, x1) - (opening.wall === 'east' || opening.wall === 'west' ? depth : 0.04);
  const maxX = Math.max(x0, x1) + (opening.wall === 'east' || opening.wall === 'west' ? depth : 0.04);
  const minZ = Math.min(z0, z1) - (opening.wall === 'north' || opening.wall === 'south' ? depth : 0.16);
  const maxZ = Math.max(z0, z1) + (opening.wall === 'north' || opening.wall === 'south' ? depth : 0.16);
  return new THREE.Box3(
    new THREE.Vector3(minX, opening.sillM - 0.02, minZ),
    new THREE.Vector3(maxX, opening.sillM + opening.heightM + 0.02, maxZ)
  );
}

function clearShowerFromWindows(group: THREE.Group, design: RoomDesign): void {
  const windows = design.openings.filter((opening) => opening.kind === 'window').map((opening) => openingBox(design, opening));
  if (!windows.length) return;
  design.items
    .filter((item) => item.kind === 'shower')
    .forEach((item) => {
      const root = group.getObjectByName(`item-${item.id}`);
      if (!root) return;
      root.updateMatrixWorld(true);
      root.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh || mesh.name.startsWith('shower-glass') || mesh.name === 'walk-in-panel') return;
        const bounds = new THREE.Box3().setFromObject(mesh);
        if (windows.some((window) => bounds.intersectsBox(window))) mesh.visible = false;
      });
    });
}

function keepRadiatorsInFrontOfWalls(group: THREE.Group, design: RoomDesign): void {
  const windows = design.openings.filter((opening) => opening.kind === 'window');
  design.items
    .filter((item) => item.kind === 'towel-radiator' || item.kind === 'wall-radiator')
    .forEach((item) => {
      const root = group.getObjectByName(`item-${item.id}`);
      if (!root) return;
      root.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(root);
      const wall = nearestWall(design, item.x, item.y);
      const inner =
        wall === 'north' ? WALL_T / 2 : wall === 'south' ? design.widthM - WALL_T / 2 : wall === 'west' ? WALL_T / 2 : design.lengthM - WALL_T / 2;
      const past =
        wall === 'north' ? inner - bounds.min.z : wall === 'south' ? bounds.max.z - inner : wall === 'west' ? inner - bounds.min.x : bounds.max.x - inner;
      if (past > 0) {
        if (wall === 'north') root.position.z += past + 0.004;
        if (wall === 'south') root.position.z -= past + 0.004;
        if (wall === 'west') root.position.x += past + 0.004;
        if (wall === 'east') root.position.x -= past + 0.004;
      }
      root.updateMatrixWorld(true);
      const placed = new THREE.Box3().setFromObject(root);
      windows
        .filter((opening) => opening.wall === wall)
        .forEach((opening) => {
          const sill = openingBox(design, opening);
          // The shower check looks into the room. The radiator only has to clear the sill itself.
          if (opening.wall === 'east') sill.min.x = design.lengthM - 0.16;
          if (opening.wall === 'west') sill.max.x = 0.16;
          if (opening.wall === 'north') sill.max.z = 0.16;
          if (opening.wall === 'south') sill.min.z = design.widthM - 0.16;
          sill.min.y = opening.sillM - 0.04;
          sill.max.y = opening.sillM + 0.06;
          if (!placed.intersectsBox(sill)) return;
          // Keep the bars in the room, in front of the sill rather than through it.
          if (wall === 'north') root.position.z = Math.max(root.position.z, sill.max.z + item.depthM / 2 + 0.01);
          if (wall === 'south') root.position.z = Math.min(root.position.z, sill.min.z - item.depthM / 2 - 0.01);
          if (wall === 'west') root.position.x = Math.max(root.position.x, sill.max.x + item.depthM / 2 + 0.01);
          if (wall === 'east') root.position.x = Math.min(root.position.x, sill.min.x - item.depthM / 2 - 0.01);
        });
    });
}

function segmentFacesCamera(
  design: RoomDesign,
  segment: { x1: number; y1: number; x2: number; y2: number; wall: WallId },
  camera: readonly [number, number, number],
  hidden: readonly WallId[]
): boolean {
  if (hidden.length === 0) return false;
  const dx = segment.x2 - segment.x1;
  const dy = segment.y2 - segment.y1;
  const len = Math.hypot(dx, dy) || 1;
  let nx = dy / len;
  let ny = -dx / len;
  const mx = (segment.x1 + segment.x2) / 2;
  const my = (segment.y1 + segment.y2) / 2;
  if (pointInPolygon(mx + nx * 0.08, my + ny * 0.08, roomOutline(design))) {
    nx = -nx;
    ny = -ny;
  }
  return nx * (camera[0] - mx) + ny * (camera[2] - my) > 0.12;
}

function addWallSegment(
  group: THREE.Group,
  design: RoomDesign,
  segment: { id: string; wall: WallId; x1: number; y1: number; x2: number; y2: number },
  hidden: readonly WallId[],
  camera: readonly [number, number, number]
): void {
  const mesh=wallGroup(design,segment,`wall-${segment.wall}-${segment.id}`);
  mesh.visible = !segmentFacesCamera(design, segment, camera, hidden);
  group.add(mesh);
}

// The local +Z axis always faces into the room. Keep the glass, rails and
// casing on separate planes, including on the east and south walls.
function addOpening(group: THREE.Group, design: RoomDesign, opening: RoomOpening, hidden: readonly WallId[]): void {
  const root = new THREE.Group();
  root.name = opening.id;
  const { wall, widthM:w, heightM:h, sillM }=opening;
  const start=openingStart(design,opening);
  root.position.set(start.x+(start.along?w/2:0),sillM,start.y+(start.along?0:w/2));
  root.rotation.y={north:0,east:-Math.PI/2,south:Math.PI,west:Math.PI/2}[wall];
  const front=WALL_T/2;
  const model=openingProduct(opening.shopKey,opening.kind);
  const tone=productTone(model);
  const frame=(opening.kind==='window'||model?.detail==='Z ościeżnicą')&&tone?tone:'#F8FAFC';
  const unit=Math.min(.055,w*.12,h*.12);
  root.add(box(w,h,.025,'#CBD5E1',0,h/2,front+.014));
  for (const sign of [-1,1]) {
    root.add(box(unit,h,.06,frame,sign*(w-unit)/2,h/2,front+.032));
  }
  root.add(box(w-2*unit,unit,.06,frame,0,h-unit/2,front+.032));
  if(opening.kind==='door'){
    const trim=0.07;
    for (const sign of [-1,1]) {
      const jamb=box(trim,h+trim,.028,frame,sign*(w/2+trim/2),h/2,front+.048);
      jamb.name='door-trim';
      root.add(jamb);
    }
    const head=box(w+trim*2,trim,.028,frame,0,h+trim/2,front+.048);
    head.name='door-trim';
    root.add(head);
    const panel=box(w-2*unit,h-unit,.025,tone??'#A9764C',0,(h-unit)/2,front+.039);
    panel.name='leaf';
    root.add(panel);
    if(!model || model.glass){
      root.add(box(w*.63,h*.44,.012,model?'#B6D1DA':'#8C5D3C',0,h*.67,front+.055));
      if(!model)root.add(box(w*.63,h*.26,.012,'#8C5D3C',0,h*.24,front+.055));
    }
    const sign=(opening.hinges==='right'?-1:1)*(opening.swing==='out'?-1:1);
    const rose=cyl(.042,.042,.012,'#E2E8F0',sign*w*.33,h*.48,front+.078,{metalness:.55,roughness:.24});
    rose.rotation.x=Math.PI/2;
    rose.name='door-rose';
    root.add(rose);
    root.add(box(.03,.034,.07,'#364152',sign*w*.33,h*.48,front+.09));
    root.add(box(.135,.024,.027,'#364152',sign*w*.27,h*.48,front+.126));
  }else{
    const evening = design.lightingMood === 'evening';
    const glass=box(w-2*unit,h-2*unit,.016, evening ? '#1E3A5F' : '#9FD3EF',0,h/2,front+.037,{
      roughness:.08,metalness:.18,emissive: evening ? '#1E3A5F' : '#D7EEF8', emissiveIntensity: evening ? .04 : .22,
    });
    glass.name='glazing';
    root.add(glass);
    const sky = box(w * 0.42, h * 0.18, 0.004, evening ? '#334155' : '#F8FBFF', -w * 0.12, h * 0.68, front + 0.048, {
      transparent: true,
      opacity: evening ? 0.18 : 0.38,
      roughness: 0.05,
      metalness: 0.2,
    });
    sky.name = 'sky-reflection';
    root.add(sky);
    root.add(box(w-2*unit,unit,.08,frame,0,unit/2,front+.04));
    if(w>.84)root.add(box(.042,h-2*unit,.036,frame,0,h/2,front+.056));
    if(h>1.1)root.add(box(w-2*unit,.035,.028,frame,0,h*.72,front+.058));
    const innerSill = box(w + 0.08, 0.036, 0.16, '#F8FAFC', 0, 0.012, front + 0.09);
    innerSill.name = 'sill-inside';
    root.add(innerSill);
    const outerSill = box(w + 0.1, 0.03, 0.12, '#E2E8F0', 0, 0.008, -front - 0.04);
    outerSill.name = 'sill-outside';
    root.add(outerSill);
  }
  root.visible=!hidden.includes(wall);
  group.add(root);
}

export function buildThreeRoom(design: RoomDesign, cameraPreset: CameraPresetId = 'isometric'): THREE.Group {
  const group = new THREE.Group();
  group.name = 'room-root';

  const floorProduct = resolveFloorMaterial(design);
  const floorVisual = floorProduct
    ? { ...floorProduct, ...orientedVisual(floorProduct, design.floorTileDirection), offset: design.floorTileOffset, grid: design.floorFinish==='tiles'?design.floorTileGrid:undefined }
    : undefined;
  const bounds = outlineBounds(roomOutline(design));
  const mapWidth=bounds.maxX-bounds.minX, mapHeight=bounds.maxY-bounds.minY;
  const floorMap = createFloorTexture(design.floorFinish, design.floorColor, mapWidth, mapHeight, floorVisual);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(design.lengthM, design.widthM),
    (() => {
      // The texture already contains the colour. A second tint would darken wood and wallpaper.
      const floorLook = floorProduct ? resolveFinishRender(floorProduct) : undefined;
      const floorMat = finishMaterial('#FFFFFF', {
        roughness: floorLook?.roughness ?? floorRoughness(design.floorFinish, floorProduct?.surface),
        metalness: floorLook?.metalness ?? 0.04,
        envMapIntensity: floorLook?.envMapIntensity ?? 0.4,
      }, floorProduct);
      if (floorMap) floorMat.map = floorMap;
      if(floorProduct&&design.floorFinish==='tiles') floorMat.userData.tilePhoto=tileSurface(design,floorProduct,'floor',mapWidth,mapHeight);
      floorMat.side = THREE.DoubleSide;
      return floorMat;
    })()
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(design.lengthM / 2, 0, design.widthM / 2);
  floor.name = 'floor';
  floor.receiveShadow = true;
  if (roomShapeOf(design) === 'rect') group.add(floor);
  else {
    const outline = roomOutline(design);
    const shape = new THREE.Shape(outline.map((point) => new THREE.Vector2(point.x, -point.y)));
    const shaped = new THREE.Mesh(new THREE.ShapeGeometry(shape), floor.material);
    // ShapeGeometry UVs are given in metres, unlike PlaneGeometry's normalised UVs.
    const uv = shaped.geometry.getAttribute('uv');
    for(let i=0;i<uv.count;i++) uv.setXY(i,(uv.getX(i)-bounds.minX)/mapWidth,1+(uv.getY(i)+bounds.minY)/mapHeight);
    floor.geometry.dispose();
    shaped.rotation.x = -Math.PI / 2;
    shaped.name = 'floor';
    shaped.receiveShadow = true;
    group.add(shaped);
  }
  addCeiling(group, design, cameraPreset);
  let floorTop = 0;
  // Keep the procedural texture for dense mosaics instead of creating millions of meshes.
  if (floorProduct && floorProduct.tileWM > 0 && floorProduct.tileHM > 0 && floorProduct.floorFinish === 'tiles' && floorProduct.look !== 'mozaika' &&
    roomShapeOf(design)==='rect' && design.lengthM*design.widthM/(floorProduct.tileWM*floorProduct.tileHM)<1200) {
    addFloorTiles(group, design, floorProduct, floorMap);
    floorTop = TILE_TOP;
    floorMatClearMap(floor,design.floorTileGrid?.jointMm ? GROUT[design.floorTileGrid.grout].color : '#5C4638');
  }

  const surround = new THREE.Mesh(
    new THREE.CircleGeometry(Math.max(design.lengthM, design.widthM) * 0.72, 48),
    mat('#D6DEE8', { roughness: 1, transparent: true, opacity: 0.012, depthWrite: false })
  );
  surround.rotation.x = -Math.PI / 2;
  surround.position.set(design.lengthM / 2, -0.05, design.widthM / 2);
  surround.visible = design.lightingMood !== 'evening';
  // Furniture shadows stay on the floor. A shadow on the ground disc reads as a grey plate under the room.
  surround.receiveShadow = false;
  surround.name = 'surround';
  group.add(surround);

  const camera = cameraForPreset(cameraPreset, design);
  const hidden = wallsHiddenForCamera(camera.position, design, cameraPreset);
  if (roomShapeOf(design) === 'rect') {
    (['north', 'south', 'west', 'east'] as WallId[]).forEach((wall) => addWall(group, design, wall, hidden));
  } else {
    wallSegments(design).forEach((segment) => addWallSegment(group, design, segment, hidden, camera.position));
  }
  design.openings.forEach((opening) => addOpening(group, design, opening, hidden));
  visiblePlanItems(design).forEach((item) => addFurniture(group, item, design.heightM, design, floorTop, cameraPreset));
  clearShowerFromWindows(group, design);
  keepRadiatorsInFrontOfWalls(group, design);
  group.updateMatrixWorld(true);
  fitHoodOverHobAndClearCabinets(group, design);
  addFixtureGapShadow(group, design);
  addBacksplashes(group, design, hidden);
  for(const counter of buildSinkTops(design))group.add(counter);
  applyCutawayVisibility(group, design, hidden);
  hideCoveredLightPoints(group, design);

  addLighting(group, design);
  addWindowFalloff(group, design);
  addTopPlanMarks(group, design, cameraPreset);
  addTopPlanDrawing(group, design, cameraPreset);
  applyCutawayLights(group, design, hidden);
  applyCeilingVisibility(group, cameraPreset);
  applyTopPlanMarks(group, cameraPreset);
  applyTopPlanDrawing(group, design, cameraPreset);
  return group;
}

function applyTopPlanMarks(root: THREE.Object3D, preset: CameraPresetId): void {
  const marks = root.getObjectByName('top-plan-marks');
  if (marks) marks.visible = preset === 'top';
}

function addTopPlanMarks(group: THREE.Group, design: RoomDesign, cameraPreset: CameraPresetId): void {
  const marks = new THREE.Group();
  marks.name = 'top-plan-marks';
  marks.visible = cameraPreset === 'top';
  // Sit just above the floor so the top camera reads the marks inside the room, not on the outer wall tops.
  const y = 0.058;
  const stroke = (ax: number, az: number, bx: number, bz: number, color: string, width = 0.028) => {
    const dx = bx - ax;
    const dz = bz - az;
    const length = Math.hypot(dx, dz);
    if (length < 0.01) return;
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(length, 0.01, width),
      new THREE.MeshBasicMaterial({ color, depthTest: false })
    );
    mesh.position.set((ax + bx) / 2, y, (az + bz) / 2);
    mesh.rotation.y = -Math.atan2(dz, dx);
    mesh.renderOrder = 4;
    marks.add(mesh);
  };
  for (const opening of design.openings) {
    const start = openingStart(design, opening);
    const inward =
      opening.wall === 'north' ? [0, 0.07] : opening.wall === 'south' ? [0, -0.07] : opening.wall === 'west' ? [0.07, 0] : [-0.07, 0];
    const x1 = start.x + inward[0];
    const z1 = start.y + inward[1];
    const x2 = (start.along ? start.x + opening.widthM : start.x) + inward[0];
    const z2 = (start.along ? start.y : start.y + opening.widthM) + inward[1];
    if (opening.kind === 'window') continue;
    // Template doors often omit swing and hinges. The top overlay still draws a default inward left swing.
    const swing =
      swingPlan(design, opening) ??
      swingPlan(design, { ...opening, swing: opening.swing ?? 'in', hinges: opening.hinges ?? 'left' });
    if (!swing) {
      stroke(x1, z1, x2, z2, '#92400E');
      continue;
    }
    const hx = swing.hx + inward[0];
    const hz = swing.hy + inward[1];
    let prevX = hx + (swing.along ? swing.dx * swing.r : 0);
    let prevZ = hz + (swing.along ? 0 : swing.dy * swing.r);
    for (let i = 1; i <= 16; i++) {
      const t = (i / 16) * (Math.PI / 2);
      const nextX = hx + swing.r * (swing.along ? swing.dx * Math.cos(t) : swing.dx * Math.sin(t));
      const nextZ = hz + swing.r * (swing.along ? swing.dy * Math.sin(t) : swing.dy * Math.cos(t));
      stroke(prevX, prevZ, nextX, nextZ, '#B45309', 0.018);
      prevX = nextX;
      prevZ = nextZ;
    }
    stroke(hx, hz, hx + (swing.along ? 0 : swing.dx * swing.r), hz + (swing.along ? swing.dy * swing.r : 0), '#7C2D12', 0.028);
  }
  group.add(marks);
}

function ceilingShown(preset: CameraPresetId): boolean {
  return preset === 'interior' || preset === 'corner' || preset === 'ceiling';
}

function addCeiling(group: THREE.Group, design: RoomDesign, cameraPreset: CameraPresetId): void {
  const painted = ceilingPaint(design);
  const evening = design.lightingMood === 'evening';
  const color = painted?.color ?? (evening ? '#EDE6DC' : '#F4EFE8');
  // Back faces only. From above, preserve the open cutaway and access to furniture.
  // Rectangular ceilings reach into the wall thickness so they meet the inner wall faces.
  const pad = roomShapeOf(design) === 'rect' ? WALL_T / 2 : 0;
  const outline =
    pad > 0
      ? [
          new THREE.Vector2(-pad, pad),
          new THREE.Vector2(design.lengthM + pad, pad),
          new THREE.Vector2(design.lengthM + pad, -(design.widthM + pad)),
          new THREE.Vector2(-pad, -(design.widthM + pad)),
        ]
      : roomOutline(design).map((p) => new THREE.Vector2(p.x, -p.y));
  // Downward faces take the hemisphere ground colour. A warm emissive keeps the
  // unpainted ceiling off-white when that bounce used to read as slate.
  const paint = mat(color, {
    roughness: 0.96,
    emissive: evening ? '#EDE6DC' : '#F3EBE1',
    emissiveIntensity: painted ? (evening ? 0.2 : 0.64) : evening ? 0.46 : 0.34,
  });
  paint.side = THREE.BackSide;
  const surface = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(outline)), paint);
  surface.rotation.x = -Math.PI / 2;
  surface.position.y = design.heightM;
  surface.receiveShadow = true;
  surface.name = painted ? 'ceiling-paint' : 'ceiling';
  surface.visible = ceilingShown(cameraPreset);
  group.add(surface);
}

function applyCeilingVisibility(root: THREE.Object3D, preset: CameraPresetId): void {
  const shown = ceilingShown(preset);
  for (const name of ['ceiling', 'ceiling-paint']) {
    const mesh = root.getObjectByName(name);
    if (mesh) mesh.visible = shown;
  }
}

function addWindowFalloff(group: THREE.Group, design: RoomDesign): void {
  if (design.lightingMood === 'evening') return;
  const map = sharedLightPoolTexture();
  design.openings
    .filter((opening) => opening.kind === 'window')
    .forEach((opening) => {
      const start = openingStart(design, opening);
      const along = opening.widthM / 2;
      const x = start.x + (start.along ? along : 0);
      const z = start.y + (start.along ? 0 : along);
      const inward = opening.wall === 'north' ? [0, 1] : opening.wall === 'south' ? [0, -1] : opening.wall === 'west' ? [1, 0] : [-1, 0];
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(Math.max(1.1, opening.widthM * 1.15), 1.7),
        new THREE.MeshBasicMaterial({
          map,
          transparent: true,
          opacity: design.lightingMood === 'day' ? 0.28 : 0.18,
          depthWrite: false,
          color: '#FFF6E4',
        })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(x + inward[0] * 0.85, 0.02, z + inward[1] * 0.85);
      if (!start.along) floor.rotation.z = Math.PI / 2;
      floor.name = `window-falloff-${opening.id}`;
      group.add(floor);
    });
}

function applyCutawayVisibility(root: THREE.Object3D, design: RoomDesign, hidden: readonly WallId[]): void {
  visiblePlanItems(design).forEach((item) => {
    const mesh = root.getObjectByName(`item-${item.id}`);
    if (mesh) mesh.visible = !itemHiddenByCutaway(item, hidden);
  });
}

function applyCutawayLights(root: THREE.Object3D, design: RoomDesign, hidden: readonly WallId[]): void {
  design.items
    .filter((item) => item.kind === 'wall-light-point')
    .forEach((item) => {
      const lamp = root.getObjectByName(`lamp-light-${item.id}`);
      if (lamp) lamp.visible = !itemHiddenByCutaway(item, hidden);
    });
}

export function lightingBackground(mood: RoomDesign['lightingMood']): string {
  if (mood === 'evening') return '#0F172A';
  if (mood === 'day') return '#E8F1FA';
  return '#D6DEE8';
}

function wallShade(design: RoomDesign, wall: WallId, visible: boolean): THREE.Mesh {
  const alongX = wall === 'north' || wall === 'south';
  const product = resolveWallMaterial(design, wall);
  const dark = product ? resolveFinishRender(product).dark : false;
  // Full-width overlay with horizontal segments. The old 12 cm inset left an
  // unwashed strip at the corner, and one width segment could not fade it.
  const width = (alongX ? design.lengthM : design.widthM) - 0.02;
  const geometry = new THREE.PlaneGeometry(width, design.heightM - 0.04, 24, 10);
  const colors = new Float32Array(geometry.attributes.position.count * 3);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i) + design.heightM / 2;
    const edge = Math.min(Math.abs(x + width / 2), Math.abs(width / 2 - x));
    const floor = Math.max(0, 1 - y / 0.55);
    const cornerT = Math.min(1, edge / 0.62);
    const corner = (1 - cornerT) * (1 - cornerT);
    const shade = 1 - floor * 0.28 - corner * 0.1;
    colors[i * 3] = shade;
    colors[i * 3 + 1] = shade;
    colors[i * 3 + 2] = shade;
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({
      // The light overlay keeps pale walls soft. On a dark tile it reads as a grey wash.
      color: dark ? '#111418' : '#FFFFFF',
      vertexColors: true,
      transparent: true,
      opacity: dark ? 0.14 : 0.36,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  if (wall === 'north') mesh.position.set(design.lengthM / 2, design.heightM / 2, WALL_T / 2 + 0.004);
  if (wall === 'south') {
    mesh.position.set(design.lengthM / 2, design.heightM / 2, design.widthM - WALL_T / 2 - 0.004);
    mesh.rotation.y = Math.PI;
  }
  if (wall === 'west') {
    mesh.position.set(WALL_T / 2 + 0.004, design.heightM / 2, design.widthM / 2);
    mesh.rotation.y = Math.PI / 2;
  }
  if (wall === 'east') {
    mesh.position.set(design.lengthM - WALL_T / 2 - 0.004, design.heightM / 2, design.widthM / 2);
    mesh.rotation.y = -Math.PI / 2;
  }
  mesh.name = `ao-${wall}`;
  mesh.visible = visible;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}

function addFixtureGapShadow(group: THREE.Group, design: RoomDesign): void {
  const toilet = design.items.find((item) => item.kind === 'toilet');
  const washer = design.items.find((item) => item.kind === 'washer');
  if (!toilet || !washer) return;
  const gap = Math.hypot(toilet.x - washer.x, toilet.y - washer.y) - (toilet.widthM + washer.widthM) / 2;
  if (gap <= 0 || gap > 0.28) return;
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(Math.max(0.08, gap * 0.9), 20),
    new THREE.MeshBasicMaterial({ color: '#0F172A', transparent: true, opacity: 0.34, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(1.6, 0.7, 1);
  shadow.position.set((toilet.x + washer.x) / 2, 0.014, (toilet.y + washer.y) / 2);
  shadow.name = 'fixture-gap-shadow';
  group.add(shadow);
}

function counterSpanOnWall(item: PlacedItem, wall: WallId): number {
  const swapped = Math.abs(Math.round(item.rotationDeg / 90)) % 2 === 1;
  const alongX = wall === 'north' || wall === 'south';
  if (alongX) return swapped ? item.depthM : item.widthM;
  return swapped ? item.widthM : item.depthM;
}

function addBacksplashes(group: THREE.Group, design: RoomDesign, hidden: readonly WallId[]): void {
  const counters = visiblePlanItems(design).filter((item) => item.kind === 'kitchen-counter' || item.kind === 'sink');
  if (!counters.length) return;
  const tileColor = design.wallFinish === 'tiles' ? design.wallColor : '#E7EEF2';
  const map = createWallTexture('tiles', tileColor, {
    tileWM: 0.3,
    tileHM: 0.6,
    look: 'plytka',
    surface: 'mat',
    surfaceWM: 2.4,
    surfaceHM: 2.6,
  });
  const cabinets = visiblePlanItems(design).filter((item) => item.kind === 'wall-cabinet');
  for (const item of counters) {
    const wall = wallForAttachedItem(item) ?? nearestWall(design, item.x, item.y);
    const gap =
      wall === 'north' ? item.y : wall === 'south' ? design.widthM - item.y : wall === 'west' ? item.x : design.lengthM - item.x;
    // A splash belongs on the wall behind its counter. A free-standing piece must not paint a floating tile panel.
    if (gap > Math.max(item.depthM, item.widthM) * 0.55 + 0.18) continue;
    const alongX = wall === 'north' || wall === 'south';
    const span = counterSpanOnWall(item, wall);
    const center = alongX ? item.x : item.y;
    const start = center - span / 2;
    const end = center + span / 2;
    const cuts = [start, end];
    const covers: Array<{ from: number; to: number; top: number }> = [];
    for (const cabinet of cabinets) {
      const cabinetWall = wallForAttachedItem(cabinet) ?? nearestWall(design, cabinet.x, cabinet.y);
      if (cabinetWall !== wall) continue;
      const cabinetSpan = counterSpanOnWall(cabinet, wall);
      const cabinetCenter = alongX ? cabinet.x : cabinet.y;
      const from = Math.max(start, cabinetCenter - cabinetSpan / 2);
      const to = Math.min(end, cabinetCenter + cabinetSpan / 2);
      if (to - from < 0.04) continue;
      covers.push({ from, to, top: itemBaseYM(cabinet, design.heightM) - 0.01 });
      cuts.push(from, to);
    }
    cuts.sort((a, b) => a - b);
    const unique = cuts.filter((value, index) => index === 0 || value - cuts[index - 1] > 0.02);
    const bottom = item.heightM + 0.02;
    const openTop = bottom + 0.6;
    for (let i = 0; i < unique.length - 1; i++) {
      const from = unique[i];
      const to = unique[i + 1];
      const mid = (from + to) / 2;
      const cover = covers.find((entry) => mid >= entry.from - 0.001 && mid <= entry.to + 0.001);
      const top = cover ? Math.max(bottom + 0.28, cover.top) : openTop;
      const height = Math.max(0.28, top - bottom);
      const splash = new THREE.Mesh(
        new THREE.PlaneGeometry(Math.max(0.08, to - from - 0.01), height),
        mat('#FFFFFF', { map, roughness: 0.32, metalness: 0.04 })
      );
      const along = (from + to) / 2;
      const y = bottom + height / 2;
      if (wall === 'north') splash.position.set(along, y, WALL_T / 2 + 0.008);
      if (wall === 'south') {
        splash.position.set(along, y, design.widthM - WALL_T / 2 - 0.008);
        splash.rotation.y = Math.PI;
      }
      if (wall === 'west') {
        splash.position.set(WALL_T / 2 + 0.008, y, along);
        splash.rotation.y = Math.PI / 2;
      }
      if (wall === 'east') {
        splash.position.set(design.lengthM - WALL_T / 2 - 0.008, y, along);
        splash.rotation.y = -Math.PI / 2;
      }
      splash.name = `backsplash-${wall}-${item.id}-${i}`;
      splash.userData.wall = wall;
      splash.userData.spanM = to - from;
      splash.visible = !hidden.includes(wall);
      splash.receiveShadow = true;
      group.add(splash);
    }
  }
}

function windowDaylight(group: THREE.Group, design: RoomDesign, mood: RoomDesign['lightingMood']): void {
  if (mood === 'evening') return;
  design.openings
    .filter((opening) => opening.kind === 'window')
    .forEach((opening, index) => {
      const start = openingStart(design, opening);
      const along = opening.widthM / 2;
      const x = start.x + (start.along ? along : 0);
      const z = start.y + (start.along ? 0 : along);
      const inward =
        opening.wall === 'north' ? [0, 0, 1] : opening.wall === 'south' ? [0, 0, -1] : opening.wall === 'west' ? [1, 0, 0] : [-1, 0, 0];
      const light = new THREE.SpotLight(mood === 'day' ? '#FFF7E8' : '#FFF4DE', mood === 'day' ? 2.4 : 1.5, 7.5, Math.PI / 5.2, 0.45, 1.1);
      light.position.set(x + inward[0] * 0.08, opening.sillM + opening.heightM * 0.62, z + inward[2] * 0.08);
      light.target.position.set(x + inward[0] * 2.2, 0.7, z + inward[2] * 2.2);
      light.castShadow = index === 0;
      light.shadow.mapSize.set(512, 512);
      light.name = `window-light-${opening.id}`;
      group.add(light);
      group.add(light.target);
    });
}

function addLighting(group: THREE.Group, design: RoomDesign): void {
  const mood = design.lightingMood ?? 'studio';
  if (mood === 'evening') {
    // Warm fill so floor planks and furniture stay readable outside the lamp pools.
    // Hemisphere ground stays warm and lighter than the planks, otherwise the near floor crushes to black.
    const hemi = new THREE.HemisphereLight('#C4844A', '#C4A07A', 0.21);
    hemi.name = 'hemi';
    group.add(hemi);
    const sun = new THREE.DirectionalLight('#FDBA74', 0.012);
    sun.name = 'sun';
    sun.position.set(design.lengthM * 0.4, design.heightM * 1.6, design.widthM * 0.2);
    group.add(sun);
    const poolMap = sharedLightPoolTexture();
    let shadows = 0;
    visiblePlanItems(design)
      .filter(
        (item) =>
          item.kind === 'floor-lamp' ||
          item.kind === 'ceiling-lamp' ||
          item.kind === 'ceiling-light-point' ||
          item.kind === 'wall-light-point'
      )
      .forEach((item) => {
        if (item.lightOff) return;
        const beam=lightPreview(item,design);
        const lamp = new THREE.PointLight('#FFD7A1', Math.max(beam.intensity, 1.15) * 0.78, 3.6);
        lamp.position.set(item.x, beam.y, item.y);
        // Limit cube shadow maps on phones. All other fittings still emit light.
        lamp.castShadow = shadows++ < 2;
        lamp.shadow.mapSize.set(256, 256);
        lamp.shadow.bias = -0.0005;
        lamp.name = `lamp-light-${item.id}`;
        group.add(lamp);
        const pool = new THREE.Mesh(
          new THREE.CircleGeometry(item.kind === 'floor-lamp' ? 0.95 : 1.25, 28),
          new THREE.MeshBasicMaterial({ map: poolMap, transparent: true, opacity: 0.88, depthWrite: false })
        );
        pool.rotation.x = -Math.PI / 2;
        pool.position.set(item.x, 0.034, item.y);
        pool.name = `lamp-pool-${item.id}`;
        group.add(pool);
        if (item.kind === 'ceiling-lamp' || item.kind === 'ceiling-light-point') {
          const ceilingPool = new THREE.Mesh(
            new THREE.CircleGeometry(1.15, 32),
            new THREE.MeshBasicMaterial({ map: poolMap, transparent: true, opacity: 0.9, depthWrite: false })
          );
          ceilingPool.rotation.x = Math.PI / 2;
          ceilingPool.position.set(item.x, design.heightM - 0.008, item.y);
          ceilingPool.name = `lamp-ceiling-${item.id}`;
          group.add(ceilingPool);
        }
        const wall = nearestWall(design, item.x, item.y);
        const wash = new THREE.Mesh(
          new THREE.PlaneGeometry(1.35, 1.55),
          new THREE.MeshBasicMaterial({ map: poolMap, transparent: true, opacity: 0.48, depthWrite: false })
        );
        if (wall === 'north') wash.position.set(item.x, Math.min(design.heightM - 0.7, beam.y), WALL_T / 2 + 0.012);
        if (wall === 'south') {
          wash.position.set(item.x, Math.min(design.heightM - 0.7, beam.y), design.widthM - WALL_T / 2 - 0.012);
          wash.rotation.y = Math.PI;
        }
        if (wall === 'west') {
          wash.position.set(WALL_T / 2 + 0.012, Math.min(design.heightM - 0.7, beam.y), item.y);
          wash.rotation.y = Math.PI / 2;
        }
        if (wall === 'east') {
          wash.position.set(design.lengthM - WALL_T / 2 - 0.012, Math.min(design.heightM - 0.7, beam.y), item.y);
          wash.rotation.y = -Math.PI / 2;
        }
        wash.name = `lamp-wall-${item.id}`;
        group.add(wash);
      });
    return;
  }

  // Ground colour is the floor bounce. Cool slate here painted the ceiling blue-grey.
  const hemi = new THREE.HemisphereLight(mood === 'day' ? '#FFF8F1' : '#FFF7ED', '#E2D0BA', mood === 'day' ? 0.82 : 0.68);
  hemi.name = 'hemi';
  group.add(hemi);
  const sun = new THREE.DirectionalLight(mood === 'day' ? '#FFFBEB' : '#FFF7ED', mood === 'day' ? 1.15 : 1.05);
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
  const fill = new THREE.PointLight(mood === 'day' ? '#FFF4E8' : '#FDE68A', mood === 'day' ? 0.28 : 0.38, 14);
  // Keep the virtual studio fill away from the paint to avoid a false lamp hotspot.
  fill.position.set(design.lengthM / 2, design.heightM - (ceilingPaint(design) ? 1 : .15), design.widthM / 2);
  group.add(fill);
  const bounce = new THREE.DirectionalLight('#F0E2D2', mood === 'studio' ? 0.22 : 0.32);
  bounce.position.set(-design.lengthM * 0.4, design.heightM * 0.35, design.widthM * 0.8);
  bounce.name = 'floor-bounce';
  group.add(bounce);
  windowDaylight(group, design, mood);
}

// A room may be accessible on the plan while a tall cabinet blocks the close-up.
// Test a finite sight line against the rotated footprint of each blocker, including
// the case where the camera starts inside it. The next cutaway restores visibility.
function hideDetailBlockers(root:THREE.Object3D, design:RoomDesign, camera:readonly [number,number,number], focus:PlacedItem) {
  const centre = detailCamera(focus, design.heightM).target;
  const angle = focus.rotationDeg * Math.PI / 180;
  const direction = new THREE.Vector3(), start = new THREE.Vector3(), end = new THREE.Vector3();
  const ray = new THREE.Ray(), hit = new THREE.Vector3(), bounds = new THREE.Box3();
  const axis = new THREE.Vector3(0,1,0);
  for (const other of design.items) {
    if (other.id === focus.id || other.heightM < .15 || other.kind === 'rug') continue;
    const mesh = root.getObjectByName('item-' + other.id);
    if (!mesh?.visible) continue;
    const turn = -other.rotationDeg * Math.PI/180;
    const base = itemBaseYM(other, design.heightM);
    bounds.min.set(-other.widthM/2, base, -other.depthM/2);
    bounds.max.set(other.widthM/2, base+other.heightM, other.depthM/2);
    start.set(camera[0]-other.x,camera[1],camera[2]-other.y).applyAxisAngle(axis,turn);
    for(const offset of [0,-.32,.32]){
      const lateral = offset * focus.widthM;
      end.set(centre[0]-other.x+lateral*Math.cos(angle), centre[1], centre[2]-other.y-lateral*Math.sin(angle)).applyAxisAngle(axis,turn);
      direction.subVectors(end,start);
      const distance = direction.length();
      ray.set(start, direction.normalize());
      if (bounds.containsPoint(start) ||
          (ray.intersectBox(bounds, hit) && start.distanceTo(hit)<distance-.015)) {
        mesh.visible=false;
        break;
      }
    }
  }
}

export function updateWallCutaway(
  root: THREE.Object3D,
  design: RoomDesign,
  cameraPosition: readonly [number, number, number],
  cameraPreset: CameraPresetId,
  detailId?: string|null
): void {
  const hidden = detailId ? detailHiddenWalls(cameraPosition, design) : wallsHiddenForCamera(cameraPosition, design, cameraPreset);
  (['north', 'south', 'west', 'east'] as WallId[]).forEach((wall) => {
    const visible = !hidden.includes(wall);
    ['wall', 'baseboard', 'crown', 'ao'].forEach((prefix) => {
      const mesh = root.getObjectByName(`${prefix}-${wall}`);
      if (mesh) mesh.visible = visible;
    });
    root.traverse((obj) => {
      if (obj.userData.wall === wall && obj.name.startsWith('backsplash-')) obj.visible = visible;
    });
  });
  if (roomShapeOf(design) !== 'rect') {
    for(const segment of wallSegments(design)){
      const node=root.getObjectByName(`wall-${segment.wall}-${segment.id}`);
      if(node)node.visible=!segmentFacesCamera(design,segment,cameraPosition,hidden);
    }
  }
  design.openings.forEach((opening) => {
    const mesh = root.getObjectByName(opening.id);
    if (mesh) mesh.visible = !hidden.includes(opening.wall);
  });
  applyCutawayVisibility(root, design, hidden);
  applyCutawayLights(root, design, hidden);
  applyCeilingVisibility(root, cameraPreset);
  applyContactShadowPreset(root, cameraPreset);
  applyTopPlanMarks(root, cameraPreset);
  applyTopPlanDrawing(root, design, cameraPreset);
  if (detailId) {
    const focus=design.items.find(i=>i.id===detailId);
    if(focus)hideDetailBlockers(root,design,cameraPosition,focus);
    const object = root.getObjectByName('item-' + detailId);
    if (object) object.visible=true;
  }
}

function disposeNamed(root: THREE.Object3D, name: string): void {
  const existing = root.getObjectByName(name);
  if (!existing) return;
  existing.parent?.remove(existing);
  existing.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const material = mesh.material;
    if (Array.isArray(material)) material.forEach((entry) => entry.dispose());
    else if (material) material.dispose();
  });
}

function itemAabbSafe(item: PlacedItem): { minX: number; maxX: number; minY: number; maxY: number } {
  const rad = (item.rotationDeg * Math.PI) / 180;
  const cos = Math.abs(Math.cos(rad));
  const sin = Math.abs(Math.sin(rad));
  const width = item.widthM * cos + item.depthM * sin;
  const depth = item.widthM * sin + item.depthM * cos;
  return {
    minX: item.x - width / 2,
    maxX: item.x + width / 2,
    minY: item.y - depth / 2,
    maxY: item.y + depth / 2,
  };
}

export function applyPreviewLift(root: THREE.Object3D, itemId: string | null, baseM: number | null): void {
  if (!itemId || baseM == null) return;
  const object = root.getObjectByName('item-' + itemId);
  if (object) object.position.y = baseM;
}

export function highlightSelectedItem(
  root: THREE.Object3D,
  selectedItemId: string | null,
  colliding: ReadonlySet<string> = new Set()
): void {
  const selectedItem = selectedItemId ? root.getObjectByName('item-' + selectedItemId) : undefined;
  const color = selectedItemId && colliding.has(selectedItemId) ? '#DC2626' : '#F8FAFC';
  const key = [
    selectedItemId ?? '',
    color,
    selectedItem ? selectedItem.position.x.toFixed(3) : '',
    selectedItem ? selectedItem.position.y.toFixed(3) : '',
    selectedItem ? selectedItem.position.z.toFixed(3) : '',
    selectedItem ? selectedItem.rotation.y.toFixed(3) : '',
    [...colliding].sort().join(','),
  ].join('|');
  if (root.userData.highlightKey === key && (!selectedItemId || root.getObjectByName('selection-outline'))) {
    return;
  }
  root.userData.highlightKey = key;
  disposeNamed(root, 'selection-outline');

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      if (!(material instanceof THREE.MeshStandardMaterial)) continue;
      const id = mesh.userData.itemId as string | undefined;
      const selected = Boolean(selectedItemId && id === selectedItemId);
      const hit = Boolean(id && colliding.has(id));
      const keepSurface = mesh.name === 'tv-screen' || mesh.name === 'washer-glass' || mesh.name === 'glazing' || mesh.name === 'oven-glass' || mesh.name === 'mirror-glass' || mesh.name === 'basin-bowl';
      if ((selected || hit) && !keepSurface) {
        if (!material.userData.selectionBackup) {
          material.userData.selectionBackup = {
            color: material.emissive.getHex(),
            intensity: material.emissiveIntensity,
          };
        }
        material.emissive.setHex(hit ? 0xdc2626 : 0xf8fafc);
        material.emissiveIntensity = hit ? 0.28 : 0.08;
      } else if (material.userData.selectionBackup) {
        material.emissive.setHex(material.userData.selectionBackup.color);
        material.emissiveIntensity = material.userData.selectionBackup.intensity;
        delete material.userData.selectionBackup;
      }
    }
  });

  if (!selectedItemId || !selectedItem) return;
  selectedItem.updateMatrixWorld(true);
  const bounds = new THREE.Box3();
  selectedItem.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (mesh.name.startsWith('contact') || mesh.parent?.name.startsWith('contact')) return;
    bounds.expandByObject(mesh);
  });
  if (bounds.isEmpty()) return;
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const outline = new THREE.Group();
  outline.name = 'selection-outline';
  // Dark halo stays readable on Calacata; the light core stays readable on Toronto Super Black.
  // Furniture uses rounded boxes, so EdgesGeometry finds no hard edges.
  // A back-face hull follows the real silhouette: dark halo outside, light core inside.
  const glowMat = new THREE.MeshBasicMaterial({
    color: selectedItemId && colliding.has(selectedItemId) ? '#7F1D1D' : '#111827',
    side: THREE.BackSide,
    depthTest: true,
    depthWrite: false,
    transparent: true,
    opacity: 0.62,
  });
  const lineMat = new THREE.MeshBasicMaterial({
    color,
    side: THREE.BackSide,
    depthTest: true,
    depthWrite: false,
    transparent: true,
    opacity: 0.98,
  });
  root.updateWorldMatrix(true, true);
  const inverseRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
  let edged = 0;
  selectedItem.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;
    if (mesh.name.startsWith('contact') || mesh.parent?.name.startsWith('contact')) return;
    const local = new THREE.Matrix4().copy(inverseRoot).multiply(mesh.matrixWorld);
    const glow = new THREE.Mesh(mesh.geometry.clone(), glowMat);
    glow.name = edged === 0 ? 'selection-glow' : 'selection-glow-part';
    glow.matrix.copy(local).multiply(new THREE.Matrix4().makeScale(1.045, 1.045, 1.045));
    glow.matrixAutoUpdate = false;
    glow.renderOrder = 8;
    const line = new THREE.Mesh(mesh.geometry.clone(), lineMat);
    line.name = edged === 0 ? 'selection-line' : 'selection-line-part';
    line.matrix.copy(local).multiply(new THREE.Matrix4().makeScale(1.018, 1.018, 1.018));
    line.matrixAutoUpdate = false;
    line.renderOrder = 9;
    outline.add(glow, line);
    edged += 1;
  });
  if (edged === 0) {
    outline.position.copy(center);
    const fallback = new THREE.BoxGeometry(Math.max(size.x, 0.12), Math.max(size.y, 0.12), Math.max(size.z, 0.12));
    const glow = new THREE.Mesh(fallback, glowMat);
    glow.name = 'selection-glow';
    glow.scale.setScalar(1.04);
    glow.renderOrder = 8;
    const line = new THREE.Mesh(fallback, lineMat);
    line.name = 'selection-line';
    line.scale.setScalar(1.015);
    line.renderOrder = 9;
    outline.add(glow, line);
  }
  const ringRadius = Math.max(size.x, size.z) * 0.42;
  const ringGlow = new THREE.Mesh(
    new THREE.RingGeometry(ringRadius, ringRadius + 0.034, 48),
    new THREE.MeshBasicMaterial({
      color: selectedItemId && colliding.has(selectedItemId) ? '#7F1D1D' : '#111827',
      side: THREE.DoubleSide,
      depthTest: false,
      transparent: true,
      opacity: 0.42,
    })
  );
  ringGlow.rotation.x = -Math.PI / 2;
  ringGlow.position.set(center.x, 0.025, center.z);
  ringGlow.name = 'selection-ring-glow';
  ringGlow.renderOrder = 8;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(ringRadius + 0.008, ringRadius + 0.02, 48),
    new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, depthTest: false, transparent: true, opacity: 0.96 })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(center.x, 0.026, center.z);
  ring.name = 'selection-ring';
  ring.renderOrder = 9;
  outline.add(ringGlow, ring);
  root.add(outline);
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

export function wallPointFromNdc(
  camera: THREE.Camera,
  ndcX: number,
  ndcY: number,
  wall: WallId,
  design: Pick<RoomDesign, 'lengthM' | 'widthM'>
): { x: number; y: number; height: number } | null {
  camera.updateMatrixWorld(true);
  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
  const plane =
    wall === 'north'
      ? new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
      : wall === 'south'
        ? new THREE.Plane(new THREE.Vector3(0, 0, -1), design.widthM)
        : wall === 'west'
          ? new THREE.Plane(new THREE.Vector3(1, 0, 0), 0)
          : new THREE.Plane(new THREE.Vector3(-1, 0, 0), design.lengthM);
  const hit = new THREE.Vector3();
  if (!raycaster.ray.intersectPlane(plane, hit)) return null;
  return { x: hit.x, y: hit.z, height: hit.y };
}

export function dragPointForItem(
  camera: THREE.Camera,
  ndcX: number,
  ndcY: number,
  item: PlacedItem | undefined,
  design: RoomDesign
): { x: number; y: number; height: number } | null {
  if (item && snapsToWall(item.kind)) {
    const wall = wallForAttachedItem(item) ?? nearestWall(design, item.x, item.y);
    const wallHit = wallPointFromNdc(camera, ndcX, ndcY, wall, design);
    if (wallHit) return wallHit;
  }
  const floor = floorPointFromNdc(camera, ndcX, ndcY);
  if (!floor) return null;
  return { x: floor.x, y: floor.y, height: 0 };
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
    if (hit.object.name === 'selection-outline' || hit.object.parent?.name === 'selection-outline') continue;
    if (hit.object.name === 'selection-ring' || hit.object.name === 'selection-ring-glow') continue;
    const id = hit.object.userData.itemId as string | undefined;
    if (id) return id;
  }
  return null;
}

export function pickItemFromScene(
  root: THREE.Object3D,
  camera: THREE.Camera,
  ndcX: number,
  ndcY: number,
  design: RoomDesign
): string | null {
  const meshHit = pickItemId(root, camera, ndcX, ndcY);
  if (meshHit) return meshHit;
  const floor = floorPointFromNdc(camera, ndcX, ndcY);
  if (!floor) return null;
  let best: { id: string; dist: number } | null = null;
  for (const item of design.items) {
    if (isCeilingKind(item.kind)) continue;
    const box = itemAabbSafe(item);
    const pad = 0.1;
    if (floor.x < box.minX - pad || floor.x > box.maxX + pad || floor.y < box.minY - pad || floor.y > box.maxY + pad) {
      continue;
    }
    const dist = Math.hypot(floor.x - item.x, floor.y - item.y);
    if (!best || dist < best.dist) best = { id: item.id, dist };
  }
  return best?.id ?? null;
}

export function disposeObject(root: THREE.Object3D): void {
  const recycled=new Set<THREE.Texture>();
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh instanceof THREE.InstancedMesh) mesh.dispose();
    if (mesh.geometry) mesh.geometry.dispose();
    const material = mesh.material;
    if (Array.isArray(material)) material.forEach((entry) => entry.dispose());
    else if (material) {
      const mapped = material as THREE.MeshStandardMaterial;
      for (const texture of [mapped.map, mapped.emissiveMap, mapped.alphaMap, mapped.normalMap, mapped.roughnessMap]) {
        if (texture && texture.userData?.shared !== true && !recycled.has(texture)) {
          recycled.add(texture);
          texture.dispose();
        }
      }
      material.dispose();
    }
  });
}
