import assert from 'node:assert/strict';
import {test} from 'node:test';
import express from 'express';
import fixture from './fixtures/bat-cables-20261211.json' with {type:'json'};
import {BAT_SOURCES as ALL_BAT_SOURCES} from '../src/lib/bat-sources';
import {parseRetailPage,readRetailSource} from '../src/lib/retail-pages';
import {createRemontService} from '../src/shared-backend';
import {createRetailerQuoter,knownUnavailableRetailers,retailerDeliveryCapabilities} from '../src/lib/retailer-delivery';
import type {DeliveredStoreBasket} from '../../../lib/pricing-service/src/delivery';

// This captured fixture covers the original two 50 m rolls. Other lengths have
// separate captured cards and stock/rounding checks in bat-short-cables.test.ts.
const BAT_SOURCES=['bat-aks-ydyp-3x15-50m','bat-aks-ydyp-3x25-50m'].map(id=>{
  const source=ALL_BAT_SOURCES.find(s=>s.id===id);assert(source);return source;
});
const card=(index:number)=>fixture.cards[index].html;
const replace=(html:string,from:string,to:string)=>{assert(html.includes(from),from);return html.replaceAll(from,to);};

test('BAT primary cards confirm distinct 50 m factory rolls, gross prices, actual photos and finite stock',async()=>{
  for(const [i,source]of BAT_SOURCES.entries()){
    let calls=0;const observed=await readRetailSource(source,async(input,init)=>{calls++;assert.equal(String(input),source.url);assert.equal(init?.method??'GET','GET');return new Response(card(i),{headers:{'content-type':'text/html'}});});
    assert.equal(observed.ean,source.ean);assert.equal(observed.priceGrosze,[26900,39900][i]);assert.equal(observed.stockPackages,[3,6][i]);assert.equal(observed.imageUrl,fixture.cards[i].observation.imageUrl);assert.equal(calls,1);
  }
});

test('changing a reviewed cable into a metre, another cross-section, pack or source fails before HTTP',async()=>{
  for(const [i,source]of BAT_SOURCES.entries())for(const patch of [{packageSize:1},{packageSize:25},{unit:'szt'},{ean:BAT_SOURCES[1-i].ean},{productUuid:BAT_SOURCES[1-i].productUuid},{retailerSku:'777099'},{format:'jsonld'},{store:'Other'},{apiPurchaseUnit:'mb'},{minimumPackages:2},{purchaseMultiple:2},{variant:['50m']},{imageUrl:'https://bat.pl/media/other.webp'}]){
    await assert.rejects(readRetailSource({...source,...patch},async()=>{assert.fail('Unreviewed source must never initiate HTTP');}),/product_package_not_confirmed/);
  }
});

test('the 3x2.5 roll uses its reviewed same-GTIN photo rather than BAT\'s incorrect 3x1.5 photograph',()=>{
  const source=BAT_SOURCES[1];assert(source.imageUrl?.startsWith('https://bilder.obi.pl/'));
  const observation=parseRetailPage(card(1),source,new Date());assert.equal(observation.imageUrl,source.imageUrl);
  assert.notEqual(observation.imageUrl,'https://bat.pl/media/5f/37/2e/1698058800/Przewod-YDYp-3x2.5.webp');
  assert.throws(()=>parseRetailPage(card(1),{...source,imageUrl:undefined},new Date()),/product_package_not_confirmed/);
});

test('a stale identity, foreign/net price, zero stock or disabled purchase control never imports a cable offer',()=>{
  const s=BAT_SOURCES[0],html=card(0);
  for(const [from,to]of [
    [s.ean,BAT_SOURCES[1].ean],[s.name,'Przewód YDYp 3x2.5 50m'],[s.productUuid!,BAT_SOURCES[1].productUuid!],
    ['AKS ZIELONKA SKWIERCZYŃSCY Sp. z o.o.','Inny producent'],['content="269"','content="2.69"'],
    ['content="PLN"','content="EUR"'],['269,00','268,00'],['Cena zawiera','Cena nie zawiera'],
    ['zł / szt.','zł / mb'],['w magazynie','niedostępny'],['data-stock="3"','data-stock="0"'],
    ['data-min-purchase="1"','data-min-purchase="2"'],['max="3"','max="4"'],['step="1"','step="0.5"'],
    ['class="btn btn-buy"','disabled class="btn btn-buy"'],['/checkout/line-item/add','/account/register'],
    ['itemprop="image"','itemprop="unreviewedImage"'],
  ])assert.throws(()=>parseRetailPage(replace(html,from,to),s,new Date()));
  assert.throws(()=>parseRetailPage(html+html,s,new Date()),/product_identity_ambiguous/);
});

test('BAT does not advertise an automatic postcode quote and cannot turn an excluded delivery fee into zero',async()=>{
  assert.equal(knownUnavailableRetailers().BAT,'customer_details_required');assert(!retailerDeliveryCapabilities().automaticStores.includes('BAT'));
  const order={store:'BAT',materialsGrosze:26900,deliveryGrosze:null,deliveryMinimumGrosze:0,totalGrosze:null,source:'unknown',lines:[]}as DeliveredStoreBasket;
  const quote=createRetailerQuoter(async()=>{assert.fail('No account, address, order or cart action may be submitted');});
  for(const postcode of ['00-001','30-001'])assert.deepEqual(await quote(order,postcode),{reason:'customer_details_required'});
});

test('two rooms share a 50 m roll while the other cross-section stays separate and freight remains unconfirmed',async()=>{
  const observations=BAT_SOURCES.map((s,i)=>parseRetailPage(card(i),s,new Date()));
  const service=createRemontService({background:false,initialObservations:observations,fetchImpl:async()=>{assert.fail('Comparison must not submit customer data');}}),app=express();app.use(express.json());app.use(service.router);
  const server=app.listen(0,'127.0.0.1');await new Promise<void>(resolve=>server.once('listening',resolve));
  const item=(index:number,quantity:number)=>({material:{id:BAT_SOURCES[index].id,ean:BAT_SOURCES[index].ean,name:BAT_SOURCES[index].name,unit:'mb',category:'wire'},quantity});
  const request=async(quantity:number)=>{const response=await fetch('http://127.0.0.1:'+(server.address()as{port:number}).port+'/pricing/project',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jobs:[{jobId:'room1',materials:[item(0,30),item(1,50)]},{jobId:'room2',materials:[item(0,quantity)]}],options:{store:'BAT',delivery:{mode:'shipping',postalCode:'00-001',allowSeparateOrders:false}}})});assert.equal(response.status,200);return response.json();};
  try{
    const data=await request(20);assert.equal(data.materialsTotalGrosze,93700);assert.equal(data.consolidated.consolidatedTotalGrosze,66800);assert.equal(data.consolidated.savingsGrosze,26900);assert.equal(data.consolidated.lines.length,2);
    const first=data.consolidated.lines.find((l:any)=>l.product.ean===BAT_SOURCES[0].ean);assert(first);assert.equal(first.totalQuantity,50);assert.equal(first.packagesNeeded,1);assert.equal(first.packageSize,50);
    assert.equal(data.deliveryComparison.status,'needs_delivery_costs');assert.equal(data.deliveryComparison.best,null);
    const over=await request(121);assert.equal(over.deliveryComparison.best,null);assert(over.stages.some((s:any)=>s.lines.some((l:any)=>!l.resolved)));
  }finally{service.close();await new Promise<void>(resolve=>server.close(()=>resolve()));}
});
