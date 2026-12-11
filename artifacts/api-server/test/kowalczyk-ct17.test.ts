import assert from 'node:assert/strict';
import { test } from 'node:test';
import express from 'express';
import fixture from './fixtures/kowalczyk-ct17-20261211.json' with { type: 'json' };
import { KOWALCZYK_PRIMER_SOURCES } from '../src/lib/ceresit-primers';
import { KOWALCZYK_PLASTER_SOURCES } from '../src/lib/kowalczyk-plasters';
import { RETAIL_SOURCES } from '../src/lib/retail-catalog';
import { inspectKowalczykCard, quoteKowalczyk } from '../src/lib/kowalczyk-magento';
import { readRetailSource } from '../src/lib/retail-pages';
import { createRemontService } from '../src/shared-backend';
import type { DeliveredStoreBasket } from '../../../lib/pricing-service/src/delivery';

const sources = [KOWALCZYK_PRIMER_SOURCES[0], KOWALCZYK_PLASTER_SOURCES[1]];
type RecordRow = (typeof fixture.records)[number];
function replay(context: string, mutate?: (value: any, record: RecordRow) => any) {
  const records = fixture.records.filter(r => r.context === context);
  assert.ok(records.length);
  let cursor = 0;
  const fetcher: typeof fetch = async (input, init) => {
    const url = new URL(String(input)), record = records[cursor++];
    assert.ok(record, 'Unexpected merchant request');
    assert.equal(url.origin, record.origin);
    assert.equal(url.pathname + url.search, record.path);
    assert.equal(init?.method ?? 'GET', record.method);
    assert.deepEqual(init?.body ? JSON.parse(String(init.body)) : null, record.body);
    assert.equal(new Headers(init?.headers).has('authorization'), false);
    assert.ok(!new Headers(init?.headers).get('cookie'));
    const original = structuredClone(record.response), value = mutate ? mutate(original, record) : original;
    return record.path.startsWith('/rest/') ? Response.json(value, { status: record.status })
      : new Response(String(value), { status: record.status });
  };
  return { fetcher, complete: () => assert.equal(cursor, records.length) };
}
function basket(counts = [2, 1]): DeliveredStoreBasket {
  return {
    store: 'E-Kowalczyk', materialsGrosze: counts.reduce((sum, n, i) => sum + n * fixture.pricesGrosze[i], 0),
    deliveryGrosze: null, deliveryMinimumGrosze: 0, totalGrosze: null, source: 'unknown',
    lines: sources.flatMap((s, i) => counts[i] ? [{
      product: { id: 'remont-' + s.ean, name: s.name, imageUrl: s.imageUrl }, unit: s.unit,
      packages: [{ offerId: s.id, store: s.store, url: s.url, packageSize: s.packageSize,
        count: counts[i], unitPriceGrosze: fixture.pricesGrosze[i], lineCostGrosze: counts[i] * fixture.pricesGrosze[i] }],
    }] : []),
  };
}

test('CT17 five-litre can uses exact manufacturer GTIN and an available native cart price with a photo', async () => {
  const source = sources[0];
  assert.deepEqual([source.ean, source.packageSize, source.unit, source.productId], ['5900089617050', 5, 'l', 35872]);
  assert.deepEqual(RETAIL_SOURCES.find(s => s.id === source.id), source);
  const merchant = replay('read:' + source.id), observation = await readRetailSource(source, merchant.fetcher);
  merchant.complete();
  assert.equal(observation.priceGrosze, 6688);
  assert.equal(observation.availability, 'in_stock');
  assert.equal(observation.imageUrl, source.imageUrl);
  assert.equal(observation.ean, source.ean);
  assert.equal(observation.currency, 'PLN');
});

test('one can, two cans and a mixed primer/plaster basket receive one actual postcode-specific delivery', async () => {
  for (const [name, counts, postcode, total] of [
    ['single', [1, 0], '30-001', 8387], ['two', [2, 0], '00-001', 15075], ['mixed', [2, 1], '30-001', 17230],
  ] as const) {
    const merchant = replay('quote:' + name), order = basket([...counts]);
    const result = await quoteKowalczyk(order, postcode, merchant.fetcher); merchant.complete();
    assert.ok('quote' in result);
    assert.equal(result.quote.costGrosze, 1699);
    assert.equal(order.materialsGrosze + result.quote.costGrosze, total);
    assert.equal(result.quote.postalCode, postcode);
    assert.equal(result.quote.destinationScope, 'postal_code');
    assert.equal(result.quote.basis, 'retailer_basket_postcode');
    assert.equal(Date.parse(result.quote.expiresAt) - Date.parse(result.quote.checkedAt), 600000);
  }
});

test('a heavy seven-can basket requiring transport valuation never becomes free confirmed shipping', async () => {
  const merchant = replay('quote:heavy');
  await assert.rejects(quoteKowalczyk(basket([7, 0]), '30-001', merchant.fetcher), /no_home_delivery/);
  merchant.complete();
  const rates: any = fixture.records.find(r => r.context === 'quote:heavy' && r.path.endsWith('/estimate-shipping-methods'))!.response;
  assert.ok(rates.some((r: any) => r.carrier_code === 'kurier' && r.price_incl_tax === 0));
});

test('CT17 rejects transparent or ten-litre substitution, mismatched native identity and missing photograph', () => {
  const source = sources[0], html = fixture.records.find(r => r.context === 'read:' + source.id && !r.path.startsWith('/rest/'))!.response as string;
  for (const patch of [{ ean: '5900089218653' }, { packageSize: 10 }, { unit: 'kg' },
    { retailerSku: '5900089617081' }, { productId: 35873 }, { name: source.name + ' TRANSPARENT' }]) {
    assert.throws(() => inspectKowalczykCard(html, { ...source, ...patch }));
  }
  assert.throws(() => inspectKowalczykCard(html.replaceAll(source.ean!, '5900089218653'), source));
  assert.throws(() => inspectKowalczykCard(html.replaceAll('catalog', 'other'), source), /product_image_not_confirmed/);
});

test('changed price, reduced quantities, unexpected fees or delivery changes invalidate the whole mixed basket', async () => {
  for (const mutate of [
    (v: any, r: RecordRow) => { if (r.path.endsWith('/items') && r.method === 'POST') v.qty = 0; return v; },
    (v: any, r: RecordRow) => { if (r.path.endsWith('/totals')) v.items[0].price_incl_tax += 0.01; return v; },
    (v: any, r: RecordRow) => { if (r.path.endsWith('/totals-information')) v.shipping_incl_tax += 0.01; return v; },
    (v: any, r: RecordRow) => { if (r.path.endsWith('/totals-information')) v.total_segments.push({ code: 'fee', value: 1 }); return v; },
  ]) await assert.rejects(quoteKowalczyk(basket(), '30-001', replay('quote:mixed', mutate).fetcher), /insufficient_stock|price_changed|basket_not_confirmed/);
  assert.ok(fixture.records.every(r => !/\/(?:order|shipping-information|payment-information)(?:\/|$)/.test(r.path)));
});

test('project HTTP combines ten litres of CT17 and a plaster bag with one confirmed delivery', async () => {
  const observations = await Promise.all(sources.map(s => readRetailSource(s, replay('read:' + s.id).fetcher)));
  let calls = 0;
  const service = createRemontService({ initialObservations: observations, background: false,
    basketQuoter: async (order, postcode) => { calls++; const merchant = replay('quote:mixed');
      const result = await quoteKowalczyk(order, postcode, merchant.fetcher); merchant.complete(); return result; },
  });
  const app = express(); app.use(express.json()); app.use(service.router);
  const server = app.listen(0, '127.0.0.1'); await new Promise<void>(resolve => server.once('listening', resolve));
  try {
    const response = await fetch(`http://127.0.0.1:${(server.address() as { port: number }).port}/pricing/project`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ jobs: [{ jobId: 'whole-renovation', materials: sources.map((s, i) => ({
        material: { id: s.id, name: s.name, ean: s.ean, category: s.category, unit: s.unit }, quantity: s.packageSize * (i === 0 ? 2 : 1),
      })) }], options: { delivery: { mode: 'shipping', postalCode: '30-001' } } }),
    });
    assert.equal(response.status, 200); const result = await response.json();
    assert.equal(result.deliveryComparison.missingProductCount, 0);
    assert.equal(result.deliveryComparison.best?.materialsGrosze, 15531);
    assert.equal(result.deliveryComparison.best?.deliveryGrosze, 1699);
    assert.equal(result.deliveryComparison.best?.totalGrosze, 17230);
    assert.equal(result.deliveryComparison.best?.stores?.length, 1);
    assert.equal(calls, 1);
  } finally { await new Promise<void>(resolve => server.close(() => resolve())); service.close(); }
});
