import assert from 'node:assert/strict';
import { test } from 'node:test';
import express from 'express';
import { mkdtempSync, readFileSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRemontService } from '../src/shared-backend';
import { RETAIL_SOURCES } from '../src/lib/retail-catalog';

test('reviewed product photo repairs apply to cached prices without refreshing their evidence', async t => {
  const corrected = RETAIL_SOURCES.find(s => s.ean === '5907651699940')!;
  const discovered = RETAIL_SOURCES.find(s => s.id === 'castorama-sniezka-5l')!;
  assert.ok(corrected.imageUrl);
  assert.equal(discovered.imageUrl, undefined);
  const observedAt = new Date(Date.now() - 86400000).toISOString();
  const sources = [corrected, discovered];
  const observations = sources.map((source, i) => ({
    sourceId: source.id, ean: source.ean, name: source.name,
    imageUrl: i ? 'https://example.test/discovered-product.jpg' : 'https://hipper.pl/removed-photo.webp',
    priceGrosze: i ? 1745 : 1500, currency: 'PLN', availability: 'in_stock',
    observedAt, sourceUrl: source.url, evidenceSha256: 'a'.repeat(64),
  }));
  const directory = mkdtempSync(join(tmpdir(), 'remont-photo-cache-'));
  const cachePath = join(directory, 'prices.json');
  const originalCache = JSON.stringify({ version: 2, observations, withdrawnAt: {} });
  writeFileSync(cachePath, originalCache);
  t.after(() => { unlinkSync(cachePath); rmdirSync(directory); });
  let requests = 0;
  const service = createRemontService({ cachePath, background: false,
    fetchImpl: async () => { requests++; return new Response('offline', { status: 503 }); },
  });
  t.after(() => service.close());
  const app = express(); app.use(express.json()); app.use(service.router);
  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>(resolve => server.once('listening', resolve));
  t.after(() => new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve())));
  const response = await fetch('http://127.0.0.1:' + (server.address() as { port: number }).port + '/pricing/project', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jobs: [{ jobId: 'cached-photos', materials: sources.map(source => ({
      material: { id: source.id, ean: source.ean, name: source.name, category: source.category, unit: source.unit },
      quantity: source.packageSize,
    })) }] }),
  });
  assert.equal(response.status, 200);
  const result = await response.json();
  const products = result.consolidated.lines.map((line: any) => line.product);
  assert.equal(products.find((p: any) => p.ean === corrected.ean).imageUrl, corrected.imageUrl);
  assert.equal(products.find((p: any) => p.ean === discovered.ean).imageUrl, observations[1].imageUrl);
  assert.equal(result.storeComparison.optimalBasketGrosze, 3245);
  assert.equal(requests, 0, 'A metadata repair does not require successful retailer access');
  for (const source of sources) assert.equal(service.status().sources.find(s => s.id === source.id)?.checkedAt, observedAt);
  assert.equal(readFileSync(cachePath, 'utf8'), originalCache, 'Do not rewrite historical price evidence');
});
