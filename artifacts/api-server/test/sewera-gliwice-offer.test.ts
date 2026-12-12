import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import express from 'express';
import {RETAIL_SOURCES} from '../src/lib/retail-catalog';
import {readRetailSource,parseRetailPage} from '../src/lib/retail-pages';
import {isReviewedSeweraDispatchSource} from '../src/lib/retail-sku';
import {createRemontService} from '../src/shared-backend';

const source=RETAIL_SOURCES.find(s=>s.id==='sewera-rigips-hanger-es6075-gliwice')!;
const original=RETAIL_SOURCES.find(s=>s.id==='sewera-rigips-hanger-es6075')!;
const fixture=JSON.parse(readFileSync(new URL('./fixtures/sewera-es75-gliwice-20261212.json',import.meta.url),'utf8'));
const zero=JSON.parse(readFileSync(new URL('./fixtures/sewera-branch-zero-20261212.json',import.meta.url),'utf8'));
const response=(body:string,cookie?:string)=>new Response(body,{headers:{'Content-Type':'text/html',...(cookie?{'Set-Cookie':cookie}:{})}});
const fetcher=(async(input:any,init:any)=>{
 if(init?.method==='POST'){
  assert.equal(String(input),'https://sklep.sewera.pl/ajax/ax_execute.php?operation=setDepartment');
  const branch=new URLSearchParams(init.body).get('department');assert(['1','3'].includes(branch!));
  return response(branch!,'session=branch'+branch+'; Path=/; Secure');
 }
 assert.equal(String(input),source.url);
 const cookie=new Headers(init?.headers).get('Cookie');assert(['session=branch1','session=branch3'].includes(cookie!));
 return response(cookie==='session=branch3'?fixture.html:zero.html);
}) as typeof fetch;

test('Gliwice is a separate exact branch offer; existing Katowice identity stays unchanged',()=>{
 assert.equal(original.dispatchDepartment?.id,'1');assert.equal(isReviewedSeweraDispatchSource(source),true);
 for(const change of [{dispatchDepartment:{id:'1',name:'Katowice'}},{dispatchDepartment:{id:'3',name:'Sosnowiec'}},{packageSize:100},{retailUnit:'OPA' as const},{ean:'5905637101081'},{unit:'m'}])assert.equal(isReviewedSeweraDispatchSource({...source,...change}),false);
 const row=parseRetailPage(fixture.html,source,new Date());assert.equal(row.ean,original.ean);assert.equal(row.priceGrosze,138);assert.equal(row.availability,'in_stock');assert.match(row.imageUrl!,/6075/);
});

test('the same product URL is independently checked in Gliwice and empty Katowice sessions',async()=>{
 const results=await Promise.allSettled([readRetailSource(original,fetcher),readRetailSource(source,fetcher)]);
 assert.equal(results[0].status,'rejected');if(results[0].status==='rejected')assert.match(results[0].reason.message,/retailer_out_of_stock/);
 assert.equal(results[1].status,'fulfilled');if(results[1].status==='fulfilled')assert.equal(results[1].value.sourceId,source.id);
});

test('whole-basket refresh can use the confirmed alternative branch without inventing a delivery charge',async()=>{
 const historical=JSON.parse(readFileSync(new URL('./fixtures/rigips-hangers.json',import.meta.url),'utf8')).find((p:{ean:string})=>p.ean===source.ean);
 let quotes=0;
 const service=createRemontService({background:false,initialObservations:[parseRetailPage(historical.html,original,new Date())],fetchImpl:fetcher,basketQuoter:async order=>{
  quotes++;assert.equal(order.lines[0].packages[0].offerId,source.id);assert.equal(order.materialsGrosze,138);
  return {reason:'retailer_transport_quote_required'};
 }});
 const app=express();app.use(express.json());app.use(service.router);const server=app.listen(0,'127.0.0.1');await new Promise<void>(r=>server.once('listening',r));
 try{
  const r=await fetch('http://127.0.0.1:'+(server.address() as {port:number}).port+'/pricing/project',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jobs:[{jobId:'additional-materials',materials:[{material:{id:original.id,name:source.name,ean:source.ean,category:source.category,unit:source.unit},quantity:1}]}],options:{store:'Sewera',refreshPrices:true,delivery:{mode:'shipping',postalCode:'00-001'}}})});
  assert.equal(r.status,200);const body=await r.json();
  assert.deepEqual(body.priceRefresh.confirmedOfferIds,[source.id]);assert.deepEqual(body.priceRefresh.failedOfferIds,[original.id]);
  assert.equal(body.stages[0].lines[0].resolved,true);assert.equal(body.deliveryComparison.missingProductCount,0);assert.equal(body.materialsTotalGrosze,138);
  assert.equal(body.deliveryComparison.best,null);assert(quotes>0);
 }finally{service.close();await new Promise<void>(r=>server.close(()=>r()));}
});
