import { it, expect } from 'vitest';
import { pairDimensions, pairOptions } from './pair-dimensions';
import { dimensionFields } from './model-fit';

it('only proposes an explicit face or footprint in centimetres', () => {
  expect(pairDimensions('mirror', 'Lustro 45,5 cm × 80 cm')).toMatchObject({ sizes: [45.5, 80], axis: 2 });
  expect(pairDimensions('towel-radiator', 'Grzejnik czarny 800x500 mm')).toMatchObject({
    sizes: [80, 50],
    axis: 2,
  });
  expect(pairDimensions('bathtub', 'Wanna 1.7 X 0,7 m')).toMatchObject({ sizes: [170, 70], axis: 1 });
  expect(pairDimensions('chair', 'Krzesło 90 x 80 cm')).toBeUndefined();
  expect(dimensionFields('rug', ['125', '240', '0,6'])).toEqual([125, 240, 0.6]);
});
it('rejects unclear units, order, extra sizes, packing, and adjustable widths', () => {
  for (const name of [
    '90 x 60',
    '90x60x3 cm',
    '90 × 60 cm × 4 cm',
    '60x90 cm lub 30x20',
    '60x90 cm lub 30x20 cm',
    '70 - 90 x 60 cm',
    '90 / 100 x 50 cm',
    '60 cm × 900 mm',
    '20 x 900 cm',
    '1x1 cm',
    '90 × 60 cm opakowanie',
    'Zestaw 60x80 cm',
    '2x 60 x 90 cm',
    '60x90 cm, półka 10 cm',
  ])
    expect(pairDimensions('mirror', name), name).toBeUndefined();
});
it('only offers matching directions, deduplicates squares, and keeps typed dimensions', () => {
  const pair = pairDimensions('mirror', 'Lustro 90 × 60 cm')!;
  expect(pairOptions(pair, ['', '', ''])).toHaveLength(2);
  expect(pairOptions(pair, ['60,0', '1', ''])).toMatchObject([{ width: 60, second: 90, reverse: true }]);
  expect(pairOptions(pair, ['60', '', '90'])).toEqual([]);
  expect(pairOptions(pair, ['27', '', ''])).toEqual([]);
  expect(pairOptions(pairDimensions('rug', 'Dywan 2 x 2 m')!, ['', '', ''])).toHaveLength(1);
});
