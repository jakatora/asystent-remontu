// Read exact product pages collected with designer-merkury.mjs --beds and
// individual, checked marketplace cards. Refuse dimensions derived from packaging.
import { DatabaseSync } from 'node:sqlite';
import { existsSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const yes = (v) => (/^tak$/i.test(v) ? true : /^nie$/i.test(v) ? false : undefined);
const num = (v) =>
  typeof v === 'string' && /^\d{1,4}(?:[.,]\d{1,2})?$/.test(v) ? Number(v.replace(',', '.')) : undefined;
const fits = (n, lo, hi) => Number.isFinite(n) && n >= lo && n <= hi;
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
function pairs(s) {
  return Array.from(
    (s || '').matchAll(
      /(?:^|[^\d.,x/×])(\d{2,3})\s*[x×/]\s*(\d{3})(?![\d.,]|\s*(?:x|×|\/)\s*[\d]|\s*(?:mm|m\b))/gi
    ),
    (m) => [Number(m[1]), Number(m[2])]
  );
}
function size(s) {
  const m = s?.match(/^(\d{2,3})\s*[x×/]\s*(\d{3})(?:\s*cm)?$/i);
  return m ? [Number(m[1]), Number(m[2])] : null;
}
const sane = ([w, l]) => fits(w, 60, 220) && fits(l, 150, 240);
const clean = (s) => s?.trim().toLowerCase().replace(/\s+/g, ' ');

export function readBed(t, row, day) {
  if (
    !t?.details ||
    !row ||
    row.store !== 'merkurymarket' ||
    t.sku !== row.sku ||
    t.url !== row.url ||
    !/^https:\/\/www\.merkurymarket\.pl\/produkt\/[^/?#]+,\d+\.html$/.test(t.url) ||
    !t.url.endsWith(',' + t.sku + '.html') ||
    !/^\d{5,10}$/.test(t.article) ||
    !row.image ||
    clean(t.name) !== clean(row.name) ||
    !t.observed?.startsWith(day + 'T') ||
    t.disabled ||
    !t.cart ||
    t.offers?.[0]?.[0] !== '1' ||
    !/^(?:1 op\. = )?1 szt\.?$/i.test(t.offers[0][1])
  )
    return;
  const d = t.details;
  const w = num(d['Szerokość (cm)']),
    h = num(d['Wysokość (cm)']),
    l = num(d['Długość (cm)']),
    depth = num(d['Głębokość (cm)']) ?? l;
  const cost = num(t.price?.match(/^(\d+(?:[.,]\d\d?)?) zł \/ szt\.?$/i)?.[1]);
  const value = cost > 0 && cost === num(t.currentTotal) ? cost : undefined;
  const base = {
    sourceUrl: row.url,
    store: row.store,
    sku: row.sku,
    image: row.image,
    name: t.name,
    currency: 'PLN',
    fetchedAt: day,
    article: t.article,
    value,
  };
  const sizes = pairs(t.name).filter(sane);
  const sleeping = size(d['Powierzchnia spania (cm)']);
  if (/^łóżko /i.test(t.name)) {
    const mattress = size(d['Rozmiar materaca']);
    const target = mattress ?? sleeping;
    if (
      !target ||
      !sane(target) ||
      sizes.some((p) => !same(p, target)) ||
      (sleeping && !same(sleeping, target)) ||
      /piętrow|antresol|wysuwan|polowe|rozkładan|półkotapczan|podwójnym spaniem/i.test(t.name) ||
      !fits(w, target[0], target[0] + 75) ||
      !fits(depth, target[1], target[1] + 70) ||
      !fits(h, 25, 210)
    )
      return;
    const supportSize = size(d['Wymiar stelaża']);
    const support = yes(d['Stelaż w komplecie']);
    if (support === false && supportSize && !same(target, supportSize)) return;
    const included = yes(d['Materac w komplecie']);
    if (
      (included === false && /z materacem/i.test(t.name)) ||
      (included === true && /bez materaca/i.test(t.name))
    )
      return;
    return {
      ...base,
      kind: 'bed',
      colour: d.Kolor,
      series: d.Kolekcja,
      widthCm: w,
      depthCm: depth,
      heightCm: h,
      sleep: {
        width: target[0],
        length: target[1],
        mattress: included,
        support,
        storage: yes(d['Schowek na pościel']),
      },
    };
  }
  if (!fits(w, 55, 220) || !fits(l, 145, 240) || !fits(h, 1, 55) || !value) return;
  const part = { ...base, widthCm: w, lengthCm: l, heightCm: h };
  if (/^materac /i.test(t.name)) {
    if (
      !sane([w, l]) ||
      !fits(h, 5, 50) ||
      (sleeping && !same([w, l], sleeping)) ||
      sizes.some((p) => !same(p, [w, l])) ||
      /dmuchan|nawierzchniow|ochraniacz|topper|podkład|turystycz|podróż|ogrodow/i.test(t.name)
    )
      return;
    return { ...part, kind: 'mattress', width: w, length: l, firmness: d['Twardość materacy'] };
  }
  if (
    /^stelaż /i.test(t.name) &&
    sizes.length === 1 &&
    (!d['Rodzaj asortymentu'] || /^stelaż/i.test(d['Rodzaj asortymentu']))
  ) {
    const [width, length] = sizes[0];
    if (
      w > width ||
      l > length ||
      w < width - 5 ||
      l < length - 5 ||
      /podtynk|basen|namiot|ogrodow/i.test(t.name)
    )
      return;
    return { ...part, kind: 'support', width, length };
  }
}
export function readMattress(row, lines, day) {
  if (
    !row ||
    row.store !== 'leroymerlin' ||
    !lines?.length ||
    !/^\d{8}$/.test(row.sku) ||
    !row.image ||
    !/^https:\/\/www\.leroymerlin\.pl\/produkty\/(?:materac|lozko|stelaz)-[\w-]+\.html$/.test(row.url) ||
    !row.url.endsWith('-' + row.sku + '.html') ||
    !/^(?:materac|łóżko|stelaż) /i.test(row.name) ||
    /dmuchan|nawierzchniow|ochraniacz|topper|nakładka|podróż|dla ps|ogrodow|turystycz|składan|pokrowiec na|dla kota|podkład|zestaw 2/i.test(
      row.name
    )
  )
    return;
  const text = lines.join('\n');
  const heading = text.match(/^Numer artykułu: (\d+)(?: \1)?\n# ([^\n]+)/m);
  if (heading?.[1] !== row.sku || clean(heading[2]) !== clean(row.name)) return;
  const seller = text.match(/^Sprzedawane i wysyłane przez 【\d+†([^】]{1,70})】$/m)?.[1];
  const first = text.match(/^## ([\d ,]+) PLN\n([\d ,]+) zł(?: \/ szt\.)? Sprzedany ([\d ,]+) zł/m);
  if (!seller || !first) return;
  const prices = first.slice(1).map((s) => num(s.replaceAll(' ', '')));
  if (!prices[0] || new Set(prices).size !== 1) return;
  const dim = (key) => num(lines.find((s) => s.startsWith(key + ' (w cm) | '))?.split(' | ')[1]);
  const width = dim('Szerokość'),
    length = dim('Długość'),
    heightCm = dim('Wysokość') ?? dim('Grubość');
  const names = pairs(row.name).filter(sane);
  if (/^stelaż /i.test(row.name)) {
    // Only the bare slat base goes inside an existing frame. A base with legs
    // has different mounting requirements and the legs can have their own height.
    const [nominalW, nominalL] = names[0] ?? [];
    const span = dim('Szerokość podstawy łóżka');
    const deep = dim('Głębokość');
    const high =
      dim('Wysokość podstawy łóżka') ??
      num(text.match(/^Wysokość podstawy łóżka \(en cm\) \| ([\d.,]+)$/m)?.[1]);
    if (
      names.length !== 1 ||
      !/^Nóżki w zestawie \| Nie$/m.test(text) ||
      !/^Typ produktu \| .*podstawa z listew$/im.test(text) ||
      !fits(span, nominalW - 5, nominalW) ||
      !fits(deep, nominalL - 5, nominalL) ||
      !fits(high, 1, 16) ||
      (width && width !== span) ||
      (length && length !== deep) ||
      (heightCm && heightCm !== high)
    )
      return;
    return {
      sourceUrl: row.url,
      store: row.store,
      sku: row.sku,
      name: row.name,
      image: row.image,
      value: prices[0],
      currency: 'PLN',
      fetchedAt: day,
      seller,
      kind: 'support',
      width: nominalW,
      length: nominalL,
      widthCm: span,
      lengthCm: deep,
      heightCm: high,
    };
  }
  if (/^łóżko /i.test(row.name)) {
    const [w, l] = names[0] ?? [];
    const depth = dim('Głębokość') ?? length;
    const inner = dim('Szerokość pasującego materaca'),
      innerL = dim('Długość pasującego materaca');
    if (
      names.length !== 1 ||
      !fits(width, w, w + 65) ||
      !fits(depth, l, l + 65) ||
      !fits(heightCm, 27, 210) ||
      (length && length !== depth) ||
      (inner && inner !== w) ||
      (innerL && innerL !== l) ||
      /piętrow|antresol|wysuwan|polowe|rozkładan|półkotapczan|podwójnym spaniem|dostawk|z dodatkowym łóżkiem/i.test(
        row.name
      ) ||
      /^(Typ łóżka|Typ produktu) \| .*(piętrow|antresol|wysuwan|rozkładan)/im.test(text)
    )
      return;
    const mattress = yes(text.match(/^Materac w zestawie \| (Tak|Nie)$/im)?.[1]);
    const spec = yes(text.match(/^Stelaż w zestawie \| (Tak|Nie)$/im)?.[1]);
    const title = /\bbez (?:\S+ )?stelaża/i.test(row.name)
      ? false
      : /\b(?:z|ze|i|oraz) (?:[\p{L}]+ ){0,2}stelażem/iu.test(row.name)
        ? true
        : undefined;
    if (
      (spec != null && title != null && spec !== title) ||
      (mattress === false && /\bz materacem/i.test(row.name)) ||
      (mattress === true && /\bbez materaca/i.test(row.name))
    )
      return;
    const colour = text.match(/^Rodzina kolorów \| ([^|\n]+)$/m)?.[1];
    return {
      sourceUrl: row.url,
      store: row.store,
      sku: row.sku,
      name: row.name,
      image: row.image,
      value: prices[0],
      currency: 'PLN',
      fetchedAt: day,
      seller,
      kind: 'bed',
      colour,
      widthCm: width,
      depthCm: depth,
      heightCm,
      sleep: {
        width: w,
        length: l,
        mattress,
        support: spec ?? title,
        storage: /^Z szufladami \| Tak$/im.test(text) ? true : undefined,
      },
    };
  }
  if (
    !sane([width, length]) ||
    !fits(heightCm, 5, 50) ||
    names.length !== 1 ||
    !same(names[0], [width, length]) ||
    (dim('Grubość') && dim('Grubość') !== heightCm)
  )
    return;
  const firmness = text.match(/^Twardość materaca \| ([^|\n]{1,45})$/m)?.[1];
  return {
    sourceUrl: row.url,
    store: row.store,
    sku: row.sku,
    name: row.name,
    image: row.image,
    value: prices[0],
    currency: 'PLN',
    fetchedAt: day,
    seller,
    kind: 'mattress',
    width,
    length,
    widthCm: width,
    lengthCm: length,
    heightCm,
    firmness,
  };
}

// source: https://www.merkurymarket.pl/koszty-dostawy/
// Only attach the same-day price of an exact national oversized shipment.
// Standard courier and pallet prices depend on the weight of the entire order.
export const cities = [
  'Bielsko-Biała',
  'Chrzanów',
  'Cieszyn',
  'Dębica',
  'Jarosław',
  'Jasło',
  'Kielce',
  'Kraków',
  'Krosno',
  'Mielec',
  'Nowy Sącz',
  'Nowy Targ',
  'Tychy',
  'Rybnik',
  'Rzeszów',
  'Sanok',
  'Tarnobrzeg',
  'Tarnów',
  'Żywiec',
];
export function matchesTransport(t, card) {
  return !(
    !card ||
    card.store !== 'merkurymarket' ||
    !card.article ||
    !card.value ||
    !Array.isArray(t?.delivery) ||
    t.article !== card.article ||
    t.sku !== card.sku ||
    t.url !== card.sourceUrl ||
    clean(t.name) !== clean(card.name) ||
    !t.observed?.startsWith(card.fetchedAt + 'T') ||
    t.disabled ||
    !t.cart ||
    t.offers?.[0]?.[0] !== '1' ||
    !/^(?:1 op\. = )?1 szt\.?$/i.test(t.offers[0][1]) ||
    num(t.price?.match(/^(\d+(?:[.,]\d\d?)?) zł \/ szt\.?$/i)?.[1]) !== card.value ||
    num(t.currentTotal) !== card.value
  );
}
export function transport(t, card) {
  if (!matchesTransport(t, card)) return {};
  const rows = t.delivery;
  const regional =
    ['małopolskiego', 'podkarpackiego', 'świetokrzyskiego'].every((v) =>
      rows.includes('na terenie woj. ' + v + ' - 99 zł')
    ) &&
    cities.every((city) => {
      const threshold = ['Kraków', 'Tychy'].includes(city) ? 2000 : 3000;
      const line = 'na terenie miasta: ' + city + ', powyżej ' + threshold + ' zł dostawa GRATIS! - ';
      return rows.includes(line + '45 zł') || rows.includes(line + '0 zł');
    });
  const rates = rows.filter((s) => s.startsWith('Kurier wielkogabarytowy (dostawa na terenie Polski)'));
  const bulky = rates.length === 1 && rates[0].match(/ - (99|169) zł$/);
  return { ...(regional ? { regional: true } : {}), ...(bulky ? { bulkyPLN: Number(bulky[1]) } : {}) };
}

export function readCastorama({ sourceUrl, image, lines }, day) {
  const sku = sourceUrl?.match(
    /^https:\/\/www\.castorama\.pl\/departments\/[^?#/\s]+\/(\d{13})_CAPL\.prd$/
  )?.[1];
  if (
    !sku ||
    !image?.startsWith('https://media2.castorama.pl/is/image/CastoramaPL/') ||
    !image.includes('~' + sku + '_') ||
    !Array.isArray(lines)
  )
    return;
  const find = (regex) => lines.find((l) => regex.test(l))?.match(regex);
  const name = find(/^# (.+ 1 szt\.?)$/)?.[1];
  const seller = find(/^Sprzedaje i wysyła przedsiębiorca: 【\d+†([^】]{1,60})】$/)?.[1];
  const prices = [...new Set(lines.filter((s) => /^[0-9 ]+(?:,\d{1,2})? zł$/.test(s)))];
  const value = prices.length === 1 && num(prices[0].replace(' zł', '').replaceAll(' ', ''));
  const prop = (key) => {
    const entries = [...new Set(lines.filter((l) => l.startsWith(key + ' | ')))];
    return entries.length === 1 ? entries[0].split(' | ')[1] : undefined;
  };
  if (
    !name ||
    !value ||
    !seller ||
    prop('Kod produktu') !== sku ||
    prop('Liczba sztuk w opakowaniu') !== '1' ||
    (!lines.includes('[Input]Dodaj do koszyka') && !lines.includes('[Input][Button: Dodaj do koszyka]'))
  )
    return;
  const names = pairs(name);

  const base = {
    sourceUrl,
    store: 'castorama',
    sku,
    image,
    name,
    seller,
    currency: 'PLN',
    fetchedAt: day,
    value,
    ...(find(/^(?:\* )?darmowa dostawa$/i) ? { freeShipping: true } : {}),
  };
  if (!/łóżk|materac|stelaż/i.test(name)) return;
  const manual = { ...base, kind: 'manual' };
  if (!names.length || !sane(names[0]) || !names.every((pair) => same(pair, names[0]))) return manual;
  const [width, length] = names[0];
  const cm = (key) => {
    const m = prop(key)?.match(/^(\d+(?:[.,]\d+)?)\s*(mm|cm)$/);
    return m ? num(m[1]) / (m[2] === 'mm' ? 10 : 1) : undefined;
  };
  if (prop('Typ produktu') === 'Materac' && /materac/i.test(name)) {
    const widthCm = cm('Szerokość produktu'),
      lengthCm = cm('Długość produktu'),
      heightCm = cm('Grubość materaca');
    const h = name.match(/(?:^| )(\d{1,2})\s*cm(?: |$)/)?.[1];
    if (widthCm !== width || lengthCm !== length || !fits(heightCm, 4, 50) || (h && Number(h) !== heightCm))
      return manual;
    return {
      ...base,
      kind: 'mattress',
      width,
      length,
      widthCm,
      lengthCm,
      heightCm,
      firmness: prop('Twardość materaca'),
    };
  }
  if (!/^Łóżko /i.test(name) || !/z materacem/i.test(name)) return manual;
  const size = find(
    /Rozmiar pod materac: (\d+)x(\d+) Wysokość: (\d+)\s*cm Głębokość: (\d+)\s*cm Szerokość: (\d+)\s*cm Kolor: (\S+) Materac w komplecie: Tak/i
  );
  if (size && (+size[1] !== width || +size[2] !== length)) return manual;
  const widthCm = size ? +size[5] : cm('Szerokość (cm)'),
    depthCm = size ? +size[4] : cm('Długość (cm)'),
    heightCm = size ? +size[3] : cm('Wysokość (cm)');
  const kit = find(/W skład zestawu wchodzi .{1,120}stelaż.{1,190}materac/i);
  if (
    !fits(widthCm, width, width + 50) ||
    !fits(depthCm, length, length + 60) ||
    !fits(heightCm, 20, 180) ||
    !(kit || size) ||
    find(/(?:bez stelaża|bez materaca|nie zawiera stelaża)/i)
  )
    return manual;
  const support =
    !!kit || !!find(/unoszonym stelażem|rodzaj stelaża: (?:metalowy|drewniany)|solidny stelaż/i);
  return {
    ...base,
    kind: 'bed',
    colour: clean(size?.[6] ?? prop('Kolor')),
    widthCm,
    depthCm,
    heightCm,
    sleep: {
      width,
      length,
      ...(support ? { support: true } : {}),
      mattress: true,
      ...(find(/Pojemnik na pościel: Tak/i) ? { storage: true } : {}),
    },
  };
}

// Keep a single preceding observed store price, independent from edits in any room.
export function compareBedPrices(items, previous) {
  const byId = new Map(previous.map((c) => [c.store + ':' + c.sku, c]));
  return items.map((c) => {
    const old = byId.get(c.store + ':' + c.sku);
    if (
      !old ||
      c.seller !== old.seller ||
      old.sourceUrl !== c.sourceUrl ||
      old.currency !== c.currency ||
      old.fetchedAt > c.fetchedAt ||
      !old.value ||
      !c.value
    )
      return c;
    const priorValue = old.value !== c.value ? old.value : old.priorValue;
    return priorValue && priorValue !== c.value ? { ...c, priorValue } : c;
  });
}

export function generate(items) {
  const keys = new Set();
  const emit = (p) => {
    const id = p.store + ':' + p.sku;
    if (
      keys.has(id) ||
      !p.sourceUrl.startsWith('https://www.' + p.store + '.pl/') ||
      /[\n\r]/.test(p.sourceUrl) ||
      !/^https:\/\/(?:www\.merkurymarket\.pl|media\.adeo\.com|media2\.castorama\.pl)\//.test(p.image) ||
      !/^\d{4}-\d\d-\d\d$/.test(p.fetchedAt) ||
      p.currency !== 'PLN' ||
      (p.value != null && !(p.value > 0))
    )
      throw Error('Check ' + id);
    keys.add(id);
    return '  // source: ' + p.sourceUrl + '\n  ' + JSON.stringify(p) + ',';
  };
  return (
    "// Generated by scripts/designer-bedroom.mjs. Dimensions are centimetres.\nimport type {BedModel,BedPart,BedManual} from '@/features/room-designer/bed-products';\n" +
    'export const BED_MODELS:readonly BedModel[]=[\n' +
    items
      .filter((c) => c.kind === 'bed')
      .map(emit)
      .join('\n') +
    '\n];\n' +
    'export const BED_PARTS:readonly BedPart[]=[\n' +
    items
      .filter((c) => c.kind === 'mattress' || c.kind === 'support')
      .map(emit)
      .join('\n') +
    '\n];\nexport const BED_MANUAL:readonly BedManual[]=[\n' +
    items
      .filter((c) => c.kind === 'manual')
      .map(emit)
      .join('\n') +
    '\n];\n'
  );
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [dbPath, dir, observations, checked, day, target, shipping] = process.argv.slice(2);
  const db = new DatabaseSync(dbPath, { readOnly: true });
  const get = db.prepare('select store,sku,url,image,name from products where store=? and sku=?');
  const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
  const items = read(checked)
    .map((p) => (p.lines ? readCastorama(p, day) : p))
    .filter(Boolean);
  for (const file of readdirSync(dir)
    .filter((f) => /^\d+\.json$/.test(f))
    .sort()) {
    const t = read(join(dir, file));
    const p = readBed(t, get.get('merkurymarket', t.sku), day);
    if (p) items.push(shipping ? { ...p, ...transport(read(join(shipping, file)), p) } : p);
  }
  for (const [sku, lines] of read(observations)) {
    const p = readMattress(get.get('leroymerlin', sku), lines, day);
    if (p) items.push(p);
  }
  db.close();
  const previous = existsSync(target)
    ? readFileSync(target, 'utf8')
        .split(/\r?\n/)
        .filter((s) => /^  \{.*\},$/.test(s))
        .map((s) => JSON.parse(s.trim().slice(0, -1)))
    : [];
  const data = generate(compareBedPrices(items, previous));
  writeFileSync(target, data);
  console.log(
    Object.entries(Object.groupBy(items, (t) => t.store + ' ' + t.kind)).map(([k, a]) => [
      k,
      a.length,
      a.filter((t) => t.value).length,
    ])
  );
}
