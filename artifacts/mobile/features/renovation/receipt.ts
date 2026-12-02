import {day} from './model';
import {parseMoney} from './engine';
/** OCR is a suggestion, never a financial event. Ambiguous totals stay empty. */
export function receiptSuggestion(text:string){
  const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean),candidates:number[]=[];
  for(let i=0;i<lines.length;i++){
    const line=lines[i];if(!/(?:SUMA\s*(?:PLN|Z[LŁ])|DO\s+ZAP[LŁ]ATY|RAZEM\s*(?:BRUTTO|PLN)|TOTAL\s*(?:PLN)?)/i.test(line)||/(?:PTU|VAT|PODAT)/i.test(line))continue;
    const value=(line.match(/\d[\d ]*[,.]\d{2}(?!\d)/g)??lines[i+1]?.match(/^\d[\d ]*[,.]\d{2}(?:\s*(?:PLN|Z[LŁ]))?$/g)??[]).at(-1);
    if(value){try{candidates.push(parseMoney(value.replace(/(?:PLN|Z[LŁ])/gi,'')));}catch{}}
  }
  let date:string|null=null;
  for(const line of lines){const match=line.match(/\b(20\d{2})[-/.](\d{2})[-/.](\d{2})\b/)??line.match(/\b(\d{2})[./](\d{2})[./](20\d{2})\b/);if(match){const d=match[1].length===4?`${match[1]}-${match[2]}-${match[3]}`:`${match[3]}-${match[2]}-${match[1]}`;if(day.safeParse(d).success){date=d;break;}}}
  const unique=[...new Set(candidates)];
  return {amount:unique.length===1?unique[0]:null,candidates:unique,date,supplier:lines.find(x=>x.length>3&&!/PARAGON|FAKTURA|NIP|20\d{2}/i.test(x))?.slice(0,200)??''};
}
