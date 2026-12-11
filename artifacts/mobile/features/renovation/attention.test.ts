import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyPanel,expenseSchema,taskSchema,orderSchema,stockSchema,defectSchema} from './model';
import {renovationAttention,deadlineLabel} from './attention';
const now='2026-12-10T12:00:00Z';
const base=(id:string)=>({id,createdAt:now,archived:false});
const expense=(id:string)=>expenseSchema.parse({...base(id),title:id,category:'materials',state:'ordered',amount:12345,paid:2345,dueDate:'2026-12-10'});
const task=(id:string,dueDate:string)=>taskSchema.parse({...base(id),title:id,status:'todo',dueDate});

test('płatności pokazują pozostałą kwotę, również po archiwizacji; zapłacone i planowane nie są zaległością',()=>{
  const p=emptyPanel('p');p.expenses=[expense('a'),{...expense('archive'),archived:true},{...expense('planned'),state:'planned'},{...expense('paid'),paid:12345},{...expense('cancelled'),state:'cancelled'}];
  const before=JSON.stringify(p),items=renovationAttention(p,now);
  assert.deepEqual(items.map(item=>item.id),['a','archive']);
  assert.match(items[0].detail,/100,00/);assert.match(items[1].detail,/archiwum/);
  assert.equal(items[0].days,0);assert.equal(JSON.stringify(p),before);
});
test('najpierw zaległości, potem dzisiejsze i kolejne sześć dni, bez dat spoza zakresu',()=>{
  const p=emptyPanel('p');p.tasks=[task('next','2026-12-16'),task('outside','2026-12-17'),task('today','2026-12-10'),task('late','2026-12-01')];
  const items=renovationAttention(p,now);assert.deepEqual(items.map(item=>item.id),['late','today','next']);assert.deepEqual(items.map(item=>item.days),[-9,0,6]);
});
test('opłacenie wydatku usuwa przypomnienie, częściowa zapłata aktualizuje saldo',()=>{
  const p=emptyPanel('p');p.expenses=[expense('e')];p.expenses[0].paid=12344;
  assert.match(renovationAttention(p,now)[0].detail,/0,01/);
  p.expenses[0].paid=12345;assert.equal(renovationAttention(p,now).length,0);
});
test('plan prac zachowuje blokady i pomija zakończone lub zarchiwizowane zadania',()=>{
  const p=emptyPanel('p');p.tasks=[task('first','2026-12-11'),{...task('waiting','2026-12-10'),dependsOn:['first']},{...task('done','2026-12-10'),status:'done'},{...task('archived','2026-12-10'),archived:true}];
  const items=renovationAttention(p,now);assert.equal(items.length,2);assert.equal(items[0].detail,'Najpierw: first');
});
test('spóźniona dostawa ostrzega przed dniem zapotrzebowania i występuje tylko raz',()=>{
  const p=emptyPanel('p');p.orders=[orderSchema.parse({...base('o'),title:'Płytki',status:'ordered',availability:'unknown',arrivalDate:'2026-12-20',needBy:'2026-12-12'})];
  const items=renovationAttention(p,now);assert.equal(items.length,1);assert.equal(items[0].date,'2026-12-12');assert.match(items[0].detail,/po dniu/);
  p.orders[0].status='received';assert.equal(renovationAttention(p,now).length,0);
});
test('brak terminu dostawy nie jest potwierdzeniem; brak obu dat nie tworzy wymyślonej daty',()=>{
  const p=emptyPanel('p');p.orders=[orderSchema.parse({...base('o'),title:'Farba',status:'planned',availability:'unknown',needBy:'2026-12-11'})];
  assert.match(renovationAttention(p,now)[0].detail,/nieustalony/);
  p.orders[0].needBy=null;assert.equal(renovationAttention(p,now).length,0);
});
test('zwroty obejmują tylko niewykorzystany materiał i nie obiecują przyjęcia po terminie',()=>{
  const p=emptyPanel('p');p.stock=[stockSchema.parse({...base('s'),name:'Farba',quantity:.3,unit:'l',returnBy:'2026-12-09',allocations:[{id:'a',quantity:.1,room:'Hol',at:now}]})];
  assert.match(renovationAttention(p,now)[0].detail,/termin minął/);
  p.stock[0].returnBy='2026-12-11';assert.match(renovationAttention(p,now)[0].detail,/0,2 l/);
  p.stock[0].allocations.push({id:'b',quantity:.2,room:'Pokój',at:now});assert.equal(renovationAttention(p,now).length,0);
});
test('naprawa gotowa do odbioru nadal wymaga uwagi, zaakceptowana znika',()=>{
  const p=emptyPanel('p');p.defects=[defectSchema.parse({...base('d'),title:'Rysa',status:'ready',dueDate:'2026-12-10'})];
  assert.match(renovationAttention(p,now)[0].detail,/odbiór/);
  p.defects[0].status='accepted';assert.equal(renovationAttention(p,now).length,0);
});
test('przypomnienia stosują polski dzień kalendarzowy po północy, także przy zmianie czasu',()=>{
  const p=emptyPanel('p');p.tasks=[task('summer','2026-03-30')];
  assert.equal(renovationAttention(p,'2026-03-28T23:30:00Z')[0].days,1);
  assert.equal(renovationAttention(p,'2026-03-29T22:30:00Z')[0].days,0);
  p.tasks=[task('winter','2026-10-26')];
  assert.equal(renovationAttention(p,'2026-10-24T22:30:00Z')[0].days,1);
  assert.equal(renovationAttention(p,'2026-10-25T23:30:00Z')[0].days,0);
});
test('pusty panel nie generuje terminów i opisy są jednoznaczne bez samego koloru',()=>{
  assert.deepEqual(renovationAttention(emptyPanel('p'),now),[]);
  assert.deepEqual([-2,-1,0,1,6].map(deadlineLabel),['Po terminie: 2 dni','Po terminie: 1 dzień','Dzisiaj','Jutro','Za 6 dni']);
});
