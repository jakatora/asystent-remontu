import * as THREE from 'three';

const shared = new Map<string, THREE.DataTexture>();

function weaveTexture(key: string, contrast: number, repeatX: number, repeatY: number, threads = 28): THREE.DataTexture {
  const cached = shared.get(key);
  if (cached) return cached;
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const warp = Math.sin((x / size) * Math.PI * threads) * contrast;
      const weft = Math.sin((y / size) * Math.PI * threads) * contrast;
      const cross = ((x + y) % 8 < 2 ? -contrast * 0.35 : contrast * 0.1);
      const nubble = (((x * 13 + y * 7) % 9) - 4) * (contrast * 0.05);
      const tone = Math.max(0, Math.min(255, Math.round(228 + warp + weft + cross + nubble)));
      const i = (y * size + x) * 4;
      data[i] = tone;
      data[i + 1] = tone;
      data[i + 2] = Math.max(0, tone - 4);
      data[i + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  texture.userData.shared = true;
  shared.set(key, texture);
  return texture;
}

/** Stronger cross-weave so a rug reads as fabric beside wood or tile. */
export function rugFabricTexture(): THREE.DataTexture {
  return weaveTexture('rug-fabric', 36, 18, 14);
}

/** Softer weave for sofa and armchair upholstery. */
export function upholsteryTexture(): THREE.DataTexture {
  return weaveTexture('upholstery', 20, 9, 7);
}

/** Fine, low-contrast weave for bedding. The coarser cloth reads as a checker at room scale. */
export function beddingTexture(): THREE.DataTexture {
  return weaveTexture('bedding', 7, 22, 18, 46);
}

let pool: THREE.DataTexture | null = null;

export function sharedLightPoolTexture(): THREE.DataTexture {
  if (pool) return pool;
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  const mid = (size - 1) / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const falloff = Math.max(0, 1 - Math.hypot(x - mid, y - mid) / mid);
      const i = (y * size + x) * 4;
      data[i] = 255;
      data[i + 1] = 214;
      data[i + 2] = 150;
      data[i + 3] = Math.round(falloff * falloff * 210);
    }
  }
  pool = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  pool.needsUpdate = true;
  pool.magFilter = THREE.LinearFilter;
  pool.minFilter = THREE.LinearFilter;
  pool.userData.shared = true;
  return pool;
}
