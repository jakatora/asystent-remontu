import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {runInNewContext} from 'node:vm';
import {createRequire} from 'node:module';

// Exercise the real network/session module. Only native keychain storage is replaced.
async function subject(){
  let release:((value:any)=>void)|undefined;
  const result=await build({entryPoints:[new URL('./cloud.ts',import.meta.url).pathname.replace(/^\/([A-Z]:)/,'$1')],bundle:true,platform:'node',format:'cjs',write:false,plugins:[{name:'keychain-test',setup(b){b.onResolve({filter:/^\.\/sessionStore$/},()=>({path:'storage',namespace:'test'}));b.onLoad({filter:/.*/,namespace:'test'},()=>({contents:'export async function readRefreshToken(){return null}; export async function saveRefreshToken(){}; export async function clearRefreshToken(){}',loader:'js'}));}}]});
  const fetch=async(url:string,options:any)=>{
    if(url.endsWith('/config'))return {ok:true,json:async()=>({enabled:true,firebaseProject:'test',firebaseApiKey:'test',ocr:true})};
    if(url.includes('accounts:signInWithPassword')){const {email}=JSON.parse(options.body);return {ok:true,json:async()=>({idToken:email.padEnd(40,'x'),refreshToken:'test-refresh-token',expiresIn:3600})};}
    if(url.includes('accounts:lookup'))return {ok:true,json:async()=>({users:[{localId:JSON.parse(options.body).idToken,email:'qa@example.invalid',emailVerified:true}]})};
    return new Promise(r=>{release=r;});
  };
  const module={exports:{} as any};runInNewContext(result.outputFiles[0].text,{module,exports:module.exports,require:createRequire(import.meta.url),process:{env:{}},fetch,AbortSignal,URL,console,setTimeout,clearTimeout});
  return {api:module.exports,respond:()=>{assert(release,'Request reached the transport');release({status:200,ok:true,json:async()=>({workspaces:[{name:'Private former account'}]})});}};
}
for(const next of ['logout','another-account'])test(`late workspace response is rejected after ${next}`,async()=>{
  const {api,respond}=await subject();await api.login('first@example.invalid','test-password');
  const request=api.cloudRequest('/workspaces');await new Promise(r=>setImmediate(r));
  if(next==='logout')await api.signOut();else await api.login('second@example.invalid','test-password');
  respond();await assert.rejects(request,(e:any)=>e.code==='session_changed');
  if(next==='logout')await assert.rejects(api.sessionToken(),/Zaloguj/);else assert.match(await api.sessionToken(),/^second@example.invalid/);
});
