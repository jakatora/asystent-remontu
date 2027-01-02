import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createArrangement } from './templates';
import { buildThreeRoom, disposeObject } from './three-builder';
import { rugFabricTexture, upholsteryTexture } from './fabric-textures';

function rugMap(root: THREE.Object3D, rugId: string) {
  const fabric = root.getObjectByName(`item-${rugId}`)?.getObjectByName('rug-fabric') as THREE.Mesh;
  return (fabric.material as THREE.MeshStandardMaterial).map;
}

describe('stage 5 graphics', () => {
  it('keeps the rug on the shared fabric map in day, evening, iso and interior', () => {
    const living = createArrangement('modern-living');
    const rug = living.items.find((item) => item.kind === 'rug')!;
    for (const mood of ['day', 'evening'] as const) {
      for (const preset of ['isometric', 'interior'] as const) {
        const root = buildThreeRoom({ ...living, lightingMood: mood }, preset);
        const map = rugMap(root, rug.id);
        expect(map).toBe(rugFabricTexture());
        expect(map?.userData.shared).toBe(true);
        disposeObject(root);
      }
    }
  });

  it('lights evening shades from the inside and leaves a switched-off shade dark', () => {
    const living = createArrangement('modern-living');
    const evening = buildThreeRoom({ ...living, lightingMood: 'evening' }, 'interior');
    const floorLamp = living.items.find((item) => item.kind === 'floor-lamp')!;
    const lamp = evening.getObjectByName(`item-${floorLamp.id}`)!;
    expect(lamp.getObjectByName('lamp-shade-glow')).toBeTruthy();
    expect(lamp.getObjectByName('lamp-shade-rim')).toBeTruthy();
    const shade = lamp.getObjectByName('lamp-shade') as THREE.Mesh;
    expect((shade.material as THREE.MeshStandardMaterial).emissiveIntensity).toBeGreaterThan(1);

    const off = buildThreeRoom(
      {
        ...living,
        lightingMood: 'evening',
        items: living.items.map((item) => (item.id === floorLamp.id ? { ...item, lightOff: true } : item)),
      },
      'interior'
    );
    const dark = off.getObjectByName(`item-${floorLamp.id}`)!;
    expect(dark.getObjectByName('lamp-shade-glow')).toBeFalsy();
    expect(((dark.getObjectByName('lamp-shade') as THREE.Mesh).material as THREE.MeshStandardMaterial).emissiveIntensity).toBe(0);
  });

  it('gives dining chairs a slim seat, rounded back and thin legs', () => {
    const kitchen = createArrangement('l-kitchen');
    const root = buildThreeRoom(kitchen, 'interior');
    const chair = kitchen.items.find((item) => item.kind === 'chair')!;
    const model = root.getObjectByName(`item-${chair.id}`)!;
    const seat = model.getObjectByName('chair-seat') as THREE.Mesh;
    const back = model.getObjectByName('chair-back') as THREE.Mesh;
    const leg = model.getObjectByName('chair-leg') as THREE.Mesh;
    seat.geometry.computeBoundingBox();
    leg.geometry.computeBoundingBox();
    expect(seat.geometry.boundingBox!.max.y - seat.geometry.boundingBox!.min.y).toBeLessThan(0.05);
    expect(back.geometry.type).not.toBe('CylinderGeometry');
    back.geometry.computeBoundingBox();
    const backSize = back.geometry.boundingBox!.getSize(new THREE.Vector3());
    expect(Math.min(backSize.x, backSize.y, backSize.z)).toBeLessThan(0.06);
    expect(Math.max(backSize.x, backSize.y, backSize.z)).toBeGreaterThan(0.2);
    expect(leg.geometry.boundingBox!.max.x - leg.geometry.boundingBox!.min.x).toBeLessThan(0.03);
  });

  it('puts the upholstery weave on the sofa and armchair', () => {
    const living = createArrangement('modern-living');
    const root = buildThreeRoom(living, 'interior');
    const sofa = living.items.find((item) => item.kind === 'sofa')!;
    const armchair = living.items.find((item) => item.kind === 'armchair')!;
    const sofaCloth = root.getObjectByName(`item-${sofa.id}`)?.getObjectByName('cushion') as THREE.Mesh;
    expect((sofaCloth.material as THREE.MeshStandardMaterial).map).toBe(upholsteryTexture());
    let armchairMapped = false;
    root.getObjectByName(`item-${armchair.id}`)?.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh && (mesh.material as THREE.MeshStandardMaterial).map === upholsteryTexture()) armchairMapped = true;
    });
    expect(armchairMapped).toBe(true);
  });

  it('centres the hood on the hob and keeps the wall cabinet clear of it', () => {
    const kitchen = createArrangement('l-kitchen');
    const root = buildThreeRoom(kitchen, 'interior');
    root.updateMatrixWorld(true);
    const hood = kitchen.items.find((item) => item.kind === 'range-hood')!;
    const cabinet = kitchen.items.find((item) => item.kind === 'wall-cabinet')!;
    const cook = kitchen.items.find((item) => item.kind === 'kitchen-counter')!;
    const canopy = root.getObjectByName(`item-${hood.id}`)?.getObjectByName('hood-canopy') as THREE.Mesh;
    const hob = root.getObjectByName(`item-${cook.id}`)?.getObjectByName('counter-hob') as THREE.Mesh;
    const canopyBox = new THREE.Box3().setFromObject(canopy);
    const hobPos = new THREE.Vector3();
    hob.getWorldPosition(hobPos);
    const canopyCenter = canopyBox.getCenter(new THREE.Vector3());
    expect(Math.abs(canopyCenter.x - hobPos.x)).toBeLessThan(0.04);
    const cabinetBox = new THREE.Box3().setFromObject(root.getObjectByName(`item-${cabinet.id}`)!);
    const hoodBox = new THREE.Box3().setFromObject(root.getObjectByName(`item-${hood.id}`)!);
    expect(cabinetBox.intersectsBox(hoodBox)).toBe(false);
  });

  it('reuses fabric textures after a room is disposed', () => {
    const living = createArrangement('modern-living');
    const rug = living.items.find((item) => item.kind === 'rug')!;
    const first = buildThreeRoom(living, 'isometric');
    const map = rugMap(first, rug.id);
    disposeObject(first);
    const second = buildThreeRoom(createArrangement('l-kitchen'), 'isometric');
    disposeObject(second);
    const again = buildThreeRoom(living, 'interior');
    expect(rugMap(again, rug.id)).toBe(map);
    expect(map?.userData.shared).toBe(true);
  });

  it('merges kitchen floor tiles into one static mesh', () => {
    const kitchen = createArrangement('l-kitchen');
    const root = buildThreeRoom(kitchen, 'isometric');
    const tiles = root.getObjectByName('floor-tiles');
    expect(tiles).toBeTruthy();
    let tileMeshes = 0;
    root.traverse((obj) => {
      if (obj.name === 'floor-tiles') tileMeshes += 1;
    });
    expect(tileMeshes).toBe(1);
  });
});
