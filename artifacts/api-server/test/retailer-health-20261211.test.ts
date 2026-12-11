import assert from 'node:assert/strict';
import {test} from 'node:test';
import fixture from './fixtures/retailer-health-20261211.json';
import {RETAIL_SOURCES} from '../src/lib/retail-catalog';
import {parseRetailPage} from '../src/lib/retail-pages';
import {readElmasProduct} from '../src/lib/elmas-product';

const observedAt = new Date(fixture.capturedAt);
const schema = (html:string, change:(product:any)=>any) => html.replace(
  /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/,
  (_match, start, body, end) => start + JSON.stringify(change(JSON.parse(body))) + end,
);
const native = (html:string, change:(product:any)=>void) => html.replace(
  /(<script>__state__=)([\s\S]*?);(<\/script>)/,
  (_match, start, body, end) => {const value=JSON.parse(body);change(value.product);return start+JSON.stringify(value)+';'+end;},
);

const krono=fixture.kronosfera[0];
const kronoSource=RETAIL_SOURCES.find(source=>source.id===krono.sourceId)!;
test('captured Kronosfera card accepts the new seller wording and retains the exact gross piece price',()=>{
  assert.match(krono.html,/Sprzedaje i realizuje Kronospan KO Sp\. z\.o\.o\./);
  const observation=parseRetailPage(krono.html,kronoSource,observedAt);
  assert.equal(observation.priceGrosze,3199);
  assert.equal(observation.ean,'5907555424969');
  assert.throws(()=>parseRetailPage(krono.html,{...kronoSource,packageSize:1},observedAt));
  assert.equal(observation.availability,'in_stock');
  assert.equal(parseRetailPage(krono.html.replace('Sprzedaje i realizuje','Produkt z oferty'),kronoSource,observedAt).priceGrosze,3199);
});

test('new seller wording cannot admit another supplier, model, pack, price or unavailable Kronosfera offer',()=>{
  for(const changed of [
    krono.html.replace('Sprzedaje i realizuje Kronospan KO Sp. z.o.o.','Sprzedaje i realizuje inny sprzedawca'),
    krono.html.replace('Sprzedaje i realizuje','Nieznana oferta'),
    schema(krono.html,p=>({...p,sku:'LK80L24-9002'})),
    schema(krono.html,p=>({...p,gtin13:'5907555424976'})),
    schema(krono.html,p=>({...p,offers:{...p.offers,price:'1.99'}})),
    schema(krono.html,p=>({...p,offers:{...p.offers,availability:'http://schema.org/OutOfStock'}})),
    krono.html.replace('>2400<','>2500<'),
    krono.html.replace('main-unit-type="szt"','main-unit-type="m2"'),
  ]) {
    assert.notEqual(changed,krono.html,'Mutation must change the captured card');
    assert.throws(()=>parseRetailPage(changed,kronoSource,observedAt));
  }
});

for(const [index,card] of fixture.elmas.entries()) {
  const source=RETAIL_SOURCES.find(source=>source.id===card.sourceId)!;
  const expected=[{price:2289,stock:173},{price:3200,stock:7}][index];
  test(card.sourceId+': captured card without JSON-LD mpn still binds EAN, native ID and complete roll',()=>{
    assert.ok(!card.html.includes('"mpn"'));
    const result=readElmasProduct(card.html,source);
    assert.equal(result.priceGrosze,expected.price);
    assert.equal(result.maxPackages,expected.stock);
    assert.equal(result.imageUrl,source.imageUrl);
    const observation=parseRetailPage(card.html,source,observedAt);
    assert.equal(observation.ean,source.ean);
    assert.equal(observation.priceGrosze,expected.price);
    assert.throws(()=>parseRetailPage(card.html,{...source,packageSize:50},observedAt));
    assert.equal(observation.availability,'in_stock');
  });

  test(card.sourceId+': graph-wrapped JSON-LD and a correct optional mpn are accepted; conflicting values reject',()=>{
    const wrapped=schema(card.html,p=>({'@graph':[{'@type':'Organization',name:'Elmas'}, {...p,mpn:source.retailerSku}]}));
    assert.equal(readElmasProduct(wrapped,source).priceGrosze,expected.price);
    for(const mpn of ['another-product','',null]) {
      assert.throws(()=>readElmasProduct(schema(card.html,p=>({...p,mpn})),source),/product_identity_not_confirmed/);
    }
  });

  test(card.sourceId+': missing mpn never bypasses identity, availability, pack or price checks',()=>{
    for(const changed of [
      native(card.html,p=>{p._id='another-product';}),
      native(card.html,p=>{p.variants[0].count=p.variants[0].locked;}),
      native(card.html,p=>{p.variants[0].weight=1;}),
      native(card.html,p=>{p.price.discountBrutto=1;}),
      card.html.replace('data-p-id="'+source.retailerSku+'"','data-p-id="another-product"'),
      card.html.replace(source.ean,'5907651698999'),
      schema(card.html,p=>({...p,gtin13:'5907651698999'})),
      schema(card.html,p=>({...p,offers:{...p.offers,price:1}})),
      schema(card.html,p=>({...p,offers:{...p.offers,availability:'OutOfStock'}})),
      schema(card.html,p=>({...p,image:'https://sklep-elmas.pl/upload/another-product.jpg'})),
      schema(card.html,p=>({'@graph':[p,p]})),
    ]) {
      assert.notEqual(changed,card.html,'Mutation must change the captured card');
      assert.throws(()=>readElmasProduct(changed,source));
    }
  });
}
