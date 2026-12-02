import type {DatabaseConnection,DatabaseCommand} from '../../db/connection';
import {emptyPanel,type Panel} from './model';
import {validatePanel,applyCommand,type PanelCommand,PanelError} from './engine';

export const newId=()=>`${Date.now().toString(36)}-${Math.random().toString(36).slice(2,12)}-${Math.random().toString(36).slice(2,8)}`;
export async function initPanelStorage(db:DatabaseConnection){
  await db.execAsync('CREATE TABLE IF NOT EXISTS renovation_panel_meta (id TEXT PRIMARY KEY, revision INTEGER NOT NULL, token TEXT NOT NULL); CREATE TABLE IF NOT EXISTS renovation_panel_chunks (id TEXT NOT NULL, part INTEGER NOT NULL, body TEXT NOT NULL, PRIMARY KEY(id,part));');
}
export async function readPanel(db:DatabaseConnection,storageId='local'):Promise<Panel|null>{
  const rows=await db.getAllAsync<{part:number;body:string;revision:number}>('SELECT c.part,c.body,m.revision FROM renovation_panel_chunks c JOIN renovation_panel_meta m ON m.id=c.id WHERE c.id=? ORDER BY c.part',[storageId]);
  if(!rows.length)return null;
  if(rows.some((r,i)=>r.part!==i))throw new Error('Zapis panelu jest niekompletny. Zachowaj dane urządzenia i przywróć kopię.');
  const p=validatePanel(JSON.parse(rows.map(r=>r.body).join('')));
  if(p.revision!==rows[0].revision)throw new Error('Nie udało się potwierdzić wersji panelu.');
  return p;
}
/** Conditional transaction also protects against writes from another web tab. */
export async function writePanel(db:DatabaseConnection,panel:Panel,expected:number,storageId='local'){
  const p=validatePanel(panel),body=JSON.stringify(p),token=newId();
  if(body.length>12_000_000)throw new Error('Panel jest za duży. Wyeksportuj dokumenty i ogranicz wielkość zdjęć.');
  const commands:DatabaseCommand[]=[
    {sql:'INSERT OR IGNORE INTO renovation_panel_meta(id,revision,token) VALUES (?, -1, ?)',params:[storageId,'']},
    {sql:'UPDATE renovation_panel_meta SET revision=?,token=? WHERE id=? AND revision=?',params:[p.revision,token,storageId,expected]},
    {sql:'DELETE FROM renovation_panel_chunks WHERE id=? AND EXISTS(SELECT 1 FROM renovation_panel_meta WHERE id=? AND token=?)',params:[storageId,storageId,token]},
  ];
  for(let offset=0,part=0;offset<body.length;offset+=100_000,part++)commands.push({sql:'INSERT INTO renovation_panel_chunks(id,part,body) SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM renovation_panel_meta WHERE id=? AND token=?)',params:[storageId,part,body.slice(offset,offset+100_000),storageId,token]});
  await db.runBatchAsync(commands);
  const saved=await db.getFirstAsync<{token:string}>('SELECT token FROM renovation_panel_meta WHERE id=?',[storageId]);
  if(saved?.token!==token)throw new PanelError('conflict','Panel zmienił się w innym oknie. Odśwież go i ponów zmianę.');
}
export async function loadOrCreatePanel(db:DatabaseConnection){
  await initPanelStorage(db);
  const saved=await readPanel(db);if(saved)return saved;
  const initial=emptyPanel(newId());
  try{await writePanel(db,initial,-1);return initial;}catch(error){const winner=await readPanel(db);if(winner)return winner;throw error;}
}
export async function savePanelCommand(db:DatabaseConnection,expected:number,command:PanelCommand,operationId=newId()){
  const old=await readPanel(db);if(!old)throw new Error('Nie znaleziono panelu.');
  if(old.revision!==expected)throw new PanelError('conflict','Panel ma nowsze dane. Odśwież go przed zapisem.');
  const next=applyCommand(old,command,'local-owner','owner',new Date().toISOString(),operationId);
  await writePanel(db,next,expected);return next;
}
export function exportPanel(panel:Panel){return JSON.stringify({format:'asystent-remontu-panel',version:1,exportedAt:new Date().toISOString(),panel:validatePanel(panel)},null,2);}
export function importPanel(raw:string){
  if(raw.length>12_000_000)throw new Error('Plik jest zbyt duży.');
  const envelope=JSON.parse(raw);
  if(envelope.format!=='asystent-remontu-panel'||envelope.version!==1)throw new Error('To nie jest kopia panelu remontu.');
  return validatePanel(envelope.panel);
}
