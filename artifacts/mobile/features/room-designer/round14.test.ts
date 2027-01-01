import { describe, expect, it } from 'vitest';
import { createArrangement } from './templates';
import { createRoomDesign } from './factory';
import { collidingIds, findClearanceIssues, itemAabb } from './geometry';
import { buildThreeRoom } from './three-builder';
import { cameraForPreset } from './camera';
import { budgetStatus, suggestBudgetAlternatives } from './budget';
import { parseDesign, serializeDesign } from './serialize';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { createFloorTexture, createWallTexture } from './textures';

describe('round 14 visual fixes and room budget', () => {
  it('builds a connected toilet with a closed lid and keeps washer clearance', () => {
    const bathroom = createArrangement('functional-bath');
    const toilet = bathroom.items.find((item) => item.kind === 'toilet')!;
    const washer = bathroom.items.find((item) => item.kind === 'washer')!;
    const gap = itemAabb(toilet).minX - itemAabb(washer).maxX;
    expect(gap).toBeGreaterThan(0.04);
    expect(collidingIds(bathroom.items).size).toBe(0);
    expect(findClearanceIssues(bathroom).filter((issue) => issue.reason === 'front' || issue.reason === 'overlap')).toEqual([]);
    const root = buildThreeRoom(bathroom, 'interior');
    const toiletRoot = root.getObjectByName(`item-${toilet.id}`);
    expect(toiletRoot?.getObjectByName('toilet-lid')).toBeTruthy();
    expect(toiletRoot?.getObjectByName('toilet-tank')).toBeTruthy();
    expect(toiletRoot?.getObjectByName('toilet-seat')).toBeTruthy();
  });

  it('keeps the interior camera at eye height with a normal field of view', () => {
    const pose = cameraForPreset('interior', { lengthM: 2.8, widthM: 2.4, heightM: 2.6 });
    expect(pose.position[1]).toBeCloseTo(1.6, 2);
    expect(pose.fov).toBeLessThanOrEqual(50);
    expect(Math.abs(pose.target[1] - pose.position[1])).toBeLessThan(0.3);
    expect(pose.position[2]).toBeGreaterThan(1.2);
    expect(pose.position[2]).toBeLessThan(2.0);
  });

  it('draws wood boards and full-width slats without a tile grid', () => {
    const planks = createFloorTexture('oak-panels', '#C4A574', 4.4, 3.8, {
      tileWM: 0.195,
      tileHM: 1.288,
      look: 'drewno',
      surface: 'mat',
      offset: '1/3',
    });
    const slats = createWallTexture('slats', '#C4A574', { tileWM: 0, tileHM: 0, look: 'gladka', surface: 'mat', surfaceWM: 5.4, surfaceHM: 2.7 });
    expect(planks.repeat.x).toBe(1);
    expect(slats.repeat.x).toBe(1);
    expect(slats.image.width).toBe(512);
  });

  it('keeps the L-room sofa clear of the entrance and persists a target budget', () => {
    const room = createRoomDesign({ roomType: 'salon', lengthM: 5.2, widthM: 4, heightM: 2.7, withStarterLayout: true, shape: 'l' });
    const sofa = room.items.find((item) => item.kind === 'sofa')!;
    const door = room.openings.find((opening) => opening.kind === 'door')!;
    expect(door.wall).toBe('west');
    expect(itemAabb(sofa).minX).toBeGreaterThan(0.9);
    let state = createEditorState(room);
    state = reduceEditor(state, { type: 'setTargetBudget', budgetPLN: 2500 });
    const saved = parseDesign(serializeDesign(currentDesign(state)));
    expect(saved?.targetBudgetPLN).toBe(2500);
    const status = budgetStatus(saved!);
    expect(status.remainingPLN).not.toBeNull();
    expect(suggestBudgetAlternatives({ ...createArrangement('functional-bath'), targetBudgetPLN: 100 }).length).toBeGreaterThan(0);
  });
});
