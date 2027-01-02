// Primary retail offers, never a variant, price per metre or recommendation.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { collectStoreHandles } from './designer-handle-stores.mjs';
import { hasLocalTransport } from './designer-sink-offers.mjs';
const read = (file) => JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
const money = (s) => {
  const clean = s.replaceAll(' ', '');
  assert(/^\d+(?:[.,]\d{2})?$/.test(clean));
  return Number(clean.replace(',', '.'));
};
export function handleObservation(c, r, day) {
  const { store, sku, name, sourceUrl, image } = c;
  assert(/^\d+$/.test(sku) && /^(Uchwyt meblowy |Gałka meblowa )/i.test(name));
  assert(/^\d{4}-\d\d-\d\d$/.test(day) && new Date(day).toISOString().slice(0, 10) === day);
  assert(!/[\s?#]/.test(sourceUrl) && (!c.fetchedAt || c.fetchedAt === day));
  const base = { store, sku, name, sourceUrl, image, currency: 'PLN', fetchedAt: day };
  const knob = /^Gałka /i.test(name);
  if (store === 'merkurymarket') {
    assert(
      sourceUrl === 'https://www.merkurymarket.pl/produkt/' + sourceUrl.split('/').at(-1) &&
        sourceUrl.endsWith(',' + sku + '.html')
    );
    assert(
      image === r.image &&
        /^https:\/\/www\.merkurymarket\.pl\/gfx\//.test(image) &&
        image.includes('/' + sku + '/')
    );
    assert(r.url === sourceUrl && r.name === name && r.sku === sku && r.cart && !r.disabled);
    const x = r.handleOffer;
    assert(
      x?.sourceUrl === sourceUrl && x.title === '# ' + name && x.sku === sku && x.fetchedAt === day,
      'Brak zweryfikowanej oferty'
    );
    assert.equal(
      new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Warsaw' }).format(new Date(r.observed)),
      day
    );
    assert(/^\d+$/.test(r.article) && x.article === 'Kod produktu: ' + r.article);
    assert.equal(x.cart, '[Button: do koszyka]');
    assert.match(x.status, /^Dostępność: Produkt (?:dostępny|na zamówienie)$/);
    assert(
      r.offers[0][0] === '1' && ['1 szt', '1 op. = 1 szt'].includes(r.offers[0][1]),
      'Sprawdź przelicznik opakowania'
    );
    assert(
      !/\d+ szt/i.test(name) &&
        (!r.details['Ilość sztuk w opakowaniu'] || r.details['Ilość sztuk w opakowaniu'] === '1')
    );
    const price = r.price.match(/^(\d+,\d\d) ZŁ \/ szt$/)?.[1];
    assert(
      price &&
        x.price === r.price &&
        price === r.currentTotal &&
        x.total === price + ' ZŁ' &&
        money(price) > 0
    );
    const raw = r.details['Rozstaw otworów montażowych (mm)'];
    const spacing =
      !knob && /^[1-9]\d{0,2}(?:\/[1-9]\d{0,2})?$/.test(raw) ? raw.split('/').map(Number) : undefined;
    const rate = x.shipping?.match(
      /^\* Transport kurierem \(dostawa na terenie Polski\) - (\d+(?:[.,]\d\d)?) zł$/
    )?.[1];
    assert(rate && money(rate) > 0 && r.delivery.includes(x.shipping.slice(2)));
    return {
      ...base,
      value: money(price),
      unit: 'szt.',
      pieces: 1,
      article: r.article,
      spacing,
      singlePLN: money(rate) === 14.99 ? money(rate) : undefined,
      regional: hasLocalTransport(r.delivery),
    };
  }
  assert(
    store === 'leroymerlin' &&
      (c.canonical === true || c.canonical === sourceUrl) &&
      sourceUrl.startsWith('https://www.leroymerlin.pl/produkty/') &&
      sourceUrl.endsWith('-' + sku + '.html')
  );
  assert(/^https:\/\/media\.adeo\.com\/media\/\d+\/media\.(?:jpg|png)$/.test(image));
  assert.equal(c.article, 'Numer artykułu: ' + sku + ' ' + sku);
  assert.equal(c.title, '# ' + name);
  assert.equal(c.price[2], 'Dodaj do koszyka');
  assert.equal(c.price[3], 'Sprzedawane i wysyłane przez LEROY MERLIN');
  const raw = c.price[0].match(/^## ([\d ,]+) PLN$/)?.[1];
  const sale = c.price[1].match(/^([\d ,]+) zł \/ (szt\.|opak\.) Sprzedany ([\d ,]+) zł za (szt\.|opak\.)$/);
  assert(
    raw &&
      sale &&
      money(raw) > 0 &&
      money(raw) === money(sale[1]) &&
      money(raw) === money(sale[3]) &&
      sale[2] === sale[4],
    'Brak zgodnych kwot'
  );
  const unit = sale[2];
  const count = Number(name.match(/ (\d+) szt(?:uki|\.)/i)?.[1]);
  const pieces = unit === 'szt.' ? 1 : count;
  assert(
    pieces > 0 && pieces <= 50 && (unit !== 'szt.' || !count || count === 1),
    'Niepotwierdzona liczba sztuk'
  );
  for (const key of ['Ilość sztuk w opakowaniu | ', 'Rozstaw (w mm) | '])
    assert(c.spec.filter((line) => line.startsWith(key)).length <= 1, 'Powtórzony parametr');
  const pack = c.spec.find((x) => x.startsWith('Ilość sztuk w opakowaniu | '));
  if (pack) assert.equal(pack, 'Ilość sztuk w opakowaniu | ' + pieces, 'Niezgodne opakowanie');
  const width = Number(c.spec.find((l) => l.startsWith('Rozstaw (w mm) | '))?.split(' | ')[1]);
  if (!knob && width > 0 && /\d+ mm/i.test(name))
    assert(name.includes(' ' + width + ' mm'), 'Niezgodny rozstaw');
  return { ...base, value: money(raw), unit, pieces, spacing: !knob && width > 0 ? [width] : undefined };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [mm, dir, lm, day, cast, images, brico] = process.argv.slice(2);
  const models = [...read(mm), ...read(lm)];
  const rows = [];
  for (const c of models) {
    assert(/^\d+$/.test(c.sku));
    const r = c.store === 'merkurymarket' ? read(join(dir, c.sku + '.json')) : undefined;
    try {
      rows.push(handleObservation(c, r, day));
    } catch (e) {
      console.log(c.sku, e.message.slice(0, 95));
    }
  }
  if (cast || images || brico) rows.push(...collectStoreHandles(cast, images, brico, day));
  assert(rows.length && new Set(rows.map((c) => c.store + ':' + c.sku)).size === rows.length);
  const target = new URL('../artifacts/mobile/data/designer-handles.ts', import.meta.url);
  if (existsSync(target)) {
    const next = new Map(rows.map((c) => [c.sourceUrl, c]));
    for (const line of readFileSync(target, 'utf8')
      .split(/\r?\n/)
      .filter((s) => /^  \{".*\},$/.test(s))) {
      const prior = JSON.parse(line.trim().slice(0, -1));
      const current = next.get(prior.sourceUrl);
      assert(
        current &&
          current.fetchedAt >= prior.fetchedAt &&
          current.unit === prior.unit &&
          current.pieces === prior.pieces,
        'Sprawdź brak, datę lub zmianę opakowania dla ' + prior.sku
      );
    }
  }
  const file = [
    '// Generated from public card observations by scripts/designer-handles.mjs.',
    "import type { HandleCard } from '@/features/room-designer/handle-index';",
    'export const HANDLES: readonly HandleCard[] = [',
    ...rows.flatMap((c) => ['  // source: ' + c.sourceUrl, '  ' + JSON.stringify(c) + ',']),
    '];',
    '',
  ];
  writeFileSync(target, file.join('\n'));
  console.log({
    total: rows.length,
    mm: rows.filter((c) => c.store === 'merkurymarket').length,
    castorama: rows.filter((c) => c.store === 'castorama').length,
    brico: rows.filter((c) => c.store === 'bricomarche').length,
    packages: rows.filter((c) => c.pieces > 1).length,
    spacing: rows.filter((c) => c.spacing).length,
  });
}
