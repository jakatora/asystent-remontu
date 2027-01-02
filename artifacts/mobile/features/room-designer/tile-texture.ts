import * as THREE from 'three';
import { tilePeriod, type TileSurface } from './tile-photo';
import { readTilePixels } from './tile-pixels';

const photos = new Map<string, ReturnType<typeof readTilePixels>>();
export function loadTilePhotos(root: THREE.Object3D, refresh?: () => void) {
  const targets = new Map<string, { surface: TileSurface; materials: Set<THREE.MeshStandardMaterial> }>();
  root.traverse((node) => {
    const material = (node as THREE.Mesh).material;
    if (!(material instanceof THREE.MeshStandardMaterial)) return;
    const surface = material.userData.tilePhoto as TileSurface | undefined;
    if (!surface) return;
    const key = JSON.stringify(surface);
    const batch = targets.get(key) ?? { surface, materials: new Set<THREE.MeshStandardMaterial>() };
    batch.materials.add(material);
    targets.set(key, batch);
  });
  for (const { surface, materials } of targets.values()) {
    const url = surface.url;
    let pending = photos.get(url);
    if (!pending) {
      pending = readTilePixels(url);
      if (photos.size >= 6) photos.delete(photos.keys().next().value!);
      photos.set(url, pending);
    }
    pending
      .then((pixels) => {
        if (!root.parent) return;
        const { data, width, height, repeatX, repeatY, offsetX, offsetY } = tilePeriod(surface, pixels);
        const tex = new THREE.DataTexture(data, width, height);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repeatX, repeatY);
        tex.offset.set(offsetX, offsetY);
        tex.magFilter = THREE.LinearFilter;
        // Dark glossy photos keep a sharper joint. Full mip blur turns a light grout line into the black face.
        const darkJoint = surface.grout.toUpperCase() === '#C5CDD4';
        tex.minFilter = darkJoint ? THREE.LinearMipmapNearestFilter : THREE.LinearMipmapLinearFilter;
        tex.generateMipmaps = true;
        if (darkJoint) tex.anisotropy = 4;
        tex.needsUpdate = true;
        for (const mat of materials) {
          mat.map = tex;
          mat.color.set('#ffffff');
          mat.needsUpdate = true;
        }
        refresh?.();
      })
      .catch(() => {
        // Keep the procedural finish when offline or the CDN rejects a request.
        if (photos.get(url) === pending) photos.delete(url);
      });
  }
}
