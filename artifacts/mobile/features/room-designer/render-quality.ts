import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export function environmentLevel(mobile: boolean, evening: boolean) {
  return evening ? 0.035 : mobile ? 0.28 : 0.4;
}

export function applyRoomEnvironment(renderer: THREE.WebGLRenderer, scene: THREE.Scene, mobile: boolean): void {
  const caps = renderer.capabilities;
  // expo-gl on Android is often WebGL1. Keep colour management when the context can do it.
  renderer.outputColorSpace = caps.isWebGL2 || renderer.getContext().getExtension('EXT_sRGB') ? THREE.SRGBColorSpace : THREE.LinearSRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = mobile ? 0.82 : 0.88;
  scene.environmentIntensity = environmentLevel(mobile, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = mobile || !caps.isWebGL2 ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    pmrem.dispose();
  } catch {
    scene.environment = null;
  }
}

function isPowerOfTwo(value: number): boolean {
  return value > 0 && (value & (value - 1)) === 0;
}

function supportsNpot(renderer: THREE.WebGLRenderer): boolean {
  if (renderer.capabilities.isWebGL2) return true;
  try {
    return Boolean(renderer.getContext().getExtension('OES_texture_npot'));
  } catch {
    return false;
  }
}

/** Clamp shared texture anisotropy to what this context actually supports. */
export function fitTexturesToRenderer(root: THREE.Object3D, renderer: THREE.WebGLRenderer): void {
  const maxAnisotropy = Math.max(1, renderer.capabilities.getMaxAnisotropy());
  const webgl2 = renderer.capabilities.isWebGL2;
  const npot = supportsNpot(renderer);
  root.traverse((node) => {
    const material = (node as THREE.Mesh).material;
    const materials = Array.isArray(material) ? material : material ? [material] : [];
    for (const entry of materials) {
      const map = (entry as THREE.MeshStandardMaterial).map;
      if (!map) continue;
      map.anisotropy = Math.min(map.anisotropy || 1, maxAnisotropy);
      if (renderer.outputColorSpace !== THREE.SRGBColorSpace) map.colorSpace = THREE.NoColorSpace;
      const image = map.image as { width?: number; height?: number } | undefined;
      const width = image?.width ?? 0;
      const height = image?.height ?? 0;
      // WebGL1 rejects mipmaps and repeating wraps on non-power-of-two images unless NPOT is present.
      if (!webgl2 && width > 0 && height > 0 && (!isPowerOfTwo(width) || !isPowerOfTwo(height))) {
        map.generateMipmaps = false;
        map.minFilter = THREE.LinearFilter;
        map.magFilter = THREE.LinearFilter;
        if (!npot) {
          map.wrapS = THREE.ClampToEdgeWrapping;
          map.wrapT = THREE.ClampToEdgeWrapping;
        }
        map.needsUpdate = true;
      }
    }
  });
}
