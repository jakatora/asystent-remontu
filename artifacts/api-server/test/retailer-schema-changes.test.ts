import assert from 'node:assert/strict';
import {test} from 'node:test';
import dekork from './fixtures/dekork-localized-products.json' with {type:'json'};
import matbud from './fixtures/skyshop-image-object.json' with {type:'json'};
import {DEKORK_SOURCES,confirmDekorkProduct} from '../src/lib/dekork';
import {RETAIL_SOURCES} from '../src/lib/retail-catalog';
import {inspectSkyshopProduct} from '../src/lib/skyshop-product';

test('current Dekork Polish taxonomy still identifies all twelve exact pack variants',()=>{
  assert.equal(dekork.products.length,3);
  for(const source of DEKORK_SOURCES){
    const capture=dekork.products.find(capture=>capture.product.id===source.productId)!;
    assert.ok(capture);
    assert.equal(capture.product.type,'Podkład podłogowy');
    const variant=capture.product.variants.find(variant=>variant.id===source.variantId)!;
    const result=confirmDekorkProduct(capture.product,source);
    assert.equal(result.variantId,source.variantId);
    assert.equal(result.priceGrosze,variant.price);
    assert.equal(result.imageUrl,source.imageUrl);
    assert.equal(capture.product.variants[0].barcode,source.ean);
  }
});

test('accepting the observed taxonomy never accepts unknown types, another SKU, pack size or manufacturer',()=>{
  for(const capture of dekork.products){
    const source=DEKORK_SOURCES.find(source=>source.productId===capture.product.id)!;
    for(const change of [
      (p:any)=>{p.type='Panel podłogowy';},(p:any)=>{delete p.type;},
      (p:any)=>{p.vendor='Corksystem';},(p:any)=>{p.id++;},
      (p:any)=>{p.variants[0].barcode='5061092900925';},
      (p:any)=>{p.variants[0].sku='unknown';},(p:any)=>{p.variants[0].available=false;},
    ]){
      const product=structuredClone(capture.product);change(product);
      assert.throws(()=>confirmDekorkProduct(product,source));
    }
    assert.throws(()=>confirmDekorkProduct(capture.product,{...source,packageSize:source.packageSize+1}));
  }
});

test('rewritten Dekork descriptions must still prove every physical pack dimension, coverage and membrane',()=>{
  for(const capture of dekork.products){
    const source=DEKORK_SOURCES.find(source=>source.productId===capture.product.id)!;
    const changes=source.packageSize===6
      ?[['800 × 500','800 × 400'],['15 płyt (6 m²)','15 płyt (5 m²)'],['od 6 do 60 m²','od 5 do 50 m²']]
      :[['1 × 10 m','1 × 12 m'],['Pokrycie: 10 m²','Pokrycie: 12 m²'],['folia przeciwwilgociowa','brak folii']];
    changes.push(['Grubość: 1,5 mm','Grubość: 2 mm']);
    for(const [from,to] of changes){
      const product=structuredClone(capture.product);
      // The public description includes markup around labels, so preserve it
      // and mutate the normalized text actually examined by the adapter.
      product.description=product.description.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
      assert.ok(product.description.includes(from),from);
      product.description=product.description.replaceAll(from,to);
      assert.throws(()=>confirmDekorkProduct(product,source),/product_package_not_confirmed/);
    }
  }
});

const changeImage=(html:string,image:unknown)=>html.replace(/(<script\b[^>]*type=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/gi,(_all,start,body,end)=>{
  const product=JSON.parse(body);assert.equal(product['@type'],'Product');
  product.image=image;return start+JSON.stringify(product)+end;
});

test('current Matbud ImageObject retains the whole-pack gross price and fifty-pack minimum for both EPS products',()=>{
  assert.equal(matbud.products.length,2);
  const expected:Record<string,number>={'matbud-yetico-gamma-fasada-044-10cm':6974,'matbud-yetico-gamma-passive-033-15cm':5998};
  for(const capture of matbud.products){
    const source=RETAIL_SOURCES.find(source=>source.id===capture.sourceId)!;
    const result=inspectSkyshopProduct(capture.html,capture.product,capture.parameters,source);
    assert.equal(result.priceGrosze,expected[source.id]);
    assert.equal(result.product.gtin13,source.ean);
    assert.equal(source.minimumPackages,50);
    assert.match(result.imageUrl,/^https:\/\/centrummatbud\.pl\/images\/bum\//);
    assert.ok(result.imageUrl.includes(String(capture.product.productMainPhoto.id)));
    assert.equal(result.priceGrosze,result.nativePriceGrosze*(source.packageSize===2?2:1));
    assert.throws(()=>inspectSkyshopProduct(capture.html,capture.product,capture.parameters,{...source,minimumPackages:1}),/purchase_rules_changed/);
    assert.throws(()=>inspectSkyshopProduct(capture.html,capture.product,capture.parameters,{...source,packageSize:1}),/product_identity_not_confirmed/);
  }
});

test('Matbud rejects unrelated photos, credentials, wrong hosts, non-HTTPS and unsupported image objects',()=>{
  for(const capture of matbud.products){
    const source=RETAIL_SOURCES.find(source=>source.id===capture.sourceId)!;
    const image=inspectSkyshopProduct(capture.html,capture.product,capture.parameters,source).imageUrl;
    for(const wrong of [
      null,[],{url:image},{'@type':'VideoObject',url:image},{'@type':'ImageObject',url:[image]},
      {'@type':'ImageObject',url:image.replace('centrummatbud.pl','centrummatbud.pl.example.org')},
      {'@type':'ImageObject',url:image.replace('https://','http://')},
      {'@type':'ImageObject',url:image.replace('https://','https://user:pass@')},
      {'@type':'ImageObject',url:'https://centrummatbud.pl/unrelated.jpg?photo='+capture.product.productMainPhoto.id},
    ])assert.throws(()=>inspectSkyshopProduct(changeImage(capture.html,wrong),capture.product,capture.parameters,source),/product_photo_not_confirmed/);
    // Historical cards with the same exact URL as a string remain supported.
    assert.equal(inspectSkyshopProduct(changeImage(capture.html,image),capture.product,capture.parameters,source).imageUrl,image);
  }
});
