import type { PlacedItem, RoomDesign } from '@/types/room-designer';
import type { FixtureCard } from './fixture-products';
import { matchingCard } from './store-furniture';

type LightSpec = NonNullable<FixtureCard['light']>;
export function lightLabel(light?: LightSpec) {
  return [
    light?.lumens && light.lumens + ' lm',
    light?.kelvin && light.kelvin + ' K',
    light?.ip,
    light?.adjustable ? 'Regulowana wysokość' : '',
  ]
    .filter(Boolean)
    .join(' · ');
}
export function lampSpec(item: PlacedItem) {
  const product = item.model && matchingCard(item.model.url);
  return product?.kind === item.kind ? product.light : undefined;
}
// A bounded, relative rendering parameter. Not a calculation of lux on a work surface.
export function lightPreview(item: PlacedItem, design: RoomDesign) {
  const light = lampSpec(item);
  const ceiling = item.kind === 'ceiling-lamp' || item.kind === 'ceiling-light-point';
  const fallback = ceiling ? 1.4 : 1.1;
  const color =
    light?.kelvin == null
      ? '#FFE2B8'
      : light.kelvin < 3300
        ? '#FFD296'
        : light.kelvin < 5000
          ? '#FFF1DB'
          : '#E3F3FF';
  const intensity = light?.lumens ? Math.max(0.5, Math.min(3.2, Math.sqrt(light.lumens / 1000))) : fallback;
  const y = ceiling
    ? design.heightM - (item.kind === 'ceiling-lamp' ? item.heightM + 0.035 : 0.25)
    : item.kind === 'wall-light-point'
      ? 1.85
      : item.heightM * 0.85;
  return { color, intensity: intensity * 4.2, y: Math.max(0.03, Math.min(y, design.heightM - 0.03)), light };
}
