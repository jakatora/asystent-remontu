import type { RoomDesign } from '@/types/room-designer';
import { CLINKER_PACKS } from '@/data/designer-clinker';
import { STEGU_SUPPLIES } from '@/data/designer-stegu';
import { LINERIO_GLUE } from '@/data/designer-linerio';
import type { FinishProduct } from './finish-catalog';
import { gypsumCard } from './gypsum';
import type { SupplyLine } from './supplies';
import type { finishAreas } from './surface-measure';
import { isWithdrawn } from './withdrawn-products';

type FixedPack = { store: string; sku: string; sourceUrl: string; unit: string };
const goodId = (p: FixedPack) => 'store:' + p.store + ':' + p.sku;
export const clinkerId = (c: { sku: string }) => 'supply-clinker-' + c.sku;
const clinkerGoods = new Map(CLINKER_PACKS.map((c) => [clinkerId(c), goodId(c)]));
export const isClinkerSupply = (id: string) => clinkerGoods.has(id);
const steguId = (part: string) => 'supply-stegu-' + part;
export const linerioGlueId = 'supply-vox-linerio-290';
const byId = new Map(STEGU_SUPPLIES.map((p) => [steguId(p.part), goodId(p)]));
export const isSteguSupply = (id: string) => byId.has(id);

// Keep shopping, edited rates and credits tied to the same SKU even after Undo.
export function fixedGoodId(id: string) {
  return id === linerioGlueId ? goodId(LINERIO_GLUE) : (byId.get(id) ?? clinkerGoods.get(id));
}

export function acceptsPack(d: RoomDesign, card: FixedPack) {
  if (isWithdrawn(card.sourceUrl)) return false;
  const id = goodId(card);
  const prior = d.goods?.find((g) => g.id === id || g.url === card.sourceUrl);
  return (
    !prior ||
    (prior.id === id &&
      prior.url === card.sourceUrl &&
      prior.unit === card.unit &&
      !d.ownedItemIds?.includes(id))
  );
}

export function steguEligible(d: RoomDesign, p?: FinishProduct) {
  return (
    !!p &&
    !!gypsumCard(p) &&
    d.roomType !== 'lazienka' &&
    d.priceOverrides?.['wall-mount-' + p.id] == null &&
    STEGU_SUPPLIES.every((card) => acceptsPack(d, card))
  );
}

// source: https://stegu.pl/produkt/klej-powerelastik/
// source: https://stegu.pl/produkt/grunt/
// source: https://stegu.pl/produkt/zywy-kolor-do-kamienia/
// Manufacturer figures for one application on the prepared net wall. Keep
// fractional demand until matching packs have been pooled across rooms.
const consumption = {
  glue: {
    area: 1.5,
    note: 'Do ok. 1,5 m² z 5 kg według producenta. Sklep podaje do 2,5 m². Sprawdź etykietę i podłoże przed zakupem.',
  },
  primer: { area: 50, note: 'Do 50 m² z 5 l. Wydajność zależy od chłonności ściany.' },
  seal: {
    area: 8,
    note: 'Przyjęto 8 m² z 2 l na jedną warstwę. Producent podaje 8–10 m². Sprawdź zmianę odcienia na próbce.',
  },
};

export function steguSupplies(d: RoomDesign, surfaces: ReturnType<typeof finishAreas>): SupplyLine[] {
  const net = surfaces.reduce(
    (area, g) => area + (g.wall > 0 && steguEligible(d, g.product) ? g.wall : 0),
    0
  );
  if (!net) return [];
  const area = String(Math.round(net * 100) / 100).replace('.', ',');
  return STEGU_SUPPLIES.map((card) => {
    const rate = consumption[card.part];
    const packDemand = net / rate.area;
    const quantity = Math.max(1, Math.ceil(packDemand - 1e-9));
    return {
      id: steguId(card.part),
      shop: card.store,
      name: card.name,
      sourceUrl: card.sourceUrl,
      image: card.image,
      unit: card.unit,
      unitPricePLN: card.value,
      totalPLN: (quantity * Math.round(card.value * 100)) / 100,
      priceKind: 'zweryfikowana',
      quantity,
      packDemand,
      note:
        'Ściany netto · ' +
        area +
        ' m². ' +
        rate.note +
        ' Stegu · ' +
        card.fetchedAt.split('-').reverse().join('.') +
        '.',
    };
  });
}
