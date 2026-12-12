import { z } from 'zod';
// The server and offline UI apply the same financial and workflow invariants.
import { panelSchema, orderSchema, type Panel, type Role, type Task, type Order } from './model';
import {technicalChecks} from './compatibility';

export class PanelError extends Error { constructor(public code:string,message:string){super(message);} }
const fail=(code:string,message:string):never=>{throw new PanelError(code,message);};
export function parseMoney(input:string):number {
  const value=input.trim().replace(/\s/g,'').replace(',','.');
  if(!/^\d{1,9}(\.\d{1,2})?$/.test(value))return fail('amount','Podaj kwotę w złotych, np. 125,50.');
  const [whole,fraction='']=value.split('.');
  const amount=Number(whole)*100+Number(fraction.padEnd(2,'0'));
  if(!Number.isSafeInteger(amount)||amount>100_000_000_000)return fail('amount','Kwota jest zbyt duża.');
  return amount;
}
export const formatMoney=(grosze:number)=>new Intl.NumberFormat('pl-PL',{style:'currency',currency:'PLN'}).format(grosze/100);
export const currentDay=(now=new Date())=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);

export function validatePanel(raw:unknown):Panel {
  const p=panelSchema.parse(raw);
  if(p.documents.reduce((n,d)=>n+d.data.length,0)>8_000_000)fail('documents_limit','Dokumenty przekraczają łączny limit 6 MB. Zachowaj eksport panelu i użyj mniejszych zdjęć.');
  if(new Set(p.projects.map(x=>x.id)).size!==p.projects.length||p.projectIds.join('|')!==p.projects.map(x=>x.id).join('|'))fail('projects','Lista projektów jest niespójna.');
  for(const name of collections){
    const items=p[name] as {id:string}[];
    if(new Set(items.map(x=>x.id)).size!==items.length)fail('duplicate','Powtórzony identyfikator pozycji.');
  }
  const tasks=new Map(p.tasks.map(t=>[t.id,t]));
  const visited=new Set<string>(),path=new Set<string>();
  function visit(task:Task){
    if(path.has(task.id))fail('cycle','Zadania tworzą zamknięte koło zależności.');
    if(visited.has(task.id))return;path.add(task.id);
    for(const id of task.dependsOn){const parent=tasks.get(id);if(!parent)fail('dependency','Nie znaleziono poprzedniego zadania.');else visit(parent);}
    path.delete(task.id);visited.add(task.id);
    for(const id of task.orderIds)if(!p.orders.some(o=>o.id===id))fail('order','Nie znaleziono zamówienia dla zadania.');
    for(const id of task.compatibilityIds)if(!p.compatibility.some(c=>c.id===id))fail('compatibility','Nie znaleziono sprawdzenia materiałów dla zadania.');
    if(task.notBefore&&!task.waitReason.trim())fail('wait','Opisz powód oczekiwania i warunki jego zakończenia.');
  }
  p.tasks.forEach(visit);
  for(const item of p.stock){
    if(new Set(item.allocations.map(a=>a.id)).size!==item.allocations.length)fail('duplicate','Powtórzony przydział materiału.');
    if(item.allocations.reduce((s,x)=>s+x.quantity,0)>item.quantity+1e-8)fail('stock','Przydzielono więcej materiału, niż pozostało.');
  }
  for(const bid of p.bids){
    if(new Set(bid.lines.map(l=>l.scopeId)).size!==bid.lines.length)fail('scope','Ta sama praca występuje w ofercie więcej niż raz.');
    for(const line of bid.lines)if(!p.scope.some(s=>s.id===line.scopeId))fail('scope','Pozycja oferty nie należy do zakresu remontu.');
    if(bid.startDate&&bid.endDate&&bid.endDate<bid.startDate)fail('date','Koniec prac jest wcześniejszy niż początek.');
  }
  const orderLinks=new Set<string>();
  for(const expense of p.expenses){
    if(expense.orderId){
      if(!p.orders.some(o=>o.id===expense.orderId))fail('order','Nie znaleziono powiązanego zamówienia.');
      if(orderLinks.has(expense.orderId))fail('duplicate_order','Zamówienie ma już pozycję budżetu. Zaktualizuj jej kwotę zapłaconą.');
      orderLinks.add(expense.orderId);
    }
  }
  for(const inspection of p.inspections){
    for(const id of inspection.defectIds)if(!p.defects.some(d=>d.id===id))fail('defect','Nie znaleziono usterki powiązanej z odbiorem.');
    if(inspection.status==='accepted'&&inspection.defectIds.some(id=>p.defects.find(d=>d.id===id)?.status!=='accepted'))fail('inspection','Najpierw potwierdź usunięcie usterek powiązanych z odbiorem.');
    if(inspection.status==='accepted'&&(!inspection.checks.length||inspection.checks.some(c=>c.result==='pending'||c.result==='fail')||(inspection.specialistRequired&&!inspection.professionalRecord.trim())))fail('inspection','Uzupełnij sprawdzenia, poprawki i wymagany dokument specjalisty przed odbiorem.');
  }
  for(const name of ['expenses','stock'] as const)for(const item of p[name])if(item.documentId&&!p.documents.some(d=>d.id===item.documentId))fail('document','Nie znaleziono powiązanego dokumentu.');
  for(const defect of p.defects)for(const id of defect.documentIds)if(!p.documents.some(d=>d.id===id))fail('document','Nie znaleziono zdjęcia usterki.');
  for(const inspection of p.inspections)for(const check of inspection.checks)for(const id of check.documentIds)if(!p.documents.some(d=>d.id===id))fail('document','Nie znaleziono zdjęcia odbioru.');
  return p;
}

export const collections=['expenses','tasks','orders','defects','inspections','stock','documents','scope','bids','changes','compatibility'] as const;
export type Collection=typeof collections[number];
export const commandSchema=z.discriminatedUnion('type',[
  z.object({type:z.literal('settings'),name:z.string().optional(),budget:z.number().nullable().optional(),reserve:z.number().optional(),projects:z.array(z.unknown()).optional()}).strict(),
  z.object({type:z.literal('put'),collection:z.enum(collections),value:z.unknown()}).strict(),
  z.object({type:z.literal('archive'),collection:z.enum(collections),id:z.string(),archived:z.boolean()}).strict(),
  z.object({type:z.literal('decide'),id:z.string(),decision:z.enum(['approved','rejected'])}).strict(),
  z.object({type:z.literal('allocate'),id:z.string(),allocationId:z.string().min(1).max(100),quantity:z.number().positive(),room:z.string().trim().min(1).max(200)}).strict(),
  z.object({type:z.literal('import_orders'),orders:z.array(orderSchema).min(1).max(100),reference:z.string().min(1).max(200)}).strict(),
]);
export type PanelCommand=z.infer<typeof commandSchema>;
export function applyCommand(panel:Panel,input:unknown,actor:string,role:Role,now:string,operationId:string):Panel {
  const c=commandSchema.parse(input);
  // One idempotency key is stored with each operation, including financial edits.
  if(panel.history.some(h=>h.id===operationId))return panel;
  if(role==='viewer')return fail('forbidden','Masz dostęp tylko do odczytu.');
  if(c.type==='decide'&&role!=='owner')return fail('forbidden','Dodatkowe prace zatwierdza właściciel remontu.');
  if(role==='contractor'&&!(c.type==='put'&&(c.collection==='changes'||c.collection==='defects')))return fail('forbidden','Wykonawca może zgłaszać usterki i dodatkowe prace.');
  const next=JSON.parse(JSON.stringify(panel)) as Panel;
  let action='Zmieniono ustawienia remontu';
  if(c.type==='settings'){
    if(c.name!==undefined)next.name=c.name;
    if(c.budget!==undefined)next.budget=c.budget;
    if(c.reserve!==undefined)next.reserve=c.reserve;
    if(c.projects!==undefined){next.projects=c.projects as Panel['projects'];next.projectIds=next.projects.map(p=>p.id);}
  } else if(c.type==='put'){
    if(!c.value||typeof c.value!=='object'||!('id' in c.value)||typeof c.value.id!=='string')return fail('invalid','Brak identyfikatora pozycji.');
    const list=next[c.collection] as Record<string,unknown>[];
    const itemId=c.value.id;
    const at=list.findIndex(x=>x.id===itemId);
    if(role==='contractor'&&at>=0)return fail('forbidden','Zmiany istniejących zgłoszeń wprowadza właściciel lub współpracownik.');
    let value={...c.value,createdAt:at>=0?list[at].createdAt:now} as Record<string,unknown>;
    if(c.collection==='changes'){
      if(at>=0&&list[at].status!=='proposed')return fail('decided','Rozpatrzona zmiana jest zapisana w historii. Utwórz nowe zgłoszenie.');
      value={...value,status:'proposed',author:at>=0?list[at].author:actor,decidedAt:null,decidedBy:null,expenseId:null};
    }
    if(c.collection==='defects'&&role==='contractor')value={...value,status:'open',acceptedAt:null};
    if(c.collection==='tasks'&&value.status==='done'&&(at<0||list[at].status!=='done')){
      const parsed=panelSchema.shape.tasks.element.parse(value);
      if(taskBlockers(next,parsed,now,true).length)fail('blocked','Najpierw usuń blokady zadania: poprzednie prace, odbiór materiałów, oczekiwanie lub zgodność warstw.');
    }
    if(at>=0)list[at]=value;else list.push(value);
    action=`${at>=0?'Zmieniono':'Dodano'}: ${String(value.title??value.name??value.contractor??c.collection).slice(0,440)}`;
  } else if(c.type==='archive'){
    const item=(next[c.collection] as {id:string;archived:boolean}[]).find(x=>x.id===c.id);
    if(!item)return fail('missing','Pozycja nie istnieje.');
    item.archived=c.archived;action=c.archived?'Przeniesiono pozycję do archiwum':'Przywrócono pozycję z archiwum';
  } else if(c.type==='decide'){
    const change=next.changes.find(x=>x.id===c.id);
    if(!change)return fail('missing','Nie znaleziono dodatkowej pracy.');
    if(change.status!=='proposed')return fail('decided','Ta zmiana została już rozpatrzona.');
    change.status=c.decision;change.decidedBy=actor;change.decidedAt=now;
    if(c.decision==='approved'){
      const expenseId='change-'+change.id;
      if(next.expenses.some(e=>e.id===expenseId))return fail('duplicate','Dodatkowa praca jest już w budżecie.');
      change.expenseId=expenseId;
      next.expenses.push({id:expenseId,title:change.title,createdAt:now,archived:false,projectId:change.projectId,category:'labor',amount:change.amount,paid:0,state:'ordered',dueDate:null,purchaseDate:null,supplier:'',documentId:null,orderId:null,notes:change.reason});
    }
    action=`${c.decision==='approved'?'Zatwierdzono':'Odrzucono'} dodatkową pracę: ${change.title}`;
  } else if(c.type==='import_orders'){
    if(next.orders.some(o=>o.reference===c.reference))return panel;
    for(const order of c.orders)next.orders.push({...order,reference:c.reference,status:'planned',createdAt:now,archived:false});
    action=`Dodano plan zakupów z wyceny: ${c.orders.length} dostaw / odbiorów`;
  } else if(c.type==='allocate'){
    const stock=next.stock.find(s=>s.id===c.id);
    if(!stock)return fail('missing','Nie znaleziono materiału.');
    if(stock.allocations.some(a=>a.id===c.allocationId))return panel;
    stock.allocations.push({id:c.allocationId,quantity:c.quantity,room:c.room,at:now});
    action=`Przydzielono ${c.quantity} ${stock.unit}: ${stock.name} → ${c.room}`;
  }
  next.revision+=1;next.history.push({id:operationId,at:now,actor,action});
  // Keep the accepted operation IDs; don't silently drop deduplication history.
  return validatePanel(next);
}

export function orderTotal(o:Order):number|null {return [o.goods,o.shipping,o.carrying].some(x=>x===null)?null:o.goods!+o.shipping!+o.carrying!;}
export function budgetSummary(p:Panel){
  let paid=0,committed=0,planned=0;
  const uncoveredOrders:string[]=[],mismatchedOrders:string[]=[];
  for(const e of p.expenses){
    paid+=e.paid;
    if(e.state==='cancelled')continue;
    if(e.state==='planned')planned+=e.amount-e.paid;else committed+=e.amount-e.paid;
  }
  for(const o of p.orders.filter(x=>x.status!=='cancelled')){
    const e=p.expenses.find(x=>x.orderId===o.id),total=orderTotal(o);
    if(total===null){uncoveredOrders.push(o.id);const known=(o.goods??0)+(o.shipping??0)+(o.carrying??0),missing=Math.max(0,known-(e&&e.state!=='cancelled'?e.amount:0));if(o.status==='planned')planned+=missing;else committed+=missing;continue;}
    if(e){if(e.state==='cancelled'||e.amount!==total)mismatchedOrders.push(o.id);if(e.state!=='cancelled')continue;}
    if(o.status==='planned')planned+=total;else committed+=total;
  }
  const forecast=paid+committed+planned+p.reserve;
  // An explicit zero-cost entry is data; a limit or reserve alone is not.
  // Archived expenses and payments on cancelled entries still affect the budget.
  const hasBudgetEntries=p.expenses.some(e=>e.state!=='cancelled'||e.paid>0)||p.orders.some(o=>o.status!=='cancelled');
  return {paid,committed,planned,reserve:p.reserve,forecast,balance:p.budget===null?null:p.budget-forecast,uncoveredOrders,mismatchedOrders,hasBudgetEntries,complete:!uncoveredOrders.length&&!mismatchedOrders.length};
}
export function orderProblems(o:Order,now:string):string[]{
  if(o.status==='received'||o.status==='cancelled')return [];
  const problems:string[]=[];
  if(o.availability!=='confirmed')problems.push(o.availability==='unavailable'?'Produkt niedostępny':'Dostępność niepotwierdzona');
  if(!o.confirmedAt||!o.validUntil||o.validUntil<=now)problems.push('Potwierdzenie wymaga odświeżenia');
  if(!o.arrivalDate)problems.push('Termin dostawy niepotwierdzony');
  else if(o.needBy&&o.arrivalDate>o.needBy)problems.push('Dostawa po terminie potrzebnym do pracy');
  if(orderTotal(o)===null)problems.push('Niepełny koszt: sprawdź towar, dostawę i wniesienie');
  return problems;
}
export function taskBlockers(p:Panel,t:Task,now:string,checkDone=false):string[]{
  if(t.status==='done'&&!checkDone)return [];
  const out=t.dependsOn.flatMap(id=>{const x=p.tasks.find(t=>t.id===id);return x?.status==='done'?[]:[`Najpierw: ${x?.title??'brakujące zadanie'}`];});
  if(t.notBefore&&t.notBefore>now)out.push(`Oczekiwanie: ${t.waitReason}`);
  for(const id of t.orderIds){const o=p.orders.find(o=>o.id===id);if(o?.status!=='received')out.push(`Materiały nieodebrane: ${o?.title??'brakujące zamówienie'}`);}
  for(const id of t.compatibilityIds){const c=p.compatibility.find(c=>c.id===id);if(!c||compatibilityResult(c)!=='confirmed')out.push(`Sprawdź materiały: ${c?.title??'brakujące sprawdzenie'}`);}
  return out;
}
export function dailyPlan(p:Panel,now:string){
  const today=currentDay(new Date(now));
  const tasks=p.tasks.filter(t=>!t.archived&&t.status!=='done').map(t=>({...t,blockers:taskBlockers(p,t,now),overdue:!!t.dueDate&&t.dueDate<today}));
  tasks.sort((a,b)=>a.blockers.length-b.blockers.length||(a.dueDate??'9999').localeCompare(b.dueDate??'9999')||a.createdAt.localeCompare(b.createdAt));
  return {tasks,returns:p.stock.filter(x=>!x.archived&&x.returnBy&&x.returnBy>=today&&x.quantity>x.allocations.reduce((s,a)=>s+a.quantity,0)),defects:p.defects.filter(d=>!d.archived&&d.status!=='accepted'&&d.dueDate&&d.dueDate<=today)};
}
export function compareBids(p:Panel,today:string){
  const scope=p.scope.filter(x=>!x.archived);
  return p.bids.filter(b=>!b.archived).map(b=>{
    const missing=scope.filter(s=>!b.lines.some(l=>l.scopeId===s.id&&l.coverage==='included'&&l.amount!==null));
    const knownTotal=b.lines.filter(l=>scope.some(s=>s.id===l.scopeId)&&l.coverage==='included').reduce((s,l)=>s+(l.amount??0),0);
    const expired=!!b.validUntil&&b.validUntil<today;
    return {...b,missing,knownTotal,complete:scope.length>0&&missing.length===0&&!expired,expired};
  }).sort((a,b)=>Number(b.complete)-Number(a.complete)||a.knownTotal-b.knownTotal);
}
export function compatibilityResult(item:Panel['compatibility'][number]):'unknown'|'confirmed'|'conflict'{
  if(item.checks.some(c=>c.result==='conflict'))return 'conflict';
  if(technicalChecks(item).some(c=>c.result==='conflict'))return 'conflict';
  if(technicalChecks(item).some(c=>c.result==='unknown'&&!c.manual))return 'unknown';
  return item.checks.length>0&&item.checks.every(c=>c.result==='confirmed'&&c.sourceUrl)?'confirmed':'unknown';
}
