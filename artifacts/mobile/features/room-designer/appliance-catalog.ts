import { STOVES } from '@/data/designer-stoves';
import type { FurnitureKind } from '@/types/room-designer';
import { FRIDGES } from '@/data/designer-fridges';
import { WASHERS } from '@/data/designer-washers';
import type { PartialFixtureCard } from './fixture-products';
import { validGtin } from './product-barcode';

export const appliances = [...WASHERS, ...FRIDGES, ...STOVES];

export function isApplianceKind(kind: FurnitureKind) {
  return kind === 'washer' || kind === 'fridge' || kind === 'stove';
}
export type Appliance = (typeof appliances)[number];

const byUrl = new Map(appliances.map((c) => [c.sourceUrl, c]));
export function applianceByUrl(url?: string) {
  return url ? byUrl.get(url) : undefined;
}
export function applianceSpec(card?: PartialFixtureCard) {
  if (card?.kind === 'stove') return card.stove;
  if (card?.kind === 'washer') return card.washer;
  if (card?.kind === 'fridge') return card.fridge;
}

export function applianceCurrent(card: Appliance, now: number) {
  const from = Date.parse(card.fetchedAt + 'T00:00:00+01:00');
  return now >= from && now < from + 30 * 86400000;
}

// Only the individually reviewed variants can be switched. A similar name,
// matching capacity, or an arbitrary model URL alone is insufficient.
export function otherAppliance(card: PartialFixtureCard) {
  const spec = applianceSpec(card);
  const own = applianceByUrl(card.sourceUrl);
  if (
    !own ||
    own.store !== card.store ||
    own.sku !== card.sku ||
    own.kind !== card.kind ||
    !spec?.sameModel ||
    !validGtin(spec.ean) ||
    applianceSpec(own)?.ean !== spec.ean
  )
    return;
  return appliances.find((c) => {
    const target = applianceSpec(c);
    if (
      c.store === card.store ||
      c.kind !== card.kind ||
      c.kitUnit ||
      card.kitUnit ||
      target?.sameModel !== spec.sameModel ||
      target?.ean !== spec.ean ||
      c.widthCm !== card.widthCm ||
      c.heightCm !== card.heightCm ||
      c.depthCm !== card.depthCm
    )
      return false;
    if (c.kind === 'stove') {
      const spec = card.stove;
      return (
        !!spec &&
        c.stove.brand === spec.brand &&
        c.stove.code === spec.code &&
        c.stove.hob === spec.hob &&
        c.stove.oven === spec.oven &&
        c.stove.litres === spec.litres
      );
    }
    if (c.kind === 'fridge')
      return c.fridge.code === card.fridge?.code && c.fridge.litres === card.fridge.litres;
    return c.washer.kg === card.washer?.kg && c.washer.rpm === card.washer.rpm;
  });
}
