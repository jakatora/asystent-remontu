import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyPanel,defectSchema,inspectionSchema} from './model';
import {inspectionReport} from './report';
import {validatePanel} from './engine';
test('raport zachowuje zdjęcia i chroni HTML przed treścią wpisaną przez uczestnika',()=>{
 const p=emptyPanel('p','Remont <script>alert(1)</script>');
 p.documents.push({id:'doc',createdAt:'2026-11-30T12:00:00Z',archived:false,title:'Zdjęcie "ściany"',kind:'photo',mime:'image/jpeg',data:'/9j/AAAA',notes:''});
 p.defects.push(defectSchema.parse({id:'d',createdAt:'2026-11-30T12:00:00Z',title:'Rysa',status:'open',documentIds:['doc']}));
 const html=inspectionReport(p);assert(!html.includes('<script>'));assert(html.includes('&lt;script&gt;'));assert(html.includes('data:image/jpeg;base64,/9j/AAAA'));assert(html.includes('Zdjęcie &quot;ściany&quot;'));assert(html.includes("default-src 'none'"));
});
test('odbiór nie przechodzi przed zaakceptowaniem naprawy powiązanej usterki',()=>{
 const p=emptyPanel('p');p.defects=[defectSchema.parse({id:'d',title:'Rysa',createdAt:'2026-11-30T12:00:00Z',status:'ready'})];
 p.inspections=[inspectionSchema.parse({id:'i',title:'Malowanie',createdAt:'2026-11-30T12:00:00Z',status:'accepted',defectIds:['d'],checks:[{id:'c',title:'Wygląd',result:'pass'}]})];
 assert.throws(()=>validatePanel(p),/usunięcie usterek/);p.defects[0].status='accepted';assert.doesNotThrow(()=>validatePanel(p));
});
