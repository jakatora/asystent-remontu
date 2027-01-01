import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createArrangement } from './templates';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { createRoomDesign } from './factory';
import { collidingIds, findClearanceIssues, itemOutOfBounds } from './geometry';
import {
  itemHiddenByCutaway,
  kitchenCounterVariant,
  nextKitchenCounterVariant,
  wallForAttachedItem,
} from './placement';
import { cameraForPreset, roomFov, wallsHiddenForCamera } from './camera';
import { buildThreeRoom, updateWallCutaway } from './three-builder';
import { buildSceneGraph } from './scene3d';
import { parseDesign, serializeDesign } from './serialize';

describe('responsive 3D framing', () => {
  it('keeps every corner visible while making use of the available space', () => {
    for (const [lengthM, widthM, heightM] of [
      [5.2, 4, 2.6],
      [2, 2, 2.6],
      [10, 2, 3.8],
      [3.1, 8, 2.5],
    ]) {
      const room = { lengthM, widthM, heightM };
      for (const aspect of [0.44, 1, 1.9]) {
        const { fov, position, target } = cameraForPreset('isometric', room, aspect);
        const camera = new THREE.PerspectiveCamera(roomFov(fov, aspect, 'isometric', room), aspect, 0.1, 100);
        camera.position.set(...position);
        camera.lookAt(...target);
        camera.updateMatrixWorld();
        let coverage = 0;
        for (const x of [0, lengthM])
          for (const y of [0, heightM])
            for (const z of [0, widthM]) {
              const point = new THREE.Vector3(x, y, z).project(camera);
              coverage = Math.max(coverage, Math.abs(point.x), Math.abs(point.y));
            }
        expect(coverage).toBeLessThan(0.96);
        expect(coverage).toBeGreaterThan(0.78);
      }
    }
  });
});

describe('cutaway wall attachments', () => {
  it('maps wall-mounted items to the wall they face and hides them with that wall', () => {
    const living = createArrangement('modern-living');
    const sconce = living.items.find((item) => item.kind === 'wall-light-point')!;
    const tv = living.items.find((item) => item.kind === 'wall-tv')!;
    expect(wallForAttachedItem(sconce)).toBe('east');
    expect(wallForAttachedItem(tv)).toBe('north');
    expect(itemHiddenByCutaway(sconce, ['south', 'east'])).toBe(true);
    expect(itemHiddenByCutaway(tv, ['south', 'east'])).toBe(false);
    expect(itemHiddenByCutaway(living.items.find((item) => item.kind === 'sofa')!, ['south', 'east'])).toBe(false);
  });

  it('hides sconces, sockets, mirrors and switches that sit on cut-away walls', () => {
    for (const id of ['modern-living', 'functional-bath', 'l-kitchen', 'scandi-bedroom'] as const) {
      const design = createArrangement(id);
      const pose = cameraForPreset('isometric', design);
      const hidden = wallsHiddenForCamera(pose.position, design, 'isometric');
      const root = buildThreeRoom(design, 'isometric');
      updateWallCutaway(root, design, pose.position, 'isometric');

      for (const item of design.items) {
        const mesh = root.getObjectByName(`item-${item.id}`);
        if (!mesh) continue;
        if (itemHiddenByCutaway(item, hidden)) {
          expect(mesh.visible, `${id} ${item.kind} on hidden wall`).toBe(false);
        } else {
          expect(mesh.visible, `${id} ${item.kind} stays visible`).toBe(true);
        }
      }

      const graph = buildSceneGraph(design, 'isometric');
      for (const item of design.items) {
        const mesh = graph.meshes.find((entry) => entry.itemId === item.id && entry.role === 'item');
        if (!mesh) continue;
        expect(mesh.visible).toBe(!itemHiddenByCutaway(item, graph.hiddenWalls));
      }
    }
  });

  it('shows wall attachments again in the interior camera', () => {
    const design = createArrangement('scandi-bedroom');
    const mirror = design.items.find((item) => item.kind === 'mirror')!;
    const root = buildThreeRoom(design, 'interior');
    updateWallCutaway(root, design, cameraForPreset('interior', design).position, 'interior');
    expect(root.getObjectByName(`item-${mirror.id}`)?.visible).toBe(true);
  });
});

describe('bathroom 3D fixtures', () => {
  it('builds a washing machine with drum, chrome ring, drawer and dial against a wall', () => {
    const design = createArrangement('functional-bath');
    const washer = design.items.find((item) => item.kind === 'washer')!;
    expect(washer.y).toBeGreaterThan(1.9);
    expect(washer.rotationDeg).toBe(180);
    const door = design.openings.find((opening) => opening.kind === 'door' && opening.wall === 'south')!;
    expect(washer.x - washer.widthM / 2).toBeGreaterThan(door.offsetM + door.widthM);
    expect(collidingIds(design.items).size).toBe(0);
    expect(itemOutOfBounds(design, washer)).toBe(false);
    expect(findClearanceIssues(design).filter((issue) => issue.itemId === washer.id)).toEqual([]);

    const root = buildThreeRoom(design, 'interior');
    const mesh = root.getObjectByName(`item-${washer.id}`)!;
    expect(mesh.getObjectByName('washer-drum')).toBeTruthy();
    expect(mesh.getObjectByName('washer-ring')).toBeTruthy();
    expect(mesh.getObjectByName('washer-drawer')).toBeTruthy();
    expect(mesh.getObjectByName('washer-dial')).toBeTruthy();
  });

  it('builds a translucent glass shower enclosure with a thin frame', () => {
    const design = createArrangement('functional-bath');
    const shower = design.items.find((item) => item.kind === 'shower')!;
    const root = buildThreeRoom(design, 'interior');
    const mesh = root.getObjectByName(`item-${shower.id}`)!;
    const glass = ['shower-glass-west', 'shower-glass-south', 'shower-glass-east'].map(
      (name) => mesh.getObjectByName(name) as THREE.Mesh
    );
    expect(glass.every(Boolean)).toBe(true);
    for (const panel of glass) {
      const material = panel.material as THREE.MeshStandardMaterial;
      expect(material.transparent).toBe(true);
      expect(material.opacity).toBeLessThan(0.35);
    }
  });
});

describe('L-kitchen counter variants', () => {
  it('gives the main run a sink and induction hob and keeps the return as a prep counter', () => {
    const design = createArrangement('l-kitchen');
    const counters = design.items.filter((item) => item.kind === 'kitchen-counter');
    expect(counters).toHaveLength(2);
    expect(kitchenCounterVariant(counters[0], design.items)).toBe('cook');
    expect(kitchenCounterVariant(counters[1], design.items)).toBe('prep');

    const root = buildThreeRoom(design, 'interior');
    const cook = root.getObjectByName(`item-${counters[0].id}`)!;
    const prep = root.getObjectByName(`item-${counters[1].id}`)!;
    expect(cook.getObjectByName('counter-sink')).toBeTruthy();
    expect(cook.getObjectByName('counter-hob')).toBeTruthy();
    expect(prep.getObjectByName('counter-sink')).toBeFalsy();
    expect(prep.getObjectByName('counter-hob')).toBeFalsy();
    expect(prep.getObjectByName('counter-prep')).toBeTruthy();
    expect(cook.children.some((child) => child.position.y > 1.1)).toBe(false);
    expect(prep.children.some((child) => child.position.y > 1.1)).toBe(false);
  });

  it('treats a second catalog counter as a prep run and round-trips the variant', () => {
    let state = createEditorState(createRoomDesign({ roomType: 'kuchnia', withStarterLayout: false }));
    state = reduceEditor(state, { type: 'addItem', kind: 'kitchen-counter' });
    state = reduceEditor(state, { type: 'addItem', kind: 'kitchen-counter' });
    const counters = currentDesign(state).items.filter((item) => item.kind === 'kitchen-counter');
    expect(nextKitchenCounterVariant([])).toBe('cook');
    expect(counters[0].variant).toBe('cook');
    expect(counters[1].variant).toBe('prep');

    const parsed = parseDesign(serializeDesign(currentDesign(state)));
    expect(parsed?.items.filter((item) => item.kind === 'kitchen-counter').map((item) => item.variant)).toEqual([
      'cook',
      'prep',
    ]);
  });

  it('infers cook then prep for older kitchens that have no stored variant', () => {
    const design = createArrangement('l-kitchen');
    const unlabeled = design.items
      .filter((item) => item.kind === 'kitchen-counter')
      .map((item) => ({ ...item, variant: undefined }));
    expect(kitchenCounterVariant(unlabeled[0], unlabeled)).toBe('cook');
    expect(kitchenCounterVariant(unlabeled[1], unlabeled)).toBe('prep');
  });
});
