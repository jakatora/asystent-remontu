import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyPanel,expenseSchema,orderSchema,taskSchema,stockSchema,changeSchema,compatibilitySchema} from './model';
import {applyCommand,budgetSummary,parseMoney,validatePanel,taskBlockers,orderProblems,compareBids,compatibilityResult} from './engine';
const now='2026-11-30T12:00:00.000Z';
const base=(id:string)=>({id,createdAt:now,archived:false});
const expense=(id:string,amount=10000,paid=2000)=>expenseSchema.parse({...base(id),title:'Farba',category:'materials',amount,paid,state:'ordered'});
const order=(id:string)=>orderSchema.parse({...base(id),title:'Farba',status:'ordered',availability:'unknown',goods:8000,shipping:2000,carrying:0});
const task=(id:string,dependsOn:string[]=[])=>taskSchema.parse({...base(id),title:id,status:'todo',dependsOn});
test('kwoty groszowe: precyzja i odrzucenie niejednoznacznych wartości',()=>{
  assert.equal(parseMoney('1 234,56'),123456);assert.equal(parseMoney('0.01'),1);
  for(const bad of ['','-1','1,234','1e3','1.000,00','NaN'])assert.throws(()=>parseMoney(bad));
});
test('prognoza uwzględnia zapłacone, zobowiązania i rezerwę bez dublowania zamówienia',()=>{
  const p=emptyPanel('p');p.orders=[order('o')];p.expenses=[{...expense('e'),orderId:'o'}];p.reserve=1500;p.budget=12000;
  const b=budgetSummary(p);assert.equal(b.paid,2000);assert.equal(b.committed,8000);assert.equal(b.forecast,11500);assert.equal(b.balance,500);assert.equal(b.complete,true);
});
test('brak dostawy i anulowane rozliczenie nie dają pozornej pełnej wyceny',()=>{
  const p=emptyPanel('p');p.orders=[order('o')];p.expenses=[{...expense('e',10000,0),orderId:'o',state:'cancelled'}];
  assert.equal(budgetSummary(p).forecast,10000);assert.equal(budgetSummary(p).complete,false);
  p.orders[0].shipping=null;assert.deepEqual(budgetSummary(p).uncoveredOrders,['o']);
});
test('archiwizacja zachowuje rzeczywiste wydatki',()=>{
  const p=emptyPanel('p');p.expenses=[{...expense('e',10000,2000),state:'cancelled',archived:true}];assert.equal(budgetSummary(p).paid,2000);
});

test('powiązanie niepełnego zamówienia z mniejszym wydatkiem nie ukrywa znanych kosztów',()=>{
  const p=emptyPanel('p');p.orders=[{...order('o'),carrying:null}];p.expenses=[{...expense('e',5000,2000),orderId:'o'}];
  const b=budgetSummary(p);assert.equal(b.paid,2000);assert.equal(b.forecast,10000);assert.equal(b.complete,false);
});
test('akceptacja pracy tylko przez właściciela, idempotentne zobowiązanie',()=>{
  let p=emptyPanel('p');p.changes=[changeSchema.parse({...base('c'),title:'Dodatkowa praca',amount:20000,delayDays:2,status:'proposed',author:'worker'})];
  assert.throws(()=>applyCommand(p,{type:'decide',id:'c',decision:'approved'},'worker','editor',now,'op'));
  p=applyCommand(p,{type:'decide',id:'c',decision:'approved'},'owner','owner',now,'op');
  assert.equal(budgetSummary(p).committed,20000);assert.equal(p.expenses.length,1);
  assert.equal(applyCommand(p,{type:'decide',id:'c',decision:'approved'},'owner','owner',now,'op'),p);
  assert.throws(()=>applyCommand(p,{type:'decide',id:'c',decision:'approved'},'owner','owner',now,'op2'));
});
test('wykonawca nie może podmienić stanu budżetu ani sam zatwierdzić zgłoszenia',()=>{
  const p=emptyPanel('p');assert.throws(()=>applyCommand(p,{type:'put',collection:'expenses',value:expense('e')},'w','contractor',now,'op'));
  const c=changeSchema.parse({...base('c'),title:'Praca',amount:10,delayDays:0,status:'approved',author:'owner'});
  const next=applyCommand(p,{type:'put',collection:'changes',value:c},'w','contractor',now,'op');assert.equal(next.changes[0].status,'proposed');assert.equal(next.changes[0].author,'w');
});
test('zależności blokują pracę, cykle i nieistniejące zadania są odrzucone',()=>{
  const p=emptyPanel('p');p.tasks=[task('a'),task('b',['a'])];assert.equal(taskBlockers(p,p.tasks[1],now).length,1);
  p.tasks[0].status='done';assert.equal(taskBlockers(p,p.tasks[1],now).length,0);
  p.tasks[0].dependsOn=['b'];assert.throws(()=>validatePanel(p));
});
test('materiału nie można przydzielić dwukrotnie ponad stan',()=>{
  let p=emptyPanel('p');p.stock=[stockSchema.parse({...base('s'),name:'Płytki',quantity:2,unit:'m²'})];
  p=applyCommand(p,{type:'allocate',id:'s',allocationId:'a',quantity:1.5,room:'Hol'},'u','owner',now,'op');
  assert.throws(()=>applyCommand(p,{type:'allocate',id:'s',allocationId:'b',quantity:1,room:'Kuchnia'},'u','owner',now,'op2'));
});
test('najtańsza niepełna oferta nie wygrywa z pełną',()=>{
  const p=emptyPanel('p');p.scope=[{...base('s'),title:'Malowanie',category:'labor'}];
  p.bids=[{...base('a'),contractor:'A',validUntil:null,startDate:null,endDate:null,notes:'',lines:[{scopeId:'s',coverage:'unknown',amount:100}]},{...base('b'),contractor:'B',validUntil:null,startDate:null,endDate:null,notes:'',lines:[{scopeId:'s',coverage:'included',amount:200}]}];
  assert.equal(compareBids(p,'2026-11-30')[0].id,'b');
});
test('wygasłe dane o dostawie i brak źródeł nie zmieniają się w potwierdzenie',()=>{
  const o=order('o');o.confirmedAt=now;o.validUntil=now;o.availability='confirmed';assert.ok(orderProblems(o,now).some(s=>s.includes('odświeżenia')));
  assert.equal(compatibilityResult(compatibilitySchema.parse({...base('c'),title:'Układ',system:'tile',products:'',substrate:'',conditions:'',checks:[{id:'a',title:'Podłoże',result:'confirmed',sourceUrl:null,notes:''}]})),'unknown');
});
