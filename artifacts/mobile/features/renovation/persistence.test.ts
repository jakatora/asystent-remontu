import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {queuedDatabase} from '../../db/connection';
import {loadOrCreatePanel,readPanel,savePanelCommand,writePanel,exportPanel,importPanel} from './persistence';
test('SQLite: zapis, konflikt między oknami, kopia i odtworzenie bez zgubienia dokumentów',async t=>{
  const sqlite=new DatabaseSync(':memory:');t.after(()=>sqlite.close());
  const db=queuedDatabase({execAsync:async sql=>{sqlite.exec(sql);},runAsync:async(sql,...args:any[])=>{const r=sqlite.prepare(sql).run(...(Array.isArray(args[0])?args[0]:args));return {changes:Number(r.changes),lastInsertRowId:Number(r.lastInsertRowid)} as any;},getAllAsync:async(sql,...args:any[])=>sqlite.prepare(sql).all(...(Array.isArray(args[0])?args[0]:args)) as any,getFirstAsync:async(sql,...args:any[])=>sqlite.prepare(sql).get(...(Array.isArray(args[0])?args[0]:args)) as any},()=>{});
  const p=await loadOrCreatePanel(db);const next=await savePanelCommand(db,p.revision,{type:'settings',budget:123456,reserve:10000},'settings-op');
  assert.equal((await readPanel(db))!.budget,123456);
  await assert.rejects(savePanelCommand(db,p.revision,{type:'settings',budget:1},'stale-op'),/nowsze/);
  const image={id:'doc',createdAt:new Date().toISOString(),archived:false,title:'Paragon testowy',kind:'receipt' as const,mime:'image/jpeg' as const,data:'/9j/'+('AAAA'.repeat(100000)),notes:''};
  next.documents.push(image);next.revision++;
  await writePanel(db,next,1);assert.equal((await readPanel(db))!.documents[0].data,image.data);
  const restored=importPanel(exportPanel((await readPanel(db))!));assert.deepEqual(restored,next);
  await assert.rejects(writePanel(db,{...next,budget:5},1),/innym oknie/);assert.equal((await readPanel(db))!.budget,123456);
  assert.throws(()=>importPanel('{"format":"different","version":1}'));
});
