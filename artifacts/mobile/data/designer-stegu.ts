import type { InstallationCard } from './designer-supplies';

// The offer belongs to Stegu on the marketplace. The freight on the card is
// a starting price for one listing, never a quote for a postcode or basket.
type Offer = {
  sourceUrl: string;
  store: 'leroymerlin';
  sku: string;
  seller: 'Stegu';
  fromPLN: number;
  image: string;
  value: number;
  currency: 'PLN';
  fetchedAt: string;
};
type GypsumTile = Offer & {
  series: string;
  tone: string;
  kind: 'brick' | 'joint' | 'stone';
  widthMm: number;
  heightMm: number;
  pieces: number;
  pack: number;
  priceM2: number;
  color: string;
  family: 'jasny' | 'kolor' | 'bez' | 'szary';
};
type Accessory = Offer &
  InstallationCard & {
    part: 'glue' | 'primer' | 'seal';
    terms: string;
  };

export function steguTerms(url?: string) {
  return STEGU_SUPPLIES.find((card) => card.sourceUrl === url)?.terms ?? '';
}

// Fixed formats only. Do not extrapolate sizes from a multipack of mixed lengths.
export const STEGU_WALLS: readonly GypsumTile[] = [
  // source: https://www.leroymerlin.pl/produkty/cegla-dekoracyjna-gipsowa-na-sciane-stegu-panama-1-plytki-z-fuga-opakowanie-0-42-m2-11-szt-bialy-z-biala-fuga-61348415.html
  {
    sku: '61348415',
    store: 'leroymerlin',
    sourceUrl:
      'https://www.leroymerlin.pl/produkty/cegla-dekoracyjna-gipsowa-na-sciane-stegu-panama-1-plytki-z-fuga-opakowanie-0-42-m2-11-szt-bialy-z-biala-fuga-61348415.html',
    image: 'https://media.adeo.com/mkp/fcf3ad4f8612f6aedd2fbe43851c1f76/media.jpg',
    currency: 'PLN',
    value: 43.04,
    seller: 'Stegu',
    fromPLN: 99.9,
    fetchedAt: '2027-01-02',
    series: 'Panama 1',
    tone: 'biała',
    widthMm: 263,
    heightMm: 147,
    pieces: 11,
    pack: 0.42,
    color: '#F1F0ED',
    family: 'jasny',
    kind: 'joint',
    priceM2: 102.48,
  },
  // source: https://www.leroymerlin.pl/produkty/cegla-dekoracyjna-gipsowa-na-sciane-stegu-villa-verde-1-plytki-z-fuga-opakowanie-0-4-m2-24-szt-ceglany-63903582.html
  {
    sku: '63903582',
    store: 'leroymerlin',
    sourceUrl:
      'https://www.leroymerlin.pl/produkty/cegla-dekoracyjna-gipsowa-na-sciane-stegu-villa-verde-1-plytki-z-fuga-opakowanie-0-4-m2-24-szt-ceglany-63903582.html',
    image: 'https://media.adeo.com/mkp/23caf86026ff9b23e2246be722427615/media.jpg',
    currency: 'PLN',
    value: 56.67,
    seller: 'Stegu',
    fromPLN: 99.9,
    fetchedAt: '2027-01-02',
    series: 'Villa Verde 1',
    tone: 'ceglasta',
    widthMm: 225,
    heightMm: 75,
    pieces: 24,
    pack: 0.4,
    color: '#AA6045',
    family: 'kolor',
    kind: 'joint',
    priceM2: 141.67,
  },
  // source: https://www.leroymerlin.pl/produkty/cegla-dekoracyjna-gipsowa-na-sciane-stegu-parma-1-plytki-z-fuga-opakowanie-0-5-m2-30-szt-bialy-z-biala-fuga-63167394.html
  {
    sku: '63167394',
    store: 'leroymerlin',
    sourceUrl:
      'https://www.leroymerlin.pl/produkty/cegla-dekoracyjna-gipsowa-na-sciane-stegu-parma-1-plytki-z-fuga-opakowanie-0-5-m2-30-szt-bialy-z-biala-fuga-63167394.html',
    image: 'https://media.adeo.com/mkp/41d43be866025d896529692112650a97/media.jpg',
    currency: 'PLN',
    value: 56.21,
    seller: 'Stegu',
    fromPLN: 99.9,
    fetchedAt: '2027-01-02',
    series: 'Parma 1',
    tone: 'biała',
    widthMm: 222,
    heightMm: 74,
    pieces: 30,
    pack: 0.5,
    color: '#ECEBE7',
    family: 'jasny',
    kind: 'joint',
    priceM2: 112.42,
  },
  // source: https://www.leroymerlin.pl/produkty/cegla-dekoracyjna-gipsowa-na-sciane-stegu-brickal-1-opakowanie-0-4-m2-9-szt-bialy-61323826.html
  {
    sku: '61323826',
    store: 'leroymerlin',
    sourceUrl:
      'https://www.leroymerlin.pl/produkty/cegla-dekoracyjna-gipsowa-na-sciane-stegu-brickal-1-opakowanie-0-4-m2-9-szt-bialy-61323826.html',
    image: 'https://media.adeo.com/mkp/b31bdf0ed8beebc7221f25813853e45d/media.jpg',
    currency: 'PLN',
    value: 33.41,
    seller: 'Stegu',
    fromPLN: 99.9,
    fetchedAt: '2027-01-02',
    series: 'Brickal 1',
    tone: 'biała',
    widthMm: 360,
    heightMm: 124,
    pieces: 9,
    pack: 0.4,
    color: '#EDE2D0',
    family: 'jasny',
    kind: 'brick',
    priceM2: 83.52,
  },
  // source: https://www.leroymerlin.pl/produkty/kamien-dekoracyjny-gipsowy-na-sciane-stegu-city-1-plytki-do-wnetrz-opakowanie-0-4-m2-8-szt-bialy-64809311.html
  {
    sku: '64809311',
    store: 'leroymerlin',
    sourceUrl:
      'https://www.leroymerlin.pl/produkty/kamien-dekoracyjny-gipsowy-na-sciane-stegu-city-1-plytki-do-wnetrz-opakowanie-0-4-m2-8-szt-bialy-64809311.html',
    image: 'https://media.adeo.com/mkp/afe7d8fe93f5aa56c873e0407911c21f/media.jpg',
    currency: 'PLN',
    value: 29.66,
    seller: 'Stegu',
    fromPLN: 99.9,
    fetchedAt: '2027-01-02',
    series: 'City 1',
    tone: 'biały',
    widthMm: 385,
    heightMm: 130,
    pieces: 8,
    pack: 0.4,
    color: '#E4E2DF',
    family: 'jasny',
    kind: 'stone',
    priceM2: 74.15,
  },
  // source: https://www.leroymerlin.pl/produkty/kamien-dekoracyjny-gipsowy-na-sciane-stegu-hampton-1-plytki-do-wnetrz-opakowanie-0-4-m2-8-szt-kremowy-95439844.html
  {
    sku: '95439844',
    store: 'leroymerlin',
    sourceUrl:
      'https://www.leroymerlin.pl/produkty/kamien-dekoracyjny-gipsowy-na-sciane-stegu-hampton-1-plytki-do-wnetrz-opakowanie-0-4-m2-8-szt-kremowy-95439844.html',
    image: 'https://media.adeo.com/mkp/da049c012da9918d6c7efdb19b217e47/media.jpg',
    currency: 'PLN',
    value: 30.3,
    seller: 'Stegu',
    fromPLN: 99.9,
    fetchedAt: '2027-01-02',
    series: 'Hampton 1',
    tone: 'kremowy',
    widthMm: 385,
    heightMm: 130,
    pieces: 8,
    pack: 0.4,
    color: '#D6C1AE',
    family: 'bez',
    kind: 'stone',
    priceM2: 75.75,
  },
  // source: https://www.leroymerlin.pl/produkty/kamien-dekoracyjny-gipsowy-na-sciane-stegu-savona-1-plytki-do-wnetrz-opakowanie-0-44-m2-15-szt-bialo-szary-64807147.html
  {
    sku: '64807147',
    store: 'leroymerlin',
    sourceUrl:
      'https://www.leroymerlin.pl/produkty/kamien-dekoracyjny-gipsowy-na-sciane-stegu-savona-1-plytki-do-wnetrz-opakowanie-0-44-m2-15-szt-bialo-szary-64807147.html',
    image: 'https://media.adeo.com/mkp/399cd5c3471da628e00351956bfdb6f6/media.jpg',
    currency: 'PLN',
    value: 38.58,
    seller: 'Stegu',
    fromPLN: 99.9,
    fetchedAt: '2027-01-02',
    series: 'Savona 1',
    tone: 'biało-szary',
    widthMm: 300,
    heightMm: 98,
    pieces: 15,
    pack: 0.44,
    color: '#DBD6CC',
    family: 'szary',
    kind: 'stone',
    priceM2: 87.68,
  },
];

export const STEGU_SUPPLIES: readonly Accessory[] = [
  // source: https://www.leroymerlin.pl/produkty/klej-do-plytek-i-kamienia-dekoracyjnego-stegu-powerelastik-gotowy-do-uzycia-wewnatrz-i-na-zewnatrz-5-kg-63438208.html
  {
    sku: '63438208',
    store: 'leroymerlin',
    sourceUrl:
      'https://www.leroymerlin.pl/produkty/klej-do-plytek-i-kamienia-dekoracyjnego-stegu-powerelastik-gotowy-do-uzycia-wewnatrz-i-na-zewnatrz-5-kg-63438208.html',
    image: 'https://media.adeo.com/mkp/b9faf302b5068cfd1a1fabb7876c05e0/media.jpg',
    currency: 'PLN',
    value: 60.98,
    seller: 'Stegu',
    fromPLN: 99.9,
    fetchedAt: '2027-01-02',
    group: 'supplies',
    unit: 'szt.',
    part: 'glue',
    name: 'Klej Stegu Powerelastik 5 kg',
    section: 'Kleje, fugi i kliny',
    terms: 'klej do płytek gipsowych cegiełek kamienia dekoracyjnego',
  },
  // source: https://www.leroymerlin.pl/produkty/grunt-uniwersalny-stegu-pod-plytki-kamien-dekoracyjny-tapety-i-farby-wewnatrz-i-na-zewnatrz-5-l-63073879.html
  {
    sku: '63073879',
    store: 'leroymerlin',
    sourceUrl:
      'https://www.leroymerlin.pl/produkty/grunt-uniwersalny-stegu-pod-plytki-kamien-dekoracyjny-tapety-i-farby-wewnatrz-i-na-zewnatrz-5-l-63073879.html',
    image: 'https://media.adeo.com/mkp/f2d5116911d942f0835f0702e203fd88/media.jpg',
    currency: 'PLN',
    value: 30.48,
    seller: 'Stegu',
    fromPLN: 99.9,
    fetchedAt: '2027-01-02',
    group: 'supplies',
    unit: 'szt.',
    part: 'primer',
    name: 'Grunt Stegu 5 l',
    section: 'Grunty i zaprawy',
    terms: 'grunt pod płytki gipsowe do cegiełek kamienia dekoracyjnego',
  },
  // source: https://www.leroymerlin.pl/produkty/impregnat-do-kamienia-i-cegly-stegu-zywy-kolor-uniwersalny-plytki-betonowe-klinkier-dachowki-2-l-63431857.html
  {
    sku: '63431857',
    store: 'leroymerlin',
    sourceUrl:
      'https://www.leroymerlin.pl/produkty/impregnat-do-kamienia-i-cegly-stegu-zywy-kolor-uniwersalny-plytki-betonowe-klinkier-dachowki-2-l-63431857.html',
    image: 'https://media.adeo.com/mkp/f6167050f5fdd3f7da1a67b500f69f3f/media.jpg',
    currency: 'PLN',
    value: 44.09,
    seller: 'Stegu',
    fromPLN: 99.9,
    fetchedAt: '2027-01-02',
    group: 'supplies',
    unit: 'szt.',
    part: 'seal',
    name: 'Impregnat Stegu Żywy Kolor 2 l',
    section: 'Impregnaty',
    terms: 'impregnat do płytek gipsowych cegiełek kamienia dekoracyjnego',
  },
];

// source: https://stegu.pl/porady/instrukcje-montazu/instrukcja-montazu-plytek-gipsowych-bez-fugowania/
export const GYPSUM_SAWS: readonly (InstallationCard & { ean: string })[] = [
  // source: https://www.castorama.pl/pila-platnica-16-400-mm/3663602820000_CAPL.prd
  {
    sourceUrl: 'https://www.castorama.pl/pila-platnica-16-400-mm/3663602820000_CAPL.prd',
    store: 'castorama',
    sku: '3663602820000',
    ean: '3663602820000',
    unit: 'szt.',
    name: 'Piła płatnica do drewna 400 mm',
    image:
      'https://media2.castorama.pl/is/image/CastoramaPL/pila-platnica-16-400-mm~3663602820000_01c?$MOB_PREV$&$width=1200&$height=1200',
    value: 14.98,
    currency: 'PLN',
    fetchedAt: '2027-01-02',
    group: 'tools',
    section: 'Piły ręczne',
  },
  // source: https://www.castorama.pl/pila-platnica-magnusson-11tpi-18-450-mm/3663602494331_CAPL.prd
  {
    sourceUrl: 'https://www.castorama.pl/pila-platnica-magnusson-11tpi-18-450-mm/3663602494331_CAPL.prd',
    store: 'castorama',
    sku: '3663602494331',
    ean: '3663602494331',
    unit: 'szt.',
    name: 'Piła płatnica do drewna Magnusson 11 TPI 450 mm',
    image:
      'https://media2.castorama.pl/is/image/CastoramaPL/pila-platnica-magnusson-11tpi-18-450-mm~3663602494331_02c?$MOB_PREV$&$width=1200&$height=1200',
    value: 39.98,
    currency: 'PLN',
    fetchedAt: '2027-01-02',
    group: 'tools',
    section: 'Piły ręczne',
  },
];
