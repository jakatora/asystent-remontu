// Public observations from the main product offer, checked against the catalogue.
// Never infer spout height from total height, dimensions of the box or exposure.
import { readFileSync, writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { pathToFileURL } from 'node:url';
import { productPaths } from '../artifacts/mobile/features/room-designer/product-link.ts';
const num = (s) =>
  typeof s === 'string' && /^\d+(?:[.,]\d+)?$/.test(s) ? Number(s.replace(',', '.')) : undefined;
const measured = (s, min = 25, max = 600) => {
  const match = s?.match(/^(\d+(?:[,.]\d+)?)\s*(mm|cm)$/);
  if (!match) return;
  const mm = Math.round(num(match[1]) * (match[2] === 'mm' ? 1 : 10));
  if (mm >= min && mm <= max) return mm;
};
const cm = (s) => (num(s) != null ? s + 'cm' : undefined);
const fresh = (date, day) =>
  typeof date === 'string' &&
  /^\d{4}-\d\d-\d\d$/.test(date) &&
  Number.isFinite(Date.parse(date)) &&
  new Date(date).toISOString().slice(0, 10) === date &&
  date <= day &&
  Date.parse(day) - Date.parse(date) <= 7 * 86400000;
function family(name) {
  if (/^bateria umywalkowa\b/i.test(name)) return 'washbasin';
  if (/^bateria wannowa\b/i.test(name)) return 'bathtub';
  if (/^bateria (natryskowa|prysznicowa)\b/i.test(name)) return 'shower';
}
const hosts = {
  merkurymarket: 'www.merkurymarket.pl',
  bricomarche: 'api.bricomarche.pl',
  castorama: 'media2.castorama.pl',
  leroymerlin: 'media.adeo.com',
};
export function readBathTap(t, row, photos, day) {
  const { store, sku, url, fields: d } = t;
  const name = t.name?.trim();
  const match = url?.match(productPaths[store]);
  if (
    !row ||
    row.url !== url ||
    row.store !== store ||
    row.sku !== sku ||
    (match?.[2] ?? match?.[1]) !== sku ||
    !d ||
    !name ||
    t.local ||
    t.withdrawn ||
    !fresh(day, day) ||
    /[<>\r\n]/.test(name)
  )
    return;
  const br = store === 'bricomarche',
    ca = store === 'castorama',
    mk = store === 'merkurymarket',
    lm = store === 'leroymerlin';
  if (
    (ca && d['Kod produktu'] !== sku) ||
    (br && !/^\d{13}$/.test(d.EAN)) ||
    (mk && !/^\d{5,10}$/.test(t.article)) ||
    (lm && t.article !== sku)
  )
    return;
  const target = family(name);
  const type = d['Typ produktu'];
  if (
    !target ||
    target !== family(row.name.trim()) ||
    (family(type) && family(type) !== target) ||
    /zlewozmywak|kuchenn|bidetow|podgrzewacz|zestaw mebli/i.test(name)
  )
    return;
  if (lm && t.seller !== 'LEROY MERLIN') return;
  const image =
    t.image &&
    (ca || br ? photos[sku] === t.image : row.image === t.image) &&
    t.image.startsWith('https://' + hosts[store] + '/') &&
    (!ca || t.image.includes('~' + sku + '_'))
      ? t.image
      : undefined;
  const line = t.priceLines?.length === 1 ? t.priceLines[0].replace(/[\u00a0\u202f ]/g, '') : '';
  const parsed = lm ? t.priceEach : num(line.match(/^(\d+(?:[.,]\d{1,2})?)zł\/szt\.?$/i)?.[1]);
  const value =
    fresh(t.date, day) &&
    (ca ? t.seller === 'Castorama Polska' : t.available) &&
    typeof parsed === 'number' &&
    parsed > 0 &&
    parsed < 100000 &&
    Number(parsed.toFixed(2)) === parsed
      ? parsed
      : undefined;
  const kind = [d['Typ montażu'], d['Sposób montażu'], d['System montażu'], name].filter(Boolean).join(' ');
  const wall = /podtynk|natynk|ścienn|do ściany/i.test(kind);
  const deck = /nawannow|nablatow|sztorcow|(?:^| )stojąc|montaż górny|jednootworowy stojący/i.test(kind);
  const free = target === 'bathtub' && /wolnostoj|podłog/i.test(kind);
  const mount = free ? 'floor' : wall && deck ? undefined : wall ? 'wall' : deck ? 'deck' : undefined;
  const heightMm = measured(
    d['Wysokość produktu'] ??
      d['Wysokość całkowita'] ??
      cm(d['Wysokość całkowita (w cm)'] ?? d['Wysokość całkowita (cm)'] ?? d['Wysokość baterii (cm)']),
    35,
    free ? 1500 : 700
  );
  const reachMm = measured(
    d['Zasięg wylewki'] ?? cm(d['Zasięg wylewki (cm)'] ?? d['Zasięg wylewki (w cm)']),
    40,
    500
  );
  const under = measured(d['Wysokość wylewki'] ?? cm(d['Wysokość pod wylewką (w cm)']), 20, 1300);
  const spoutMm = mount !== 'wall' && under && (!heightMm || under <= heightMm) ? under : undefined;
  const colour = d.Kolor ?? d['Rodzina kolorów'];
  const count =
    num(d['Liczba otworów na baterię']) ??
    (/jednootworow|z pojedynczym otworem/i.test(kind + ' ' + d['Typ otworu'])
      ? 1
      : /dwuotworow/i.test(kind)
        ? 2
        : undefined);
  return {
    store,
    sku,
    sourceUrl: url,
    name,
    image,
    currency: 'PLN',
    ean: br ? d.EAN : undefined,
    article: mk ? t.article : undefined,
    fetchedAt: value != null ? t.date : day,
    value,
    target,
    mount,
    concealed: /podtynk/i.test(kind) || undefined,
    heightMm,
    reachMm,
    spoutMm,
    colour: colour && colour.length < 65 && !/[<>\r\n|]/.test(colour) ? colour : undefined,
    holes: Number.isInteger(count) && count > 0 && count <= 5 ? count : undefined,
    thermostat:
      /termostat/i.test([name, d['Typ mieszacza'], d['Typ głowicy'], d['Rodzaj głowicy']].join(' ')) ||
      undefined,
  };
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [dbFile, photosFile, day, ...files] = process.argv.slice(2);
  const db = new DatabaseSync(dbFile, { readOnly: true });
  const source = db.prepare('select store,sku,url,image,name from products where store=? and sku=?');
  const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
  const photos = read(photosFile),
    accepted = new Map(),
    ignored = [];
  for (const file of files)
    for (const t of read(file)) {
      const row = source.get(t.store, t.sku);
      const p = readBathTap(t, row, photos, day);
      if (!p) {
        ignored.push([t.sku, t.name]);
        continue;
      }
      if (accepted.has(t.url)) throw Error('Duplicate ' + t.url);
      accepted.set(t.url, p);
    }
  db.close();
  if (!accepted.size) throw Error('Empty batch');
  const list = [...accepted.values()].sort((a, b) => a.sourceUrl.localeCompare(b.sourceUrl, 'en'));
  for (const store of Object.keys(hosts)) {
    const a = list.filter((t) => t.store === store);
    console.log(
      store,
      a.length,
      'price',
      a.filter((t) => t.value).length,
      'image',
      a.filter((t) => t.image).length,
      'dimensions',
      a.filter((t) => t.heightMm).length,
      'mount',
      a.filter((t) => t.mount).length
    );
  }
  console.log('rejected', ignored.length);
  writeFileSync(photosFile + '.excluded.json', JSON.stringify(ignored));
  const output = [
    '// Generated by scripts/designer-bath-taps.mjs. Dimensions in millimetres.',
    "import type { BathTap } from '@/features/room-designer/bath-tap-products';",
  ];
  // Prevent a union of thousands of inferred object shapes in TypeScript.
  const chunks = [];
  for (let i = 0; i < list.length; i += 320) {
    const tag = 'batch' + chunks.length;
    chunks.push('...' + tag);
    output.push('const ' + tag + ': readonly BathTap[] = [');
    for (const t of list.slice(i, i + 320))
      output.push('  // source: ' + t.sourceUrl, '  ' + JSON.stringify(t) + ',');
    output.push('];');
  }
  output.push('export const BATH_TAPS: readonly BathTap[] = [' + chunks.join(', ') + '];', '');
  writeFileSync(
    new URL('../artifacts/mobile/data/designer-bath-taps.ts', import.meta.url),
    output.join('\n')
  );
}
