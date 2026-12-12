import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,realpathSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname,basename} from 'node:path';
import express from 'express';
import {createRemontService,type SharedPricingOptions} from '../src/shared-backend';
import {RETAIL_SOURCES} from '../src/lib/retail-catalog';
import {parseRetailPage} from '../src/lib/retail-pages';
import {isMissingOffer,unresolvedReasonKey} from '../../mobile/features/pricing/unresolvedReason';

const source=RETAIL_SOURCES.find(s=>s.id==='sewera-rigips-hanger-es6075')!;
const positive=JSON.parse(readFileSync(new URL('./fixtures/rigips-hangers.json',import.meta.url),'utf8')).find((p:{ean:string})=>p.ean===source.ean).html;
const zero=JSON.parse(readFileSync(new URL('./fixtures/sewera-branch-zero-20261212.json',import.meta.url),'utf8')).html;
const job={jobId:'additional-materials',materials:[{material:{id:source.id,name:source.name,ean:source.ean,category:source.category,unit:source.unit},quantity:1}]};
async function host(options:SharedPricingOptions,run:(base:string)=>Promise<void>){
 let checkoutCalls=0;
 const service=createRemontService({...options,background:false,basketQuoter:async()=>{checkoutCalls++;throw Error('Missing offers must never request checkout');}});
 const app=express();app.use(express.json());app.use(service.router);const server=app.listen(0,'127.0.0.1');await new Promise<void>(r=>server.once('listening',r));
 try{await run('http://127.0.0.1:'+(server.address() as {port:number}).port);assert.equal(checkoutCalls,0);}finally{service.close();await new Promise<void>(r=>server.close(()=>r()));}
}
async function quote(base:string,refreshPrices=false,requestJob=job){
 const response=await fetch(base+'/pricing/project',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jobs:[requestJob],options:{refreshPrices,delivery:{mode:'shipping',postalCode:'00-001'}}})});
 assert.equal(response.status,200);return response.json();
}
function missingOffer(body:any){
 const line=body.stages[0].lines[0];assert.equal(line.resolved,false);assert.equal(line.reason,'no-offer');
 assert.equal(isMissingOffer(line.reason),true);assert.equal(unresolvedReasonKey(line.reason),'cmp.CostEstimate.reason.no_offer');
 assert.equal(line.lineCostGrosze,0);assert.equal(line.cheapestOffer,undefined);assert.equal(body.materialsTotalGrosze,0);
 assert.equal(body.deliveryComparison.best,null);assert.equal(body.deliveryComparison.missingProductCount,1);
 assert.equal(body.coverage.products,0);assert.equal(body.coverage.offers,0);
}

test('withdrawing a verified offer preserves product identity and the missing-offer message after restart',async()=>{
 const tempRoot=realpathSync(tmpdir()),directory=mkdtempSync(join(tempRoot,'remont-known-product-')),cachePath=join(directory,'cache.json');
 let reads=0;
 try{
  await host({cachePath,initialObservations:[parseRetailPage(positive,source,new Date())],fetchImpl:async(input,init)=>{
   reads++;if(init?.method==='POST'){assert.equal(String(input),'https://sklep.sewera.pl/ajax/ax_execute.php?operation=setDepartment');const branch=new URLSearchParams(init.body as string).get('department');assert(['1','3'].includes(branch!));return new Response(branch,{headers:{'Set-Cookie':'session=branch'+branch+'; Path=/; Secure'}});}
   // Controlled empty stock in both reviewed branches; this is not a new retail observation.
   assert.equal(String(input),source.url);const gliwice=new Headers(init?.headers).get('Cookie')==='session=branch3';return new Response(gliwice?zero.replaceAll('Katowice','Gliwice'):zero);
  }},async base=>{
   const body=await quote(base,true);missingOffer(body);assert.deepEqual(body.priceRefresh.confirmedOfferIds,[]);assert.deepEqual(body.priceRefresh.failedOfferIds,[source.id,'sewera-rigips-hanger-es6075-gliwice']);
   const availability=await(await fetch(base+'/pricing/catalog-availability')).json();assert.deepEqual(availability.products,[]);
   const history=await(await fetch(base+'/pricing/history?ean='+source.ean)).json();assert.equal(history.stats.current,null);assert.equal(history.history.length,1);
  });
  assert.equal(reads,4);
  await host({cachePath,fetchImpl:async()=>{throw Error('A cached read must not contact the retailer');}},async base=>missingOffer(await quote(base)));
 }finally{const actual=realpathSync(directory);assert.equal(dirname(actual),tempRoot);assert(basename(actual).startsWith('remont-known-product-'));rmSync(actual,{recursive:true,force:true});}
});

test('an expired retailer price retains known product identity without making its old price payable',async()=>{
 const observation={...parseRetailPage(positive,source,new Date()),validUntil:'2000-01-01'};
 await host({initialObservations:[observation]},async base=>missingOffer(await quote(base)));
});

test('a genuinely unknown product still returns no-product',async()=>{
 await host({initialObservations:[parseRetailPage(positive,source,new Date())]},async base=>{
  const unknown={jobId:'additional-materials',materials:[{material:{id:'unknown',name:'Brak takiego materiału',ean:'9999999999999',category:'drywall-accessory',unit:'szt'},quantity:1}]};
  const body=await quote(base,false,unknown);assert.equal(body.stages[0].lines[0].reason,'no-product');assert.equal(body.deliveryComparison.best,null);assert.equal(body.deliveryComparison.missingProductCount,1);
 });
});

test('a live package keeps its metadata when an earlier source for the same article has expired',async()=>{
 const sources=['sewera-klingspor-pl28c-p60-sheet','matiw-klingspor-pl28c-p60-50'].map(id=>RETAIL_SOURCES.find(s=>s.id===id)!);
 // Synthetic observations exercise metadata precedence; these are not live shop prices.
 const initialObservations=sources.map((s,index)=>({sourceId:s.id,ean:s.ean,name:s.name,imageUrl:s.imageUrl??null,sourceUrl:s.url,currency:'PLN' as const,availability:'in_stock' as const,priceGrosze:index?5000:100,observedAt:new Date().toISOString(),evidenceSha256:'a'.repeat(64),...(index?{}:{validUntil:'2000-01-01'})}));
 await host({initialObservations},async base=>{
  const active=sources[1];const response=await fetch(base+'/pricing/stage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({job:{jobId:'additional-materials',materials:[{material:{id:active.id,name:active.name,ean:active.ean,category:active.category,unit:active.unit},quantity:1}]}})});
  assert.equal(response.status,200);const body=await response.json(),line=body.lines[0];assert.equal(line.resolved,true);
  assert.equal(line.product.name,active.name);assert.equal(Number(line.product.packageSize),50);
  assert.equal(line.offers.length,1);assert.equal(line.offers[0].store,'Matiw');assert.equal(line.lineCostGrosze,5000);
 });
});
