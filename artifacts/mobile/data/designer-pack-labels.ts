import type { SurfaceFact } from '@/features/room-designer/retail-surfaces';

// Each row is a product specification, independent of the date of the price.
// Only explicitly checked counterparts are allowed to share a package reference.
export type PackLabel = {
  sourceUrl: string;
  store: 'bricomarche';
  fetchedAt: string;
  ean: string;
  other?: string;
  castUrl?: string;
} & ({ liters: number; ceiling: boolean } | { pack: number; count: number });

export const PACK_LABELS: readonly PackLabel[] = [
  // source: https://www.bricomarche.pl/gres-szkliwiony-silver-peak-grey-matt-59-8-x-59-8-cm-gat-i
  {"sourceUrl":"https://www.bricomarche.pl/gres-szkliwiony-silver-peak-grey-matt-59-8-x-59-8-cm-gat-i","store":"bricomarche","fetchedAt":"2027-01-02","ean":"2050003104272","other":"5901771051565","pack":1.07,"count":3},
  // source: https://www.bricomarche.pl/gres-szkliwiony-uranos-sgr89-1-60-x-60-cm-gat-i-antracytowy-stargres
  {"sourceUrl":"https://www.bricomarche.pl/gres-szkliwiony-uranos-sgr89-1-60-x-60-cm-gat-i-antracytowy-stargres","store":"bricomarche","fetchedAt":"2027-01-02","ean":"5901503230442","other":"5905427710493","pack":1.8,"count":5},
  // source: https://www.bricomarche.pl/gres-szkliwiony-rektyfikowany-sigurd-wood-brown-30-x-120-cm
  {"sourceUrl":"https://www.bricomarche.pl/gres-szkliwiony-rektyfikowany-sigurd-wood-brown-30-x-120-cm","store":"bricomarche","fetchedAt":"2027-01-02","ean":"5901503218693","other":"5901503230848","pack":1.44,"count":4},
  // source: https://www.bricomarche.pl/farba-lateksowa-barwy-natury-truflowy-braz-190-2-5-l-sniezka
  {"sourceUrl":"https://www.bricomarche.pl/farba-lateksowa-barwy-natury-truflowy-braz-190-2-5-l-sniezka","store":"bricomarche","fetchedAt":"2027-01-02","ean":"5903973138525","liters":2.5,"ceiling":true},
  // source: https://www.bricomarche.pl/farba-lateksowa-beckers-designer-colour-light-grey-2-5-l
  // source: https://www.castorama.pl/farba-kolorowa-beckers-designer-light-grey-2-5-l/5902829026870_CAPL.prd
  {"sourceUrl":"https://www.bricomarche.pl/farba-lateksowa-beckers-designer-colour-light-grey-2-5-l","store":"bricomarche","fetchedAt":"2027-01-02","ean":"5902829026870","liters":2.5,"castUrl":"https://www.castorama.pl/farba-kolorowa-beckers-designer-light-grey-2-5-l/5902829026870_CAPL.prd","ceiling":true},
  // source: https://www.bricomarche.pl/farba-lateksowa-beckers-designer-kitchen-bathroom-porcelain-grey-2-5-l
  // source: https://www.castorama.pl/farba-kolorowa-beckers-designer-kitchen-bathroom-porcelain-grey-2-5-l/5902829027709_CAPL.prd
  {"sourceUrl":"https://www.bricomarche.pl/farba-lateksowa-beckers-designer-kitchen-bathroom-porcelain-grey-2-5-l","store":"bricomarche","fetchedAt":"2027-01-02","ean":"5902829027709","liters":2.5,"castUrl":"https://www.castorama.pl/farba-kolorowa-beckers-designer-kitchen-bathroom-porcelain-grey-2-5-l/5902829027709_CAPL.prd","ceiling":true},
  // source: https://www.bricomarche.pl/farba-lateksowa-beckers-designer-white-10-l
  // source: https://www.castorama.pl/farba-beckers-designer-white-10-l/5902829029208_CAPL.prd
  {"sourceUrl":"https://www.bricomarche.pl/farba-lateksowa-beckers-designer-white-10-l","store":"bricomarche","fetchedAt":"2027-01-02","ean":"5902829029208","liters":10,"castUrl":"https://www.castorama.pl/farba-beckers-designer-white-10-l/5902829029208_CAPL.prd","ceiling":true},
  // source: https://www.bricomarche.pl/farba-lateksowa-do-wnetrz-akrylit-w-snieznobiala-10-l-dekoral
  // source: https://www.castorama.pl/farba-lateksowa-plamoodporna-do-wnetrz-dekoral-akrylit-w-snieznobiala-mat-10-l/5904000810698_CAPL.prd
  {"sourceUrl":"https://www.bricomarche.pl/farba-lateksowa-do-wnetrz-akrylit-w-snieznobiala-10-l-dekoral","store":"bricomarche","fetchedAt":"2027-01-02","ean":"5904000810698","liters":10,"castUrl":"https://www.castorama.pl/farba-lateksowa-plamoodporna-do-wnetrz-dekoral-akrylit-w-snieznobiala-mat-10-l/5904000810698_CAPL.prd","ceiling":true},
  // source: https://www.bricomarche.pl/farba-lateksowa-eko-plus-10-l-sniezka
  {"sourceUrl":"https://www.bricomarche.pl/farba-lateksowa-eko-plus-10-l-sniezka","store":"bricomarche","fetchedAt":"2027-01-02","ean":"5903973205982","liters":10,"ceiling":true},
  // source: https://www.bricomarche.pl/farba-lateksowa-magnat-creative-white-2-5-l-magnat
  {"sourceUrl":"https://www.bricomarche.pl/farba-lateksowa-magnat-creative-white-2-5-l-magnat","store":"bricomarche","fetchedAt":"2027-01-02","ean":"5903973204183","liters":2.5,"ceiling":true},
  // source: https://www.bricomarche.pl/farba-lateksowa-perfekcyjna-plus-10-l-jedynka
  // source: https://www.castorama.pl/farba-jedynka-lateksowa-antyrefleksyjna-perfekcyjna-plus-10-l/5902829037890_CAPL.prd
  {"sourceUrl":"https://www.bricomarche.pl/farba-lateksowa-perfekcyjna-plus-10-l-jedynka","store":"bricomarche","fetchedAt":"2027-01-02","ean":"5902829037890","liters":10,"castUrl":"https://www.castorama.pl/farba-jedynka-lateksowa-antyrefleksyjna-perfekcyjna-plus-10-l/5902829037890_CAPL.prd","ceiling":true},
  // source: https://www.bricomarche.pl/farba-lateksowa-premium-white-10-l
  {"sourceUrl":"https://www.bricomarche.pl/farba-lateksowa-premium-white-10-l","store":"bricomarche","fetchedAt":"2027-01-02","ean":"5904078218990","liters":10,"ceiling":true},
  // source: https://www.bricomarche.pl/farba-lateksowa-wewnetrzna-reflex-extra-10-l-franspol
  {"sourceUrl":"https://www.bricomarche.pl/farba-lateksowa-wewnetrzna-reflex-extra-10-l-franspol","store":"bricomarche","fetchedAt":"2027-01-02","ean":"5903116582109","liters":10,"ceiling":true},
  // source: https://www.bricomarche.pl/panel-expedition-4v-patos-oak-ac5-8-mm
  {"sourceUrl":"https://www.bricomarche.pl/panel-expedition-4v-patos-oak-ac5-8-mm","store":"bricomarche","fetchedAt":"2027-01-02","ean":"4003992570809","pack":1.973,"count":8},
  // source: https://www.bricomarche.pl/panel-podlogowy-ac4-7mm-dab-staropolski
  {"sourceUrl":"https://www.bricomarche.pl/panel-podlogowy-ac4-7mm-dab-staropolski","store":"bricomarche","fetchedAt":"2027-01-02","ean":"5907555417725","pack":2.47,"count":10},
  // source: https://www.bricomarche.pl/panel-podlogowy-ac4-8-mm-dab-porter
  {"sourceUrl":"https://www.bricomarche.pl/panel-podlogowy-ac4-8-mm-dab-porter","store":"bricomarche","fetchedAt":"2027-01-02","ean":"5902537599734","pack":2.153,"count":8},
  // source: https://www.bricomarche.pl/panel-podlogowy-ac4-8-mm-v4-dab-valera
  {"sourceUrl":"https://www.bricomarche.pl/panel-podlogowy-ac4-8-mm-v4-dab-valera","store":"bricomarche","fetchedAt":"2027-01-02","ean":"5907555421920","pack":2.22,"count":9},
  // source: https://www.bricomarche.pl/panel-podlogowy-casa-prima-dab-richmond-ac5-7-mm
  {"sourceUrl":"https://www.bricomarche.pl/panel-podlogowy-casa-prima-dab-richmond-ac5-7-mm","store":"bricomarche","fetchedAt":"2027-01-02","ean":"4003992606256","pack":2.467,"count":10},
  // source: https://www.bricomarche.pl/panel-podlogowy-dab-alpejski-ac4-10-mm
  {"sourceUrl":"https://www.bricomarche.pl/panel-podlogowy-dab-alpejski-ac4-10-mm","store":"bricomarche","fetchedAt":"2027-01-02","ean":"5907555425942","pack":1.76,"count":7},
  // source: https://www.bricomarche.pl/panel-podlogowy-dab-calverton-8-mm-brazowy
  {"sourceUrl":"https://www.bricomarche.pl/panel-podlogowy-dab-calverton-8-mm-brazowy","store":"bricomarche","fetchedAt":"2027-01-02","ean":"5907555425164","pack":2.49,"count":8},
  // source: https://www.bricomarche.pl/panel-podlogowy-dab-ernesto-ac4-7-mm
  {"sourceUrl":"https://www.bricomarche.pl/panel-podlogowy-dab-ernesto-ac4-7-mm","store":"bricomarche","fetchedAt":"2027-01-02","ean":"5907555423856","pack":2.47,"count":10},
  // source: https://www.bricomarche.pl/panel-podlogowy-dab-kariba-8-mm
  {"sourceUrl":"https://www.bricomarche.pl/panel-podlogowy-dab-kariba-8-mm","store":"bricomarche","fetchedAt":"2027-01-02","ean":"5907555426086","pack":2.52,"count":8},
  // source: https://www.bricomarche.pl/panel-podlogowy-dab-lugano-ac5-8mm
  // source: https://www.bricomarche.pl/panel-podlogowy-dab-lugano-ac5-8mm
  // source: https://www.castorama.pl/panele-podlogowe-laminowane-wodoodporne-classen-dab-lugano-ac5-1-973-m2/4003992570830_CAPL.prd
  {"sourceUrl":"https://www.bricomarche.pl/panel-podlogowy-dab-lugano-ac5-8mm","store":"bricomarche","fetchedAt":"2027-01-02","ean":"4003992570830","pack":1.973,"count":8,"castUrl":"https://www.castorama.pl/panele-podlogowe-laminowane-wodoodporne-classen-dab-lugano-ac5-1-973-m2/4003992570830_CAPL.prd"},
  // source: https://www.bricomarche.pl/panel-podlogowy-dab-straw-savory-ac4-7-mm
  {"sourceUrl":"https://www.bricomarche.pl/panel-podlogowy-dab-straw-savory-ac4-7-mm","store":"bricomarche","fetchedAt":"2027-01-02","ean":"5907555429483","pack":2.47,"count":10},
  // source: https://www.bricomarche.pl/panel-podlogowy-dab-tanganika-ac5-8-mm
  {"sourceUrl":"https://www.bricomarche.pl/panel-podlogowy-dab-tanganika-ac5-8-mm","store":"bricomarche","fetchedAt":"2027-01-02","ean":"4003992555257","pack":1.973,"count":8},
  // source: https://www.bricomarche.pl/panel-podlogowy-dab-wonderland-ac5-8-mm
  {"sourceUrl":"https://www.bricomarche.pl/panel-podlogowy-dab-wonderland-ac5-8-mm","store":"bricomarche","fetchedAt":"2027-01-02","ean":"5907555426055","pack":2.52,"count":8},
  // source: https://www.bricomarche.pl/panel-podlogowy-expedition-4v-wr-dab-onega
  {"sourceUrl":"https://www.bricomarche.pl/panel-podlogowy-expedition-4v-wr-dab-onega","store":"bricomarche","fetchedAt":"2027-01-02","ean":"4003992570847","pack":1.973,"count":8},
  // source: https://www.bricomarche.pl/panel-podlogowy-wild-sargus-oak-8-mm
  {"sourceUrl":"https://www.bricomarche.pl/panel-podlogowy-wild-sargus-oak-8-mm","store":"bricomarche","fetchedAt":"2027-01-02","ean":"5907555429469","pack":2.52,"count":8},
  // source: https://www.bricomarche.pl/panele-podlogowe-dab-marcelo-ac4-8-mm
  {"sourceUrl":"https://www.bricomarche.pl/panele-podlogowe-dab-marcelo-ac4-8-mm","store":"bricomarche","fetchedAt":"2027-01-02","ean":"5902537592971","pack":2.153,"count":8},
  // source: https://www.bricomarche.pl/farba-dulux-idealny-sufit-9-l
  // source: https://www.castorama.pl/farba-dulux-idealny-sufit-white-9-l/5904078206898_CAPL.prd
  {"sourceUrl":"https://www.bricomarche.pl/farba-dulux-idealny-sufit-9-l","store":"bricomarche","fetchedAt":"2027-01-02","ean":"5904078206898","liters":9,"castUrl":"https://www.castorama.pl/farba-dulux-idealny-sufit-white-9-l/5904078206898_CAPL.prd","ceiling":true},
];

export const MATCHED_SURFACES: readonly SurfaceFact[] = [
  // source: https://www.castorama.pl/farba-kolorowa-beckers-designer-light-grey-2-5-l/5902829026870_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/farba-kolorowa-beckers-designer-light-grey-2-5-l/5902829026870_CAPL.prd","store":"castorama","sku":"5902829026870","fetchedAt":"2027-01-02","currency":"PLN","value":124,"name":"Farba kolorowa Beckers Designer light grey 2,5 l","image":"https://media2.castorama.pl/is/image/CastoramaPL/farba-kolorowa-beckers-designer-light-grey-2-5-l~5902829026870_01c_PL_CP?$MOB_PREV$&$width=284&$height=284","colour":"Light Grey","detail":"Beckers","finish":"Matowe","kind":"paint","liters":2.5,"coats":2,"coverage":16,"ceiling":true},
  // source: https://www.castorama.pl/farba-kolorowa-beckers-designer-kitchen-bathroom-porcelain-grey-2-5-l/5902829027709_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/farba-kolorowa-beckers-designer-kitchen-bathroom-porcelain-grey-2-5-l/5902829027709_CAPL.prd","store":"castorama","sku":"5902829027709","fetchedAt":"2027-01-02","currency":"PLN","value":138,"name":"Farba kolorowa Beckers Designer Kitchen&Bathroom Porcelain Grey 2,5 l","image":"https://media2.castorama.pl/is/image/CastoramaPL/farba-kolorowa-beckers-designer-kitchen-bathroom-porcelain-grey-2-5-l~5902829027709_02c_PL_CP?$MOB_PREV$&$width=284&$height=284","colour":"Porcelain Grey","detail":"Beckers","finish":"Matowe","kind":"paint","liters":2.5,"coats":2,"coverage":14,"bath":true},
  // source: https://www.castorama.pl/farba-beckers-designer-white-10-l/5902829029208_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/farba-beckers-designer-white-10-l/5902829029208_CAPL.prd","store":"castorama","sku":"5902829029208","fetchedAt":"2027-01-02","currency":"PLN","value":218,"name":"Farba Beckers Designer white 10 l","image":"https://media2.castorama.pl/is/image/CastoramaPL/farba-beckers-designer-white-10-l~5902829029208_02c_PL_CP?$MOB_PREV$&$width=284&$height=284","colour":"White","detail":"Beckers","finish":"Matowe","kind":"paint","liters":10,"coats":2,"coverage":14,"ceiling":true},
  // source: https://www.castorama.pl/farba-jedynka-lateksowa-antyrefleksyjna-perfekcyjna-plus-10-l/5902829037890_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/farba-jedynka-lateksowa-antyrefleksyjna-perfekcyjna-plus-10-l/5902829037890_CAPL.prd","store":"castorama","sku":"5902829037890","fetchedAt":"2027-01-02","currency":"PLN","value":108,"name":"Farba Jedynka lateksowa antyrefleksyjna Perfekcyjna Plus 10 l","image":"https://media2.castorama.pl/is/image/CastoramaPL/farba-jedynka-lateksowa-antyrefleksyjna-perfekcyjna-plus-10-l~5902829037890_02c_PL_CP?$MOB_PREV$&$width=284&$height=284","colour":"Biały","detail":"Jedynka","finish":"Matowe","kind":"paint","liters":10,"coats":2,"coverage":14},
  // source: https://www.bricomarche.pl/panel-podlogowy-dab-lugano-ac5-8mm
  // source: https://www.castorama.pl/panele-podlogowe-laminowane-wodoodporne-classen-dab-lugano-ac5-1-973-m2/4003992570830_CAPL.prd
  {"sourceUrl":"https://www.castorama.pl/panele-podlogowe-laminowane-wodoodporne-classen-dab-lugano-ac5-1-973-m2/4003992570830_CAPL.prd","store":"castorama","sku":"4003992570830","fetchedAt":"2027-01-02","currency":"PLN","value":98.61,"name":"Panele podłogowe laminowane wodoodporne Classen Dąb Lugano AC5 1,973 m2","image":"https://media2.castorama.pl/is/image/CastoramaPL/panele-podlogowe-laminowane-wodoodporne-classen-dab-lugano-ac5-1-973-m2~4003992570830_02c_CP?$MOB_PREV$&$width=284&$height=284","colour":"Dąb brązowy","detail":"Classen","finish":"Półmat","kind":"floor-panel","widthMm":192,"lengthMm":1285,"pack":1.973,"count":8,"priceM2":49.98},
];
