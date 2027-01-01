// Read only the offer and the technical table of the same article. Never use parcel dimensions.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { transport } from './designer-bedroom.mjs';

const num = (v) => (/^\d+(?:[.,]\d+)?$/.test(v) ? Number(String(v).replace(',', '.')) : undefined);
const length = (v) => {
  const m = v?.match(/^(\d+(?:[.,]\d+)?)\s*(mm|cm)$/);
  return m && num(m[1]) / (m[2] === 'mm' ? 10 : 1);
};
const power = (v) => {
  const m = v?.match(/^([\d.,]+)\s*(k?W)$/);
  return m ? Math.round(num(m[1]) * (m[2] === 'kW' ? 1000 : 1)) || undefined : undefined;
};
const small = (v) => (v && v.length < 72 && !/[<>【】]/.test(v) ? v : undefined);
const clean = (s) => s?.toLowerCase().replace(/[\s,.!+/-]/g, '');
function offer(t, p, day) {
  const { lines: l, store, sku } = t;
  const name = l.find((x) => /^(?:\* )?# Grzejnik/i.test(x))?.replace(/^(?:\* )?# /, '');
  if (
    !name ||
    name.length > 190 ||
    /przenoś|stojąc|olejow|gazow|konwektor|nagrzewnica|na kółkach|tarasow/i.test(name)
  )
    return;
  const get = (k) => l.find((x) => x.startsWith(k + ' | '))?.slice(k.length + 3);
  const after = (k) =>
    l[l.indexOf('* ' + k) + 1] && l.includes('* ' + k) ? l[l.indexOf('* ' + k) + 1] : undefined;
  const price = l
    .map((x) => x.match(/^([\d .,]+) zł(?: \/ szt\.?)?(?: Sprzedany ([\d .,]+) zł(?: za szt\.?)?)?$/))
    .find(Boolean);
  const money = (x) => num(x?.replaceAll(' ', ''));
  const value = money(price?.[1]);
  if (!value || (price[2] && money(price[2]) !== value)) return;
  const attrs = { name, value, colour: small(get('Kolor') || get('Rodzina kolorów')) };
  if (store === 'bricomarche') {
    if (
      !l.includes('Dostępny') ||
      !l.includes('Kup teraz') ||
      !/^\d{13}$/.test(after('EAN')) ||
      clean(p.name) !== clean(name)
    )
      return;
    return {
      ...attrs,
      article: after('EAN'),
      colour: small(after('Kolor')),
      widthCm: length(after('Szerokość')),
      depthCm: length(after('Głębokość')),
      heightCm: length(after('Wysokość')),
      heat: {
        brand: small(after('Marka')),
        watts: power(after('Moc grzewcza')),
        connection: small(after('Rodzaj podłączenia')),
        pitchMm: num(after('Rozstaw przyłączy')?.match(/^([\d.,]+) mm$/)?.[1]),
      },
    };
  }
  if (store === 'leroymerlin') {
    if (
      !l.some((s) => s.split(' ').slice(0, 3).join(' ') === 'Numer artykułu: ' + sku) ||
      !l.includes('Dodaj do koszyka') ||
      l.filter((x) => x.includes('zł Sprzedany') || x.includes('szt. Sprzedany')).length !== 1 ||
      !price[2]
    )
      return;
    const by = l
      .find((x) => x.includes('Sprzedawane i wysyłane przez '))
      ?.split('przez ')
      .at(-1);
    const seller = small(by?.match(/^【\d+†([^】]+)】$/)?.[1]);
    if (!seller && by !== 'LEROY MERLIN') return;
    const t50W = num(get('Moc Delta T50 (w W) (75/65/20)'));
    return {
      ...attrs,
      seller,
      widthCm: num(get('Szerokość (w cm)')),
      depthCm: num(get('Głębokość (w cm)')),
      heightCm: num(get('Wysokość (w cm)')),
      heat: {
        brand: small(get('Marka produktu')),
        watts: t50W ? undefined : num(get('Moc (w W)')),
        t50W,
        pitchMm: num(get('Rozstaw (w mm)')),
        connection: small(get('Typ podłączenia')),
        electric: /elektrycz/i.test(get('Typ produktu') || name) || undefined,
      },
    };
  }
  if (store === 'castorama') {
    if (
      get('Kod produktu') !== sku ||
      !l.includes('Sprzedaje i wysyła przedsiębiorca: Castorama Polska') ||
      !t.image?.includes('~' + sku + '_') ||
      (get('Typ montażu') && !/ścien/i.test(get('Typ montażu')))
    )
      return;
    const t50W = power(get('Moc grzewcza przy Delta T50'));
    return {
      ...attrs,
      widthCm: length(get('Szerokość produktu')),
      depthCm: length(get('Głębokość produktu')),
      heightCm: length(get('Wysokość produktu')),
      heat: {
        brand: small(get('Marka')),
        watts: t50W ? undefined : power(get('Moc cieplna')),
        t50W,
        connection: small(get('Położenie wylotu')),
      },
    };
  }
}
function market(t, p, day) {
  if (
    !t.observed?.startsWith(day + 'T') ||
    t.disabled ||
    !t.cart ||
    t.offers?.[0]?.[0] !== '1' ||
    !/^(?:1 op\. = )?1 szt\.?$/i.test(t.offers[0][1]) ||
    !t.article ||
    clean(p.name) !== clean(t.name) ||
    !/^Grzejnik (?:stalowy|łazienkowy|dekoracyjny|pokojowy|aluminiowy)/i.test(t.name)
  )
    return;
  const value = num(t.price?.match(/^(\d+(?:[.,]\d\d?)?) zł \/ szt\.?$/i)?.[1]);
  if (!value || num(t.currentTotal) !== value) return;
  const d = t.details;
  // For steel panels, the width along the wall is labelled Długość. Verify both axes in the title.
  const panel = /^Grzejnik stalowy/i.test(t.name);
  const w = num(d[panel ? 'Długość (mm)' : 'Szerokość (mm)']);
  const h = num(d['Wysokość (mm)']);
  if (panel && !new RegExp('\\b' + h + '\\s*[xX×]\\s*' + w + '\\b').test(t.name)) return;
  const pitch = num(d['Rozstaw przyłączy (mm)']) || num(d['Rozstaw przyłączy (cm)']) * 10 || undefined;
  return {
    name: t.name,
    value,
    article: t.article,
    widthCm: w / 10,
    heightCm: h / 10,
    depthCm: panel ? num(d['Szerokość (mm)']) / 10 : null,
    colour: small(d.Kolor),
    heat: {
      brand: small(d.Marka),
      pitchMm: pitch,
      watts: num(d['Moc cieplna (W)']),
      connection: small(d['Podłączenie']),
    },
  };
}
export function readRadiator(t, p, day) {
  if (
    !p ||
    p.sku !== t.sku ||
    p.url !== t.url ||
    (t.store ?? 'merkurymarket') !== p.store ||
    !/^\d{4}-\d\d-\d\d$/.test(day)
  )
    return;
  const image = p.image || t.image;
  const { sku, store, url: sourceUrl } = p;
  const hosts = {
    merkurymarket: 'www.merkurymarket.pl',
    bricomarche: 'api.bricomarche.pl',
    leroymerlin: 'media.adeo.com',
    castorama: 'media2.castorama.pl',
  };
  if (
    !image?.startsWith('https://' + hosts[store] + '/') ||
    !sourceUrl.startsWith('https://www.' + store + '.pl/')
  )
    return;
  const c = store === 'merkurymarket' ? market(t, p, day) : offer(t, p, day);
  if (
    !c ||
    !(
      c.value > 0 &&
      c.value <= 50000 &&
      c.widthCm >= 10 &&
      c.widthCm <= 400 &&
      c.heightCm >= 10 &&
      c.heightCm <= 300
    )
  )
    return;
  // Rounded names are common (e.g. 36 cm vs 368 mm). Don't resolve contradictory sizes by guessing.
  const pair = c.name.match(/(\d+(?:[.,]\d+)?)\s*[x×]\s*(\d+(?:[.,]\d+)?)\s*(mm|cm)?/i);
  if (pair) {
    const [, a, b, unit] = pair;
    const scales = unit ? [unit.toLowerCase() === 'cm' ? 1 : 10] : [1, 10];
    if (
      !scales.some((s) =>
        [
          [a, b],
          [b, a],
        ].some(([x, y]) => Math.abs(num(x) / s - c.widthCm) <= 1 && Math.abs(num(y) / s - c.heightCm) <= 1)
      )
    )
      return;
  }
  if (!(c.depthCm >= 1 && c.depthCm <= 40)) c.depthCm = null;
  const ladder = /łazienk|drabink/i.test(c.name);
  const panel = /stalowy|płytowy|panelowy/i.test(c.name);
  c.heat.profile = ladder
    ? 'ladder'
    : panel
      ? 'panel'
      : c.heightCm > c.widthCm * 1.35
        ? 'vertical'
        : 'column';
  if (/elektrycz/i.test(c.name)) c.heat.electric = true;
  for (const key of ['pitchMm', 'watts', 't50W'])
    if (!(c.heat[key] > 0 && c.heat[key] <= (key === 'pitchMm' ? 4000 : 20000))) delete c.heat[key];
  const card = {
    store,
    sku,
    sourceUrl,
    image,
    kind: ladder ? 'towel-radiator' : 'wall-radiator',
    ...c,
    currency: 'PLN',
    fetchedAt: day,
  };
  return { ...card, ...transport(t, card) };
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [dbPath, dir, day, target, ...inputs] = process.argv.slice(2);
  const db = new DatabaseSync(dbPath, { readOnly: true });
  const get = db.prepare('select store,sku,url,image,name from products where store=? and sku=?');
  const read = (f) => JSON.parse(readFileSync(f, 'utf8'));
  const records = [
    ...inputs.flatMap(read),
    ...readdirSync(dir)
      .filter((f) => /^\d+\.json$/.test(f))
      .map((f) => read(join(dir, f))),
  ];
  const cards = new Map();
  for (const t of records) {
    const p = readRadiator(t, get.get(t.store ?? 'merkurymarket', t.sku), day);
    if (!p) continue;
    const prev = cards.get(p.sourceUrl);
    if (prev && JSON.stringify(prev) !== JSON.stringify(p)) throw Error('Two offers ' + p.sku);
    cards.set(p.sourceUrl, p);
  }
  db.close();
  const values = [...cards.values()].sort(
    (a, b) => a.value - b.value || a.sourceUrl.localeCompare(b.sourceUrl, 'pl')
  );
  if (!values.length) throw Error('No matching cards');
  writeFileSync(
    target,
    "// Generated with scripts/designer-radiators.mjs. Dimensions in cm, connection pitch in mm.\nimport type {RadiatorCard} from '@/features/room-designer/radiators';\nexport const HEAT_CARDS:readonly RadiatorCard[]=[\n" +
      values.map((p) => '  // source: ' + p.sourceUrl + '\n  ' + JSON.stringify(p) + ',\n').join('') +
      '];\n'
  );
  console.log(
    Object.entries(Object.groupBy(values, (t) => t.store)).map(([k, a]) => [
      k,
      a.length,
      a.filter((p) => p.depthCm).length,
      a.filter((p) => p.regional).length,
    ])
  );
}
