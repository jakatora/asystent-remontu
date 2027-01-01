// Public, product-level observations. Store only facts required by the estimator.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';
const out = process.argv[2];
if (!out) throw Error('Specify a snapshot directory');
mkdirSync(out, { recursive: true });
const cards = JSON.parse(readFileSync(new URL('../artifacts/mobile/data/designer-tiles.json', import.meta.url)));
const targets = cards
  .filter(([shop, , name]) => shop === 'merkurymarket' && /^(gres|glazura|terakota|płytka|mozaika) /i.test(name))
  .sort((a, b) => Number(/black|czarn|nero/i.test(b[2])) - Number(/black|czarn|nero/i.test(a[2])));
const text = (s) =>
  s
    ?.replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const keys = new Set([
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
