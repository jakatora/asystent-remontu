import * as THREE from 'three';
import { mainImage } from './mural-layout';
import { readPixels } from './mural-pixels';

// Cache only small pixel buffers. Each scene owns its GPU textures and disposes them on rebuild.
const photos = new Map<string, ReturnType<typeof readPixels>>();
export function loadMuralPhotos(root: THREE.Object3D, refresh?: () => void) {
  const targets = new Set<THREE.MeshStandardMaterial>();
  root.traverse((node) => {
    const material = (node as THREE.Mesh).material;
    if (material instanceof THREE.MeshStandardMaterial && mainImage(material.userData.muralPhoto))
      targets.add(material);
  });
  for (const mat of targets) {
    const url = mat.userData.muralPhoto as string;
    let task = photos.get(url);
    if (!task) {
      task = readPixels(url);
      if (photos.size >= 6) photos.delete(photos.keys().next().value!);
      photos.set(url, task);
    }
    task
      .then(({ data, width, height }) => {
        if (!root.parent || mat.map) return;
        const tex = new THREE.DataTexture(data, width, height);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.magFilter = THREE.LinearFilter;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.generateMipmaps = true;
        tex.needsUpdate = true;
        mat.map = tex;
        mat.color.set('#ffffff');
        mat.needsUpdate = true;
        refresh?.();
      })
      .catch(() => {
        if (photos.get(url) === task) photos.delete(url);
      });
  }
}
