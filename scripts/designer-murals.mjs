import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { paperSize, isMuralName } from '../artifacts/mobile/features/room-designer/paper-size.ts';

// Source: public product pages at https://www.leroymerlin.pl/produkty/
// Match the indexed card to its own heading, order widget and specification. Do
// not read upsells or suggestions from the "similar products" table.
const norm = (s) => s.toLowerCase().normalize('NFC').replace(/\s+/g, ' ').trim();
const num = (s) => (s && /^\d+(?:[.,]\d+)?$/.test(s) ? Number(s.replace(',', '.')) : undefined);
const price = (s) => num(s?.replace(/\s/g, ''));
export function readOffer(p, date) {
  const { info, store, sku, url: sourceUrl, image, age } = p;
  if (
    !info ||
    !/^20\d\d-\d\d-\d\d$/.test(date) ||
    store !== 'leroymerlin' ||
    !/^\d{8,10}$/.test(sku) ||
    !/^https:\/\/www\.leroymerlin\.pl\/produkty\/[a-z0-9._%-]+\.html$/i.test(sourceUrl) ||
    !sourceUrl.endsWith('-' + sku + '.html') ||
    !/^https:\/\/media\.adeo\.com\/(mkp|media)\/[\w-]+\/media\.jpg$/.test(image)
  )
    return;
  const body = info
    .replace(/^L\d+:\s?/gm, (t) => (t.endsWith('\n') ? '\n' : ''))
    .replace(/\u00a0/g, ' ')
    .split(/## (?:Porównanie|Klienci|Produkty|Opinie|Warto|Polecane)/)[0];
  const id = body.match(/^Numer artykułu: *(\d+)\b/m);
  if (id?.[1] !== sku) return;
  const name = body.match(/^# (.+)$/m)?.[1]?.trim();
  if (!name || norm(name) !== norm(p.name)) return;
  const sale = body.split('Tabela cech produktu')[0];
  const seller = sale.match(/^Sprzedawane i wysyłane przez +【\d+†([^】]+)】/m)?.[1]?.trim();
  if (!seller || seller.length > 120) return;
  const offer = price(sale.match(/^## ([0-9 ,]+) PLN *$/m)?.[1]);
  const control = sale.match(/^([0-9 ,]+) zł (?:\/ szt\. )?Sprzedany ([0-9 ,]+) zł(?: za szt\.)? *$/m);
  const value =
    offer > 0 &&
    offer < 100000 &&
    control &&
    offer === price(control[1]) &&
    offer === price(control[2]) &&
    /^(?:today|yesterday|[1-7] days? ago)$/.test(age) &&
    /Dodaj do koszyka/.test(sale) &&
    !/produkt (?:niedostępny|wycofany)/i.test(sale)
      ? offer
      : undefined;
  const base = { name, sku, store, sourceUrl, image, seller, currency: 'PLN', fetchedAt: date, value };
  const rows = body
    .split('\n')
    .map((l) => l.split('  | ').map((x) => x.trim()))
    .filter((r) => r.length === 2);
  const field = (key) => {
    const values = [...new Set(rows.filter((r) => r[0] === key).map((r) => r[1]))];
    return values.length === 1 ? values[0] : undefined;
  };
  const type = field('Typ produktu');
  if (type === 'Fototapeta' && isMuralName(name)) {
    const widthCm = num(field('Szerokość całkowita (w cm)')),
      heightCm = num(field('Wysokość całkowita (w cm)'));
    if (!(widthCm >= 15 && widthCm <= 2000 && heightCm >= 15 && heightCm <= 1000)) return;
    const title = paperSize(name, 'mural');
    if (title && (widthCm !== title.widthCm || heightCm !== title.heightCm)) return;
    const count = num(field('Ilość paneli'));
    const pieces = body.match(/składa się z (\d+) panel\w* o szerokości ([\d.,]+) cm/i);
    const agree = !pieces || (+pieces[1] === count && Math.abs(num(pieces[2]) * count - widthCm) < 0.02);
    const panels = agree && Number.isInteger(count) && count >= 1 && count <= 100 ? count : undefined;
    // Only opt into automatic display after visual inspection of an exact gallery asset.
    const picture = p.patternUrl;
    const pattern =
      !!picture &&
      /^https:\/\/media\.adeo\.com\/(mkp|media)\/[\w-]+\/media\.jpg$/.test(picture) &&
      (picture === image || (Array.isArray(p.gallery) && p.gallery.includes(picture)));
    return {
      ...base,
      image: pattern ? picture : image,
      pattern: pattern || undefined,
      kind: 'mural',
      widthCm,
      heightCm,
      panels,
      checkPanels: !agree || undefined,
    };
  }
  if (
    type === 'Tapeta' &&
    !isMuralName(name) &&
    /^Tapeta\b/i.test(name) &&
    num(field('Pasowanie wzoru (w cm)')) === 0
  ) {
    const widthCm = num(field('Szerokość rolki (w cm)')),
      lengthM = num(field('Długość rolki (w m)'));
    if (!(widthCm >= 15 && widthCm <= 200 && lengthM >= 7 && lengthM <= 100)) return;
    const title = paperSize(name, 'roll');
    if (title && (widthCm !== title.widthCm || Math.abs(lengthM * 100 - title.heightCm) > 0.01)) return;
    if (/(?:przesunięcie|raport|pasowanie)\D{0,15}[1-9]\d*(?:[.,]\d+)?\s*cm/i.test(sale)) return;
    return {
      ...base,
      kind: 'wallpaper',
      widthM: widthCm / 100,
      lengthM,
      repeatCm: 0,
      shiftCm: 0,
      colour: field('Rodzina kolorów'),
    };
  }
}
export function generate(rows, date) {
  const seen = new Set(),
    offers = [];
  for (const p of rows) {
    const v = readOffer(p, date);
    if (!v) continue;
    if (seen.has(v.sku)) throw new Error('Duplicate SKU ' + v.sku);
    seen.add(v.sku);
    offers.push(v);
  }
  if (!offers.length) throw new Error('No matching product cards');
  const out = [
    '// Generated with scripts/designer-murals.mjs from shop cards. No photos embedded.',
    "import type {MuralCard,RollCard} from '../features/room-designer/mural-catalog';",
  ];
  for (const [kind, id, typ] of [
    ['mural', 'MURALS', 'MuralCard'],
    ['wallpaper', 'PAPER_ROLLS', 'RollCard'],
  ]) {
    const list = offers.filter((o) => o.kind === kind);
    console.log(
      kind,
      list.length,
      'prices',
      list.filter((o) => o.value).length,
      'check panels',
      list.filter((o) => o.checkPanels).length
    );
    out.push('export const ' + id + ': readonly ' + typ + '[] = [');
    for (const v of list) out.push('  // source: ' + v.sourceUrl, '  ' + JSON.stringify(v) + ',');
    out.push('];');
  }
  return out.join('\n') + '\n';
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [, , path, date, dest] = process.argv;
  writeFileSync(dest, generate(JSON.parse(readFileSync(path, 'utf8')), date));
}
