import assert from 'node:assert/strict';
import {test} from 'node:test';
import express from 'express';
import fixture from './fixtures/bat-short-cables-20261212.json' with {type:'json'};
import alternative from './fixtures/bat-25m-3x25-20261212.json' with {type:'json'};
import {BAT_SOURCES} from '../src/lib/bat-sources';
import {parseRetailPage,readRetailSource} from '../src/lib/retail-pages';
import {createRemontService} from '../src/shared-backend';

const cards=[...fixture.cards,...alternative.cards].map(card=>{
  const source=BAT_SOURCES.find(s=>s.id===card.sourceId);assert(source);return{...card,source};
});

test('one remaining 3x2.5/25m roll covers both rooms together, but cannot cover 26m or another conductor',async()=>{
  const card=cards.find(c=>c.source.id==='bat-aks-ydyp-3x25-25m')!;
  const observation=parseRetailPage(card.html,card.source,new Date());
  const service=createRemontService({background:false,initialObservations:[observation],fetchImpl:async()=>{assert.fail('Unconfirmed shipping must not start checkout');}});
  const app=express();app.use(express.json());app.use(service.router);
  const server=app.listen(0,'127.0.0.1');await new Promise<void>(resolve=>server.once('listening',resolve));
  const item=(quantity:number,ean=card.source.ean)=>({material:{id:'wire-3x25',name:card.source.name,ean,unit:'mb',category:'wire'},quantity});
  const request=async(second:number,ean=card.source.ean)=>{
    const r=await fetch('http://127.0.0.1:'+(server.address()as{port:number}).port+'/pricing/project',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({jobs:[{jobId:'room1',materials:[item(12,ean)]},{jobId:'room2',materials:[item(second,ean)]}],options:{store:'BAT',delivery:{mode:'shipping',postalCode:'00-001',allowSeparateOrders:false}}}),
    });assert.equal(r.status,200);return r.json();
  };
  try{
    const data=await request(13),line=data.consolidated.lines[0];
    assert.equal(data.consolidated.consolidatedTotalGrosze,19900);
    assert.equal(line.product.ean,'5904617578721');assert.equal(line.packagesNeeded,1);assert.equal(line.totalQuantity,25);assert.equal(line.packageSize,25);
    assert.equal(data.deliveryComparison.best,null);assert.equal(data.deliveryComparison.status,'needs_delivery_costs');
    for(const result of [await request(14),await request(13,'5904617578769')]){
      assert.equal(result.deliveryComparison.best,null);
      assert(result.stages.some((s:any)=>s.lines.some((l:any)=>!l.resolved))||result.consolidated.lines.some((l:any)=>!l.resolved));
    }
  }finally{service.close();await new Promise<void>(resolve=>server.close(()=>resolve()));}
});
const replace=(html:string,from:string,to:string)=>{assert(html.includes(from),from);return html.replaceAll(from,to);};

test('real BAT short-roll cards supply whole-pack gross prices and finite stock',async()=>{
  for(const card of cards){
    let calls=0;
    const observed=await readRetailSource(card.source,async(input,init)=>{
      calls++;assert.equal(String(input),card.url);assert.equal(init?.method??'GET','GET');
      return new Response(card.html,{headers:{'content-type':'text/html'}});
    });
    assert.equal(calls,1);assert.equal(observed.ean,card.observation.ean);
    assert.equal(observed.priceGrosze,card.observation.priceGrosze);
    assert.equal(observed.stockPackages,card.observation.stockPackages);
    assert.equal(observed.imageUrl,card.observation.imageUrl);
  }
});

test('short rolls cannot become metres, 50m packs, other EANs or another native purchase item',async()=>{
  for(const {source} of cards){
    for(const patch of [{packageSize:1},{packageSize:50},{ean:'5904617578752'},{unit:'szt'},{apiPurchaseUnit:'mb'},
      {productUuid:'99f694419b094fd8ae1c68caa2bd887f'},{retailerSku:'777095'},{minimumPackages:2},{purchaseMultiple:2},
      {variant:['3x1.5','50m']},{format:'jsonld'},{imageUrl:'https://bat.pl/media/unreviewed.webp'}]){
      await assert.rejects(readRetailSource({...source,...patch},async()=>{assert.fail('Unreviewed source must fail before HTTP');}),/product_package_not_confirmed/);
    }
  }
});

test('5m offer uses the exact ABUD card photograph instead of BAT image named 3x2.5/100m',()=>{
  const card=cards.find(c=>c.source.packageSize===5)!;
  assert.match(card.html,/3x2\.5mm2-100mb/);
  const observed=parseRetailPage(card.html,card.source,new Date());
  assert.match(observed.imageUrl!,/3x1-5mm2-YDYP-5m.*65373_1\.webp$/);
  assert.throws(()=>parseRetailPage(card.html,{...card.source,imageUrl:undefined},new Date()),/product_package_not_confirmed/);
});

test('short-roll cards reject exhausted stock, changed units and mismatched gross prices',()=>{
  for(const card of cards){
    const stock=String(card.observation.stockPackages),source=card.source;
    for(const [from,to] of [[source.ean,'5904617578752'],['zł / szt.','zł / mb'],['content="PLN"','content="EUR"'],
      ['Cena zawiera','Cena nie zawiera'],['data-stock="'+stock+'"','data-stock="0"'],
      ['max="'+stock+'"','max="999"'],['data-min-purchase="1"','data-min-purchase="2"'],
      ['class="btn btn-buy"','disabled class="btn btn-buy"'],['/checkout/line-item/add','/account/register']]){
      assert.throws(()=>parseRetailPage(replace(card.html,from,to),source,new Date()));
    }
  }
});

test('two rooms share short rolls, keep factory lengths separate and never treat unknown freight as free',async()=>{
  const observations=cards.map(c=>parseRetailPage(c.html,c.source,new Date()));
  const service=createRemontService({background:false,initialObservations:observations,fetchImpl:async()=>{assert.fail('No account, address or order action');}});
  const app=express();app.use(express.json());app.use(service.router);
  const server=app.listen(0,'127.0.0.1');await new Promise<void>(resolve=>server.once('listening',resolve));
  const item=(length:number,quantity:number)=>{const s=cards.find(c=>c.source.packageSize===length)!.source;return{material:{id:s.id,ean:s.ean,name:s.name,unit:'mb',category:'wire'},quantity};};
  const request=async(second:number)=>{
    const response=await fetch('http://127.0.0.1:'+(server.address()as{port:number}).port+'/pricing/project',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({jobs:[{jobId:'room1',materials:[item(25,10),item(5,2)]},{jobId:'room2',materials:[item(25,15),item(5,second)]}],options:{store:'BAT',delivery:{mode:'shipping',postalCode:'30-001',allowSeparateOrders:false}}}),
    });assert.equal(response.status,200);return response.json();
  };
  try{
    const data=await request(3);
    assert.equal(data.materialsTotalGrosze,33780);assert.equal(data.consolidated.consolidatedTotalGrosze,16890);
    assert.equal(data.consolidated.savingsGrosze,16890);assert.equal(data.consolidated.lines.length,2);
    for(const line of data.consolidated.lines){assert.equal(line.packagesNeeded,1);assert.equal(line.totalQuantity,line.packageSize);}
    assert.equal(data.deliveryComparison.status,'needs_delivery_costs');assert.equal(data.deliveryComparison.best,null);
    const rounded=await request(4);assert.equal(rounded.consolidated.consolidatedTotalGrosze,19880);
    assert.equal(rounded.consolidated.lines.find((l:any)=>l.packageSize===5).packagesNeeded,2);
    const over=await request(26);assert.equal(over.deliveryComparison.best,null);
    assert(over.stages.some((s:any)=>s.lines.some((l:any)=>!l.resolved)));
  }finally{service.close();await new Promise<void>(resolve=>server.close(()=>resolve()));}
});
