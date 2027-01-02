import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createArrangement } from './templates';
import { buildThreeRoom } from './three-builder';

describe('stage 4 graphics', () => {
  it('dims evening light, darkens windows and drops a lamp pool when that lamp is off', () => {
    const living = createArrangement('modern-living');
    const evening = buildThreeRoom({ ...living, lightingMood: 'evening' }, 'interior');
    const hemi = evening.getObjectByName('hemi') as THREE.HemisphereLight;
    expect(hemi.intensity).toBeGreaterThan(0.036);
    expect(hemi.intensity).toBeLessThan(0.22);
    const window = living.openings.find((opening) => opening.kind === 'window')!;
    const glass = evening.getObjectByName(window.id)?.getObjectByName('glazing') as THREE.Mesh;
    expect((glass.material as THREE.MeshStandardMaterial).color.getHexString()).toBe('1e3a5f');
    expect(evening.getObjectByName(window.id)?.getObjectByName('sill-inside')).toBeTruthy();
    expect(evening.getObjectByName(window.id)?.getObjectByName('sill-outside')).toBeTruthy();
    expect(evening.getObjectByName(window.id)?.getObjectByName('sky-reflection')).toBeTruthy();

    const floorLamp = living.items.find((item) => item.kind === 'floor-lamp')!;
    expect(evening.getObjectByName(`lamp-pool-${floorLamp.id}`)).toBeTruthy();
    expect(evening.getObjectByName(`lamp-wall-${floorLamp.id}`)).toBeTruthy();
    const shade = evening.getObjectByName(`item-${floorLamp.id}`)?.getObjectByName('lamp-shade') as THREE.Mesh;
    expect((shade.material as THREE.MeshStandardMaterial).emissiveIntensity).toBeGreaterThan(1);

    const off = buildThreeRoom(
      {
        ...living,
        lightingMood: 'evening',
        items: living.items.map((item) => (item.id === floorLamp.id ? { ...item, lightOff: true } : item)),
      },
      'interior'
    );
    expect(off.getObjectByName(`lamp-pool-${floorLamp.id}`)).toBeFalsy();
    expect(off.getObjectByName(`lamp-wall-${floorLamp.id}`)).toBeFalsy();
    expect(off.getObjectByName(`lamp-light-${floorLamp.id}`)).toBeFalsy();
    const darkShade = off.getObjectByName(`item-${floorLamp.id}`)?.getObjectByName('lamp-shade') as THREE.Mesh;
    expect((darkShade.material as THREE.MeshStandardMaterial).emissiveIntensity).toBe(0);
  });

  it('builds a chimney hood, fridge split, fabric rug, bevel plates and a bathroom gap shadow', () => {
    const kitchen = createArrangement('l-kitchen');
    const kitchenRoot = buildThreeRoom(kitchen, 'interior');
    const hood = kitchen.items.find((item) => item.kind === 'range-hood')!;
    const fridge = kitchen.items.find((item) => item.kind === 'fridge')!;
    expect(kitchenRoot.getObjectByName(`item-${hood.id}`)?.getObjectByName('hood-canopy')).toBeTruthy();
    expect(kitchenRoot.getObjectByName(`item-${hood.id}`)?.getObjectByName('hood-chimney')).toBeTruthy();
    expect(kitchenRoot.getObjectByName(`item-${fridge.id}`)?.getObjectByName('fridge-split')).toBeTruthy();
    expect(kitchenRoot.getObjectByName(`item-${fridge.id}`)?.getObjectByName('fridge-handle')).toBeTruthy();
    expect(kitchenRoot.children.some((child) => child.name.startsWith('backsplash-'))).toBe(true);

    const living = createArrangement('modern-living');
    const livingRoot = buildThreeRoom(living, 'interior');
    const rug = living.items.find((item) => item.kind === 'rug')!;
    const fabric = livingRoot.getObjectByName(`item-${rug.id}`)?.getObjectByName('rug-fabric') as THREE.Mesh;
    expect(fabric).toBeTruthy();
    expect((fabric.material as THREE.MeshStandardMaterial).map).toBeTruthy();
    const sofa = living.items.find((item) => item.kind === 'sofa')!;
    expect(livingRoot.getObjectByName(`item-${sofa.id}`)?.getObjectByName('cushion-seam')).toBeTruthy();
    const outlet = living.items.find((item) => item.kind === 'outlet')!;
    expect(livingRoot.getObjectByName(`item-${outlet.id}`)?.getObjectByName('outlet-plate')).toBeTruthy();

    const bath = createArrangement('functional-bath');
    const bathRoot = buildThreeRoom(bath, 'interior');
    expect(bathRoot.getObjectByName('fixture-gap-shadow')).toBeTruthy();
    const shower = bath.items.find((item) => item.kind === 'shower')!;
    expect(bathRoot.getObjectByName(`item-${shower.id}`)).toBeTruthy();
    const radiator = bath.items.find((item) => item.kind === 'towel-radiator')!;
    expect(bathRoot.getObjectByName(`item-${radiator.id}`)?.getObjectByName('towel-bar')).toBeTruthy();
  });
});
