import { describe, expect, it } from 'vitest';
import { filterFinishCatalog } from './finish-catalog';
import { formatPlDate, formatPln, formatPlNumber } from './room-cost';

describe('round 8 catalog and formatting', () => {
  it('keeps floor and wall catalogs on suitable materials', () => {
    const floor = filterFinishCatalog({ appliesTo: 'floor' });
    const walls = filterFinishCatalog({ appliesTo: 'wall' });
    expect(floor.every((item) => item.appliesTo === 'floor' || item.appliesTo === 'both')).toBe(true);
    expect(walls.every((item) => item.appliesTo === 'wall' || item.appliesTo === 'both')).toBe(true);
    expect(floor.some((item) => item.id === 'calgary-laminate')).toBe(true);
    expect(floor.some((item) => item.id === 'magnat-white-5l')).toBe(false);
    expect(walls.some((item) => item.id === 'magnat-white-5l')).toBe(true);
    expect(walls.some((item) => item.id === 'calgary-laminate')).toBe(false);
  });

  it('formats Polish numbers, prices and dates', () => {
    expect(formatPlNumber(7.39)).toBe('7,39');
    expect(formatPln(84.93)).toBe('84,93 zł');
    expect(formatPlDate('2026-12-29')).toBe('29.12.2026');
  });
});
