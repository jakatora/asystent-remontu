import type { PlacedItem, RoomDesign } from '@/types/room-designer';
import { nowISO } from '@/shared/lib/date';
import { isDevice } from './electric-kind';
import { normalizeRotation, snapItemPosition } from './geometry';
import { pushHistory, type HistoryState } from './history';
import { attachesToWall, canAdjustMount, itemBaseYM, snapItemToWall, wallForRotation } from './placement';
import type { EditorState } from './reducer';
import { cmText, initialMount, mountLayout } from './wall-mount';

type Move = { type: 'moveItem'; x: number; y: number; baseM?: number };
type Lift = { type: 'liftItem'; baseM: number };
type Rotate = { type: 'rotateItem'; direction?: 1 | -1; stepDeg?: number };
export type ItemGestureAction =
  | ((Move | Lift | Rotate) & { id: string; recordHistory?: boolean })
  | { type: 'finishItemGesture'; id: string }
  | { type: 'cancelItemGesture'; id: string };

// Exists only in editor memory. An aborted gesture must restore the redo stack too.
export interface ItemGesture {
  readonly id: string;
  readonly before: HistoryState<RoomDesign>;
}

function samePose(a: PlacedItem, b: PlacedItem, height: number) {
  return (
    Math.abs(a.x - b.x) < 1e-7 &&
    Math.abs(a.y - b.y) < 1e-7 &&
    a.rotationDeg === b.rotationDeg &&
    Math.abs(itemBaseYM(a, height) - itemBaseYM(b, height)) < 1e-7
  );
}

function place(d: RoomDesign, item: PlacedItem, action: Move | Lift | Rotate) {
  let next = item;
  if (action.type === 'moveItem') {
    if (!Number.isFinite(action.x) || !Number.isFinite(action.y)) return;
    const snapped = snapItemPosition(d, item, action.x, action.y);
    next = { ...item, x: snapped.x, y: snapped.y };
    if (attachesToWall(item)) next = snapItemToWall(d, next);
  } else if (action.type === 'rotateItem') {
    const delta = (action.stepDeg ?? 90) * (action.direction ?? 1);
    if (!Number.isFinite(delta)) return;
    const rotated = { ...item, rotationDeg: normalizeRotation(item.rotationDeg + delta) };
    const snapped = snapItemPosition(d, rotated, rotated.x, rotated.y);
    next = { ...rotated, x: snapped.x, y: snapped.y };
    if (attachesToWall(item)) next = snapItemToWall(d, next, wallForRotation(next.rotationDeg));
  }
  const base = action.type === 'rotateItem' ? undefined : action.baseM;
  if (base !== undefined) {
    if (!canAdjustMount(next) || !Number.isFinite(base) || base < 0 || base + next.heightM > d.heightM + 1e-7)
      return;
    // The 3D handle always refers to the lower edge. The mounting form uses a
    // device's centre. Validate both axes together against the destination wall.
    const bottom = cmText(base + (isDevice(next.kind) ? next.heightM / 2 : 0));
    const layout = mountLayout(d, next, { ...initialMount(d, next), bottom });
    if (!layout || layout.error) return;
    return { ...next, mountM: layout.placed.mountM };
  }
  if (item.model && isDevice(item.kind)) {
    const layout = mountLayout(d, next, initialMount(d, next));
    if (!layout || layout.error) return;
  }
  return next;
}

function restore(state: EditorState, before: HistoryState<RoomDesign>): EditorState {
  // A slow drag may already have been autosaved. Make the restoration the newest revision.
  return {
    ...state,
    itemGesture: undefined,
    history: { ...before, present: { ...before.present, updatedAt: nowISO() } },
  };
}

export function reduceItemGesture(state: EditorState, action: ItemGestureAction): EditorState {
  const active = state.itemGesture;
  if (action.type === 'finishItemGesture' || action.type === 'cancelItemGesture') {
    if (!active || active.id !== action.id) return state;
    return action.type === 'cancelItemGesture'
      ? restore(state, active.before)
      : { ...state, itemGesture: undefined };
  }
  const room = state.history.present;
  const item = room.items.find((entry) => entry.id === action.id);
  if (!item) return state;
  const gesture = active?.id === action.id ? active : undefined;
  const placed = place(room, item, action);
  if (!placed || samePose(item, placed, room.heightM)) {
    // Releasing at the last preview position (or over a blocked mount) still ends the gesture.
    return gesture && action.recordHistory !== false ? { ...state, itemGesture: undefined } : state;
  }
  if (gesture) {
    const origin = gesture.before.present.items.find((entry) => entry.id === item.id);
    if (origin && samePose(origin, placed, room.heightM)) return restore(state, gesture.before);
  }
  const next = {
    ...room,
    items: room.items.map((entry) => (entry === item ? placed : entry)),
    updatedAt: nowISO(),
  };
  // Snapshot once, at the first valid displacement. Later frames replace only the preview.
  return {
    ...state,
    history: gesture ? { ...state.history, present: next } : pushHistory(state.history, next),
    itemGesture:
      action.recordHistory === false ? (gesture ?? { id: item.id, before: state.history }) : undefined,
  };
}
