// Public primary offer and the manufacturer's kit. Individual component prices
// are used to verify completeness, never added to the price of the cabinet.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const folder = new URL('../artifacts/mobile/data/', import.meta.url);
const target = new URL('designer-retail-cabinets.ts', folder);
const read = (file) => readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
const rows = (file) =>
  read(file)
    .split(/\r?\n/)
    .filter((s) => /^  \{".*\},$/.test(s))
    .map((s) => JSON.parse(s.trim().slice(0, -1)));
function money(text) {
  const n = text.replaceAll(' ', '');
  assert.match(n, /^[1-9]\d*(?:,\d{2})?$/);
  return Math.round(Number(n.replace(',', '.')) * 100);
}
function sale(line) {
  const match = line.match(/^([\d ,]+) zł \/ szt\. Sprzedany ([\d ,]+) zł za szt\.$/);
  assert(match);
  const cents = money(match[1]);
  assert.equal(cents, money(match[2]));
  return cents;
}
function ean(s) {
  assert.match(s, /^\d{13}$/);
  assert.equal([...s].reduce((sum, d, i) => sum + Number(d) * (i % 2 ? 3 : 1), 0) % 10, 0);
  return s;
}
function measure(r, c, label, field) {
  const actual = r.spec.filter((s) => s.startsWith(label + ' | '));
  assert.equal(actual.length, 1);
  const unit = r.store === 'castorama' ? 'mm' : '';
  const num = actual[0].slice(label.length + 3);
  assert.match(num, unit ? /^\d+(?:[.,]\d+)?mm$/ : /^\d+(?:[.,]\d+)?$/);
  assert.equal(Number(num.replace('mm', '').replace(',', '.')) / (unit ? 10 : 1), c[field]);
}
function leroy(c, r) {
  const { sku, fields, components, spec } = r;
  assert.match(sku, /^\d{8}$/);
  for (const url of [r.sourceUrl, r.canonical].filter(Boolean)) {
    assert(url.startsWith('https://www.leroymerlin.pl/produkty/') && url.endsWith('-' + sku + '.html'));
  }
  assert.deepEqual(r.before, ['Numer artykułu: ' + sku + ' ' + sku]);
  const value = sale(fields[2]);
  assert.equal(money(fields[1].match(/^## ([\d, ]+) PLN$/)[1]), value);
  assert.deepEqual(fields.slice(3, 6), [
    'Dodaj do koszyka',
    'Sprzedawane i wysyłane przez LEROY MERLIN',
    'Dostępność i dostawa',
  ]);
  measure(r, c, 'Szerokość całkowita (w cm)', 'widthCm');
  measure(r, c, 'Wysokość całkowita (w cm)', 'heightCm');
  measure(r, c, 'Głębokość całkowita (w cm)', 'depthCm');
  assert.equal(
    spec[0],
    'Typ produktu | ' + { lower: 'Szafka stojąca', upper: 'Szafka wisząca', tower: 'Słupek' }[c.cabinet]
  );
  const config = spec[1].match(/^Konfiguracja \| (.+)$/)?.[1];
  assert(config && /^[1-9] (?:drzwi|drzwiczki|szuflady)(?: i 1 szuflada)?$/.test(config));
  const handles = spec.filter((f) => f.startsWith('Uchwyt w zestawie | '));
  assert.equal(handles.length, 1);
  assert.match(handles[0], / \| (Tak|Nie)$/);
  assert(spec.includes('Cichy domyk | Tak') && spec.length === 7);
  const lead = fields.at(-1).match(/^W (\d+) dni robocz(?:e|ych) do domu od$/);
  const pickup = fields.includes('Odbiór w sklepie');
  const shipping = lead ? ['Dostawa', lead[0]] : [];
  assert(lead || pickup);
  assert.deepEqual(fields.slice(6), pickup ? ['Odbiór w sklepie', ...shipping] : shipping);
  assert(components.length >= 4 && components.length % 4 === 0);
  const parts = [];
  let sum = 0;
  for (let i = 0; i < components.length; i += 4) {
    const [name, code, unit, count] = components.slice(i, i + 4);
    assert(name && name.length <= 155 && !/[<>【】\r\n]/.test(name));
    const article = code.match(/^Art\. (\d{5,9})$/)?.[1];
    const quantity = Number(count.match(/^Ilość : ([1-9]\d?)$/)?.[1]);
    assert(article && quantity > 0 && !parts.some((p) => p.article === article));
    sum += sale(unit) * quantity;
    parts.push({ name, article, quantity });
  }
  assert.equal(sum, value, 'Skład zestawu nie odpowiada jego pełnej cenie');
  const fronts = parts.filter((p) => /^Front\b/.test(p.name)).reduce((n, p) => n + p.quantity, 0);
  const expected = config.match(/\d+/g).reduce((n, p) => n + Number(p), 0);
  assert.equal(fronts, expected);
  return {
    value: value / 100,
    config,
    softClose: true,
    handles: handles[0].endsWith('Tak'),
    fronts,
    parts,
    ...(lead && !r.otherDelivery ? { leadDays: Number(lead[1]) } : {}),
    ...(!lead ? { pickupShown: true } : {}),
  };
}
function castorama(c, r) {
  const { sku, spec, fields } = r;
  assert(
    /^https:\/\/www\.castorama\.pl\/(?:departments\/)?[a-z0-9-]+\/\d{13}_CAPL\.prd$/.test(r.sourceUrl) &&
      r.sourceUrl.endsWith('/' + ean(sku) + '_CAPL.prd')
  );
  assert(
    spec.includes('Kod produktu | ' + sku) &&
      spec.includes('Liczba sztuk w opakowaniu | 1') &&
      spec.includes('Rodzaj opakowania | Sztuka')
  );
  measure(r, c, 'Szerokość produktu', 'widthCm');
  measure(r, c, 'Wysokość produktu', 'heightCm');
  measure(r, c, 'Głębokość produktu', 'depthCm');
  if (fields.length === 1) {
    assert(
      r.noPrimary?.[0] === r.name &&
        r.noPrimary.at(-1) === '## Szczegóły dotyczące produktu' &&
        !r.noPrimary.some((l) => /zł|Sprzedaje|Dodaj do koszyka/.test(l))
    );
    return { verifySeller: true };
  }
  const seller = fields[1].match(/^Sprzedaje i wysyła przedsiębiorca: ([\p{L}\d .-]{2,52})$/u)?.[1];
  assert(seller && fields.at(-1) === '[Input]Dodaj do koszyka');
  const direct = seller === 'Castorama Polska';
  if (direct) assert.equal(fields.length, 4);
  else assert(fields.length === 5 && fields[2] === 'Produkt dostępny wyłącznie w sprzedaży internetowej.');
  const price = fields.at(-2).match(direct ? /^([\d ,]+) zł \/ szt\.$/ : /^([\d ,]+) zł$/);
  assert(price);
  const freeShipping = !direct && /^(?:\* )?darmowa dostawa$/.test(r.before.at(-1));
  return {
    value: money(price[1]) / 100,
    ...(!direct ? { seller } : {}),
    ...(freeShipping ? { freeShipping: true } : {}),
  };
}
function brico(c, r) {
  assert.equal(r.sourceUrl, 'https://www.bricomarche.pl/' + c.sku);
  assert.deepEqual(r.fields.slice(1), [
    'Kup teraz',
    'Zamówienie online',
    'Dostępny',
    'W sklepie',
    'Odbiór w sklepie lub Bricomacie za 0 zł',
  ]);
  assert.equal(r.spec[0], '* EAN');
  const codes = r.spec.slice(1, r.spec.indexOf('* Głębokość')).map(ean);
  assert(codes.length && new Set(codes).size === codes.length);
  assert.deepEqual(r.spec.slice(1 + codes.length), [
    '* Głębokość',
    c.depthCm + ' cm',
    '* Szerokość',
    c.widthCm + ' cm',
    '* Wysokość',
    c.heightCm + ' cm',
  ]);
  return { codes };
}
export function reviewCabinet(c, r, old = c) {
  const { sourceUrl, store, sku, fetchedAt } = r;
  assert(
    c.cabinet &&
      !c.kitUnit &&
      c.currency === 'PLN' &&
      sourceUrl === c.sourceUrl &&
      sourceUrl === old.sourceUrl &&
      store === c.store &&
      c.sku === sku
  );
  assert(
    /^\d{4}-\d\d-\d\d$/.test(fetchedAt) &&
      new Date(fetchedAt).toISOString().slice(0, 10) === fetchedAt &&
      fetchedAt >= c.fetchedAt &&
      fetchedAt >= old.fetchedAt
  );
  assert.equal(r.name, '# ' + c.name);
  assert.equal(r.fields[0], r.name);
  const facts = { leroymerlin: leroy, castorama, bricomarche: brico }[store](c, r);
  const result = { store, sku, sourceUrl, currency: 'PLN', unit: 'szt.', fetchedAt, ...facts };
  if (facts.value != null && old.value != null && facts.value !== old.value && old.fetchedAt < fetchedAt)
    return { ...result, priorValue: old.value, priorAt: old.fetchedAt };
  if (old.priorValue && old.value === facts.value)
    return { ...result, priorValue: old.priorValue, priorAt: old.priorAt };
  return result;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const cards = rows(new URL('designer-models.ts', folder)).filter(
    (c) => c.cabinet && c.store !== 'merkurymarket'
  );
  const previous = new Map((existsSync(target) ? rows(target) : []).map((r) => [r.sourceUrl, r]));
  const input = JSON.parse(read(process.argv[2]));
  const byUrl = new Map(input.map((r) => [r.sourceUrl, r]));
  assert(cards.length === input.length && byUrl.size === cards.length && cards.length >= previous.size);
  const output = cards.map((c) => {
    try {
      return reviewCabinet(c, byUrl.get(c.sourceUrl), previous.get(c.sourceUrl));
    } catch (error) {
      throw new Error(c.sku + ' ' + error.message, { cause: error });
    }
  });
  const result = [
    '// Generated from public card observations by scripts/designer-retail-cabinets.mjs.',
    "import type { RetailCabinet } from '@/features/room-designer/retail-cabinets';",
    'export const RETAIL_CABINETS: readonly RetailCabinet[] = [',
    ...output.flatMap((o) => ['  // source: ' + o.sourceUrl, '  ' + JSON.stringify(o) + ',']),
    '];',
    '',
  ];
  writeFileSync(target, result.join('\n'));
  console.log({
    models: output.length,
    priced: output.filter((o) => o.value).length,
    free: output.filter((o) => o.freeShipping).length,
    parts: new Set(output.flatMap((o) => o.parts?.map((p) => p.article) ?? [])).size,
  });
}
