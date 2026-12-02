import test from 'node:test';
import assert from 'node:assert/strict';
import {ordersFromBasket} from './basketImport';
import {purchaseSnapshot} from '../pricing/purchaseSummary';
import type {SerializedProject} from '../pricing/pricingApi';
import {emptyPanel} from './model';
import {applyCommand,budgetSummary} from './engine';
const now=Date.parse('2026-11-30T12:00:00Z');
function fixture(){
 const quote=(fee:number)=>({costGrosze:fee,checkedAt:new Date(now).toISOString(),expiresAt:new Date(now+60000).toISOString(),sourceUrl:'https://example.org/cart',destinationScope:'postal_code',postalCode:'30-001',basis:'retailer_basket_postcode',evidenceSha256:'a'.repeat(64)});
 const line=(id:string,amount:number)=>({product:{id,name:'Materiał '+id,imageUrl:null},unit:'kg',packages:[{offerId:id,store:'Testowy sklep',count:1,packageSize:5,unitPriceGrosze:amount,lineCostGrosze:amount,url:'https://example.org/p'}]});
 const lines=[line('a',10000),line('b',20000)];
 const store={store:'Testowy sklep',materialsGrosze:30000,deliveryGrosze:5000,totalGrosze:35000,source:'retailer',lines,quote:{...quote(5000),orders:[{materialsGrosze:10000,lines:[lines[0]],quote:quote(2000)},{materialsGrosze:20000,lines:[lines[1]],quote:quote(3000)}]}};
 return {stages:[{lines:[],unresolvedCount:0}],consolidated:{lines,consolidatedTotalGrosze:30000},deliveryComparison:{mode:'shipping',method:'automatic',postalCode:'30-001',allowSeparateOrders:true,status:'compared',missingProductCount:0,best:{materialsGrosze:30000,deliveryGrosze:5000,totalGrosze:35000,stores:[store]},alternatives:[]}} as unknown as SerializedProject;
}
test('import realnego podziału zamówień zachowuje opłaty, pozycje i nie udaje dostępności ani bezpłatnego wniesienia',()=>{
 const snapshot=purchaseSnapshot(fixture(),null,now),{orders,reference}=ordersFromBasket(snapshot,now);
 assert.equal(orders.length,2);assert.deepEqual(orders.map(o=>o.shipping),[2000,3000]);assert.deepEqual(orders.map(o=>o.goods),[10000,20000]);assert.deepEqual(orders.map(o=>o.items[0].productId),['a','b']);
 assert(orders.every(o=>o.availability==='unknown'&&o.carrying===null&&o.arrivalDate===null&&o.status==='planned'));
 const panel=applyCommand(emptyPanel('p'),{type:'import_orders',orders,reference},'owner','owner',new Date(now).toISOString(),'op');
 assert.equal(budgetSummary(panel).forecast,35000);assert.equal(budgetSummary(panel).complete,false);
 assert.deepEqual(applyCommand(panel,{type:'import_orders',orders,reference},'owner','owner',new Date(now).toISOString(),'retry'),panel);
 assert.throws(()=>ordersFromBasket(snapshot,now+60000));
});
test('niepełna wycena nie trafia do planu jako darmowa dostawa',()=>{
 const data=fixture();data.deliveryComparison!.best=null;data.deliveryComparison!.status='needs_delivery_costs';assert.throws(()=>ordersFromBasket(purchaseSnapshot(data,null,now),now));
});
