// Public, product-level observations. Store only facts required by the estimator.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';
import { DatabaseSync } from 'node:sqlite';
const out = process.argv[2];
if (!out) throw Error('Specify a snapshot directory');
mkdirSync(out, { recursive: true });
// Optional 4th argument selects other finishes from a previously verified full index.
function selection(index, selectionType) {
  const db = new DatabaseSync(index, { readOnly: true });
  const rows = db
    .prepare("SELECT store,sku,name,url,image FROM products WHERE store='merkurymarket' ORDER BY id")
    .all();
  db.close();
  if (selectionType === '--vanities') {
    return rows
      .filter((r) => /szafka.*z umywalką/i.test(r.name) && !/lustr|słupek/i.test(r.name))
      .map(({store,sku,name,url,image})=>[store,sku,name,url,image]);
  }
  // A separate run for modular kitchens and bathroom fittings uses the same
  // canonical URL check, request pacing and stop-on-refusal as the tile importer.
  if (selectionType === '--sinks') {
    // When resuming the same capture, skip only SKU numbers already observed to return 404.
    const unavailable = new Set((process.argv[6] ?? '').split(','));
    return rows
      .filter((r) => !unavailable.has(r.sku) && /^zlew(?:ozmywak)? /i.test(r.name))
      .map(({ store, sku, name, url, image }) => [store, sku, name, url, image]);
  }
  const kitchen = selectionType === '--kitchen';
  // Keep the ranges together. Upper and lower cabinets are needed for a row,
  // while a corner, plinth or a dishwasher front is not a rectangular cabinet.
  const classes = kitchen
    ? ['sycylia', 'linea', 'gardena', 'bono', 'langen'].map(
        (series) => new RegExp('^szafka kuchenna ' + series + ' ', 'i')
      )
    : selectionType === '--fixtures'
      ? [
          /^szafka kuchenna (?:valorous|fando|economic|emilia) /i,
          /^szafka kuchenna (?:stilo|luna) /i,
          /^szafka kuchenna (?:max|kate|adele|cremona) /i,
          /^szafka wisząca /i,
          /^umywalka (?:nablatowa|meblowa|wisząca) /i,
          /^zlewozmywak /i,
          /^grzejnik łazienkowy /i,
          /^lustro (?:łazienkowe|wiszące|okrągłe|prostokątne|z oświetleniem) /i,
          /^kabina prysznicowa /i,
          /^wanna (?:prostokątna|wolnostojąca) /i,
          /^szafka kuchenna (?!valorous |fando |economic |emilia |stilo |luna |max |kate |adele |cremona )/i,
        ]
      : [
          /^panele? podłogow/i,
          /^panele? winylow/i,
          /^panele? ścienn/i,
          /^tapeta /i,
          /^farba (?:barwy natury|do wnętrz|lateksow|akrylow.*wewn|ceramiczn)/i,
        ];
  const groups = classes.map((re) =>
    rows.filter(
      (r) => re.test(r.name) && (!kitchen || !/naroż|zaślep|front|cokół|blenda|\bGR\b|\bDRL\b/i.test(r.name))
    )
  );
  const targets = [];
  for (let i = 0; i < Math.max(...groups.map((g) => g.length)); i++) {
    for (const list of groups)
      if (list[i]) {
        const { store, sku, name, url, image } = list[i];
        targets.push([store, sku, name, url, image]);
      }
  }
  return targets;
}
const targets = process.argv[4]
  ? selection(process.argv[4], process.argv[5])
  : JSON.parse(readFileSync(new URL('../artifacts/mobile/data/designer-tiles.json', import.meta.url)))
      .filter(
        ([shop, , name]) => shop === 'merkurymarket' && /^(gres|glazura|terakota|płytka|mozaika) /i.test(name)
      )
      .sort((a, b) => Number(/black|czarn|nero/i.test(b[2])) - Number(/black|czarn|nero/i.test(a[2])));
const text = (s) =>
  s
    ?.replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const keys = new Set([
  'Typ kuchni',
  'Minimalna szerokość szafki (cm)',
  'Głębokość (mm)',
  'Głębokość komory (mm)',
  'Typ zabudowy',
  'Kolor/Powierzchnia',
  'Komora/Ociekacz',
  'Kształt/Forma',
  'Syfon w komplecie',
  'Bateria w zestawie',
  'Ilość komór',
  'Odwracalny',
  'Ociekacz',
  'Wymiary komory (mm)',
  'Wymiary otworu (mm)',
  'Kolor frontów',
  'Kolor frontu',
  'Umywalka w zestawie',
  'Zestaw',
  'Wersja',
  'Montaż',
  'Bateria w zestawie',
  'Kolor korpusu',
  'Kolekcja',
  'Wysokość (cm)',
  'Głębokość (cm)',
  'Wysokość całkowita (cm)',
  'Szerokość całkowita (cm)',
  'Głębokość całkowita (cm)',
  'Długość (cm)',
  'Szerokość (cm)',
  'Przeznaczenie',
  'Zastosowanie',
  'Wzornictwo',
  'Powierzchnia',
  'Kolor',
  'Typ płytki',
  'Ilość m2 w opakowaniu',
  'Ilość sztuk w opakowaniu',
  'Szerokość (mm)',
  'Długość (mm)',
  'Gama kolorystyczna',
  'Grubość (mm)',
  'Dekor',
  'Wzór paneli',
  'Klasa ścieralności',
  'Wodoodporność',
  'Materiał',
  'Wzór',
  'Typ',
  'Długość',
  'Długość (m)',
  'Szerokość (m)',
  'Przesunięcie wzoru (cm)',
  'Raport (cm)',
  'Zawartość opakowania',
  'Odcień farby',
  'Marka produktu',
  'Wydajność (m2/l)',
  'Wydajność',
  'Ilość warstw',
  'Liczba warstw',
]);
let fail = 0,
  count = 0;
for (const [, sku, , url, image] of targets) {
  if (!/^https:\/\/www\.merkurymarket\.pl\/produkt\/[^/?#]+,\d+\.html$/.test(url) || !/^\d+$/.test(sku))
    throw Error('Unexpected URL');
  const file = join(out, sku + '.json');
  if (existsSync(file)) continue;
  if (count++ >= Number(process.argv[3] ?? Infinity)) break;
  if (count > 1) await pause(1400);
  try {
    const r = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(20000) });
    if ([401, 403, 429].includes(r.status)) {
      console.error('Stop', r.status);
      process.exitCode = 1;
      break;
    }
    if (!r.ok) throw Error('HTTP ' + r.status);
    const s = await r.text();
    const canonical = s.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
    if (canonical?.replace(/%2C/gi, ',') !== url) throw Error('Wrong canonical');
    const name = text(s.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]);
    if (!name) throw Error('No product title');
    const details = {};
    for (const [, label, raw] of s.matchAll(
      /<div class="label">([^<]+)<\/div>\s*<div class="value [^"]*">([^<]+)<\/div>/g
    )) {
      const field = text(label).replace(/:+$/, '');
      if (keys.has(field)) details[field] = text(raw);
    }
    const price = text(s.match(/<p class="cena cena_hu_produkt[^"]*">([\s\S]{1,1600}?)<\/p>/i)?.[1]);
    const data = { sku, name, url, image, details, price, observed: new Date().toISOString() };
    writeFileSync(file, JSON.stringify(data), { flag: 'wx' });
    console.log(count, sku, Object.keys(details).length, price?.slice(0, 95));
    fail = 0;
  } catch (e) {
    console.log('Skipped', sku, e.message);
    if (++fail >= 3) {
      process.exitCode = 1;
      break;
    }
  }
}
