// Build only one-piece kitchen worktops with consistent size, price and photo evidence.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { barcode, castRetail } from './designer-handle-stores.mjs';
import { hasLocalTransport } from './designer-sink-offers.mjs';

const read = (f) => JSON.parse(readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
const money = (x) => Number(x.replaceAll(' ', '').replace(',', '.'));
const mm = (s, scale = 10) => {
  assert(/^\d+(?:[.,]\d{1,3})?$/.test(s), 'Brak wymiaru');
  const n = money(String(s)) * scale;
  assert(Math.abs(Math.round(n) - n) < 1e-6);
  return Math.round(n);
};
function market(c, r, day, category) {
  const { sku, sourceUrl, name, image } = c;
  assert(
    /^\d+$/.test(sku) &&
      /^https:\/\/www\.merkurymarket\.pl\/produkt\/blat-[a-z0-9-]+,\d+\.html$/.test(sourceUrl) &&
      sourceUrl.endsWith(',' + sku + '.html')
  );
  assert(
    image === r.image &&
      /^https:\/\/www\.merkurymarket\.pl\/gfx\//.test(image) &&
      image.includes('/' + sku + '/')
  );
  assert.equal(
    new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Warsaw' }).format(new Date(r.observed)),
    day
  );
  assert(
    r.sku === sku &&
      r.url === sourceUrl &&
      r.name === name &&
      r.cart &&
      !r.disabled &&
      /^\d+$/.test(r.article)
  );
  const page = category?.fetchedAt === day ? category.products[sourceUrl] : undefined;
  const listed =
    page &&
    /^https:\/\/www\.merkurymarket\.pl\/blaty-kuchenne-laminowane\/(?:page,\d+,filtry\.html)?$/.test(page);
  assert(
    listed ||
      r.categories.includes('Blaty kuchenne laminowane') ||
      r.categories.includes('Blaty kuchenne') ||
      /^Blat kuchenny roboczy /.test(name),
    'Brak potwierdzenia kategorii'
  );
  const offer = r.topOffer;
  assert(
    offer &&
      offer.sku === sku &&
      offer.sourceUrl === sourceUrl &&
      offer.title === '# ' + name &&
      offer.fetchedAt === day &&
      offer.article === 'Kod produktu: ' + r.article,
    'Brak potwierdzenia dostępności'
  );
  assert(
    offer.cart === '[Button: do koszyka]' && offer.total === r.currentTotal + ' ZŁ' && r.price === offer.price
  );
  assert.match(offer.status, /^Dostępność: Produkt (?:na zamówienie|dostępny)$/);
  const lead = offer.time?.match(/^Czas realizacji: do ([1-9]\d?) dni roboczych$/)?.[1];
  assert.deepEqual(r.offers[0], ['1', '1 szt']);
  const raw = r.price.match(/^(\d+,\d\d) ZŁ \/ szt$/)?.[1];
  assert(raw && raw === r.currentTotal);
  const size = r.details;
  const length = mm(size['Szerokość (cm)']),
    depth = mm(size['Głębokość (cm)']),
    thickness = mm(size['Grubość (cm)']);
  const label = name.match(/^Blat (\d+)\s*cm/i);
  if (label) {
    assert.equal(mm(label[1]), length);
    const thick = name.match(/(\d+)\s*mm/i);
    if (thick) assert.equal(Number(thick[1]), thickness);
  } else assert(name.toUpperCase().endsWith(length + 'X' + depth + 'X' + thickness + 'MM'));
  const bulky = r.delivery.filter((s) => /^Kurier wielkogabarytowy \(dostawa na terenie Polski\)/.test(s));
  return {
    name,
    image,
    length,
    depth,
    thickness,
    value: money(raw),
    article: r.article,
    onRequest: offer.status.endsWith('na zamówienie'),
    leadDays: lead ? Number(lead) : undefined,
    regional: hasLocalTransport(r.delivery),
    bulkyPLN:
      bulky.length === 1 &&
      offer.shipping === '* ' + bulky[0] &&
      bulky[0] === 'Kurier wielkogabarytowy (dostawa na terenie Polski) - 99 zł'
        ? 99
        : undefined,
  };
}
function cast(c, day, images) {
  const {
    fields: f,
    image,
    name,
    value,
    unit,
    pieces,
  } = castRetail(c, day, images, /^Blat (laminowany|drewniany) /i);
  assert(unit === 'szt.' && pieces === 1 && f['Typ produktu'] === 'Blat');
  const label = name.match(/ (\d+(?:,\d+)?) x (\d+(?:,\d+)?) x (\d+) (cm|mm)\b/);
  assert(label, 'Niepełny wymiar w nazwie');
  const [thickness, depth, length] = label.slice(1, 4).map((n) => mm(n, label[4] === 'mm' ? 1 : 10));
  assert.equal(length + 'mm', f['Długość produktu']);
  assert.equal(thickness + 'mm', f['Grubość produktu']);
  assert.equal(depth + 'mm', f['Głębokość produktu'] ?? f['Szerokość produktu']);
  return { name, image, length, depth, thickness, value };
}
function leroy(c) {
  const { sku, name, image, sourceUrl, price } = c;
  assert(
    c.canonical &&
      /^https:\/\/www\.leroymerlin\.pl\/produkty\/blat-kuchenny-[a-z0-9-]+\.html$/.test(sourceUrl) &&
      /^\d{8}$/.test(sku) &&
      sourceUrl.endsWith('-' + sku + '.html')
  );
  assert(
    c.article === 'Numer artykułu: ' + sku + ' ' + sku &&
      c.title === '# ' + name &&
      /^https:\/\/media\.adeo\.com\/media\/\d+\/media\./.test(image)
  );
  assert(price.includes('Dodaj do koszyka') && price.includes('Sprzedawane i wysyłane przez LEROY MERLIN'));
  const raw = price[0].match(/^## (\d+(?:,\d{2})?) PLN$/)?.[1];
  const unit = price[1]?.match(/^(\d+(?: *,\d{2})?) zł \/ szt\. Sprzedany (\d+(?:,\d{2})?) zł za szt\.$/);
  assert(
    raw && unit && money(raw) === money(unit[1]) && money(raw) === money(unit[2]),
    'Niepotwierdzona cena za sztukę'
  );
  const details = c.spec.map((line) => line.split(/\s+\|\s+/)),
    f = Object.fromEntries(details);
  assert(Object.keys(f).length === details.length && f['Typ produktu'] === 'Blat kuchenny');
  const label = name.match(/ (?:([1-6][.,]\d)x)?(60|62)x(\d{3}) cm\b/i);
  assert(label);
  const thickness = mm(f['Grubość (w mm)'], 1),
    depth = mm(label[2]),
    length = mm(label[3]);
  if (label[1]) assert.equal(mm(label[1]), thickness);
  assert.equal(mm(f['Długość (w cm)']), length, 'Sprzeczna długość');
  if (f['Głębokość (w cm)']) assert.equal(depth, mm(f['Głębokość (w cm)']));
  return { name, image, length, depth, thickness, value: money(raw) };
}
function brico(c) {
  const { name, image, sourceUrl, sku, price } = c;
  assert(/^blat-[a-z0-9-]+$/.test(sku) && sourceUrl === 'https://www.bricomarche.pl/' + sku);
  assert(
    /^https:\/\/api\.bricomarche\.pl\/api\/images\/gallery_545_400\/thumbnails\/images\/\d+\/\d+\/[a-z0-9-]+\.jpg$/.test(
      image
    )
  );
  assert(price[0] === '# ' + name && price.includes('Kup teraz') && price.includes('Dostępny'));
  const lines = price.filter((s) => /zł \/ szt\.$/.test(s));
  const rate = lines[0]?.match(/^(\d+ *[.,]\d\d) zł \/ szt\.$/)?.[1];
  assert(rate && lines.length === 1, 'Brak ceny w sklepie');
  const f = Object.fromEntries(c.spec);
  assert(f.Typ === 'blat laminowany' && Object.keys(f).length === c.spec.length);
  const size = name.match(/ (\d+) x (\d+) x (\d+) mm\b/);
  assert(size && f['Długość']?.endsWith(' m') && f['Szerokość']?.endsWith(' m'));
  const [length, depth, thickness] = size.slice(1).map(Number);
  assert.equal(length, mm(f['Długość'].slice(0, -2), 1000));
  assert.equal(depth, mm(f['Szerokość'].slice(0, -2), 1000));
  assert.equal(f['Grubość'], thickness + ' mm');
  return { name, image, length, depth, thickness, value: money(rate), article: barcode(f.EAN) };
}
export function worktopObservation(c, day, images, details, category) {
  const { store, sku, sourceUrl } = c;
  assert(/^\d{4}-\d\d-\d\d$/.test(day) && new Date(day).toISOString().slice(0, 10) === day);
  assert(['castorama', 'leroymerlin', 'bricomarche', 'merkurymarket'].includes(store));
  if (['leroymerlin', 'bricomarche'].includes(store))
    assert(c.fetchedAt === day && c.seen === 'today', 'Nieaktualna obserwacja');
  const row =
    store === 'castorama'
      ? cast(c, day, images)
      : store === 'merkurymarket'
        ? market(c, details, day, category)
        : store === 'leroymerlin'
          ? leroy(c)
          : brico(c);
  const { value, length, depth, thickness, image } = row;
  assert(value > 0 && Number.isSafeInteger(Math.round(value * 100)));
  assert(
    length >= 350 && length <= 5000 && depth >= 500 && depth <= 1200 && thickness >= 10 && thickness <= 100
  );
  assert(images[image] === true, 'Zdjęcie do sprawdzenia');
  return { store, sku, sourceUrl, ...row, unit: 'szt.', currency: 'PLN', fetchedAt: day };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [day, base, folder, castDir, lm, br, photos, cat] = process.argv.slice(2);
  const images = read(photos),
    category = read(cat);
  const file = new URL('../artifacts/mobile/data/designer-worktops.ts', import.meta.url);
  const inputs = [
    ...read(base).filter((c) => c.store === 'merkurymarket'),
    ...readdirSync(castDir)
      .filter((x) => x.endsWith('.json'))
      .sort()
      .map((x) => read(join(castDir, x))),
    ...read(lm),
    ...read(br),
  ];
  const results = [];
  for (const c of inputs) {
    try {
      const r =
        c.store === 'merkurymarket' && /^\d+$/.test(c.sku) ? read(join(folder, c.sku + '.json')) : undefined;
      results.push(worktopObservation(c, day, images, r, category));
    } catch (e) {
      console.log(c.sku, String(e.message).split('\n')[0]);
    }
  }
  const byUrl = new Map(results.map((c) => [c.sourceUrl, c]));
  assert(
    new Set(results.map((c) => c.store + ':' + c.sku)).size === results.length &&
      results.length === byUrl.size
  );
  assert(new Set(results.map((c) => c.store)).size === 4, 'Brak potwierdzonej oferty w jednej z sieci');
  if (existsSync(file))
    for (const line of readFileSync(file, 'utf8')
      .split('\n')
      .filter((l) => l.trim().startsWith('{"'))) {
      const c = JSON.parse(line.trim().replace(/,$/, ''));
      assert(byUrl.get(c.sourceUrl)?.fetchedAt >= c.fetchedAt, 'Sprawdź brak lub regresję ' + c.sourceUrl);
    }
  results.sort((a, b) => a.sourceUrl.localeCompare(b.sourceUrl, 'en'));
  writeFileSync(
    file,
    [
      '// Generated by scripts/designer-worktops.mjs. Dimensions in millimetres. Price per full piece.',
      "import type { Worktop } from '@/features/room-designer/worktop-index';",
      'export const WORKTOPS: readonly Worktop[] = [',
      ...results.flatMap((c) => ['  // source: ' + c.sourceUrl, '  ' + JSON.stringify(c) + ',']),
      '];',
      '',
    ].join('\n')
  );
  console.log({
    total: results.length,
    ...Object.fromEntries(
      ['castorama', 'leroymerlin', 'bricomarche', 'merkurymarket'].map((s) => [
        s,
        results.filter((c) => c.store === s).length,
      ])
    ),
    bulky: results.filter((x) => x.bulkyPLN).length,
  });
}
