import type { RoomDesign } from '@/types/room-designer';
import { LINERIO_GLUE as glue } from '@/data/designer-linerio';
import { SLAT_CARDS } from '@/data/designer-slat-panels';
import type { FinishProduct } from './finish-catalog';
import { slatQuantity } from './slat-panels';
import type { SupplyLine } from './supplies';
import type { finishAreas } from './surface-measure';
import { isWithdrawn } from './withdrawn-products';

export const linerioGlueId = 'supply-vox-linerio-290';
export const linerioGoodId = 'store:' + glue.store + ':' + glue.sku;

// source: https://media2.castorama.pl/is/content/CastoramaPL/5905952290439_SDS_PL_CPpdf
// Only the confirmed profiles, not lookalike panels. XS uses a different pattern.
const profiles = new Map(
  SLAT_CARDS.filter(
    (c) =>
      /\bVOX\b/i.test(c.name) &&
      /\bLinerio [SML]-Line\b/i.test(c.name) &&
      c.widthMm === 122 &&
      c.lengthMm === 2650
  ).map((c) => ['finish:store:' + c.store + ':' + c.sku, c.sourceUrl])
);

export function linerioEligible(d: RoomDesign, p?: FinishProduct) {
  if (
    !p ||
    p.wallFinish !== 'slats' ||
    !p.sourceUrl ||
    profiles.get(p.id) !== p.sourceUrl ||
    p.tileWM !== 0.122 ||
    p.tileHM !== 2.65 ||
    d.priceOverrides?.['wall-mount-' + p.id] != null ||
    isWithdrawn(glue.sourceUrl)
  )
    return false;
  // Do not infer the contents of a differently labelled older manual purchase.
  const prior = d.goods?.find((g) => g.id === linerioGoodId || g.url === glue.sourceUrl);
  return (
    !prior ||
    (prior.id === linerioGoodId &&
      prior.url === glue.sourceUrl &&
      prior.unit === glue.unit &&
      !d.ownedItemIds?.includes(prior.id))
  );
}

// source: https://api-bw.vox.pl/file/product/category/instruction/VOX-Instrukcja-monta%C5%BCu-Linerio-52024.pdf#page=6
// source: https://vox.pl/product/klej-montazowy-20325
// source: https://www.bricomarche.pl/klej-montazowy-uniwersalny-290-ml-vox
// Scenario for vertical panels: two continuous beads per installed column as in
// drawing 2. A top insert does not extend the run beyond the room height.
// The advertised "up to 6 m²" alone does not capture this narrow profile.
export function linerioSupply(d: RoomDesign, areas: ReturnType<typeof finishAreas>): SupplyLine | undefined {
  let columns = 0;
  for (const { product, wall, sides } of areas) {
    if (!product || wall <= 0 || !linerioEligible(d, product)) continue;
    columns += slatQuantity(d, product, wall, sides).slats!.columns;
  }
  if (!columns) return;
  const lengthMm = columns * 2 * Math.round(d.heightM * 1000);
  const packDemand = lengthMm / 22000;
  const quantity = Math.ceil(packDemand);
  const metres = String(lengthMm / 1000).replace('.', ',');
  return {
    id: linerioGlueId,
    shop: glue.store,
    name: glue.name,
    sourceUrl: glue.sourceUrl,
    image: glue.image,
    unit: glue.unit,
    unitPricePLN: glue.value,
    totalPLN: (quantity * Math.round(glue.value * 100)) / 100,
    priceKind: 'zweryfikowana',
    quantity,
    packDemand,
    note:
      'Linerio · liczba pasów ' +
      columns +
      '. Szacunek dla dwóch pionowych spoin Ø 4 mm na pas, bez odliczania otworów. ' +
      metres +
      ' m spoiny przy ok. 22 m z kartusza. Bez listew i robocizny. Sprawdź zużycie na swoim podłożu. Bricomarché · ' +
      glue.fetchedAt.split('-').reverse().join('.') +
      '.',
  };
}
