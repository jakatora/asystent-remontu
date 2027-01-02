import type { StoveSpec } from '@/data/designer-stoves';
import type { FridgeSpec } from '@/data/designer-fridges';
import { WASHERS } from '@/data/designer-washers';
import type { PlacedItem, RoomDesign } from '@/types/room-designer';
import { getCatalogItem } from './catalog';
import { fitsAtPosition } from './fixture-placement';
import type { FixtureCard, PartialFixtureCard } from './fixture-products';
import { applianceByUrl, isApplianceKind } from './appliance-catalog';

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

export const stoveOptions = [
  { id: 'mixed', title: 'Gazowo-elektryczna' },
  { id: 'gas', title: 'Gazowa' },
  { id: 'induction', title: 'Indukcyjna' },
  { id: 'ceramic', title: 'Ceramiczna' },
  { id: 'electric', title: 'Elektryczna' },
] as const;
export type StoveFilter = (typeof stoveOptions)[number]['id'];

function stoveType(spec: StoveSpec): StoveFilter {
  return spec.hob === 'gas' && spec.oven === 'electric' ? 'mixed' : spec.hob;
}

export function matchesStove(card: FixtureCard, type?: StoveFilter, width?: number) {
  return (
    !!card.stove && (width == null || width === card.widthCm) && (!type || type === stoveType(card.stove))
  );
}

export function stoveSummary(spec: StoveSpec) {
  const title = stoveOptions.find((o) => o.id === stoveType(spec))!.title;
  const oven = spec.oven === 'gas' ? 'piekarnik gazowy' : 'piekarnik elektryczny';
  return title + ' · ' + oven + (spec.litres ? ' ' + spec.litres + ' l' : '');
}

// Generic product search drops "cm" and splits "l" into a separate token.
// Keep the original quantities so a 60 litre oven cannot match a 60 cm cooker.
export function stoveMeasures(query: string) {
  const width = query.match(/\b(\d{1,3})\s*cm\b/i)?.[1];
  const litres = query.match(/\b(\d{1,3})\s*(?:l|litr(?:y|ów|ow)?)\b/i)?.[1];
  return (card?: PartialFixtureCard) =>
    !card?.stove ||
    ((!width || Number(width) === card.widthCm) && (!litres || Number(litres) === card.stove.litres));
}

function stoveTerms(spec: StoveSpec, width?: number | null) {
  const type = stoveType(spec);
  return [
    'kuchenka kuchenki kuchenkę kuchnia kuchnie kuchnię wolnostojąca wolnostojące wolnostojącą z płytą płyta piekarnik piekarnikiem',
    spec.oven === 'gas' ? 'gazowy gazowym' : 'elektryczny elektrycznym',
    spec.hob === 'gas' ? 'gaz gazowa gazową palniki gazowe' : 'elektryczna elektryczne',
    type === 'induction' ? 'indukcja indukcyjną indukcyjne' : '',
    type === 'ceramic' ? 'ceramika ceramiczną ceramiczne' : '',
    type === 'mixed' ? 'gazowo elektryczne' : '',
    stoveSummary(spec),
    spec.litres && spec.litres + 'l',
    spec.brand,
    spec.code,
    spec.code.replace(/[^A-Za-z0-9]/g, ''),
    spec.ean,
    spec.seller,
    width && width + ' cm',
    width && width + 'cm',
  ]
    .filter(Boolean)
    .join(' ');
}

export function applianceDescription(url: string) {
  const c = applianceByUrl(url);
  if (c?.stove) return stoveSummary(c.stove);
  if (c?.fridge) return fridgeSummary(c.fridge);
  const spec = c?.washer;
  if (spec) return spec.kg + ' kg · ' + spec.rpm + ' obr./min';
}

export function applianceTerms(card?: PartialFixtureCard) {
  if (card?.stove) return stoveTerms(card.stove, card.widthCm);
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
      spec.ean,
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
  const { kg, rpm, ean, seller, sameModel } = card.washer;
  const code = sameModel?.split(' ')[1]?.replace(/-/g, '');
  // Include both spellings of the load. Only expose "slim" when the seller uses it.
  return `pralka pralki pralkę wolnostojąca automatyczna ładowana od przodu frontu front ${kg} kg ${kg}kg ${rpm} obr min ${ean ?? ''} ${seller ?? ''} ${code ?? ''}`;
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

export function applianceFitsHere(design: RoomDesign, item: PlacedItem, card: FixtureCard) {
  if (!isApplianceKind(item.kind) || card.kind !== item.kind) return false;
  // A saved custom outline can be larger or smaller than the real product.
  // Both outlines must fit without moving the selected appliance.
  const saved = item.model?.url === card.sourceUrl;
  const actual = {
    ...item,
    widthM: card.widthCm / 100,
    depthM: card.depthCm / 100,
    heightM: card.heightCm / 100,
  };
  return (!saved || fitsAtPosition(design, item)) && fitsAtPosition(design, actual);
}

// Offer the empty placeholder only when there is a single, untouched object
// of that kind and the actual model fits there. The picker still requires
// confirmation and offers an explicit second unit.
export function appliancePlaceholder(room: RoomDesign, kind: PlacedItem['kind'], url?: string) {
  if (!isApplianceKind(kind) || room.fixtureTiers?.[kind]) return;
  const card = applianceByUrl(url);
  if (!card || card.kind !== kind) return;
  const candidates = room.items.filter((i) => i.kind === kind);
  if (candidates.length !== 1) return;
  const item = candidates[0];
  const standard = getCatalogItem(kind);
  if (
    item.model ||
    item.kitchenRow ||
    item.variant ||
    item.materials ||
    item.fittedSink ||
    item.widthM !== standard.widthM ||
    item.depthM !== standard.depthM ||
    item.heightM !== standard.heightM ||
    item.name !== standard.namePl ||
    item.color !== standard.color ||
    room.ownedItemIds?.includes(item.id) ||
    room.priceOverrides?.[item.id] != null
  )
    return;
  return applianceFitsHere(room, item, card) ? item.id : undefined;
}
