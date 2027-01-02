import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createArrangement } from './templates';
import { buildThreeRoom, disposeObject } from './three-builder';
import { cameraForPreset, roomFov } from './camera';

function worldPoint(root: THREE.Object3D, itemId: string, name: string) {
  const node = root.getObjectByName(`item-${itemId}`)?.getObjectByName(name);
  const point = new THREE.Vector3();
  node!.getWorldPosition(point);
  return point;
}

describe('stage 11 graphics', () => {
  it('keeps evening plant leaves on a lit material', () => {
    const living = createArrangement('modern-living');
    const plant = living.items.find((item) => item.kind === 'plant')!;
    const root = buildThreeRoom({ ...living, lightingMood: 'evening' }, 'interior');
    const leaf = root.getObjectByName(`item-${plant.id}`)?.getObjectByName('plant-leaf') as THREE.Mesh;
    const material = leaf.material as THREE.MeshStandardMaterial;
    expect(material).toBeInstanceOf(THREE.MeshStandardMaterial);
    expect(material.emissiveIntensity).toBeGreaterThan(0.1);
    expect(material.emissive.getHex()).toBeGreaterThan(0);
    const hemi = root.getObjectByName('hemi') as THREE.HemisphereLight;
    expect(hemi.intensity).toBeGreaterThan(0.18);
    expect(hemi.intensity).toBeLessThan(0.22);
    disposeObject(root);
  });

  it('faces bathroom fixtures toward the wall they stand against', () => {
    const bath = createArrangement('functional-bath');
    const toilet = bath.items.find((item) => item.kind === 'toilet')!;
    const washer = bath.items.find((item) => item.kind === 'washer')!;
    const basin = bath.items.find((item) => item.kind === 'washbasin')!;
    const tub = bath.items.find((item) => item.kind === 'bathtub')!;
    expect(toilet.rotationDeg).toBe(180);
    expect(washer.rotationDeg).toBe(180);
    expect(basin.rotationDeg).toBe(90);
    expect(tub.rotationDeg).toBe(0);
    const root = buildThreeRoom(bath, 'isometric');
    root.updateMatrixWorld(true);
    const tank = worldPoint(root, toilet.id, 'toilet-tank');
    const bowl = worldPoint(root, toilet.id, 'toilet-bowl');
    const drum = worldPoint(root, washer.id, 'washer-drum');
    const tap = worldPoint(root, tub.id, 'tub-tap');
    expect(tank.z).toBeGreaterThan(bowl.z);
    expect(tank.z).toBeGreaterThan(bath.widthM - 0.2);
    expect(drum.z).toBeLessThan(washer.y);
    expect(tap.z).toBeLessThan(tub.y);
    expect(basin.x).toBeLessThan(0.4);
    disposeObject(root);
  });

  it('adds a washer top panel and a kitchen counter back lip', () => {
    const bath = createArrangement('functional-bath');
    const washer = bath.items.find((item) => item.kind === 'washer')!;
    const bathRoot = buildThreeRoom(bath, 'isometric');
    const washerRoot = bathRoot.getObjectByName(`item-${washer.id}`)!;
    expect(washerRoot.getObjectByName('washer-top-controls')).toBeTruthy();
    expect(washerRoot.getObjectByName('washer-top-drawer')).toBeTruthy();
    expect(washerRoot.getObjectByName('washer-top-dial')).toBeTruthy();
    disposeObject(bathRoot);

    const kitchen = createArrangement('l-kitchen');
    const cook = kitchen.items.find((item) => item.kind === 'kitchen-counter' && item.variant === 'cook')!;
    const prep = kitchen.items.find((item) => item.kind === 'kitchen-counter' && item.variant === 'prep')!;
    expect(cook.rotationDeg).toBe(0);
    expect(prep.rotationDeg).toBe(270);
    const kitchenRoot = buildThreeRoom(kitchen, 'isometric');
    kitchenRoot.updateMatrixWorld(true);
    for (const counter of [cook, prep]) {
      const node = kitchenRoot.getObjectByName(`item-${counter.id}`)!;
      expect(node.getObjectByName('counter-back')).toBeTruthy();
      expect(node.getObjectByName('counter-back-inset')).toBeTruthy();
      expect(node.getObjectByName('counter-overhang')).toBeTruthy();
      const front = new THREE.Vector3(0, 0, 1).applyQuaternion(node.quaternion);
      if (counter.variant === 'cook') expect(front.z).toBeGreaterThan(0.9);
      if (counter.variant === 'prep') expect(front.x).toBeLessThan(-0.9);
    }
    disposeObject(kitchenRoot);
  });

  it('fades the ground disc and fills most of a desktop isometric canvas', () => {
    const living = createArrangement('modern-living');
    const root = buildThreeRoom(living, 'isometric');
    const surround = root.getObjectByName('surround') as THREE.Mesh;
    const material = surround.material as THREE.MeshStandardMaterial;
    expect(material.transparent).toBe(true);
    expect(material.opacity).toBeLessThan(0.3);
    expect(surround.receiveShadow).toBe(false);
    const prep = living.items.find((item) => item.kind === 'sofa')!;
    const contact = root.getObjectByName(`contact-${prep.id}`) as THREE.Mesh;
    expect(contact.scale.x).toBeLessThan(prep.widthM * 1.12);
    expect(contact.scale.y).toBeLessThan(prep.depthM * 1.12);
    surround.geometry.computeBoundingSphere();
    expect(surround.geometry.boundingSphere!.radius).toBeLessThan(Math.max(living.lengthM, living.widthM) * 1.1);
    disposeObject(root);

    const aspect = 2.17;
    const pose = cameraForPreset('isometric', living, aspect);
    const camera = new THREE.PerspectiveCamera(roomFov(pose.fov, aspect, 'isometric', living), aspect, 0.1, 100);
    camera.position.set(...pose.position);
    camera.lookAt(...pose.target);
    camera.updateMatrixWorld();
    let minY = 1;
    let maxY = -1;
    let coverage = 0;
    for (const x of [0, living.lengthM])
      for (const y of [0, living.heightM])
        for (const z of [0, living.widthM]) {
          const point = new THREE.Vector3(x, y, z).project(camera);
          minY = Math.min(minY, point.y);
          maxY = Math.max(maxY, point.y);
          coverage = Math.max(coverage, Math.abs(point.x), Math.abs(point.y));
        }
    expect((maxY - minY) / 2).toBeGreaterThan(0.84);
    expect(coverage).toBeLessThan(0.96);
  });
});
