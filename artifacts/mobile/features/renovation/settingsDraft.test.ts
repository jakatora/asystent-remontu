import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {queuedDatabase} from '../../db/connection';
import {emptyPanel,expenseSchema} from './model';
import {applyCommand} from './engine';
import {loadOrCreatePanel,readPanel,savePanelCommand,writePanel,exportPanel,importPanel} from './persistence';
import {settingsDraft,settingsCommand,settingsConflict,continueSettingsDraft} from './settingsDraft';
const now='2026-12-10T12:00:00Z';

test('SQLite: starszy formularz nie nadpisuje nowszej rezerwy ani przed odświeżeniem, ani po nim',async t=>{
  const sqlite=new DatabaseSync(':memory:');t.after(()=>sqlite.close());
  const db=queuedDatabase({execAsync:async sql=>{sqlite.exec(sql);},runAsync:async(sql,...args:any[])=>{const r=sqlite.prepare(sql).run(...(Array.isArray(args[0])?args[0]:args));return {changes:Number(r.changes),lastInsertRowId:Number(r.lastInsertRowid)} as any;},getAllAsync:async(sql,...args:any[])=>sqlite.prepare(sql).all(...(Array.isArray(args[0])?args[0]:args)) as any,getFirstAsync:async(sql,...args:any[])=>sqlite.prepare(sql).get(...(Array.isArray(args[0])?args[0]:args)) as any},()=>{});
  const old=await loadOrCreatePanel(db),draft=settingsDraft(old);
  const fresh=await savePanelCommand(db,old.revision,{type:'settings',reserve:85000},'other-window');
  await assert.rejects(savePanelCommand(db,draft.baseRevision,settingsCommand(draft,old,[]),'stale-window'),/nowsze/);
  assert.equal(settingsConflict(draft,fresh),'settings-changed');
  assert.throws(()=>settingsCommand(draft,fresh,[]),/nowsze/);
  assert.throws(()=>continueSettingsDraft(draft,fresh),/zmieniły/);
  assert.equal((await readPanel(db))!.reserve,85000);
  const current=settingsDraft(fresh);current.name='Nowa nazwa';
  await savePanelCommand(db,current.baseRevision,settingsCommand(current,fresh,[]),'current-window');
  assert.equal((await readPanel(db))!.reserve,85000);
});

test('SQLite: przywrócona kopia ustawia formularz na nowej rewizji, zapis nie cofa kwot ani projektów',async t=>{
  const sqlite=new DatabaseSync(':memory:');t.after(()=>sqlite.close());
  const db=queuedDatabase({execAsync:async sql=>{sqlite.exec(sql);},runAsync:async(sql,...args:any[])=>{const r=sqlite.prepare(sql).run(...(Array.isArray(args[0])?args[0]:args));return {changes:Number(r.changes),lastInsertRowId:Number(r.lastInsertRowid)} as any;},getAllAsync:async(sql,...args:any[])=>sqlite.prepare(sql).all(...(Array.isArray(args[0])?args[0]:args)) as any,getFirstAsync:async(sql,...args:any[])=>sqlite.prepare(sql).get(...(Array.isArray(args[0])?args[0]:args)) as any},()=>{});
  const initial=await loadOrCreatePanel(db),backup=emptyPanel('backup','Remont z kopii');
  backup.budget=1234567;backup.reserve=54321;backup.projects=[{id:'p',name:'Salon',jobName:'Malowanie',roomName:'Salon'}];backup.projectIds=['p'];
  const restored={...importPanel(exportPanel(backup)),revision:initial.revision+1};await writePanel(db,restored,initial.revision);
  const draft=settingsDraft(restored);assert.equal(draft.budget,'12345,67');assert.equal(draft.reserve,'543,21');
  await savePanelCommand(db,draft.baseRevision,settingsCommand(draft,restored,[]),'save-after-restore');
  const saved=(await readPanel(db))!;assert.equal(saved.name,backup.name);assert.equal(saved.budget,backup.budget);assert.equal(saved.reserve,backup.reserve);assert.deepEqual(saved.projects,backup.projects);
});

test('nowy wydatek pozwala jawnie zachować własny formularz bez utraty tego wydatku',()=>{
  const p=emptyPanel('p'),draft={...settingsDraft(p),budget:'10000',reserve:'500,25'};
  const fresh=applyCommand(p,{type:'put',collection:'expenses',value:expenseSchema.parse({id:'expense',createdAt:now,title:'Farba',category:'materials',amount:12345,paid:2345,state:'ordered'})},'owner','owner',now,'expense-op');
  assert.equal(settingsConflict(draft,fresh),'other-changes');assert.throws(()=>settingsCommand(draft,fresh,[]),/nowsze/);
  const resumed=continueSettingsDraft(draft,fresh);assert.equal(resumed.reserve,'500,25');assert.equal(resumed.baseRevision,fresh.revision);
  const saved=applyCommand(fresh,settingsCommand(resumed,fresh,[]),'owner','owner',now,'settings-op');
  assert.equal(saved.reserve,50025);assert.equal(saved.expenses[0].paid,2345);
});
test('formularza nie można przenieść do innego remontu nawet przy takiej samej rewizji',()=>{
  const p=emptyPanel('p'),other=emptyPanel('other'),draft=settingsDraft(p);
  assert.equal(settingsConflict(draft,other),'settings-changed');assert.throws(()=>settingsCommand(draft,other,[]),/nowsze/);
});
test('zmiana projektów albo ich opisu wymaga odczytu aktualnych ustawień',()=>{
  const p=emptyPanel('p');p.projects=[{id:'project',name:'Salon',jobName:'Malowanie',roomName:'Salon'}];p.projectIds=['project'];
  const draft=settingsDraft(p);draft.projectIds.push('added');assert.deepEqual(p.projectIds,['project']);
  p.projects[0].name='Nowa nazwa';p.revision++;
  assert.equal(settingsConflict(draft,p),'settings-changed');
});
test('pieniądze pozostają w groszach, puste pole limitu nie jest zerem',()=>{
  const p=emptyPanel('p'),draft={...settingsDraft(p),name:'  Moje mieszkanie  ',budget:' ',reserve:'0,01'};
  assert.deepEqual(settingsCommand(draft,p,[]),{type:'settings',name:'Moje mieszkanie',budget:null,reserve:1,projects:[]});
  for(const reserve of ['-1','1e3','1,234',''])assert.throws(()=>settingsCommand({...draft,reserve},p,[]));
});
test('brak projektu daje zrozumiały błąd zamiast usunięcia go z zakresu lub awarii formularza',()=>{
  const p=emptyPanel('p'),draft={...settingsDraft(p),projectIds:['missing']};
  assert.throws(()=>settingsCommand(draft,p,[]),/projektów jest niedostępny/);
  assert.throws(()=>settingsCommand({...draft,name:'  '},p,[]),/Nazwa remontu/);
});
