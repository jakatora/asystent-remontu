import { WASHERS } from '@/data/designer-washers';
import type { PlacedItem, RoomDesign } from '@/types/room-designer';
import { fitsAtPosition } from './fixture-placement';
import type { FixtureCard, PartialFixtureCard } from './fixture-products';

const byUrl = new Map(WASHERS.map((card) => [card.sourceUrl, card]));
export const washerLoads = [...new Set(WASHERS.map((card) => card.washer.kg))].sort((a, b) => a - b);

export function washerDescription(url: string) {
  const spec = byUrl.get(url)?.washer;
  if (spec) return spec.kg + ' kg · ' + spec.rpm + ' obr./min';
}

export function washerTerms(card?: PartialFixtureCard) {
  if (!card?.washer) return '';
  const { kg, rpm } = card.washer;
  // Include both spellings of the load. Only expose "slim" when the seller uses it.
  return `pralka pralki pralkę wolnostojąca automatyczna ładowana od przodu frontu front ${kg} kg ${kg}kg ${rpm} obr min`;
}

export function washerFitsHere(design: RoomDesign, item: PlacedItem, card: FixtureCard) {
  if (item.kind !== 'washer' || card.kind !== 'washer') return false;
  // Reopening the same model preserves the dimensions already edited by the user.
  const unit =
    item.model?.url === card.sourceUrl
      ? item
      : {
          ...item,
          widthM: card.widthCm / 100,
          depthM: card.depthCm / 100,
          heightM: card.heightCm / 100,
        };
  return fitsAtPosition(design, unit);
}
