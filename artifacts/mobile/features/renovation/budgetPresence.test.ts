import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyPanel,expenseSchema,orderSchema} from './model';
import {budgetSummary} from './engine';

const base={id:'entry',createdAt:'2026-12-12T03:00:00.000Z',archived:false};
const expense=(state='planned',paid=0,amount=0)=>expenseSchema.parse({...base,title:'Koszt',category:'materials',amount,paid,state});
const order=(status='planned')=>orderSchema.parse({...base,title:'Zakup',status,availability:'unknown',goods:0,shipping:0,carrying:0});

test('sam limit i rezerwa nie udają zapisanych kosztów remontu',()=>{
  const p=emptyPanel('p');p.budget=100000;p.reserve=10000;
  const b=budgetSummary(p);
  assert.equal(b.hasBudgetEntries,false);
  assert.equal(b.forecast,10000);assert.equal(b.balance,90000);
});

test('jawnie wpisane zero jest rzeczywistą pozycją budżetu',()=>{
  const p=emptyPanel('p');p.expenses=[expense()];
  assert.equal(budgetSummary(p).hasBudgetEntries,true);
  assert.equal(budgetSummary(p).forecast,0);
  p.expenses=[];p.orders=[order()];
  assert.equal(budgetSummary(p).hasBudgetEntries,true);
  assert.equal(budgetSummary(p).forecast,0);
});

test('anulowana i zarchiwizowana pozycja nadal ujawnia zapłaconą kwotę',()=>{
  const p=emptyPanel('p');p.expenses=[{...expense('cancelled',2500,10000),archived:true}];
  const b=budgetSummary(p);
  assert.equal(b.hasBudgetEntries,true);assert.equal(b.paid,2500);assert.equal(b.forecast,2500);
});

test('archiwizacja nie ukrywa kosztów, ale same anulowane zera nie dają prognozy',()=>{
  const p=emptyPanel('p');p.expenses=[{...expense('ordered',0,5000),archived:true}];
  assert.equal(budgetSummary(p).hasBudgetEntries,true);assert.equal(budgetSummary(p).forecast,5000);
  p.expenses=[expense('cancelled')];p.orders=[order('cancelled')];
  assert.equal(budgetSummary(p).hasBudgetEntries,false);assert.equal(budgetSummary(p).forecast,0);
});

test('zamówienie z brakującą dostawą zachowuje niepełną wycenę i znany koszt',()=>{
  const p=emptyPanel('p');p.orders=[{...order(),goods:7900,shipping:null}];
  const b=budgetSummary(p);
  assert.equal(b.hasBudgetEntries,true);assert.equal(b.forecast,7900);assert.equal(b.complete,false);
  assert.deepEqual(b.uncoveredOrders,['entry']);
});
