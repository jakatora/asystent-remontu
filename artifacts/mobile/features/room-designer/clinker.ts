import type { RoomDesign, TileGrid } from '@/types/room-designer';
import { MK_TILES } from '@/data/designer-merkury-tiles';
import { CLINKER_PACKS, CLINKER_THICKNESS_MM } from '@/data/designer-clinker';
import type { FinishProduct } from './finish-catalog';
import type { SupplyLine } from './supplies';
import type { finishAreas } from './surface-measure';
import { DEFAULT_DEPTH_MM, groutKg } from './grout';
import { acceptsPack, clinkerId } from './wall-supplies';
import { readTileGrid } from './tile-layout';

const tiles = new Map(
  MK_TILES.filter((t) => CLINKER_THICKNESS_MM.has(t.sku)).map((t) => [
    'tile:store:merkurymarket:' + t.sku,
    { ...t, thicknessMm: CLINKER_THICKNESS_MM.get(t.sku)! },
  ])
);
export function clinkerCard(p?: FinishProduct) {
  if (!p || p.wallFinish !== 'tiles' || p.appliesTo !== 'wall') return;
  const tile = tiles.get(p.id);
  if (
    tile &&
    p.sourceUrl === tile.sourceUrl &&
    p.packageM2 === tile.pack &&
    p.piecesPerPack === tile.count &&
    p.tileWM === 0.065 &&
    p.tileHM === 0.245
  )
    return tile;
}

type Pack = (typeof CLINKER_PACKS)[number];
type Tone = TileGrid['grout'];
const matching = (tone: Tone) => CLINKER_PACKS.filter((c) => c.part !== 'grout' || c.tone === tone);
export function clinkerEligible(d: RoomDesign, p?: FinishProduct) {
  const tile = clinkerCard(p),
    grid = readTileGrid(d.wallTileGrid);
  if (
    !p ||
    !tile ||
    !grid?.jointMm ||
    d.roomType === 'lazienka' ||
    d.priceOverrides?.['wall-mount-' + p.id] != null
  )
    return false;
  // Two verified formats. A depth beyond the facing requires confirmation.
  return (
    (grid.depthMm ?? DEFAULT_DEPTH_MM) <= tile.thicknessMm &&
    matching(grid.grout).every((card) => acceptsPack(d, card))
  );
}

const shopId = (c: Pack) => 'store:' + c.store + ':' + c.sku;
const loose = (d: RoomDesign | undefined, c: Pack) => d?.goods?.find((g) => g.id === shopId(c));
const price = (d: RoomDesign | undefined, c: Pack) =>
  d?.priceOverrides?.[clinkerId(c)] ?? d?.priceOverrides?.[shopId(c)] ?? loose(d, c)?.price ?? c.value;
const packs = (n: number) => Math.max(0, Math.ceil(n - 1e-9));

// Five small packs and two large packs both provide 10 kg. Check just one
// period of the more expensive size, preserving any previously listed packs.
export function clinkerMix(kg: number, tone: Tone, d?: RoomDesign) {
  const bag = (size: 2 | 5) => {
    const card = CLINKER_PACKS.find((c) => c.part === 'grout' && c.tone === tone && c.kg === size)!;
    return {
      offer: { ...card, id: clinkerId(card) },
      size,
      cents: Math.round(price(d, card) * 100),
      minimum: loose(d, card)?.quantity ?? 0,
    };
  };
  const small = bag(2),
    large = bag(5);
  const [a, b] = small.cents * 5 >= large.cents * 2 ? [small, large] : [large, small];
  const need = kg - a.minimum * a.size - b.minimum * b.size;
  const mix = (x: number) => {
    const y = packs((need - x * a.size) / b.size);
    const count = x + a.minimum,
      other = y + b.minimum;
    return {
      cost: count * a.cents + other * b.cents,
      extra: x * a.size + y * b.size - need,
      choices: [
        { offer: a.offer, quantity: count },
        { offer: b.offer, quantity: other },
      ].filter((v) => v.quantity > 0),
    };
  };
  let best = mix(0);
  for (let n = 1; n < b.size; n++) {
    const check = mix(n);
    if (check.cost < best.cost || (check.cost === best.cost && check.extra < best.extra)) best = check;
  }
  return best;
}

// source: https://ultrament.pl/produkty/flexo-klej/
// source: https://www.leroymerlin.pl/produkty/grunt-gleboko-penetrujacy-uni-grunt-5l-atlas-40515811.html
// source: https://www.atlas.com.pl/wp-content/uploads/2026/08/atlas_fuga_ceramiczna_plik_karta-techniczna.pdf#page=6
export function clinkerSupplies(d: RoomDesign, surfaces: ReturnType<typeof finishAreas>): SupplyLine[] {
  const net = surfaces.reduce(
    (sum, g) => sum + (g.wall > 0 && clinkerEligible(d, g.product) ? g.wall : 0),
    0
  );
  if (!net) return [];
  const grid = d.wallTileGrid!,
    tone = grid.grout;
  const kg = groutKg(net, 0.065, 0.245, grid);
  const cards = matching(tone);
  const fixed = cards.some(
    (c) =>
      c.part === 'grout' &&
      (loose(d, c) || d.priceOverrides?.[clinkerId(c)] != null || d.ownedItemIds?.includes(clinkerId(c)))
  );
  const amounts = clinkerMix(kg, tone, d).choices;
  const result: SupplyLine[] = [];
  const pl = (x: number) => String(Math.round(x * 100) / 100).replace('.', ',');
  for (const card of cards) {
    const grout = card.part === 'grout';
    const packDemand = grout
      ? (amounts.find((a) => a.offer.sku === card.sku)?.quantity ?? 0)
      : net / (card.part === 'glue' ? 25 * 0.41 : 25);
    if (!packDemand) continue;
    const quantity = grout ? packDemand : packs(packDemand);
    const note =
      card.part === 'glue'
        ? 'Około 0,41 m² z 1 kg kleju. Sprawdź podłoże i grubość warstwy.'
        : card.part === 'primer'
          ? 'Dla chłonnej ściany przyjęto 25 m² z 5 l. Sprawdź, czy potrzebujesz gruntu.'
          : 'Spoina ' +
            pl(grid.jointMm) +
            ' × ' +
            pl(grid.depthMm ?? DEFAULT_DEPTH_MM) +
            ' mm. Razem ok. ' +
            pl(Math.ceil(kg * 100) / 100) +
            ' kg w tym kolorze. Sprawdź odcień i zabrudzenia na próbce.';
    result.push({
      id: clinkerId(card),
      shop: card.store,
      name: card.name,
      sourceUrl: card.sourceUrl,
      image: card.image,
      unit: card.unit,
      unitPricePLN: card.value,
      totalPLN: Math.round(quantity * card.value * 100) / 100,
      priceKind: 'zweryfikowana',
      quantity,
      packDemand,
      ...(grout && !fixed ? { clinker: { tone }, demand: kg } : {}),
      note:
        'Klinkier · ' +
        pl(net) +
        ' m² netto. ' +
        note +
        ' Leroy Merlin · ' +
        card.fetchedAt.split('-').reverse().join('.') +
        '.',
    });
  }
  return result;
}
