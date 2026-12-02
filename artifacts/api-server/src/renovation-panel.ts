import express,{type Request,type Response,type NextFunction} from 'express';
import {randomBytes,randomUUID,createHash} from 'node:crypto';
import type {DatabaseSync} from 'node:sqlite';
import {z} from 'zod';
import {validatePanel,applyCommand,commandSchema,PanelError} from '@workspace/renovation-core/engine';
import type {Panel,Role} from '@workspace/renovation-core/model';

type Identity={uid:string;email:string;verified:boolean;authTime:number};
type Options={db:DatabaseSync;firebaseProject:string;firebaseApiKey:string;verifyUser?:(token:string)=>Promise<Identity>;ocr?:(bytes:Buffer)=>Promise<{text:string;confidence:number}>};
class HttpError extends Error{constructor(public status:number,public code:string,message:string){super(message);}}
const fail=(status:number,code:string,message:string):never=>{throw new HttpError(status,code,message);};
const hash=(value:string)=>createHash('sha256').update(value).digest('hex');
const key=z.string().min(8).max(100).regex(/^[a-zA-Z0-9_-]+$/);
const shortId=z.string().min(1).max(100);
const shareRole=z.enum(['editor','contractor','viewer']);
const TERMS_VERSION='2026-11-30';
export function createPanelService(options:Options){
  const {db}=options,router=express.Router();
  db.exec(`CREATE TABLE IF NOT EXISTS remont_workspaces(id TEXT PRIMARY KEY,owner TEXT NOT NULL,operation TEXT NOT NULL,name TEXT NOT NULL,revision INTEGER NOT NULL,state TEXT NOT NULL,UNIQUE(owner,operation));
    CREATE TABLE IF NOT EXISTS remont_members(workspace TEXT NOT NULL,uid TEXT NOT NULL,email TEXT NOT NULL,role TEXT NOT NULL,PRIMARY KEY(workspace,uid));
    CREATE TABLE IF NOT EXISTS remont_invites(hash TEXT PRIMARY KEY,workspace TEXT NOT NULL,email TEXT NOT NULL,role TEXT NOT NULL,expires INTEGER NOT NULL,used_by TEXT);
    CREATE TABLE IF NOT EXISTS remont_ocr_quota(uid TEXT NOT NULL,day TEXT NOT NULL,count INTEGER NOT NULL,PRIMARY KEY(uid,day));
    CREATE TABLE IF NOT EXISTS remont_terms(uid TEXT PRIMARY KEY,version TEXT NOT NULL,accepted_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS remont_blocks(blocker TEXT NOT NULL,blocked TEXT NOT NULL,email TEXT NOT NULL,PRIMARY KEY(blocker,blocked));
    CREATE TABLE IF NOT EXISTS remont_reports(id TEXT PRIMARY KEY,reporter TEXT NOT NULL,email TEXT NOT NULL,workspace TEXT NOT NULL,details TEXT NOT NULL,created_at TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'open',resolution TEXT NOT NULL DEFAULT '');
    CREATE TABLE IF NOT EXISTS remont_moderation_blocks(subject TEXT NOT NULL,kind TEXT NOT NULL,reason TEXT NOT NULL,PRIMARY KEY(subject,kind));`);
  type Authed=Request&{identity:Identity};
  const identity=(req:Request)=>(req as Authed).identity;
  const blocked=(a:string,b:string)=>Boolean(db.prepare('SELECT 1 FROM remont_blocks WHERE (blocker=? AND blocked=?) OR (blocker=? AND blocked=?)').get(a,b,b,a));
  const transact=<T,>(fn:()=>T):T=>{db.exec('BEGIN IMMEDIATE');try{const result=fn();db.exec('COMMIT');return result;}catch(e){db.exec('ROLLBACK');throw e;}};
  const access=(workspace:string,uid:string)=>{
    if(db.prepare("SELECT 1 FROM remont_moderation_blocks WHERE subject=? AND kind='workspace'").get(workspace))fail(403,'moderation','Dostęp do tego remontu został ograniczony po zgłoszeniu. Kontakt: jakatora68@gmail.com.');
    const member=db.prepare('SELECT role FROM remont_members WHERE workspace=? AND uid=?').get(workspace,uid) as {role:Role}|undefined;
    if(!member)fail(404,'not_found','Nie znaleziono remontu lub nie masz już do niego dostępu.');
    if(member!.role!=='owner'&&(db.prepare('SELECT uid FROM remont_members WHERE workspace=?').all(workspace) as {uid:string}[]).some(m=>blocked(uid,m.uid)))fail(403,'blocked','W tym remoncie jest zablokowany kontakt. Możesz opuścić remont w części Współpraca.');
    const row=db.prepare('SELECT state,revision FROM remont_workspaces WHERE id=?').get(workspace) as {state:string;revision:number}|undefined;
    if(!row)fail(404,'not_found','Nie znaleziono remontu.');return {role:member!.role,panel:validatePanel(JSON.parse(row!.state))};
  };
  const store=(panel:Panel)=>db.prepare('UPDATE remont_workspaces SET name=?,revision=?,state=? WHERE id=?').run(panel.name,panel.revision,JSON.stringify(panel),panel.id);
  const verify=options.verifyUser??(async(token:string):Promise<Identity>=>{
    if(!options.firebaseApiKey||!options.firebaseProject)fail(503,'auth_unavailable','Logowanie jest chwilowo niedostępne. Dane lokalne pozostają dostępne.');
    // Firebase validates the signature, project and user account; never trust a decoded JWT alone.
    // source: https://firebase.google.com/docs/reference/rest/auth#section-get-account-info
    let claims:any;try{claims=JSON.parse(Buffer.from(token.split('.')[1],'base64url').toString('utf8'));}catch{fail(401,'auth','Zaloguj się ponownie.');}
    if(claims.aud!==options.firebaseProject||claims.iss!==`https://securetoken.google.com/${options.firebaseProject}`)fail(401,'auth','Nieprawidłowa sesja.');
    const response=await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(options.firebaseApiKey)}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:token}),signal:AbortSignal.timeout(10_000)});
    if(!response.ok)fail(response.status>=500?503:401,'auth','Nie można potwierdzić sesji. Zaloguj się ponownie.');
    const data=await response.json() as any,user=data.users?.[0];
    if(!user?.localId||user.localId!==claims.sub||user.disabled)fail(401,'auth','Konto nie jest aktywne.');
    return {uid:user.localId,email:user.email??'',verified:user.emailVerified===true,authTime:Number(claims.auth_time)||0};
  });
  router.get('/config',(_req,res)=>res.json({enabled:Boolean(options.firebaseApiKey&&options.firebaseProject),firebaseProject:options.firebaseProject,firebaseApiKey:options.firebaseApiKey,ocr:Boolean(options.ocr)}));
  router.use(async(req,res,next)=>{try{const header=req.headers.authorization;if(!header?.startsWith('Bearer ')||header.length>12000)fail(401,'auth','Zaloguj się, aby otworzyć współdzielony remont.');(req as Authed).identity=await verify(header!.slice(7));if(db.prepare("SELECT 1 FROM remont_moderation_blocks WHERE subject=? AND kind='user'").get(identity(req).uid)&&req.path!=='/account')fail(403,'moderation','Konto ma ograniczony dostęp do współpracy. Kontakt: jakatora68@gmail.com.');res.setHeader('Cache-Control','no-store');next();}catch(e){next(e);}});
  router.use(express.json({limit:'12mb'}));
  router.get('/terms',(req,res)=>res.json({version:TERMS_VERSION,accepted:!!db.prepare('SELECT 1 FROM remont_terms WHERE uid=? AND version=?').get(identity(req).uid,TERMS_VERSION)}));
  router.post('/terms',(req,res)=>{z.object({version:z.literal(TERMS_VERSION),accepted:z.literal(true)}).strict().parse(req.body);db.prepare('INSERT INTO remont_terms(uid,version,accepted_at) VALUES(?,?,?) ON CONFLICT(uid) DO UPDATE SET version=excluded.version,accepted_at=excluded.accepted_at').run(identity(req).uid,TERMS_VERSION,new Date().toISOString());res.json({accepted:true,version:TERMS_VERSION});});
  router.use((req,_res,next)=>{if(req.method==='POST'&&(req.path==='/workspaces'||req.path==='/invites/accept'||req.path.endsWith('/commands')||req.path.endsWith('/invites'))&&!db.prepare('SELECT 1 FROM remont_terms WHERE uid=? AND version=?').get(identity(req).uid,TERMS_VERSION))return next(new HttpError(428,'terms','Przejdź do części Współpraca i zaakceptuj zasady wspólnego remontu przed udostępnianiem treści.'));next();});
  router.get('/blocks',(req,res)=>res.json({blocks:db.prepare('SELECT blocked AS uid,email FROM remont_blocks WHERE blocker=?').all(identity(req).uid)}));
  router.delete('/blocks/:uid',(req,res)=>{db.prepare('DELETE FROM remont_blocks WHERE blocker=? AND blocked=?').run(identity(req).uid,String(req.params.uid));res.json({removed:true});});
  router.post('/workspaces/:id/leave',(req,res)=>{const uid=identity(req).uid,id=String(req.params.id),member=db.prepare('SELECT role FROM remont_members WHERE workspace=? AND uid=?').get(id,uid) as {role:string}|undefined;if(member?.role==='owner')fail(403,'owner','Właściciel nie może opuścić własnego remontu.');db.prepare('DELETE FROM remont_members WHERE workspace=? AND uid=?').run(id,uid);db.prepare('DELETE FROM remont_invites WHERE workspace=? AND email=?').run(id,identity(req).email.toLowerCase());res.json({left:true});});
  router.post('/workspaces/:id/block',(req,res)=>{const user=identity(req),id=String(req.params.id),{uid}=z.object({uid:shortId}).strict().parse(req.body);const state=access(id,user.uid);const target=db.prepare('SELECT email FROM remont_members WHERE workspace=? AND uid=?').get(id,uid) as {email:string}|undefined;if(!target||uid===user.uid)fail(422,'member','Wybierz inną osobę z tego remontu.');transact(()=>{db.prepare('INSERT OR IGNORE INTO remont_blocks(blocker,blocked,email) VALUES(?,?,?)').run(user.uid,uid,target!.email);const removed=state.role==='owner'?uid:user.uid;db.prepare('DELETE FROM remont_members WHERE workspace=? AND uid=?').run(id,removed);db.prepare('DELETE FROM remont_invites WHERE workspace=? AND email=?').run(id,state.role==='owner'?target!.email.toLowerCase():user.email.toLowerCase());});res.json({blocked:true,left:state.role!=='owner'});});
  router.post('/workspaces/:id/reports',(req,res)=>{const user=identity(req),id=String(req.params.id);access(id,user.uid);const {details}=z.object({details:z.string().trim().min(10).max(4000)}).strict().parse(req.body);const count=db.prepare("SELECT COUNT(*) AS n FROM remont_reports WHERE reporter=? AND status='open'").get(user.uid) as {n:number};if(count.n>=10)fail(429,'quota','Masz już 10 otwartych zgłoszeń. Kontakt: jakatora68@gmail.com.');const reportId=randomUUID();db.prepare('INSERT INTO remont_reports(id,reporter,email,workspace,details,created_at) VALUES(?,?,?,?,?,?)').run(reportId,user.uid,user.email,id,details,new Date().toISOString());res.status(201).json({id:reportId,received:true});});
  router.get('/workspaces',(req,res)=>{
    const rows=db.prepare('SELECT w.id,w.name,w.revision,m.role FROM remont_workspaces w JOIN remont_members m ON m.workspace=w.id WHERE m.uid=? ORDER BY w.name').all(identity(req).uid);res.json({workspaces:rows});
  });
  router.post('/workspaces',(req,res)=>{
    const input=z.object({operationId:key,panel:z.unknown()}).strict().parse(req.body),user=identity(req);
    const prior=db.prepare('SELECT id FROM remont_workspaces WHERE owner=? AND operation=?').get(user.uid,input.operationId) as {id:string}|undefined;
    if(prior)return res.json(access(prior.id,user.uid));
    const p=validatePanel(input.panel);p.id=randomUUID();p.revision=0;
    // Imported history is retained as local history, not represented as a server attestation.
    p.history=p.history.map(h=>({...h,actor:'imported-local'}));
    p.history.push({id:input.operationId,at:new Date().toISOString(),actor:user.uid,action:'Utworzono współdzielony remont z kopii lokalnej'});
    validatePanel(p);
    transact(()=>{
      const count=db.prepare('SELECT COUNT(*) AS n FROM remont_workspaces WHERE owner=?').get(user.uid) as {n:number};
      if(count.n>=5)fail(409,'quota','Możesz prowadzić maksymalnie 5 własnych współdzielonych remontów.');
      db.prepare('INSERT INTO remont_workspaces(id,owner,operation,name,revision,state) VALUES(?,?,?,?,?,?)').run(p.id,user.uid,input.operationId,p.name,p.revision,JSON.stringify(p));
      db.prepare('INSERT INTO remont_members(workspace,uid,email,role) VALUES(?,?,?,?)').run(p.id,user.uid,user.email,'owner');
    });return res.status(201).json({panel:p,role:'owner'});
  });
  router.get('/workspaces/:id',(req,res)=>res.json(access(String(req.params.id),identity(req).uid)));
  router.post('/workspaces/:id/commands',(req,res)=>{
    const input=z.object({operationId:key,expectedRevision:z.number().int().nonnegative(),command:commandSchema}).strict().parse(req.body),user=identity(req);
    const result=transact(()=>{
      const state=access(String(req.params.id),user.uid);
      if(state.role==='viewer')fail(403,'forbidden','Masz dostęp tylko do odczytu.');
      if(state.panel.history.some(h=>h.id===input.operationId))return state;
      if(state.panel.revision!==input.expectedRevision)fail(409,'conflict','Ktoś zmienił remont. Pobierz nowszą wersję i sprawdź swoją zmianę przed ponownym zapisem.');
      const next=applyCommand(state.panel,input.command,user.uid,state.role,new Date().toISOString(),input.operationId);store(next);return {panel:next,role:state.role};
    });res.json(result);
  });
  router.get('/workspaces/:id/members',(req,res)=>{
    access(String(req.params.id),identity(req).uid);
    res.json({members:db.prepare('SELECT uid,email,role FROM remont_members WHERE workspace=?').all(String(req.params.id))});
  });
  router.post('/workspaces/:id/invites',(req,res)=>{
    const user=identity(req),workspace=String(req.params.id),state=access(workspace,user.uid);
    if(state.role!=='owner')fail(403,'forbidden','Zaproszenia tworzy właściciel.');
    if(!user.verified)fail(403,'verify_email','Najpierw potwierdź adres e-mail konta.');
    const input=z.object({email:z.string().email().max(254),role:shareRole}).strict().parse(req.body),token=randomBytes(24).toString('base64url'),expires=Date.now()+48*3600_000;
    transact(()=>{
      db.prepare('DELETE FROM remont_invites WHERE expires < ?').run(Date.now());
      db.prepare('DELETE FROM remont_invites WHERE workspace=? AND email=? AND used_by IS NULL').run(workspace,input.email.toLowerCase());
      const count=db.prepare('SELECT COUNT(*) AS n FROM remont_invites WHERE workspace=?').get(workspace) as {n:number};if(count.n>=30)fail(429,'quota','Limit zaproszeń. Poczekaj na wygaśnięcie poprzednich.');
      db.prepare('INSERT INTO remont_invites(hash,workspace,email,role,expires) VALUES(?,?,?,?,?)').run(hash(token),workspace,input.email.toLowerCase(),input.role,expires);
    });res.status(201).json({token,expiresAt:new Date(expires).toISOString(),email:input.email,role:input.role});
  });
  router.post('/invites/accept',(req,res)=>{
    const user=identity(req),input=z.object({token:z.string().regex(/^[a-zA-Z0-9_-]{32}$/)}).strict().parse(req.body);
    if(!user.verified)fail(403,'verify_email','Potwierdź adres e-mail przed przyjęciem zaproszenia.');
    const result=transact(()=>{
      const invite=db.prepare('SELECT * FROM remont_invites WHERE hash=?').get(hash(input.token)) as {workspace:string;email:string;role:Role;expires:number;used_by:string|null}|undefined;
      if(!invite||invite.expires<=Date.now()||invite.email!==user.email.toLowerCase()||(invite.used_by&&invite.used_by!==user.uid))fail(404,'invite','Zaproszenie wygasło, zostało użyte lub dotyczy innego adresu e-mail.');
      if((db.prepare('SELECT uid FROM remont_members WHERE workspace=?').all(invite!.workspace) as {uid:string}[]).some(m=>blocked(user.uid,m.uid)))fail(403,'blocked','Nie można dołączyć do remontu z zablokowanym kontaktem.');
      if(invite!.used_by===user.uid)return access(invite!.workspace,user.uid);
      const count=db.prepare('SELECT COUNT(*) AS n FROM remont_members WHERE workspace=?').get(invite!.workspace) as {n:number};if(count.n>=12)fail(409,'quota','Ten remont ma już maksymalną liczbę osób.');
      if(!db.prepare('SELECT 1 FROM remont_workspaces WHERE id=?').get(invite!.workspace))fail(404,'invite','Remont już nie istnieje.');
      const old=db.prepare('SELECT role FROM remont_members WHERE workspace=? AND uid=?').get(invite!.workspace,user.uid) as {role:Role}|undefined;
      if(!old)db.prepare('INSERT INTO remont_members(workspace,uid,email,role) VALUES(?,?,?,?)').run(invite!.workspace,user.uid,user.email,invite!.role);
      db.prepare('UPDATE remont_invites SET used_by=? WHERE hash=?').run(user.uid,hash(input.token));
      return access(invite!.workspace,user.uid);
    });res.json(result);
  });
  router.delete('/workspaces/:id/members/:uid',(req,res)=>{
    const owner=identity(req),workspace=String(req.params.id),uid=String(req.params.uid);
    transact(()=>{const state=access(workspace,owner.uid);if(state.role!=='owner'||uid===owner.uid)fail(403,'forbidden','Właściciel może odebrać dostęp pozostałym osobom.');
      const member=db.prepare('SELECT email FROM remont_members WHERE workspace=? AND uid=?').get(workspace,uid) as {email:string}|undefined;
      db.prepare('DELETE FROM remont_members WHERE workspace=? AND uid=?').run(workspace,uid);
      if(member)db.prepare('DELETE FROM remont_invites WHERE workspace=? AND email=?').run(workspace,member.email.toLowerCase());
      state.panel.revision++;state.panel.history.push({id:randomUUID(),at:new Date().toISOString(),actor:owner.uid,action:'Odebrano dostęp osobie współpracującej'});store(validatePanel(state.panel));
    });res.json({removed:true});
  });
  router.delete('/account',(req,res)=>{
    const user=identity(req);if(Date.now()/1000-user.authTime>300)fail(401,'recent_login','Zaloguj się ponownie przed usunięciem konta i danych.');
    transact(()=>{
      const owned=db.prepare('SELECT id FROM remont_workspaces WHERE owner=?').all(user.uid) as {id:string}[];
      for(const row of owned){db.prepare('DELETE FROM remont_invites WHERE workspace=?').run(row.id);db.prepare('DELETE FROM remont_members WHERE workspace=?').run(row.id);db.prepare('DELETE FROM remont_workspaces WHERE id=?').run(row.id);}
      db.prepare('DELETE FROM remont_members WHERE uid=?').run(user.uid);db.prepare('DELETE FROM remont_invites WHERE email=?').run(user.email.toLowerCase());db.prepare('DELETE FROM remont_ocr_quota WHERE uid=?').run(user.uid);
      db.prepare('DELETE FROM remont_terms WHERE uid=?').run(user.uid);db.prepare('DELETE FROM remont_blocks WHERE blocker=? OR blocked=?').run(user.uid,user.uid);db.prepare('UPDATE remont_reports SET reporter=?,email=? WHERE reporter=?').run('deleted-account','',user.uid);
    });res.json({deleted:true});
  });
  let ocrBusy=false;
  router.post('/receipt',async(req,res,next)=>{try{
    if(!options.ocr)fail(503,'ocr_unavailable','Odczyt zdjęć jest chwilowo niedostępny. Kwoty możesz wpisać ręcznie.');
    const input=z.object({data:z.string().min(12).max(2_000_000).regex(/^[A-Za-z0-9+/]+={0,2}$/),mime:z.literal('image/jpeg')}).strict().parse(req.body);
    const bytes=Buffer.from(input.data,'base64');if(bytes[0]!==0xff||bytes[1]!==0xd8||bytes[2]!==0xff)fail(400,'image','Nieprawidłowe zdjęcie JPEG.');
    if(ocrBusy)fail(429,'ocr_busy','Trwa odczyt innego dokumentu. Spróbuj ponownie za chwilę.');
    const uid=identity(req).uid,day=new Date().toISOString().slice(0,10);
    transact(()=>{db.prepare('DELETE FROM remont_ocr_quota WHERE day < ?').run(day);const row=db.prepare('SELECT count FROM remont_ocr_quota WHERE uid=? AND day=?').get(uid,day) as {count:number}|undefined;if((row?.count??0)>=10)fail(429,'quota','Wykorzystano 10 odczytów dokumentów na dziś. Możesz nadal wpisywać dane ręcznie.');db.prepare('INSERT INTO remont_ocr_quota(uid,day,count) VALUES(?,?,1) ON CONFLICT(uid,day) DO UPDATE SET count=count+1').run(uid,day);});
    ocrBusy=true;try{const result=await options.ocr!(bytes);res.json({text:result.text.slice(0,20000),confidence:result.confidence,requiresConfirmation:true});}finally{ocrBusy=false;}
  }catch(e){next(e);}});
  router.use((error:any,_req:Request,res:Response,_next:NextFunction)=>{
    if(error instanceof HttpError)return res.status(error.status).json({code:error.code,message:error.message});
    if(error instanceof PanelError)return res.status(error.code==='forbidden'?403:422).json({code:error.code,message:error.message});
    if(error instanceof z.ZodError)return res.status(422).json({code:'validation',message:'Sprawdź wymagane pola, kwoty i daty. Nie zapisano zmiany.'});
    if(error?.type==='entity.too.large')return res.status(413).json({code:'size',message:'Zdjęcie lub panel jest zbyt duży.'});
    return res.status(503).json({code:'unavailable',message:'Nie udało się potwierdzić operacji. Odśwież dane przed jej ponowieniem.'});
  });
  // Mounted exclusively behind the host's adminRequired middleware.
  const moderationRouter=express.Router();
  moderationRouter.get('/reports',(_req,res)=>res.json({reports:db.prepare('SELECT * FROM remont_reports ORDER BY created_at DESC LIMIT 100').all()}));
  moderationRouter.get('/reports/:id',(req,res)=>{const report=db.prepare('SELECT * FROM remont_reports WHERE id=?').get(String(req.params.id)) as {workspace:string}|undefined;if(!report)return res.status(404).json({message:'Report not found'});const workspace=db.prepare('SELECT owner,state FROM remont_workspaces WHERE id=?').get(report.workspace);return res.json({report,workspace});});
  moderationRouter.post('/reports/:id/resolve',(req,res)=>{const input=z.object({action:z.enum(['dismiss','block_workspace','block_owner']),reason:z.string().trim().min(10).max(1000)}).safeParse(req.body);if(!input.success)return res.status(422).json({message:'Invalid resolution'});const report=db.prepare('SELECT workspace FROM remont_reports WHERE id=?').get(String(req.params.id)) as {workspace:string}|undefined;if(!report)return res.sendStatus(404);transact(()=>{if(input.data.action!=='dismiss'){const owner=db.prepare('SELECT owner FROM remont_workspaces WHERE id=?').get(report.workspace) as {owner:string}|undefined;if(input.data.action==='block_owner'&&!owner)throw Error('Missing workspace');db.prepare('INSERT OR REPLACE INTO remont_moderation_blocks(subject,kind,reason) VALUES(?,?,?)').run(input.data.action==='block_owner'?owner!.owner:report.workspace,input.data.action==='block_owner'?'user':'workspace',input.data.reason);}db.prepare('UPDATE remont_reports SET status=?,resolution=? WHERE id=?').run('resolved',input.data.reason,String(req.params.id));});return res.json({resolved:true});});
  moderationRouter.delete('/blocks/:kind/:subject',(req,res)=>{db.prepare('DELETE FROM remont_moderation_blocks WHERE kind=? AND subject=?').run(String(req.params.kind),String(req.params.subject));res.json({removed:true});});
  return {router,moderationRouter};
}
