import {useCallback,useEffect,useState,useRef} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {AppState} from 'react-native';
import {getDb} from '@/db/client';
import {loadOrCreatePanel,savePanelCommand,writePanel,readPanel,newId} from './persistence';
import type {Panel} from './model';
import type {PanelCommand} from './engine';
import {usePanelAuth,getSharedPanel,sendPanelCommand,CloudError,type SharedPanel} from './cloud';
import type {Role} from './model';
const bindingKey='remont.panel.connection.v1';
type Binding={uid:string;id:string};
export function usePanel(){
  const auth=usePanelAuth(),uid=auth.session?.uid;
  const [panel,setPanel]=useState<Panel|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[active,setActive]=useState<Binding|null>(null),[role,setRole]=useState<Role>('owner'),[offline,setOffline]=useState(false);
  const lock=useRef(false),generation=useRef(0),pendingReload=useRef(false),reloadRef=useRef<()=>Promise<void>>(async()=>{});
  useEffect(()=>{const g=++generation.current;setPanel(null);setActive(null);void AsyncStorage.getItem(bindingKey).then(raw=>{if(g!==generation.current)return;if(raw&&uid){try{const v=JSON.parse(raw);if(v.uid===uid&&typeof v.id==='string')setActive(v);}catch{setError('Nie można odczytać wyboru współdzielonego remontu.');}}});},[uid]);
  const cache=async(shared:SharedPanel,binding:Binding)=>{const db=await getDb(),storageId=`cloud:${binding.uid}:${binding.id}`,old=await readPanel(db,storageId);if(old&&old.revision>shared.panel.revision)return;await writePanel(db,shared.panel,old?.revision??-1,storageId);};
  const reload=useCallback(async()=>{
    if(lock.current){pendingReload.current=true;return;}lock.current=true;setBusy(true);const g=generation.current;
    try{
      const db=await getDb();await loadOrCreatePanel(db);
      if(active&&active.uid===uid){
        try{const shared=await getSharedPanel(active.id);if(g!==generation.current)return;setPanel(shared.panel);setRole(shared.role);setOffline(false);setError('');await cache(shared,active);}
        catch(e){if(g!==generation.current)return;if(e instanceof CloudError&&(e.status===403||e.status===404||e.status===401)){setPanel(null);setError(e.message);}else{const cached=await readPanel(db,`cloud:${active.uid}:${active.id}`);if(cached){setPanel(cached);setRole('viewer');setOffline(true);setError('Pokazuję ostatnią kopię. Brak potwierdzenia połączenia — zmiany będą dostępne po odświeżeniu.');}else throw e;}}
      }else{const p=await loadOrCreatePanel(db);if(g!==generation.current)return;setPanel(p);setRole('owner');setOffline(false);setError('');}
    }catch(e){if(g===generation.current)setError(e instanceof Error?e.message:'Nie można odczytać panelu.');}finally{lock.current=false;setBusy(false);if(pendingReload.current){pendingReload.current=false;setTimeout(()=>void reloadRef.current(),0);}}
  },[active?.id,active?.uid,uid]);
  reloadRef.current=reload;
  useEffect(()=>{void reload();},[reload]);
  useEffect(()=>{if(!active)return;const interval=setInterval(()=>{if(AppState.currentState==='active')void reload();},30000);return()=>clearInterval(interval);},[active,reload]);
  const dispatch=async(command:PanelCommand,expectedRevision=panel?.revision)=>{
    if(!panel||lock.current||expectedRevision===undefined)throw new Error('Poczekaj na zakończenie zapisu.');
    if(offline)throw new Error('Najpierw odśwież połączenie. Twoje pola formularza pozostają do zapisania.');
    lock.current=true;setBusy(true);try{
      if(active){const shared=await sendPanelCommand(active.id,expectedRevision,command,newId());setPanel(shared.panel);setRole(shared.role);setError('');try{await cache(shared,active);}catch{setError('Zmiana jest zapisana na serwerze. Nie udało się odświeżyć kopii na urządzeniu.');}return shared.panel;}
      const p=await savePanelCommand(await getDb(),expectedRevision,command);setPanel(p);setError('');return p;
    }finally{lock.current=false;setBusy(false);if(pendingReload.current){pendingReload.current=false;setTimeout(()=>void reloadRef.current(),0);}}
  };
  const restore=async(imported:Panel)=>{
    if(active)throw new Error('Przywróć kopię w trybie lokalnym. Zastąpienie całego współdzielonego remontu jest zablokowane.');
    if(!panel||lock.current)throw new Error('Poczekaj na zakończenie zapisu.');
    lock.current=true;setBusy(true);try{const next={...imported,revision:panel.revision+1};await writePanel(await getDb(),next,panel.revision);setPanel(next);return next;}finally{lock.current=false;setBusy(false);}
  };
  const openShared=async(id:string)=>{if(!uid)throw new Error('Zaloguj się.');const shared=await getSharedPanel(id),binding={uid,id};await cache(shared,binding);await AsyncStorage.setItem(bindingKey,JSON.stringify(binding));generation.current++;setActive(binding);setPanel(shared.panel);setRole(shared.role);setOffline(false);setError('');};
  const openLocal=async()=>{await AsyncStorage.removeItem(bindingKey);generation.current++;setActive(null);setPanel(await loadOrCreatePanel(await getDb()));setRole('owner');setOffline(false);setError('');};
  return {panel,busy,error,reload,dispatch,restore,auth,active,role,offline,openShared,openLocal};
}
