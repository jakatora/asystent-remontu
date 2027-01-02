// Public, product-level observations. Store only facts required by the estimator.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';
import { DatabaseSync } from 'node:sqlite';
import { deliveryLines, marketTapObservation, marketSinkObservation, marketCabinetObservation, marketWorktopObservation } from './designer-merkury-transport.mjs';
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
  if(selectionType==='--delivery') {
    const wanted=JSON.parse(readFileSync(process.argv[6],'utf8'));
    if(!Array.isArray(wanted)||!wanted.every(k=>typeof k==='string'&&/^\d+$/.test(k)))throw Error('Use an array of product IDs');
    const cards=new Map(rows.map(t=>[t.sku,t]));
    return [...new Set(wanted)].filter(k=>cards.has(k)).map(k=>{
      const row=cards.get(k);
      return [row.store,row.sku,row.name,row.url,row.image];
    });
  }
  if (selectionType === '--beds') {
    // Limit a refresh to specific articles when filling missing sleeping sizes.
    const wanted=new Set(process.argv.slice(6));
    if(wanted.size)return rows.filter(t=>wanted.has(t.sku)&&/^(?:łóżko|stelaż|materac) /i.test(t.name))
      .map(row=>[row.store,row.sku,row.name,row.url,row.image]);
    // Prefer a cross section of sizes and series to hundreds of upholstery variants.
    function diversify(list) {
      const bySeries = new Map();
      for (const t of list) {
        const series = t.name.toLowerCase().split(/\s+/).slice(0, 2).join(' ');
        if (!bySeries.has(series)) bySeries.set(series, []);
        bySeries.get(series).push(t);
      }
      return [...bySeries.values()].flatMap(group => group.map((row, i) => ({row, i})))
        .sort((a,b) => a.i-b.i).map(t => t.row);
    }
    const beds = diversify(rows.filter(t=>/^łóżko /i.test(t.name) && !/piętrow|turystycz|polowe|dmuchan|antresol/i.test(t.name)));
    const supports = diversify(rows.filter(t=>/^stelaż /i.test(t.name) && /\d{2,3}\s*[x×/]\s*\d{3}/i.test(t.name)));
    const mattresses = diversify(rows.filter(t=>/^materac /i.test(t.name) && !/dmuchan|turystycz|ogrodow|nawierzchniow/i.test(t.name)));
    const all=[];
    while (beds.length || supports.length || mattresses.length) {
      for (const row of [...beds.splice(0,3),...mattresses.splice(0,2),...supports.splice(0,1)])
        all.push([row.store,row.sku,row.name,row.url,row.image]);
    }
    return all;
  }
  if (selectionType === '--bath-fixtures') {
    // Collect a cross-section first, so even an interrupted refresh covers all groups.
    const groups = [/^brodzik /i, /^kabina /i, /^wanna /i].map(re => rows.filter(r => re.test(r.name)));
    const ordered = [];
    for (let i=0; i<Math.max(...groups.map(g=>g.length));i++) {
      for (const list of groups) {
        const item=list[i];
        if (item) ordered.push([item.store,item.sku,item.name,item.url,item.image]);
      }
    }
    return ordered;
  }
  if (selectionType === '--tiles-by-code') {
    const ids = JSON.parse(readFileSync(process.argv[6], 'utf8'));
    const byId = new Map(rows.map((r) => [r.sku, r]));
    if (!Array.isArray(ids) || ids.some((id) => typeof id !== 'string' || !byId.has(id)))
      throw Error('Invalid selection');
    return [...new Set(ids)].map((id) => {
      const { store, sku, name, url, image } = byId.get(id);
      return [store, sku, name, url, image];
    });
  }
  if (selectionType === '--vanities') {
    return rows
      .filter((r) => /szafka.*z umywalką/i.test(r.name) && !/lustr|słupek/i.test(r.name))
      .map(({ store, sku, name, url, image }) => [store, sku, name, url, image]);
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
  'Rozmiar materaca',
  'Wymiar stelaża',
  'Powierzchnia spania (cm)',
  'Materac w komplecie',
  'Schowek na pościel',
  'Rodzaj asortymentu',
  'Twardość materacy',
  'Regulowane',
  'Rodzaj materaca',
  'Kształt',
  'Kształt brodzika',
  'Kształt wanny',
  'Kształt kabiny',
  'Obudowa brodzika',
  'Kabina z brodzikiem',
  'Brodzik w zestawie',
  'Wysokość brodzika (cm)',
  'Średnica syfonu (cm)',
  'Średnica odpływu (mm)',
  'Pojemność (l)',
  'Stelaż w komplecie',
  'Typ otwierania',
  'Kolor profilu',
  'Kolor szkła',
  'Promień (cm)',
  'Promień (mm)',
  'Marka',
  'Seria',
  'Otwór na baterię',
  'Typ produktu',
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
      // Delivery snapshots also need the exact dimensions and mounting parameters of bulky items.
      if (keys.has(field) || (process.argv[5]==='--delivery' && /(?:wysokość|głębokość|szerokość|długość|odległość|wymiary|rodzaj|moc|zasilanie|montaż|przyłącz|podłącze|rozstaw|kolor|marka|orientac|profil|przeznaczenie|grzejnika|^typ|szafk|bateri|syfon|ociekac|kom[oó]r|kształt|średnic|zestawie|ilość|liczba|opakowan|wkręt|materiał|wykończenie|grubość|krawęd|blatu)/iu.test(field))) {
        const value=text(raw);
        if (Object.hasOwn(details,field) && details[field]!==value && process.argv[5]==='--delivery') details[field]=null;
        else details[field]=value;
      }
    }
    const price = text(s.match(/<p class="cena cena_hu_produkt[^"]*">([\s\S]{1,1600}?)<\/p>/i)?.[1]);
    const data = { sku, name, url, image, details, price, observed: new Date().toISOString() };
    if(process.argv[5]==='--delivery'){
      data.delivery = deliveryLines(s, text);
    }
    if (['--tiles-by-code','--bath-fixtures','--beds','--delivery'].includes(process.argv[5])) {
      // Extract only visible product facts and the first three sale increments.
      const picker = s.match(/<select\b[^>]*id="changeCount"[^>]*>([\s\S]*?)<\/select>/i)?.[1] ?? '';
      const nav = s.match(/<div class="breadcrumbs">([\s\S]*?)<div class="breadcrumbhider_left"/i)?.[1] ?? '';
      data.categories = [...nav.matchAll(/<a [^>]+>\s*<span>([^<>]+)<\/span>\s*<\/a>/gi)].map((m) =>
        text(m[1])
      );
      data.offers = Array.from(
        picker.matchAll(/<option\s+value="([\d.,]+)"[^>]*>([\s\S]*?)<\/option>/gi),
        (m) => [m[1], text(m[2])]
      ).slice(0, 3);
      data.currentTotal = text(s.match(/<span id="countedPrice">([^<]+)<\/span>/i)?.[1]);
      data.article = s.match(/<span class="value js-kod">\s*(\d+)\s*<\/span>/i)?.[1];
      data.cart = s.includes('rel="dodajDoKoszyka,' + sku + ',');
      data.disabled = /produkt (?:jest )?(?:niedostępny|wycofany)/i.test(
        text(s.match(/<h1\b[\s\S]{1,25000}?<div class="cecha">/i)?.[0]) ?? ''
      );
    }
    if (process.argv[5] === '--delivery' && /^Bateria (?:umywalkowa|wannowa|natryskowa|prysznicowa|kuchenna|zlewozmywakowa)\b/i.test(name)) {
      data.tapOffer = marketTapObservation(s, data);
    }
    if (process.argv[5] === '--delivery' && /^Zlew(?:ozmywak)? /i.test(name)) {
      data.sinkOffer = marketSinkObservation(s, data);
    }
    if (process.argv[5] === '--delivery' && /^(?:Uchwyt|Gałka) meblow[ay] /i.test(name)) {
      data.handleOffer = marketTapObservation(s, data);
    }
    if (process.argv[5] === '--delivery' && /^Szafka /i.test(name)) {
      data.cabinetOffer = marketCabinetObservation(s, data);
    }
    if (process.argv[5] === '--delivery' && /^Blat /i.test(name)) {
      if (/<a [^>]*href="\/blaty-kuchenne1\/"[^>]*>\s*(?:<span(?: itemprop="name")?>\s*)?Blaty kuchenne\s*(?:<\/span>\s*)?<\/a>/i.test(s))
        data.categories.push('Blaty kuchenne');
      data.topOffer=marketWorktopObservation(s,data);
    }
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
