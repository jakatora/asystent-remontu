import {purchaseSummary,type PurchaseSnapshot} from '../pricing/purchaseSummary';
import {basketForChoice} from '../pricing/basketOptions';
import {orderSchema,type Order} from './model';
import {newId} from './persistence';
export function ordersFromBasket(snapshot:PurchaseSnapshot,now=Date.now()):{orders:Order[];reference:string}{
  const summary=purchaseSummary(snapshot,now);
  if(snapshot.kind!=='quote'||summary.status!=='complete')throw new Error('Najpierw odśwież pełną wycenę koszyka z dostawą. Nie zapisano niepełnego planu.');
  const basket=basketForChoice(snapshot.data.deliveryComparison,snapshot.basketChoice??'lowest',now);
  if(!basket)throw new Error('Wybrany wariant koszyka nie jest już dostępny.');
  const reference=`basket:${snapshot.observedAt}:${snapshot.basketChoice??'lowest'}`;
  const orders:Order[]=[];
  for(const store of basket.stores){
    const parts=store.quote?.orders?.length?store.quote.orders:[{materialsGrosze:store.materialsGrosze,lines:store.lines,quote:store.quote}];
    for(const [index,part] of parts.entries()){
      orders.push(orderSchema.parse({id:newId(),createdAt:new Date(now).toISOString(),title:`Zakupy: ${store.store}${parts.length>1?` (${index+1}/${parts.length})`:''}`,supplier:store.store,status:'planned',availability:'unknown',goods:part.materialsGrosze,shipping:part.quote?.costGrosze??store.deliveryGrosze,carrying:summary.mode==='pickup'?0:null,confirmedAt:part.quote?.checkedAt??new Date(snapshot.observedAt).toISOString(),validUntil:part.quote?.expiresAt??new Date(snapshot.validUntil).toISOString(),sourceUrl:part.quote?.sourceUrl??null,reference,accessNotes:`Wycena ${summary.mode==='pickup'?'odbioru osobistego':`dostawy dla ${summary.postalCode}`}. To plan zakupów, nie zamówienie. Termin, dostępność oraz wniesienie wymagają potwierdzenia.`,items:part.lines.flatMap(line=>line.packages.map(pack=>({productId:line.product.id,name:line.product.name,packages:pack.count,packageSize:pack.packageSize,unit:line.unit??'szt.',amount:pack.lineCostGrosze})))}));
    }
  }
  return {orders,reference};
}
