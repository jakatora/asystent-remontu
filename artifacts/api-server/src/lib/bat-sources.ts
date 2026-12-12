import type {RetailSource} from './retail-pages';

export const BAT_ORIGIN='https://bat.pl';
export const BAT_MANUFACTURER='AKS ZIELONKA SKWIERCZYŃSCY Sp. z o.o.';
// Factory GTINs identify separate 5, 25 and 50 m rolls, never a price per metre or
// interchangeable conductor cross-sections.
// source: https://media.adeo.com/media/4774947/media.pdf
export const BAT_SOURCES:readonly RetailSource[]=[
  // source: https://bat.pl/Przewod-YDYp-3x2.5-25m/777097
  // Separate 25 m / 3x2.5 factory roll; live stock caps the number of rolls.
  {id:'bat-aks-ydyp-3x25-25m',ean:'5904617578721',name:'Przewód YDYp 3x2.5 25m',brand:'AKS Zielonka',category:'wire',packageSize:25,unit:'mb',store:'BAT',format:'bat',retailerSku:'777097',productUuid:'ef1c9f66b2504ebaa099fa0a19e22b18',apiPurchaseUnit:'szt',variant:['3x2.5','25m'],pickupRequiresConfirmation:true,url:'https://bat.pl/Przewod-YDYp-3x2.5-25m/777097'},
  // source: https://bat.pl/Przewod-YDYp-3x1.5-50m/777095
  {id:'bat-aks-ydyp-3x15-50m',ean:'5904617578752',name:'Przewód YDYp 3x1.5 50m',brand:'AKS Zielonka',category:'wire',packageSize:50,unit:'mb',store:'BAT',format:'bat',retailerSku:'777095',productUuid:'99f694419b094fd8ae1c68caa2bd887f',apiPurchaseUnit:'szt',variant:['3x1.5','50m'],pickupRequiresConfirmation:true,url:'https://bat.pl/Przewod-YDYp-3x1.5-50m/777095'},
  // source: https://bat.pl/Przewod-YDYp-3x2.5-50m/777098
  // BAT's native photograph says 3x1.5 mm2: do not show it for the 3x2.5 roll.
  // The reviewed OBI photograph belongs to the same GTIN and 50 m pack.
  // source: https://www.obi.pl/p/5538087/aks-zielonka-przewod-ydyp-3x2-5-mm2-450-750-v-50-m
  {id:'bat-aks-ydyp-3x25-50m',ean:'5904617578714',name:'Przewód YDYp 3x2.5 50m',brand:'AKS Zielonka',category:'wire',packageSize:50,unit:'mb',store:'BAT',format:'bat',retailerSku:'777098',productUuid:'6ce4ce1a1d074ba292ca0169628ebef7',apiPurchaseUnit:'szt',variant:['3x2.5','50m'],pickupRequiresConfirmation:true,url:'https://bat.pl/Przewod-YDYp-3x2.5-50m/777098',imageUrl:'https://bilder.obi.pl/1ff7fd8a-dbec-49cd-b032-83a0d31720df/prZZ1500/image.jpeg'},
  // source: https://bat.pl/Przewod-YDYp-3x1.5-25m/777094
  {id:'bat-aks-ydyp-3x15-25m',ean:'5904617578769',name:'Przewód YDYp 3x1.5 25m',brand:'AKS Zielonka',category:'wire',packageSize:25,unit:'mb',store:'BAT',format:'bat',retailerSku:'777094',productUuid:'1b9e62eda1a446ffa02fd50df0dcefa0',apiPurchaseUnit:'szt',variant:['3x1.5','25m'],pickupRequiresConfirmation:true,url:'https://bat.pl/Przewod-YDYp-3x1.5-25m/777094'},
  // source: https://bat.pl/Przewod-YDYp-3x1.5-5m/777214
  // BAT reuses an image named 3x2.5/100m. Use the reviewed exact 3x1.5/5m card.
  // source: https://www.abud.pl/product-pol-65373-Przewod-elektryczny-3x1-5mm2-YDYP-5m-Bialy-AKS-Zielonka.html
  {id:'bat-aks-ydyp-3x15-5m',ean:'5901602190944',name:'Przewód YDYp 3x1.5 5m',brand:'AKS Zielonka',category:'wire',packageSize:5,unit:'mb',store:'BAT',format:'bat',retailerSku:'777214',productUuid:'0194abfea0047222903ff9504462e45b',apiPurchaseUnit:'szt',variant:['3x1.5','5m'],pickupRequiresConfirmation:true,url:'https://bat.pl/Przewod-YDYp-3x1.5-5m/777214',imageUrl:'https://www.abud.pl/hpeciai/63d002db68a8e4b49f22986e04d3d3c5/pol_pl_Przewod-elektryczny-3x1-5mm2-YDYP-5m-Bialy-AKS-Zielonka-65373_1.webp'},
];

export function confirmBatSource(source:RetailSource):void{
  if(source.format!=='bat'&&!source.id.startsWith('bat-'))return;
  const reviewed=BAT_SOURCES.find(s=>s.id===source.id);
  const keys=['id','ean','name','brand','category','packageSize','unit','store','format','retailerSku','productUuid','apiPurchaseUnit','url','pickupRequiresConfirmation','imageUrl']as const;
  if(!reviewed||keys.some(k=>source[k]!==reviewed[k])||source.variant?.join('|')!==reviewed.variant?.join('|')||(source.minimumPackages??1)!==1||(source.purchaseMultiple??1)!==1||source.skuIdentity!==undefined)throw Error('product_package_not_confirmed');
}
