import { describe, expect, it } from 'vitest';
import { collidingIds } from './geometry';
import { ARRANGEMENT_TEMPLATES, createArrangement } from './templates';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { buildThreeRoom, pickItemId } from './three-builder';
import { createFloorTexture } from './textures';
import * as THREE from 'three';

describe('gotowe aranżacje', () => {
  it('creates four furnished rooms without collisions', () => {
    expect(ARRANGEMENT_TEMPLATES).toHaveLength(4);
    for (const template of ARRANGEMENT_TEMPLATES) {
      const design = createArrangement(template.id);
      expect(design.items.length).toBeGreaterThan(3);
      expect(design.name).toBe(template.namePl);
      expect(collidingIds(design.items).size, template.id).toBe(0);
    }
  });
});

describe('3D selection and materials', () => {
  it('rotates furniture by 15 degrees and recolors it', () => {
    let state = createEditorState(createArrangement('modern-living'));
    const sofa = currentDesign(state).items.find((item) => item.kind === 'sofa');
    expect(sofa).toBeTruthy();
    state = reduceEditor(state, { type: 'rotateItem', id: sofa!.id, stepDeg: 15 });
    expect(currentDesign(state).items.find((item) => item.id === sofa!.id)?.rotationDeg).toBe((sofa!.rotationDeg + 15) % 360);
    state = reduceEditor(state, { type: 'recolorItem', id: sofa!.id, color: '#0F766E' });
    expect(currentDesign(state).items.find((item) => item.id === sofa!.id)?.color).toBe('#0F766E');
  });

  it('builds detailed openings and can pick a furniture item from the scene', () => {
    const design = createArrangement('modern-living');
    const root = buildThreeRoom(design, 'isometric');
    expect(root.getObjectByName('crown-north') || root.getObjectByName('crown-south')).toBeTruthy();
    expect(root.getObjectByName(design.openings[0].id)?.children.length).toBeGreaterThan(1);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);
    camera.position.set(design.lengthM / 2, 6, design.widthM / 2 + 0.01);
    camera.lookAt(design.lengthM / 2, 0, design.widthM / 2);
    camera.updateMatrixWorld(true);
    root.updateMatrixWorld(true);
    const sofa = design.items.find((item) => item.kind === 'sofa')!;
    const projected = new THREE.Vector3(sofa.x, 0.45, sofa.y).project(camera);
    const picked = pickItemId(root, camera, projected.x, projected.y);
    expect(picked).toBe(sofa.id);
  });

  it('creates a floor texture only when a canvas is available', () => {
    const texture = createFloorTexture('oak-panels', '#C4A574', 5, 4);
    if (typeof document === 'undefined') expect(texture).toBeNull();
    else expect(texture).toBeTruthy();
  });
});
