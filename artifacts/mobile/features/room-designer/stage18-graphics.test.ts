import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createArrangement } from './templates';
import { buildThreeRoom, disposeObject } from './three-builder';
import { cameraForPreset, topOrthoHalfExtents } from './camera';

describe('stage 18 top plan', () => {
  it('fits an orthographic top frame around the room', () => {
    const living = createArrangement('modern-living');
    const pose = cameraForPreset('top', living);
    expect(pose.position[0]).toBeCloseTo(living.lengthM / 2);
    expect(pose.position[2]).toBeCloseTo(living.widthM / 2);
    expect(pose.position[1]).toBeGreaterThan(living.heightM);
    const frame = topOrthoHalfExtents(living, 1.6);
    expect(frame.halfW).toBeGreaterThan(living.lengthM / 2);
    expect(frame.halfH).toBeGreaterThan(living.widthM / 2);
    expect(frame.halfH).toBeGreaterThan(frame.halfW / 1.6 - 0.01);
  });

  it('draws cut walls, door swings and hides ceiling lamps in the top view', () => {
    const living = createArrangement('modern-living');
    const top = buildThreeRoom(living, 'top');
    const iso = buildThreeRoom(living, 'isometric');
    expect(top.getObjectByName('top-plan-drawing')?.visible).toBe(true);
    expect(iso.getObjectByName('top-plan-drawing')?.visible).toBe(false);
    expect(top.getObjectByName('wall-south')?.visible).toBe(false);
    expect(top.getObjectByName('top-plan-wall-cut')).toBeTruthy();
    const door = living.openings.find((opening) => opening.kind === 'door')!;
    expect(top.getObjectByName(door.id)?.visible).toBe(false);
    expect(top.getObjectByName('top-plan-marks')?.visible).toBe(true);
    const lamp = living.items.find((item) => item.kind === 'ceiling-lamp')!;
    expect(top.getObjectByName(`item-${lamp.id}`)?.visible).toBe(false);
    expect(top.getObjectByName('top-plan-light')).toBeTruthy();
    expect(top.getObjectByName('top-plan-dimension')).toBeTruthy();
    disposeObject(top);
    disposeObject(iso);
  });

  it('keeps kitchen counters visible and replaces wall cabinets with dashed outlines', () => {
    const kitchen = createArrangement('l-kitchen');
    const root = buildThreeRoom(kitchen, 'top');
    const counter = kitchen.items.find((item) => item.kind === 'kitchen-counter')!;
    const cabinet = kitchen.items.find((item) => item.kind === 'wall-cabinet')!;
    const hood = kitchen.items.find((item) => item.kind === 'range-hood')!;
    expect(root.getObjectByName(`item-${counter.id}`)?.visible).toBe(false);
    expect(root.getObjectByName('top-plan-counter')).toBeTruthy();
    expect(root.getObjectByName(`item-${cabinet.id}`)?.visible).toBe(false);
    expect(root.getObjectByName(`item-${hood.id}`)?.visible).toBe(false);
    expect(root.getObjectByName('top-plan-upper')).toBeTruthy();
    const fridge = kitchen.items.find((item) => item.kind === 'fridge')!;
    expect(root.getObjectByName(`item-${fridge.id}`)?.visible).toBe(false);
    expect(root.getObjectByName('top-plan-fridge')).toBeTruthy();
    disposeObject(root);
  });
});
