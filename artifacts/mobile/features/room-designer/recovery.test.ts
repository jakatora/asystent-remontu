import { describe, expect, it } from 'vitest';
import { createRoomDesign } from './factory';
import { checkpoint, clearCheckpoint, recover } from './recovery';
function makeStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (k: string) => values.get(k) ?? null,
    setItem: (k: string, v: string) => values.set(k, v),
    removeItem: (k: string) => values.delete(k),
  };
}
const base = { ...createRoomDesign({ roomType: 'salon' }), updatedAt: '2027-01-01T04:20:00.000Z' };
const current = { ...base, name: 'Po zmianie', updatedAt: '2027-01-01T04:20:01.000Z' };
describe('Recover the last edit after a browser reload', () => {
  it('ignores outdated writes and only discards a checkpoint when it is committed or intentionally deleted', () => {
    const storage = makeStorage();
    checkpoint(current, storage);
    checkpoint(base, storage);
    clearCheckpoint(base, storage);
    expect(recover(base, storage).name).toBe(current.name);
    expect(recover({ ...base, id: 'another' }, storage)).toMatchObject({ name: base.name });
    expect(recover({ ...base, createdAt: '2027-01-01T04:21:00Z' }, storage).name).toBe(base.name);
    expect(recover({ ...base, updatedAt: '2027-01-01T04:20:02Z' }, storage).name).toBe(base.name);
    clearCheckpoint(current, storage);
    expect(recover(base, storage)).toBe(base);
    checkpoint(current, storage);
    clearCheckpoint(base.id, storage);
    expect(recover(base, storage)).toBe(base);
  });
  it('keeps the original if session storage is denied or malformed', () => {
    for (const getItem of [
      () => '{',
      () => {
        throw new Error('Access denied');
      },
    ]) {
      const storage = { ...makeStorage(), getItem };
      checkpoint(current, storage);
      expect(recover(base, storage)).toBe(base);
    }
  });
});
