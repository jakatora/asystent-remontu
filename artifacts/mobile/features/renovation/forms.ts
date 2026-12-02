import * as m from './model';
import {parseMoney,type Collection} from './engine';
import {newId} from './persistence';
export type Option={value:string;label:string};
export type Field={key:string;label:string;kind?:'money'|'optionalMoney'|'number'|'optionalNumber'|'date'|'time'|'select'|'multi'|'long'|'boolean'|'password'|'email';options?:Option[];hint?:string;required?:boolean};
const options=(values:Record<string,string>)=>Object.entries(values).map(([value,label])=>({value,label}));
export const labels:Record<Collection,string>={expenses:'Wydatki',tasks:'Plan prac',orders:'Zakupy i dostawy',defects:'Usterki',inspections:'Odbiory',stock:'Pozostałe materiały',documents:'Dokumenty',scope:'Zakres wyceny',bids:'Oferty wykonawców',changes:'Dodatkowe prace',compatibility:'Zgodność materiałów'};
export const statusLabels:Record<string,string>={planned:'Planowane',ordered:'Zamówione',settled:'Rozliczone',cancelled:'Anulowane',todo:'Do zrobienia',doing:'W trakcie',done:'Zakończone',dispatched:'W drodze',received:'Odebrane',open:'Zgłoszona',repairing:'W naprawie',ready:'Do sprawdzenia',accepted:'Odebrane',draft:'W trakcie',proposed:'Do decyzji',approved:'Zatwierdzone',rejected:'Odrzucone',unknown:'Brak potwierdzenia',confirmed:'Potwierdzono w dokumentacji',conflict:'Niezgodność',pass:'Sprawdzone — OK',fail:'Do poprawy',pending:'Do sprawdzenia','not-applicable':'Nie dotyczy',included:'W cenie',excluded:'Poza ofertą'};
const select=(key:string,label:string,values:Record<string,string>):Field=>({key,label,kind:'select',options:options(values)});
const title:Field={key:'title',label:'Nazwa',required:true};
const notes:Field={key:'notes',label:'Uwagi',kind:'long'};
const schema={expenses:m.expenseSchema,tasks:m.taskSchema,orders:m.orderSchema,defects:m.defectSchema,inspections:m.inspectionSchema,stock:m.stockSchema,documents:m.documentSchema,scope:m.scopeSchema,bids:m.bidSchema,changes:m.changeSchema,compatibility:m.compatibilitySchema};
const categories={materials:'Materiały',labor:'Robocizna',transport:'Transport',tools:'Narzędzia',other:'Inne'};
export function newRecord(collection:Collection){
  const base={id:newId(),createdAt:new Date().toISOString(),archived:false};
  const extras:Record<Collection,object>={
    expenses:{title:'Nowy wydatek',category:'materials',amount:0,paid:0,state:'planned'},
    tasks:{title:'Nowe zadanie',status:'todo'},
    orders:{title:'Nowe zamówienie',status:'planned',availability:'unknown'},
    defects:{title:'Nowa usterka',status:'open'},
    inspections:{title:'Odbiór etapu',status:'draft',checks:['Wykonano cały uzgodniony zakres','Sprawdzono wygląd i działanie','Zapisano i usunięto zauważone usterki','Odebrano dokumentację i instrukcje'].map(title=>({id:newId(),title,result:'pending',notes:'',documentIds:[]}))},
    stock:{name:'Pozostały materiał',quantity:0,unit:'szt.'},
    documents:{title:'Dokument',kind:'receipt',mime:'image/jpeg',data:'/9j/AAAA'},
    scope:{title:'Pozycja zakresu',category:'labor'},
    bids:{contractor:'Wykonawca',lines:[]},
    changes:{title:'Dodatkowa praca',amount:0,delayDays:0,status:'proposed',author:'local-owner'},
    compatibility:{title:'Układ materiałów',system:'tile',products:'',substrate:'',checks:['Podłoże dopuszczone dla produktu','Zgodność kolejnych warstw','Wilgotność i temperatura zastosowania','Czas oczekiwania przed następną warstwą'].map(title=>({id:newId(),title,result:'unknown',sourceUrl:null,notes:''}))},
  };
  return schema[collection].parse({...base,...extras[collection]}) as unknown as Record<string,any>;
}
export function fieldsFor(collection:Collection,p:m.Panel):Field[]{
  const project:Field={key:'projectId',label:'Projekt / pomieszczenie',kind:'select',options:[{value:'',label:'Cały remont'},...p.projects.map(p=>({value:p.id,label:p.name}))]};
  const doc:Field={key:'documentId',label:'Dokument zakupu',kind:'select',options:[{value:'',label:'Bez dokumentu'},...p.documents.filter(d=>!d.archived).map(d=>({value:d.id,label:d.title}))]};
  switch(collection){
    case 'expenses':return [title,project,select('category','Rodzaj wydatku',categories),{key:'amount',label:'Całkowita kwota brutto (zł)',kind:'money'},{key:'paid',label:'Już zapłacono (zł)',kind:'money'},select('state','Stan',{planned:'Planowane',ordered:'Zamówione / zobowiązanie',settled:'W całości rozliczone',cancelled:'Anulowane — zapłacona kwota pozostaje w historii'}),{key:'supplier',label:'Sklep lub wykonawca'},{key:'purchaseDate',label:'Data zakupu',kind:'date'},{key:'dueDate',label:'Termin płatności',kind:'date'},{key:'orderId',label:'Powiązane zamówienie (bez podwójnego liczenia)',kind:'select',options:[{value:'',label:'Nie dotyczy'},...p.orders.map(o=>({value:o.id,label:o.title}))]},doc,notes];
    case 'tasks':return [title,project,{key:'dueDate',label:'Termin wykonania',kind:'date'},select('status','Stan',{todo:'Do zrobienia',doing:'W trakcie',done:'Zakończone'}),{key:'assignee',label:'Osoba odpowiedzialna'},{key:'dependsOn',label:'Najpierw zakończ zadania',kind:'multi',options:p.tasks.filter(t=>!t.archived).map(t=>({value:t.id,label:t.title}))},{key:'orderIds',label:'Potrzebne zamówienia',kind:'multi',options:p.orders.filter(o=>!o.archived).map(o=>({value:o.id,label:o.title}))},{key:'compatibilityIds',label:'Wymagane sprawdzenia materiałów',kind:'multi',options:p.compatibility.filter(c=>!c.archived).map(c=>({value:c.id,label:c.title}))},{key:'notBefore',label:'Można zacząć najwcześniej',kind:'time',hint:'Np. koniec schnięcia z karty technicznej, przy warunkach podanych poniżej.'},{key:'waitReason',label:'Powód i warunki oczekiwania',kind:'long'},{key:'sourceUrl',label:'Źródło czasu oczekiwania (https://)'},notes];
    case 'orders':return [title,project,{key:'supplier',label:'Sklep / dostawca'},select('status','Stan',{planned:'Planuję zakup',ordered:'Zamówione',dispatched:'W drodze',received:'Odebrane',cancelled:'Anulowane'}),{key:'needBy',label:'Materiały potrzebne do',kind:'date'},{key:'arrivalDate',label:'Termin podany przez sklep',kind:'date'},select('availability','Dostępność',{unknown:'Niepotwierdzona',confirmed:'Potwierdzona przez sklep',unavailable:'Niedostępne'}),{key:'confirmedAt',label:'Kiedy sklep potwierdził dane',kind:'time'},{key:'validUntil',label:'Do kiedy potwierdzenie jest ważne',kind:'time'},{key:'goods',label:'Towar brutto (zł)',kind:'optionalMoney'},{key:'shipping',label:'Dostawa (zł)',kind:'optionalMoney',hint:'Puste = brak wyceny. Zero wpisz tylko dla potwierdzonej bezpłatnej dostawy.'},{key:'carrying',label:'Wniesienie / rozładunek (zł)',kind:'optionalMoney',hint:'Uwzględnij piętro, windę i dostęp dla samochodu. Zero = brak opłaty lub usługi.'},{key:'reference',label:'Numer zamówienia'},{key:'sourceUrl',label:'Link do oferty lub potwierdzenia (https://)'},{key:'accessNotes',label:'Warunki dostawy i odbioru',kind:'long'}];
    case 'defects':return [title,project,{key:'location',label:'Dokładne miejsce'},{key:'assignee',label:'Kto ma poprawić'},{key:'dueDate',label:'Termin poprawki',kind:'date'},select('status','Stan',{open:'Zgłoszona',repairing:'W naprawie',ready:'Gotowa do sprawdzenia',accepted:'Sprawdzona i odebrana'}),{key:'documentIds',label:'Zdjęcia i dokumenty',kind:'multi',options:p.documents.filter(d=>!d.archived).map(d=>({value:d.id,label:d.title}))},notes];
    case 'inspections':return [title,project,{key:'defectIds',label:'Usterki wymagające usunięcia przed odbiorem',kind:'multi',options:p.defects.filter(d=>!d.archived).map(d=>({value:d.id,label:d.title}))},{key:'specialistRequired',label:'Ten etap wymaga pomiarów / odbioru specjalisty',kind:'boolean'},{key:'professionalRecord',label:'Numer protokołu, specjalista i wynik',kind:'long'},select('status','Decyzja',{draft:'Jeszcze sprawdzam',accepted:'Odbieram etap'})];
    case 'stock':return [{key:'name',label:'Materiał',required:true},{key:'quantity',label:'Ilość pozostawiona na początku',kind:'number'},{key:'unit',label:'Jednostka (np. m², l, szt.)',required:true},{key:'location',label:'Gdzie przechowujesz'},{key:'model',label:'Marka / model / numer partii'},{key:'color',label:'Kolor / odcień'},{key:'returnBy',label:'Potwierdzony termin zwrotu',kind:'date'},{key:'returnTerms',label:'Warunki zwrotu ze sklepu',kind:'long',hint:'Nie zakładamy automatycznie, że każdy materiał można zwrócić.'},{key:'warrantyUntil',label:'Ważność gwarancji według dokumentu',kind:'date'},doc];
    case 'scope':return [title,select('category','Rodzaj',{...categories,waste:'Odpady',preparation:'Przygotowanie'})];
    case 'bids':return [{key:'contractor',label:'Wykonawca',required:true},{key:'validUntil',label:'Oferta ważna do',kind:'date'},{key:'startDate',label:'Możliwy początek',kind:'date'},{key:'endDate',label:'Planowany koniec',kind:'date'},notes];
    case 'changes':return [title,project,{key:'amount',label:'Dodatkowy koszt brutto (zł)',kind:'money'},{key:'delayDays',label:'Opóźnienie (dni)',kind:'number'},{key:'reason',label:'Powód i uzgodniony zakres',kind:'long'}];
    case 'compatibility':return [title,select('profile','Automatyczne sprawdzenia produktu',{'unknown':'Inny produkt — własna dokumentacja','ceresit-cm17-pro-2026':'Ceresit CM 17 PRO — karta 10/2026','mapegum-wps':'Mapei Mapegum WPS'}),select('place','Miejsce zastosowania',{unknown:'Nie ustalono',inside:'Wewnątrz',outside:'Na zewnątrz',immersion:'Stały kontakt z wodą / basen'}),select('substrateType','Podłoże do sprawdzenia',{unknown:'Nie ustalono',cement:'Cementowe',anhydrite:'Anhydrytowe',gypsum:'Gipsowe',osb:'OSB / płyta wiórowa',tiles:'Istniejące płytki',other:'Inne'}),select('primer','Wybrany grunt',{unknown:'Nie ustalono',ct17profi:'Ceresit CT 17 Profi',cn94:'Ceresit CN 94',ct19:'Ceresit CT 19',other:'Inny'}),{key:'moisturePct',label:'Zmierzona wilgotność podłoża (%)',kind:'optionalNumber'},{key:'airTemperature',label:'Temperatura powietrza (°C)',kind:'optionalNumber'},{key:'substrateTemperature',label:'Temperatura podłoża (°C)',kind:'optionalNumber'},{key:'boardThickness',label:'Grubość płyty OSB / wiórowej (mm)',kind:'optionalNumber'},select('risingDamp','Czy występuje podciąganie wilgoci?',{unknown:'Nie sprawdzono',yes:'Tak',no:'Nie'}),select('system','Rodzaj układu',{paint:'Malowanie',tile:'Płytki / hydroizolacja',floor:'Podłoga',other:'Inny'}),{key:'products',label:'Dokładne produkty i kolejność warstw',kind:'long'},{key:'substrate',label:'Rodzaj i stan podłoża'},{key:'conditions',label:'Warunki pomieszczenia i uwagi',kind:'long'}];
    case 'documents':return [title,select('kind','Rodzaj',{receipt:'Paragon / faktura',warranty:'Gwarancja',photo:'Zdjęcie',technical:'Dokumentacja techniczna',other:'Inny'}),notes];
  }
}
export function draftValues(collection:Collection,record:Record<string,any>,p:m.Panel){
  const draft={...record};
  for(const f of fieldsFor(collection,p)){
    if(f.kind==='money'||f.kind==='optionalMoney')draft[f.key]=record[f.key]===null?'':String(record[f.key]/100).replace('.',',');
    else if(f.kind==='number'||f.kind==='optionalNumber')draft[f.key]=record[f.key]===null?'':String(record[f.key]);
    else if(f.kind==='time')draft[f.key]=record[f.key]?localTime(record[f.key]):'';
    else if(record[f.key]===null)draft[f.key]='';
  }
  if(collection==='bids')draft.lines=p.scope.filter(s=>!s.archived).map(s=>{const line=record.lines.find((l:any)=>l.scopeId===s.id);return {scopeId:s.id,coverage:line?.coverage??'unknown',amount:line?.amount==null?'':String(line.amount/100).replace('.',',')};});
  return draft;
}
function localTime(v:string){const d=new Date(v);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;}
export function compileRecord(collection:Collection,draft:Record<string,any>,p:m.Panel){
  const record={...draft};
  for(const f of fieldsFor(collection,p)){
    const value=record[f.key];
    if(f.kind==='money'||f.kind==='optionalMoney')record[f.key]=f.kind==='optionalMoney'&&value===''?null:parseMoney(String(value));
    else if(f.kind==='number'||f.kind==='optionalNumber'){if(f.kind==='optionalNumber'&&value===''){record[f.key]=null;continue;}if(!/^-?\d+(?:[.,]\d+)?$/.test(String(value)))throw new Error(`${f.label}: wpisz poprawną liczbę.`);record[f.key]=Number(String(value).replace(',','.'));}
    else if(f.kind==='time'){
      if(!value)record[f.key]=null;else{if(!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(value))throw new Error(`${f.label}: użyj formatu RRRR-MM-DD GG:MM.`);const date=new Date(value.replace(' ','T')+':00');if(!Number.isFinite(date.getTime())||localTime(date.toISOString())!==value)throw new Error(`${f.label}: data lub godzina jest niepoprawna.`);record[f.key]=date.toISOString();}
    }else if(f.kind==='date'||['projectId','documentId','orderId','sourceUrl'].includes(f.key))record[f.key]=value||null;
  }
  if(collection==='bids')record.lines=draft.lines.map((l:any)=>({...l,amount:l.amount===''?null:parseMoney(String(l.amount))}));
  if(collection==='compatibility')record.checks=draft.checks.map((c:any)=>({...c,sourceUrl:c.sourceUrl||null}));
  if(collection==='defects'||collection==='inspections')record.acceptedAt=record.status==='accepted'?(record.acceptedAt??new Date().toISOString()):null;
  const result=schema[collection].safeParse(record);
  if(!result.success)throw new Error(result.error.issues.map(i=>`${fieldsFor(collection,p).find(f=>f.key===String(i.path[0]))?.label??String(i.path[0])}: ${i.message}`).join('\n'));
  return result.data;
}
