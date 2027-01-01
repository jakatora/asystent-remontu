import { describe, expect, it } from 'vitest';
import { createFloorTexture, createWallTexture, textureCacheSize } from './textures';
import { buildRoomCostHtml } from './cost-export';
import { createArrangement } from './templates';

describe('round 12 native textures and export', () => {
  it('covers the far corner of each repeating pattern even before choosing a store product', () => {
    const colour = '#BABABA';
    const patterns = [
      ...(['oak-panels', 'parquet', 'tiles', 'concrete'] as const).map(f => createFloorTexture(f, colour, 3.2, 2.2)),
      ...(['tiles', 'panels', 'slats', 'brick', 'wallpaper'] as const).map(f => createWallTexture(f, colour)),
    ];
    for (const texture of patterns) {
      const { width, height, data } = texture.image;
      const colours = new Set<number>();
      for (let y = height / 2; y < height; y++) {
        for (let x = width / 2; x < width; x++) colours.add(data[(width * y + x) * 4]);
      }
      expect(colours.size).toBeGreaterThan(1);
    }
  });

  it('builds procedural textures without a DOM canvas', () => {
    expect(typeof document).toBe('undefined');
    const floor = createFloorTexture('tiles', '#F8FAFC', 2.8, 2.4, {
      tileWM: 0.3,
      tileHM: 0.6,
      look: 'gladka',
      surface: 'mat',
      offset: '1/3',
    });
    const wall = createWallTexture('tiles', '#F8FAFC', {
      tileWM: 0.3,
      tileHM: 0.6,
      look: 'gladka',
      surface: 'polysk',
      offset: 'brak',
      surfaceWM: 2.8,
      surfaceHM: 2.6,
    });
    const planks = createFloorTexture('oak-panels', '#C4A574', 4.4, 3.8, {
      tileWM: 0.193,
      tileHM: 1.38,
      look: 'drewno',
      surface: 'mat',
      offset: '1/3',
    });
    expect(floor.image.width).toBeGreaterThan(0);
    expect(floor.image.data.length).toBe(floor.image.width * floor.image.height * 4);
    expect(wall.image.data.some((value, index) => index % 4 !== 3 && value > 0)).toBe(true);
    expect(planks.image.data.length).toBeGreaterThan(1000);
    const again = createWallTexture('tiles', '#F8FAFC', {
      tileWM: 0.3,
      tileHM: 0.6,
      look: 'gladka',
      surface: 'polysk',
      offset: 'brak',
      surfaceWM: 2.8,
      surfaceHM: 2.6,
    });
    expect(again).toBe(wall);
    expect(textureCacheSize()).toBeGreaterThan(0);
  });

  it('hides the print button in print CSS and keeps table columns aligned', () => {
    const html = buildRoomCostHtml(createArrangement('functional-bath'), null);
    expect(html).toContain('@media print{button,.no-print{display:none !important}}');
    expect(html).toContain('col class="pozycja"');
    expect(html).toContain('Drukuj / PDF');
  });
});
