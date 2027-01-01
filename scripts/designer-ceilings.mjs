// Standalone import. Inputs are exact sitemap cards, readings of manufacturer
// swatches and compact price observations from the corresponding product pages.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const directions = [
  // source: https://www.quality-cover.com/farba-ceramiczna
  ['Ceramiczna Do Ścian i Sufitów', 'ceramiczna', true],
  // source: https://www.quality-cover.com/farba-lateksowa
  ['Lateksowa Do Ścian i Sufitów', 'lateksowa', false],
  // source: https://www.quality-cover.com/farba-lateksowa-premium
  ['Lateksowa Premium Plamoodporna do Ścian i Sufitów', 'lateksowa-premium', false],
];
// source: https://www.quality-cover.com/colors/interior_paints
function swatchFor(code, swatches) {
  if (!code) return;
  const info = swatches[code];
  if (
    !info ||
    !/^#[0-9A-F]{6}$/.test(info.hex) ||
    !/^https:\/\/api\.quality-cover\.com\/storage\/colors\/interior_paints\/[a-z_]+\/\d{4}\.webp$/.test(
      info.url
    ) ||
    !info.url.endsWith('/' + code.slice(1) + '.webp')
  )
    throw new Error('Review swatch ' + code);
  return info.hex;
}

export function priceReading(card, lines, liters) {
  if (!lines?.length) return {};
  const text = lines.join('\n').replace(/[ \t]+/g, ' ');
  const header = text.match(/^Numer artykułu: (\d+)(?: \1)?\n# ([^\n]+)/m);
  const capacity = text.match(/^Pojemność \(w l\)(?: \|)? (\d+)$/m);
  if (
    header?.[1] !== card.sku ||
    header[2] !== card.name ||
    Number(capacity?.[1]) !== liters ||
    !/^Sprzedawane i wysyłane przez 【\d+†Q-COVER】$/m.test(text) ||
    !/^Zastosowanie(?: \|)? 2 warstwy$/m.test(text)
  )
    return {};
  const seller = 'Q-COVER';
  const beforeSeller = text.split('Sprzedawane i wysyłane przez')[0];
  const prices = Array.from(beforeSeller.matchAll(/Sprzedany (\d+(?:,\d{1,2})?) zł/g), (m) =>
    Number(m[1].replace(',', '.'))
  );
  if (prices.length !== 1 || !(prices[0] > 0)) return { seller };
  const label = beforeSeller.match(/^## ([\d,]+) PLN$/m);
  if (label && Number(label[1].replace(',', '.')) !== prices[0]) return { seller };
  return { seller, value: prices[0] };
}

export function parseShade(card, swatches, reading, day) {
  const { store, sku, url, image, name } = card;
  if (
    store !== 'leroymerlin' ||
    !/^\d{8}$/.test(sku) ||
    !/^https:\/\/www\.leroymerlin\.pl\/produkty\/farba-[\w-]+\.html$/.test(url) ||
    !url.endsWith('-' + sku + '.html') ||
    !/^https:\/\/media\.adeo\.com\/mkp\/[\w-]+\/media\.(?:jpg|jpeg|png)$/i.test(image)
  )
    throw new Error('Check source ' + sku);
  const family = directions.find(([prefix]) => name.startsWith('Farba ' + prefix + ' Q-Cover '));
  const m = name.match(/ Q-Cover (.+?)(?: (H\d{4}))? Głęboki Mat (2|5|10)L$/);
  if (!family || !m || (!m[2] && !['Super Biała', 'Śnieżny biały'].includes(m[1])))
    throw new Error('Check product ' + sku);
  const [, colour, code, size] = m;
  const liters = Number(size);
  return {
    sourceUrl: url,
    store,
    sku,
    image,
    name,
    colour,
    kind: 'paint',
    liters,
    coverage: 7,
    coats: 2,
    ceiling: true,
    bath: family[2],
    shade: code ?? 'biała',
    hex: swatchFor(code, swatches),
    detail: 'Krycie i liczba warstw według producenta Q-Cover',
    series: 'q-' + family[1],
    currency: 'PLN',
    fetchedAt: day,
    ...priceReading(card, reading, liters),
  };
}

export function generate(input) {
  const { cards, swatches, readings, extra, day } = input;
  if (!/^\d{4}-\d\d-\d\d$/.test(day)) throw new Error('Missing date');
  const data = cards.map((t) => parseShade(t, swatches, readings[t.sku], day)).concat(extra);
  const keys = new Set();
  const strings = data.map((p) => {
    const k = p.store + ':' + p.sku;
    if (
      keys.has(k) ||
      p.kind !== 'paint' ||
      p.currency !== 'PLN' ||
      p.fetchedAt !== day ||
      !p.ceiling ||
      !(p.coverage > 0 && p.coats > 0 && p.liters > 0) ||
      (p.value != null && !(p.value > 0)) ||
      !p.sourceUrl.startsWith('https://www.' + p.store + '.pl/') ||
      /[\r\n]/.test(p.sourceUrl)
    )
      throw new Error('Check paint ' + k);
    keys.add(k);
    const { sourceUrl, ...row } = p;
    return '  // source: ' + sourceUrl + '\n  ' + JSON.stringify([sourceUrl, row]) + ',';
  });
  const header = directions
    .map(([, slug]) => '// source: https://www.quality-cover.com/farba-' + slug)
    .join('\n');
  return (
    '// Generated with scripts/designer-ceilings.mjs. Colour previews are approximate.\n// source: https://www.quality-cover.com/colors/interior_paints\n' +
    header +
    "\nimport type {SurfaceFact} from '@/features/room-designer/retail-surfaces';\n" +
    "type Paint=Extract<SurfaceFact,{kind:'paint'}>;\nconst data: readonly [string,Omit<Paint,'sourceUrl'>][]=[\n" +
    strings.join('\n') +
    '\n];\nexport const CEILING_PAINTS: readonly Paint[]=data.map(([sourceUrl,row])=>({...row,sourceUrl}));\n'
  );
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [, , file, target] = process.argv;
  fs.writeFileSync(target, generate(JSON.parse(fs.readFileSync(file, 'utf8'))));
}
