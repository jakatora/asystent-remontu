import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getProductPhoto, getProductPhotoCandidates } from '@/data/products/photos';

const castoramaId = 'mat-plaster-gypsum-machine-knauf-mp75-25kg';
const castoramaUrl = 'https://www.castorama.pl/tynk-maszynowy-knauf-mp-75-25-kg/5902367206352_CAPL.prd';

test('the selected EAN takes precedence over a stale ID and shop link', () => {
  const expected = getProductPhoto({ id: 'mat-plaster-knauf-mp75-25kg-55085' });
  assert.ok(expected);
  assert.notEqual(expected, getProductPhoto({ id: castoramaId }));
  assert.equal(getProductPhoto({ id: castoramaId, ean: '5901793355085', sourceUrl: castoramaUrl }), expected);
  assert.equal(getProductPhoto({ id: castoramaId, ean: '0000000000000', sourceUrl: castoramaUrl }), undefined);
});

test('a reviewed merchant SKU resolves its image without a shop link', () => {
  const expected = getProductPhoto({ id: 'mat-profile-cd60-irbud-3m' });
  assert.ok(expected);
  assert.equal(getProductPhoto({ id: 'remont-sku-irbud-10911', sourceUrl: castoramaUrl }), expected);
});

test('a current canonical server photo replaces the older image bundled in the app', () => {
  const imageUrl = 'https://lobo.pl/environment/cache/images/productGfx_58351_500_500/DULUX-EASYCARE-NIESKAZITELNA-BIEL-9L.webp';
  assert.notEqual(getProductPhoto({ id: 'mat-paint-latex-dulux-easycare-white-9l' }), imageUrl);
  assert.equal(getProductPhoto({ id: 'remont-5904078198759', imageUrl }), imageUrl);
  assert.equal(getProductPhoto({ id: 'remont-5904078198759', ean: '5904078198759', imageUrl }), imageUrl);
  assert.deepEqual(getProductPhotoCandidates({ id: 'remont-5904078198759', imageUrl }), [
    imageUrl, getProductPhoto({ id: 'mat-paint-latex-dulux-easycare-white-9l' }),
  ]);
  assert.deepEqual(getProductPhotoCandidates({ id: 'remont-5904078198759', imageUrl: getProductPhoto({ id: 'mat-paint-latex-dulux-easycare-white-9l' }) }), [
    getProductPhoto({ id: 'mat-paint-latex-dulux-easycare-white-9l' }),
  ]);
  const merchantImage = 'https://irbud.com.pl/current-reviewed-product.jpg';
  assert.equal(getProductPhoto({ id: 'remont-sku-irbud-10911', imageUrl: merchantImage }), merchantImage);
});

test('a stale identity cannot replace the selected EAN photo with a different server image', () => {
  const ean = '5901793355085';
  const expected = getProductPhoto({ ean });
  const imageUrl = 'https://example.com/different-variant.jpg';
  assert.equal(getProductPhoto({ id: 'remont-5902367206352', ean, imageUrl }), expected);
  assert.deepEqual(getProductPhotoCandidates({ id: 'remont-5902367206352', ean, imageUrl }), [expected]);
  assert.equal(getProductPhoto({ id: castoramaId, ean, sourceUrl: castoramaUrl, imageUrl }), expected);
  assert.equal(getProductPhoto({ id: `remont-${ean}`, ean, imageUrl: 'http://example.com/insecure.jpg' }), expected);
  assert.equal(getProductPhoto({ id: `remont-${ean}`, ean }), expected);
});

test('reviewed cable thumbnails remain available without a server response', () => {
  assert.equal(getProductPhoto({ id: 'mat-wire-aks-777095-3x15-50m' }),
    'https://bat.pl/media/e8/48/4d/1701344199/Przew%C3%B3d-YDYp-3x1.5---50m_0.webp');
  assert.equal(getProductPhoto({ id: 'mat-wire-aks-777098-3x25-50m' }),
    'https://bilder.obi.pl/1ff7fd8a-dbec-49cd-b032-83a0d31720df/prZZ1500/image.jpeg');
});
