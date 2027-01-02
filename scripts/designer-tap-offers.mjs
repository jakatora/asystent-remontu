// Import only the primary offer for the exact mixer shown on the retailer's page.
// node scripts/designer-tap-offers.mjs observations.json [--preview]
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const data = (name) => new URL('../artifacts/mobile/data/' + name + '.ts', import.meta.url);
const target = data('designer-tap-offers');
const records = (file) =>
  readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .filter((l) => /^  \{".*\},$/.test(l))
    .map((l) => JSON.parse(l.trim().slice(0, -1)));
const kitchen = records(data('designer-taps'));
const catalog = new Map([...records(data('designer-bath-taps')), ...kitchen].map((t) => [t.sourceUrl, t]));
const kitchenUrls = new Set(kitchen.map((t) => t.sourceUrl));
// A marketplace listing must match its previously reviewed seller, including after a refresh.
const partners = new Map([
  ['Hydrotermo', ['87897457']],
  ['Invena', ['45544121', '73498049', '74958105', '74958254', '74977291', '84799952', '89178972']],
  ['Kuchinox', ['79436701', '89441178', '95433835', '95433847', '95442263', '96632288']],
  ['Adeo Positive Home PL', ['82006963', '87474743', '91048960', '95015076']],
]);
const money = (s) => Number(s.replaceAll(' ', '').replace(',', '.'));
const valid = (n) => Number.isFinite(n) && n > 0 && n < 100000;
// Use only the "Opakowania" block on the exact product page. Its measurements
// describe a shipping box, not the mixer or the location of the spout.
export function readParcel(p, parcel) {
  if (
    !parcel ||
    parcel.sku !== p.sku ||
    parcel.sourceUrl !== p.sourceUrl ||
    !Array.isArray(parcel.lines) ||
    parcel.lines.length !== 5 ||
    parcel.lines[4] !== 'Ilość: 1 szt.' ||
    !parcel.lines.every((l) => typeof l === 'string')
  )
    return;
  const keys = ['Wysokość: ', 'Szerokość: ', 'Długość: ', 'Waga: '];
  const measures = keys.map((label, i) => {
    const raw = parcel.lines[i],
      unit = i === 3 ? ' kg' : ' m';
    if (!raw.startsWith(label) || !raw.endsWith(unit)) return;
    const literal = raw.slice(label.length, -unit.length);
    if (!/^\d{1,2}(?:\.\d{1,3})?$/.test(literal)) return;
    return Math.round(Number(literal) * 1000);
  });
  if (!measures.every((v) => Number.isSafeInteger(v) && v > 0)) return;
  return { mm: measures.slice(0, 3).sort((a, b) => a - b), grams: measures[3] };
}
function readMarket(p, row, base) {
  const { article, price, total, cart, status, time, shipping } = row;
  if ((row.regional || row.emptyTransport) && (shipping !== null || (row.regional && row.emptyTransport)))
    return;
  if (!p.article || article !== 'Kod produktu: ' + p.article || !p.sourceUrl.endsWith(',' + p.sku + '.html'))
    return;
  const unit = price?.match(/^(\d+,\d\d) ZŁ \/ szt(?: Cena jednostkowa: (\d+,\d\d) zł \/ op\.)?$/);
  if (!unit || !valid(money(unit[1]))) return;
  const value = money(unit[1]);
  if (status === 'Dostępność: chwilowo niedostępny') {
    if (cart || total || time || shipping || unit[2]) return;
    return { ...base, state: 'verify', value };
  }
  if (cart !== '[Button: do koszyka]' || total !== (unit[2] ?? unit[1]) + ' ZŁ') return;
  const onRequest = status === 'Dostępność: Produkt na zamówienie';
  const lead = time?.match(/^Czas realizacji: do ([1-9]\d?) dni roboczych$/);
  if ((!onRequest && status !== 'Dostępność: Produkt dostępny') || (!lead && (time !== null || onRequest)))
    return;
  // A minimum carton in the checkout is not the price of one loose piece.
  if (unit[2]) {
    const pieces = Math.round(money(unit[2]) * 100) / Math.round(value * 100);
    if (!valid(money(unit[2])) || !Number.isSafeInteger(pieces) || pieces <= 1) return;
    return { ...base, state: 'package', pieces, referencePLN: money(unit[2]) };
  }
  // An explicitly empty transport list must also suppress guessed regional rates.
  if (shipping === null && row.emptyTransport === true)
    return { ...base, state: 'verify', value, noTransport: true };
  if (shipping === null && row.regional === true && !row.emptyTransport)
    return { ...base, state: 'regional', value };
  const fee = shipping?.match(/^\* Transport kurierem \(dostawa na terenie Polski\) - (14\.99|0) zł$/);
  const bulky = shipping === '* Kurier wielkogabarytowy (dostawa na terenie Polski) - 99 zł';
  if ((!fee && !bulky) || (fee?.[1] === '0' && value <= 6500)) return;
  const carton = readParcel(p, row.parcel);
  if (row.parcel != null && !carton) return;
  return {
    ...base,
    state: 'cart',
    value,
    singlePLN: bulky ? 99 : Number(fee[1]),
    ...(lead ? { leadDays: Number(lead[1]) } : {}),
    ...(carton ? { carton } : {}),
    ...(onRequest ? { onRequest: true } : {}),
  };
}
function readLeroy(p, row, base) {
  const { article, price, unit, cart, seller, shipping } = row;
  if (article !== 'Numer artykułu: ' + p.sku + ' ' + p.sku || !p.sourceUrl.endsWith('-' + p.sku + '.html'))
    return;
  const primary = price?.match(/^## (\d{1,3}(?: \d{3})*(?:,\d\d)?) PLN$/);
  if (!primary || !valid(money(primary[1]))) return;
  const value = money(primary[1]);
  const printed = primary[1].replace(',', ' ,');
  const direct = seller === 'LEROY MERLIN';
  const label = direct
    ? printed + ' zł / szt. Sprzedany ' + primary[1] + ' zł za szt.'
    : printed + ' zł Sprzedany ' + primary[1] + ' zł';
  if (unit !== label) return;
  if (cart === 'Sprawdź dostępność w sklepie' && direct && !shipping)
    return { ...base, state: 'verify', value };
  const from = shipping?.match(/^W [1-9]\d? dni robocz(?:e|ych) do domu od (?:(\d+,\d\d) zł|bezpłatnie)$/);
  if (!from || cart !== 'Dodaj do koszyka' || (from[1] && !valid(money(from[1])))) return;
  const fromPLN = from[1] ? money(from[1]) : 0;
  // A partner price without an explicit unit is a reference, never a line total.
  if (!direct) {
    if (!partners.get(seller)?.includes(p.sku)) return;
    if (seller === 'Kuchinox' && / 1\.? szt\.$/.test(p.name))
      return { ...base, state: 'cart', value, fromPLN, seller };
    return { ...base, state: 'partner', seller, fromPLN, referencePLN: value };
  }
  return { ...base, state: 'cart', value, fromPLN };
}
export function readOffer(row, p = catalog.get(row?.sourceUrl)) {
  const { sourceUrl, sku, fetchedAt, title } = row ?? {};
  if (
    !p ||
    p.sourceUrl !== sourceUrl ||
    (p.value != null &&
      ((!kitchenUrls.has(sourceUrl) && p.store !== 'merkurymarket') || fetchedAt <= p.fetchedAt)) ||
    sku !== p.sku ||
    title !== '# ' + p.name ||
    row.redirected ||
    !/^\d{4}-\d\d-\d\d$/.test(fetchedAt) ||
    !Number.isFinite(Date.parse(fetchedAt)) ||
    new Date(fetchedAt).toISOString().slice(0, 10) !== fetchedAt ||
    fetchedAt < p.fetchedAt
  )
    return;
  const base = { sourceUrl, store: p.store, sku, fetchedAt, currency: 'PLN', unit: 'szt.' };
  if (p.store === 'merkurymarket') return readMarket(p, row, base);
  if (p.store === 'leroymerlin') return readLeroy(p, row, base);
}
export function mergeRows(rows, previous = []) {
  const seen = new Set(),
    out = new Map(previous.map((r) => [r.sourceUrl, r]));
  if (!Array.isArray(rows) || !rows.length) throw Error('Missing observations');
  for (const entry of rows) {
    const row = readOffer(entry);
    if (!row || seen.has(row.sourceUrl) || out.get(row.sourceUrl)?.fetchedAt > row.fetchedAt)
      throw Error('Invalid, duplicate or older observation ' + entry?.sku);
    seen.add(row.sourceUrl);
    const last = out.get(row.sourceUrl) ?? catalog.get(row.sourceUrl);
    if (row.value != null && last.value != null) {
      if (row.value !== last.value) {
        row.priorValue = last.value;
        row.priorAt = last.fetchedAt;
      } else if (row.fetchedAt === last.fetchedAt && last.priorValue != null) {
        row.priorValue = last.priorValue;
        row.priorAt = last.priorAt;
      }
    }
    out.set(row.sourceUrl, row);
  }
  return Array.from(out.values()).sort((a, b) => a.sourceUrl.localeCompare(b.sourceUrl, 'en'));
}
export function observations(path) {
  if (!statSync(path).isDirectory()) return JSON.parse(readFileSync(path, 'utf8'));
  return readdirSync(path)
    .filter((name) => /^\d+\.json$/.test(name))
    .map((name) => {
      const card = JSON.parse(readFileSync(join(path, name), 'utf8'));
      if (
        !card.tapOffer ||
        card.sku + '.json' !== name ||
        card.sku !== card.tapOffer.sku ||
        card.url !== card.tapOffer.sourceUrl ||
        card.price !== card.tapOffer.price ||
        '# ' + card.name !== card.tapOffer.title ||
        'Kod produktu: ' + card.article !== card.tapOffer.article
      ) {
        throw Error('Review missing or inconsistent delivery snapshot ' + name);
      }
      return card.tapOffer;
    });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const rows = mergeRows(observations(process.argv[2]), existsSync(target) ? records(target) : []);
  const lines = [
    '// Generated by scripts/designer-tap-offers.mjs. Single-item courier and starting fees are separate.',
    "import type { RetailTapOffer } from '@/features/room-designer/reviewed-bath-taps';",
    'export const RETAIL_TAP_OFFERS: readonly RetailTapOffer[] = [',
    ...rows.flatMap((r) => ['  // source: ' + r.sourceUrl, '  ' + JSON.stringify(r) + ',']),
    '];',
    '',
  ];
  if (!process.argv.includes('--preview')) writeFileSync(target, lines.join('\n'));
  console.log({
    rows: rows.length,
    priced: rows.filter((r) => r.value != null).length,
    from: rows.filter((r) => r.fromPLN != null).length,
    courier: rows.filter((r) => r.singlePLN != null).length,
    cartons: rows.filter((r) => r.carton != null).length,
  });
}
