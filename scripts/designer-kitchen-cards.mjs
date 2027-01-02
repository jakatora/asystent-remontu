// Append verified countertop mixers and prepare observations for designer-tap-offers.mjs.
// node scripts/designer-kitchen-cards.mjs snapshots photos.json castorama.json workdir
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readOffer } from './designer-tap-offers.mjs';
import { readTapOffer } from './designer-cast-tap-prices.mjs';

const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
const validLabel = (label) =>
  typeof label === 'string' && label.length > 0 && label.length <= 80 && !/[<>\n\r]/.test(label);
export function marketKitchenCard(snapshot, photo, prior) {
  const { sku, name, url, image, article, price, details, categories, tapOffer: row, observed } = snapshot;
  if (
    !/^\d+$/.test(sku) ||
    !/^\d{7}$/.test(article) ||
    !/^https:\/\/www\.merkurymarket\.pl\/produkt\/[a-z0-9-]+,\d+\.html$/.test(url) ||
    !url.endsWith(',' + sku + '.html') ||
    !image ||
    image !== photo ||
    !image.startsWith('https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/' + sku + '/') ||
    !row ||
    row.price !== price ||
    (row.cart && (!snapshot.cart || snapshot.disabled || row.total !== snapshot.currentTotal + ' ZŁ')) ||
    (!row.cart && (snapshot.cart || snapshot.currentTotal)) ||
    row.article !== 'Kod produktu: ' + article ||
    !Number.isFinite(Date.parse(observed)) ||
    new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Warsaw' }).format(new Date(observed)) !==
      row.fetchedAt ||
    !details ||
    !Array.isArray(categories) ||
    !/^Bateria (?:kuchenna|zlewozmywakowa) /i.test(name) ||
    !/^bateria (?:kuchenna|zlewozmywakowa)\b/i.test(details['Typ produktu']) ||
    /ścienn|umywalk|podgrze|[<>\n\r+]/i.test([name, details['Typ produktu']].join(' ')) ||
    categories.some((c) => /ścienn/i.test(c)) ||
    (categories.some((c) => /umywalk/i.test(c)) && !categories.includes('Baterie kuchenne stojące'))
  )
    return;
  const mount = details['System montażu'];
  if (mount && !/^(?:jednootworowy(?: stojący)?|stojący)$/.test(mount)) return;
  // A tap without unambiguous counter mounting may still be a known historical choice.
  if (
    !mount &&
    !prior &&
    !categories.includes('Baterie kuchenne stojące') &&
    !details['Typ produktu'].includes('stojąca')
  )
    return;
  if (
    prior &&
    (prior.sku !== sku ||
      prior.name !== name ||
      prior.sourceUrl !== url ||
      (prior.article && prior.article !== article))
  )
    return;
  const height = details['Wysokość (mm)'];
  const heightMm = /^\d{2,3}$/.test(height) && +height >= 75 && +height <= 740 ? +height : undefined;
  if (prior?.heightMm && heightMm && prior.heightMm !== heightMm) return;
  const colour = details.Kolor;
  const spout = details['Rodzaj wylewki'];
  const product = prior
    ? { ...prior, article }
    : {
        sku,
        name,
        article,
        store: 'merkurymarket',
        sourceUrl: url,
        image,
        currency: 'PLN',
        fetchedAt: row.fetchedAt,
        heightMm,
        colour: validLabel(colour) ? colour : undefined,
        spout: validLabel(spout) ? spout : undefined,
        singleHole: mount?.startsWith('jednootworowy') || undefined,
      };
  if (!readOffer(row, product)) return;
  return product;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [dir, photos, castorama, output] = process.argv.slice(2);
  const existing = readFileSync(new URL('../artifacts/mobile/data/designer-taps.ts', import.meta.url), 'utf8')
    .split(/\r?\n/)
    .filter((l) => /^  \{".*\},$/.test(l))
    .map((l) => JSON.parse(l.trim().slice(0, -1)));
  const byId = new Map(existing.map((p) => [p.store + ':' + p.sku, p]));
  const checked = read(photos),
    observations = [],
    excluded = [];
  for (const file of readdirSync(dir).filter((f) => /^\d+\.json$/.test(f))) {
    const snapshot = read(join(dir, file));
    if (snapshot.sku + '.json' !== file) throw Error('Wrong file ' + file);
    const key = 'merkurymarket:' + snapshot.sku;
    const product = marketKitchenCard(snapshot, checked[snapshot.sku], byId.get(key));
    if (!product) {
      excluded.push(snapshot.sku);
      continue;
    }
    byId.set(key, product);
    observations.push(snapshot.tapOffer);
  }
  for (const item of read(castorama)) {
    const key = 'castorama:' + item.sku;
    const original = byId.get(key);
    const row = original && readTapOffer(item, original);
    if (!row || row.state !== 'cart') throw Error('Check Castorama ' + key);
    byId.set(key, { ...original, value: row.value, fetchedAt: row.fetchedAt });
  }
  const cards = [...byId.values()];
  mkdirSync(output, { recursive: true });
  const save = (name, data) => writeFileSync(join(output, name + '.json'), JSON.stringify(data));
  save('kitchen', cards);
  save('images', Object.fromEntries(cards.map((c) => [c.sourceUrl, c.image])));
  save('observations', observations);
  save('excluded', excluded);
  console.log({ cards: cards.length, accepted: observations.length, excluded: excluded.length });
}
