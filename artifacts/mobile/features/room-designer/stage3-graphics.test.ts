import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createArrangement } from './templates';
import { buildThreeRoom } from './three-builder';
import { collidingIds, findClearanceIssues } from './geometry';

function named(root: THREE.Object3D, name: string) {
  const found: THREE.Object3D[] = [];
  root.traverse((obj) => {
    if (obj.name === name) found.push(obj);
  });
  return found;
}

describe('stage 3 graphics', () => {
  it('builds a recessed washbasin, tapered toilet, mirror and towel bars', () => {
    const design = createArrangement('functional-bath');
    const root = buildThreeRoom(design, 'interior');
    const basin = design.items.find((item) => item.kind === 'washbasin')!;
    const toilet = design.items.find((item) => item.kind === 'toilet')!;
    const mirror = design.items.find((item) => item.kind === 'mirror')!;
    const radiator = design.items.find((item) => item.kind === 'towel-radiator')!;

    const bowl = root.getObjectByName(`item-${basin.id}`)?.getObjectByName('basin-bowl') as THREE.Mesh;
    expect(bowl).toBeTruthy();
    bowl.geometry.computeBoundingBox();
    const bowlSize = bowl.geometry.boundingBox!.getSize(new THREE.Vector3());
    expect(bowlSize.y).toBeGreaterThan(0.1);
    expect(root.getObjectByName(`item-${basin.id}`)?.getObjectByName('basin-drain')).toBeTruthy();
    expect(root.getObjectByName(`item-${basin.id}`)?.getObjectByName('basin-faucet')).toBeTruthy();
    expect(root.getObjectByName(`item-${basin.id}`)?.getObjectByName('basin-pedestal')).toBeTruthy();

    const toiletBowl = root.getObjectByName(`item-${toilet.id}`)?.getObjectByName('toilet-bowl') as THREE.Mesh;
    expect(toiletBowl).toBeTruthy();
    const positions = toiletBowl.geometry.getAttribute('position');
    let minR = Infinity;
    let maxR = 0;
    for (let i = 0; i < positions.count; i++) {
      const radius = Math.hypot(positions.getX(i), positions.getZ(i));
      minR = Math.min(minR, radius);
      maxR = Math.max(maxR, radius);
    }
    expect(maxR - minR).toBeGreaterThan(0.08);

    expect(root.getObjectByName(`item-${mirror.id}`)?.getObjectByName('mirror-glass')).toBeTruthy();
    expect(named(root.getObjectByName(`item-${radiator.id}`)!, 'towel-bar').length).toBeGreaterThan(4);
  });

  it('builds a kitchen hob, recessed sink, oven glass, wall cabinet, backsplash and wood table', () => {
    const design = createArrangement('l-kitchen');
    const root = buildThreeRoom(design, 'interior');
    const cook = design.items.find((item) => item.kind === 'kitchen-counter' && item.variant === 'cook')!;
    const table = design.items.find((item) => item.kind === 'dining-table')!;
    const cabinet = design.items.find((item) => item.kind === 'wall-cabinet')!;
    const cookMesh = root.getObjectByName(`item-${cook.id}`)!;

    expect(cookMesh.getObjectByName('counter-hob')).toBeTruthy();
    expect(cookMesh.getObjectByName('counter-sink')).toBeTruthy();
    expect(cookMesh.getObjectByName('counter-drain')).toBeTruthy();
    expect(cookMesh.getObjectByName('counter-oven')).toBeTruthy();
    expect(cookMesh.getObjectByName('oven-glass')).toBeTruthy();
    expect(root.getObjectByName(`item-${cabinet.id}`)).toBeTruthy();
    expect(root.getObjectByName(`item-${table.id}`)?.getObjectByName('table-top')).toBeTruthy();
    expect(root.getObjectByName(`item-${table.id}`)?.getObjectByName('table-edge')).toBeTruthy();
    const top = root.getObjectByName(`item-${table.id}`)?.getObjectByName('table-top') as THREE.Mesh;
    expect((top.material as THREE.MeshStandardMaterial).map).toBeTruthy();
    expect(root.children.some((child) => child.name.startsWith('backsplash-'))).toBe(true);
  });

  it('adds corner shading, window daylight, evening lamps and a door rose with trim', () => {
    const living = createArrangement('modern-living');
    const day = buildThreeRoom({ ...living, lightingMood: 'day' }, 'interior');
    expect(day.getObjectByName('ao-north')).toBeTruthy();
    expect(day.getObjectByName('ao-west')).toBeTruthy();
    expect(day.children.some((child) => child.name.startsWith('window-light-'))).toBe(true);

    const evening = buildThreeRoom({ ...living, lightingMood: 'evening' }, 'interior');
    const lamps = evening.children.filter((child) => child.name.startsWith('lamp-light-')) as THREE.PointLight[];
    expect(lamps.length).toBeGreaterThan(0);
    expect(lamps.every((lamp) => lamp.color.getHexString() === 'ffd7a1')).toBe(true);
    expect(evening.children.some((child) => child.name.startsWith('window-light-'))).toBe(false);

    const door = living.openings.find((opening) => opening.kind === 'door')!;
    const doorRoot = day.getObjectByName(door.id)!;
    expect(doorRoot.getObjectByName('door-rose')).toBeTruthy();
    expect(doorRoot.getObjectByName('door-trim')).toBeTruthy();
  });

  it('keeps the kitchen template clear after the Codex layout fix', () => {
    const design = createArrangement('l-kitchen');
    expect(findClearanceIssues(design)).toEqual([]);
    expect([...collidingIds(design.items, design.heightM)]).toEqual([]);
  });
});
