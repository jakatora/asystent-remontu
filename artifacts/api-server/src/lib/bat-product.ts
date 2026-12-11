import {parsePriceToGrosze} from '@workspace/price-collector';
import type {RetailSource} from './retail-pages';
import {BAT_MANUFACTURER,BAT_ORIGIN,confirmBatSource} from './bat-sources';
import {cleanHtml,htmlAttributes,htmlElements,htmlText} from './retail-microdata';

const one=(items:string[],reason:string)=>{if(items.length!==1)throw Error(reason);return items[0];};
const attrs=(node:string)=>htmlAttributes(node.match(/^<[^>]+>/)?.[0]??'');
const byClass=(html:string,name:string)=>htmlElements(html,a=>a.class?.split(/\s+/).includes(name)??false);
const classOne=(html:string,name:string)=>one(byClass(html,name),'product_identity_ambiguous');
const meta=(html:string,name:string)=>attrs(one(htmlElements(html,(a,t)=>t==='meta'&&a.itemprop===name),'product_identity_ambiguous')).content;

/** Review the primary card's visible gross price, native purchase form and
 * factory identity together. No recommendation, list price or freight banner.
 * source: https://bat.pl/Przewod-YDYp-3x1.5-50m/777095
 * source: https://bat.pl/Przewod-YDYp-3x2.5-50m/777098 */
export function readBatProduct(raw:string,source:RetailSource){
  confirmBatSource(source);
  if(source.format!=='bat')throw Error('product_package_not_confirmed');
  const product=one(htmlElements(cleanHtml(raw),a=>a.itemtype==='https://schema.org/Product'),'product_identity_ambiguous');
  const name=htmlText(one(htmlElements(product,(a,t)=>t==='h1'&&a.itemprop==='name'),'product_identity_ambiguous'));
  const brand=one(htmlElements(product,a=>a.itemprop==='brand'&&a.itemtype==='https://schema.org/Brand'),'product_identity_ambiguous');
  const offer=one(htmlElements(product,a=>a.itemprop==='offers'&&a.itemtype==='http://schema.org/Offer'),'product_identity_ambiguous');
  if(name!==source.name||meta(product,'gtin13')!==source.ean||meta(brand,'name')!==BAT_MANUFACTURER||meta(offer,'url')!==source.url
    ||htmlText(classOne(product,'product-detail-ean'))!=='EAN: '+source.ean
    ||htmlText(classOne(product,'product-detail-product-number'))!=='Nr produktu: '+source.retailerSku)throw Error('product_identity_not_confirmed');
  const priceGrosze=parsePriceToGrosze(meta(offer,'price'));
  const visible=htmlText(classOne(offer,'product-price-info-regular-price')).match(/^(\d[\d\s]*,\d{2}) zł \/ szt\.$/);
  if(!priceGrosze||meta(offer,'priceCurrency')!=='PLN'||!visible||parsePriceToGrosze(visible[1])!==priceGrosze||htmlText(classOne(offer,'product-tax-info'))!=='Cena zawiera VAT 23%')throw Error('retailer_gross_price_mismatch');
  const details=JSON.parse(attrs(one(htmlElements(offer,a=>a['data-price-details']!==undefined),'retailer_gross_price_mismatch'))['data-price-details']);
  if(!Array.isArray(details)||details.length!==1||details[0].content!=='zł / szt.'||parsePriceToGrosze(details[0].price)!==priceGrosze)throw Error('retailer_gross_price_mismatch');
  if(htmlText(classOne(offer,'product-availability-info-detail'))!=='w magazynie')throw Error('retailer_out_of_stock');
  const purchase=classOne(product,'product-detail-buy-action'),limits=attrs(purchase),stock=Number(limits['data-stock']);
  if(!/^\d+$/.test(limits['data-stock']??'')||!Number.isSafeInteger(stock)||stock<1||stock>1_000_000)throw Error('retailer_stock_not_confirmed');
  if(limits['data-min-purchase']!=='1')throw Error('purchase_rules_changed');
  const form=one(htmlElements(purchase,(a,t)=>t==='form'&&a.id==='productDetailPageBuyProductForm'),'product_form_ambiguous'),formAttrs=attrs(form);
  if(formAttrs.action!=='/checkout/line-item/add'||formAttrs.method!=='post')throw Error('purchase_rules_changed');
  const field=(name:string)=>attrs(one(htmlElements(form,(a,t)=>t==='input'&&a.name===name),'product_form_ambiguous'));
  const id=source.productUuid!,prefix='lineItems['+id+']';
  if(field(prefix+'[id]').value!==id||field(prefix+'[referencedId]').value!==id||field(prefix+'[type]').value!=='product'||field(prefix+'[stackable]').value!=='1'||field(prefix+'[removable]').value!=='1'
    ||field('product-name').value!==name||field('brand-name').value!==BAT_MANUFACTURER||JSON.parse(field('redirectParameters').value).productId!==id)throw Error('product_identity_not_confirmed');
  const quantity=field(prefix+'[quantity]');
  if(quantity.type!=='number'||quantity.min!=='1'||quantity.step!=='1'||quantity.value!=='1'||quantity.max!==String(stock))throw Error('purchase_rules_changed');
  const button=one(htmlElements(form,(a,t)=>t==='button'&&a.class?.split(/\s+/).includes('btn-buy')===true),'product_form_ambiguous');
  if(/\sdisabled(?:\s|=|>)/i.test(button.match(/^<[^>]+>/)?.[0]??'')||htmlText(button)!=='Do koszyka')throw Error('retailer_out_of_stock');
  const image=attrs(one(htmlElements(product,(a,t)=>t==='img'&&a.itemprop==='image'),'product_image_not_confirmed'));
  const imageUrl=new URL(image.src);
  if(imageUrl.origin!==BAT_ORIGIN||!imageUrl.pathname.startsWith('/media/')||image.alt!==name||image.title!==name)throw Error('product_image_not_confirmed');
  return{maxPackages:stock,product:{'@type':'Product',name,brand:source.brand,gtin13:source.ean,image:imageUrl.href,
    offers:{'@type':'Offer',price:(priceGrosze/100).toFixed(2),priceCurrency:'PLN',availability:'https://schema.org/InStock',url:source.url}}};
}
