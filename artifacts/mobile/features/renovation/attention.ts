import type {Panel} from './model';
import {currentDay,formatMoney,taskBlockers} from './engine';

export type AttentionCollection='expenses'|'tasks'|'orders'|'defects'|'stock';
export type AttentionItem={
  key:string; collection:AttentionCollection; id:string; title:string; kind:string;
  date:string; days:number; detail:string; archived:boolean;
};
const ordinal=(date:string)=>Date.parse(`${date}T12:00:00Z`)/86_400_000;
export const deadlineLabel=(days:number)=>days<0?`Po terminie: ${Math.abs(days)} ${days===-1?'dzień':'dni'}`:days===0?'Dzisiaj':days===1?'Jutro':`Za ${days} dni`;

/** Reminders use recorded dates, never inferred delivery or return guarantees. */
export function renovationAttention(panel:Panel,now:string):AttentionItem[]{
  const today=currentDay(new Date(now)),items:AttentionItem[]=[];
  const add=(collection:AttentionCollection,item:{id:string;archived:boolean},title:string,kind:string,date:string|null,detail:string)=>{
    if(!date)return;
    // Calendar arithmetic keeps tomorrow one day away across Warsaw DST changes.
    const days=Math.round(ordinal(date)-ordinal(today));
    if(days>=7)return;
    items.push({key:`${collection}:${item.id}`,collection,id:item.id,title,kind,date,days,detail,archived:item.archived});
  };
  for(const expense of panel.expenses){
    if(expense.state!=='ordered'||expense.paid>=expense.amount)continue;
    add('expenses',expense,expense.title,'Płatność',expense.dueDate,`Pozostało do zapłaty: ${formatMoney(expense.amount-expense.paid)}${expense.archived?' · pozycja w archiwum':''}`);
  }
  for(const task of panel.tasks){
    if(task.archived||task.status==='done')continue;
    const blockers=taskBlockers(panel,task,now);
    add('tasks',task,task.title,'Praca',task.dueDate,blockers[0]??(task.status==='doing'?'Praca w toku':'Możesz rozpocząć pracę'));
  }
  for(const order of panel.orders){
    if(order.archived||order.status==='received'||order.status==='cancelled')continue;
    const date=order.needBy&&(!order.arrivalDate||order.needBy<order.arrivalDate)?order.needBy:order.arrivalDate;
    const late=!!order.arrivalDate&&!!order.needBy&&order.arrivalDate>order.needBy;
    const detail=late?'Zapisana dostawa wypada po dniu, w którym potrzebujesz materiałów':!order.arrivalDate?'Termin dostawy nieustalony — potwierdź go ze sklepem':order.status==='planned'?'Zakup jest dopiero planowany — sprawdź zamówienie':date&&date<today?'Termin minął — sprawdź dostawę i zaznacz odbiór':'Sprawdź dostawę i zaznacz odbiór materiałów';
    add('orders',order,order.title,order.needBy===date?'Materiały potrzebne':'Dostawa',date,detail);
  }
  for(const defect of panel.defects){
    if(defect.archived||defect.status==='accepted')continue;
    add('defects',defect,defect.title,'Usterka',defect.dueDate,defect.status==='ready'?'Naprawa czeka na Twój odbiór':defect.assignee?`Odpowiada: ${defect.assignee}`:'Ustal osobę odpowiedzialną za naprawę');
  }
  for(const stock of panel.stock){
    const left=stock.quantity-stock.allocations.reduce((sum,allocation)=>sum+allocation.quantity,0);
    if(stock.archived||left<=1e-8)continue;
    const quantity=new Intl.NumberFormat('pl-PL',{maximumFractionDigits:4}).format(left);
    add('stock',stock,stock.name,'Zwrot materiału',stock.returnBy,stock.returnBy&&stock.returnBy<today?'Zapisany termin minął — sprawdź warunki u sprzedawcy':`Pozostało ${quantity} ${stock.unit}. Sprawdź zapisane warunki zwrotu`);
  }
  return items.sort((a,b)=>a.days-b.days||a.collection.localeCompare(b.collection)||a.title.localeCompare(b.title,'pl')||a.id.localeCompare(b.id));
}
