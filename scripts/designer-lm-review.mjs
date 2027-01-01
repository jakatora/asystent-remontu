// Read only the chosen article's primary offer and the first technical
// table. Other variants on the page have their own unrelated price.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const n = (v) =>
  typeof v === 'string' && /^\d+(?:[.,]\d{1,5})?$/.test(v) ? Number(v.replace(',', '.')) : undefined;
const price = (v) => Number.isFinite(v) && v > 0 && v < 1000000 && Math.round(v * 100) / 100 === v;
const area = (v) => Number.isFinite(v) && v >= 0.001 && v <= 100;
const date = (v) =>
  typeof v === 'string' &&
  /^\d{4}-\d\d-\d\d$/.test(v) &&
  Number.isFinite(Date.parse(v)) &&
  new Date(v).toISOString().slice(0, 10) === v;
const cm = (v) => v >= 1 && v <= 400;
const size = (a, b) => [a, b].sort((x, y) => x - y);

export function review(t) {
  const d = t.fields ?? {};
  const { sku, article, url, image, name, reviewedOn } = t;
  if (
    !/^\d{8}$/.test(sku) ||
    sku !== article ||
    typeof name !== 'string' ||
    !name.trim() ||
    !/^https:\/\/www\.leroymerlin\.pl\/produkty\/[^?#/]+-\d{8}\.html$/.test(url) ||
    !url.endsWith('-' + sku + '.html') ||
    !date(reviewedOn)
  )
    return 'identity';
  if (/(?:^|\s)(?:stopnic|podstopnic|parapet|cok[oó]|listwa|obrzeż|palisad)/iu.test(name)) return 'accessory';
  if (
    !/^(Płytka|Płytka dekoracyjna|Mozaika|Płyta z kamienia naturalnego|Płytka ścienna|Gres)$/i.test(
      d['Typ produktu']
    )
  )
    return 'category';
  const age = (Date.parse(reviewedOn) - Date.parse(t.date)) / 86400000;
  const quoted =
    date(t.date) &&
    age >= 0 &&
    age <= 7 &&
    t.available === true &&
    typeof t.seller === 'string' &&
    !!t.seller.trim() &&
    t.seller.length <= 50 &&
    !/[【】\r\n|]/.test(t.seller) &&
    (t.online === true || t.seller === 'LEROY MERLIN');
  let width = n(d['Szerokość (w cm)']),
    height = n(d['Długość (w cm)']);
  const label = d['Przeznaczenie płytek'] ?? '';
  const indoor = label
    .split('|')
    .filter((x) => /wewnętrz/i.test(x))
    .join(' ');
  const shower = d['Przystosowany do natrysku'];
  const floor = /podłog/i.test(indoor) || (!label && /^Tak,.*podłoga/i.test(shower));
  const wall = /ścian/i.test(indoor) || (!label && /^Tak,.*ściana/i.test(shower));
  const usage =
    !indoor && /zewnętrz/i.test(label)
      ? 'external'
      : floor && wall
        ? 'both'
        : floor
          ? 'floor'
          : wall
            ? 'wall'
            : 'unspecified';
  const damp = d['Nadaje się do pomieszczeń wilgotnych'];
  const wet = damp === 'Tak' || (!damp && /^Tak,/.test(shower));
  const packLabel = name.match(
    /(?:opakowanie|karton)\s+(\d{1,4})\s+(?:szt(?:\.|uk[iy]?)?|siatek)\s*(?:=\s*|\(\s*)(\d+(?:[.,]\d+)?)\s*m²/i
  );
  const tableArea = n(d['Zawartość opakowania (w m²)']);
  const tableCount = n(d['Ilość sztuk w opakowaniu'] ?? d['Liczba płytek w opakowaniu']);
  const declared = tableArea ?? n(t.summaryArea);
  const count = tableCount ?? n(t.summaryCount);
  const titleCount = n(packLabel?.[1]),
    titleArea = n(packLabel?.[2]);
  const countConflict =
    !!(count && titleCount && count !== titleCount) ||
    (t.summaryCount != null && count !== n(t.summaryCount));
  const areaConflict =
    !!(declared && titleArea && declared !== titleArea) ||
    (t.summaryArea != null && declared !== n(t.summaryArea));
  const pack = declared ?? (count === titleCount && count ? titleArea : undefined);
  const pieces = count ?? (declared === titleArea && declared ? titleCount : undefined);
  const piece = price(t.priceEach);
  const boxed = price(t.pricePack);
  // An unlabelled price alone cannot tell us whether an area, box or
  // single sheet is sold. Accept a package only if the product explicitly
  // names the matching package count and area, confirmed by its table.
  const labelled = price(t.standalone) && !t.priceM && !!packLabel && count === titleCount && area(pack);
  const unpricedPack = !piece && !boxed && !labelled && count > 0 && area(pack) && t.summaryArea != null;
  if ((piece && boxed) || (piece && t.priceM) || (!piece && !boxed && !labelled && !unpricedPack))
    return 'unit';
  const value =
    quoted && !unpricedPack ? (piece ? t.priceEach : boxed ? t.pricePack : t.standalone) : undefined;
  const common = {
    sourceUrl: url,
    store: 'leroymerlin',
    sku,
    name: name.trim(),
    image: image?.startsWith('https://media.adeo.com/') ? image : undefined,
    fetchedAt: quoted ? t.date : reviewedOn,
    currency: 'PLN',
    value,
    onlineSeller: quoted && !unpricedPack && t.online ? t.seller : undefined,
    brand: d['Marka produktu'],
    series: d['Nazwa serii'],
    thickness: n(d['Grubość (w mm)']),
  };
  const rectangle = /^(Kwadratowy|Prostokątny)$/i.test(d['Kształt']);
  const format = cm(width) && cm(height) ? [width, height] : undefined;
  const named = [...name.matchAll(/(?:^|\s)(\d+(?:[,.]\d+)?)\s*[x×]\s*(\d+(?:[,.]\d+)?)(?=\s|cm|$)/gi)];
  const fromName =
    named.length === 1 && !/^\s*(mm|m\b)/i.test(name.slice(named[0].index + named[0][0].length))
      ? size(...named[0].slice(1).map(n))
      : undefined;
  const table = format ? size(...format) : undefined;
  const gap = table && fromName ? Math.max(...table.map((v, i) => Math.abs(v - fromName[i]))) : 0;
  let nominalFormatCm, titleFormatCm;
  const validCount = pieces == null || (Number.isInteger(pieces) && pieces > 0 && pieces <= 1000);
  const expected = (x, y) => (x * y * (pieces ?? Math.round((pack * 10000) / x / y))) / 10000;
  const tolerance = Math.min(0.01, 0.005 * pack) + 1e-10;
  const declaredOK = !!table && Math.abs(expected(...table) - pack) <= tolerance;
  if (gap > 0 && gap <= 0.500001 && area(pack) && table && fromName && rectangle) {
    const sameCount =
      Math.round((pack * 10000) / table[0] / table[1]) ===
      Math.round((pack * 10000) / fromName[0] / fromName[1]);
    if (
      !pieces &&
      !declaredOK &&
      sameCount &&
      Math.abs(expected(...fromName) - pack) <= Math.min(0.005, tolerance)
    ) {
      nominalFormatCm = table;
      [width, height] = fromName;
    } else if (pieces && declaredOK && Math.abs(expected(...table) - pack) <= 0.005) {
      titleFormatCm = fromName;
    }
  }
  const badRate =
    quoted &&
    boxed &&
    t.priceM != null &&
    area(pack) &&
    (!price(t.priceM) || Math.abs(pack * t.priceM - t.pricePack) > 0.020001);
  const badSize = !!(
    table &&
    rectangle &&
    (gap > 0.500001 || (/^Kwadratowy$/i.test(d['Kształt']) && Math.abs(width - height) > 0.500001))
  );
  const badCount =
    !piece &&
    pieces != null &&
    area(pack) &&
    format &&
    rectangle &&
    Math.abs(expected(width, height) - pack) > 0.010001;
  const ambiguousFormat = gap > 0 && rectangle && !nominalFormatCm && !titleFormatCm;
  const conflicting = !!(
    ambiguousFormat ||
    badRate ||
    countConflict ||
    areaConflict ||
    badCount ||
    badSize ||
    !validCount
  );
  if (
    !piece &&
    value &&
    format &&
    rectangle &&
    area(pack) &&
    !conflicting &&
    (declaredOK || nominalFormatCm) &&
    (!gap || nominalFormatCm || titleFormatCm) &&
    ['wall', 'floor', 'both'].includes(usage)
  ) {
    return {
      ready: true,
      row: {
        ...common,
        widthCm: width,
        lengthCm: height,
        nominalFormatCm,
        titleFormatCm,
        count: pieces ?? null,
        pack,
        use: usage,
        colour: d['Rodzina kolorów'],
        look: d['Typ efektu'],
        finish: d['Stopień połysku'] ?? d['Wykończenie produktu'],
        ...(!wet ? { dryOnly: true, wetUnknown: damp !== 'Nie' || undefined } : {}),
        priceM2: t.priceM ?? Number((value / pack).toFixed(6)),
      },
    };
  }
  if (!format && !value) return 'dimensions';
  return {
    ready: false,
    row: {
      ...common,
      usage,
      format,
      wet: wet || undefined,
      conflicting: conflicting || undefined,
      unit: piece ? 'szt.' : 'opak.',
      soldByPiece: piece || undefined,
      irregular: !rectangle || undefined,
      referenceOnly: !quoted || unpricedPack || undefined,
      pack: !piece && area(pack) && !conflicting ? pack : undefined,
      priceM2: value && price(t.priceM) && !badRate ? t.priceM : undefined,
    },
  };
}

function section(name, type, records) {
  return (
    'export const ' +
    name +
    ': readonly ' +
    type +
    '[] = [\n' +
    records.map((t) => '  // source: ' + t.sourceUrl + '\n  ' + JSON.stringify(t) + ',').join('\n') +
    '\n];\n'
  );
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const items = process.argv.slice(2).flatMap((p) => JSON.parse(readFileSync(p, 'utf8')));
  const ready = [],
    partial = [],
    seen = new Set(),
    skips = {};
  for (const t of items) {
    if (seen.has(t.sku)) throw Error('Duplicate ' + t.sku);
    seen.add(t.sku);
    const item = review(t);
    if (typeof item === 'string') {
      skips[item] = (skips[item] ?? 0) + 1;
      continue;
    }
    (item.ready ? ready : partial).push(item.row);
  }
  if (!ready.length || !partial.length) throw Error('Incomplete review');
  writeFileSync(
    new URL('../artifacts/mobile/data/designer-lm-reviewed.ts', import.meta.url),
    '// Public product cards checked by scripts/designer-lm-review.mjs.\n' +
      "import type { TileFact } from '@/features/room-designer/retail-tiles';\nimport type { Carton } from '@/features/room-designer/cartons';\n" +
      section('LM_REVIEWED', 'TileFact', ready) +
      section('LM_REVIEW_PARTIAL', 'Carton', partial)
  );
  console.log({
    ready: ready.length,
    manual: partial.length,
    withoutPrice: partial.filter((t) => !t.value).length,
    online: [...ready, ...partial].filter((t) => t.onlineSeller).length,
    skips,
  });
}
