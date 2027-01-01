import type { RoomDesign } from '@/types/room-designer';
import { parseDesign, serializeDesign } from './serialize';

// A browser may stop SQLite's worker before an async pagehide write finishes.
// A checkpoint only augments an existing design, it never creates a room.
type StoragePort = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
const key = (id: string) => 'room-designer.pending.v1.' + id;
function storage(): StoragePort | undefined {
  try {
    if (typeof window !== 'undefined') return window.localStorage;
  } catch {
    /* storage disabled */
  }
}
function pending(base: RoomDesign, store: StoragePort) {
  const raw = store.getItem(key(base.id));
  const other = raw && parseDesign(raw);
  if (
    !other ||
    other.id !== base.id ||
    base.createdAt !== other.createdAt ||
    !(Date.parse(other.updatedAt) > Date.parse(base.updatedAt))
  )
    return;
  return other;
}
export function checkpoint(design: RoomDesign, store = storage()) {
  try {
    if (store && !pending(design, store)) store.setItem(key(design.id), serializeDesign(design));
  } catch {
    /* The regular SQLite and AsyncStorage writes still run. */
  }
}
export function recover(base: RoomDesign, store = storage()): RoomDesign {
  try {
    return (store && pending(base, store)) || base;
  } catch {
    return base;
  }
}
export function clearCheckpoint(design: RoomDesign | string, store = storage()) {
  try {
    if (!store) return;
    if (typeof design === 'string') store.removeItem(key(design));
    else if (!pending(design, store)) store.removeItem(key(design.id));
  } catch {
    /* The baseline still wins on an equal or newer timestamp. */
  }
}
