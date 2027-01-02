import type { RoomDesign, WallId } from '@/types/room-designer';
import { SLAT_CARDS, type SlatCard } from '@/data/designer-slat-panels';
import type { FinishProduct, FinishQuantity, ColorFamily } from './finish-catalog';
import { finishProperties } from './finish-properties';
import { wallSegments } from './room-shape';
import { isLinerioPanel } from './linerio-placement';
import { stores } from './store-finishes';

// Approximate front colours used only by the preview.
const shades: Record<string, [ColorFamily, string]> = {
  jasny: ['jasny', '#DFBF98'],
  naturalny: ['bez', '#CAAA83'],
  dąb: ['bez', '#BC8F60'],
  kremowy: ['jasny', '#D9CFC0'],
  czarny: ['ciemny', '#292727'],
  biały: ['jasny', '#EBEBE8'],
  granatowy: ['ciemny', '#293442'],
  zielony: ['kolor', '#364233'],
  mocca: ['ciemny', '#875E43'],
  czekoladowy: ['ciemny', '#613D29'],
  orzech: ['ciemny', '#916D54'],
  ciemny: ['ciemny', '#634930'],
  szary: ['szary', '#908F90'],
  antracyt: ['ciemny', '#454448'],
  akacja: ['bez', '#B89372'],
  miedziany: ['kolor', '#A3755D'],
  korek: ['bez', '#A7866D'],
};
const pl = (n: number) => String(n).replace('.', ',');
function verticalPanel(f: SlatCard): FinishProduct {
  const [colorFamily, color] = shades[f.tone];
  const packageM2 = (f.widthMm * f.lengthMm) / 1e6;
  const formatLabel = pl(f.widthMm / 10) + ' × ' + pl(f.lengthMm / 10) + ' cm';
  return {
    id: 'finish:store:' + f.store + ':' + f.sku,
    namePl: f.name,
    sourceUrl: f.sourceUrl,
    image: f.image,
    fetchedAt: f.fetchedAt,
    packagePricePLN: f.value,
    priceKind: f.value == null ? 'sprawdz' : 'zweryfikowana',
    pricePerM2: f.value == null ? undefined : f.value / packageM2,
    category: 'panele-scienne',
    wallFinish: 'slats',
    dryOnly: true,
    appliesTo: 'wall',
    packageM2,
    piecesPerPack: 1,
    soldByPiece: true,
    wasteRatio: 0,
    packEan: f.ean,
    tileArticle: f.article,
    ...finishProperties({ name: f.name, kind: 'wall-panel' }),
    formatLabel,
    tileWM: f.widthMm / 1000,
    tileHM: f.lengthMm / 1000,
    colorFamily,
    color,
    shops: [],
    searchKeywords: ['panel lamelowy lamel lamela lamele lameli lamelki ścienne', f.tone, /natural black/i.test(f.name) ? 'czarny' : '', f.sku, f.ean, f.article]
      .filter(Boolean)
      .join(' '),
    notesPl: stores[f.store] + ' · Sprawdź szerokość krycia przed zakupem.',
  };
}
// Use the same verified aliases in Products, local shop suggestions and the
// wall picker. Eligibility is checked separately against the selected wall.
export const SLAT_PANELS = SLAT_CARDS.map((card) => {
  const panel = verticalPanel(card);
  return isLinerioPanel(panel)
    ? { ...panel, searchKeywords: panel.searchKeywords + ' łazienka łazienki łazience łazienkowe łazienkowa' }
    : panel;
});

export type SlatPlan = {
  columns: number;
  panelMm: number;
  runs: number[];
  fullRows: number;
  insertMm: number;
  insertCount: number;
};

// One vertical lane must have its own full width. Offcuts from the last lane
// at a corner or from openings are not assumed usable on a different run.
export function slatQuantity(
  design: RoomDesign,
  p: FinishProduct,
  areaM2: number,
  sides: readonly WallId[],
  override?: number
): FinishQuantity {
  const runs = wallSegments(design)
    .filter((s) => areaM2 > 0 && sides.includes(s.wall))
    .map((s) => Math.ceil(Math.hypot(s.x2 - s.x1, s.y2 - s.y1) / p.tileWM - 1e-8));
  const columns = runs.reduce((sum, n) => sum + n, 0);
  const height = Math.round(design.heightM * 1000),
    panelMm = Math.round(p.tileHM * 1000);
  // A full-height lane takes one panel even when the ceiling is low. For a taller
  // wall cut identical top pieces from extra panels, allowing 3 mm per cut.
  const fullRows = Math.max(1, Math.floor(height / panelMm));
  const insertMm = Math.max(0, height - fullRows * panelMm);
  const perPanel = insertMm ? Math.max(1, Math.floor((panelMm + 3) / (insertMm + 3))) : 0;
  const insertCount = perPanel ? Math.ceil(columns / perPanel) : 0;
  const packages = columns * fullRows + insertCount;
  const price = override ?? p.packagePricePLN ?? null;
  return {
    slats: { columns, panelMm, runs, fullRows, insertMm, insertCount },
    packages,
    packDemand: packages,
    areaM2: Math.round(areaM2 * 100) / 100,
    withWasteM2: Math.round(packages * p.packageM2 * 100) / 100,
    unitPricePLN: price,
    totalPLN: price == null ? null : (Math.round(price * 100) * packages) / 100,
  };
}

export function slatLabel(plan: SlatPlan) {
  const { columns, panelMm, runs, fullRows, insertMm, insertCount } = plan;
  const base = 'Pasy pionowe · ' + (runs.length > 1 ? runs.join(' + ') + ' = ' : '') + columns;
  const height = ' · wysokość panelu ' + pl(panelMm / 10) + ' cm';
  const join = insertMm > 0 || fullRows > 1;
  const top = insertMm
    ? ' Docinki po ' +
      pl(insertMm / 10) +
      ' cm. Dodatkowe panele · ' +
      insertCount +
      ' szt. (3 mm na cięcie).'
    : '';
  return (
    base +
    height +
    '. ' +
    (join
      ? 'Potrzebne łączenie na wysokości. Sprawdź możliwość montażu.' + top
      : 'Bez łączenia na wysokości.') +
    ' Bez odliczania otworów.'
  );
}
