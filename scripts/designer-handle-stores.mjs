// Primary retail offers for packs and single pieces. Do not treat an online
// pickup promotion as evidence for delivery to the user's home.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export function barcode(value) {
  assert.match(value, /^\d{13}$/);
  assert.equal([...value].reduce((sum, d, i) => sum + Number(d) * (i % 2 ? 3 : 1), 0) % 10, 0);
  return value;
}
const pln = (t) => Number(t.replaceAll(' ', '').replace(',', '.'));
function details(c) {
  const result = Object.fromEntries(c.spec);
  assert.equal(c.spec.length, Object.keys(result).length);
  return result;
}
function mm(field) {
  if (!field || field === '0mm') return;
  const size = field.match(/^([1-9]\d{0,3})mm$/)?.[1];
  return size ? Number(size) : undefined;
}
export function castRetail(c, day, images, titleRule) {
  const { store, sku, sourceUrl, product, spec, title: name } = c;
  assert(
    store === 'castorama' &&
      c.fetchedAt === day &&
      /^\d{4}-\d\d-\d\d$/.test(day) &&
      new Date(day).toISOString().slice(0, 10) === day
  );
  assert(
    /^https:\/\/www\.castorama\.pl\/(?:departments\/)?[a-z0-9-]+\/\d{13}_CAPL\.prd$/.test(sourceUrl) &&
      sourceUrl.endsWith('/' + barcode(sku) + '_CAPL.prd')
  );
  assert(
    /^https:\/\/www\.castorama\.pl\/(?:departments\/)?[a-z0-9-]+\/\d{13}_CAPL\.prd$/.test(product.url) &&
      product.url.endsWith('/' + sku + '_CAPL.prd')
  );
  assert(product.gtin13 === sku && product.name === name && titleRule.test(name));
  assert.equal(c.seller, 'Sprzedaje i wysyła przedsiębiorca: Castorama Polska');
  assert.equal(c.cta, 'Dodaj do koszyka', 'Brak przycisku zakupu');
  const fields = details({ spec });
  assert.equal(fields['Kod produktu'], sku);
  const sale = c.price.match(/^(\d+(?: *, *\d{2})?) zł \/ (opak\.|szt\.)$/);
  assert(sale && pln(sale[1]) > 0, 'Niejasna cena');
  const value = pln(sale[1]),
    unit = sale[2];
  assert(
    product.offers.length &&
      product.offers.every(
        (o) =>
          o.url === product.url &&
          o.priceCurrency === 'PLN' &&
          /^\d+(?:\.\d{1,2})?$/.test(o.price) &&
          Number(o.price) === value
      )
  );
  assert(
    product.offers.some(
      (o) => o.description === 'Home Delivery' && o.availability === 'https://schema.org/InStock'
    ),
    'Brak potwierdzenia oferty wysyłkowej'
  );
  const count = fields['Liczba sztuk w opakowaniu'];
  const pieces = Number(count ?? '1');
  const mentioned = name.match(/ (\d+) szt\./)?.[1];
  assert(/^[1-9]\d?$/.test(count ?? '1') && (mentioned == null || Number(mentioned) === pieces));
  if (unit === 'opak.')
    assert(pieces > 1 && fields['Rodzaj opakowania'] === 'Opakowanie', 'Sprawdź wielopak');
  else
    assert(
      pieces === 1 && (count === '1' || fields['Rodzaj opakowania'] !== 'Opakowanie'),
      'Cena za sztukę i wielopak'
    );
  const imagePath = c.image.split('?')[0];
  assert(
    /^https:\/\/media2\.castorama\.pl\/is\/image\/CastoramaPL\/[a-z0-9-]+~\d{13}_\d[1-9]c[a-z0-9_]*$/i.test(
      imagePath
    )
  );
  assert(imagePath.includes('~' + sku + '_') && product.image[0].split('?')[0] === imagePath);
  const image = imagePath + '?%24MOB_PREV%24=&%24height=600&%24width=600';
  assert(images[image] === true, 'Zdjęcie do sprawdzenia');
  return { fields, store, sku, name, sourceUrl, image, value, unit, pieces };
}
export function castHandle(c, day, images) {
  const { fields, store, sku, name, sourceUrl, image, value, unit, pieces } = castRetail(
    c,
    day,
    images,
    /^(Uchwyt meblowy|Uchwyt do mebli|Gałka meblowa) /i
  );
  const pitch = mm(fields['Odległość między punktami montażowymi']);
  const min = mm(fields['Minimalna grubość drzwi']),
    max = mm(fields['Maksymalna grubość drzwi']);
  const frontMm = min && max && min <= max ? [min, max] : undefined;
  const spacing = pitch && pitch <= 999 ? [pitch] : undefined;
  return {
    store,
    sku,
    name,
    sourceUrl,
    image,
    fetchedAt: day,
    currency: 'PLN',
    value,
    unit,
    pieces,
    spacing,
    frontMm,
  };
}

export function bricoHandle(c, day) {
  const { store, sku, sourceUrl, image, name, fields } = c;
  assert(
    store === 'bricomarche' &&
      c.fetchedAt === day &&
      c.seen === 'today' &&
      /^\d{4}-\d\d-\d\d$/.test(day) &&
      new Date(day).toISOString().slice(0, 10) === day
  );
  assert(/^(?:uchwyt|galka)-[a-z0-9-]+$/.test(sku) && sourceUrl === 'https://www.bricomarche.pl/' + sku);
  assert(
    /^https:\/\/api\.bricomarche\.pl\/api\/images\/gallery_545_400\/thumbnails\/images\/\d+\/\d+\/[a-z0-9-]+-\d+\.jpg$/.test(
      image
    )
  );
  assert(
    image
      .split('/')
      .pop()
      .replace(/-\d+\.jpg$/, '') === sku
  );
  assert.equal(fields[0], '# ' + name);
  assert(/^(?:Uchwyt meblowy|Gałka )/i.test(name) && !/\d+ szt/i.test(name));
  assert.deepEqual(fields.slice(2), [
    'Kup teraz',
    'Zamówienie online',
    'Dostępny',
    'W sklepie',
    'Odbiór w sklepie lub Bricomacie za 0 zł',
  ]);
  const price = fields[1].match(/^(\d+ *[.,]\d\d) zł \/ szt\.$/);
  assert(price && pln(price[1]) > 0 && c.price.length && c.price.every((line) => line === fields[1]));
  const spec = details(c);
  assert(['uchwyt meblowy', 'gałka meblowa', 'gałka'].includes(spec.Typ));
  assert(!Object.keys(spec).some((k) => /opakowan|sztuk/i.test(k)));
  // A suffix such as 128 or 096 in a model name is not a verified pitch.
  return {
    store,
    sku,
    name,
    sourceUrl,
    image,
    fetchedAt: day,
    currency: 'PLN',
    value: pln(price[1]),
    unit: 'szt.',
    pieces: 1,
    article: barcode(spec.EAN),
  };
}

const read = (file) => JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
export function collectStoreHandles(dir, checked, brico, day) {
  const images = read(checked),
    data = [];
  for (const file of readdirSync(dir)
    .filter((name) => /^\d{13}\.json$/.test(name))
    .sort()) {
    const c = read(join(dir, file));
    assert.equal(file, c.sku + '.json');
    try {
      data.push(castHandle(c, day, images));
    } catch (e) {
      console.log(c.sku, e.message.split('\n')[0].slice(0, 105));
    }
  }
  for (const c of read(brico)) {
    try {
      assert(images[c.image] === true, 'Zdjęcie do sprawdzenia');
      data.push(bricoHandle(c, day));
    } catch (e) {
      console.log(c.sku, e.message.split('\n')[0].slice(0, 105));
    }
  }
  assert(data.some((c) => c.store === 'castorama') && data.some((c) => c.store === 'bricomarche'));
  return data;
}
