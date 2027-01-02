import { FRIDGES, type FridgeSpec } from '@/data/designer-fridges';
import { WASHERS } from '@/data/designer-washers';
import type { PlacedItem, RoomDesign } from '@/types/room-designer';
import { fitsAtPosition } from './fixture-placement';
import type { FixtureCard, PartialFixtureCard } from './fixture-products';

const byUrl = new Map<string, FixtureCard>([...WASHERS, ...FRIDGES].map((card) => [card.sourceUrl, card]));
export const washerLoads = [...new Set(WASHERS.map((card) => card.washer.kg))].sort((a, b) => a - b);

export function fridgeSummary(spec: FridgeSpec) {
  const freezing =
    spec.freezer === 0 ? 'bez zamrażarki' : spec.freezer ? 'zamrażarka ' + spec.freezer + ' l' : '';
  const defrost =
    spec.frost === 'full'
      ? 'Pełny No Frost'
      : spec.frost === 'freezer'
        ? 'No Frost w zamrażarce'
        : spec.frost === 'noted'
          ? 'No Frost'
          : '';
  return [spec.litres + ' l', freezing, defrost.replace('No Frost', 'No\u00a0Frost')]
    .filter(Boolean)
    .join(' · ');
}

export function applianceDescription(url: string) {
  const c = byUrl.get(url);
  if (c?.fridge) return fridgeSummary(c.fridge);
  const spec = c?.washer;
  if (spec) return spec.kg + ' kg · ' + spec.rpm + ' obr./min';
}

export function applianceTerms(card?: PartialFixtureCard) {
  const spec = card?.fridge;
  if (spec) {
    const code = spec.code.replace(/\s/g, '');
    const width = card.widthCm;
    return [
      'lodówka lodówki lodówkę chłodziarka chłodziarki wolnostojąca wolnostojące',
      spec.freezer || (spec.cooling != null && spec.cooling < spec.litres)
        ? 'chłodziarko zamrażarka zamrażarką chłodziarkozamrażarka'
        : '',
      spec.frost ? 'no frost nofrost' : '',
      spec.frost === 'full' ? 'pełny full total' : '',
      spec.freezer === 0 ? 'bez zamrażarki' : '',
      spec.reversible ? 'odwracalne drzwi przekładane' : '',
      spec.seller,
      spec.code,
      code,
      spec.litres + ' l',
      spec.litres + 'l',
      width,
      width == null ? '' : width + 'cm',
      card.colour?.includes('srebrny') || card.colour === 'Srebrny' ? 'srebrna srebrne' : '',
    ].join(' ');
  }
  if (!card?.washer) return '';
  const { kg, rpm } = card.washer;
  // Include both spellings of the load. Only expose "slim" when the seller uses it.
  return `pralka pralki pralkę wolnostojąca automatyczna ładowana od przodu frontu front ${kg} kg ${kg}kg ${rpm} obr min`;
}

export const fridgeOptions = [
  { id: 'narrow', title: 'Do 60 cm szer.' },
  { id: 'large', title: 'Od 300 l' },
  { id: 'frost', title: 'Pełny No Frost' },
  { id: 'hinge', title: 'Odwracalne drzwi' },
] as const;
export type FridgeFilter = (typeof fridgeOptions)[number]['id'];

export function matchesFridge(card: FixtureCard, selected: readonly FridgeFilter[]) {
  const spec = card.fridge;
  if (!spec) return false;
  return selected.every((option) => {
    switch (option) {
      case 'narrow':
        return card.widthCm <= 60;
      case 'large':
        return spec.litres >= 300;
      case 'frost':
        return spec.frost === 'full';
      case 'hinge':
        return spec.reversible === true;
    }
  });
}

export function otherFridge(card: PartialFixtureCard) {
  const code = card.fridge?.sameModel;
  if (!code || card.kind !== 'fridge') return;
  return FRIDGES.find(
    (c) =>
      c.fridge.sameModel === code &&
      c.fridge.code === card.fridge?.code &&
      card.store !== c.store &&
      c.widthCm === card.widthCm &&
      c.heightCm === card.heightCm &&
      c.depthCm === card.depthCm &&
      c.fridge.litres === card.fridge?.litres
  );
}

export function applianceFitsHere(design: RoomDesign, item: PlacedItem, card: FixtureCard) {
  if ((item.kind !== 'washer' && item.kind !== 'fridge') || card.kind !== item.kind) return false;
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
  // A shallower outline in a saved room must not certify that the full unit fits.
  if (card.washer?.fullDepth && unit.depthM < card.depthCm / 100) {
    return fitsAtPosition(design, { ...unit, depthM: card.depthCm / 100 });
  }
  return fitsAtPosition(design, unit);
}
