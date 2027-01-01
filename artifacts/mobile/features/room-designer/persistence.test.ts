import { describe, expect, it } from 'vitest';
import { createRoomDesign } from './factory';
import { createJsonDesignStore, createMemoryDesignStore } from './persistence';
import { parseDesign, serializeDesign } from './serialize';
import { buildMaterialSuggestions, estimateFlooringM2, estimatePaintLiters } from './materials-bridge';
import { computeRoomAreas } from './geometry';

describe('room designer persistence', () => {
  it('round-trips a design through JSON', () => {
    const design = createRoomDesign({ roomType: 'salon', name: 'Salon test', withStarterLayout: true });
    const parsed = parseDesign(serializeDesign(design));
    expect(parsed?.id).toBe(design.id);
    expect(parsed?.items.length).toBe(design.items.length);
    expect(parsed?.openings.length).toBe(design.openings.length);
  });

  it('saves, lists, loads and deletes designs in memory', async () => {
    const store = createMemoryDesignStore();
    const design = createRoomDesign({ roomType: 'biuro', projectId: 'proj_1', withStarterLayout: false });
    await store.save(design);
    expect((await store.list()).map((entry) => entry.id)).toContain(design.id);
    expect((await store.get(design.id))?.name).toBe(design.name);
    expect(await store.findByProject('proj_1')).toHaveLength(1);
    await store.remove(design.id);
    expect(await store.get(design.id)).toBeNull();
  });

  it('persists multiple designs through a JSON document store', async () => {
    let blob: string | null = null;
    const store = createJsonDesignStore({
      read: async () => blob,
      write: async (value) => {
        blob = value;
      },
    });
    const a = createRoomDesign({ roomType: 'kuchnia', name: 'Kuchnia A', withStarterLayout: false });
    const b = createRoomDesign({ roomType: 'lazienka', name: 'Łazienka B', withStarterLayout: false });
    await store.save(a);
    await store.save(b);
    const listed = await store.list();
    expect(listed).toHaveLength(2);
    await store.remove(a.id);
    expect(await store.list()).toHaveLength(1);
  });
});

describe('room designer materials bridge', () => {
  it('suggests paint and flooring quantities from calculated areas', () => {
    const design = createRoomDesign({ roomType: 'salon', lengthM: 5, widthM: 4, heightM: 2.5, withStarterLayout: false });
    const areas = computeRoomAreas(design);
    const suggestions = buildMaterialSuggestions(design);
    expect(suggestions.find((item) => item.materialId === 'designer-floor-area')?.quantity).toBe(areas.floorM2);
    expect(estimatePaintLiters(areas.netWallM2)).toBeGreaterThan(0);
    expect(estimateFlooringM2(areas.floorM2)).toBeGreaterThan(areas.floorM2);
  });
});
