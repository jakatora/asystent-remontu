// Price of a whole can on the product page, excluding transport. Do not
// multiply the displayed per-litre rate (it can be truncated).
export const BRICO_PAINT_PRICES = [
  // source: https://www.bricomarche.pl/farba-lateksowa-beckers-designer-colour-light-grey-2-5-l
  {
    sourceUrl: 'https://www.bricomarche.pl/farba-lateksowa-beckers-designer-colour-light-grey-2-5-l',
    sku: 'farba-lateksowa-beckers-designer-colour-light-grey-2-5-l',
    store: 'bricomarche',
    fetchedAt: '2027-01-02',
    ean: '5902829026870',
    liters: 2.5,
    unit: 'pusz.',
    currency: 'PLN',
    value: 107,
  },
  // source: https://www.bricomarche.pl/farba-lateksowa-perfekcyjna-plus-10-l-jedynka
  {
    sourceUrl: 'https://www.bricomarche.pl/farba-lateksowa-perfekcyjna-plus-10-l-jedynka',
    sku: 'farba-lateksowa-perfekcyjna-plus-10-l-jedynka',
    store: 'bricomarche',
    fetchedAt: '2027-01-02',
    ean: '5902829037890',
    liters: 10,
    unit: 'pusz.',
    currency: 'PLN',
    value: 94.99,
  },
  // source: https://www.bricomarche.pl/farba-lateksowa-premium-white-10-l
  {
    sourceUrl: 'https://www.bricomarche.pl/farba-lateksowa-premium-white-10-l',
    sku: 'farba-lateksowa-premium-white-10-l',
    store: 'bricomarche',
    fetchedAt: '2027-01-02',
    ean: '5904078218990',
    liters: 10,
    unit: 'pusz.',
    currency: 'PLN',
    value: 167,
  },
] as const;

// Explicitly marked "Produkt archiwalny" on 2027-01-02. Preserve references
// for saved projects and suppress these offers in new searches.
export const BRICO_ARCHIVED = new Set<string>([
  // source: https://www.bricomarche.pl/gres-szkliwiony-tweed-grey-60-x-60-cm-egen
  'https://www.bricomarche.pl/gres-szkliwiony-tweed-grey-60-x-60-cm-egen',
  // source: https://www.bricomarche.pl/farba-lateksowa-wewnetrzna-reflex-extra-10-l-franspol
  'https://www.bricomarche.pl/farba-lateksowa-wewnetrzna-reflex-extra-10-l-franspol',
  // source: https://www.bricomarche.pl/panel-expedition-4v-patos-oak-ac5-8-mm
  'https://www.bricomarche.pl/panel-expedition-4v-patos-oak-ac5-8-mm',
]);

// Online order unavailable on 2027-01-02. Local stock is unknown.
// source: https://www.bricomarche.pl/gres-szkliwiony-blonze-grey-60-x-60-cm-egen
export const BRICO_CHECK_STOCK = 'gres-szkliwiony-blonze-grey-60-x-60-cm-egen';
