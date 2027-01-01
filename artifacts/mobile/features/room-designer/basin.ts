import type { PlacedItem } from '@/types/room-designer';
import { FIXTURES } from '@/data/designer-models';
import { PARTIAL_FIXTURES } from '@/data/designer-partial-models';
import type { PartialFixtureCard } from './fixture-products';

const cards = new Map<string, PartialFixtureCard>(
  [...FIXTURES, ...PARTIAL_FIXTURES].filter((c) => c.kind === 'washbasin').map((c) => [c.sourceUrl, c])
);
type BasinItem = Pick<PlacedItem, 'kind' | 'model' | 'heightM' | 'mountM'>;

export function basinCard(item: BasinItem) {
  return item.kind === 'washbasin' && item.model ? cards.get(item.model.url) : undefined;
}

export function basinKind(item: BasinItem) {
  if (item.kind !== 'washbasin' || !item.model) return;
  const card = basinCard(item);
  if (card?.vanity) return card.vanity;
  if (!card && item.model.basinType) return item.model.basinType;
  if (/szafk|zestaw/i.test(item.model.name)) return;
  if (/nablatow/i.test(item.model.name)) return 'counter';
  if (item.heightM < 0.42) return 'bowl';
}

export function basinAdjustable(item: BasinItem) {
  const role = basinKind(item);
  return !!role && role !== 'standing';
}

// 85 cm is a configurable preview setting. It is not a retailer dimension.
export function basinBase(item: BasinItem) {
  if (!basinAdjustable(item)) return 0;
  if (item.mountM != null && Number.isFinite(item.mountM) && item.mountM >= 0) return item.mountM;
  return Math.max(0.01, Math.round((0.85 - item.heightM) * 10000) / 10000);
}

export function basinTerms(p?: PartialFixtureCard) {
  if (!p?.vanity) return '';
  return [
    'umywalka szafka łazienkowa z umywalką komplet zestaw',
    p.vanity === 'standing' ? 'stojąca stojące podłogowa' : 'wisząca wiszące podwieszana podwieszane',
    p.front?.includes('szuflad') ? 'szuflady' : '',
    p.front?.includes('drzwi') ? 'drzwi' : '',
    p.front,
  ].join(' ');
}

export function basinDetails(item: BasinItem) {
  const role = basinKind(item);
  if (!role) return;
  const card = basinCard(item);
  const title =
    role === 'counter'
      ? 'Misa nablatowa'
      : role === 'bowl'
        ? 'Sama umywalka'
        : role === 'standing'
          ? 'Szafka stojąca z umywalką'
          : 'Szafka wisząca z umywalką';
  const base = basinBase(item);
  const cm = (n: number) => String(Math.round(n * 10000) / 100).replace('.', ',') + ' cm';
  const top = cm(base + item.heightM);
  const line =
    role === 'standing'
      ? 'Góra zestawu ' + top
      : 'Góra ' + top + ' · ' + (role === 'counter' ? 'blat ' : 'dół ') + cm(base);
  const extra =
    role === 'counter'
      ? 'Blat widoczny na podglądzie jest poglądowy. Dobierz go osobno.'
      : role === 'bowl'
        ? 'Sprawdź, jaki stelaż lub szafka pasuje do umywalki.'
        : card?.front;
  const tap =
    card?.tapIncluded === true
      ? 'Bateria w zestawie.'
      : card?.tapIncluded === false
        ? 'Bateria osobno.'
        : 'Sprawdź, czy bateria jest w zestawie.';
  const note = [extra, tap].filter(Boolean).join(extra?.endsWith('.') ? ' ' : ' · ');
  return { role, title, line, extra, tap, note };
}
