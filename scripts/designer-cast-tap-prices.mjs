// Supplement missing bathroom mixer prices from Castorama's primary seller block.
// Usage: node scripts/designer-cast-tap-prices.mjs observations.json [--preview]
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const path = (name) => new URL('../artifacts/mobile/data/' + name + '.ts', import.meta.url);
const target = path('designer-cast-tap-prices');
function records(file) {
  return readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .filter((l) => /^  \{".*\},$/.test(l))
    .map((l) => JSON.parse(l.trim().slice(0, -1)));
}
const catalog = new Map(
  records(path('designer-bath-taps'))
    .filter((t) => t.store === 'castorama')
    .map((t) => [t.sku, t])
);
const seller = 'Sprzedaje i wysyła przedsiębiorca: Castorama Polska';
const end = '## Szczegóły dotyczące produktu';
// The retailer added brands or standardised the name of the finish for these SKUs.
// Only exact reviewed titles are allowed, never a partial match to another colour.
const verifiedNames = new Map([
  ['5905358211106', 'Bateria natryskowa Kuchinox Vilar czarna'],
  ['5905358211144', 'Bateria natryskowa Kuchinox Vilar różowe złoto'],
  ['5059340725185', 'Bateria umywalkowa GoodHome Maza M tytan'],
  ['4059625168813', 'Bateria umywalkowa Hansgrohe MySport M chrom'],
  ['5902273571858', 'Bateria umywalkowa podtynkowa Valvex Harris chrom'],
  ['5901912880146', 'Bateria umywalkowa Orinoco Riva złota'],
  ['5052931306299', 'Bateria umywalkowa Cooke & Lewis Salaman chrom'],
  ['5905358211045', 'Bateria umywalkowa Kuchinox Vilar chrom'],
  ['5905358211090', 'Bateria umywalkowa Kuchinox Vilar wysoka czarna'],
  ['5059340725031', 'Bateria umywalkowa wysoka GoodHome Maza XL tytan'],
  ['5901912880122', 'Bateria umywalkowa wysoka Orinoco Riva czarna'],
  ['5901912880115', 'Bateria umywalkowa wysoka Orinoco Riva złota'],
  ['5905358211076', 'Bateria wannowa Kuchinox Vilar czarna'],
]);
const day = (s) =>
  /^\d{4}-\d\d-\d\d$/.test(s) &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString().slice(0, 10) === s;

export function readTapOffer(row, product = catalog.get(row?.sku)) {
  const { sku, sourceUrl, lines, fetchedAt, image } = row ?? {};
  if (
    !product ||
    product.sku !== sku ||
    product.store !== 'castorama' ||
    product.sourceUrl !== sourceUrl ||
    !sourceUrl.endsWith('/' + sku + '_CAPL.prd') ||
    (image != null &&
      (typeof image !== 'string' ||
        !/^https:\/\/media2\.castorama\.pl\/is\/image\/CastoramaPL\/[a-z0-9-]+~\d{13}_\w+\?%24MOB_PREV%24=&%24height=600&%24width=600$/i.test(
          image
        ) ||
        !image.includes('~' + sku + '_'))) ||
    !day(fetchedAt) ||
    fetchedAt < product.fetchedAt ||
    !Array.isArray(lines) ||
    !lines.every((l) => typeof l === 'string') ||
    !lines[0]?.startsWith('# ') ||
    lines.at(-1) !== end ||
    lines.filter((l) => l.startsWith('#') && l !== '### Wycofany z oferty').length !== 2 ||
    lines.filter((l) => l.startsWith('Sprzedaje')).length !== 1 ||
    lines[1] !== seller
  )
    return;
  const title = lines[0].slice(2);
  if (title !== product.name && title !== verifiedNames.get(sku)) return;
  const priceLines = lines.filter((l) => /(?:^|\s)zł(?:\s|$|~)/.test(l));
  if (priceLines.length !== 1) return;
  const price = priceLines[0].match(
    /^(?:Oryginalna cena (\d+(?:,\d{1,2})?) zł~~\1 zł~~ -(\d{1,2})%)?(\d+(?:,\d{1,2})?) zł \/ szt\.$/
  );
  if (!price) return;
  const value = Number(price[3].replace(',', '.'));
  if (
    value <= 0 ||
    (product.value != null && product.value !== value) ||
    value >= 100000 ||
    (price[1] &&
      (value >= Number(price[1].replace(',', '.')) ||
        Math.abs(100 * (1 - value / Number(price[1].replace(',', '.'))) - Number(price[2])) > 1))
  )
    return;
  const states = lines.filter((l) => /koszyka|sprzedaży stacjonarnej|nie jest już dostępny/.test(l));
  if (
    states.length > 1 ||
    lines.includes('### Wycofany z oferty') !==
      states.includes('Niestety ten produkt nie jest już dostępny w naszej ofercie')
  )
    return;
  const state =
    states[0] === 'Niestety ten produkt nie jest już dostępny w naszej ofercie'
      ? 'retired'
      : states[0] === 'Produkt dostępny wyłącznie w sprzedaży stacjonarnej w sklepach Castorama.'
        ? 'shop'
        : states[0] === '[Input]Dodaj do koszyka'
          ? 'cart'
          : 'verify';
  return {
    sourceUrl,
    sku,
    store: 'castorama',
    fetchedAt,
    currency: 'PLN',
    unit: 'szt.',
    state,
    image,
    value: state === 'retired' ? undefined : value,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const rows = JSON.parse(readFileSync(process.argv[2], 'utf8'));
  const all = existsSync(target) ? records(target) : [];
  const items = new Map(all.map((t) => [t.sku, t]));
  const seen = new Set();
  for (const row of rows) {
    const t = readTapOffer(row);
    if (!t || seen.has(t.sku) || items.get(t.sku)?.fetchedAt > t.fetchedAt)
      throw new Error('Review failed for ' + row.sku);
    seen.add(t.sku);
    items.set(t.sku, { ...t, image: t.image ?? items.get(t.sku)?.image });
  }
  const output = [
    '// Generated by scripts/designer-cast-tap-prices.mjs.',
    "import type { TapOffer } from '@/features/room-designer/reviewed-bath-taps';",
    'export const CAST_TAP_PRICES: readonly TapOffer[] = [',
  ];
  const stats = {};
  for (const t of [...items.values()].sort((a, b) => a.sku.localeCompare(b.sku))) {
    stats[t.state] = (stats[t.state] ?? 0) + 1;
    output.push('  // source: ' + t.sourceUrl, '  ' + JSON.stringify(t) + ',');
  }
  output.push('];', '');
  console.log(stats);
  if (!process.argv.includes('--preview')) writeFileSync(target, output.join('\n'));
}
