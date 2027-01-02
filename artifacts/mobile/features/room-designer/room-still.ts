import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export const ROOM_STILL_SCALE = 2;
export const ROOM_STILL_SHADOW_MAP = 4096;
/** Still-only grade. Live view keeps the interactive exposure and shadow radius. */
export const ROOM_STILL_EXPOSURE = 1.05;
export const ROOM_STILL_VIGNETTE = 0.22;
export const ROOM_STILL_SHADOW_RADIUS = 4;

export interface RoomStillRequest {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.Camera;
  readonly root: THREE.Object3D;
  readonly width: number;
  readonly height: number;
}

function hideStillUi(root: THREE.Object3D): () => void {
  const hidden: THREE.Object3D[] = [];
  root.traverse((node) => {
    if ((node.name === 'selection-outline' || node.name === 'selection-ring') && node.visible) {
      node.visible = false;
      hidden.push(node);
    }
  });
  return () => {
    for (const node of hidden) node.visible = true;
  };
}

function boostShadowMaps(root: THREE.Object3D, size: number): () => void {
  const previous: Array<{ shadow: THREE.LightShadow; size: number; radius: number }> = [];
  root.traverse((node) => {
    const light = node as THREE.Light;
    if (!light.castShadow || !light.shadow) return;
    previous.push({ shadow: light.shadow, size: light.shadow.mapSize.x, radius: light.shadow.radius });
    light.shadow.mapSize.set(size, size);
    // Wider PCF kernel. A full PCSS blocker search is too costly for the phone still path.
    light.shadow.radius = ROOM_STILL_SHADOW_RADIUS;
    light.shadow.map?.dispose();
    light.shadow.map = null;
  });
  return () => {
    for (const entry of previous) {
      entry.shadow.mapSize.set(entry.size, entry.size);
      entry.shadow.radius = entry.radius;
      entry.shadow.map?.dispose();
      entry.shadow.map = null;
    }
  };
}

function biasWoodMips(root: THREE.Object3D): () => void {
  const previous: Array<{ texture: THREE.Texture; anisotropy: number }> = [];
  root.traverse((node) => {
    const mesh = node as THREE.Mesh;
    const material = mesh.material;
    const list = Array.isArray(material) ? material : material ? [material] : [];
    for (const entry of list) {
      const map = (entry as THREE.MeshStandardMaterial).map;
      if (!map?.userData.woodFloor) continue;
      previous.push({ texture: map, anisotropy: map.anisotropy });
      // Keep the live mip bias. Dropping to 2 darkened the board seams into stripes.
      map.anisotropy = Math.min(map.anisotropy, 4);
      map.needsUpdate = true;
    }
  });
  return () => {
    for (const entry of previous) {
      entry.texture.anisotropy = entry.anisotropy;
      entry.texture.needsUpdate = true;
    }
  };
}

/** Slight exposure lift and a soft corner falloff, applied only to the still pixels. */
export function applyStillGrade(width: number, height: number, rgba: Uint8Array | Uint8ClampedArray): void {
  const cx = (width - 1) / 2;
  const cy = (height - 1) / 2;
  const maxR = Math.hypot(cx, cy) || 1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const r = Math.hypot(x - cx, y - cy) / maxR;
      const vignette = 1 - ROOM_STILL_VIGNETTE * r * r;
      const gain = ROOM_STILL_EXPOSURE * vignette;
      rgba[i] = Math.max(0, Math.min(255, Math.round(rgba[i] * gain)));
      rgba[i + 1] = Math.max(0, Math.min(255, Math.round(rgba[i + 1] * gain)));
      rgba[i + 2] = Math.max(0, Math.min(255, Math.round(rgba[i + 2] * gain)));
    }
  }
}

function gradeWebCanvas(source: HTMLCanvasElement): string {
  const canvas = document.createElement('canvas');
  canvas.width = source.width;
  canvas.height = source.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return source.toDataURL('image/png');
  ctx.drawImage(source, 0, 0);
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  applyStillGrade(canvas.width, canvas.height, image.data);
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL('image/png');
}

/**
 * High-quality still of the current view.
 * Web draws a 2× antialiased offscreen frame. Android renders the same 2× frame
 * into a target, then the caller can fall back to a live GL snapshot.
 * The realism preset stays in this helper: higher shadow maps, softer PCF, mip
 * bias on wood, then a light exposure and vignette. Live frames are unchanged.
 */
export function prepareRoomStill(root: THREE.Object3D): () => void {
  const restoreUi = hideStillUi(root);
  const restoreShadows = boostShadowMaps(root, ROOM_STILL_SHADOW_MAP);
  const restoreWood = biasWoodMips(root);
  return () => {
    restoreWood();
    restoreShadows();
    restoreUi();
  };
}

function stillSize(width: number, height: number): { width: number; height: number } {
  return {
    width: Math.max(1, Math.round(width * ROOM_STILL_SCALE)),
    height: Math.max(1, Math.round(height * ROOM_STILL_SCALE)),
  };
}

export function renderWebRoomStill(request: RoomStillRequest): string {
  const restore = prepareRoomStill(request.root);
  const canvas = document.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
  });
  try {
    const size = stillSize(request.width, request.height);
    renderer.setPixelRatio(1);
    renderer.setSize(size.width, size.height, false);
    renderer.outputColorSpace = request.renderer.outputColorSpace;
    renderer.toneMapping = request.renderer.toneMapping;
    renderer.toneMappingExposure = request.renderer.toneMappingExposure;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const clear = request.renderer.getClearColor(new THREE.Color());
    renderer.setClearColor(clear, 1);
    // The live PMREM map belongs to the other WebGL context. Without a fresh
    // environment, chrome towel rails render as thick black bars in the still.
    const previousEnv = request.scene.environment;
    const previousIntensity = request.scene.environmentIntensity;
    let stillEnv: THREE.Texture | null = null;
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      stillEnv = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      request.scene.environment = stillEnv;
      pmrem.dispose();
      renderer.render(request.scene, request.camera);
    } finally {
      request.scene.environment = previousEnv;
      request.scene.environmentIntensity = previousIntensity;
      stillEnv?.dispose();
    }
    return gradeWebCanvas(canvas);
  } finally {
    renderer.dispose();
    restore();
  }
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function adler32(bytes: Uint8Array): number {
  let a = 1;
  let b = 0;
  for (let i = 0; i < bytes.length; i++) {
    a = (a + bytes[i]) % 65521;
    b = (b + a) % 65521;
  }
  return ((b << 16) | a) >>> 0;
}

function u32(value: number): Uint8Array {
  return new Uint8Array([(value >>> 24) & 255, (value >>> 16) & 255, (value >>> 8) & 255, value & 255]);
}

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const name = new Uint8Array([type.charCodeAt(0), type.charCodeAt(1), type.charCodeAt(2), type.charCodeAt(3)]);
  const body = new Uint8Array(name.length + data.length);
  body.set(name, 0);
  body.set(data, name.length);
  const chunk = new Uint8Array(8 + data.length + 4);
  chunk.set(u32(data.length), 0);
  chunk.set(body, 4);
  chunk.set(u32(crc32(body)), 8 + data.length);
  return chunk;
}

function deflateStore(raw: Uint8Array): Uint8Array {
  const blocks: number[] = [0x78, 0x01];
  for (let offset = 0; offset < raw.length; ) {
    const size = Math.min(65535, raw.length - offset);
    const last = offset + size >= raw.length ? 1 : 0;
    blocks.push(last, size & 255, (size >>> 8) & 255, ~size & 255, (~size >>> 8) & 255);
    for (let i = 0; i < size; i++) blocks.push(raw[offset + i]);
    offset += size;
  }
  const checksum = adler32(raw);
  blocks.push((checksum >>> 24) & 255, (checksum >>> 16) & 255, (checksum >>> 8) & 255, checksum & 255);
  return new Uint8Array(blocks);
}

function bytesToBase64(bytes: Uint8Array): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    const triple = (a << 16) | (b << 8) | c;
    out += alphabet[(triple >>> 18) & 63];
    out += alphabet[(triple >>> 12) & 63];
    out += i + 1 < bytes.length ? alphabet[(triple >>> 6) & 63] : '=';
    out += i + 2 < bytes.length ? alphabet[triple & 63] : '=';
  }
  return out;
}

/** Uncompressed PNG so Android can return a data URI without a DOM canvas. */
export function rgbaToPngDataUri(width: number, height: number, rgba: Uint8Array): string {
  const stride = width * 4;
  const raw = new Uint8Array((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    raw.set(rgba.subarray(y * stride, y * stride + stride), y * (stride + 1) + 1);
  }
  const ihdr = new Uint8Array(13);
  ihdr.set(u32(width), 0);
  ihdr.set(u32(height), 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const signature = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const parts = [signature, pngChunk('IHDR', ihdr), pngChunk('IDAT', deflateStore(raw)), pngChunk('IEND', new Uint8Array())];
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const png = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    png.set(part, offset);
    offset += part.length;
  }
  return `data:image/png;base64,${bytesToBase64(png)}`;
}

export function renderOffscreenRoomStill(request: RoomStillRequest): string {
  const restore = prepareRoomStill(request.root);
  const size = stillSize(request.width, request.height);
  const target = new THREE.WebGLRenderTarget(size.width, size.height, {
    samples: 4,
    colorSpace: request.renderer.outputColorSpace,
  });
  const previous = request.renderer.getRenderTarget();
  const previousShadow = request.renderer.shadowMap.type;
  try {
    request.renderer.shadowMap.enabled = true;
    request.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    request.renderer.setRenderTarget(target);
    request.renderer.render(request.scene, request.camera);
    const pixels = new Uint8Array(size.width * size.height * 4);
    request.renderer.readRenderTargetPixels(target, 0, 0, size.width, size.height, pixels);
    const flipped = new Uint8Array(pixels.length);
    const stride = size.width * 4;
    for (let y = 0; y < size.height; y++) {
      const src = (size.height - 1 - y) * stride;
      flipped.set(pixels.subarray(src, src + stride), y * stride);
    }
    applyStillGrade(size.width, size.height, flipped);
    return rgbaToPngDataUri(size.width, size.height, flipped);
  } finally {
    request.renderer.setRenderTarget(previous);
    request.renderer.shadowMap.type = previousShadow;
    target.dispose();
    restore();
  }
}
