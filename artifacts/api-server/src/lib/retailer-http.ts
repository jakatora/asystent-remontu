import {KOWALCZYK_PLASTER_REVIEWS} from './kowalczyk-plasters';
import {KOWALCZYK_PRIMER_REVIEWS} from './ceresit-primers';
import { UNIMET_ORIGIN, UNIMET_AJAX_PATH, UNIMET_PRODUCTS, UNIMET_HOME_CARRIERS } from './unimet-purchase';
import {FUGI_SOURCES} from './fugi-sources';
import {ARSEN_ORIGIN,ARSEN_DULUX,ARSEN_COURIER} from './arsen-source';
import { DELIVERY_LIMITS } from '../../../../lib/pricing-service/src/delivery-limits';
import {ELMAS_ORIGIN,ELMAS_ITEMS,ELMAS_VARIANT,ELMAS_HOME_CARRIER} from './elmas-source';
export interface ElmasCartLine{sourceId:string;count:number;priceGrosze:number;nettoGrosze:number;stock:number}
export const MAX_RETAIL_PACKAGES = DELIVERY_LIMITS.packagesPerProduct;
export const MAX_BUDSHOP_COURIER_PARCELS = 32;
export function retailerRequestBudget(productCount: number): number {
  if (!Number.isSafeInteger(productCount) || productCount < 1 || productCount > DELIVERY_LIMITS.products) throw Error('invalid_basket');
  // Main product + add per line, checkout and up to five shipping methods;
  // redirects remain bounded independently by read().
  return Math.min(1000,(productCount*2+10)*4);
}

/** An isolated anonymous basket, restricted to one reviewed origin. Never uses
 * client cookies, submits customer details, agrees to terms or places orders. */
export class AnonymousShop {
  private cookies = new Map<string, string>();
  private calls = 0;
  private storeCartToken: string | null = null;
  private storeCartNonce: string | null = null;
  private skyshopCartId: string | null = null;
  private magentoCartId: string | null = null;
  constructor(private origin: string, private fetchImpl: typeof fetch, private signal: AbortSignal, private maxCalls = 30, private encoding: 'utf-8' | 'iso-8859-2' = 'utf-8') {
    if (encoding !== 'utf-8' && origin !== 'https://sklep.tokmet.pl') throw Error('unsupported_retailer_encoding');
  }
  async json(path: string, body?: object): Promise<any> {
    return JSON.parse(await this.read(path, body ? JSON.stringify(body) : undefined, true));
  }
  async text(path: string, form?: Record<string, string>): Promise<string> {
    return this.read(path, form ? new URLSearchParams(form).toString() : undefined, false);
  }
  /** Fixed public PL carrier calculation for reviewed complete rolls; no customer,
   * login, consent, discount, payment execution or order/new operation.
   * source: https://sklep-elmas.pl/scripts/order-form.js */
  async elmasShipping(args:{lines:readonly ElmasCartLine[];selected?:boolean;previousTotalGrosze?:number}):Promise<any>{
    if(this.origin!==ELMAS_ORIGIN||!args||Object.keys(args).some(k=>!['lines','selected','previousTotalGrosze'].includes(k))||!Array.isArray(args.lines)||args.lines.length<1||args.lines.length>ELMAS_ITEMS.length||args.selected!==undefined&&typeof args.selected!=='boolean'||args.previousTotalGrosze!==undefined&&(!Number.isSafeInteger(args.previousTotalGrosze)||args.previousTotalGrosze<0||args.previousTotalGrosze>2_000_000_000))throw Error('invalid_cart_action');
    const seen=new Set<string>();let materials=0;
    const basket=args.lines.map(line=>{
      if(!line||Object.keys(line).some(k=>!['sourceId','count','priceGrosze','nettoGrosze','stock'].includes(k))||![line.count,line.priceGrosze,line.nettoGrosze,line.stock].every(n=>Number.isSafeInteger(n)&&n>0)||line.count>MAX_RETAIL_PACKAGES||line.count>line.stock||line.stock>1_000_000||line.priceGrosze>100_000_000||line.nettoGrosze>100_000_000||Math.round(line.nettoGrosze*1.23)!==line.priceGrosze||seen.has(line.sourceId))throw Error('invalid_cart_action');
      const item=ELMAS_ITEMS.find(item=>item.source.id===line.sourceId);if(!item)throw Error('invalid_cart_action');seen.add(line.sourceId);
      materials+=line.count*line.priceGrosze;if(!Number.isSafeInteger(materials)||materials>2_000_000_000)throw Error('invalid_cart_action');
      const source=item.source,gross=line.priceGrosze/100,net=line.nettoGrosze/100;
      return{variant:{'5e70dce30acac12465cf0ee1':'1'},product:{_id:source.retailerSku,mainImage:new URL(source.imageUrl!).pathname,name:source.name,url:new URL(source.url).pathname,mainCategory:item.mainCategory,price:{brutto:gross,discountBrutto:gross,netto:net,discountNetto:net,old:gross,discount:0,vat:23,currency:'PLN'},weight:item.weight,variantHash:ELMAS_VARIANT,componentsHash:'',variantName:'',preorder:false,vars:{...item.vars}},quantity:line.count,max:line.stock};
    });
    const body={step:args.selected?2:1,code:'',giftCardCode:'',currency:'PLN',basket,lang:'pl',deliveryCountry:'pl',total:(args.previousTotalGrosze??0)/100,init:!args.selected,...(args.selected?{selectedDeliveryId:ELMAS_HOME_CARRIER}:{})};
    return JSON.parse(await this.read('/api/public/order/form',JSON.stringify(body),true,false,true));
  }
  /** Exact public cut-to-length calculator, no checkout/customer submission.
   * source: https://ewinyl.pl/produkt/orion-514-05-wykladzina-winylowy-3m-4m/ */
  async ewinylAdd(widthMm:number,lengthMm:number,count:number):Promise<string>{
    if(this.origin!=='https://ewinyl.pl'||![2000,4000].includes(widthMm)||!Number.isSafeInteger(lengthMm)||lengthMm<100||lengthMm>25000||lengthMm%10!==0||!Number.isSafeInteger(count)||count<1||count>100)throw Error('invalid_cart_action');
    return this.text('/produkt/orion-514-05-wykladzina-winylowy-3m-4m/',{'add-to-cart':'5329',quantity:String(count),length_needed:(lengthMm/1000).toFixed(2),width_needed:String(widthMm/1000),_measurement_needed:(widthMm*lengthMm/1_000_000).toFixed(2),_measurement_needed_unit:'sq m'});
  }
  async ewinylShipping(postalCode:string,nonce:string):Promise<string>{
    if(this.origin!=='https://ewinyl.pl'||!/^\d{2}-\d{3}$/.test(postalCode)||!/^[a-f0-9]{10}$/.test(nonce))throw Error('invalid_cart_action');
    return this.text('/koszyk/',{calc_shipping_country:'PL',calc_shipping_state:'',calc_shipping_postcode:postalCode,calc_shipping_city:'',calc_shipping:'1','woocommerce-shipping-calculator-nonce':nonce,_wp_http_referer:'/koszyk/'});
  }
  /** Only reviewed ShopGold anonymous basket actions for product 1367.
   * Tokens come from this same session's public storefront scripts. No generic
   * endpoint, customer fields, checkout, consent or final order operation.
   * source: https://dekoratormarket.pl/javascript/skrypty.php
   * source: https://dekoratormarket.pl/javascript/koszyk.php */
  async dekorator(action:'check'|'add'|'country'|'shipping'|'payment',token:string,count?:number):Promise<string>{
    if(this.origin!=='https://dekoratormarket.pl'||!/^[a-z0-9]{8,48}$/.test(token))throw Error('invalid_cart_action');
    const routes={check:'do_koszyka_ilosc',add:'do_koszyka',country:'zmiana_kraju',shipping:'zmiana_wysylki',payment:'zmiana_platnosci'};
    if(!Object.hasOwn(routes,action))throw Error('invalid_cart_action');
    const product=action==='check'||action==='add';
    if(product?count===undefined||!Number.isSafeInteger(count)||count<1||count>MAX_RETAIL_PACKAGES:count!==undefined)throw Error('invalid_cart_action');
    const form:Record<string,string>=action==='check'?{id:'1367',ilosc:String(count),cechy:'',akcja:'dodaj'}:action==='add'?{id:'1367',ilosc:String(count),cechy:'',komentarz:'',txt:'',wroc:'',miejsce:'0',lista_produktow:'tak'}:{data:action==='country'?'PL':'1'};
    return this.read('/inne/'+routes[action]+'.php?tok='+token,new URLSearchParams(form).toString(),false);
  }
  /** Only reviewed ShopGold anonymous basket actions for product 6949.
   * Tokens come from this same session's public storefront scripts. No generic
   * endpoint, customer fields, checkout, consent or final order operation.
   * source: https://alnar.pl/javascript/skrypty.php
   * source: https://alnar.pl/javascript/koszyk.php */
  async alnar(action:'check'|'add'|'country'|'shipping'|'payment',token:string,count?:number):Promise<string>{
    if(this.origin!=='https://alnar.pl'||!/^[a-z0-9]{8,48}$/.test(token))throw Error('invalid_cart_action');
    const routes={check:'do_koszyka_ilosc',add:'do_koszyka',country:'zmiana_kraju',shipping:'zmiana_wysylki',payment:'zmiana_platnosci'};
    if(!Object.hasOwn(routes,action))throw Error('invalid_cart_action');
    const product=action==='check'||action==='add';
    if(product?count===undefined||!Number.isSafeInteger(count)||count<1||count>MAX_RETAIL_PACKAGES:count!==undefined)throw Error('invalid_cart_action');
    const form:Record<string,string>=action==='check'?{id:'6949',ilosc:String(count),cechy:'',akcja:'dodaj'}:action==='add'?{id:'6949',ilosc:String(count),cechy:'',komentarz:'',txt:'',wroc:'',miejsce:'0',lista_produktow:'tak'}:{data:action==='country'?'PL':action==='shipping'?'14':'1'};
    return this.read('/inne/'+routes[action]+'.php?tok='+token,new URLSearchParams(form).toString(),false);
  }
  /** Reviewed anonymous cart additions/selections; never checkout, contact
   * fields, optional services or order submission.
   * source: https://www.mlazienka.pl/cache/3732e758432979f5637b628610eabf8e.js */
  async mlazienka(action:'add'|'select',count:number):Promise<string>{
    if(this.origin!=='https://www.mlazienka.pl'||!Number.isSafeInteger(count)||count<1||count>Math.min(99,MAX_RETAIL_PACKAGES)||!['add','select'].includes(action))throw Error('invalid_cart_action');
    const form:Record<string,string>=action==='add'?{product_id:'785642',subcategory_id:'81',form:'1',quantity:String(count)}:{'items[785642]':String(count),shipment:'1',payment:'15','selected-payment':'15',section:'summary'};
    return this.read(action==='add'?'/koszyk,dodaj.html':'/koszyk,zapiszV2.html',new URLSearchParams(form).toString(),false);
  }
  /** One reviewed anonymous product addition. The store calls this an order
   * update, but the frontend uses it to add to the unsubmitted shopping cart.
   * No generic strategy, customer data, agreement or order submission exposed.
   * source: https://kronodom.pl/abs/1793195254635/js/8301.js
   */
  async kronodomAdd(packCount:number,csrf:string):Promise<any>{
    if(this.origin!=='https://kronodom.pl'||!Number.isSafeInteger(packCount)||packCount<1||packCount>MAX_RETAIL_PACKAGES||!Number.isSafeInteger(packCount*6)||!/^[a-f0-9]{64}$/.test(csrf))throw Error('invalid_cart_action');
    const form:Record<string,string>={strategy:'add'};
    for(const [key,value]of Object.entries({productId:'423',offerPositionId:'423',offerId:'1',saleUnitId:'1007',qty:String(packCount*6),determinant:'op-423',ack:'false',fastCart:'false',_id:'p423-op423'}))form['positions[0]['+key+']']=value;
    // This reviewed endpoint returns JSON with a text/html content type.
    return JSON.parse(await this.read('/offer/ajax/triggerOrderUpdate',new URLSearchParams(form).toString(),false,false,false,csrf));
  }
  /** Only the reviewed anonymous product addition and postcode/carrier quote.
   * This module also places orders: never accept its generic method or form.
   * source: https://izosystems.pl/themes/warehouse/assets/cache/bottom-d7c313566.js
   */
  async izosystems(action:'add'|'carriers'|'carrier'|'cart'|'payments',args:{token:string;productId?:number;count?:number;postalCode?:string;addressId?:string}):Promise<any> {
    if(this.origin!=='https://izosystems.pl'||!args||!/^[a-f\d]{32}$/i.test(args.token)||Object.keys(args).some(k=>!['token','productId','count','postalCode','addressId'].includes(k)))throw Error('invalid_cart_action');
    if(action==='add'){
      if(args.productId!==1783||!Number.isSafeInteger(args.count)||args.count!<1||args.count!>MAX_RETAIL_PACKAGES||Object.keys(args).length!==3)throw Error('invalid_cart_action');
      return JSON.parse(await this.read('/koszyk-zakupow',new URLSearchParams({token:args.token,id_product:'1783',id_customization:'0',qty:String(args.count),add:'1',action:'update',ajax:'1'}).toString(),false));
    }
    let form:Record<string,string>={ajax:'true',token:args.token};
    if(action==='carriers'){
      if(!/^\d{2}-\d{3}$/.test(args.postalCode??'')||Object.keys(args).length!==2)throw Error('invalid_cart_action');
      form={...form,id_country:'14',id_state:'0',postcode:args.postalCode!,vat_number:'',id_address_delivery:'',method:'loadCarriers'};
    }else if(action==='carrier'){
      if(!/^\d{1,12}$/.test(args.addressId??'')||Object.keys(args).length!==2)throw Error('invalid_cart_action');
      form={...form,delivery_available:'true',['delivery_option['+args.addressId+']']:'992,',method:'updateCarrier'};
    }else if(action==='cart'||action==='payments'){
      if(Object.keys(args).length!==1)throw Error('invalid_cart_action');
      form=action==='cart'?{...form,method:'loadCart',shippingId:'992,',id_country:'14',id_address_delivery:''}:{...form,method:'loadPayment'};
    }else throw Error('invalid_cart_action');
    return JSON.parse(await this.read('/module/supercheckout/supercheckout',new URLSearchParams(form).toString(),false));
  }
  /** Only ABUD's public postcode check, anonymous add and basket-rate query.
   * The client-new endpoint is restricted to its postcode-only check; no
   * registration/customer submission, payment or order action is exposed.
   * source: https://www.abud.pl/gfx/pol/shop.js.gzip?r=1792053849
   */
  /** Reviewed public basket form + read-only shipping query. No customer or
   * checkout action is accepted; 25914 is exactly one Soudal 26A 5 kg bucket.
   * source: https://chemiadoparkietu25.pl/product-pol-25914-Soudal-26A-klej-do-wykladzin-PCV-winylu-linoleum-dywanowych-5-kg.html
   * source: https://chemiadoparkietu25.pl/graphql/v1/ */
  async chemia(action:'add'|'shipping',args:{count?:number;postalCode?:string}={}):Promise<any>{
    if(this.origin!=='https://chemiadoparkietu25.pl'||Object.keys(args).some(k=>!['count','postalCode'].includes(k)))throw Error('invalid_cart_action');
    if(action==='add'){
      if(!Number.isSafeInteger(args.count)||args.count!<1||args.count!>MAX_RETAIL_PACKAGES||args.postalCode!==undefined)throw Error('invalid_cart_action');
      return JSON.parse(await this.read('/basketchange.php',new URLSearchParams({getAjax:'true',mode:'1',product:'25914',size:'uniw',number:String(args.count)}).toString(),false));
    }
    if(action!=='shipping'||!/^\d{2}-\d{3}$/.test(args.postalCode??'')||args.count!==undefined)throw Error('invalid_cart_action');
    const query=`query { shippingCountries { id name selected } shipping(ShippingInput: { mode: basket, forcedRegion: 1143020003, zipCode: "${args.postalCode}" }) { shipping { courier { id name icon } prepaid cost { value formatted } deliveryTime { weekDay } } } }`;
    return JSON.parse(await this.read('/graphql/v1/',JSON.stringify({query}),true,false,true));
  }
  /** Only reviewed eTak anonymous cart operations. No client/contact fields,
   * checkout, consent, payment or order submission can be supplied.
   * source: https://etak.eu/pl/basketchange.html
   * source: https://etak.eu/graphql/v1/ */
  async etak(action:'destination'|'add'|'basket'|'shipping',args:{postalCode?:string;productId?:number;count?:number}={}):Promise<any> {
    if(this.origin!=='https://etak.eu'||Object.keys(args).some(k=>!['postalCode','productId','count'].includes(k)))throw Error('invalid_cart_action');
    if(action==='add'){
      if(![732,733,735].includes(args.productId??0)||!Number.isSafeInteger(args.count)||args.count!<1||args.count!>MAX_RETAIL_PACKAGES||Object.keys(args).length!==2)throw Error('invalid_cart_action');
      return JSON.parse(await this.read('/pl/basketchange.html',new URLSearchParams({getAjax:'true',mode:'1',product:String(args.productId),size:'onesize',number:String(args.count)}).toString(),false));
    }
    if(action==='basket'){
      if(Object.keys(args).length)throw Error('invalid_cart_action');
      return JSON.parse(await this.read('/pl/basketchange.html',new URLSearchParams({getAjax:'true'}).toString(),false));
    }
    if(!/^\d{2}-\d{3}$/.test(args.postalCode??'')||Object.keys(args).length!==1)throw Error('invalid_cart_action');
    if(action==='destination')return JSON.parse(await this.read('/ajax/client-new.php?checkDeliveryZipcode=true&region_id=1143020003&zipcode='+args.postalCode,undefined,false));
    if(action!=='shipping')throw Error('invalid_cart_action');
    const query=`query { shippingCountries { id name selected } shipping(ShippingInput: { mode: basket, forcedRegion: 1143020003, zipCode: "${args.postalCode}" }) { shipping { courier { id name icon } prepaid cost { value formatted } } } }`;
    return JSON.parse(await this.read('/graphql/v1/',JSON.stringify({query}),true,false,true));
  }
  async abud(action: 'destination' | 'add' | 'shipping', args: {postalCode?: string; productId?: number; count?: number} = {}): Promise<any> {
    if (this.origin !== 'https://www.abud.pl' || Object.keys(args).some(key => !['postalCode','productId','count'].includes(key))) throw Error('invalid_cart_action');
    if (action === 'destination') {
      if (!/^\d{2}-\d{3}$/.test(args.postalCode ?? '') || args.productId !== undefined || args.count !== undefined) throw Error('invalid_cart_action');
      return JSON.parse(await this.read('/ajax/client-new.php?checkDeliveryZipcode=true&region_id=1143020003&zipcode='+args.postalCode,undefined,false));
    }
    if (action === 'add') {
      // Exact additional cartons reviewed on the primary ABUD cards; a native
      // count of one is one 1000-screw / 200-fixing carton, never one screw.
      // source: https://www.abud.pl/product-pol-1456-Wkrety-do-blachy-KOELNER-FS-3525-1000szt.html
      // source: https://www.abud.pl/product-pol-63463-Wkret-samowiercacy-3-5x9-5mm-1000-szt.html
      // source: https://www.abud.pl/product-pol-1452-Kolek-szybki-montaz-kolnierz-6x40-KOELNER-200-szt.html
      // source: https://www.abud.pl/product-pol-27095-Soudal-klej-do-wykladzin-podlogowych-26A-5kg.html
      // Exact native AKS rolls, not a number of metres or another cross-section.
      // source: https://www.abud.pl/product-pol-65373-Przewod-elektryczny-3x1-5mm2-YDYP-5m-Bialy-AKS-Zielonka.html
      // source: https://www.abud.pl/product-pol-50450-Przewod-elektryczny-AKS-ZIELONKA-YDYP-3x1-5-100m.html
      // source: https://www.abud.pl/product-pol-6900-Przewod-elektryczny-AKS-ZIELONKA-YDYP-3x2-5-25m.html
      // source: https://www.abud.pl/product-pol-50414-Przewod-elektryczny-AKS-ZIELONKA-YDYP-3x2-5-100m.html
      // source: https://www.abud.pl/product-pol-6883-Przewod-elektryczny-AKS-ZIELONKA-YDYP-3x1-5-25m.html
      // source: https://www.abud.pl/product-pol-6892-Przewod-elektryczny-AKS-ZIELONKA-YDYP-3x1-5-50m.html
      // source: https://www.abud.pl/product-pol-6901-Przewod-elektryczny-AKS-ZIELONKA-YDYP-3x2-5-50m.html
      // source: https://www.abud.pl/product-pol-65390-Przewod-elektryczny-3x2-5-YDYP-5m-AKS-Zielonka.html
      // Reviewed Viva units are sealed buckets; the native cart checks each
      // selected count, postcode, gross merchandise total and courier quote.
      // source: https://www.abud.pl/product-pol-67336-Fuga-elastyczna-Viva-1-8mm-2kg-Ceresit-Kolor-01-White.html
      // source: https://www.abud.pl/product-pol-67395-Fuga-elastyczna-Viva-1-8mm-4kg-Ceresit-Kolor-01-White.html
      // source: https://www.abud.pl/product-pol-67342-Fuga-elastyczna-Viva-1-8mm-2kg-Ceresit-Kolor-10-Manhattan.html
      if (![6883,6892,6901,65390,65373,50450,6900,50414,27095,6204,64835,17848,63790,1456,63463,1452,5708,7965,1121,27268,42372,67336,67395,67342].includes(args.productId ?? 0) || !Number.isSafeInteger(args.count) || args.count! < 1 || args.count! > MAX_RETAIL_PACKAGES || args.postalCode !== undefined) throw Error('invalid_cart_action');
      return JSON.parse(await this.read('/basketchange.php',new URLSearchParams({getAjax:'true',mode:'1',product:String(args.productId),size:'onesize',number:String(args.count)}).toString(),false));
    }
    if (action !== 'shipping' || Object.keys(args).length) throw Error('invalid_cart_action');
    const query = 'query { shipping(ShippingInput: { mode: basket }) { shipping { courier { id name icon } prepaid cost { value formatted } deliveryTime { weekDay } } } }';
    return JSON.parse(await this.read('/graphql/v1/',JSON.stringify({query}),true,false,true));
  }
  /** Only this storefront's anonymous quantity update, never its order form.
   * source: https://modnalazienka.pl/static_files/js/update_cart.js?x=1792224600
   */
  async modnaCart(productId: number, quantityM2: string, csrfToken: string): Promise<string> {
    if (this.origin !== 'https://modnalazienka.pl' || !Number.isSafeInteger(productId) || productId < 1 || !/^\d+\.\d{2}$/.test(quantityM2) || Number(quantityM2) <= 0 || Number(quantityM2) > MAX_RETAIL_PACKAGES * 100 || !/^[A-Za-z0-9._-]{32,256}$/.test(csrfToken)) throw Error('invalid_cart_action');
    const id = String(productId);
    return this.read('/cart_edit',new URLSearchParams({ update_cart:'',product_id:id,['cart_quantity_real_unit_'+id]:quantityM2,['product_single_set_'+id]:'true' }).toString(),false,false,false,csrfToken);
  }
  /** Reviewed HIPPER anonymous-cart actions only. The generic action endpoint
   * also places orders, so reject every other action, field and namespace here.
   * source: https://hipper.pl/dist/app.4bb46b097031e5eba47f.js
   */
  async certusoftAction(body: Record<string, any>): Promise<any> {
    const allowedKeys = ['csAppNameSpacesG','appWindowIdent','dataSetIdent','actionIdent','sessionId','row','path','addRequestData','onCFDataFieldIdent'];
    if (this.origin !== 'https://hipper.pl' || Object.keys(body).some(key => !allowedKeys.includes(key)) || typeof body.csAppNameSpacesG !== 'string' || body.csAppNameSpacesG.toLowerCase() !== '800db636-13cf-4b3b-a705-06e7b2a426e9' || !body.row || typeof body.row !== 'object') throw Error('invalid_cart_action');
    const add = body.appWindowIdent === 'csB2BItemCard' && body.dataSetIdent === 'itemCard' && body.actionIdent === 'cartAdd' && !body.onCFDataFieldIdent;
    const select = body.appWindowIdent === 'csB2BCart' && body.dataSetIdent === 'csB2BCartHeader' && body.actionIdent === 'csNGOnCFB2BCartHeader' && ['csB2BPortalsDeliveryMethodsId','csPaymentsTypesId'].includes(body.onCFDataFieldIdent) && body.path === '/koszyk';
    const rowKeys = add ? ['csItemsId','csItemsUnitsId','cUnitPrice','discount','quantityUnits'] : ['csDocsHeadersId','csB2BPortalsDeliveryMethodsId','csPaymentsTypesId'];
    if (!(add || select) || Object.keys(body.row).some(key => !rowKeys.includes(key)) || Object.keys(body.addRequestData ?? {}).some(key => key !== 'appWindowUniqIdent') || body.addRequestData?.appWindowUniqIdent !== body.appWindowIdent || typeof body.sessionId !== 'string' || !/^[a-f0-9-]{36}$/i.test(body.sessionId)) throw Error('invalid_cart_action');
    return JSON.parse(await this.read('/csAPIServer_Hipper/invokeAction', JSON.stringify(body), true, false, true));
  }
  /** WooCommerce anonymous-cart token stays private to this one shop session.
   * Reviewed cart reads/additions, IRBUD/Pati/Budshop country+postcode and courier selection
   * only. Contact/address lines, checkout and order routes remain forbidden. */
  async cartJson(path: string, body?: object): Promise<any> {
    if(this.origin===ARSEN_ORIGIN){
      const read=path==='/wp-json/wc/store/v1/cart'&&body===undefined;
      const add=path==='/wp-json/wc/store/v1/cart/add-item'&&body&&Object.keys(body).sort().join(',')==='id,quantity'&&(body as any).id===ARSEN_DULUX.productId&&Number.isSafeInteger((body as any).quantity)&&(body as any).quantity>=1&&(body as any).quantity<=MAX_RETAIL_PACKAGES;
      const address=(body as any)?.shipping_address;
      const destination=path==='/wp-json/wc/store/v1/cart/update-customer'&&body&&Object.keys(body).join(',')==='shipping_address'&&address&&typeof address==='object'&&Object.keys(address).sort().join(',')==='country,postcode'&&address.country==='PL'&&typeof address.postcode==='string'&&/^\d{2}-\d{3}$/.test(address.postcode);
      const select=path==='/wp-json/wc/store/v1/cart/select-shipping-rate'&&body&&Object.keys(body).sort().join(',')==='package_id,rate_id'&&(body as any).package_id===0&&(body as any).rate_id===ARSEN_COURIER;
      if(!read&&!add&&!destination&&!select)throw Error('invalid_cart_route');
    }
    const courierId=this.origin==='https://irbudsklep.pl'?'flexible_shipping_single:3':this.origin==='https://patiartstudio.pl'?'flexible_shipping_single:7':this.origin===ARSEN_ORIGIN?ARSEN_COURIER:null;
    const budshopRate=(body as any)?.rate_id;
    const multi=typeof budshopRate==='string'&&budshopRate.startsWith('wsds_simple_dimensional:3:multi_')
      ?budshopRate.slice('wsds_simple_dimensional:3:multi_'.length):'';
    const budshopCourier=budshopRate==='wsds_simple_dimensional:3:medium_parcel_dhl'||budshopRate==='wsds_simple_dimensional:3:large_parcel_dhl'||
      (multi.length>0&&/^(?:medium_parcel|large_parcel)(?:_(?:medium_parcel|large_parcel))+$/u.test(multi)&&
        (multi.match(/(?:medium_parcel|large_parcel)/gu)?.length??0)<=MAX_BUDSHOP_COURIER_PARCELS);
    if (this.origin==='https://budshop24.pl'&&path==='/wp-json/wc/store/v1/cart/add-item'&&(!body||Object.keys(body).sort().join(',')!=='id,quantity'||![4808,7381,6484,6240].includes((body as any).id)||!Number.isSafeInteger((body as any).quantity)||(body as any).quantity<1||(body as any).quantity>MAX_RETAIL_PACKAGES))throw Error('invalid_cart_route');
    // FUGI uses a public nonce from this same anonymous cart in addition to Cart-Token.
    // source: https://fugi.pl/wp-json/wc/store/v1/cart
    if(this.origin==='https://fugi.pl'&&path==='/wp-json/wc/store/v1/cart/add-item'&&(!body||Object.keys(body).sort().join(',')!=='id,quantity'||![12115,3792,3793,3797,3798].includes((body as any).id)||!Number.isSafeInteger((body as any).quantity)||(body as any).quantity<1||(body as any).quantity>MAX_RETAIL_PACKAGES))throw Error('invalid_cart_route');
    if(this.origin==='https://fugi.pl'&&path==='/wp-json/wc/store/v1/cart'&&body!==undefined)throw Error('invalid_cart_route');
    const fugiCourier=this.origin==='https://fugi.pl'&&['flexible_shipping_single:15','flexible_shipping_single:22'].includes((body as any)?.rate_id);
    const shipping=path==='/wp-json/wc/store/v1/cart/select-shipping-rate'&&body&&Object.keys(body).sort().join(',')==='package_id,rate_id'&&(body as any).package_id===0&&((courierId&&((body as any).rate_id===courierId))||(this.origin==='https://budshop24.pl'&&budshopCourier)||fugiCourier);
    const address=(body as any)?.shipping_address;
    const destination=path==='/wp-json/wc/store/v1/cart/update-customer'&&(courierId||this.origin==='https://budshop24.pl'||this.origin==='https://fugi.pl')&&body&&Object.keys(body).join(',')==='shipping_address'
      &&address&&typeof address==='object'&&Object.keys(address).sort().join(',')==='country,postcode'&&address.country==='PL'&&typeof address.postcode==='string'&&/^\d{2}-\d{3}$/.test(address.postcode);
    if (!['/wp-json/wc/store/v1/cart','/wp-json/wc/store/v1/cart/add-item'].includes(path)&&!shipping&&!destination) throw Error('invalid_cart_route');
    if (body && (!this.storeCartToken||(this.origin==='https://fugi.pl'||this.origin===ARSEN_ORIGIN)&&!this.storeCartNonce)) throw Error('cart_session_not_confirmed');
    const raw=await this.read(path,body?JSON.stringify(body):undefined,true,true);
    if (!this.storeCartToken) throw Error('cart_session_not_confirmed');
    return JSON.parse(raw);
  }
  /** Pati's measurement calculator requires the reviewed area form. Its Store
   * API silently creates a zero-quantity line for this tile, so use the same
   * anonymous product form as the shop and then re-read the native cart. */
  async patiTileAdd(packCount: number): Promise<void> {
    if (this.origin !== 'https://patiartstudio.pl' || !Number.isSafeInteger(packCount) || packCount < 1 || packCount > MAX_RETAIL_PACKAGES) throw Error('invalid_cart_action');
    const area = (packCount * 1.2).toFixed(1);
    await this.read('/produkt/paradyz-nati-bianco-sciana-struktura-25x40-ss-250x400-1-nati-bi/',
      new URLSearchParams({ area_needed: area, _measurement_needed: area, _measurement_needed_unit: 'sq m', quantity: '1', 'add-to-cart': '103591' }).toString(), false);
    // The classic form sets a WooCommerce session cookie; the previous empty
    // Store API cart token belongs to a separate session.
    this.storeCartToken = null;
  }
  /** Reviewed Sky-Shop operations for two pinned Matbud products. Cart IDs are
   * obtained from this fresh session, never supplied by the app or browser.
   * The order json=1 routes calculate shipping; no final order/customer route.
   * source: https://centrummatbud.pl/view/new/userContent/bum/script.js?v=699 */
  async skyshop(action: 'product'|'parameters'|'create-cart'|'add'|'cart'|'shipping'|'calculate', count?: number, productId=96729): Promise<any> {
    if(this.origin!=='https://centrummatbud.pl')throw Error('invalid_cart_action');
    if(![96729,131345].includes(productId))throw Error('invalid_cart_action');
    const nativePerPack=productId===131345?2:1;
    const prefix='/proxy_public_api?endpoint=/sky2/api-public';
    if(action==='product'||action==='parameters'){
      if(count!==undefined)throw Error('invalid_cart_action');
      return JSON.parse(await this.read(prefix+'/products/'+productId+(action==='parameters'?'/choosable-parameters?':''),undefined,true));
    }
    if(action==='create-cart'){
      if(count!==undefined||this.skyshopCartId)throw Error('invalid_cart_action');
      const cart=JSON.parse(await this.read(prefix+'/carts/latest',undefined,true));
      if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(cart?.id??'')||!Array.isArray(cart.items)||cart.items.length)throw Error('basket_not_confirmed');
      this.skyshopCartId=cart.id;this.cookies.set('sky2_cart_id',cart.id);return cart;
    }
    if(!this.skyshopCartId)throw Error('cart_session_not_confirmed');
    if(action==='add'){
      if(count===undefined||!Number.isSafeInteger(count)||count<50*nativePerPack||count>MAX_RETAIL_PACKAGES*nativePerPack||count%nativePerPack)throw Error('invalid_cart_action');
      return JSON.parse(await this.read(prefix+'/carts/'+this.skyshopCartId+'/items',JSON.stringify({productId,quantity:count,parameters:[]}),true,false,true));
    }
    if(count!==undefined)throw Error('invalid_cart_action');
    if(action==='cart')return JSON.parse(await this.read(prefix+'/carts/'+this.skyshopCartId,undefined,true));
    if(action==='shipping'){
      // Native /cart synchronises the modern anonymous cart with its shipping
      // calculator. Skipping it yields an empty legacy order, not a free quote.
      await this.read('/cart',undefined,false);
      const html=await this.read('/order',undefined,false);
      const methods=JSON.parse(await this.read('/order/?json=1&pay_id=5&c=PL&sel=&wdt=0','',true,false,false,undefined,true));
      return {html,methods};
    }
    if(action==='calculate')return JSON.parse(await this.read('/order/?json=1&recalculate=1&c=PL&pay_id=5&shipment=s182be0c5c&wdt=0&gratis=',undefined,true));
    throw Error('invalid_cart_action');
  }
  /** Reviewed E-Kowalczyk anonymous quotation routes only. No address book,
   * contact details, shipping-information, payment-information or order route.
   * source: https://developer.adobe.com/commerce/webapi/rest/use-rest/anonymous-api-security
   * source: https://developer.adobe.com/commerce/webapi/rest/tutorials/orders/order-prepare-checkout
   */
  async magento(action: 'create' | 'add' | 'items' | 'totals' | 'payments' | 'estimate' | 'calculate' | 'select-prepayment' | 'prepayment', args: { sku?: string; count?: number; postalCode?: string } = {}): Promise<any> {
    if (this.origin !== 'https://sklep-kowalczyk.pl' || Object.keys(args).some(key => !['sku','count','postalCode'].includes(key))) throw Error('invalid_cart_action');
    let path = '/rest/V1/guest-carts', body: object | undefined, method: 'PUT' | undefined;
    if (action === 'create') {
      if (this.magentoCartId || Object.keys(args).length) throw Error('invalid_cart_action');
      const id = JSON.parse(await this.read(path, '{}', true, false, true, undefined, false, undefined, true));
      if (typeof id !== 'string' || !/^[A-Za-z0-9]{32}$/.test(id)) throw Error('invalid_cart_session');
      this.magentoCartId = id; return true;
    }
    if (!this.magentoCartId) throw Error('invalid_cart_session');
    path += '/' + this.magentoCartId;
    if (action === 'add') {
      // Reviewed SKUs buy whole cartons, sealed plaster bags or primer buckets.
      // source: https://sklep-kowalczyk.pl/koelner-wkret-samowiercacy-fosfatowy-tex-3-5x9-5mm-1000-szt-ws-3595.html
      // source: https://sklep-kowalczyk.pl/rawlplug-koelner-kolek-szybkiego-montazu-6x40-z-kolnierzem-200szt-op-fx-06k040.html
      // source: https://sklep-kowalczyk.pl/atlas-cerplast-podklad-grunt-pod-tynk-op-15kg-cp-00-15-52413.html
      if (!['5906675303024','5906675107622','5905400530032',...KOWALCZYK_PLASTER_REVIEWS.map(r=>r.ean),...KOWALCZYK_PRIMER_REVIEWS.map(r=>r.ean)].includes(args.sku ?? '') || !Number.isSafeInteger(args.count) || args.count! < 1 || args.count! > MAX_RETAIL_PACKAGES || args.postalCode !== undefined || Object.keys(args).length !== 2) throw Error('invalid_cart_action');
      path += '/items'; body = { cartItem: { sku: args.sku, qty: args.count, quote_id: this.magentoCartId } };
    } else if (action === 'estimate' || action === 'calculate') {
      if (!/^\d{2}-\d{3}$/.test(args.postalCode ?? '') || Object.keys(args).length !== 1) throw Error('invalid_cart_action');
      const address = { country_id: 'PL', postcode: args.postalCode };
      path += action === 'estimate' ? '/estimate-shipping-methods' : '/totals-information';
      body = action === 'estimate' ? { address } : { addressInformation: { address, shipping_carrier_code: 'inpostcourier', shipping_method_code: 'standard' } };
    } else {
      if (Object.keys(args).length) throw Error('invalid_cart_action');
      const routes = { items: '/items', totals: '/totals', payments: '/payment-methods', prepayment: '/selected-payment-method', 'select-prepayment': '/selected-payment-method' };
      if (!(action in routes)) throw Error('invalid_cart_action');
      path += routes[action as keyof typeof routes];
      if (action === 'select-prepayment') { body = { method: { method: 'checkmo' } }; method = 'PUT'; }
    }
    const data = JSON.parse(await this.read(path, body ? JSON.stringify(body) : undefined, true, false, true, undefined, false, method, true));
    if (data && typeof data.message === 'string') {
      if (/requested qty is not available|not enough items for sale|requested quantity is not available/i.test(data.message)) throw Error('insufficient_stock');
      if (/product.*(?:not available|out of stock)/i.test(data.message)) throw Error('product_unavailable');
      throw Error('retailer_unavailable');
    }
    return data;
  }
  /** Reviewed products and anonymous carrier calculation only. No customer, address,
   * consent, validation, order or payment submission is exposed.
   * source: https://www.unimet.pl/themes/AngarTheme/assets/cache/bottom-a6482b2292.js */
  async unimet(action: 'add' | 'carriers' | 'carrier' | 'cart' | 'payments', args: { token: string; count?: number; productId?: number; postalCode?: string; addressId?: string; carrierId?: string; carrierCount?: number }): Promise<any> {
    if (this.origin !== UNIMET_ORIGIN || !args || !/^[a-f0-9]{32}$/i.test(args.token)
      || Object.keys(args).some(k => !['token', 'count', 'productId', 'postalCode', 'addressId', 'carrierId', 'carrierCount'].includes(k))) throw Error('invalid_cart_action');
    let path = UNIMET_AJAX_PATH, form: Record<string, string> = { ajax: 'true', token: args.token };
    if (action === 'add') {
      const product=UNIMET_PRODUCTS.find(item=>item.productId===(args.productId??262771));
      if (Object.keys(args).some(k=>!['token','count','productId'].includes(k)) || !product || !Number.isSafeInteger(args.count) || args.count! < product.minimum || args.count! > MAX_RETAIL_PACKAGES) throw Error('invalid_cart_action');
      path = '/koszyk'; form = { token: args.token, id_product: String(product.productId), id_customization: '0', qty: String(args.count), add: '1', action: 'update', ajax: '1' };
    } else if (action === 'carriers') {
      if (Object.keys(args).length !== 2 || !/^\d{2}-\d{3}$/.test(args.postalCode ?? '')) throw Error('invalid_cart_action');
      form = { ...form, id_country: '14', id_state: '0', postcode: args.postalCode!, vat_number: '', id_address_delivery: '', method: 'loadCarriers' };
    } else if (action === 'carrier') {
      const carrierId=args.carrierId??'381',carrierCount=args.carrierCount??3;
      if (Object.keys(args).some(k=>!['token','addressId','carrierId','carrierCount'].includes(k)) || !/^\d{1,12}$/.test(args.addressId ?? '') || !Object.hasOwn(UNIMET_HOME_CARRIERS,carrierId) || !Number.isSafeInteger(carrierCount) || carrierCount<1 || carrierCount>32 || (args.carrierId===undefined)!==(args.carrierCount===undefined)) throw Error('invalid_cart_action');
      form = { ...form, delivery_available: String(carrierCount), ['delivery_option[' + args.addressId + ']']: carrierId+',', method: 'updateCarrier' };
    } else if (action === 'cart' || action === 'payments') {
      if (Object.keys(args).length !== 1) throw Error('invalid_cart_action');
      form.method = action === 'cart' ? 'loadCart' : 'loadPayment';
    } else throw Error('invalid_cart_action');
    return JSON.parse(await this.read(path, new URLSearchParams(form).toString(), false, false, false, undefined, false, undefined, false, true));
  }
  private async read(path: string, payload: string | undefined, json: boolean, storeCart = false, rawJson = false, modnaCsrf?: string, forcePost=false, overrideMethod?: 'PUT', magentoErrors=false, unimetAction=false): Promise<string> {
    let url = new URL(path, this.origin), method = overrideMethod ?? (payload || forcePost ? 'POST' : 'GET');
    for (let i = 0; i < 4; i++) {
      if (url.origin !== this.origin) throw Error('invalid_redirect');
      if (this.origin === UNIMET_ORIGIN) {
        const read = method === 'GET' && [
          ...UNIMET_PRODUCTS.map(item=>new URL(item.url).pathname),
          '/zam%C3%B3wienie', '/module/supercheckout/supercheckout', '/koszyk?action=show',
        ].includes(url.pathname + url.search);
        const write = method === 'POST' && unimetAction && ['/koszyk', UNIMET_AJAX_PATH].includes(url.pathname + url.search);
        if (!read && !write) throw Error('invalid_cart_route');
      }
      if(this.origin===ARSEN_ORIGIN){
        const read=method==='GET'&&([ARSEN_DULUX.url,ARSEN_ORIGIN+'/wp-json/wc/store/v1/products/'+ARSEN_DULUX.productId].includes(url.href)||storeCart&&url.href===ARSEN_ORIGIN+'/wp-json/wc/store/v1/cart');
        const write=method==='POST'&&json&&storeCart&&['/wp-json/wc/store/v1/cart/add-item','/wp-json/wc/store/v1/cart/update-customer','/wp-json/wc/store/v1/cart/select-shipping-rate'].includes(url.pathname)&&!url.search;
        if(!read&&!write)throw Error('invalid_cart_route');
      }
      if(this.origin==='https://fugi.pl'){
        const read=method==='GET'&&(FUGI_SOURCES.some(s=>url.href===s.url||url.href==='https://fugi.pl/wp-json/wc/store/v1/products/'+s.productId)||storeCart&&url.href==='https://fugi.pl/wp-json/wc/store/v1/cart');
        const write=method==='POST'&&json&&storeCart&&['/wp-json/wc/store/v1/cart/add-item','/wp-json/wc/store/v1/cart/update-customer','/wp-json/wc/store/v1/cart/select-shipping-rate'].includes(url.pathname)&&!url.search;
        if(!read&&!write)throw Error('invalid_cart_route');
      }
      if(this.origin===ELMAS_ORIGIN){
        const card=method==='GET'&&ELMAS_ITEMS.some(({source})=>[source.url,ELMAS_ORIGIN+'/api/public/p/'+source.retailerSku+'?lang=pl&id=1'].includes(url.href));
        const carrier=method==='POST'&&url.href===ELMAS_ORIGIN+'/api/public/order/form'&&json&&rawJson;
        if(!card&&!carrier)throw Error('invalid_cart_route');
      }
      if (++this.calls > this.maxCalls) throw Error('request_limit');
      const cookie = [...this.cookies].map(([k,v]) => `${k}=${v}`).join('; ');
      if (cookie.length > 8192 || this.cookies.size > 64) throw Error('invalid_cookie_size');
      // This storefront returns an empty body for the combined HTML/JSON Accept
      // value. Request HTML explicitly while keeping the honest agent identity.
      // source: https://izosystems.pl/tasmy-wewnetrzne-do-cieplego-montazu-okien/1783-Tasma-paroszczelna-do-cieplego-montazu-okien-soudal-sws-basic-plus-inside-90mm-x-30m.html
      // source: https://integra-bielinscy.pl/uchwyty/1614-uchwyt-meblowy-nyxa-c-128-l-138-czarny-mat-5902801422652.html
      // source: https://www.unimet.pl/narozniki-6/262771-naroznik-aluminiowy-z-siatka-7070-250cm-5900308102411.html
      const htmlOnly = ['https://izosystems.pl', 'https://integra-bielinscy.pl', 'https://www.unimet.pl'].includes(this.origin);
      const r = await this.fetchImpl(url, { method, body: payload, signal: this.signal, redirect: 'manual',
        headers: { 'User-Agent': 'AsystentRemontu/1.0', Accept: json ? 'application/json' : htmlOnly ? 'text/html' : 'text/html, application/json', Cookie: cookie,
          ...(this.origin==='https://izosystems.pl'?{'Accept-Language':'pl-PL'}:{}),
          ...(storeCart&&this.storeCartToken?{'Cart-Token':this.storeCartToken}:{}),
          ...(storeCart&&(this.origin==='https://fugi.pl'||this.origin===ARSEN_ORIGIN)&&this.storeCartNonce?{Nonce:this.storeCartNonce}:{}),
          ...(modnaCsrf ? {'X-CSRF-Token':modnaCsrf,'X-Requested-With':'XMLHttpRequest',Origin:this.origin,Referer:this.origin+'/'} : {}),
          ...(payload || forcePost ? { 'Content-Type': storeCart||rawJson?'application/json':'application/x-www-form-urlencoded' } : {}) } });
      for (const entry of r.headers.getSetCookie()) {
        const pair = entry.split(';')[0], eq = pair.indexOf('=');
        if (eq > 0) this.cookies.set(pair.slice(0,eq), pair.slice(eq+1));
      }
      if ([301,302,303,307,308].includes(r.status)) {
        if (magentoErrors) { await r.body?.cancel(); throw Error('invalid_cart_redirect'); }
        const target = r.headers.get('location'); await r.body?.cancel();
        if (!target) throw Error('invalid_redirect'); url = new URL(target, url);
        if ([301,302,303].includes(r.status)) { method = 'GET'; payload = undefined; } continue;
      }
      if (r.status === 429) { await r.body?.cancel(); throw Error('retailer_rate_limited'); }
      if (!r.ok && !(magentoErrors && this.origin === 'https://sklep-kowalczyk.pl' && r.status === 400)) { await r.body?.cancel(); throw Error('retailer_unavailable'); }
      if (json && !r.headers.get('content-type')?.includes('json')) { await r.body?.cancel(); throw Error('invalid_response'); }
      if (storeCart) {
        if(this.origin==='https://fugi.pl'||this.origin===ARSEN_ORIGIN){const nonce=r.headers.get('Nonce');if(nonce!==null){if(!/^[a-f0-9]{10}$/.test(nonce)){await r.body?.cancel();throw Error('invalid_cart_session');}this.storeCartNonce=nonce;}}
        const token=r.headers.get('Cart-Token');
        if (token) {
          if (token.length>4096 || !/^[A-Za-z0-9._~-]+$/.test(token)) { await r.body?.cancel(); throw Error('invalid_cart_session'); }
          this.storeCartToken=token;
        }
      }
      const reader = r.body?.getReader(); if (!reader) throw Error('invalid_response');
      const chunks: Uint8Array[] = []; let size = 0;
      // This reviewed public product embeds its related-product catalogue in
      // both API and HTML (~1.3MB). Keep the ordinary 1MB bound everywhere
      // else, including other products, POSTs and redirects to another path.
      // source: https://topboden.pl/listwy-przypodlogowe/klej-montazowy-strongman-300ml
      const largeStrongman=method==='GET'&&!url.search&&(
        url.origin==='https://api.topboden.pl'&&url.pathname==='/api/product/by-uuid/9cc774ed-c24b-4f3b-a863-a935a86383f4'
        ||url.origin==='https://topboden.pl'&&url.pathname==='/listwy-przypodlogowe/klej-montazowy-strongman-300ml');
      const responseLimit=largeStrongman?2_000_000:1_000_000;
      try {
        while (true) { const { done, value } = await reader.read(); if (done) break;
          size += value.byteLength; if (size > responseLimit) throw Error('response_too_large'); chunks.push(value); }
      } finally { await reader.cancel().catch(() => {}); }
      const bytes = Buffer.concat(chunks);
      return this.encoding === 'iso-8859-2' ? new TextDecoder('iso-8859-2').decode(bytes) : bytes.toString('utf8');
    }
    throw Error('invalid_redirect');
  }
}
