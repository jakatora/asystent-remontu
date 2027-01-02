import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { evidenceFile, mergeFinishEvidence } from './designer-finish-evidence.mjs';

// source: https://www.leroymerlin.pl/produkty/farba-jeger-extra-white-paint-bialy-10-l-82164716.html
const sample = {
  sourceUrl: 'https://www.leroymerlin.pl/produkty/farba-jeger-extra-white-paint-bialy-10-l-82164716.html',
  store: 'leroymerlin',
  sku: '82164716',
  fetchedAt: '2027-01-02',
  finish: 'Półmat',
};
test('finish supplement rejects cross-shop matches, wrong SKUs and malformed parameters', () => {
  for (const patch of [
    { sourceUrl: sample.sourceUrl + '?offer=1' },
    { store: 'castorama' },
    { sku: '82164717' },
    { fetchedAt: '2027-02-31' },
    { finish: undefined },
    { look: null },
    { finish: 'mat\npołysk' },
    { finish: '  ' },
    { finish: 'mat 99 zł' },
  ])
    assert.throws(() => mergeFinishEvidence([], [{ ...sample, ...patch }]));
});
test('partial imports preserve other cards, reject conflicts, ignore old observations and drop price fields', () => {
  const older = { ...sample, fetchedAt: '2026-12-29', finish: 'błyszcząca' };
  const rows = mergeFinishEvidence([], [{ ...sample, value: 9, currency: 'EUR', priceM2: 5 }]);
  assert.equal(JSON.stringify(rows), JSON.stringify([sample]));
  assert.deepEqual(mergeFinishEvidence(rows, [older]), rows);
  assert.deepEqual(mergeFinishEvidence([older], [sample]), rows);
  assert.throws(() => mergeFinishEvidence(rows, [{ ...sample, finish: 'Mat' }]), /Conflicting/);
  assert.equal(mergeFinishEvidence(rows, []).length, 1);
});
test('the checked-in supplement is reproducible and links each record to its own source', () => {
  const content = readFileSync(
    new URL('../artifacts/mobile/data/designer-finish-evidence.ts', import.meta.url),
    'utf8'
  ).replaceAll('\r\n', '\n');
  const records = content
    .split('\n')
    .filter((l) => l.startsWith('  {'))
    .map((l) => JSON.parse(l.trim().slice(0, -1)));
  assert.ok(records.length >= 56);
  assert.equal(evidenceFile(mergeFinishEvidence(records, records.slice().reverse())), content);
});
