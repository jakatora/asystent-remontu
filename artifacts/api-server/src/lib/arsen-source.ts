import type {RetailSource} from './retail-pages';
export const ARSEN_ORIGIN='https://www.arsen.pl';
export const ARSEN_COURIER='flexible_shipping_single:7';
// The native illustration shows a 5 l coloured bucket; it is identity evidence
// only. Display the reviewed Lobo photograph of the exact white 9 l GTIN.
// source: https://www.arsen.pl/produkt/farba-plamoodporna-do-scian-dulux-easycare-nieskazitelna-biel-9-l/
export const ARSEN_NATIVE_IMAGE=ARSEN_ORIGIN+'/app/uploads/2025/05/d9d7bac4_large.jpg';
// source: https://lobo.pl/dulux-easycare-nieskazitelna-biel-9l
export const ARSEN_DULUX:RetailSource={id:'arsen-dulux-easycare-white-9l',ean:'5904078198759',name:'Farba plamoodporna do ścian Dulux EasyCare nieskazitelna biel 9 l',brand:'Dulux',category:'paint',packageSize:9,unit:'l',store:'Arsen',format:'arsen-woo',productId:6408,retailerSku:'086091',variant:['easycare','nieskazitelna biel','9 l'],pickupRequiresConfirmation:true,url:ARSEN_ORIGIN+'/produkt/farba-plamoodporna-do-scian-dulux-easycare-nieskazitelna-biel-9-l/',imageUrl:'https://lobo.pl/environment/cache/images/productGfx_58351_500_500/DULUX-EASYCARE-NIESKAZITELNA-BIEL-9L.webp'};
export const ARSEN_SOURCES:readonly RetailSource[]=[ARSEN_DULUX];
export function confirmArsenSource(source:RetailSource){
 if(source.format!=='arsen-woo'&&!source.id.startsWith('arsen-'))return;
 const expected=ARSEN_SOURCES.find(s=>s.id===source.id);
 if(!expected||!(['id','ean','name','brand','category','packageSize','unit','store','format','productId','retailerSku','url','imageUrl','pickupRequiresConfirmation']as const).every(k=>source[k]===expected[k])||source.variant?.join('|')!==expected.variant?.join('|')||(source.minimumPackages??1)!==1||(source.purchaseMultiple??1)!==1||source.skuIdentity!==undefined)throw Error('product_package_not_confirmed');
}
