import test from 'node:test';
import assert from 'node:assert/strict';
import {compatibilitySchema,emptyPanel,taskSchema} from './model';
import {technicalChecks} from '@workspace/renovation-core/compatibility';
import {compatibilityResult,applyCommand} from './engine';
const now='2026-11-30T12:00:00.000Z';
const fixture=()=>compatibilitySchema.parse({id:'c',createdAt:now,title:'Układ',system:'tile',products:'CM 17 PRO',substrate:'',profile:'ceresit-cm17-pro-2026',checks:[{id:'m',title:'Pozostałe warunki sprawdzone',result:'confirmed',sourceUrl:'https://datasheets.tdx.henkel.com/CERESIT-CM-17-PRO-pl_PL.pdf'}]});
test('CM17 PRO: nie zamienia innego gruntu i mokrego podłoża w zgodny układ',()=>{
  const c=fixture();c.substrateType='anhydrite';c.moisturePct=.5;c.primer='ct17profi';
  assert.equal(compatibilityResult(c),'conflict');c.moisturePct=.49;c.primer='cn94';assert.equal(compatibilityResult(c),'conflict');
  c.primer='ct17profi';assert.equal(technicalChecks(c).find(x=>x.label==='Wilgotność podłoża')!.result,'confirmed');
});
test('CM17 PRO: granice temperatur i warunki płyta na płytę sprawdzane osobno',()=>{
  const c=fixture();c.airTemperature=30;c.substrateTemperature=31;assert.equal(compatibilityResult(c),'conflict');
  c.substrateTemperature=25;c.substrateType='osb';c.boardThickness=18;c.primer='cn94';assert.equal(compatibilityResult(c),'conflict');
  c.boardThickness=22;assert.equal(technicalChecks(c).find(x=>x.label==='Grubość płyty')!.result,'confirmed');
  c.substrateType='tiles';c.place='outside';assert.equal(compatibilityResult(c),'conflict');
});
test('Mapegum: zewnętrze, zanurzenie i podciąganie są konfliktami, nieznane dane nie są potwierdzeniem',()=>{
  const c=fixture();c.profile='mapegum-wps';c.place='immersion';assert.equal(compatibilityResult(c),'conflict');c.place='inside';c.risingDamp='yes';assert.equal(compatibilityResult(c),'conflict');
  c.risingDamp='unknown';assert.equal(technicalChecks(c).find(x=>x.label==='Podciąganie wilgoci')!.result,'unknown');
});
test('nie można zakończyć zadania mimo konfliktu materiałów przez samą zmianę statusu',()=>{
  const p=emptyPanel('p');const c=fixture();c.airTemperature=40;p.compatibility=[c];
  p.tasks=[taskSchema.parse({id:'t',createdAt:now,title:'Płytki',status:'todo',compatibilityIds:['c']})];
  assert.throws(()=>applyCommand(p,{type:'put',collection:'tasks',value:{...p.tasks[0],status:'done'}},'u','owner',now,'op-00001'),/blokady/);
});
