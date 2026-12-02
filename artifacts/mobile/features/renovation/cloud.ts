import {useEffect,useSyncExternalStore} from 'react';
import {z} from 'zod';
import {readRefreshToken,saveRefreshToken,clearRefreshToken} from './sessionStore';
import {validatePanel,type PanelCommand} from './engine';
import type {Panel,Role} from './model';

export const panelApiUrl=(process.env.EXPO_PUBLIC_PANEL_API_URL||'https://backend-production-a43e3.up.railway.app/api/remont/panel').replace(/\/$/,'');
type Session={uid:string;email:string;verified:boolean;idToken:string;refreshToken:string;expiresAt:number};
type AuthState={session:Session|null;loading:boolean;error:string};
let state:AuthState={session:null,loading:false,error:''};
let authEpoch=0,sessionWrites:Promise<void>=Promise.resolve();
const writeSession=(action:()=>Promise<void>)=>sessionWrites=sessionWrites.catch(()=>{}).then(action);
const listeners=new Set<()=>void>();const publish=(next:AuthState)=>{state=next;listeners.forEach(f=>f());};
let configPromise:Promise<{enabled:boolean;firebaseProject:string;firebaseApiKey:string;ocr:boolean}>|null=null;
export function cloudConfig(){return configPromise??=(async()=>{const r=await fetch(panelApiUrl+'/config',{signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('Współdzielenie jest chwilowo niedostępne. Możesz nadal pracować lokalnie.');const config=z.object({enabled:z.boolean(),firebaseProject:z.string(),firebaseApiKey:z.string(),ocr:z.boolean()}).parse(await r.json());if(!config.enabled)throw Error('Logowanie nie jest jeszcze dostępne.');return config;})().catch(e=>{configPromise=null;throw e;});}
const authMessage=(message:string)=>({EMAIL_EXISTS:'Ten adres ma już konto. Wybierz logowanie.',INVALID_LOGIN_CREDENTIALS:'Adres e-mail lub hasło jest nieprawidłowe.',INVALID_PASSWORD:'Adres e-mail lub hasło jest nieprawidłowe.',EMAIL_NOT_FOUND:'Adres e-mail lub hasło jest nieprawidłowe.',TOO_MANY_ATTEMPTS_TRY_LATER:'Zbyt wiele prób. Spróbuj ponownie później.',TOKEN_EXPIRED:'Sesja wygasła. Zaloguj się ponownie.',USER_DISABLED:'Konto zostało wyłączone.',INVALID_EMAIL:'Sprawdź adres e-mail.',CREDENTIAL_TOO_OLD_LOGIN_AGAIN:'Zaloguj się ponownie przed tą operacją.'}[message]??(message.startsWith('WEAK_PASSWORD')?'Użyj silniejszego hasła (co najmniej 10 znaków).':'Nie udało się potwierdzić konta. Sprawdź połączenie i spróbuj ponownie.'));
async function firebaseAction(action:string,body:object){const config=await cloudConfig();const r=await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:${action}?key=${encodeURIComponent(config.firebaseApiKey)}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(15000)});const result=await r.json();if(!r.ok)throw Error(authMessage(result.error?.message??''));return result;}
async function acceptSession(data:any,epoch:number){
  const token=z.string().min(30).parse(data.idToken),refresh=z.string().min(10).parse(data.refreshToken);
  const lookup=await firebaseAction('lookup',{idToken:token}),user=lookup.users?.[0];if(!user?.localId)throw Error('Nie można potwierdzić konta.');
  const session:Session={uid:user.localId,email:user.email??'',verified:user.emailVerified===true,idToken:token,refreshToken:refresh,expiresAt:Date.now()+Number(data.expiresIn??3600)*1000};
  await writeSession(async()=>{if(epoch!==authEpoch)throw Error('Sesja została zmieniona.');await saveRefreshToken(refresh);});
  if(epoch!==authEpoch)throw Error('Sesja została zmieniona.');publish({session,loading:false,error:''});return session;
}
let refreshPromise:{epoch:number;promise:Promise<Session>}|null=null;
async function refreshSession(refreshToken:string){
  const epoch=authEpoch;if(refreshPromise?.epoch===epoch)return refreshPromise.promise;
  const promise=(async()=>{const config=await cloudConfig();const r=await fetch(`https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(config.firebaseApiKey)}`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:`grant_type=refresh_token&refresh_token=${encodeURIComponent(refreshToken)}`,signal:AbortSignal.timeout(15000)});const data=await r.json();if(!r.ok)throw Error(authMessage(data.error?.message??''));return acceptSession({idToken:data.id_token,refreshToken:data.refresh_token,expiresIn:data.expires_in},epoch);})().finally(()=>{if(refreshPromise?.epoch===epoch)refreshPromise=null;});
  refreshPromise={epoch,promise};return promise;
}
let initialized=false;
export async function initSession(){if(initialized)return;initialized=true;const epoch=authEpoch;publish({...state,loading:true});try{const token=await readRefreshToken();if(epoch!==authEpoch)return;if(token)await refreshSession(token);else publish({session:null,loading:false,error:''});}catch(e){if(epoch===authEpoch)publish({session:null,loading:false,error:e instanceof Error?e.message:'Nie udało się wznowić sesji.'});}}
export function usePanelAuth(){useEffect(()=>{void initSession();},[]);return useSyncExternalStore(cb=>{listeners.add(cb);return()=>{listeners.delete(cb);};},()=>state,()=>state);}
export async function login(email:string,password:string,register=false){
  if(!z.string().email().safeParse(email.trim()).success)throw Error('Sprawdź adres e-mail.');
  if(register&&password.length<10)throw Error('Hasło musi mieć co najmniej 10 znaków.');
  const epoch=++authEpoch;const result=await firebaseAction(register?'signUp':'signInWithPassword',{email:email.trim(),password,returnSecureToken:true});return acceptSession(result,epoch);
}
export async function signOut(){++authEpoch;publish({session:null,loading:false,error:''});await writeSession(clearRefreshToken);}
export async function sessionToken(){if(!state.session)throw Error('Zaloguj się, aby pracować wspólnie.');return (state.session.expiresAt>Date.now()+60000?state.session:await refreshSession(state.session.refreshToken)).idToken;}
export async function refreshIdentity(){if(!state.session)throw Error('Zaloguj się ponownie.');return refreshSession(state.session.refreshToken);}
export async function sendVerification(){return firebaseAction('sendOobCode',{requestType:'VERIFY_EMAIL',idToken:await sessionToken()});}
export async function resetPassword(email:string){if(!z.string().email().safeParse(email.trim()).success)throw Error('Wpisz poprawny adres e-mail.');await firebaseAction('sendOobCode',{requestType:'PASSWORD_RESET',email:email.trim()});}
export class CloudError extends Error{constructor(public status:number,public code:string,message:string){super(message);}}
export async function cloudRequest(path:string,body?:object,method=body?'POST':'GET'){
  const epoch=authEpoch,token=await sessionToken();
  const ensureSession=()=>{if(epoch!==authEpoch)throw new CloudError(409,'session_changed','Sesja została zmieniona.');};ensureSession();
  const r=await fetch(panelApiUrl+path,{method,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(path==='/receipt'?75000:20000)});
  let data:any;try{data=await r.json();}catch{throw new CloudError(r.status,'network','Serwer nie potwierdził operacji. Odśwież dane przed ponowieniem.');}
  ensureSession();
  if(!r.ok)throw new CloudError(r.status,data.code??'network',data.message??'Nie udało się potwierdzić operacji.');return data;
}
export type SharedPanel={panel:Panel;role:Role};
function parseShared(raw:any):SharedPanel{return {panel:validatePanel(raw.panel),role:z.enum(['owner','editor','contractor','viewer']).parse(raw.role)};}
export const getSharedPanel=async(id:string)=>parseShared(await cloudRequest('/workspaces/'+encodeURIComponent(id)));
export const createSharedPanel=async(panel:Panel,operationId:string)=>parseShared(await cloudRequest('/workspaces',{panel,operationId}));
export const sendPanelCommand=async(id:string,revision:number,command:PanelCommand,operationId:string)=>parseShared(await cloudRequest(`/workspaces/${encodeURIComponent(id)}/commands`,{expectedRevision:revision,command,operationId}));
export async function deleteCloudAccount(email:string,password:string){await login(email,password);await cloudRequest('/account',undefined,'DELETE');await firebaseAction('delete',{idToken:await sessionToken()});await signOut();}
