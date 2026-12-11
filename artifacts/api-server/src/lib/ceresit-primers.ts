import type {RetailSource} from './retail-pages';

/** Separate manufacturer GTINs and physical litre packs. No substitution
 * between PROFI and TRANSPARENT, or between 5 and 10 litre cans. */
// source: https://dm.henkel-dam.com/is/content/henkel/Cennik-Henkel-ACB-17-03-2025 (p.4, product/size/GTIN only; not a current retail price)
export const CERESIT_PRIMER_SOURCES:readonly RetailSource[]=[
  // source: https://buduj24.pl/produkt/16299,ceresit-grunt-ct17-transparent-gleboko-penetrujacy-5l
  {"id":"buduj24-ceresit-ct17-transparent-5l","ean":"5900089218653","name":"CERESIT Grunt CT17 TRANSPARENT głęboko penetrujący 5L","brand":"Ceresit","category":"primer","packageSize":5,"unit":"l","store":"Buduj24","format":"buduj24","productId":16299,"variant":["5L"],"packageDescription":"5L","url":"https://buduj24.pl/produkt/16299,ceresit-grunt-ct17-transparent-gleboko-penetrujacy-5l","imageUrl":"https://buduj24.pl/files/_product/16299/5900089218653_1.webp","pickupRequiresConfirmation":true},
  // source: https://buduj24.pl/produkt/10218,ceresit-grunt-gleboko-penetrujacy-ct17-profi-primer-10l
  {"id":"buduj24-ceresit-ct17-profi-10l","ean":"5900089617081","name":"CERESIT Grunt głęboko penetrujący CT17 PROFI PRIMER 10L","brand":"Ceresit","category":"primer","packageSize":10,"unit":"l","store":"Buduj24","format":"buduj24","productId":10218,"variant":["10L"],"packageDescription":"10L","url":"https://buduj24.pl/produkt/10218,ceresit-grunt-gleboko-penetrujacy-ct17-profi-primer-10l","imageUrl":"https://buduj24.pl/files/_product/10218/5900089617081_1.webp","pickupRequiresConfirmation":true},
  // source: https://buduj24.pl/produkt/10217,ceresit-grunt-gleboko-penetrujacy-ct17-profi-primer-5l
  {"id":"buduj24-ceresit-ct17-profi-5l","ean":"5900089617050","name":"CERESIT Grunt głęboko penetrujący CT17 PROFI PRIMER 5L","brand":"Ceresit","category":"primer","packageSize":5,"unit":"l","store":"Buduj24","format":"buduj24","productId":10217,"variant":["5L"],"packageDescription":"5L","url":"https://buduj24.pl/produkt/10217,ceresit-grunt-gleboko-penetrujacy-ct17-profi-primer-5l","imageUrl":"https://buduj24.pl/files/_product/10217/5900089617050_1.webp","pickupRequiresConfirmation":true},
  // source: https://buduj24.pl/produkt/15394,ceresit-grunt-gleboko-penetrujacy-ct17-transparent-10l
  {"id":"buduj24-ceresit-ct17-transparent-10l","ean":"5900089218677","name":"CERESIT Grunt głęboko penetrujący CT17 TRANSPARENT 10L","brand":"Ceresit","category":"primer","packageSize":10,"unit":"l","store":"Buduj24","format":"buduj24","productId":15394,"variant":["10L"],"packageDescription":"10L","url":"https://buduj24.pl/produkt/15394,ceresit-grunt-gleboko-penetrujacy-ct17-transparent-10l","imageUrl":"https://buduj24.pl/files/_product/15394/5900089218677_1.webp","pickupRequiresConfirmation":true},
];

// source: https://sklep.sewera.pl/grunt-gleboko-penetrujacy-ct17-transparent-10l-ceresit-p19739
// Manufacturer 2100790, GTIN and 10 l confirmed independently in the Henkel catalogue above.
export const SEWERA_PRIMER_SOURCES: readonly RetailSource[] = [{
  id: 'sewera-ceresit-ct17-transparent-10l', ean: '5900089218677',
  name: 'Grunt głęboko penetrujący CT17 Transparent 10l Ceresit',
  brand: 'Ceresit', category: 'primer', packageSize: 10, unit: 'l',
  store: 'Sewera', format: 'sewera', retailUnit: 'SZT', variant: ['10l'],
  url: 'https://sklep.sewera.pl/grunt-gleboko-penetrujacy-ct17-transparent-10l-ceresit-p19739',
  imageUrl: 'https://sklep.sewera.pl/photo/318119/grunt-gleboko-penetrujacy-ct17-transparent-10l-ceresit.webp',
  dispatchDepartment: { id: '4', name: 'Tarnowskie Góry' },
  pickupRequiresConfirmation: true,
}];

// source: https://sklep-kowalczyk.pl/ceresit-ct-17-grunt-gleboko-penetrujacy-5l-op-2003777.html
export const KOWALCZYK_PRIMER_REVIEWS = [{
  sourceId: 'kowalczyk-ceresit-ct17-profi-5l', id: 35872,
  ean: '5900089617050', size: 5, unit: 'l', brand: 'Ceresit', category: 'primer',
  name: 'Ceresit CT 17 Grunt głęboko penetrujący bezrozpuszczalnikowy 5l (2003777)',
  path: '/ceresit-ct-17-grunt-gleboko-penetrujacy-5l-op-2003777.html',
  photo: '/5/9/5900089617050.png',
}] as const;

export const KOWALCZYK_PRIMER_SOURCES: readonly RetailSource[] = KOWALCZYK_PRIMER_REVIEWS.map(review => ({
  id: review.sourceId, productId: review.id, ean: review.ean, name: review.name,
  brand: review.brand, category: review.category, packageSize: review.size, unit: review.unit,
  store: 'E-Kowalczyk', format: 'kowalczyk-magento', retailerSku: review.ean,
  url: 'https://sklep-kowalczyk.pl' + review.path,
  imageUrl: 'https://sklep-kowalczyk.pl/media/catalog/product/cache/d24a34bded6d2df740ef66d66d2112c9' + review.photo,
  pickupRequiresConfirmation: true,
}));

export function confirmCeresitPrimerSource(source:RetailSource):void{
  const reviewed=CERESIT_PRIMER_SOURCES.find(row=>row.id===source.id);
  const keys=['id','ean','name','brand','category','packageSize','unit','store','format','productId','packageDescription','url','imageUrl'] as const;
  if(!reviewed||!keys.every(key=>source[key]===reviewed[key])||source.variant?.join('|')!==reviewed.variant?.join('|')
    ||(source.purchaseMultiple??1)!==1||(source.minimumPackages??1)!==1||source.skuIdentity!==undefined)throw Error('product_package_not_confirmed');
}
