import assert from 'node:assert/strict';
import {test} from 'node:test';
import express from 'express';
import fixture from './fixtures/elmas-paper-20261211.json' with {type:'json'};
import {ELMAS_PAPER,ELMAS_TAPE,ELMAS_TAPE_75} from '../src/lib/elmas-source';
import {parseRetailPage} from '../src/lib/retail-pages';
import {readElmasProduct,readElmasNativeCard} from '../src/lib/elmas-product';
import {quoteElmas} from '../src/lib/elmas-delivery';
import {createRemontService} from '../src/shared-backend';
import {cleanHtml,htmlElements,htmlText} from '../src/lib/retail-microdata';
import type {DeliveredStoreBasket} from '../../../lib/pricing-service/src/delivery';

type Row=(typeof fixture.records)[number];
const card=fixture.records.find(r=>r.context==='card:'+ELMAS_PAPER.id)!.response as string;
const order=(name:string)=>structuredClone(fixture.results.find(r=>r.name===name)!.order) as DeliveredStoreBasket;
function replay(name:string,mutate?:(value:any,row:Row)=>any){
  const rows=fixture.records.filter(r=>r.context===name);let cursor=0;
  const fetcher:typeof fetch=async(input,init)=>{
    const row=rows[cursor++];assert.ok(row,'unexpected request');assert.equal(String(input),row.url);assert.equal(init?.method??'GET',row.method);
    assert.deepEqual(init?.body?JSON.parse(String(init.body)):null,row.body);assert.equal(new Headers(init?.headers).has('authorization'),false);
    const value=structuredClone(row.response),response=mutate?mutate(value,row):value;
    return new Response(typeof response==='string'?response:JSON.stringify(response),{status:row.status,headers:{'Content-Type':typeof response==='string'?'text/html':'application/json'}});
  };return{fetcher,complete:()=>assert.equal(cursor,rows.length)};
}

test('paper tape card confirms one 75 m roll, its own barcode/photo, stock and gross price',()=>{
  const observation=parseRetailPage(card,ELMAS_PAPER,new Date());
  assert.equal(observation.ean,'5907651699933');assert.equal(observation.priceGrosze,2900);assert.equal(observation.stockPackages,40);
  assert.equal(observation.imageUrl,ELMAS_PAPER.imageUrl);assert.equal(observation.availability,'in_stock');
  for(const patch of [{packageSize:1500},{minimumPackages:20},{packageSize:30},{ean:ELMAS_TAPE.ean},{imageUrl:ELMAS_TAPE.imageUrl}])assert.throws(()=>readElmasProduct(card,{...ELMAS_PAPER,...patch}));
  const descriptions=htmlElements(cleanHtml(card),a=>a.class?.split(/\s+/).includes('product-description'));assert.equal(descriptions.length,1);
  for(const [from,to]of [['Długość 75 m','Długość 30 m'],['Szerokość 50 mm','Szerokość 75 mm']]as const){const description=htmlText(descriptions[0]);assert(description.includes(from));const changed=card.replace(descriptions[0],'<div class="product-description">'+description.replaceAll(from,to)+'</div>');assert.throws(()=>readElmasProduct(changed,ELMAS_PAPER),/product_package_not_confirmed/);}
});

test('actual paper and mixed acoustic-paper baskets have one confirmed courier fee; seven rolls have verified free delivery',async()=>{
  for(const [name,shipping,total]of [['paper:1',5000,7900],['paper:7',0,20300],['mixed:1+1+1',5000,13389]]as const){
    const network=replay(name),basket=order(name),result=await quoteElmas(basket,network.fetcher);network.complete();assert.ok('quote'in result);
    assert.equal(result.quote.costGrosze,shipping);assert.equal(result.quote.carrier,'InPost Kurier');assert.equal(result.quote.payment,'Przelewy24');
    assert.equal(result.quote.basis,'retailer_basket_national');assert.equal(result.quote.destinationScope,'PL');assert.equal(result.quote.postalCode,undefined);
    assert.equal(basket.materialsGrosze+result.quote.costGrosze,total);assert.equal(Date.parse(result.quote.expiresAt)-Date.parse(result.quote.checkedAt),600000);
  }
});

test('native paper-cart metadata preserves omitted weight and its actual category, without borrowing acoustic-roll data',()=>{
  const requests=fixture.records.filter(r=>r.context==='paper:1'&&r.method==='POST').map(r=>r.body as any);assert.equal(requests.length,2);
  for(const request of requests){const line=request.basket[0];assert.equal(line.quantity,1);assert.equal(line.product.mainCategory,'Ściany i elewacje');assert(!Object.hasOwn(line.product,'weight'));assert.deepEqual(line.product.vars,{'5e70dce30acac12465cf0ee1':'none'});}
  const native=fixture.records.find(r=>r.context==='paper:1'&&r.url.includes('/api/public/p/'))!.response as any;
  for(const mutate of [(p:any)=>p.variants[0].weight=0,(p:any)=>p.variants[0].weight=0.3,(p:any)=>p.mainCategory.name='Taśmy montażowe',(p:any)=>p.manufacturer.name='Criss']){const p=structuredClone(native);mutate(p);assert.throws(()=>readElmasNativeCard(p,ELMAS_PAPER));}
});

test('changed paper price or stock prevents calculating delivery for a partially valid mixed basket',async()=>{
  for(const mutate of [(p:any)=>p.variants[0].count=0,(p:any)=>p.price.discountBrutto=28.99,(p:any)=>p.preorder=true]){
    let posts=0;const network=replay('mixed:1+1+1',(value,row)=>{if(row.method==='POST')posts++;if(row.url.includes('/api/public/p/'+ELMAS_PAPER.retailerSku))mutate(value);return value;});
    await assert.rejects(quoteElmas(order('mixed:1+1+1'),network.fetcher));assert.equal(posts,0);
  }
});

test('an unavailable home courier or changed selected delivery cannot turn into free paper-tape delivery',async()=>{
  for(const mutate of [(v:any)=>v.deliveryOptions=v.deliveryOptions.filter((d:any)=>d.name!=='InPost Kurier'),(v:any)=>v.selectedDelivery.price=0]){
    const network=replay('paper:1',(value,row)=>{if(row.method==='POST'&&(row.body as any).selectedDeliveryId!==undefined)mutate(value);return value;});
    await assert.rejects(quoteElmas(order('paper:1'),network.fetcher),/no_home_delivery|basket_not_confirmed/);
  }
});

test('Express combines paper demand from two rooms into one 75 m roll and quotes all three tape types together',async()=>{
  const sources=[ELMAS_PAPER,ELMAS_TAPE,ELMAS_TAPE_75],network=replay('mixed:1+1+1');
  const observations=sources.map(s=>parseRetailPage(fixture.records.find(r=>r.context==='card:'+s.id)!.response as string,s,new Date()));
  const service=createRemontService({background:false,initialObservations:observations,fetchImpl:network.fetcher}),app=express();app.use(express.json());app.use(service.router);
  const server=app.listen(0,'127.0.0.1');await new Promise<void>(resolve=>server.once('listening',resolve));
  const item=(s:typeof ELMAS_PAPER,quantity:number)=>({material:{id:s.id,ean:s.ean,name:s.name,unit:s.unit,category:s.category},quantity});
  try{
    const r=await fetch('http://127.0.0.1:'+(server.address()as{port:number}).port+'/pricing/project',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jobs:[{jobId:'paper-room1',materials:[item(ELMAS_PAPER,35),item(ELMAS_TAPE,30)]},{jobId:'paper-room2',materials:[item(ELMAS_PAPER,40),item(ELMAS_TAPE_75,30)]}],options:{store:'Elmas',delivery:{mode:'shipping',postalCode:'30-001',allowSeparateOrders:false}}})});
    assert.equal(r.status,200);const data=await r.json();assert.equal(data.deliveryComparison.status,'compared');const best=data.deliveryComparison.best;
    assert.equal(best.totalGrosze,13389);assert.equal(best.deliveryGrosze,5000);assert.equal(best.stores.length,1);assert.equal(best.stores[0].lines.length,3);
    const paper=best.stores[0].lines.find((l:any)=>l.product.id==='remont-'+ELMAS_PAPER.ean);assert.equal(paper.packages[0].count,1);assert.equal(paper.packages[0].packageSize,75);assert.equal(paper.product.imageUrl,ELMAS_PAPER.imageUrl);
    assert.equal(data.stages[0].lines[0].quantity,35);assert.equal(data.stages[1].lines[0].quantity,40);network.complete();
  }finally{service.close();await new Promise<void>(resolve=>server.close(()=>resolve()));}
});
