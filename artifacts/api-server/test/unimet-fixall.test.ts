import assert from 'node:assert/strict';
import { test } from 'node:test';
import fixture from './fixtures/unimet-fixall-delivery-20261211.json' with { type: 'json' };
import { quoteUnimet } from '../src/lib/unimet-delivery';
import { AnonymousShop } from '../src/lib/retailer-http';
import { RETAIL_SOURCES } from '../src/lib/retail-catalog';
import { parseRetailPage } from '../src/lib/retail-pages';
import type { DeliveredStoreBasket } from '../../../lib/pricing-service/src/delivery';

const source = RETAIL_SOURCES.find(s => s.id === 'unimet-fixall-290ml')!;
type Row = (typeof fixture.records)[number];
function basket(count = 1, mixed = false): DeliveredStoreBasket {
  const entries = mixed ? [['unimet-corner-mesh-25m', 25, 635], [source.id, count, 3150]] as const : [[source.id, count, 3150]] as const;
  const lines = entries.map(([id, quantity, price]) => {
    const s = RETAIL_SOURCES.find(s => s.id === id)!;
    return { product: { id: 'remont-' + s.ean, name: s.name }, unit: s.unit,
      packages: [{ offerId: s.id, store: s.store, url: s.url, packageSize: s.packageSize, minimumPackages: s.minimumPackages ?? 1,
        count: quantity, unitPriceGrosze: price, lineCostGrosze: quantity * price }] };
  });
  return { store: 'Unimet', materialsGrosze: lines.reduce((n, l) => n + l.packages[0].lineCostGrosze, 0), deliveryGrosze: null,
    deliveryMinimumGrosze: 0, totalGrosze: null, source: 'unknown', lines };
}
function replay(context = 'fixall:1:30-001', mutate?: (v: any, row: Row) => any) {
  const rows = fixture.records.filter(r => r.context === context); let cursor = 0;
  const fetcher: typeof fetch = async (input, init) => {
    const u = new URL(String(input)), row = rows[cursor++]; assert.ok(row, 'unexpected request');
    assert.equal(u.origin, row.origin); assert.equal(u.pathname + u.search, row.path); assert.equal(init?.method ?? 'GET', row.method);
    assert.deepEqual([...new URLSearchParams(init?.body ? String(init.body) : '')].sort(), [...new URLSearchParams(row.body ?? '')].sort());
    assert.equal(new Headers(init?.headers).has('authorization'), false);
    const v = structuredClone(row.response), response = mutate ? mutate(v, row) : v;
    return new Response(typeof response === 'string' ? response : JSON.stringify(response), { status: row.status, headers: row.location ? { location: row.location } : {} });
  };
  return { fetcher, complete: () => assert.equal(cursor, rows.length) };
}

test('real Fix All carts use 290 ml, the requested postcode and cheapest prepaid home delivery, excluding cheaper pickup and lockers', async () => {
  for (const [count, postcode, total] of [[1, '30-001', 5149], [2, '00-001', 8299]] as const) {
    const server = replay(`fixall:${count}:${postcode}`), result = await quoteUnimet(basket(count), postcode, server.fetcher);
    server.complete(); assert.ok('quote' in result);
    assert.equal(result.quote.costGrosze, 1999); assert.equal(result.quote.carrier, 'KURIER STD'); assert.equal(result.quote.postalCode, postcode);
    assert.equal(result.quote.payment, 'Przelew tradycyjny'); assert.equal(result.quote.basis, 'retailer_basket_postcode');
    assert.equal(basket(count).materialsGrosze + result.quote.costGrosze, total);
    assert.equal(Date.parse(result.quote.expiresAt) - Date.parse(result.quote.checkedAt), 600000);
    assert.ok(!JSON.stringify(result).includes('b'.repeat(32)));
  }
});

test('real mixed Fix All and corner-strip cart offers only pickup: it cannot inherit either separate shipping price', async () => {
  const server = replay('mixed:25+1:30-001');
  await assert.rejects(quoteUnimet(basket(1, true), '30-001', server.fetcher), /no_home_delivery/); server.complete();
});

test('the moved Fix All card confirms gross price, exact EAN, photo and native 290 ml purchase rules', () => {
  const page = fixture.records.find(r => r.context === 'fixall:1:30-001')!.response as string;
  const observed = parseRetailPage(page, source, new Date());
  assert.equal(observed.priceGrosze, 3150);
  assert.equal(observed.imageUrl, 'https://www.unimet.pl/2244944-large_default/uszczelniacz-hybrydowy-fix-all-high-tack-bialy-290ml.webp');
  for (const html of [page.replace('min="1"', 'min="6"'), page.replace('name="id_product" value="259045"', 'name="id_product" value="262771"')]) {
    assert.notEqual(html, page); assert.throws(() => parseRetailPage(html, source, new Date()), /purchase_rules_changed|product_package_not_confirmed/);
  }
});

test('changed quantities, EAN, stock, price or cart discounts invalidate the entire Fix All quote', async () => {
  const changes = [(p: any) => p.quantity = 2, (p: any) => p.ean13 = '5411183175723', (p: any) => p.stock_quantity = 0,
    (p: any) => p.allow_oosp = 1, (p: any) => p.price = '31,49 zł', (p: any) => p.has_discount = true];
  for (const change of changes) {
    const server = replay(undefined, (v, r) => { if (r.method === 'POST' && r.path === '/koszyk') change(v.cart.products[0]); return v; });
    await assert.rejects(quoteUnimet(basket(), '30-001', server.fetcher), /basket_not_confirmed|insufficient_stock/);
  }
});

test('COD labels, disabled courier and inconsistent final payable amounts never become a valid cheap quote', async () => {
  for (const [index, change] of [
    (v: any, r: Row) => new URLSearchParams(r.body ?? '').get('method') === 'loadCarriers' ? { ...v, html: v.html.replace('KURIER STD', 'KURIER STD - POBRANIE') } : v,
    (v: any, r: Row) => new URLSearchParams(r.body ?? '').get('method') === 'loadCarriers' ? { ...v, html: v.html.replaceAll('<input', '<input disabled') } : v,
    (v: any, r: Row) => new URLSearchParams(r.body ?? '').get('method') === 'loadPayment' ? { ...v, html: v.html.replace('51,49', '51,48') } : v,
    (v: any, r: Row) => r.path === '/koszyk?action=show' ? v.replaceAll('51.49', '51.48') : v,
  ].entries()) await assert.rejects(quoteUnimet(basket(), '30-001', replay(undefined, change).fetcher), /no_home_delivery|basket_not_confirmed|invalid_money/, 'Mutation ' + index);
});

test('duplicate lines, wrong units and inconsistent totals are rejected before creating a basket', async () => {
  let calls = 0; const denied: typeof fetch = async () => { calls++; throw Error('unexpected_http'); };
  const duplicate = basket(); duplicate.lines.push(structuredClone(duplicate.lines[0])); duplicate.materialsGrosze *= 2;
  const wrongUnit = basket(); wrongUnit.lines[0].unit = 'szt';
  const wrongTotal = basket(); wrongTotal.materialsGrosze++;
  const wrongMinimum = basket(); wrongMinimum.lines[0].packages[0].minimumPackages = 25;
  for (const order of [duplicate, wrongUnit, wrongTotal, wrongMinimum]) await assert.rejects(quoteUnimet(order, '30-001', denied), /invalid_basket/);
  assert.equal(calls, 0);
});

test('extended Unimet transport still denies unreviewed products, carriers, COD and customer fields', async () => {
  let calls = 0; const shop = new AnonymousShop('https://www.unimet.pl', async () => { calls++; throw Error('unexpected_http'); }, AbortSignal.timeout(1000));
  const token = 'b'.repeat(32);
  for (const args of [{ token, productId: 1, count: 1 }, { token, productId: 259045, count: 0 }, { token, productId: 259045, count: 1, email: 'unused' }]) {
    await assert.rejects(shop.unimet('add', args), /invalid_cart_action/);
  }
  for (const args of [{ token, addressId: '1', carrierId: '387', carrierCount: 12 }, { token, addressId: '1', carrierId: '363', carrierCount: 12 },
    { token, addressId: '1', carrierId: '389', carrierCount: 0 }, { token, addressId: '1', carrierId: '389' }]) await assert.rejects(shop.unimet('carrier', args), /invalid_cart_action/);
  assert.equal(calls, 0);
});
