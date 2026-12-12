import {isReviewedEwinylSource} from './ewinyl-product';
import type { RetailSource } from './retail-pages';
import { cleanHtml, htmlElements, htmlAttributes, htmlText, htmlLabel } from './retail-microdata';

/** Merchant codes are not GTINs. A reviewed store/native SKU has its own
 * namespace and cannot merge into a similar product with a real EAN. */
export interface RetailSkuIdentity {
  readonly catalogKey: string;
  readonly kind?: 'merchant-only';
  readonly manufacturerSku?: string;
  readonly merchantProductId: string;
  readonly pageBarcode?: string;
}

const URL = 'https://sklep.sewera.pl/tasma-dylatacyjna-5mm-x-10cm-x-50m-p23282';
// source: https://sklep.sewera.pl/tasma-dylatacyjna-5mm-x-10cm-x-50m-p23282
// source: https://tape.pl/marki/31-goldflex (manufacturer lists TB-FB00202)
export function isReviewedSkuSource(source: RetailSource): boolean {
  if (isReviewedIrbudSource(source)||isReviewedEwinylSource(source)) return true;
  const sku = source.skuIdentity;
  return source.id === 'sewera-packcenter-edge-tape-50m' && source.ean === ''
    && source.store === 'Sewera' && source.format === 'sewera' && source.url === URL
    && source.name === 'Taśma dylatacyjna 5mm x 10cm x 50m' && source.brand === 'Pack-Center'
    && source.packageSize === 50 && source.unit === 'mb' && source.retailUnit === 'SZT'
    && sku?.catalogKey === 'sewera-465325' && sku.manufacturerSku === 'TB-FB00202'
    && sku.merchantProductId === '465325' && sku.pageBarcode === '465325'
    && source.dispatchDepartment?.id === '3' && source.dispatchDepartment.name === 'Gliwice';
}

/** An EAN-verified paint card and its observed shipping branch. A changed
 * merchant card or branch must be reviewed before checkout uses it. */
export function isReviewedSeweraDispatchSource(source: RetailSource): boolean {
  if (isReviewedSkuSource(source)) return true;
  // The actual branch card and cart are rechecked for every quote.
  // source: https://sklep.sewera.pl/grunt-gleboko-penetrujacy-ct17-transparent-10l-ceresit-p19739
  if (source.id === 'sewera-ceresit-ct17-transparent-10l') return source.ean === '5900089218677'
    && source.skuIdentity === undefined && source.store === 'Sewera' && source.format === 'sewera' && source.retailUnit === 'SZT'
    && source.url === 'https://sklep.sewera.pl/grunt-gleboko-penetrujacy-ct17-transparent-10l-ceresit-p19739'
    && source.name === 'Grunt głęboko penetrujący CT17 Transparent 10l Ceresit'
    && source.brand === 'Ceresit' && source.category === 'primer' && source.packageSize === 10 && source.unit === 'l'
    && source.variant?.join('|') === '10l' && (source.purchaseMultiple ?? 1) === 1 && (source.minimumPackages ?? 1) === 1
    && source.dispatchDepartment?.id === '4' && source.dispatchDepartment.name === 'Tarnowskie Góry';
  // Native branch cards on 2026-10-31: 6 buckets in Tarnowskie Góry;
  // Katowice/Sosnowiec/Gliwice had none. Retail SZT is one sealed 4 kg bucket.
  // source: https://sklep.sewera.pl/klej-do-wykladzin-osakryl-uniwersalny-4kg-tytan-p21233
  if(source.id==='sewera-osakryl-4kg')return source.ean==='5903518039515'&&source.skuIdentity===undefined&&source.store==='Sewera'&&source.format==='sewera'&&source.retailUnit==='SZT'
    &&source.url==='https://sklep.sewera.pl/klej-do-wykladzin-osakryl-uniwersalny-4kg-tytan-p21233'&&source.name==='Klej do wykładzin Osakryl uniwersalny 4kg Tytan'&&source.brand==='Tytan'&&source.category==='adhesive'&&source.packageSize===4&&source.unit==='kg'
    &&source.dispatchDepartment?.id==='4'&&source.dispatchDepartment.name==='Tarnowskie Góry';

  // Exact simple ES hangers, reviewed 2026-10-31: 75 mm in Katowice,
  // 125 mm in Sosnowiec. Each native retail SZT is one hanger, not 100.
  // source: https://sklep.sewera.pl/wieszak-es-6075-prosty-rigips-p13734
  // source: https://sklep.sewera.pl/wieszak-es-60125-prosty-rigips-p7413
  const hanger={
    'sewera-rigips-hanger-es6075':{ean:'5905637101074',size:'75',url:'https://sklep.sewera.pl/wieszak-es-6075-prosty-rigips-p13734',branch:'1',name:'Katowice'},
    'sewera-rigips-hanger-es6075-gliwice':{ean:'5905637101074',size:'75',url:'https://sklep.sewera.pl/wieszak-es-6075-prosty-rigips-p13734',branch:'3',name:'Gliwice'},
    'sewera-rigips-hanger-es60125':{ean:'5905637101081',size:'125',url:'https://sklep.sewera.pl/wieszak-es-60125-prosty-rigips-p7413',branch:'2',name:'Sosnowiec'},
  }[source.id];
  if(hanger)return source.ean===hanger.ean&&source.skuIdentity===undefined&&source.store==='Sewera'&&source.format==='sewera'&&source.retailUnit==='SZT'
    &&source.url===hanger.url&&source.name===`Wieszak ES 60/${hanger.size} prosty Rigips`&&source.brand==='Rigips'&&source.category==='drywall-accessory'
    &&source.packageSize===1&&source.unit==='szt'&&source.dispatchDepartment?.id===hanger.branch&&source.dispatchDepartment.name===hanger.name;
  // Exact Rigips paper tape: Sosnowiec had 12 rolls, while Katowice had none
  // during the branch-specific public card check on 2026-10-29.
  if (source.id === 'sewera-rigips-paper-50x75') return source.ean === '5905637118010'
    && source.skuIdentity === undefined && source.store === 'Sewera' && source.format === 'sewera' && source.retailUnit === 'SZT'
    && source.url === 'https://sklep.sewera.pl/tasma-spoinowa-papierowa-50mm-x-75m-rigips-p7448'
    && source.name === 'Taśma spoinowa papierowa 50mm x 75m Rigips'
    && source.brand === 'Rigips' && source.category === 'drywall-accessory' && source.packageSize === 75 && source.unit === 'm'
    && source.dispatchDepartment?.id === '2' && source.dispatchDepartment.name === 'Sosnowiec';
  // Branch-specific cards checked on 2026-10-29: Sosnowiec stocked 27 rolls
  // of 50 mm and 30 rolls of 30 mm. Keep distinct GTINs and widths.
  const acoustic = {
    'sewera-rigips-acoustic-50x30': {ean:'5905637113503',width:'50',url:'https://sklep.sewera.pl/tasma-akustyczna-do-profili-piankowa-uszczelniajaca-50mm-x-30m-rigips-p7445'},
    'sewera-rigips-acoustic-30x30': {ean:'5905637148819',width:'30',url:'https://sklep.sewera.pl/tasma-akustyczna-do-profili-piankowa-uszczelniajaca-30mm-x-30m-rigips-p7444'},
  }[source.id];
  if (acoustic) return source.ean === acoustic.ean && source.skuIdentity === undefined
    && source.store === 'Sewera' && source.format === 'sewera' && source.retailUnit === 'SZT'
    && source.url === acoustic.url
    && source.name === `Taśma akustyczna do profili piankowa uszczelniająca ${acoustic.width}mm x 30m Rigips`
    && source.brand === 'Rigips' && source.category === 'drywall-accessory' && source.packageSize === 30 && source.unit === 'm'
    && source.dispatchDepartment?.id === '2' && source.dispatchDepartment.name === 'Sosnowiec';
  if (source.id === 'sewera-atlas-gta-18kg') return source.ean === '5905400542509'
    && source.skuIdentity === undefined && source.store === 'Sewera' && source.format === 'sewera'
    && source.url === 'https://sklep.sewera.pl/atlas-gta-gotowa-gladz-polimerowa-18kg-p6321'
    && source.name === 'Atlas GTA gotowa gładź polimerowa 18kg'
    && source.brand === 'Atlas' && source.packageSize === 18 && source.unit === 'kg'
    && source.dispatchDepartment?.id === '1' && source.dispatchDepartment.name === 'Katowice';
  return source.id === 'sewera-dulux-9l' && source.ean === '5904078198759'
    && source.skuIdentity === undefined && source.store === 'Sewera' && source.format === 'sewera'
    && source.url === 'https://sklep.sewera.pl/farba-wewnetrzna-biala-easycare-nieskazitelna-biel-9l-mat-dulux-p21385'
    && source.name === 'Farba wewnętrzna biała Easycare nieskazitelna biel 9l mat Dulux'
    && source.brand === 'Dulux' && source.packageSize === 9 && source.unit === 'l'
    && source.dispatchDepartment?.id === '4' && source.dispatchDepartment.name === 'Tarnowskie Góry';
}

// source: https://irbudsklep.pl/produkt/profil-glowny-sufitowy-cd60-3-mb-06/
export function isReviewedIrbudSource(source:RetailSource):boolean {
 const sku=source.skuIdentity;
 return source.id==='irbud-norgips-cd60-06-3m'&&source.ean===''&&source.store==='IRBUD'&&source.format==='irbud-woo'
  &&source.name==='Profil główny sufitowy CD60 3 MB / 0,6'&&source.brand==='Norgips'&&source.category==='profile'&&source.packageSize===3&&source.unit==='mb'&&source.productId===10911
  &&source.url==='https://irbudsklep.pl/produkt/profil-glowny-sufitowy-cd60-3-mb-06/'&&sku?.kind==='merchant-only'&&sku.catalogKey==='irbud-10911'&&sku.merchantProductId==='10911'&&sku.manufacturerSku===undefined&&sku.pageBarcode===undefined;
}
export function retailSkuCode(source:RetailSource):string|undefined{if(isReviewedEwinylSource(source))return source.skuIdentity!.catalogKey;return isReviewedIrbudSource(source)?source.skuIdentity!.merchantProductId:source.skuIdentity?.manufacturerSku;}
/** The sheet and sealed 50-pack of manufacturer article 269221 have distinct
 * GTINs. This one mapping is supported by the manufacturer's article table
 * and by a retailer table listing both GTINs for the same sheet.
 * source: https://www.klingspor.pl/produkty/arkusze-scierne/pl-28-c/pdf
 * source: https://mkplastimex.pl/arkusze-scierne-papierowe-/1971-papier-scierny-arkusz-230x280-mm-klingspor-pl-28-c-5907560027483.html */
export function retailComparableEan(source: RetailSource): string {
  if (source.id === 'sewera-klingspor-pl28c-p60-sheet') {
    if (source.ean !== '4014855194896' || source.brand !== 'Klingspor' || source.category !== 'hand-abrasive-60'
      || source.packageSize !== 1 || source.unit !== 'szt' || source.store !== 'Sewera'
      || source.url !== 'https://sklep.sewera.pl/papier-scierny-gr-60-arkusz-230x280mm-p6905') throw Error('product_equivalence_not_reviewed');
  }
  if (source.id === 'matiw-klingspor-pl28c-p60-50') {
    if (source.ean !== '5907560018016' || source.brand !== 'Klingspor' || source.category !== 'hand-abrasive-60'
      || source.packageSize !== 50 || source.unit !== 'szt' || source.store !== 'Matiw'
      || source.productId !== 25777 || source.apiProductCode !== '000611' || source.retailerSku !== '000611'
      || source.packageDescription !== 'P60 50szt' || source.name !== 'Arkusz papier ścierny Klingspor 230x280mm PL28C  P60 50szt'
      || source.url !== 'https://matiw.pl/pl/p/Arkusz-papier-scierny-Klingspor-230x280mm-PL28C-P60-50szt/25777') throw Error('product_equivalence_not_reviewed');
    return '4014855194896';
  }
  return source.ean;
}
export function retailProductId(source: RetailSource): string {
  if (source.skuIdentity) {
    if (!isReviewedSkuSource(source)) throw Error('retailer_sku_source_not_reviewed');
    return `remont-sku-${source.skuIdentity.catalogKey}`;
  }
  const comparableEan = retailComparableEan(source);
  if (!comparableEan) throw Error('product_code_not_confirmed');
  return `remont-${comparableEan}`;
}

export function retailProductName(source: RetailSource): string {
  if (!source.skuIdentity||isReviewedEwinylSource(source)) return source.name;
  if (!isReviewedSkuSource(source)) throw Error('retailer_sku_source_not_reviewed');
  return isReviewedIrbudSource(source) ? `${source.name} (${source.brand}, oferta ${source.store})` : `${source.name} (${source.brand} ${source.skuIdentity.manufacturerSku})`;
}

export function confirmRetailSkuProduct(html: string, product: Record<string, any>, source: RetailSource): Record<string, any> {
  if (!isReviewedSkuSource(source) || isReviewedIrbudSource(source)) throw Error('retailer_sku_source_not_reviewed');
  const safe = cleanHtml(html), sku = source.skuIdentity!;
  const one = (rows: string[]) => { if (rows.length !== 1) throw Error('retailer_sku_identity_not_confirmed'); return rows[0]; };
  const primary = one(htmlElements(safe, attributes => /\/Product$/.test(attributes.itemtype ?? '')));
  const canonical = one(htmlElements(safe, attributes => attributes.rel === 'canonical'));
  if (htmlAttributes(canonical).href !== source.url || product.name !== source.name
    || product.gtin13 !== sku.pageBarcode || htmlLabel(primary, 'Kod producenta:', 'strong') !== sku.manufacturerSku
    || htmlLabel(primary, 'Producent:', 'strong') !== 'PACK-CENTER KOŁODZIEJ I WSPÓLNICY SP.J.') throw Error('retailer_sku_identity_not_confirmed');
  // A real selected branch may have zero stock and omit its purchase form.
  // Identity still has to match; an unavailable card is never a priced cart.
  if (/\/OutOfStock$/.test(String(product.offers?.availability))) throw Error('retailer_out_of_stock');
  const form = one(htmlElements(primary, attributes => attributes.name === 'add_to_basket_pid'));
  if (htmlAttributes(form).value !== sku.merchantProductId) throw Error('retailer_sku_identity_not_confirmed');
  // The schema.org microdata reader exposes the page's "Kod kreskowy" as gtin.
  // This known six-digit store code is deliberately removed, not padded or
  // published as an EAN. Price/stock/image still come from that same main card.
  const { gtin13: _barcode, gtin: _gtin, gtin14: _gtin14, ...verified } = product;
  return { ...verified, sku: sku.manufacturerSku };
}
