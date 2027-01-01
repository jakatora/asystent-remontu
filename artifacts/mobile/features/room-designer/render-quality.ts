import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export function environmentLevel(mobile: boolean, evening: boolean) {
  return evening ? 0.035 : mobile ? 0.28 : 0.4;
}

export function applyRoomEnvironment(renderer: THREE.WebGLRenderer, scene: THREE.Scene, mobile: boolean): void {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = mobile ? 0.82 : 0.88;
  scene.environmentIntensity = environmentLevel(mobile, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = mobile ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    pmrem.dispose();
  } catch {
    scene.environment = null;
  }
}
