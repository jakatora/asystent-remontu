import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {confirmTopbodenProduct,readTopbodenProduct} from '../src/lib/topboden-product';
import {TOPBODEN_UNDERLAY_SOURCES} from '../src/lib/topboden-underlays';

// source: https://topboden.pl/podklad-pod-panele/arbiton-optima-thermo-aquastop-podklady-pod-panele-laminowane
// Public API and storefront responses observed 2026-12-11. The API still uses
// relative media URLs; the primary card now uses the producer's image host.
const fixture=JSON.parse(readFileSync(new URL('./fixtures/topboden-photo-cdn.json',import.meta.url),'utf8'));
const source=TOPBODEN_UNDERLAY_SOURCES[0];
function server(change:(card:any)=>void=()=>{},changeLd:(ld:any)=>void=()=>{}){
  const card=structuredClone(fixture.card);change(card);
  const ld=structuredClone(fixture.jsonLd);changeLd(ld);
  const fetchImpl:typeof fetch=async input=>{
    const url=new URL(String(input));
    if(url.origin==='https://api.topboden.pl')return Response.json(fixture.api);
    assert.equal(url.href,source.url);
    return new Response(`<script id="__NEXT_DATA__">${JSON.stringify({props:{pageProps:{categoryAllData:card}}})}</script><script type="application/ld+json">${JSON.stringify(ld)}</script>`);
  };return fetchImpl;
}
test('current TopBoden primary photo host preserves the exact 10 m² roll and regular price without coupon',async()=>{
  const result=await readTopbodenProduct(source,server());
  assert.equal(result.priceGrosze,15500);
  assert.equal(result.imageUrl,'https://pim.decora.pl/media/cache/gallery/photos/webp/5905167881811_P_02.webp');
  assert.equal(result.product.ean,'5905167881811');
});
test('JSON-LD must still match a primary name, brand, photo barcode, gross price and currency',async()=>{
  for(const change of [
    (p:any)=>{p.name='Unrelated underlay';},
    (p:any)=>{p.brand='Another brand';},
    (p:any)=>{p.image=p.image.replace(source.ean,'5905167881804');},
    (p:any)=>{p.offers.priceCurrency='EUR';},
    (p:any)=>{p.offers.price=124;},
  ])await assert.rejects(readTopbodenProduct(source,server(undefined,change)));
});
test('legacy relative photos remain valid; arbitrary hosts, credentials and a different barcode are rejected',()=>{
  assert.match(confirmTopbodenProduct(fixture.api,source).imageUrl,/^https:\/\/topboden\.pl\//);
  for(const path of [
    'https://pim.decora.pl.attacker.example/5905167881811.webp',
    'https://attacker.example/5905167881811.webp',
    'https://user:secret@pim.decora.pl/5905167881811.webp',
    'http://pim.decora.pl/5905167881811.webp',
    'https://pim.decora.pl/5905167881804.webp',
  ]){
    const p=structuredClone(fixture.card);
    p.images.find((i:any)=>i.category==='Packshot').resized.gallery.webp=path;
    assert.throws(()=>confirmTopbodenProduct(p,source),/product_photo_not_confirmed/);
  }
});
test('the new photo host cannot make conflicting price, stock or pack identity acceptable',async()=>{
  await assert.rejects(readTopbodenProduct(source,server(p=>{p.price.grossPrice+=1;p.price.packageGrossPrice+=10;})),/price_changed/);
  await assert.rejects(readTopbodenProduct(source,server(p=>{p.available=false;})),/out_of_stock/);
  await assert.rejects(readTopbodenProduct(source,server(p=>{p.units.numerator=20;})),/unit_not_confirmed/);
  await assert.rejects(readTopbodenProduct(source,server(p=>{p.ean='5905167881804';})),/ean_not_confirmed/);
});
