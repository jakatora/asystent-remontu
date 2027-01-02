import { PAINT_CARDS } from '@/data/designer-paint-tools';
import type { RoomDesign, RoomGood } from '@/types/room-designer';
import { asShopGood, linkedCards, installationCards, isWithdrawn } from './local-shop';
import { parseProductLink } from './product-link';
import { adhesiveNeed } from './adhesive';
import { isClinkerSupply, isSteguSupply } from './wall-supplies';
import { linerioGlueId } from './linerio-glue';
import { estimateSupplies } from './supplies';
import { finishAreas } from './surface-measure';

const items = new Map<string, RoomGood>();
const consumables = new Set(['5902628015235']);
function add(code: string, url: string) {
  const hit = parseProductLink(url);
  if (!hit || isWithdrawn(url)) return;
  const good = asShopGood(hit, !consumables.has(code));
  if (good.image && good.price != null) items.set(code, good);
}
const notches: Record<number, string> = {
  4: '5905061085827',
  6: '5905061033033',
  8: '5905061033040',
  10: '5905061033057',
  12: '5905061060299',
};
const brico = new Set([
  ...Object.values(notches),
  '5902062112316',
  '5907776919527',
  '5905061085728',
  // source: https://www.bricomarche.pl/wyciskacz-do-mas-plastycznych-szkieletowy-condor
  '5902143118657',
  '5902628015235',
  '8016738716351',
  '4006825602241',
  '4006825619720',
]);
for (const [url, c] of Object.entries(linkedCards)) {
  if (c.ean && brico.has(c.ean) && parseProductLink(url)?.store === 'bricomarche') add(c.ean, url);
}
for (const [url, c] of installationCards) if (c.group === 'tools') add(c.sku, url);

export interface WorkGroup {
  id: string;
  title: string;
  help: string;
  products: RoomGood[];
}
export function toolKit(design: RoomDesign) {
  const groups: WorkGroup[] = [];
  function group(id: string, title: string, help: string, ...codes: string[]) {
    const products = codes
      .flatMap((k) => (items.has(k) ? [items.get(k)!] : []))
      .sort((a, b) => a.price! - b.price!);
    if (products.length) groups.push({ id, title, help, products });
  }
  const supplies = estimateSupplies(design);
  const clinker = supplies.some(s=>isClinkerSupply(s.id));
  const gypsum = supplies.some((s) => isSteguSupply(s.id));
  const tiling = supplies.some((s) => s.family === 'adhesive');
  const paint = finishAreas(design).some((s) => s.finish === 'paint' && s.wall + (s.ceiling ?? 0) > 0);
  const waterproof = supplies.some((s) => s.family === 'waterproofing');
  group(
    'measure',
    'Pomiary',
    'Wybierz jedną miarę. Poziomica przyda się przy montażu.',
    '5902062112316',
    '85609122',
    '156607',
    '5907776919527'
  );
  if (tiling || clinker) {
    const parts = adhesiveNeed(design).parts;
    const sizes = [...new Set(parts.flatMap((p) => (p.notch ? [p.notch] : [])))].sort((a, b) => a - b);
    const other = clinker || parts.some((p) => !p.notch);
    const hints = sizes.map(
      (n) =>
        n +
        ' mm · ' +
        parts
          .filter((p) => p.notch === n)
          .map((p) => p.label)
          .join(', ')
    );
    if (clinker) hints.push('Do klinkieru dobierz ząb pacy zgodnie z kartą kleju i podłożem.');
    if (parts.some((p) => p.combined))
      hints.push('Dla wielkiego formatu przyjęto metodę kombinowaną. Dobierz pacę do konkretnej okładziny.');
    if (parts.some((p) => !p.notch && !p.combined))
      hints.push('Gdy rozmiar zęba nie jest podany, sprawdź go w karcie kleju.');
    group(
      'trowel',
      'Rozprowadzanie kleju',
      hints.join('\n'),
      ...sizes.map((n) => notches[n]),
      ...(other ? Object.values(notches).filter((code) => !sizes.map((n) => notches[n]).includes(code)) : [])
    );
    group(
      'tiles',
      'Docinanie i mieszanie',
      'Sprawdź zakres cięcia i grubość płytki. Przy pojedynczym remoncie rozważ wypożyczenie.',
      '8016738716351',
      '4006825602241'
    );
    group('grout', 'Fugowanie', 'Gąbkę liczymy osobno w każdym pomieszczeniu.', '5902628015235');
  }
  const silicone = supplies.some((s) => s.family === 'silicone');
  if (supplies.some((s) => s.id === linerioGlueId))
    group(
      'seal',
      silicone ? 'Klej do lameli i silikon' : 'Klej do lameli',
      'Wyciskacz do kleju VOX. Sprawdź dopasowanie do kartusza 290 ml.',
      '5902143118657'
    );
  else if (silicone) group('seal', 'Silikonowanie', 'Do kartuszy z silikonem.', '5905061085728');
  // source: https://stegu.pl/porady/instrukcje-montazu/instrukcja-montazu-plytek-gipsowych-ceglopodobnych-z-gotowa-fuga/
  if (gypsum)
    group(
      'gypsum',
      'Docinanie płytek gipsowych',
      'Stegu zaleca piłkę do drewna. Wybierz jedną i sprawdź cięcie na próbce. Do wyrównania krawędzi przyda się tarka do gipsu.',
      '3663602820000',
      '3663602494331'
    );
  if (paint || waterproof || tiling || gypsum || clinker)
    group('primer','Pędzel do gruntowania','Porównaj ławkowce. Wybierz jeden zgodnie z zaleceniami producenta gruntu.',...PAINT_CARDS.filter(c=>c.primer).map(c=>c.sku));
  if (paint || waterproof || gypsum || clinker)
    group(
      'roll',
      paint ? 'Malowanie i gruntowanie' : 'Gruntowanie',
      (gypsum || clinker) && !paint && !waterproof
        ? 'Dobierz pędzel do podłoża i gruntu. Sprawdź zalecenia na opakowaniu.'
        : 'Dobierz wałek i pędzel do podłoża oraz stosowanego preparatu.',
      '82798174',
      ...(paint || waterproof ? ['82799950', '72102'] : [])
    );
  if (supplies.some((s) => s.id.includes('underlay') || s.id === linerioGlueId))
    group('cut', 'Docinanie paneli', 'Dobierz brzeszczot do materiału.', '4006825619720');
  if (design.items.length || design.openings.length)
    group(
      'drill',
      'Montaż wyposażenia',
      'Opcjonalnie. Sprawdź wymagania mocowania i podłoża.',
      '0088381096614'
    );
  return groups;
}
