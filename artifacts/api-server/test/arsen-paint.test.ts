import assert from 'node:assert/strict';
import {test} from 'node:test';
import express from 'express';
import fixture from './fixtures/arsen-dulux-20261211.json' with {type:'json'};
import {ARSEN_DULUX as source,ARSEN_ORIGIN,ARSEN_COURIER,ARSEN_NATIVE_IMAGE} from '../src/lib/arsen-source';
import {inspectArsenCard,confirmArsenProduct,quoteArsen} from '../src/lib/arsen';
import {readRetailSource} from '../src/lib/retail-pages';
import {AnonymousShop} from '../src/lib/retailer-http';
import {retailerDeliveryCapabilities,knownUnavailableRetailers} from '../src/lib/retailer-delivery';
import {createRemontService} from '../src/shared-backend';
import type {DeliveredStoreBasket} from '../../../lib/pricing-service/src/delivery';

type RecordRow={url:string;method:string;body?:object;status:number;headers:Record<string,string>;raw:string};
function replay(rows:readonly RecordRow[],mutate?:(data:any,index:number)=>void){let calls=0;return{fetch:async(input:any,init?:RequestInit)=>{const index=calls++,row=rows[index];assert(row,'Unexpected request');assert.equal(String(input),row.url);assert.equal(init?.method??'GET',row.method);assert.deepEqual(init?.body?JSON.parse(String(init.body)):undefined,row.body);const headers=new Headers(init?.headers);if(index>=3){assert.equal(headers.get('Cart-Token'),'reviewed.test.cart');assert.equal(headers.get('Nonce'),'1234567890');}
 let raw=row.raw;if(mutate&&row.headers['content-type'].includes('json')){const data=JSON.parse(raw);mutate(data,index);raw=JSON.stringify(data);}return new Response(raw,{status:row.status,headers:row.headers});},calls:()=>calls};}
const basket=(count=1,price=25800):DeliveredStoreBasket=>({store:source.store,materialsGrosze:count*price,deliveryGrosze:null,deliveryMinimumGrosze:0,totalGrosze:null,source:'unknown',lines:[{product:{id:'remont-'+source.ean,name:source.name,imageUrl:source.imageUrl!},unit:source.unit,packages:[{offerId:source.id,store:source.store,url:source.url,packageSize:source.packageSize,count,unitPriceGrosze:price,lineCostGrosze:count*price}]}]});
const card=fixture.productRecords[0].raw,product=JSON.parse(fixture.productRecords[1].raw);

test('Arsen primary card and native API bind one white 9 l bucket, gross PLN price, stock and the corrected exact-product photo',async()=>{
 const r=replay(fixture.productRecords),o=await readRetailSource(source,r.fetch);assert.equal(r.calls(),2);assert.equal(o.ean,source.ean);assert.equal(o.priceGrosze,25800);assert.equal(o.stockPackages,8);assert.equal(o.imageUrl,source.imageUrl);assert.notEqual(o.imageUrl,ARSEN_NATIVE_IMAGE);
 assert(retailerDeliveryCapabilities().automaticStores.includes('Arsen'));assert(retailerDeliveryCapabilities().postcodeStores.includes('Arsen'));assert.equal(knownUnavailableRetailers().Arsen,undefined);
});
test('unreviewed Arsen size, colour, identity, photo or pack rules cannot initiate HTTP',async()=>{
 for(const patch of [{ean:'5904078198758'},{packageSize:5},{unit:'szt'},{name:'Dulux inny kolor 9 l'},{brand:'Inna'},{productId:6409},{retailerSku:'6408'},{format:'jsonld'},{store:'Other'},{variant:['9 l']},{imageUrl:ARSEN_NATIVE_IMAGE},{minimumPackages:2},{purchaseMultiple:2},{pickupRequiresConfirmation:false}])await assert.rejects(readRetailSource({...source,...patch},async()=>{assert.fail('Unreviewed source must fail before HTTP');}),/product_package_not_confirmed/);
});
test('related metadata, changed pack/stock/VAT/price and disabled controls cannot confirm the paint',()=>{
 for(const [from,to]of [[source.ean,'5904078198758'],['post-6408','post-6409'],['<h1 class="product_title entry-title">'+source.name,'<h1 class="product_title entry-title">Other'],['Nr katalogowy:','Other code:'],['w magazynie','niedostępny'],['max="8"','max="0"'],['step="1"','step="2"'],['name="add-to-cart"','disabled name="add-to-cart"'],['valueAddedTaxIncluded":true','valueAddedTaxIncluded":false'],['"price":"258.00"','"price":"2.58"'],['"priceCurrency":"PLN"','"priceCurrency":"EUR"']]){assert(card.includes(from),from);assert.throws(()=>inspectArsenCard(card.replaceAll(from,to),source));}
 assert.throws(()=>inspectArsenCard(card+card,source));const confirmed=inspectArsenCard(card,source);
 for(const change of [(p:any)=>p.id++,p=>p.sku='other',p=>p.type='variable',p=>p.brands[0].name='Other',p=>p.attributes[0].terms[0].name='5 l',p=>p.is_in_stock=false,p=>p.is_on_backorder=true,p=>p.prices.price='25799',p=>p.prices.currency_code='EUR',p=>p.add_to_cart.maximum=9,p=>p.images[0].src='https://other.invalid/photo.jpg']){const p=structuredClone(product);change(p);assert.throws(()=>confirmArsenProduct(p,source,confirmed));}
});
test('actual whole carts choose the home courier and retain exact postal code and native gross totals',async()=>{
 for(const scenario of fixture.cases){const r=replay(scenario.records),q=await quoteArsen(basket(scenario.count),scenario.postcode,r.fetch);assert('quote'in q);assert.equal(q.quote.costGrosze,0);assert.equal(q.quote.carrier,'Kurier (Bezpłatnie)');assert.equal(q.quote.postalCode,scenario.postcode);assert.equal(q.quote.basis,'retailer_basket_postcode');assert.equal(q.quote.destinationScope,'postal_code');assert.equal(Date.parse(q.quote.expiresAt)-Date.parse(q.quote.checkedAt),600000);assert.equal(r.calls(),7);}
});
test('wrong destination, partial package, wrong selected method, added fees or changed cart prices never confirm a delivered total',async()=>{
 const changes:((d:any)=>void)[]=[d=>d.shipping_address.postcode='99-999',d=>d.shipping_rates[0].destination.country='DE',d=>d.shipping_rates[0].items[0].quantity++,d=>d.shipping_rates[0].shipping_rates.forEach((s:any)=>s.selected=s.method_id==='easypack_parcel_machines'),d=>d.shipping_rates[0].shipping_rates.find((s:any)=>s.rate_id===ARSEN_COURIER).name='Odbiór osobisty',d=>d.shipping_rates[0].shipping_rates.find((s:any)=>s.rate_id===ARSEN_COURIER).price='1',d=>d.totals.total_fees='100',d=>d.totals.total_price='1',d=>d.items[0].quantity++,d=>d.items[0].prices.price='1',d=>d.payment_methods=['cod']];
 for(const change of changes){const r=replay(fixture.cases[0].records,(data,index)=>{if(index===6)change(data);});await assert.rejects(quoteArsen(basket(),'00-001',r.fetch));}
 const noCourier=replay(fixture.cases[0].records,(d,i)=>{if(i===4)d.shipping_rates[0].shipping_rates=d.shipping_rates[0].shipping_rates.filter((r:any)=>r.rate_id!==ARSEN_COURIER);});await assert.rejects(quoteArsen(basket(),'00-001',noCourier.fetch),/no_home_delivery/);
});
test('a later paid courier rate is used dynamically and is never replaced with the old free-delivery price',async()=>{
 const r=replay(fixture.cases[0].records,(d,i)=>{if(i<4)return;const courier=d.shipping_rates[0].shipping_rates.find((r:any)=>r.rate_id===ARSEN_COURIER);courier.name='Kurier';courier.price='1990';if(i>=5){d.totals.total_shipping='1990';d.totals.total_price='27790';}});
 const q=await quoteArsen(basket(),'00-001',r.fetch);assert('quote'in q);assert.equal(q.quote.costGrosze,1990);assert.equal(q.quote.carrier,'Kurier');
});
test('Arsen transport accepts only the reviewed product, postcode and courier; personal details, orders and unrelated routes are forbidden',async()=>{
 let calls=0;const client=new AnonymousShop(ARSEN_ORIGIN,async()=>{calls++;assert.fail('Forbidden request reached HTTP');},AbortSignal.timeout(10000));
 for(const [path,body]of [['/wp-json/wc/store/v1/checkout',{}],['/wp-json/wc/store/v1/cart',{}],['/wp-json/wc/store/v1/cart/add-item',{id:6409,quantity:1}],['/wp-json/wc/store/v1/cart/add-item',{id:6408,quantity:1,email:'x@example.com'}],['/wp-json/wc/store/v1/cart/update-customer',{shipping_address:{country:'PL',postcode:'00-001',city:'Warszawa'}}],['/wp-json/wc/store/v1/cart/select-shipping-rate',{package_id:0,rate_id:'pickup_location:1'}]]as const)await assert.rejects(client.cartJson(path,body),/invalid_cart_route/);
 for(const path of ['/wp-json/wc/store/v1/orders','/wp-json/wc/store/v1/products/6409',source.url+'?add-to-cart=6408','https://other.invalid/'])await assert.rejects(client.text(path));assert.equal(calls,0);
 const over=replay(fixture.productRecords);await assert.rejects(quoteArsen(basket(9),'00-001',over.fetch),/insufficient_stock/);assert.equal(over.calls(),2);
 const changed=replay(fixture.productRecords);await assert.rejects(quoteArsen(basket(1,25799),'00-001',changed.fetch),/price_changed/);assert.equal(changed.calls(),2);
});
test('public project HTTP combines 6 l and 3 l from two rooms into one delivered 9 l bucket',async()=>{
 const r=replay(fixture.cases[0].records),observation={...fixture.observation,observedAt:new Date().toISOString()},service=createRemontService({background:false,initialObservations:[observation],fetchImpl:r.fetch}),app=express();app.use(express.json());app.use(service.router);const server=app.listen(0,'127.0.0.1');await new Promise<void>(resolve=>server.once('listening',resolve));
 try{const response=await fetch('http://127.0.0.1:'+(server.address()as{port:number}).port+'/pricing/project',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jobs:[6,3].map((quantity,i)=>({jobId:'room'+i,materials:[{material:{id:source.id,ean:source.ean,name:source.name,unit:'l',category:'paint'},quantity}]})),options:{store:'Arsen',delivery:{mode:'shipping',postalCode:'00-001',allowSeparateOrders:false}}})});assert.equal(response.status,200);const data=await response.json();assert.equal(data.deliveryComparison.status,'compared');assert.equal(data.deliveryComparison.best.totalGrosze,25800);assert.equal(data.deliveryComparison.best.deliveryGrosze,0);assert.equal(data.consolidated.savingsGrosze,25800);assert.equal(data.deliveryComparison.best.stores[0].lines[0].packages[0].count,1);assert.equal(data.deliveryComparison.best.stores[0].lines[0].product.imageUrl,source.imageUrl);assert.equal(r.calls(),7);
 }finally{service.close();await new Promise<void>(resolve=>server.close(()=>resolve()));}
});
