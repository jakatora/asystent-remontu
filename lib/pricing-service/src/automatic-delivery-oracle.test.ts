import assert from 'node:assert/strict';
import {test} from 'node:test';
import type {Database,Product,ProductOffer} from '@workspace/db/repositories';
import {estimateStageCost} from './estimate';
import {compareAutomaticDelivery} from './automatic-delivery';
import type {BasketQuoter,DeliveredStoreBasket} from './delivery';

// Controlled prices/tariffs are deliberately independent of the allocation
// implementation. They are never merchant evidence or production observations.
const stores=['A','B','C'];
const price=(seed:number,item:number,store:number)=>50+((seed*19+item*71+store*43+seed*item*(store+1)*17)%351);
const fee=(seed:number,store:number,mask:number,materials:number)=>materials>=800+seed%5*150?0:100+(seed*37+store*79+mask*53)%800;
const key=(order:DeliveredStoreBasket)=>order.store+':'+order.lines.map(line=>line.product.id).sort().join(',');

async function inputs(seed:number,fixedCount:number,variableCount=4){
  const stages=[];
  for(let item=0;item<variableCount+fixedCount;item++){
    const product={id:'p'+item,name:'Controlled product '+item,category:'test',packageSize:'1',packageUnit:'szt',imageUrl:null} as Product;
    const sellers=item<variableCount?stores:['Mandatory'];
    const offers=sellers.map((store,index)=>({id:store+'-'+item,productId:product.id,store,price:((item<variableCount?price(seed,item,index):100)/100).toFixed(2),promoPrice:null,packageSize:'1',unit:'szt',source:'observed-store-page',availability:'in_stock',fetchedAt:new Date(),productUrl:'https://example.org/'+store+'/'+item} as ProductOffer));
    stages.push(await estimateStageCost({} as Database,[{query:{normalizedName:product.name,category:'test'},quantity:1,unit:'szt'}],{},{findProductByCode:async()=>product,findProductByNameAndCategory:async()=>product,listOffers:async()=>offers}));
  }
  return stages;
}
function native(seed:number,calls:string[],variableCount=4):BasketQuoter{return async(order,postcode)=>{
  assert.equal(postcode,'30-001');calls.push(key(order));
  const mask=order.lines.map(line=>Number(line.product.id.slice(1))).filter(i=>i<variableCount).reduce((n,i)=>n|(1<<i),0);
  return{quote:{costGrosze:order.store==='Mandatory'?500:fee(seed,stores.indexOf(order.store),mask,order.materialsGrosze),carrier:'Controlled tariff',payment:'Prepaid',checkedAt:new Date().toISOString(),expiresAt:new Date(Date.now()+600000).toISOString(),sourceUrl:'https://example.org/cart',destinationScope:'postal_code',postalCode:postcode,basis:'retailer_basket_postcode',evidenceSha256:'a'.repeat(64)}};
};}
// Enumerate 3^4 assignments directly, with no production grouping, package
// optimiser, candidate generator, quote ranking or recombination helper.
function exhaustiveTotal(seed:number,fixedCount:number){
  let best=Infinity;
  for(let assignment=0;assignment<81;assignment++){
    let remaining=assignment;const materials=[0,0,0],masks=[0,0,0];
    for(let item=0;item<4;item++){const store=remaining%3;remaining=Math.floor(remaining/3);materials[store]+=price(seed,item,store);masks[store]|=1<<item;}
    const total=materials.reduce((sum,cost,store)=>sum+(masks[store]?cost+fee(seed,store,masks[store],cost):0),fixedCount?fixedCount*100+500:0);
    best=Math.min(best,total);
  }
  return best;
}

test('21-product cart keeps exact delivery alternatives when 17 lines have a forced seller',async()=>{
  const stages=await inputs(9,17),before=JSON.stringify(stages),calls:string[]=[];
  const result=await compareAutomaticDelivery(stages,{mode:'shipping',postalCode:'30-001'},native(9,calls));
  assert.equal(exhaustiveTotal(9,17),3280);
  assert.equal(result.best!.totalGrosze,3280); // Former bounded path returned 3452.
  assert.ok(!result.searchLimited);assert.equal(result.status,'compared');
  assert.deepEqual(result.best!.stores.map(key),['A:p0,p3','C:p1,p2','Mandatory:p10,p11,p12,p13,p14,p15,p16,p17,p18,p19,p20,p4,p5,p6,p7,p8,p9']);
  assert.ok(calls.includes('A:p0,p3')&&calls.includes('C:p1,p2'));
  assert.ok(calls.length<=80);assert.equal(new Set(calls).size,calls.length);
  assert.equal(JSON.stringify(stages),before);
});

test('independent exhaustive oracle agrees for 120 small and large carts with non-additive shipping',async()=>{
  for(const fixedCount of [0,17])for(let seed=1;seed<=60;seed++){
    const calls:string[]=[];
    const result=await compareAutomaticDelivery(await inputs(seed,fixedCount),{mode:'shipping',postalCode:'30-001'},native(seed,calls));
    assert.equal(result.best?.totalGrosze,exhaustiveTotal(seed,fixedCount),`seed=${seed}, fixed=${fixedCount}`);
    assert.ok(!result.searchLimited);assert.ok(calls.length<=80);
  }
});

test('200-product simple carts can stay exact; richer choices retain bounded requests and every quantity',async()=>{
  const calls:string[]=[];
  const exact=await compareAutomaticDelivery(await inputs(9,196),{mode:'shipping',postalCode:'30-001'},native(9,calls));
  assert.equal(exact.best?.totalGrosze,exhaustiveTotal(9,196));assert.ok(!exact.searchLimited);assert.equal(exact.productCount,200);assert.ok(calls.length<=80);
  const boundedCalls:string[]=[];
  const bounded=await compareAutomaticDelivery(await inputs(9,193,7),{mode:'shipping',postalCode:'30-001'},native(9,boundedCalls,7));
  assert.ok(bounded.searchLimited);assert.ok(boundedCalls.length<=80);assert.equal(bounded.productCount,200);assert.ok(bounded.best);
  const purchases=bounded.best.stores.flatMap(order=>order.lines.flatMap(line=>line.packages.map(pack=>[line.product.id,pack.count] as const)));
  assert.equal(new Set(purchases.map(([id])=>id)).size,200);assert.ok(purchases.every(([,count])=>count===1));
});
