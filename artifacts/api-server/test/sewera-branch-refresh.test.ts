import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import express from 'express';
import {readRetailSource,parseRetailPage,type RetailSource} from '../src/lib/retail-pages';
import {RETAIL_SOURCES} from '../src/lib/retail-catalog';
import {createRemontService} from '../src/shared-backend';

const zero=JSON.parse(readFileSync(new URL('./fixtures/sewera-branch-zero-20261212.json',import.meta.url),'utf8'));
const historical=JSON.parse(readFileSync(new URL('./fixtures/rigips-hangers.json',import.meta.url),'utf8')) as {ean:string;branch:string;html:string}[];
const sources=['sewera-rigips-hanger-es6075','sewera-rigips-hanger-es60125'].map(id=>RETAIL_SOURCES.find(s=>s.id===id)!);
const page=(source:RetailSource)=>`<a class="b2cCSS-select-dept">${source.dispatchDepartment!.name}</a>`+historical.find(p=>p.ean===source.ean)!.html;
const response=(body:string,cookie?:string)=>new Response(body,{headers:{'Content-Type':'text/html',...(cookie?{'Set-Cookie':cookie}:{})}});

test('refresh rejects actual zero branch stock despite positive aggregate structured data',async()=>{
 const calls:string[]=[];
 const fetcher=(async(input:any,init:any)=>{
  const url=String(input);calls.push(url);
  if(init?.method==='POST'){
   assert.equal(url,'https://sklep.sewera.pl/ajax/ax_execute.php?operation=setDepartment');
   assert.equal(String(init.body),'model=department&department=1');
   return response('1','session=katowice; Path=/; Secure');
  }
  assert.equal(new Headers(init?.headers).get('Cookie'),'session=katowice');
  assert.equal(url,sources[0].url);return response(zero.html);
 }) as typeof fetch;
 assert.match(zero.html,/schema.org\/InStock/);
 await assert.rejects(readRetailSource(sources[0],fetcher),/retailer_out_of_stock/);
 assert.equal(calls.length,2,'A failed branch must not retry the aggregate product page');
});

test('parallel refreshes preserve separate branch sessions and exact identities',async()=>{
 const calls:{url:string;cookie:string|null}[]=[];
 const fetcher=(async(input:any,init:any)=>{
  const url=String(input),cookie=new Headers(init?.headers).get('Cookie');calls.push({url,cookie});
  if(init?.method==='POST'){
   assert.ok(!cookie);const branch=new URLSearchParams(init.body).get('department');
   assert(['1','2'].includes(branch!));await new Promise(resolve=>setTimeout(resolve,branch==='1'?10:1));
   return response(branch!,'session=branch'+branch+'; Path=/; Secure');
  }
  const source=sources.find(s=>s.url===url)!;assert(source);
  assert.equal(cookie,'session=branch'+source.dispatchDepartment!.id);
  return response(page(source));
 }) as typeof fetch;
 const observations=await Promise.all(sources.map(source=>readRetailSource(source,fetcher)));
 assert.deepEqual(observations.map(o=>o.ean),['5905637101074','5905637101081']);
 assert.deepEqual(observations.map(o=>o.priceGrosze),[138,175]);
 assert.equal(calls.length,4);
});

test('failed or ambiguous branch confirmation never reads an aggregate fallback',async()=>{
 for(const variant of ['wrong-ack','network','wrong-label','missing-label','duplicate-label']){
  let calls=0;
  const fetcher=(async(_input:any,init:any)=>{
   calls++;
   if(init?.method==='POST'){
    if(variant==='network')throw Error('offline');
    return response(variant==='wrong-ack'?'2':'1','session=branch1; Path=/; Secure');
   }
   const card=historical.find(p=>p.ean===sources[0].ean)!.html;
   const label='<a class="b2cCSS-select-dept">Katowice</a>';
   return response((variant==='wrong-label'?label.replace('Katowice','Sosnowiec'):variant==='duplicate-label'?label+label:'')+card);
  }) as typeof fetch;
  await assert.rejects(readRetailSource(sources[0],fetcher),variant==='network'?/offline/:/dispatch_department_not_confirmed/);
  assert.equal(calls,['wrong-ack','network'].includes(variant)?1:2,variant);
 }
});

test('unreviewed dispatch changes are rejected before contacting the shop',async()=>{
 let calls=0;const fetcher=(async()=>{calls++;throw Error('unexpected network');}) as typeof fetch;
 for(const change of [{dispatchDepartment:{id:'2',name:'Sosnowiec'}},{ean:'5905637101081'},{packageSize:100},{url:sources[1].url}]){
  await assert.rejects(readRetailSource({...sources[0],...change},fetcher),/dispatch_department_not_confirmed/);
 }
 assert.equal(calls,0);
});

test('whole-basket refresh withdraws an earlier aggregate offer when its dispatch branch is empty',async()=>{
 const source=sources[0],initial=parseRetailPage(page(source),source,new Date());
 let reads=0,quotes=0;
 const service=createRemontService({background:false,initialObservations:[initial],fetchImpl:async(input,init)=>{
  reads++;
  if(init?.method==='POST'){
   assert.equal(String(input),'https://sklep.sewera.pl/ajax/ax_execute.php?operation=setDepartment');
   const branch=new URLSearchParams(init.body as string).get('department');assert(['1','3'].includes(branch!));
   return response(branch!,'session=branch'+branch+'; Path=/; Secure');
  }
  // Controlled zero stock in the additional reviewed branch as well.
  assert.equal(String(input),source.url);return response(new Headers(init?.headers).get('Cookie')==='session=branch3'?zero.html.replaceAll('Katowice','Gliwice'):zero.html);
 },basketQuoter:async()=>{quotes++;throw Error('An unavailable product cannot get a delivered total');}});
 const app=express();app.use(express.json());app.use(service.router);const server=app.listen(0,'127.0.0.1');
 await new Promise<void>(resolve=>server.once('listening',resolve));
 try{
  const r=await fetch('http://127.0.0.1:'+(server.address() as {port:number}).port+'/pricing/project',{
   method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jobs:[{jobId:'additional-materials',materials:[{
    material:{id:source.id,name:source.name,ean:source.ean,category:source.category,unit:source.unit},quantity:1,
   }]}],options:{store:'Sewera',refreshPrices:true,delivery:{mode:'shipping',postalCode:'00-001'}}}),
  });
  assert.equal(r.status,200);const body=await r.json();
  assert.deepEqual(body.priceRefresh.confirmedOfferIds,[]);assert.ok(body.priceRefresh.failedOfferIds.includes(source.id));
  assert.equal(body.deliveryComparison.missingProductCount,1);assert.equal(body.deliveryComparison.best,null);
  assert.equal(body.stages[0].lines[0].resolved,false);assert.equal(body.stages[0].lines[0].cheapestOffer,undefined);
  assert.equal(reads,4);assert.equal(quotes,0);
 }finally{service.close();await new Promise<void>(resolve=>server.close(()=>resolve()));}
});
