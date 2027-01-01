import { readFileSync as read, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { rugShape, rugSizeHint } from '../artifacts/mobile/features/room-designer/rug-size.ts';
import { pageUrl } from './designer-rug-pages.mjs';
// source: https://www.merkurymarket.pl/dywany/ and the exact product URLs in designer-rugs.json.
// A category offer is only priced when its own purchase control references this SKU.
const sizeKey = (t) => [t.widthCm, t.depthCm].sort((a, b) => a - b).join('/');
const uniq = (rows) => new Set(rows);
const allowed = (n) => n >= 20 && n <= 1200;
const norm = (s) => s?.trim().toLowerCase().replace(/\s+/g, ' ');
const price = (n) => (n > 0 && n < 100000 && Math.abs(n * 100 - Math.round(n * 100)) < 1e-6 ? n : undefined);
function card(p, date, info) {
  const { widthCm, depthCm, thicknessMm, pileMm, shape, antiSlip, colour, ean, value, discard } = info;
  if (discard || !/^dywan\b/i.test(p.name) || !date) return;
  const title = rugSizeHint(p.name, p.store === 'merkurymarket');
  const confirmed = allowed(widthCm) && allowed(depthCm);
  const conflict = confirmed && title && sizeKey(title) !== sizeKey(info);
  const dims = conflict ? undefined : confirmed ? info : title;
  const w = dims?.widthCm ?? null,
    d = dims?.depthCm ?? null;
  const high = thicknessMm >= 1 && thicknessMm <= 100 && !(pileMm > thicknessMm) ? thicknessMm / 10 : null;
  return {
    sourceUrl: p.url,
    name: p.name,
    store: p.store,
    sku: p.sku,
    kind: 'rug',
    image: p.image ?? undefined,
    widthCm: w,
    depthCm: d,
    heightCm: high,
    colour: colour && colour.length < 58 ? colour : undefined,
    rug: {
      shape: shape || rugShape(p.name),
      suggested: (!confirmed && !!title) || undefined,
      antiSlip,
      ean,
      pileMm: pileMm > 0 && pileMm <= 100 ? pileMm : undefined,
    },
    value: price(value),
    currency: 'PLN',
    fetchedAt: date,
  };
}
export function mkOffers(rows, pages) {
  const index = new Map(),
    variants = new Map(),
    result = [];
  for (const page of pages) {
    if (page.source !== pageUrl(page.page)) throw Error('Unrecognised source');
    for (const c of page.cards) {
      const key = c.url;
      if (!index.has(key)) index.set(key, []);
      index.get(key).push({ ...c, date: page.date });
      for (const v of c.variants) {
        if (!variants.has(v.url)) variants.set(v.url, []);
        variants.get(v.url).push(v);
      }
    }
  }
  for (const p of rows) {
    const offers = (index.get(p.url) ?? []).filter((o) => o.sku === p.sku && norm(o.name) === norm(p.name));
    if (!offers.length || offers.some((o) => !o.buy)) continue;
    const vars = (variants.get(p.url) ?? []).filter((o) => o.sku === p.sku);
    const costs = uniq([...offers, ...vars].map((v) => v.value));
    const size = uniq(vars.map(sizeKey)).size === 1 ? vars[0] : undefined;
    const colour = uniq(vars.map((o) => o.colour)).size === 1 ? vars[0].colour : undefined;
    const found = card(p, offers[0].date, {
      widthCm: size?.widthCm,
      depthCm: size?.depthCm,
      colour,
      value: costs.size === 1 ? offers[0].value : undefined,
    });
    if (found) result.push(found);
  }
  return result;
}
const num = (s) => Number(s?.replace(',', '.'));
const amount = (s) => num(s?.replace(/\s/g, '').match(/^(?:.*%\s*)?(\d+(?:[,.]\d{1,2})?)zł\/szt\.?$/)?.[1]);
const measure = (s, unit) => num(s?.match(new RegExp('^(\\d+(?:[.,]\\d+)?)\\s*' + unit + '$', 'i'))?.[1]);
export function otherOffer(p, now) {
  const lines = p.info
    .split('\n')
    .map((l) =>
      l
        .replace(/^L\d+:\s*/, '')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/^\* # /, '# ')
    )
    .filter(Boolean);
  const header = lines.findIndex((l) => l.startsWith('# '));
  if (header < 0) return;
  const name = lines[header].slice(2).trim();
  if (!/^dywan\b/i.test(name)) return;
  const age =
    p.age === 'today' ? 0 : p.age === 'yesterday' ? 1 : Number(p.age?.match(/^(\d+) days? ago$/)?.[1]);
  const recent = age >= 0 && age <= 7;
  const date = recent ? new Date(Date.parse(now) - age * 86400000).toISOString().slice(0, 10) : now;
  const text = lines.slice(header).join('\n');
  const product = { ...p, name };
  const get = (label) =>
    lines
      .find((l) => l.startsWith(label + ' ') || (label.endsWith(')') && l.startsWith(label)))
      ?.slice(label.length)
      .trim()
      .replace(/^\| /, '');
  if (p.store === 'castorama') {
    if (get('Kod produktu') !== p.sku || !/^dywan\b/i.test(get('Typ produktu') ?? '')) return;
    if (/wycofany z oferty|nie jest już dostępny/i.test(text)) return 'retired';
    const seller = lines
      .slice(header, header + 9)
      .includes('Sprzedaje i wysyła przedsiębiorca: Castorama Polska');
    if (!seller) return;
    const cost = lines.slice(header, header + 12).filter((l) => l.endsWith('zł / szt.'));
    return card(product, date, {
      widthCm: measure(get('Szerokość (cm)'), 'cm'),
      depthCm: measure(get('Długość (cm)'), 'cm'),
      colour: get('Kolor'),
      shape: rugShape(get('Kształt produktu') ?? ''),
      pileMm: measure(get('Wysokość runa'), 'mm'),
      antiSlip: { Tak: true, Nie: false }[get('Podkład antypoślizgowy')],
      thicknessMm: measure(get('Grubość (cm)'), 'cm') * 10 || measure(get('Grubość (mm)'), 'mm'),
      value: recent && cost.length === 1 && text.includes('Dodaj do koszyka') ? amount(cost[0]) : undefined,
    });
  }
  if (p.store === 'leroymerlin') {
    if (
      !lines.some(
        (s) => s === 'Numer artykułu: ' + p.sku || s === 'Numer artykułu: ' + p.sku + ' ' + p.sku
      ) ||
      !text.includes('Sprzedawane i wysyłane przez LEROY MERLIN')
    )
      return;
    const details =
      text
        .split('Tabela cech produktu')[1]
        ?.trim()
        .split(/\n(?:##|Sprzedawany przez)/)[0]
        ?.split('\n') ?? [];
    const val = (key) =>
      details
        .map((l) => l.trim().replace(' | ', ' '))
        .find((l) => l.startsWith(key + ' '))
        ?.slice(key.length + 1);
    if (!/^dywan\b/i.test(val('Typ produktu') ?? '')) return;
    const cost = text
      .split(/\n## Warianty|\n### |Sprzedawane i wysyłane/)[0]
      .split('\n')
      .slice(0, 16)
      .filter((l) => l.includes('zł / szt. Sprzedany '));
    const match = cost.length === 1 && cost[0].match(/^(.+?zł \/ szt\.) Sprzedany ([\d ,.]+) zł za szt\.$/);
    return card(product, date, {
      widthCm: num(val('Szerokość (w cm)')),
      depthCm: num(val('Długość (w cm)')),
      thicknessMm: num(val('Grubość (w mm)')),
      colour: val('Rodzina kolorów'),
      shape: rugShape(val('Kształt') ?? ''),
      value:
        recent && match && amount(match[1]) === num(match[2].replace(/ /g, ''))
          ? amount(match[1])
          : undefined,
    });
  }
  if (p.store === 'bricomarche') {
    if (norm(p.name) !== norm(name) || !text.includes('Zamówienie online\nDostępny')) return;
    const fact = (key) => {
      let i = lines.indexOf('* ' + key);
      if (i > header) return lines[i + 1];
    };
    const ean = fact('EAN');
    if (!/^\d{13}$/.test(ean)) return;
    const cost = lines
      .slice(header, lines.indexOf('Zamówienie online'))
      .filter((l) => l.endsWith('zł / szt.'));
    return card(product, date, {
      ...rugSizeHint(fact('Wymiary produktu') ?? ''),
      colour: fact('Kolor'),
      shape: rugShape(fact('Kształt') ?? ''),
      ean,
      pileMm: measure(fact('Długość włosia'), 'mm'),
      value: recent && cost.length === 1 ? amount(cost[0]) : undefined,
    });
  }
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [dbFile, dir, facts, day, out] = process.argv.slice(2);
  const { DatabaseSync } = await import('node:sqlite');
  const db = new DatabaseSync(dbFile, { readOnly: true });
  const rows = db
    .prepare(
      "select store,sku,url,image,name from products join idx on products.id=idx.rowid where idx match 'dywan AND shopmerkurymarket'"
    )
    .all();
  const byId = db.prepare('select url from products where store=? and sku=?');
  const pages = readdirSync(dir)
    .filter((p) => /^\d+\.json$/.test(p))
    .map((p) => JSON.parse(read(join(dir, p), 'utf8')));
  const cards = mkOffers(rows, pages),
    retired = [];
  for (const p of JSON.parse(read(facts, 'utf8'))) {
    if (byId.get(p.store, p.sku)?.url !== p.url) throw Error('Invalid SKU in ' + p.url);
    const r = otherOffer(p, day);
    if (r === 'retired') retired.push(p.url);
    else if (r) cards.push(r);
  }
  db.close();
  if (uniq(cards.map((c) => c.store + ':' + c.sku)).size !== cards.length)
    throw Error('Overlapping products');
  for (const store of ['merkurymarket', 'castorama', 'leroymerlin', 'bricomarche']) {
    const a = cards.filter((c) => c.store === store);
    console.log(
      store,
      a.length,
      'priced',
      a.filter((c) => c.value).length,
      'image',
      a.filter((c) => c.image).length,
      'sized',
      a.filter((c) => c.widthCm && !c.rug.suggested).length,
      'suggested',
      a.filter((c) => c.rug.suggested).length,
      'thickness',
      a.filter((c) => c.heightCm).length,
      'round',
      a.filter((c) => c.rug.shape === 'round').length
    );
  }
  console.log('retired', retired.length);
  cards.sort((a, b) => (a.sourceUrl < b.sourceUrl ? -1 : 1));
  writeFileSync(
    out,
    '{"retired":' +
      JSON.stringify(retired) +
      ',"cards":[\n' +
      cards.map((c) => JSON.stringify(c)).join(',\n') +
      '\n]}\n'
  );
}
