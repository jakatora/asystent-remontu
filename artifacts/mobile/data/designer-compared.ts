// Official cards matched on GTIN. Retailer observations in PLN, excluding transport.
type Card = {
  store: 'castorama';
  sku: string;
  sourceUrl: string;
  name: string;
  image: string;
  currency: 'PLN';
  unit: 'opak.' | 'szt.';
  fetchedAt: string;
  value: number;
};
export const MATCHED_CARDS: readonly Card[] = [
  // source: https://www.castorama.pl/rysik-traserski-drel-140-mm/5902143131434_CAPL.prd
  {"store":"castorama","sku":"5902143131434","sourceUrl":"https://www.castorama.pl/rysik-traserski-drel-140-mm/5902143131434_CAPL.prd","name":"Rysik traserski Drel 140 mm","image":"https://media2.castorama.pl/is/image/CastoramaPL/rysik-traserski-drel-140-mm~5902143131434_01c_PL_CP","currency":"PLN","unit":"szt.","value":8.98,"fetchedAt":"2027-01-01"},
  // source: https://www.castorama.pl/silikon-sanitarny-tytan-idealna-lazienka-bialy-280-ml/5902120186365_CAPL.prd
  {"store":"castorama","sku":"5902120186365","sourceUrl":"https://www.castorama.pl/silikon-sanitarny-tytan-idealna-lazienka-bialy-280-ml/5902120186365_CAPL.prd","name":"Silikon sanitarny Tytan Idealna Łazienka biały 280 ml","image":"https://media2.castorama.pl/is/image/CastoramaPL/silikon-sanitarny-tytan-idealna-lazienka-bialy-280-ml~5902120186365_02c_CP","currency":"PLN","unit":"szt.","value":41.98,"fetchedAt":"2027-01-01"},
  // source: https://www.castorama.pl/silikon-atlas-019-jasny-bez-280-ml/5905400277203_CAPL.prd
  {"store":"castorama","sku":"5905400277203","sourceUrl":"https://www.castorama.pl/silikon-atlas-019-jasny-bez-280-ml/5905400277203_CAPL.prd","name":"Silikon Atlas 019 jasny beż 280 ml","image":"https://media2.castorama.pl/is/image/CastoramaPL/silikon-atlas-019-jasny-bez-280-ml~5905400277203_01c_PL_CP","currency":"PLN","unit":"szt.","value":49.98,"fetchedAt":"2027-01-01"},
  // source: https://www.castorama.pl/folia-izolacyjna-w-plynie-ceresit-cl-51-2-kg/5900089142033_CAPL.prd
  {"store":"castorama","sku":"5900089142033","sourceUrl":"https://www.castorama.pl/folia-izolacyjna-w-plynie-ceresit-cl-51-2-kg/5900089142033_CAPL.prd","name":"Folia izolacyjna w płynie Ceresit CL 51 2 kg","image":"https://media2.castorama.pl/is/image/CastoramaPL/folia-izolacyjna-w-plynie-ceresit-cl-51-2-kg~5900089142033_02c_PL_CP","currency":"PLN","unit":"szt.","value":88.48,"fetchedAt":"2027-01-01"},
  // source: https://www.castorama.pl/folia-izolacyjna-w-plynie-ceresit-cl-51-5-kg/5900089151042_CAPL.prd
  {"store":"castorama","sku":"5900089151042","sourceUrl":"https://www.castorama.pl/folia-izolacyjna-w-plynie-ceresit-cl-51-5-kg/5900089151042_CAPL.prd","name":"Folia izolacyjna w płynie Ceresit CL 51 5 kg","image":"https://media2.castorama.pl/is/image/CastoramaPL/folia-izolacyjna-w-plynie-ceresit-cl-51-5-kg~5900089151042_02c_PL_CP","currency":"PLN","unit":"szt.","value":118,"fetchedAt":"2027-01-01"},
  // source: https://www.castorama.pl/folia-izolacyjna-w-plynie-ceresit-cl-51-15-kg/5900089151172_CAPL.prd
  {"store":"castorama","sku":"5900089151172","sourceUrl":"https://www.castorama.pl/folia-izolacyjna-w-plynie-ceresit-cl-51-15-kg/5900089151172_CAPL.prd","name":"Folia izolacyjna w płynie Ceresit CL 51 15 kg","image":"https://media2.castorama.pl/is/image/CastoramaPL/folia-izolacyjna-w-plynie-ceresit-cl-51-15-kg~5900089151172_02c_PL_CP","currency":"PLN","unit":"szt.","value":298,"fetchedAt":"2027-01-01"},
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-sigurd-29-5-x-119-5-cm-wood-honey-1-44-m2/5901503230862_CAPL.prd
  {"store":"castorama","sku":"5901503230862","sourceUrl":"https://www.castorama.pl/gres-mrozoodporny-szkliwiony-sigurd-29-5-x-119-5-cm-wood-honey-1-44-m2/5901503230862_CAPL.prd","name":"Gres mrozoodporny szkliwiony Sigurd 29,5 x 119,5 cm wood honey 1,44 m2","image":"https://media2.castorama.pl/is/image/CastoramaPL/gres-mrozoodporny-szkliwiony-sigurd-29-5-x-119-5-cm-wood-honey-1-44-m2~5901503230862_02c_CP","currency":"PLN","unit":"opak.","value":169.92,"fetchedAt":"2027-01-01"},
  // source: https://www.castorama.pl/farba-dulux-easycare-kuchnia-i-lazienka-bialy-mat-1-l/5904078199268_CAPL.prd
  {"store":"castorama","sku":"5904078199268","sourceUrl":"https://www.castorama.pl/farba-dulux-easycare-kuchnia-i-lazienka-bialy-mat-1-l/5904078199268_CAPL.prd","name":"Farba Dulux EasyCare Kuchnia i Łazienka biały mat 1 l","image":"https://media2.castorama.pl/is/image/CastoramaPL/farba-dulux-easycare-kuchnia-i-lazienka-bialy-mat-1-l~5904078199268_01c_PL_CP","currency":"PLN","unit":"szt.","value":51.98,"fetchedAt":"2027-01-01"},
  // source: https://www.castorama.pl/farba-dulux-easycare-kuchnia-i-lazienka-bialy-5-l/5904078199275_CAPL.prd
  {"store":"castorama","sku":"5904078199275","sourceUrl":"https://www.castorama.pl/farba-dulux-easycare-kuchnia-i-lazienka-bialy-5-l/5904078199275_CAPL.prd","name":"Farba Dulux EasyCare Kuchnia i Łazienka biały 5 l","image":"https://media2.castorama.pl/is/image/CastoramaPL/farba-dulux-easycare-kuchnia-i-lazienka-bialy-5-l~5904078199275_01c_PL_CP","currency":"PLN","unit":"szt.","value":208,"fetchedAt":"2027-01-01"},
  // source: https://www.castorama.pl/szafka-lustrzana-deftrans-uni-50-x-60-cm/5906365567873_CAPL.prd
  {"store":"castorama","sku":"5906365567873","sourceUrl":"https://www.castorama.pl/szafka-lustrzana-deftrans-uni-50-x-60-cm/5906365567873_CAPL.prd","name":"Szafka lustrzana Deftrans Uni 50 x 60 cm","image":"https://media2.castorama.pl/is/image/CastoramaPL/szafka-lustrzana-deftrans-uni-50-x-60-cm~5906365567873_01c_PL_CP","currency":"PLN","unit":"szt.","value":318,"fetchedAt":"2027-01-01"},
  // source: https://www.castorama.pl/szafka-lazienkowa-bisk-aida-150-x-465-x-370-mm/5901487940023_CAPL.prd
  {"store":"castorama","sku":"5901487940023","sourceUrl":"https://www.castorama.pl/szafka-lazienkowa-bisk-aida-150-x-465-x-370-mm/5901487940023_CAPL.prd","name":"Szafka łazienkowa Bisk Aida 150 x 465 x 370 mm","image":"https://media2.castorama.pl/is/image/CastoramaPL/szafka-lazienkowa-bisk-aida-150-x-465-x-370-mm~5901487940023_01c_CP","currency":"PLN","unit":"szt.","value":128,"fetchedAt":"2027-01-01"},
  // source: https://www.castorama.pl/szafka-lazienkowa-bisk-artemis-biala-150-x-380-x-590-mm/5901487905022_CAPL.prd
  {"store":"castorama","sku":"5901487905022","sourceUrl":"https://www.castorama.pl/szafka-lazienkowa-bisk-artemis-biala-150-x-380-x-590-mm/5901487905022_CAPL.prd","name":"Szafka łazienkowa Bisk Artemis biała 150 x 380 x 590 mm","image":"https://media2.castorama.pl/is/image/CastoramaPL/szafka-lazienkowa-bisk-artemis-biala-150-x-380-x-590-mm~5901487905022_01c_CP","currency":"PLN","unit":"szt.","value":178,"fetchedAt":"2027-01-01"},
  // source: https://www.castorama.pl/slupek-lazienkowy-wysoki-cersanit-claso-bialy/5902115748943_CAPL.prd
  {"store":"castorama","sku":"5902115748943","sourceUrl":"https://www.castorama.pl/slupek-lazienkowy-wysoki-cersanit-claso-bialy/5902115748943_CAPL.prd","name":"Słupek łazienkowy wysoki Cersanit Claso biały","image":"https://media2.castorama.pl/is/image/CastoramaPL/slupek-lazienkowy-wysoki-cersanit-claso-bialy~5902115748943_21c_CP","currency":"PLN","unit":"szt.","value":498,"fetchedAt":"2027-01-01"},
  // source: https://www.castorama.pl/spot-struhm-lipsk-1-x-520-lm-4000-k-czarny/5901477331343_CAPL.prd
  {"store":"castorama","sku":"5901477331343","sourceUrl":"https://www.castorama.pl/spot-struhm-lipsk-1-x-520-lm-4000-k-czarny/5901477331343_CAPL.prd","name":"Spot Struhm Lipsk 1 x 520 lm 4000 K czarny","image":"https://media2.castorama.pl/is/image/CastoramaPL/spot-struhm-lipsk-1-x-520-lm-4000-k-czarny~5901477331343_03c_PL_CP","currency":"PLN","unit":"szt.","value":89.98,"fetchedAt":"2027-01-01"},
  // source: https://www.castorama.pl/reflektor-szynowy-struhm-daria-wiszacy-gu10-bialy/5901477339509_CAPL.prd
  {"store":"castorama","sku":"5901477339509","sourceUrl":"https://www.castorama.pl/reflektor-szynowy-struhm-daria-wiszacy-gu10-bialy/5901477339509_CAPL.prd","name":"Reflektor szynowy Struhm Daria wiszący GU10 biały","image":"https://media2.castorama.pl/is/image/CastoramaPL/reflektor-szynowy-struhm-daria-wiszacy-gu10-bialy~5901477339509_02c_PL_CP","currency":"PLN","unit":"szt.","value":69.98,"fetchedAt":"2027-01-01"},
  // source: https://www.castorama.pl/reflektor-szynowy-struhm-zula-wiszacy-gu10-czarny/5901477339943_CAPL.prd
  {"store":"castorama","sku":"5901477339943","sourceUrl":"https://www.castorama.pl/reflektor-szynowy-struhm-zula-wiszacy-gu10-czarny/5901477339943_CAPL.prd","name":"Reflektor szynowy Struhm Zula wiszący GU10 czarny","image":"https://media2.castorama.pl/is/image/CastoramaPL/reflektor-szynowy-struhm-zula-wiszacy-gu10-czarny~5901477339943_02c_PL_CP","currency":"PLN","unit":"szt.","value":79.98,"fetchedAt":"2027-01-01"},
  // source: https://www.castorama.pl/kinkiet-struhm-daria-gu10-czarny/5901477340949_CAPL.prd
  {"store":"castorama","sku":"5901477340949","sourceUrl":"https://www.castorama.pl/kinkiet-struhm-daria-gu10-czarny/5901477340949_CAPL.prd","name":"Kinkiet Struhm Daria GU10 czarny","image":"https://media2.castorama.pl/is/image/CastoramaPL/kinkiet-struhm-daria-gu10-czarny~5901477340949_03c_PL_CP","currency":"PLN","unit":"szt.","value":64.98,"fetchedAt":"2027-01-01"},
  // source: https://www.castorama.pl/lampa-podlogowa-led-goldlux-magical-rgb-z-pilotem/5901508325211_CAPL.prd
  {"store":"castorama","sku":"5901508325211","sourceUrl":"https://www.castorama.pl/lampa-podlogowa-led-goldlux-magical-rgb-z-pilotem/5901508325211_CAPL.prd","name":"Lampa podłogowa LED Goldlux Magical RGB z pilotem","image":"https://media2.castorama.pl/is/image/CastoramaPL/lampa-podlogowa-led-goldlux-magical-rgb-z-pilotem~5901508325211_02c_PL_CP","currency":"PLN","unit":"szt.","value":77.48,"fetchedAt":"2027-01-01"},
];
// 2027-01-01. The old shelf price is still present on this withdrawn product page.
export const WITHDRAWN: readonly string[] = [
  // source: https://www.castorama.pl/glazura-borneo-32-8-x-89-8-cm-white-1-77-m2/5900199220317_CAPL.prd
  'https://www.castorama.pl/glazura-borneo-32-8-x-89-8-cm-white-1-77-m2/5900199220317_CAPL.prd',
  // source: https://www.castorama.pl/glazura-cegielka-paradyz-6-5-x-29-8-cm-silver/5059340757131_CAPL.prd
  'https://www.castorama.pl/glazura-cegielka-paradyz-6-5-x-29-8-cm-silver/5059340757131_CAPL.prd',
  // source: https://www.castorama.pl/glazura-clermont-ceramika-gres-30-x-90-cm-white-1-89-m2/5903943504534_CAPL.prd
  'https://www.castorama.pl/glazura-clermont-ceramika-gres-30-x-90-cm-white-1-89-m2/5903943504534_CAPL.prd',
  // source: https://www.castorama.pl/glazura-dorado-stone-arte-29-8-x-74-8-cm-struktura-1-12-m2/5903238064279_CAPL.prd
  'https://www.castorama.pl/glazura-dorado-stone-arte-29-8-x-74-8-cm-struktura-1-12-m2/5903238064279_CAPL.prd',
  // source: https://www.castorama.pl/glazura-finestra-arte-14-8-x-14-8-cm-biala-0-7-m2/5903238032605_CAPL.prd
  'https://www.castorama.pl/glazura-finestra-arte-14-8-x-14-8-cm-biala-0-7-m2/5903238032605_CAPL.prd',
  // source: https://www.castorama.pl/glazura-fiorino-arte-30-8-x-60-8-cm-bezowa-1-12-m2/5903238056441_CAPL.prd
  'https://www.castorama.pl/glazura-fiorino-arte-30-8-x-60-8-cm-bezowa-1-12-m2/5903238056441_CAPL.prd',
  // source: https://www.castorama.pl/glazura-veloso-goodhome-25-x-36-cm-grey-1-35-m2/5036581067540_CAPL.prd
  'https://www.castorama.pl/glazura-veloso-goodhome-25-x-36-cm-grey-1-35-m2/5036581067540_CAPL.prd',
  // source: https://www.castorama.pl/gres-amarena-arte-59-8-x-59-8-cm-grey-1-79-m2/5900199231115_CAPL.prd
  'https://www.castorama.pl/gres-amarena-arte-59-8-x-59-8-cm-grey-1-79-m2/5900199231115_CAPL.prd',
  // source: https://www.castorama.pl/gres-borneo-59-8-x-59-8-cm-white/5900199220386_CAPL.prd
  'https://www.castorama.pl/gres-borneo-59-8-x-59-8-cm-white/5900199220386_CAPL.prd',
  // source: https://www.castorama.pl/gres-dorado-arte-59-8-x-59-8-cm-stone-lappato/5900199211711_CAPL.prd
  'https://www.castorama.pl/gres-dorado-arte-59-8-x-59-8-cm-stone-lappato/5900199211711_CAPL.prd',
  // source: https://www.castorama.pl/gres-mrozoodporny-chromatic-paradyz-59-8-x-59-8-cm-grafit-1-07-m2/5904584137419_CAPL.prd
  'https://www.castorama.pl/gres-mrozoodporny-chromatic-paradyz-59-8-x-59-8-cm-grafit-1-07-m2/5904584137419_CAPL.prd',
  // source: https://www.castorama.pl/gres-mrozoodporny-polerowany-szkliwiony-katni-60-x-120-cm-brown-1-44-m2/5904151230789_CAPL.prd
  'https://www.castorama.pl/gres-mrozoodporny-polerowany-szkliwiony-katni-60-x-120-cm-brown-1-44-m2/5904151230789_CAPL.prd',
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-colorado-egen-60-x-120-cm-2-16-m2/5901750723360_CAPL.prd
  'https://www.castorama.pl/gres-mrozoodporny-szkliwiony-colorado-egen-60-x-120-cm-2-16-m2/5901750723360_CAPL.prd',
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-cordoba-egen-20-x-120-cm-beige-1-2-m2/5901750723377_CAPL.prd
  'https://www.castorama.pl/gres-mrozoodporny-szkliwiony-cordoba-egen-20-x-120-cm-beige-1-2-m2/5901750723377_CAPL.prd',
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-paradyz-drive-59-8-x-59-8-cm-1-43-m2/5904584157868_CAPL.prd
  'https://www.castorama.pl/gres-mrozoodporny-szkliwiony-paradyz-drive-59-8-x-59-8-cm-1-43-m2/5904584157868_CAPL.prd',
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-prince-60-x-60-cm-grey-lappato-1-44-m2/5059340818702_CAPL.prd
  'https://www.castorama.pl/gres-mrozoodporny-szkliwiony-prince-60-x-60-cm-grey-lappato-1-44-m2/5059340818702_CAPL.prd',
  // source: https://www.castorama.pl/gres-mrozoodporny-szkliwiony-toskana-59-3-x-119-3-x-2-cm-grey-0-71-m2/5901771098614_CAPL.prd
  'https://www.castorama.pl/gres-mrozoodporny-szkliwiony-toskana-59-3-x-119-3-x-2-cm-grey-0-71-m2/5901771098614_CAPL.prd',
  // source: https://www.castorama.pl/gres-mrozoodporny-vanilla-arte-119-8-x-119-8-cm-white-2-88-m2/5900199231320_CAPL.prd
  'https://www.castorama.pl/gres-mrozoodporny-vanilla-arte-119-8-x-119-8-cm-white-2-88-m2/5900199231320_CAPL.prd',
  // source: https://www.castorama.pl/gres-nakano-arte-59-8-x-59-8-cm-grey-lappato-1-79-m2/5900199230873_CAPL.prd
  'https://www.castorama.pl/gres-nakano-arte-59-8-x-59-8-cm-grey-lappato-1-79-m2/5900199230873_CAPL.prd',
  // source: https://www.castorama.pl/gres-nella-44-8-x-44-8-cm-white-1-80-m2/5900199218895_CAPL.prd
  'https://www.castorama.pl/gres-nella-44-8-x-44-8-cm-white-1-80-m2/5900199218895_CAPL.prd',
  // source: https://www.castorama.pl/gres-szkliwiony-dolore-60-x-60-cm-white-blue/5063022022547_CAPL.prd
  'https://www.castorama.pl/gres-szkliwiony-dolore-60-x-60-cm-white-blue/5063022022547_CAPL.prd',
  // source: https://www.castorama.pl/folia-w-plynie-primacol-15-kg/5906725205186_CAPL.prd
  'https://www.castorama.pl/folia-w-plynie-primacol-15-kg/5906725205186_CAPL.prd',
];
