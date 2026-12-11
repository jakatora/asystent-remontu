import type { RetailSource } from './retail-pages';
import { cleanHtml, htmlAttributes, htmlElements } from './retail-microdata';

export const UNIMET_ORIGIN = 'https://www.unimet.pl';
export const UNIMET_CORNER_ID = 'unimet-corner-mesh-25m';
export const UNIMET_AJAX_PATH = '/module/supercheckout/pl/index.php?fc=module&module=supercheckout&controller=supercheckout';
export const UNIMET_PRODUCTS = [
  {sourceId:UNIMET_CORNER_ID,productId:262771,sku:'G-NA 250+SIA',ean:'5900308102411',brand:'Budmat',packageSize:2.5,unit:'mb',minimum:25,
    url:UNIMET_ORIGIN+'/narozniki-6/262771-naroznik-aluminiowy-z-siatka-7070-250cm-5900308102411.html'},
  {sourceId:'unimet-fixall-290ml',productId:259045,sku:'SIL FIX 290',ean:'5411183045620',brand:'Soudal',packageSize:290,unit:'ml',minimum:1,
    url:UNIMET_ORIGIN+'/uszczelniacze-59/259045-uszczelniacz-hybrydowy-fix-all-high-tack-bialy-290ml-5411183045620.html'},
] as const;
// Home delivery only; pickup, parcel lockers and cash on delivery are excluded.
// source: https://www.unimet.pl/module/supercheckout/supercheckout
export const UNIMET_HOME_CARRIERS:Readonly<Record<string,string>>={'381':'GABARYT','389':'KURIER STD','364':'KURIER NST','366':'PÓŁ PALETY','388':'PALETA STD','370':'PALETA NST'};

export function reviewedUnimetProduct(source:RetailSource){
  const item=UNIMET_PRODUCTS.find(item=>item.sourceId===source.id);
  if(!item||source.ean!==item.ean||source.packageSize!==item.packageSize||source.unit!==item.unit
    ||source.store!=='Unimet'||source.brand!==item.brand||source.format!=='unimet'||source.url!==item.url
    ||(source.minimumPackages??1)!==item.minimum||(source.purchaseMultiple??1)!==1)throw Error('product_package_not_confirmed');
  return item;
}

// A physical 2.5 m strip is priced per piece, but this retailer requires at least 25.
// This minimum does not establish a 25-piece increment for larger purchases.
// source: https://www.unimet.pl/narozniki-6/262771-naroznik-aluminiowy-z-siatka-7070-250cm-5900308102411.html
export function confirmUnimetPurchase(raw: string, source: RetailSource): void {
  if (!UNIMET_PRODUCTS.some(item=>item.sourceId===source.id)) return;
  const reviewed=reviewedUnimetProduct(source);
  const html = cleanHtml(raw);
  const forms = htmlElements(html, (a, tag) => tag === 'form' && a.id === 'add-to-cart-or-refresh');
  if (forms.length !== 1) throw Error('product_package_not_confirmed');
  const attributes = htmlAttributes(forms[0].match(/^<[^>]+>/)?.[0] ?? '');
  if (attributes.action !== 'https://www.unimet.pl/koszyk' || attributes.method !== 'post') throw Error('product_package_not_confirmed');
  const product = htmlElements(forms[0], (a, tag) => tag === 'input' && a.name === 'id_product');
  const quantity = htmlElements(forms[0], (a, tag) => tag === 'input' && a.name === 'qty' && a.id === 'quantity_wanted');
  if (product.length !== 1 || quantity.length !== 1 || htmlAttributes(product[0]).value !== String(reviewed.productId)) throw Error('product_package_not_confirmed');
  const native = htmlAttributes(quantity[0]);
  if (/^[1-9]\d*$/.test(native.min ?? '') && Number(native.min) !== reviewed.minimum) throw Error('purchase_rules_changed');
  if (native.min !== String(reviewed.minimum) || (native.step ?? '1') !== '1') throw Error('product_package_not_confirmed');
}
