import {createHash} from 'node:crypto';
import {parsePriceToGrosze} from '@workspace/price-collector';
import type {RetailSource} from './retail-pages';
import type {DeliveredStoreBasket,DeliveryQuoteResult} from '../../../../lib/pricing-service/src/delivery';
import {AnonymousShop,MAX_RETAIL_PACKAGES} from './retailer-http';
import {cleanHtml,htmlAttributes,htmlElements,htmlText} from './retail-microdata';
import {ARSEN_ORIGIN,ARSEN_DULUX,ARSEN_COURIER,ARSEN_NATIVE_IMAGE,confirmArsenSource} from './arsen-source';
const one=(items:string[],reason='product_identity_not_confirmed')=>{if(items.length!==1)throw Error(reason);return items[0];};
const attrs=(node:string)=>htmlAttributes(node.match(/^<[^>]+>/)?.[0]??'');
const cls=(a:Record<string,string>,key:string)=>a.class?.split(/\s+/).includes(key)??false;
const section=(html:string,key:string)=>one(htmlElements(html,a=>cls(a,key)));
const cents=(value:unknown)=>{if(typeof value!=='string'||!/^\d+$/.test(value)||!Number.isSafeInteger(Number(value)))throw Error('invalid_money');return Number(value);};
const pln=(p:any)=>{if(p?.currency_code!=='PLN'||p.currency_minor_unit!==2)throw Error('retailer_currency_not_confirmed');};

/** Bind the primary visible GTIN, size, price and purchase form to the native
 * product. Related products and the "delivery from" teaser cannot supply them.
 * source: https://www.arsen.pl/produkt/farba-plamoodporna-do-scian-dulux-easycare-nieskazitelna-biel-9-l/ */
export function inspectArsenCard(raw:string,source:RetailSource){
 confirmArsenSource(source);const main=one(htmlElements(cleanHtml(raw),(a,t)=>t==='article'&&cls(a,'single-product-container')&&cls(a,'post-'+source.productId)));
 const summary=section(main,'single-product-container__summary');
 if(htmlText(section(summary,'product_title'))!==source.name||htmlText(section(summary,'product-brand'))!==source.brand||htmlText(section(summary,'product-isbn'))!=='Nr katalogowy: '+source.ean)throw Error('product_identity_not_confirmed');
 if(htmlText(section(summary,'product-stock'))!=='Dostępność: w magazynie')throw Error('retailer_out_of_stock');
 const priceNode=one(htmlElements(section(summary,'price'),(_,t)=>t==='bdi'),'retailer_gross_price_mismatch');
 const visible=htmlText(priceNode.replace(/&#(?:122|x7a);/gi,'z').replace(/&#(?:322|x142);/gi,'ł')).match(/^(\d[\d\s]*(?:[.,]\d{2})?)\s*zł$/);
 const price=visible?parsePriceToGrosze(visible[1]):null;if(!price)throw Error('retailer_gross_price_mismatch');
 const form=one(htmlElements(summary,(a,t)=>t==='form'&&cls(a,'cart'))),a=attrs(form),button=one(htmlElements(form,(a,t)=>t==='button'&&a.name==='add-to-cart'));
 if(a.action!==source.url||a.method!=='post'||attrs(button).value!==String(source.productId)||/\sdisabled(?:\s|=|>)/i.test(button)||htmlText(button)!=='Dodaj do koszyka')throw Error('purchase_rules_changed');
 const quantity=attrs(one(htmlElements(form,(a,t)=>t==='input'&&a.name==='quantity'))),stock=Number(quantity.max);
 if(quantity.type!=='number'||quantity.min!=='1'||quantity.step!=='1'||quantity.value!=='1'||!/^\d+$/.test(quantity.max??'')||!Number.isSafeInteger(stock)||stock<1||stock>MAX_RETAIL_PACKAGES)throw Error('purchase_rules_changed');
 const products=[...raw.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/g)].flatMap(m=>{const value=JSON.parse(m[1]);return Array.isArray(value['@graph'])?value['@graph']:[value];}).filter(p=>p['@type']==='Product');
 if(products.length!==1)throw Error('product_identity_not_confirmed');const product=products[0],offer=product.offers?.[0],spec=offer?.priceSpecification?.[0];
 if(product.name!==source.name||product.gtin!==source.ean||product.sku!==source.retailerSku||product.url!==source.url||product.brand?.name!==source.brand||product.image!==ARSEN_NATIVE_IMAGE||product.offers?.length!==1||offer.url!==source.url||offer.availability!=='https://schema.org/InStock')throw Error('product_identity_not_confirmed');
 if(offer.priceCurrency!=='PLN'||parsePriceToGrosze(offer.price)!==price||offer.priceSpecification?.length!==1||spec?.priceCurrency!=='PLN'||spec?.valueAddedTaxIncluded!==true||parsePriceToGrosze(spec.price)!==price)throw Error('retailer_gross_price_mismatch');
 return{priceGrosze:price,maxPackages:stock};
}
export function confirmArsenProduct(product:any,source:RetailSource,card:ReturnType<typeof inspectArsenCard>){
 confirmArsenSource(source);
 if(product?.id!==source.productId||product.name!==source.name||product.sku!==source.retailerSku||product.permalink!==source.url||product.type!=='simple'||product.variation!==''||product.has_options!==false||product.brands?.length!==1||product.brands[0].name!==source.brand)throw Error('product_identity_not_confirmed');
 if(product.is_in_stock!==true||product.is_purchasable!==true||product.is_on_backorder!==false)throw Error('retailer_out_of_stock');
 const size=product.attributes?.filter((a:any)=>a.taxonomy==='pa_pojemnosc');if(size?.length!==1||size[0].terms?.length!==1||size[0].terms[0].name!=='9 l')throw Error('product_package_not_confirmed');
 pln(product.prices);const price=cents(product.prices.price);if(price!==card.priceGrosze||cents(product.prices.regular_price)!==price||cents(product.prices.sale_price)!==price||product.on_sale!==false)throw Error('price_changed');
 const q=product.add_to_cart;if(q?.minimum!==1||q.multiple_of!==1||q.maximum!==card.maxPackages||product.images?.[0]?.src!==ARSEN_NATIVE_IMAGE)throw Error('purchase_rules_changed');
 return{...card,imageUrl:source.imageUrl!};
}
async function productWithClient(source:RetailSource,client:AnonymousShop){const raw=await client.text(source.url),card=inspectArsenCard(raw,source),api=await client.json('/wp-json/wc/store/v1/products/'+source.productId),p=confirmArsenProduct(api,source,card);return{...p,raw,api};}
export async function readArsenProduct(source:RetailSource,fetchImpl:typeof fetch){
 confirmArsenSource(source);const client=new AnonymousShop(ARSEN_ORIGIN,fetchImpl,AbortSignal.timeout(15000),4),p=await productWithClient(source,client);
 return{...p,stockPackages:p.maxPackages,product:{'@type':'Product',name:source.name,brand:source.brand,gtin13:source.ean,image:p.imageUrl,offers:{'@type':'Offer',price:(p.priceGrosze/100).toFixed(2),priceCurrency:'PLN',availability:'https://schema.org/InStock',url:source.url}},evidenceSha256:createHash('sha256').update(JSON.stringify([p.raw,p.api])).digest('hex')};
}
const destination=(value:any,postcode:string)=>{if(value?.country!=='PL'||value.postcode!==postcode||['state','city','address_1','address_2'].some(k=>value[k]!==''))throw Error('destination_not_confirmed');};
export function confirmArsenCart(cart:any,count:number,price:number,postcode?:string,selectedCost?:number){
 if(!cart||!Array.isArray(cart.items)||cart.items.length!==1||cart.items_count!==count||cart.coupons?.length||cart.fees?.length||cart.errors?.length)throw Error('basket_not_confirmed');
 const item=cart.items[0],source=ARSEN_DULUX;
 if(item.id!==source.productId||item.name!==source.name||item.sku!==source.retailerSku||item.quantity!==count||!/^\w{32}$/.test(item.key??'')||item.variation?.length||item.show_backorder_badge===true)throw Error('basket_not_confirmed');
 pln(item.prices);pln(item.totals);if(cents(item.prices.price)!==price||cents(item.prices.regular_price)!==price||cents(item.prices.sale_price)!==price||cents(item.totals.line_total)+cents(item.totals.line_total_tax)!==count*price||cents(item.totals.line_subtotal)+cents(item.totals.line_subtotal_tax)!==count*price)throw Error('price_changed');
 const q=item.quantity_limits;if(q?.minimum!==1||q.multiple_of!==1||q.editable!==true||!Number.isSafeInteger(q.maximum)||q.maximum<count)throw Error('insufficient_stock');
 const totals=cart.totals;pln(totals);if(cents(totals.total_items)+cents(totals.total_items_tax)!==count*price||['total_fees','total_fees_tax','total_discount','total_discount_tax'].some(k=>cents(totals[k])!==0))throw Error('basket_not_confirmed');
 const shipping=cents(totals.total_shipping)+cents(totals.total_shipping_tax);if(cents(totals.total_price)!==count*price+shipping||selectedCost!==undefined&&shipping!==selectedCost)throw Error('basket_not_confirmed');
 if(postcode)destination(cart.shipping_address,postcode);if(!cart.payment_methods?.includes('bacs'))throw Error('no_prepaid_payment');
}
function courier(cart:any,postcode:string,selected=false){
 if(cart.needs_shipping!==true||cart.has_calculated_shipping!==true||!Array.isArray(cart.shipping_rates)||cart.shipping_rates.length!==1)throw Error('no_home_delivery');
 const group=cart.shipping_rates[0];if(group.package_id!==0)throw Error('no_home_delivery');destination(group.destination,postcode);
 if(!Array.isArray(group.items)||group.items.length!==1||group.items[0].key!==cart.items[0].key||group.items[0].name!==cart.items[0].name||group.items[0].quantity!==cart.items[0].quantity)throw Error('basket_not_confirmed');
 const rates=group.shipping_rates;if(!Array.isArray(rates))throw Error('no_home_delivery');const matching=rates.filter(r=>r.rate_id===ARSEN_COURIER&&r.method_id==='flexible_shipping_single'&&r.instance_id===7&&['Kurier','Kurier (Bezpłatnie)'].includes(r.name));if(matching.length!==1)throw Error('no_home_delivery');
 const rate=matching[0];pln(rate);const cost=cents(rate.price)+cents(rate.taxes);
 if((cost===0)!==(rate.name==='Kurier (Bezpłatnie)')||selected&&(rates.filter(r=>r.selected===true).length!==1||rate.selected!==true))throw Error('no_home_delivery');
 return{rate,cost};
}
/** Native whole-cart courier selected and re-read for the user's postal code.
 * Never uses the zero-priced locker/pickup defaults or the delivery teaser.
 * source: https://www.arsen.pl/regulamin/
 * source: https://developer.woocommerce.com/docs/apis/store-api/resources-endpoints/cart/ */
export async function quoteArsen(order:DeliveredStoreBasket,postalCode:string,fetchImpl:typeof fetch):Promise<DeliveryQuoteResult>{
 const source=ARSEN_DULUX,line=order.lines[0],pack=line?.packages?.[0];
 if(order.store!=='Arsen'||!/^\d{2}-\d{3}$/.test(postalCode)||order.lines.length!==1||line.packages.length!==1||line.product.id!=='remont-'+source.ean||line.unit!==source.unit||pack.offerId!==source.id||pack.store!==source.store||pack.url!==source.url||pack.packageSize!==9||!Number.isSafeInteger(pack.count)||pack.count<1||pack.count>MAX_RETAIL_PACKAGES||!Number.isSafeInteger(pack.unitPriceGrosze)||pack.unitPriceGrosze<1||pack.lineCostGrosze!==pack.count*pack.unitPriceGrosze||order.materialsGrosze!==pack.lineCostGrosze)throw Error('invalid_basket');
 const client=new AnonymousShop(ARSEN_ORIGIN,fetchImpl,AbortSignal.timeout(20000),10),p=await productWithClient(source,client);if(p.priceGrosze!==pack.unitPriceGrosze)throw Error('price_changed');if(p.maxPackages<pack.count)throw Error('insufficient_stock');
 const empty=await client.cartJson('/wp-json/wc/store/v1/cart');if(!Array.isArray(empty.items)||empty.items.length||empty.items_count!==0)throw Error('basket_not_confirmed');
 const added=await client.cartJson('/wp-json/wc/store/v1/cart/add-item',{id:source.productId,quantity:pack.count});confirmArsenCart(added,pack.count,p.priceGrosze);
 const located=await client.cartJson('/wp-json/wc/store/v1/cart/update-customer',{shipping_address:{country:'PL',postcode:postalCode}});confirmArsenCart(located,pack.count,p.priceGrosze,postalCode);const chosen=courier(located,postalCode);
 const selected=await client.cartJson('/wp-json/wc/store/v1/cart/select-shipping-rate',{package_id:0,rate_id:ARSEN_COURIER});
 const final=await client.cartJson('/wp-json/wc/store/v1/cart');for(const state of [selected,final]){confirmArsenCart(state,pack.count,p.priceGrosze,postalCode,chosen.cost);if(courier(state,postalCode,true).cost!==chosen.cost)throw Error('basket_not_confirmed');}
 const now=new Date();return{quote:{costGrosze:chosen.cost,carrier:chosen.rate.name,payment:'Przelew bankowy',checkedAt:now.toISOString(),expiresAt:new Date(now.getTime()+600000).toISOString(),sourceUrl:ARSEN_ORIGIN+'/koszyk/',basis:'retailer_basket_postcode',destinationScope:'postal_code',postalCode,evidenceSha256:createHash('sha256').update(JSON.stringify([p.raw,p.api,added,located,selected,final])).digest('hex')}};
}
