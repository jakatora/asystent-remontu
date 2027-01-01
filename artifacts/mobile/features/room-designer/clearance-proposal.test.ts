import { describe, it, expect } from 'vitest';
import { createPlacedItem, createRoomDesign } from './factory';
import { createEditorState, currentDesign, reduceEditor } from './reducer';
import { layoutIssues } from './opening-products';
import { clearanceProposal } from './clearance-proposal';
import { estimateRoomCost } from './room-cost';

describe('Clearance proposals', () => {
  const bathroom = createRoomDesign({
    roomType: 'lazienka',
    heightM: 2.6,
    lengthM: 2.6,
    widthM: 2.2,
    withStarterLayout: true,
  });
  const tray = { ...createPlacedItem('shower', 0.45, 0.49), rotationDeg: 90 };
  const cramped = { ...bathroom, items: bathroom.items.map((i) => (i.kind === 'bathtub' ? tray : i)) };
  const washer = cramped.items.find((item) => item.kind === 'washer')!;
  it('previews one change without modifying the project and restores it in one step', () => {
    const before = JSON.stringify(cramped);
    const preview = clearanceProposal(cramped, washer.id)!;
    expect(JSON.stringify(cramped)).toBe(before);
    expect(preview.distance).toBeGreaterThan(0.1);
    expect(layoutIssues(preview.room)).toEqual([]);
    const changed = reduceEditor(createEditorState(cramped), { type: 'applyClearance', id: washer.id });
    expect(currentDesign(changed).items).toEqual(preview.room.items);
    expect(currentDesign(changed).items.filter((t) => t.id !== washer.id)).toEqual(
      cramped.items.filter((t) => t.id !== washer.id)
    );
    expect(estimateRoomCost(currentDesign(changed)).lines).toEqual(estimateRoomCost(cramped).lines);
    expect(currentDesign(reduceEditor(changed, { type: 'undo' })).items).toEqual(cramped.items);
  });
  it('does not move fixed appliances or correct layouts', () => {
    expect(clearanceProposal(bathroom, washer.id)).toBeUndefined();
    expect(clearanceProposal(cramped, tray.id)).toBeUndefined();
    expect(
      clearanceProposal(
        {
          ...cramped,
          items: cramped.items.map((i) =>
            i === washer
              ? { ...i, kitchenRow: { group: 'row', segment: 'left', leftM: 0, spanM: 0.6, count: 1 } }
              : i
          ),
        },
        washer.id
      )
    ).toBeUndefined();
  });
});
