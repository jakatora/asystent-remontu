import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createHash } from 'node:crypto';
import express from 'express';
import fixture from './fixtures/sewera-ct17-transparent-20261211.json' with { type: 'json' };
import { SEWERA_PRIMER_SOURCES } from '../src/lib/ceresit-primers';
import { RETAIL_SOURCES } from '../src/lib/retail-catalog';
import { parseRetailPage, readRetailSource } from '../src/lib/retail-pages';
import { isReviewedSeweraDispatchSource } from '../src/lib/retail-sku';
import { quoteSewera } from '../src/lib/retailer-checkouts';
import { createRemontService } from '../src/shared-backend';
import type { DeliveredStoreBasket } from '../../../lib/pricing-service/src/delivery';

const sources = [SEWERA_PRIMER_SOURCES[0], RETAIL_SOURCES.find(s => s.id === 'sewera-tape-30mm')!];
type RecordRow = (typeof fixture.records)[number];
const responses: Record<string, string> = fixture.responses;
function replay(context: string, mutate?: (html: string, record: RecordRow) => string) {
  // Price refresh uses the same recorded selected branch as checkout. Replay
  // only its actual selection and primary card, without cart mutations.
  const branchRead=context==='read:'+sources[0].id;
  const pending = fixture.records.filter(r => branchRead
    ? r.context==='quote:single'&&(r.path==='/ajax/ax_execute.php?operation=setDepartment'||r.method==='GET'&&r.path===new URL(sources[0].url).pathname)
    : r.context === context);
  if(branchRead)assert.equal(pending.length,2);
  assert.ok(pending.length);
  const fetcher: typeof fetch = async (input, init) => {
    const url = new URL(String(input)), method = init?.method ?? 'GET', body = init?.body ? String(init.body) : null;
    assert.equal(url.origin, 'https://sklep.sewera.pl');
    const index = pending.findIndex(r => r.path === url.pathname + url.search && r.method === method && r.body === body);
    assert.notEqual(index, -1, `Unexpected request ${method} ${url.pathname}`);
    const record = pending.splice(index, 1)[0], raw = responses[record.responseSha256];
    assert.equal(createHash('sha256').update(raw).digest('hex'), record.responseSha256);
    assert.equal(new Headers(init?.headers).has('authorization'), false);
    return new Response(mutate ? mutate(raw, record) : raw, { status: record.status, headers: { 'content-type': 'text/html' } });
  };
  return { fetcher, complete: () => assert.equal(pending.length, 0) };
}
function basket(counts = [2, 1]): DeliveredStoreBasket {
  return {
    store: 'Sewera', materialsGrosze: counts.reduce((sum, n, i) => sum + n * fixture.pricesGrosze[i], 0),
    deliveryGrosze: null, deliveryMinimumGrosze: 0, totalGrosze: null, source: 'unknown',
    lines: sources.flatMap((s, i) => counts[i] ? [{
      product: { id: 'remont-' + s.ean, name: s.name, imageUrl: s.imageUrl }, unit: s.unit,
      packages: [{ offerId: s.id, store: s.store, url: s.url, packageSize: s.packageSize,
        count: counts[i], unitPriceGrosze: fixture.pricesGrosze[i], lineCostGrosze: counts[i] * fixture.pricesGrosze[i] }],
    }] : []),
  };
}

test('Transparent ten-litre can retains its own GTIN, current gross price and photograph', async () => {
  const source = sources[0], merchant = replay('read:' + source.id);
  const observation = await readRetailSource(source, merchant.fetcher); merchant.complete();
  assert.equal(observation.priceGrosze, 8459);
  assert.equal(observation.ean, '5900089218677');
  assert.equal(observation.availability, 'in_stock');
  assert.equal(observation.imageUrl, source.imageUrl);
  assert.equal(observation.currency, 'PLN');
  const record = fixture.records.find(r => r.context === 'read:' + source.id)!;
  const html = responses[record.responseSha256];
  for (const changed of [html.replaceAll('5900089218677', '5900089617081'), html.replaceAll('10l', '5l')]) {
    assert.throws(() => parseRetailPage(changed, source, new Date()));
  }
});

test('the reviewed shipping branch cannot silently become another branch, pack, brand or product', () => {
  const source = sources[0]; assert.ok(isReviewedSeweraDispatchSource(source));
  for (const patch of [{ ean: '5900089617081' }, { packageSize: 5 }, { unit: 'kg' }, { purchaseMultiple: 12 },
    { minimumPackages: 6 }, { brand: 'Atlas' }, { variant: ['5l'] }, { retailUnit: 'OPA' as const },
    { dispatchDepartment: { id: '1', name: 'Katowice' } }]) {
    assert.equal(isReviewedSeweraDispatchSource({ ...source, ...patch }), false);
  }
});

test('one can, two cans and a mixed primer/tape basket use a single verified postcode delivery', async () => {
  for (const [name, counts, postcode, total] of [
    ['single', [1, 0], '30-001', 10849], ['two', [2, 0], '00-001', 19308], ['mixed', [2, 1], '30-001', 20780],
  ] as const) {
    const merchant = replay('quote:' + name), order = basket([...counts]);
    const result = await quoteSewera(order, postcode, merchant.fetcher); merchant.complete();
    assert.ok('quote' in result);
    assert.equal(result.quote.costGrosze, 2390);
    assert.equal(order.materialsGrosze + result.quote.costGrosze, total);
    assert.equal(result.quote.postalCode, postcode);
    assert.equal(result.quote.dispatchFrom, 'Tarnowskie Góry');
    assert.equal(result.quote.destinationScope, 'postal_code');
    assert.equal(Date.parse(result.quote.expiresAt) - Date.parse(result.quote.checkedAt), 600000);
  }
});

test('seven cans with only five in the selected branch cannot receive a complete delivery price', async () => {
  const merchant = replay('quote:above-card-stock');
  const result = await quoteSewera(basket([7, 0]), '30-001', merchant.fetcher); merchant.complete();
  assert.equal(result.reason, 'insufficient_stock');
  assert.equal(result.quote, undefined);
  assert.equal(result.stockLimits?.[0].maxPackages, 5);
  assert.equal(result.stockLimits?.[0].requestedPackages, 7);
  assert.equal(result.stockLimits?.[0].dispatchFrom, 'Tarnowskie Góry');
});

test('a changed product price or wrong branch invalidates a previously assembled basket', async () => {
  const changedOrder = basket([1, 0]); changedOrder.materialsGrosze = 8460;
  changedOrder.lines[0].packages[0].unitPriceGrosze = 8460;
  changedOrder.lines[0].packages[0].lineCostGrosze = 8460;
  await assert.rejects(quoteSewera(changedOrder, '30-001', replay('quote:single').fetcher), /price_changed/);
  const wrongBranch = replay('quote:single', (html, record) => record.path.includes('-p19739') ? html.replaceAll('Tarnowskie Góry', 'Katowice') : html);
  await assert.rejects(quoteSewera(basket([1, 0]), '30-001', wrongBranch.fetcher), /dispatch_department_not_confirmed/);
});

test('whole-renovation HTTP includes the exact new primer, tape and one shipment in the total', async () => {
  const observations = await Promise.all(sources.map(s => readRetailSource(s, replay('read:' + s.id).fetcher)));
  let calls = 0;
  const service = createRemontService({ initialObservations: observations, background: false,
    basketQuoter: async (order, postcode) => { calls++; const merchant = replay('quote:mixed');
      const result = await quoteSewera(order, postcode, merchant.fetcher); merchant.complete(); return result; },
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
    assert.equal(result.deliveryComparison.best?.materialsGrosze, 18390);
    assert.equal(result.deliveryComparison.best?.deliveryGrosze, 2390);
    assert.equal(result.deliveryComparison.best?.totalGrosze, 20780);
    assert.equal(result.deliveryComparison.best?.stores?.length, 1);
    assert.equal(calls, 1);
  } finally { await new Promise<void>(resolve => server.close(() => resolve())); service.close(); }
});
