import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createArrangement } from './templates';
import { buildThreeRoom, disposeObject } from './three-builder';
import { fitTopPlanMarks, topPlanFrame } from './top-plan';
import { topPlanContentShift } from './camera';

describe('stage 20 top plan', () => {
  it('turns off sideways light shadows and draws kitchen counters, fridge and inset symbols', () => {
    const kitchen = createArrangement('l-kitchen');
    const root = buildThreeRoom(kitchen, 'top');
    const sun = root.getObjectByName('sun') as THREE.DirectionalLight | undefined;
    expect(sun?.castShadow).toBe(false);
    expect(root.getObjectByName('top-plan-counter')).toBeTruthy();
    expect(root.getObjectByName('top-plan-counter-outline')).toBeTruthy();
    expect(root.getObjectByName('top-plan-sink')).toBeTruthy();
    expect(root.getObjectByName('top-plan-hob')).toBeTruthy();
    expect(root.getObjectByName('top-plan-fridge-label')?.userData.label).toBe('LOD');
    expect(root.getObjectByName('top-plan-fridge-swing')).toBeTruthy();
    const floor = root.getObjectByName('floor') as THREE.Mesh;
    expect((floor.material as THREE.MeshStandardMaterial).color.getHexString()).toBe(kitchen.floorColor.replace('#', '').toLowerCase());
    expect(root.getObjectByName('floor-tiles')?.visible).toBe(false);
    const iso = buildThreeRoom(kitchen, 'isometric');
    expect(iso.getObjectByName('floor-tiles')?.visible).toBe(true);
    disposeObject(iso);
    const outlet = kitchen.items.find((item) => item.kind === 'outlet')!;
    const mark = root.getObjectByName('top-plan-outlet');
    expect(mark).toBeTruthy();
    expect(Math.min(mark!.position.x, kitchen.lengthM - mark!.position.x, mark!.position.z, kitchen.widthM - mark!.position.z)).toBeGreaterThan(0.12);
    expect(outlet.x < 0.2 || outlet.y < 0.2 || outlet.x > kitchen.lengthM - 0.2 || outlet.y > kitchen.widthM - 0.2).toBe(true);
    disposeObject(root);
  });

  it('keeps dimension labels at least 12 px on a short canvas', () => {
    const living = createArrangement('modern-living');
    const root = buildThreeRoom(living, 'top');
    fitTopPlanMarks(root, 280, 2.05);
    const label = root.getObjectByName('top-plan-dimension') as THREE.Sprite;
    const ppm = 280 / (2 * 2.05);
    // The sprite includes padding, so 24 px of quad keeps the Inter glyphs at least 12 px.
    expect(label.scale.y * ppm).toBeGreaterThanOrEqual(24);
    const line = root.getObjectByName('top-plan-dim-line') as THREE.Mesh;
    expect((Number(line.userData.baseStroke) || 0.012) * line.scale.z * ppm).toBeGreaterThanOrEqual(2);
    disposeObject(root);
  });

  it('keeps the scaled width label inside a phone top frame', () => {
    const living = createArrangement('modern-living');
    const frame = topPlanFrame(living, 370 / 389, 1, 389);
    const ppm = 389 / (2 * frame.halfH);
    const labelH = Math.max(0.2, 24 / ppm);
    const labelW = labelH * 3.4;
    const shift = topPlanContentShift(living);
    const labelRight = living.lengthM + 0.05 + 0.24 + 0.1 + labelW;
    const cameraRight = living.lengthM / 2 + shift.x + frame.halfW;
    expect(labelRight).toBeLessThan(cameraRight - 0.02);
  });
});
