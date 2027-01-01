// Retailer observations, including units. No inference from product URLs or bundle names.
export interface ShopPrice {
  store: 'bricomarche';
  sku: string;
  sourceUrl: string;
  currency: 'PLN';
  unit: 'opak.' | 'szt.';
  fetchedAt: string;
  value: number;
}
export const SHOP_PRICES: readonly ShopPrice[] = [
  // source: https://www.bricomarche.pl/akumulatorowa-szlifierka-katowa-kaltmann-titanium
  {"store":"bricomarche","sku":"akumulatorowa-szlifierka-katowa-kaltmann-titanium","sourceUrl":"https://www.bricomarche.pl/akumulatorowa-szlifierka-katowa-kaltmann-titanium","currency":"PLN","unit":"szt.","value":249,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-boro-chromowana-umywalkowa-stojaca
  {"store":"bricomarche","sku":"bateria-boro-chromowana-umywalkowa-stojaca","sourceUrl":"https://www.bricomarche.pl/bateria-boro-chromowana-umywalkowa-stojaca","currency":"PLN","unit":"szt.","value":139,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-jednouchwytowa-prysznicowa-swift-35-mm-srebrny-grohe
  {"store":"bricomarche","sku":"bateria-jednouchwytowa-prysznicowa-swift-35-mm-srebrny-grohe","sourceUrl":"https://www.bricomarche.pl/bateria-jednouchwytowa-prysznicowa-swift-35-mm-srebrny-grohe","currency":"PLN","unit":"szt.","value":257,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-jednouchwytowa-wannowa-swift-35-mm-srebrny-grohe
  {"store":"bricomarche","sku":"bateria-jednouchwytowa-wannowa-swift-35-mm-srebrny-grohe","sourceUrl":"https://www.bricomarche.pl/bateria-jednouchwytowa-wannowa-swift-35-mm-srebrny-grohe","currency":"PLN","unit":"szt.","value":327,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-natryskowa-classica-chrom-ferro
  {"store":"bricomarche","sku":"bateria-natryskowa-classica-chrom-ferro","sourceUrl":"https://www.bricomarche.pl/bateria-natryskowa-classica-chrom-ferro","currency":"PLN","unit":"szt.","value":119,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-natryskowa-scienna-brasco-chrom
  {"store":"bricomarche","sku":"bateria-natryskowa-scienna-brasco-chrom","sourceUrl":"https://www.bricomarche.pl/bateria-natryskowa-scienna-brasco-chrom","currency":"PLN","unit":"szt.","value":214.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-natryskowa-scienna-cersania-chrom
  {"store":"bricomarche","sku":"bateria-natryskowa-scienna-cersania-chrom","sourceUrl":"https://www.bricomarche.pl/bateria-natryskowa-scienna-cersania-chrom","currency":"PLN","unit":"szt.","value":239,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-natryskowa-scienna-suaro-chrom
  {"store":"bricomarche","sku":"bateria-natryskowa-scienna-suaro-chrom","sourceUrl":"https://www.bricomarche.pl/bateria-natryskowa-scienna-suaro-chrom","currency":"PLN","unit":"szt.","value":267,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-prysznicowa-scienna-czarna-noia-z-zestawem-natryskowym-kuchinox
  {"store":"bricomarche","sku":"bateria-prysznicowa-scienna-czarna-noia-z-zestawem-natryskowym-kuchinox","sourceUrl":"https://www.bricomarche.pl/bateria-prysznicowa-scienna-czarna-noia-z-zestawem-natryskowym-kuchinox","currency":"PLN","unit":"szt.","value":129,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-umywalkowa-dokos-biala-chrom-invena
  {"store":"bricomarche","sku":"bateria-umywalkowa-dokos-biala-chrom-invena","sourceUrl":"https://www.bricomarche.pl/bateria-umywalkowa-dokos-biala-chrom-invena","currency":"PLN","unit":"szt.","value":199,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-umywalkowa-stojaca-classica-chrom-ferro
  {"store":"bricomarche","sku":"bateria-umywalkowa-stojaca-classica-chrom-ferro","sourceUrl":"https://www.bricomarche.pl/bateria-umywalkowa-stojaca-classica-chrom-ferro","currency":"PLN","unit":"szt.","value":69.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-umywalkowa-stojaca-czarna-noia-bez-korka-chrom-kuchinox
  {"store":"bricomarche","sku":"bateria-umywalkowa-stojaca-czarna-noia-bez-korka-chrom-kuchinox","sourceUrl":"https://www.bricomarche.pl/bateria-umywalkowa-stojaca-czarna-noia-bez-korka-chrom-kuchinox","currency":"PLN","unit":"szt.","value":79.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-umywalkowa-sztorcowa-omikron-srebrna
  {"store":"bricomarche","sku":"bateria-umywalkowa-sztorcowa-omikron-srebrna","sourceUrl":"https://www.bricomarche.pl/bateria-umywalkowa-sztorcowa-omikron-srebrna","currency":"PLN","unit":"szt.","value":74.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-wannowa-classica-chrom-ferro
  {"store":"bricomarche","sku":"bateria-wannowa-classica-chrom-ferro","sourceUrl":"https://www.bricomarche.pl/bateria-wannowa-classica-chrom-ferro","currency":"PLN","unit":"szt.","value":149,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-wannowa-dokos-biala-chrom-invena
  {"store":"bricomarche","sku":"bateria-wannowa-dokos-biala-chrom-invena","sourceUrl":"https://www.bricomarche.pl/bateria-wannowa-dokos-biala-chrom-invena","currency":"PLN","unit":"szt.","value":219,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-wannowa-scienna-lapis
  {"store":"bricomarche","sku":"bateria-wannowa-scienna-lapis","sourceUrl":"https://www.bricomarche.pl/bateria-wannowa-scienna-lapis","currency":"PLN","unit":"szt.","value":67.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/blat-lazienkowy-moduo-120-dab
  {"store":"bricomarche","sku":"blat-lazienkowy-moduo-120-dab","sourceUrl":"https://www.bricomarche.pl/blat-lazienkowy-moduo-120-dab","currency":"PLN","unit":"szt.","value":227,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/blat-lazienkowy-moduo-140-dab
  {"store":"bricomarche","sku":"blat-lazienkowy-moduo-140-dab","sourceUrl":"https://www.bricomarche.pl/blat-lazienkowy-moduo-140-dab","currency":"PLN","unit":"szt.","value":227,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/blat-lazienkowy-moduo-60-dab
  {"store":"bricomarche","sku":"blat-lazienkowy-moduo-60-dab","sourceUrl":"https://www.bricomarche.pl/blat-lazienkowy-moduo-60-dab","currency":"PLN","unit":"szt.","value":127,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/blat-lazienkowy-moduo-80-dab-cersanit
  {"store":"bricomarche","sku":"blat-lazienkowy-moduo-80-dab-cersanit","sourceUrl":"https://www.bricomarche.pl/blat-lazienkowy-moduo-80-dab-cersanit","currency":"PLN","unit":"szt.","value":167,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bloker-wilgoci-2-5-kg-ultrament
  {"store":"bricomarche","sku":"bloker-wilgoci-2-5-kg-ultrament","sourceUrl":"https://www.bricomarche.pl/bloker-wilgoci-2-5-kg-ultrament","currency":"PLN","unit":"szt.","value":197,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/deszczownia-z-bateria-mieszaczowa-neo-joko-round
  {"store":"bricomarche","sku":"deszczownia-z-bateria-mieszaczowa-neo-joko-round","sourceUrl":"https://www.bricomarche.pl/deszczownia-z-bateria-mieszaczowa-neo-joko-round","currency":"PLN","unit":"szt.","value":279,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/deszczownia-z-bateria-mieszaczowa-neo-joko-square
  {"store":"bricomarche","sku":"deszczownia-z-bateria-mieszaczowa-neo-joko-square","sourceUrl":"https://www.bricomarche.pl/deszczownia-z-bateria-mieszaczowa-neo-joko-square","currency":"PLN","unit":"szt.","value":249,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/elastyczna-zaprawa-klejaca-cm16-flexible-22-5-kg-ceresit
  {"store":"bricomarche","sku":"elastyczna-zaprawa-klejaca-cm16-flexible-22-5-kg-ceresit","sourceUrl":"https://www.bricomarche.pl/elastyczna-zaprawa-klejaca-cm16-flexible-22-5-kg-ceresit","currency":"PLN","unit":"szt.","value":53.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/elastyczna-zaprawa-klejaca-cm17-super-flexible-5-kg-ceresit
  {"store":"bricomarche","sku":"elastyczna-zaprawa-klejaca-cm17-super-flexible-5-kg-ceresit","sourceUrl":"https://www.bricomarche.pl/elastyczna-zaprawa-klejaca-cm17-super-flexible-5-kg-ceresit","currency":"PLN","unit":"szt.","value":36.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-akrylowa-absolute-white-3-l-dulux
  {"store":"bricomarche","sku":"farba-akrylowa-absolute-white-3-l-dulux","sourceUrl":"https://www.bricomarche.pl/farba-akrylowa-absolute-white-3-l-dulux","currency":"PLN","unit":"opak.","value":38.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-akrylowa-dulux-absolute-white-1-l-dulux
  {"store":"bricomarche","sku":"farba-akrylowa-dulux-absolute-white-1-l-dulux","sourceUrl":"https://www.bricomarche.pl/farba-akrylowa-dulux-absolute-white-1-l-dulux","currency":"PLN","unit":"opak.","value":12.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-akrylowa-dulux-absolute-white-5-l-dulux
  {"store":"bricomarche","sku":"farba-akrylowa-dulux-absolute-white-5-l-dulux","sourceUrl":"https://www.bricomarche.pl/farba-akrylowa-dulux-absolute-white-5-l-dulux","currency":"PLN","unit":"opak.","value":53.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-akrylowa-super-akryl-biala-10-l-nobiles
  {"store":"bricomarche","sku":"farba-akrylowa-super-akryl-biala-10-l-nobiles","sourceUrl":"https://www.bricomarche.pl/farba-akrylowa-super-akryl-biala-10-l-nobiles","currency":"PLN","unit":"opak.","value":117,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-do-wnetrz-super-biala-snieznobiala-10-l-dekoral
  {"store":"bricomarche","sku":"farba-do-wnetrz-super-biala-snieznobiala-10-l-dekoral","sourceUrl":"https://www.bricomarche.pl/farba-do-wnetrz-super-biala-snieznobiala-10-l-dekoral","currency":"PLN","unit":"opak.","value":79.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-dulux-idealny-sufit-9-l
  {"store":"bricomarche","sku":"farba-dulux-idealny-sufit-9-l","sourceUrl":"https://www.bricomarche.pl/farba-dulux-idealny-sufit-9-l","currency":"PLN","unit":"opak.","value":219,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-emulsyjna-eko-biala-10-l-sniezka
  {"store":"bricomarche","sku":"farba-emulsyjna-eko-biala-10-l-sniezka","sourceUrl":"https://www.bricomarche.pl/farba-emulsyjna-eko-biala-10-l-sniezka","currency":"PLN","unit":"opak.","value":87.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-emulsyjna-ultra-matt-lateksowa-biala-10-l-magnat
  {"store":"bricomarche","sku":"farba-emulsyjna-ultra-matt-lateksowa-biala-10-l-magnat","sourceUrl":"https://www.bricomarche.pl/farba-emulsyjna-ultra-matt-lateksowa-biala-10-l-magnat","currency":"PLN","unit":"opak.","value":159,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-lateksowa-easycare-plamoodporna-nieskazitelna-biel-9-l-dulux
  {"store":"bricomarche","sku":"farba-lateksowa-easycare-plamoodporna-nieskazitelna-biel-9-l-dulux","sourceUrl":"https://www.bricomarche.pl/farba-lateksowa-easycare-plamoodporna-nieskazitelna-biel-9-l-dulux","currency":"PLN","unit":"opak.","value":219,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/folia-w-plynie-15-kg-primacol-professional
  {"store":"bricomarche","sku":"folia-w-plynie-15-kg-primacol-professional","sourceUrl":"https://www.bricomarche.pl/folia-w-plynie-15-kg-primacol-professional","currency":"PLN","unit":"szt.","value":299,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/fuga-elastyczna-1-5-kg-anemon-knauf
  {"store":"bricomarche","sku":"fuga-elastyczna-1-5-kg-anemon-knauf","sourceUrl":"https://www.bricomarche.pl/fuga-elastyczna-1-5-kg-anemon-knauf","currency":"PLN","unit":"szt.","value":19.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/fuga-elastyczna-1-5-kg-bahama-bez-knauf
  {"store":"bricomarche","sku":"fuga-elastyczna-1-5-kg-bahama-bez-knauf","sourceUrl":"https://www.bricomarche.pl/fuga-elastyczna-1-5-kg-bahama-bez-knauf","currency":"PLN","unit":"szt.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/fuga-elastyczna-1-5-kg-biala-knauf
  {"store":"bricomarche","sku":"fuga-elastyczna-1-5-kg-biala-knauf","sourceUrl":"https://www.bricomarche.pl/fuga-elastyczna-1-5-kg-biala-knauf","currency":"PLN","unit":"szt.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/fuga-elastyczna-4-kg-bahama-bez-knauf
  {"store":"bricomarche","sku":"fuga-elastyczna-4-kg-bahama-bez-knauf","sourceUrl":"https://www.bricomarche.pl/fuga-elastyczna-4-kg-bahama-bez-knauf","currency":"PLN","unit":"szt.","value":46.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/fuga-elastyczna-4-kg-biala-knauf
  {"store":"bricomarche","sku":"fuga-elastyczna-4-kg-biala-knauf","sourceUrl":"https://www.bricomarche.pl/fuga-elastyczna-4-kg-biala-knauf","currency":"PLN","unit":"szt.","value":46.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/fuga-elastyczna-4-kg-czarna-knauf
  {"store":"bricomarche","sku":"fuga-elastyczna-4-kg-czarna-knauf","sourceUrl":"https://www.bricomarche.pl/fuga-elastyczna-4-kg-czarna-knauf","currency":"PLN","unit":"szt.","value":43.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/fuga-elastyczna-4-kg-jasny-szary-knauf
  {"store":"bricomarche","sku":"fuga-elastyczna-4-kg-jasny-szary-knauf","sourceUrl":"https://www.bricomarche.pl/fuga-elastyczna-4-kg-jasny-szary-knauf","currency":"PLN","unit":"szt.","value":43.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/fuga-elastyczna-4-kg-szara-knauf
  {"store":"bricomarche","sku":"fuga-elastyczna-4-kg-szara-knauf","sourceUrl":"https://www.bricomarche.pl/fuga-elastyczna-4-kg-szara-knauf","currency":"PLN","unit":"szt.","value":46.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/fuga-ultracolor-plus-112-tytan-5-kg-mapei
  {"store":"bricomarche","sku":"fuga-ultracolor-plus-112-tytan-5-kg-mapei","sourceUrl":"https://www.bricomarche.pl/fuga-ultracolor-plus-112-tytan-5-kg-mapei","currency":"PLN","unit":"opak.","value":79.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/fuga-ultracolor-plus-116-szary-szalwiowy-2-kg-mapei
  {"store":"bricomarche","sku":"fuga-ultracolor-plus-116-szary-szalwiowy-2-kg-mapei","sourceUrl":"https://www.bricomarche.pl/fuga-ultracolor-plus-116-szary-szalwiowy-2-kg-mapei","currency":"PLN","unit":"opak.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/fuga-ultracolor-plus-116-szary-szalwiowy-5-kg-mapei
  {"store":"bricomarche","sku":"fuga-ultracolor-plus-116-szary-szalwiowy-5-kg-mapei","sourceUrl":"https://www.bricomarche.pl/fuga-ultracolor-plus-116-szary-szalwiowy-5-kg-mapei","currency":"PLN","unit":"opak.","value":67.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/fuga-ultracolor-plus-134-jedwab-5-kg-mapei
  {"store":"bricomarche","sku":"fuga-ultracolor-plus-134-jedwab-5-kg-mapei","sourceUrl":"https://www.bricomarche.pl/fuga-ultracolor-plus-134-jedwab-5-kg-mapei","currency":"PLN","unit":"opak.","value":79.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/fuga-ultracolor-plus-137-jasny-bez-karaibski-5-kg-mapei
  {"store":"bricomarche","sku":"fuga-ultracolor-plus-137-jasny-bez-karaibski-5-kg-mapei","sourceUrl":"https://www.bricomarche.pl/fuga-ultracolor-plus-137-jasny-bez-karaibski-5-kg-mapei","currency":"PLN","unit":"opak.","value":79.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/fuga-ultracolor-plus-138-jasny-bez-migdalowy-2-kg-mapei
  {"store":"bricomarche","sku":"fuga-ultracolor-plus-138-jasny-bez-migdalowy-2-kg-mapei","sourceUrl":"https://www.bricomarche.pl/fuga-ultracolor-plus-138-jasny-bez-migdalowy-2-kg-mapei","currency":"PLN","unit":"opak.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/fuga-ultracolor-plus-149-piasek-wulkaniczny-2-kg-mapei
  {"store":"bricomarche","sku":"fuga-ultracolor-plus-149-piasek-wulkaniczny-2-kg-mapei","sourceUrl":"https://www.bricomarche.pl/fuga-ultracolor-plus-149-piasek-wulkaniczny-2-kg-mapei","currency":"PLN","unit":"opak.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/fuga-ultracolor-plus-174-tornado-2-kg-mapei
  {"store":"bricomarche","sku":"fuga-ultracolor-plus-174-tornado-2-kg-mapei","sourceUrl":"https://www.bricomarche.pl/fuga-ultracolor-plus-174-tornado-2-kg-mapei","currency":"PLN","unit":"opak.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/fugownica-20-cm
  {"store":"bricomarche","sku":"fugownica-20-cm","sourceUrl":"https://www.bricomarche.pl/fugownica-20-cm","currency":"PLN","unit":"szt.","value":4.89,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/fugownica-20-cm-guma-drewno
  {"store":"bricomarche","sku":"fugownica-20-cm-guma-drewno","sourceUrl":"https://www.bricomarche.pl/fugownica-20-cm-guma-drewno","currency":"PLN","unit":"szt.","value":5.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/fugownica-30-cm
  {"store":"bricomarche","sku":"fugownica-30-cm","sourceUrl":"https://www.bricomarche.pl/fugownica-30-cm","currency":"PLN","unit":"szt.","value":7.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/fugownica-gumowa-200-mm-topex
  {"store":"bricomarche","sku":"fugownica-gumowa-200-mm-topex","sourceUrl":"https://www.bricomarche.pl/fugownica-gumowa-200-mm-topex","currency":"PLN","unit":"szt.","value":5.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/fugownica-metalowa-60-cm-hardy
  {"store":"bricomarche","sku":"fugownica-metalowa-60-cm-hardy","sourceUrl":"https://www.bricomarche.pl/fugownica-metalowa-60-cm-hardy","currency":"PLN","unit":"szt.","value":38.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gabka-do-fugowania-skosna-200-x-105-mm
  {"store":"bricomarche","sku":"gabka-do-fugowania-skosna-200-x-105-mm","sourceUrl":"https://www.bricomarche.pl/gabka-do-fugowania-skosna-200-x-105-mm","currency":"PLN","unit":"szt.","value":18.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gabka-glazurnicza-23-x-12-x-6-cm-proline
  {"store":"bricomarche","sku":"gabka-glazurnicza-23-x-12-x-6-cm-proline","sourceUrl":"https://www.bricomarche.pl/gabka-glazurnicza-23-x-12-x-6-cm-proline","currency":"PLN","unit":"szt.","value":16.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gabka-plastikowa-180-x-110-x-60mm
  {"store":"bricomarche","sku":"gabka-plastikowa-180-x-110-x-60mm","sourceUrl":"https://www.bricomarche.pl/gabka-plastikowa-180-x-110-x-60mm","currency":"PLN","unit":"szt.","value":6.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gabka-syntetyczna-150-x-100-x-50-mm-do-mycia
  {"store":"bricomarche","sku":"gabka-syntetyczna-150-x-100-x-50-mm-do-mycia","sourceUrl":"https://www.bricomarche.pl/gabka-syntetyczna-150-x-100-x-50-mm-do-mycia","currency":"PLN","unit":"szt.","value":15.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gabka-syntetyczna-23-x-12-x-7-cm
  {"store":"bricomarche","sku":"gabka-syntetyczna-23-x-12-x-7-cm","sourceUrl":"https://www.bricomarche.pl/gabka-syntetyczna-23-x-12-x-7-cm","currency":"PLN","unit":"szt.","value":18.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-koncentrat-5-l-tytan-professional
  {"store":"bricomarche","sku":"grunt-koncentrat-5-l-tytan-professional","sourceUrl":"https://www.bricomarche.pl/grunt-koncentrat-5-l-tytan-professional","currency":"PLN","unit":"opak.","value":61.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-nkp-10-kg-wiadro-atlas
  {"store":"bricomarche","sku":"grunt-nkp-10-kg-wiadro-atlas","sourceUrl":"https://www.bricomarche.pl/grunt-nkp-10-kg-wiadro-atlas","currency":"PLN","unit":"opak.","value":97.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-nkp-5-kg-atlas
  {"store":"bricomarche","sku":"grunt-nkp-5-kg-atlas","sourceUrl":"https://www.bricomarche.pl/grunt-nkp-5-kg-atlas","currency":"PLN","unit":"opak.","value":57.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-primagrunt-nk-niekapiacy-1-l
  {"store":"bricomarche","sku":"grunt-primagrunt-nk-niekapiacy-1-l","sourceUrl":"https://www.bricomarche.pl/grunt-primagrunt-nk-niekapiacy-1-l","currency":"PLN","unit":"opak.","value":12.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-primagrunt-nk-niekapiacy-10-l
  {"store":"bricomarche","sku":"grunt-primagrunt-nk-niekapiacy-10-l","sourceUrl":"https://www.bricomarche.pl/grunt-primagrunt-nk-niekapiacy-10-l","currency":"PLN","unit":"opak.","value":76.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-primagrunt-nk-niekapiacy-5-l
  {"store":"bricomarche","sku":"grunt-primagrunt-nk-niekapiacy-5-l","sourceUrl":"https://www.bricomarche.pl/grunt-primagrunt-nk-niekapiacy-5-l","currency":"PLN","unit":"opak.","value":32.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-primer-g-pro-5-l-mapei
  {"store":"bricomarche","sku":"grunt-primer-g-pro-5-l-mapei","sourceUrl":"https://www.bricomarche.pl/grunt-primer-g-pro-5-l-mapei","currency":"PLN","unit":"opak.","value":107,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-szczepny-kontakt-1-5-kg
  {"store":"bricomarche","sku":"grunt-szczepny-kontakt-1-5-kg","sourceUrl":"https://www.bricomarche.pl/grunt-szczepny-kontakt-1-5-kg","currency":"PLN","unit":"opak.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-zelowy-1-l-jurga
  {"store":"bricomarche","sku":"grunt-zelowy-1-l-jurga","sourceUrl":"https://www.bricomarche.pl/grunt-zelowy-1-l-jurga","currency":"PLN","unit":"opak.","value":13.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gruntownik-10-kg-atlas
  {"store":"bricomarche","sku":"gruntownik-10-kg-atlas","sourceUrl":"https://www.bricomarche.pl/gruntownik-10-kg-atlas","currency":"PLN","unit":"opak.","value":52.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/hydrogabka-20-x-14-x-7-cm
  {"store":"bricomarche","sku":"hydrogabka-20-x-14-x-7-cm","sourceUrl":"https://www.bricomarche.pl/hydrogabka-20-x-14-x-7-cm","currency":"PLN","unit":"szt.","value":15.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/hydrozelowy-klej-do-plytek-q-4-plus-5-kg-cekol
  {"store":"bricomarche","sku":"hydrozelowy-klej-do-plytek-q-4-plus-5-kg-cekol","sourceUrl":"https://www.bricomarche.pl/hydrozelowy-klej-do-plytek-q-4-plus-5-kg-cekol","currency":"PLN","unit":"opak.","value":22.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kabina-prysznicowa-hydromasazowa-faro-80-cm-kerra
  {"store":"bricomarche","sku":"kabina-prysznicowa-hydromasazowa-faro-80-cm-kerra","sourceUrl":"https://www.bricomarche.pl/kabina-prysznicowa-hydromasazowa-faro-80-cm-kerra","currency":"PLN","unit":"szt.","value":1449,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kabina-prysznicowa-hydromasazowa-faro-90-cm-kerra
  {"store":"bricomarche","sku":"kabina-prysznicowa-hydromasazowa-faro-90-cm-kerra","sourceUrl":"https://www.bricomarche.pl/kabina-prysznicowa-hydromasazowa-faro-90-cm-kerra","currency":"PLN","unit":"szt.","value":1549,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kabina-prysznicowa-kwadratowa-zip-80-x-80-cm-z-brodzikiem
  {"store":"bricomarche","sku":"kabina-prysznicowa-kwadratowa-zip-80-x-80-cm-z-brodzikiem","sourceUrl":"https://www.bricomarche.pl/kabina-prysznicowa-kwadratowa-zip-80-x-80-cm-z-brodzikiem","currency":"PLN","unit":"szt.","value":1579,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kabina-prysznicowa-kwadratowa-zip-90-x-90-cm-z-brodzikiem
  {"store":"bricomarche","sku":"kabina-prysznicowa-kwadratowa-zip-90-x-90-cm-z-brodzikiem","sourceUrl":"https://www.bricomarche.pl/kabina-prysznicowa-kwadratowa-zip-90-x-90-cm-z-brodzikiem","currency":"PLN","unit":"szt.","value":1679,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kabina-prysznicowa-polokragla-zip-80-x-80-cm-z-brodzikiem
  {"store":"bricomarche","sku":"kabina-prysznicowa-polokragla-zip-80-x-80-cm-z-brodzikiem","sourceUrl":"https://www.bricomarche.pl/kabina-prysznicowa-polokragla-zip-80-x-80-cm-z-brodzikiem","currency":"PLN","unit":"szt.","value":1379,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kabina-prysznicowa-polokragla-zip-90-x-90-cm-z-brodzikiem
  {"store":"bricomarche","sku":"kabina-prysznicowa-polokragla-zip-90-x-90-cm-z-brodzikiem","sourceUrl":"https://www.bricomarche.pl/kabina-prysznicowa-polokragla-zip-90-x-90-cm-z-brodzikiem","currency":"PLN","unit":"szt.","value":1679,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kabina-prysznicowa-przesuwna-zip-100-x-80-x-190-szklo-transparentne
  {"store":"bricomarche","sku":"kabina-prysznicowa-przesuwna-zip-100-x-80-x-190-szklo-transparentne","sourceUrl":"https://www.bricomarche.pl/kabina-prysznicowa-przesuwna-zip-100-x-80-x-190-szklo-transparentne","currency":"PLN","unit":"szt.","value":1449,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/klej-adesilex-p22-5-kg-mapei
  {"store":"bricomarche","sku":"klej-adesilex-p22-5-kg-mapei","sourceUrl":"https://www.bricomarche.pl/klej-adesilex-p22-5-kg-mapei","currency":"PLN","unit":"opak.","value":84.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/klej-do-plytek-ceramicznych-gotowy-5-kg-tytan
  {"store":"bricomarche","sku":"klej-do-plytek-ceramicznych-gotowy-5-kg-tytan","sourceUrl":"https://www.bricomarche.pl/klej-do-plytek-ceramicznych-gotowy-5-kg-tytan","currency":"PLN","unit":"szt.","value":54.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/klej-do-plytek-glazurnik-25-kg
  {"store":"bricomarche","sku":"klej-do-plytek-glazurnik-25-kg","sourceUrl":"https://www.bricomarche.pl/klej-do-plytek-glazurnik-25-kg","currency":"PLN","unit":"opak.","value":22.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/klej-plus-nowy-20-kg-atlas
  {"store":"bricomarche","sku":"klej-plus-nowy-20-kg-atlas","sourceUrl":"https://www.bricomarche.pl/klej-plus-nowy-20-kg-atlas","currency":"PLN","unit":"szt.","value":64.97,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/klej-powerelastik-e-7-5-kg-stones
  {"store":"bricomarche","sku":"klej-powerelastik-e-7-5-kg-stones","sourceUrl":"https://www.bricomarche.pl/klej-powerelastik-e-7-5-kg-stones","currency":"PLN","unit":"opak.","value":49.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/klin-montazowy-kls
  {"store":"bricomarche","sku":"klin-montazowy-kls","sourceUrl":"https://www.bricomarche.pl/klin-montazowy-kls","currency":"PLN","unit":"szt.","value":135,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kliny-do-glazury-spec
  {"store":"bricomarche","sku":"kliny-do-glazury-spec","sourceUrl":"https://www.bricomarche.pl/kliny-do-glazury-spec","currency":"PLN","unit":"szt.","value":24.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/klipsy-do-glazury-100-szt-spec
  {"store":"bricomarche","sku":"klipsy-do-glazury-100-szt-spec","sourceUrl":"https://www.bricomarche.pl/klipsy-do-glazury-100-szt-spec","currency":"PLN","unit":"szt.","value":24.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/klipsy-do-glazury-400-szt-spec
  {"store":"bricomarche","sku":"klipsy-do-glazury-400-szt-spec","sourceUrl":"https://www.bricomarche.pl/klipsy-do-glazury-400-szt-spec","currency":"PLN","unit":"szt.","value":79.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/klipsy-i-kliny-do-glazury-spec
  {"store":"bricomarche","sku":"klipsy-i-kliny-do-glazury-spec","sourceUrl":"https://www.bricomarche.pl/klipsy-i-kliny-do-glazury-spec","currency":"PLN","unit":"szt.","value":24.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/klipsy-i-kliny-wiaderko-spec
  {"store":"bricomarche","sku":"klipsy-i-kliny-wiaderko-spec","sourceUrl":"https://www.bricomarche.pl/klipsy-i-kliny-wiaderko-spec","currency":"PLN","unit":"szt.","value":87.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kolko-tnace-do-maszynki-do-glazury-16-x-6-x-1-5-mm-topex
  {"store":"bricomarche","sku":"kolko-tnace-do-maszynki-do-glazury-16-x-6-x-1-5-mm-topex","sourceUrl":"https://www.bricomarche.pl/kolko-tnace-do-maszynki-do-glazury-16-x-6-x-1-5-mm-topex","currency":"PLN","unit":"szt.","value":19.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kolko-tnace-do-maszynki-do-glazury-16-x-6-x-3-mm-topex
  {"store":"bricomarche","sku":"kolko-tnace-do-maszynki-do-glazury-16-x-6-x-3-mm-topex","sourceUrl":"https://www.bricomarche.pl/kolko-tnace-do-maszynki-do-glazury-16-x-6-x-3-mm-topex","currency":"PLN","unit":"szt.","value":25.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kolko-tnace-do-maszynki-do-glazury-22-x-5-x-2-mm-topex
  {"store":"bricomarche","sku":"kolko-tnace-do-maszynki-do-glazury-22-x-5-x-2-mm-topex","sourceUrl":"https://www.bricomarche.pl/kolko-tnace-do-maszynki-do-glazury-22-x-5-x-2-mm-topex","currency":"PLN","unit":"szt.","value":32.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kolko-tnace-do-maszynki-do-glazury-22-x-6-x-2-mm-topex
  {"store":"bricomarche","sku":"kolko-tnace-do-maszynki-do-glazury-22-x-6-x-2-mm-topex","sourceUrl":"https://www.bricomarche.pl/kolko-tnace-do-maszynki-do-glazury-22-x-6-x-2-mm-topex","currency":"PLN","unit":"szt.","value":28.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kolumna-natryskowa-chrom
  {"store":"bricomarche","sku":"kolumna-natryskowa-chrom","sourceUrl":"https://www.bricomarche.pl/kolumna-natryskowa-chrom","currency":"PLN","unit":"szt.","value":139,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kolumna-natryskowa-chrom-2
  {"store":"bricomarche","sku":"kolumna-natryskowa-chrom-2","sourceUrl":"https://www.bricomarche.pl/kolumna-natryskowa-chrom-2","currency":"PLN","unit":"szt.","value":129,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kolumna-natryskowa-enna-z-bateria-chrom-kuchinox
  {"store":"bricomarche","sku":"kolumna-natryskowa-enna-z-bateria-chrom-kuchinox","sourceUrl":"https://www.bricomarche.pl/kolumna-natryskowa-enna-z-bateria-chrom-kuchinox","currency":"PLN","unit":"szt.","value":199,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kolumna-natryskowa-enna-z-bateria-czarna-kuchinox
  {"store":"bricomarche","sku":"kolumna-natryskowa-enna-z-bateria-czarna-kuchinox","sourceUrl":"https://www.bricomarche.pl/kolumna-natryskowa-enna-z-bateria-czarna-kuchinox","currency":"PLN","unit":"szt.","value":199,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kolumna-natryskowa-ondo-czarny
  {"store":"bricomarche","sku":"kolumna-natryskowa-ondo-czarny","sourceUrl":"https://www.bricomarche.pl/kolumna-natryskowa-ondo-czarny","currency":"PLN","unit":"szt.","value":149,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/komoda-stojaca-rubid-biala-dsm
  {"store":"bricomarche","sku":"komoda-stojaca-rubid-biala-dsm","sourceUrl":"https://www.bricomarche.pl/komoda-stojaca-rubid-biala-dsm","currency":"PLN","unit":"szt.","value":319,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/komoda-stojaca-rubid-szara-dsm
  {"store":"bricomarche","sku":"komoda-stojaca-rubid-szara-dsm","sourceUrl":"https://www.bricomarche.pl/komoda-stojaca-rubid-szara-dsm","currency":"PLN","unit":"szt.","value":399,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lacznik-do-szynoprzewodow-connector-l-black-horoz
  {"store":"bricomarche","sku":"lacznik-do-szynoprzewodow-connector-l-black-horoz","sourceUrl":"https://www.bricomarche.pl/lacznik-do-szynoprzewodow-connector-l-black-horoz","currency":"PLN","unit":"szt.","value":19.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lacznik-do-szynoprzewodow-connector-l-white-horoz
  {"store":"bricomarche","sku":"lacznik-do-szynoprzewodow-connector-l-white-horoz","sourceUrl":"https://www.bricomarche.pl/lacznik-do-szynoprzewodow-connector-l-white-horoz","currency":"PLN","unit":"szt.","value":19.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lampa-podlogowa-146-cm-z-pilotem-czarna
  {"store":"bricomarche","sku":"lampa-podlogowa-146-cm-z-pilotem-czarna","sourceUrl":"https://www.bricomarche.pl/lampa-podlogowa-146-cm-z-pilotem-czarna","currency":"PLN","unit":"szt.","value":92.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lampa-stolowa-led-16-x-16-x-20-5-cm-czarna-220-v
  {"store":"bricomarche","sku":"lampa-stolowa-led-16-x-16-x-20-5-cm-czarna-220-v","sourceUrl":"https://www.bricomarche.pl/lampa-stolowa-led-16-x-16-x-20-5-cm-czarna-220-v","currency":"PLN","unit":"szt.","value":73.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lampa-stolowa-led-16-x-16-x-20-5-cm-zlota-220-v
  {"store":"bricomarche","sku":"lampa-stolowa-led-16-x-16-x-20-5-cm-zlota-220-v","sourceUrl":"https://www.bricomarche.pl/lampa-stolowa-led-16-x-16-x-20-5-cm-zlota-220-v","currency":"PLN","unit":"szt.","value":73.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lampa-stolowa-led-16-x-16-x-21-5-cm-srebrna-220-v
  {"store":"bricomarche","sku":"lampa-stolowa-led-16-x-16-x-21-5-cm-srebrna-220-v","sourceUrl":"https://www.bricomarche.pl/lampa-stolowa-led-16-x-16-x-21-5-cm-srebrna-220-v","currency":"PLN","unit":"szt.","value":73.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lampa-stolowa-led-9-x-25-cm-srebrny
  {"store":"bricomarche","sku":"lampa-stolowa-led-9-x-25-cm-srebrny","sourceUrl":"https://www.bricomarche.pl/lampa-stolowa-led-9-x-25-cm-srebrny","currency":"PLN","unit":"szt.","value":49.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lampa-stolowa-led-9-x-25-cm-srebrny-2
  {"store":"bricomarche","sku":"lampa-stolowa-led-9-x-25-cm-srebrny-2","sourceUrl":"https://www.bricomarche.pl/lampa-stolowa-led-9-x-25-cm-srebrny-2","currency":"PLN","unit":"szt.","value":49.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lampa-stolowa-led-9-x-25-cm-zlota
  {"store":"bricomarche","sku":"lampa-stolowa-led-9-x-25-cm-zlota","sourceUrl":"https://www.bricomarche.pl/lampa-stolowa-led-9-x-25-cm-zlota","currency":"PLN","unit":"szt.","value":49.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lampa-stolowa-led-9-x-25-cm-zloty
  {"store":"bricomarche","sku":"lampa-stolowa-led-9-x-25-cm-zloty","sourceUrl":"https://www.bricomarche.pl/lampa-stolowa-led-9-x-25-cm-zloty","currency":"PLN","unit":"szt.","value":49.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lampa-stolowa-led-9-x-9-x-25-cm-czarno-biala
  {"store":"bricomarche","sku":"lampa-stolowa-led-9-x-9-x-25-cm-czarno-biala","sourceUrl":"https://www.bricomarche.pl/lampa-stolowa-led-9-x-9-x-25-cm-czarno-biala","currency":"PLN","unit":"szt.","value":56.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lampa-stolowa-led-9-x-9-x-25-cm-srebrno-biala
  {"store":"bricomarche","sku":"lampa-stolowa-led-9-x-9-x-25-cm-srebrno-biala","sourceUrl":"https://www.bricomarche.pl/lampa-stolowa-led-9-x-9-x-25-cm-srebrno-biala","currency":"PLN","unit":"szt.","value":56.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lampa-stolowa-led-grzybek-9-x-25-cm-5-v-bezowa-mn003
  {"store":"bricomarche","sku":"lampa-stolowa-led-grzybek-9-x-25-cm-5-v-bezowa-mn003","sourceUrl":"https://www.bricomarche.pl/lampa-stolowa-led-grzybek-9-x-25-cm-5-v-bezowa-mn003","currency":"PLN","unit":"szt.","value":31.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lustro-arsena-z-polka-biale-mont
  {"store":"bricomarche","sku":"lustro-arsena-z-polka-biale-mont","sourceUrl":"https://www.bricomarche.pl/lustro-arsena-z-polka-biale-mont","currency":"PLN","unit":"szt.","value":199,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lustro-olivia-white
  {"store":"bricomarche","sku":"lustro-olivia-white","sourceUrl":"https://www.bricomarche.pl/lustro-olivia-white","currency":"PLN","unit":"szt.","value":617,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/maskownica-knauf-g-k-do-rur-u100-250-x-150-x-2000
  {"store":"bricomarche","sku":"maskownica-knauf-g-k-do-rur-u100-250-x-150-x-2000","sourceUrl":"https://www.bricomarche.pl/maskownica-knauf-g-k-do-rur-u100-250-x-150-x-2000","currency":"PLN","unit":"szt.","value":259,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/maskownica-knauf-g-k-do-rur-u50-150-x-100-x-2000
  {"store":"bricomarche","sku":"maskownica-knauf-g-k-do-rur-u50-150-x-100-x-2000","sourceUrl":"https://www.bricomarche.pl/maskownica-knauf-g-k-do-rur-u50-150-x-100-x-2000","currency":"PLN","unit":"szt.","value":187,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/maskownica-knauf-g-k-karnisza-50-x-200-x-2000
  {"store":"bricomarche","sku":"maskownica-knauf-g-k-karnisza-50-x-200-x-2000","sourceUrl":"https://www.bricomarche.pl/maskownica-knauf-g-k-karnisza-50-x-200-x-2000","currency":"PLN","unit":"szt.","value":175,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/maszyna-reczna-do-ciecia-glazury-400-mm-dedra
  {"store":"bricomarche","sku":"maszyna-reczna-do-ciecia-glazury-400-mm-dedra","sourceUrl":"https://www.bricomarche.pl/maszyna-reczna-do-ciecia-glazury-400-mm-dedra","currency":"PLN","unit":"szt.","value":58.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/maszynka-do-plytek-ceramicznych-1000-mm-topex
  {"store":"bricomarche","sku":"maszynka-do-plytek-ceramicznych-1000-mm-topex","sourceUrl":"https://www.bricomarche.pl/maszynka-do-plytek-ceramicznych-1000-mm-topex","currency":"PLN","unit":"szt.","value":469,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/maszynka-do-plytek-ceramicznych-600-mm-topex-2
  {"store":"bricomarche","sku":"maszynka-do-plytek-ceramicznych-600-mm-topex-2","sourceUrl":"https://www.bricomarche.pl/maszynka-do-plytek-ceramicznych-600-mm-topex-2","currency":"PLN","unit":"szt.","value":317,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/maszynka-do-plytek-ceramicznych-600-mm-topex-8
  {"store":"bricomarche","sku":"maszynka-do-plytek-ceramicznych-600-mm-topex-8","sourceUrl":"https://www.bricomarche.pl/maszynka-do-plytek-ceramicznych-600-mm-topex-8","currency":"PLN","unit":"szt.","value":199,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotek-brukarski-1-5-kg-z-nakladka-gumowa
  {"store":"bricomarche","sku":"mlotek-brukarski-1-5-kg-z-nakladka-gumowa","sourceUrl":"https://www.bricomarche.pl/mlotek-brukarski-1-5-kg-z-nakladka-gumowa","currency":"PLN","unit":"szt.","value":55.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotek-ciesielski-600-g-trzon-wlokno-szklane
  {"store":"bricomarche","sku":"mlotek-ciesielski-600-g-trzon-wlokno-szklane","sourceUrl":"https://www.bricomarche.pl/mlotek-ciesielski-600-g-trzon-wlokno-szklane","currency":"PLN","unit":"szt.","value":37.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotek-dwuobuchowy-1000-g-trzonek-drewniany-top-tools
  {"store":"bricomarche","sku":"mlotek-dwuobuchowy-1000-g-trzonek-drewniany-top-tools","sourceUrl":"https://www.bricomarche.pl/mlotek-dwuobuchowy-1000-g-trzonek-drewniany-top-tools","currency":"PLN","unit":"szt.","value":32.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotek-gumowy-40-mm-225-g-biala-guma-top-tools
  {"store":"bricomarche","sku":"mlotek-gumowy-40-mm-225-g-biala-guma-top-tools","sourceUrl":"https://www.bricomarche.pl/mlotek-gumowy-40-mm-225-g-biala-guma-top-tools","currency":"PLN","unit":"szt.","value":14.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotek-gumowy-450-g-guma-czarno-biala-trzonek-drewniany-drel
  {"store":"bricomarche","sku":"mlotek-gumowy-450-g-guma-czarno-biala-trzonek-drewniany-drel","sourceUrl":"https://www.bricomarche.pl/mlotek-gumowy-450-g-guma-czarno-biala-trzonek-drewniany-drel","currency":"PLN","unit":"szt.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotek-kamieniarski-4000-g-trzonek-drewniany-drel
  {"store":"bricomarche","sku":"mlotek-kamieniarski-4000-g-trzonek-drewniany-drel","sourceUrl":"https://www.bricomarche.pl/mlotek-kamieniarski-4000-g-trzonek-drewniany-drel","currency":"PLN","unit":"szt.","value":169,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotek-kamieniarski-6000-g-trzonek-drewniany-drel
  {"store":"bricomarche","sku":"mlotek-kamieniarski-6000-g-trzonek-drewniany-drel","sourceUrl":"https://www.bricomarche.pl/mlotek-kamieniarski-6000-g-trzonek-drewniany-drel","currency":"PLN","unit":"szt.","value":219,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotek-slusarski-1000-g-trzonek-drewniany-top-tools
  {"store":"bricomarche","sku":"mlotek-slusarski-1000-g-trzonek-drewniany-top-tools","sourceUrl":"https://www.bricomarche.pl/mlotek-slusarski-1000-g-trzonek-drewniany-top-tools","currency":"PLN","unit":"szt.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotek-slusarski-1500-g-trzon-buk
  {"store":"bricomarche","sku":"mlotek-slusarski-1500-g-trzon-buk","sourceUrl":"https://www.bricomarche.pl/mlotek-slusarski-1500-g-trzon-buk","currency":"PLN","unit":"szt.","value":47.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotek-slusarski-1500-g-trzonek-drewniany-top-tools
  {"store":"bricomarche","sku":"mlotek-slusarski-1500-g-trzonek-drewniany-top-tools","sourceUrl":"https://www.bricomarche.pl/mlotek-slusarski-1500-g-trzonek-drewniany-top-tools","currency":"PLN","unit":"szt.","value":48.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotek-slusarski-200-g-trzonek-drewniany-top-tools
  {"store":"bricomarche","sku":"mlotek-slusarski-200-g-trzonek-drewniany-top-tools","sourceUrl":"https://www.bricomarche.pl/mlotek-slusarski-200-g-trzonek-drewniany-top-tools","currency":"PLN","unit":"szt.","value":13.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotek-slusarski-2000-g-trzon-buk
  {"store":"bricomarche","sku":"mlotek-slusarski-2000-g-trzon-buk","sourceUrl":"https://www.bricomarche.pl/mlotek-slusarski-2000-g-trzon-buk","currency":"PLN","unit":"szt.","value":58.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotek-slusarski-2000-g-trzonek-drewniany-top-tools
  {"store":"bricomarche","sku":"mlotek-slusarski-2000-g-trzonek-drewniany-top-tools","sourceUrl":"https://www.bricomarche.pl/mlotek-slusarski-2000-g-trzonek-drewniany-top-tools","currency":"PLN","unit":"szt.","value":61.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotek-slusarski-300-g-trzonek-drewniany-top-tools
  {"store":"bricomarche","sku":"mlotek-slusarski-300-g-trzonek-drewniany-top-tools","sourceUrl":"https://www.bricomarche.pl/mlotek-slusarski-300-g-trzonek-drewniany-top-tools","currency":"PLN","unit":"szt.","value":15.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotek-slusarski-500-g-trzonek-z-wlokna-szklanego-topex-2
  {"store":"bricomarche","sku":"mlotek-slusarski-500-g-trzonek-z-wlokna-szklanego-topex-2","sourceUrl":"https://www.bricomarche.pl/mlotek-slusarski-500-g-trzonek-z-wlokna-szklanego-topex-2","currency":"PLN","unit":"szt.","value":31.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotek-slusarski-800-g-trzonek-drewniany-top-tools
  {"store":"bricomarche","sku":"mlotek-slusarski-800-g-trzonek-drewniany-top-tools","sourceUrl":"https://www.bricomarche.pl/mlotek-slusarski-800-g-trzonek-drewniany-top-tools","currency":"PLN","unit":"szt.","value":33.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotek-stolarski-450-g-trzonek-metalowy-02a708-top-tools
  {"store":"bricomarche","sku":"mlotek-stolarski-450-g-trzonek-metalowy-02a708-top-tools","sourceUrl":"https://www.bricomarche.pl/mlotek-stolarski-450-g-trzonek-metalowy-02a708-top-tools","currency":"PLN","unit":"szt.","value":31.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/multiszlifierka-te-os-13-einhell
  {"store":"bricomarche","sku":"multiszlifierka-te-os-13-einhell","sourceUrl":"https://www.bricomarche.pl/multiszlifierka-te-os-13-einhell","currency":"PLN","unit":"szt.","value":167,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/nasadka-gumowa-do-mlotka-brukarskiego-1-kg
  {"store":"bricomarche","sku":"nasadka-gumowa-do-mlotka-brukarskiego-1-kg","sourceUrl":"https://www.bricomarche.pl/nasadka-gumowa-do-mlotka-brukarskiego-1-kg","currency":"PLN","unit":"szt.","value":12.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ostrza-do-zdzieraka-50-mm-94
  {"store":"bricomarche","sku":"ostrza-do-zdzieraka-50-mm-94","sourceUrl":"https://www.bricomarche.pl/ostrza-do-zdzieraka-50-mm-94","currency":"PLN","unit":"szt.","value":5.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ostrze-do-gilotyny-75-22-x-10-5-x-2-mm
  {"store":"bricomarche","sku":"ostrze-do-gilotyny-75-22-x-10-5-x-2-mm","sourceUrl":"https://www.bricomarche.pl/ostrze-do-gilotyny-75-22-x-10-5-x-2-mm","currency":"PLN","unit":"szt.","value":14.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ostrze-do-gilotyny-do-ciecia-glazury-serii-71-73-o15-x-1-5-mm-otwor-6-mm-hardy
  {"store":"bricomarche","sku":"ostrze-do-gilotyny-do-ciecia-glazury-serii-71-73-o15-x-1-5-mm-otwor-6-mm-hardy","sourceUrl":"https://www.bricomarche.pl/ostrze-do-gilotyny-do-ciecia-glazury-serii-71-73-o15-x-1-5-mm-otwor-6-mm-hardy","currency":"PLN","unit":"szt.","value":18.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pierscien-ozdobny-luba-d-black-struehm
  {"store":"bricomarche","sku":"pierscien-ozdobny-luba-d-black-struehm","sourceUrl":"https://www.bricomarche.pl/pierscien-ozdobny-luba-d-black-struehm","currency":"PLN","unit":"szt.","value":17.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/plafon-led-irina-50-cm-z-pilotem-polux
  {"store":"bricomarche","sku":"plafon-led-irina-50-cm-z-pilotem-polux","sourceUrl":"https://www.bricomarche.pl/plafon-led-irina-50-cm-z-pilotem-polux","currency":"PLN","unit":"szt.","value":139,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/plafon-led-pirius-48-w-40-cm-bialy-goldlux
  {"store":"bricomarche","sku":"plafon-led-pirius-48-w-40-cm-bialy-goldlux","sourceUrl":"https://www.bricomarche.pl/plafon-led-pirius-48-w-40-cm-bialy-goldlux","currency":"PLN","unit":"szt.","value":99.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/plafon-led-z-pilotem-syrius-43-cm-bialy-polux
  {"store":"bricomarche","sku":"plafon-led-z-pilotem-syrius-43-cm-bialy-polux","sourceUrl":"https://www.bricomarche.pl/plafon-led-z-pilotem-syrius-43-cm-bialy-polux","currency":"PLN","unit":"szt.","value":139,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/plafoniera-adis-led-d-slim-20-w-4200k-struehm
  {"store":"bricomarche","sku":"plafoniera-adis-led-d-slim-20-w-4200k-struehm","sourceUrl":"https://www.bricomarche.pl/plafoniera-adis-led-d-slim-20-w-4200k-struehm","currency":"PLN","unit":"szt.","value":64.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/plafoniera-adis-led-d-slim-28-w-4200k-struehm
  {"store":"bricomarche","sku":"plafoniera-adis-led-d-slim-28-w-4200k-struehm","sourceUrl":"https://www.bricomarche.pl/plafoniera-adis-led-d-slim-28-w-4200k-struehm","currency":"PLN","unit":"szt.","value":84.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/plafoniera-dowbor-led-c-12-w-black-nw-czarny-struehm
  {"store":"bricomarche","sku":"plafoniera-dowbor-led-c-12-w-black-nw-czarny-struehm","sourceUrl":"https://www.bricomarche.pl/plafoniera-dowbor-led-c-12-w-black-nw-czarny-struehm","currency":"PLN","unit":"szt.","value":34.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/plafoniera-dowbor-led-c-24-w-black-nw-czarny-struehm
  {"store":"bricomarche","sku":"plafoniera-dowbor-led-c-24-w-black-nw-czarny-struehm","sourceUrl":"https://www.bricomarche.pl/plafoniera-dowbor-led-c-24-w-black-nw-czarny-struehm","currency":"PLN","unit":"szt.","value":59.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/plafoniera-hary-c-gu10-bialy-struehm
  {"store":"bricomarche","sku":"plafoniera-hary-c-gu10-bialy-struehm","sourceUrl":"https://www.bricomarche.pl/plafoniera-hary-c-gu10-bialy-struehm","currency":"PLN","unit":"szt.","value":34.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/plafoniera-moli-led-c-24-w-31-5-cm-nw-struehm
  {"store":"bricomarche","sku":"plafoniera-moli-led-c-24-w-31-5-cm-nw-struehm","sourceUrl":"https://www.bricomarche.pl/plafoniera-moli-led-c-24-w-31-5-cm-nw-struehm","currency":"PLN","unit":"szt.","value":44.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/plafoniera-sara-led-c-24-w-32-5-cm-nw-struehm
  {"store":"bricomarche","sku":"plafoniera-sara-led-c-24-w-32-5-cm-nw-struehm","sourceUrl":"https://www.bricomarche.pl/plafoniera-sara-led-c-24-w-32-5-cm-nw-struehm","currency":"PLN","unit":"szt.","value":44.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/plynna-folia-folbit-800-wewnetrzna-7-kg-kreisel
  {"store":"bricomarche","sku":"plynna-folia-folbit-800-wewnetrzna-7-kg-kreisel","sourceUrl":"https://www.bricomarche.pl/plynna-folia-folbit-800-wewnetrzna-7-kg-kreisel","currency":"PLN","unit":"szt.","value":149,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/plyta-gietka-ak-6-5-x-1200-x-2600
  {"store":"bricomarche","sku":"plyta-gietka-ak-6-5-x-1200-x-2600","sourceUrl":"https://www.bricomarche.pl/plyta-gietka-ak-6-5-x-1200-x-2600","currency":"PLN","unit":"szt.","value":88.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/plyta-impregnowana-ha13-hrak-12-5-1200-x-2000-mm-knauf
  {"store":"bricomarche","sku":"plyta-impregnowana-ha13-hrak-12-5-1200-x-2000-mm-knauf","sourceUrl":"https://www.bricomarche.pl/plyta-impregnowana-ha13-hrak-12-5-1200-x-2000-mm-knauf","currency":"PLN","unit":"szt.","value":41.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/plyta-zwykla-mini-hrak-12-5-600-x-2000-mm-knauf
  {"store":"bricomarche","sku":"plyta-zwykla-mini-hrak-12-5-600-x-2000-mm-knauf","sourceUrl":"https://www.bricomarche.pl/plyta-zwykla-mini-hrak-12-5-600-x-2000-mm-knauf","currency":"PLN","unit":"szt.","value":19.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/plytka-samoprzylepna-lamel-ciemny-dab-30-x-60-cm
  {"store":"bricomarche","sku":"plytka-samoprzylepna-lamel-ciemny-dab-30-x-60-cm","sourceUrl":"https://www.bricomarche.pl/plytka-samoprzylepna-lamel-ciemny-dab-30-x-60-cm","currency":"PLN","unit":"szt.","value":8.29,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/plytka-samoprzylepna-lamel-jasny-dab-30-x-60-cm
  {"store":"bricomarche","sku":"plytka-samoprzylepna-lamel-jasny-dab-30-x-60-cm","sourceUrl":"https://www.bricomarche.pl/plytka-samoprzylepna-lamel-jasny-dab-30-x-60-cm","currency":"PLN","unit":"szt.","value":8.29,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/plytka-samoprzylepna-marmur-i-30-x-30-cm
  {"store":"bricomarche","sku":"plytka-samoprzylepna-marmur-i-30-x-30-cm","sourceUrl":"https://www.bricomarche.pl/plytka-samoprzylepna-marmur-i-30-x-30-cm","currency":"PLN","unit":"szt.","value":3.19,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/plytka-samoprzylepna-mozaika-i-30-x-30-cm
  {"store":"bricomarche","sku":"plytka-samoprzylepna-mozaika-i-30-x-30-cm","sourceUrl":"https://www.bricomarche.pl/plytka-samoprzylepna-mozaika-i-30-x-30-cm","currency":"PLN","unit":"szt.","value":16.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/preparat-gruntujacy-gs-83-beton-kontakt-1-5-kg-cekol
  {"store":"bricomarche","sku":"preparat-gruntujacy-gs-83-beton-kontakt-1-5-kg-cekol","sourceUrl":"https://www.bricomarche.pl/preparat-gruntujacy-gs-83-beton-kontakt-1-5-kg-cekol","currency":"PLN","unit":"opak.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/preparat-gruntujacy-primer-plus-1-l-jurga
  {"store":"bricomarche","sku":"preparat-gruntujacy-primer-plus-1-l-jurga","sourceUrl":"https://www.bricomarche.pl/preparat-gruntujacy-primer-plus-1-l-jurga","currency":"PLN","unit":"opak.","value":12.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/preparat-gruntujacy-primer-silicate-5-l-jurga
  {"store":"bricomarche","sku":"preparat-gruntujacy-primer-silicate-5-l-jurga","sourceUrl":"https://www.bricomarche.pl/preparat-gruntujacy-primer-silicate-5-l-jurga","currency":"PLN","unit":"opak.","value":46.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przecinarka-do-glazury-bt180e-600-w-nutool
  {"store":"bricomarche","sku":"przecinarka-do-glazury-bt180e-600-w-nutool","sourceUrl":"https://www.bricomarche.pl/przecinarka-do-glazury-bt180e-600-w-nutool","currency":"PLN","unit":"szt.","value":435,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przecinarka-do-glazury-ntc180-600-w-nutool
  {"store":"bricomarche","sku":"przecinarka-do-glazury-ntc180-600-w-nutool","sourceUrl":"https://www.bricomarche.pl/przecinarka-do-glazury-ntc180-600-w-nutool","currency":"PLN","unit":"szt.","value":299.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przyssawka-do-szyb-podwojna-2-x-118-mm-udzwig-do-70-kg-maan
  {"store":"bricomarche","sku":"przyssawka-do-szyb-podwojna-2-x-118-mm-udzwig-do-70-kg-maan","sourceUrl":"https://www.bricomarche.pl/przyssawka-do-szyb-podwojna-2-x-118-mm-udzwig-do-70-kg-maan","currency":"PLN","unit":"szt.","value":24.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przyssawka-do-szyb-podwojna-aluminiowa-2-x-123-mm-udzwig-do-120-kg-maan
  {"store":"bricomarche","sku":"przyssawka-do-szyb-podwojna-aluminiowa-2-x-123-mm-udzwig-do-120-kg-maan","sourceUrl":"https://www.bricomarche.pl/przyssawka-do-szyb-podwojna-aluminiowa-2-x-123-mm-udzwig-do-120-kg-maan","currency":"PLN","unit":"szt.","value":59.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przyssawka-do-szyb-potrojna-aluminiowa-3-x-123-mm-udzwig-do-190-kg-maan
  {"store":"bricomarche","sku":"przyssawka-do-szyb-potrojna-aluminiowa-3-x-123-mm-udzwig-do-190-kg-maan","sourceUrl":"https://www.bricomarche.pl/przyssawka-do-szyb-potrojna-aluminiowa-3-x-123-mm-udzwig-do-190-kg-maan","currency":"PLN","unit":"szt.","value":72.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/reflektor-2-punktowy-oro-gavia-2xgu10-czarny
  {"store":"bricomarche","sku":"reflektor-2-punktowy-oro-gavia-2xgu10-czarny","sourceUrl":"https://www.bricomarche.pl/reflektor-2-punktowy-oro-gavia-2xgu10-czarny","currency":"PLN","unit":"szt.","value":59.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/reflektor-3-punktowy-oro-gavia-3xgu10-bialy-led-pol
  {"store":"bricomarche","sku":"reflektor-3-punktowy-oro-gavia-3xgu10-bialy-led-pol","sourceUrl":"https://www.bricomarche.pl/reflektor-3-punktowy-oro-gavia-3xgu10-bialy-led-pol","currency":"PLN","unit":"szt.","value":99.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/rysik-do-glazury-140-mm-drel
  {"store":"bricomarche","sku":"rysik-do-glazury-140-mm-drel","sourceUrl":"https://www.bricomarche.pl/rysik-do-glazury-140-mm-drel","currency":"PLN","unit":"szt.","value":8.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/set-moduo-40-bialy-dsm-szafka-umywalka
  {"store":"bricomarche","sku":"set-moduo-40-bialy-dsm-szafka-umywalka","sourceUrl":"https://www.bricomarche.pl/set-moduo-40-bialy-dsm-szafka-umywalka","currency":"PLN","unit":"szt.","value":447,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/skrobak-do-fug-2-ostrza-50-mm-topex
  {"store":"bricomarche","sku":"skrobak-do-fug-2-ostrza-50-mm-topex","sourceUrl":"https://www.bricomarche.pl/skrobak-do-fug-2-ostrza-50-mm-topex","currency":"PLN","unit":"szt.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/skrzydlo-drzwiowe-wanda-kasztan-cosico-tuleje-70-l
  {"store":"bricomarche","sku":"skrzydlo-drzwiowe-wanda-kasztan-cosico-tuleje-70-l","sourceUrl":"https://www.bricomarche.pl/skrzydlo-drzwiowe-wanda-kasztan-cosico-tuleje-70-l","currency":"PLN","unit":"szt.","value":307,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/skrzydlo-roco-pelne-sonoma-80-l
  {"store":"bricomarche","sku":"skrzydlo-roco-pelne-sonoma-80-l","sourceUrl":"https://www.bricomarche.pl/skrzydlo-roco-pelne-sonoma-80-l","currency":"PLN","unit":"szt.","value":409,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/skrzydlo-roco-pokoj-sonoma-80-p
  {"store":"bricomarche","sku":"skrzydlo-roco-pokoj-sonoma-80-p","sourceUrl":"https://www.bricomarche.pl/skrzydlo-roco-pokoj-sonoma-80-p","currency":"PLN","unit":"szt.","value":409,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/skrzydlo-wewnetrzne-wanda-kasztan-cosico-pokoj-80-l
  {"store":"bricomarche","sku":"skrzydlo-wewnetrzne-wanda-kasztan-cosico-pokoj-80-l","sourceUrl":"https://www.bricomarche.pl/skrzydlo-wewnetrzne-wanda-kasztan-cosico-pokoj-80-l","currency":"PLN","unit":"szt.","value":307,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/skrzydlo-wewnetrzne-wanda-kasztan-cosico-pokoj-80-p
  {"store":"bricomarche","sku":"skrzydlo-wewnetrzne-wanda-kasztan-cosico-pokoj-80-p","sourceUrl":"https://www.bricomarche.pl/skrzydlo-wewnetrzne-wanda-kasztan-cosico-pokoj-80-p","currency":"PLN","unit":"szt.","value":307,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/slupek-c32-1d0s-32-x-140-x-33-cm-bialy-polysk-gaja
  {"store":"bricomarche","sku":"slupek-c32-1d0s-32-x-140-x-33-cm-bialy-polysk-gaja","sourceUrl":"https://www.bricomarche.pl/slupek-c32-1d0s-32-x-140-x-33-cm-bialy-polysk-gaja","currency":"PLN","unit":"szt.","value":299,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/slupek-claso-bialy-dsm
  {"store":"bricomarche","sku":"slupek-claso-bialy-dsm","sourceUrl":"https://www.bricomarche.pl/slupek-claso-bialy-dsm","currency":"PLN","unit":"szt.","value":475,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/slupek-gaja-c32-1d0s-32-x-140-x-33-cm-kaszmir
  {"store":"bricomarche","sku":"slupek-gaja-c32-1d0s-32-x-140-x-33-cm-kaszmir","sourceUrl":"https://www.bricomarche.pl/slupek-gaja-c32-1d0s-32-x-140-x-33-cm-kaszmir","currency":"PLN","unit":"szt.","value":329,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/slupek-lara-bialy
  {"store":"bricomarche","sku":"slupek-lara-bialy","sourceUrl":"https://www.bricomarche.pl/slupek-lara-bialy","currency":"PLN","unit":"szt.","value":427,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/slupek-lara-orzech-150-x-30-dsm
  {"store":"bricomarche","sku":"slupek-lara-orzech-150-x-30-dsm","sourceUrl":"https://www.bricomarche.pl/slupek-lara-orzech-150-x-30-dsm","currency":"PLN","unit":"szt.","value":427,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/slupek-moduo-40-bialy-dsm
  {"store":"bricomarche","sku":"slupek-moduo-40-bialy-dsm","sourceUrl":"https://www.bricomarche.pl/slupek-moduo-40-bialy-dsm","currency":"PLN","unit":"szt.","value":817,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/slupek-moduo-40-bialy-dsm-2
  {"store":"bricomarche","sku":"slupek-moduo-40-bialy-dsm-2","sourceUrl":"https://www.bricomarche.pl/slupek-moduo-40-bialy-dsm-2","currency":"PLN","unit":"szt.","value":835,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/slupek-moduo-40-szary-dsm
  {"store":"bricomarche","sku":"slupek-moduo-40-szary-dsm","sourceUrl":"https://www.bricomarche.pl/slupek-moduo-40-szary-dsm","currency":"PLN","unit":"szt.","value":917,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/slupek-moduo-40-szary-dsm-2
  {"store":"bricomarche","sku":"slupek-moduo-40-szary-dsm-2","sourceUrl":"https://www.bricomarche.pl/slupek-moduo-40-szary-dsm-2","currency":"PLN","unit":"szt.","value":939,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/slupek-rubid-600-bialy-dsm
  {"store":"bricomarche","sku":"slupek-rubid-600-bialy-dsm","sourceUrl":"https://www.bricomarche.pl/slupek-rubid-600-bialy-dsm","currency":"PLN","unit":"szt.","value":635,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/slupek-stojacy-arsena-30-x-170-cm-bialy
  {"store":"bricomarche","sku":"slupek-stojacy-arsena-30-x-170-cm-bialy","sourceUrl":"https://www.bricomarche.pl/slupek-stojacy-arsena-30-x-170-cm-bialy","currency":"PLN","unit":"szt.","value":357,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/slupek-stojacy-rubid-300-bialy-dsm
  {"store":"bricomarche","sku":"slupek-stojacy-rubid-300-bialy-dsm","sourceUrl":"https://www.bricomarche.pl/slupek-stojacy-rubid-300-bialy-dsm","currency":"PLN","unit":"szt.","value":319,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/specjalistyczna-zaprawa-klejaca-do-plytek-betonowych-15-kg-powerbeton-stones
  {"store":"bricomarche","sku":"specjalistyczna-zaprawa-klejaca-do-plytek-betonowych-15-kg-powerbeton-stones","sourceUrl":"https://www.bricomarche.pl/specjalistyczna-zaprawa-klejaca-do-plytek-betonowych-15-kg-powerbeton-stones","currency":"PLN","unit":"szt.","value":54.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/srodek-gruntujacy-acry-prime-1-l
  {"store":"bricomarche","sku":"srodek-gruntujacy-acry-prime-1-l","sourceUrl":"https://www.bricomarche.pl/srodek-gruntujacy-acry-prime-1-l","currency":"PLN","unit":"opak.","value":8.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/srodek-gruntujacy-acry-prime-5-l
  {"store":"bricomarche","sku":"srodek-gruntujacy-acry-prime-5-l","sourceUrl":"https://www.bricomarche.pl/srodek-gruntujacy-acry-prime-5-l","currency":"PLN","unit":"opak.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/srodek-gruntujacy-do-betonu-betokontakt-1-kg-knauf
  {"store":"bricomarche","sku":"srodek-gruntujacy-do-betonu-betokontakt-1-kg-knauf","sourceUrl":"https://www.bricomarche.pl/srodek-gruntujacy-do-betonu-betokontakt-1-kg-knauf","currency":"PLN","unit":"opak.","value":23.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/srodek-gruntujacy-universalgrund-10-l-knauf
  {"store":"bricomarche","sku":"srodek-gruntujacy-universalgrund-10-l-knauf","sourceUrl":"https://www.bricomarche.pl/srodek-gruntujacy-universalgrund-10-l-knauf","currency":"PLN","unit":"opak.","value":64.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szafka-c11-basic-40bia-dsm-z-umywalka-bialy
  {"store":"bricomarche","sku":"szafka-c11-basic-40bia-dsm-z-umywalka-bialy","sourceUrl":"https://www.bricomarche.pl/szafka-c11-basic-40bia-dsm-z-umywalka-bialy","currency":"PLN","unit":"szt.","value":259,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szafka-c12-basic-50bia-dsm-z-umywalka-bialy
  {"store":"bricomarche","sku":"szafka-c12-basic-50bia-dsm-z-umywalka-bialy","sourceUrl":"https://www.bricomarche.pl/szafka-c12-basic-50bia-dsm-z-umywalka-bialy","currency":"PLN","unit":"szt.","value":299,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szafka-c13-basic-60bia-dsm-z-umywalka-bialy
  {"store":"bricomarche","sku":"szafka-c13-basic-60bia-dsm-z-umywalka-bialy","sourceUrl":"https://www.bricomarche.pl/szafka-c13-basic-60bia-dsm-z-umywalka-bialy","currency":"PLN","unit":"szt.","value":349,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szafka-lustrzana-moduo-40-biala-dsm
  {"store":"bricomarche","sku":"szafka-lustrzana-moduo-40-biala-dsm","sourceUrl":"https://www.bricomarche.pl/szafka-lustrzana-moduo-40-biala-dsm","currency":"PLN","unit":"szt.","value":369,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szafka-lustrzana-moduo-40-biala-zmont
  {"store":"bricomarche","sku":"szafka-lustrzana-moduo-40-biala-zmont","sourceUrl":"https://www.bricomarche.pl/szafka-lustrzana-moduo-40-biala-zmont","currency":"PLN","unit":"szt.","value":447,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szafka-lustrzana-moduo-40-szara-dsm
  {"store":"bricomarche","sku":"szafka-lustrzana-moduo-40-szara-dsm","sourceUrl":"https://www.bricomarche.pl/szafka-lustrzana-moduo-40-szara-dsm","currency":"PLN","unit":"szt.","value":375,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szafka-lustrzana-moduo-60-biala-dsm
  {"store":"bricomarche","sku":"szafka-lustrzana-moduo-60-biala-dsm","sourceUrl":"https://www.bricomarche.pl/szafka-lustrzana-moduo-60-biala-dsm","currency":"PLN","unit":"szt.","value":479,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szafka-lustrzana-moduo-60-biala-zmont
  {"store":"bricomarche","sku":"szafka-lustrzana-moduo-60-biala-zmont","sourceUrl":"https://www.bricomarche.pl/szafka-lustrzana-moduo-60-biala-zmont","currency":"PLN","unit":"szt.","value":517,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szafka-lustrzana-moduo-60-szara-zmont
  {"store":"bricomarche","sku":"szafka-lustrzana-moduo-60-szara-zmont","sourceUrl":"https://www.bricomarche.pl/szafka-lustrzana-moduo-60-szara-zmont","currency":"PLN","unit":"szt.","value":617,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szafka-modulowa-otwarta-moduo-20-dab-zmont
  {"store":"bricomarche","sku":"szafka-modulowa-otwarta-moduo-20-dab-zmont","sourceUrl":"https://www.bricomarche.pl/szafka-modulowa-otwarta-moduo-20-dab-zmont","currency":"PLN","unit":"szt.","value":275,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szafka-modulowa-otwarta-moduo-40-dab-zmont
  {"store":"bricomarche","sku":"szafka-modulowa-otwarta-moduo-40-dab-zmont","sourceUrl":"https://www.bricomarche.pl/szafka-modulowa-otwarta-moduo-40-dab-zmont","currency":"PLN","unit":"szt.","value":339,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szafka-podblatowa-moduo-z-pelnymi-szufladami-60-biala-zmont
  {"store":"bricomarche","sku":"szafka-podblatowa-moduo-z-pelnymi-szufladami-60-biala-zmont","sourceUrl":"https://www.bricomarche.pl/szafka-podblatowa-moduo-z-pelnymi-szufladami-60-biala-zmont","currency":"PLN","unit":"szt.","value":747,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szafka-podumywalkowa-olivia-cersania-new-60-biala-dsm
  {"store":"bricomarche","sku":"szafka-podumywalkowa-olivia-cersania-new-60-biala-dsm","sourceUrl":"https://www.bricomarche.pl/szafka-podumywalkowa-olivia-cersania-new-60-biala-dsm","currency":"PLN","unit":"szt.","value":457,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szafka-wiszaca-lustrzana-gaja-e60-1d0s-dsm-kaszmir
  {"store":"bricomarche","sku":"szafka-wiszaca-lustrzana-gaja-e60-1d0s-dsm-kaszmir","sourceUrl":"https://www.bricomarche.pl/szafka-wiszaca-lustrzana-gaja-e60-1d0s-dsm-kaszmir","currency":"PLN","unit":"szt.","value":269,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szafka-wiszaca-modulowa-otwarta-moduo-20-dab-zmont
  {"store":"bricomarche","sku":"szafka-wiszaca-modulowa-otwarta-moduo-20-dab-zmont","sourceUrl":"https://www.bricomarche.pl/szafka-wiszaca-modulowa-otwarta-moduo-20-dab-zmont","currency":"PLN","unit":"szt.","value":279,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szafka-wiszaca-moduo-40-biala-zmont
  {"store":"bricomarche","sku":"szafka-wiszaca-moduo-40-biala-zmont","sourceUrl":"https://www.bricomarche.pl/szafka-wiszaca-moduo-40-biala-zmont","currency":"PLN","unit":"szt.","value":369,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szafka-wiszaca-moduo-60-biala-zmont
  {"store":"bricomarche","sku":"szafka-wiszaca-moduo-60-biala-zmont","sourceUrl":"https://www.bricomarche.pl/szafka-wiszaca-moduo-60-biala-zmont","currency":"PLN","unit":"szt.","value":467,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szafka-wiszaca-moduo-60-szara-zmont
  {"store":"bricomarche","sku":"szafka-wiszaca-moduo-60-szara-zmont","sourceUrl":"https://www.bricomarche.pl/szafka-wiszaca-moduo-60-szara-zmont","currency":"PLN","unit":"szt.","value":469,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szafka-wiszaca-rubid-60-biala-dsm
  {"store":"bricomarche","sku":"szafka-wiszaca-rubid-60-biala-dsm","sourceUrl":"https://www.bricomarche.pl/szafka-wiszaca-rubid-60-biala-dsm","currency":"PLN","unit":"szt.","value":269,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szafka-wiszaca-rubid-60-szara-dsm
  {"store":"bricomarche","sku":"szafka-wiszaca-rubid-60-szara-dsm","sourceUrl":"https://www.bricomarche.pl/szafka-wiszaca-rubid-60-szara-dsm","currency":"PLN","unit":"szt.","value":289,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szafka-wiszaca-slupek-gaja-c32-1d0s-0nw-dsm-dab-craft-zloty
  {"store":"bricomarche","sku":"szafka-wiszaca-slupek-gaja-c32-1d0s-0nw-dsm-dab-craft-zloty","sourceUrl":"https://www.bricomarche.pl/szafka-wiszaca-slupek-gaja-c32-1d0s-0nw-dsm-dab-craft-zloty","currency":"PLN","unit":"szt.","value":339,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szafka-wiszaca-venus-a30-dsm-l-p-1d0s-biala
  {"store":"bricomarche","sku":"szafka-wiszaca-venus-a30-dsm-l-p-1d0s-biala","sourceUrl":"https://www.bricomarche.pl/szafka-wiszaca-venus-a30-dsm-l-p-1d0s-biala","currency":"PLN","unit":"szt.","value":157,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szczypce-do-glazury-200-mm-topex
  {"store":"bricomarche","sku":"szczypce-do-glazury-200-mm-topex","sourceUrl":"https://www.bricomarche.pl/szczypce-do-glazury-200-mm-topex","currency":"PLN","unit":"szt.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szczypce-do-glazury-210-mm-topex
  {"store":"bricomarche","sku":"szczypce-do-glazury-210-mm-topex","sourceUrl":"https://www.bricomarche.pl/szczypce-do-glazury-210-mm-topex","currency":"PLN","unit":"szt.","value":18.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szlifierka-do-powierzchni-gipsowych-led-750-w-180-mm
  {"store":"bricomarche","sku":"szlifierka-do-powierzchni-gipsowych-led-750-w-180-mm","sourceUrl":"https://www.bricomarche.pl/szlifierka-do-powierzchni-gipsowych-led-750-w-180-mm","currency":"PLN","unit":"szt.","value":279,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szlifierka-katowa-125-mm-20-v-nutool
  {"store":"bricomarche","sku":"szlifierka-katowa-125-mm-20-v-nutool","sourceUrl":"https://www.bricomarche.pl/szlifierka-katowa-125-mm-20-v-nutool","currency":"PLN","unit":"szt.","value":227,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szlifierka-katowa-230mm-2400w
  {"store":"bricomarche","sku":"szlifierka-katowa-230mm-2400w","sourceUrl":"https://www.bricomarche.pl/szlifierka-katowa-230mm-2400w","currency":"PLN","unit":"szt.","value":457,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szlifierka-katowa-akumulatorowa-tc-ag-18-115-li-4-0-ah-einhell
  {"store":"bricomarche","sku":"szlifierka-katowa-akumulatorowa-tc-ag-18-115-li-4-0-ah-einhell","sourceUrl":"https://www.bricomarche.pl/szlifierka-katowa-akumulatorowa-tc-ag-18-115-li-4-0-ah-einhell","currency":"PLN","unit":"szt.","value":359,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szlifierka-katowa-bezszczotkowa-axxio-18-125-q-solo-pxc-einhell
  {"store":"bricomarche","sku":"szlifierka-katowa-bezszczotkowa-axxio-18-125-q-solo-pxc-einhell","sourceUrl":"https://www.bricomarche.pl/szlifierka-katowa-bezszczotkowa-axxio-18-125-q-solo-pxc-einhell","currency":"PLN","unit":"szt.","value":439,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szlifierka-katowa-te-ag-125-ce-einhell
  {"store":"bricomarche","sku":"szlifierka-katowa-te-ag-125-ce-einhell","sourceUrl":"https://www.bricomarche.pl/szlifierka-katowa-te-ag-125-ce-einhell","currency":"PLN","unit":"szt.","value":279,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szlifierka-katowa-te-ag-18-li-solo-pxc-einhell
  {"store":"bricomarche","sku":"szlifierka-katowa-te-ag-18-li-solo-pxc-einhell","sourceUrl":"https://www.bricomarche.pl/szlifierka-katowa-te-ag-18-li-solo-pxc-einhell","currency":"PLN","unit":"szt.","value":257,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szlifierka-katowa-te-ag-230-2000-einhell
  {"store":"bricomarche","sku":"szlifierka-katowa-te-ag-230-2000-einhell","sourceUrl":"https://www.bricomarche.pl/szlifierka-katowa-te-ag-230-2000-einhell","currency":"PLN","unit":"szt.","value":439,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szlifierka-orbitalna-z-regulacja-obrotow-150-mm-350-w-yato
  {"store":"bricomarche","sku":"szlifierka-orbitalna-z-regulacja-obrotow-150-mm-350-w-yato","sourceUrl":"https://www.bricomarche.pl/szlifierka-orbitalna-z-regulacja-obrotow-150-mm-350-w-yato","currency":"PLN","unit":"szt.","value":459,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szlifierka-oscylacyjna-mp136-135-w-nutool
  {"store":"bricomarche","sku":"szlifierka-oscylacyjna-mp136-135-w-nutool","sourceUrl":"https://www.bricomarche.pl/szlifierka-oscylacyjna-mp136-135-w-nutool","currency":"PLN","unit":"szt.","value":129,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szlifierka-prosta-710-w-12000-28000-obr-min-graphite
  {"store":"bricomarche","sku":"szlifierka-prosta-710-w-12000-28000-obr-min-graphite","sourceUrl":"https://www.bricomarche.pl/szlifierka-prosta-710-w-12000-28000-obr-min-graphite","currency":"PLN","unit":"szt.","value":257,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szlifierka-stolowa-150-mm-150-w-tresnar
  {"store":"bricomarche","sku":"szlifierka-stolowa-150-mm-150-w-tresnar","sourceUrl":"https://www.bricomarche.pl/szlifierka-stolowa-150-mm-150-w-tresnar","currency":"PLN","unit":"szt.","value":189.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szlifierka-stolowa-nbg125-120-w-nutool
  {"store":"bricomarche","sku":"szlifierka-stolowa-nbg125-120-w-nutool","sourceUrl":"https://www.bricomarche.pl/szlifierka-stolowa-nbg125-120-w-nutool","currency":"PLN","unit":"szt.","value":217,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szlifierka-tarczowo-tasmowa-bt1550-240-w-nutool
  {"store":"bricomarche","sku":"szlifierka-tarczowo-tasmowa-bt1550-240-w-nutool","sourceUrl":"https://www.bricomarche.pl/szlifierka-tarczowo-tasmowa-bt1550-240-w-nutool","currency":"PLN","unit":"szt.","value":375,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szlifierka-tasmowa-tc-bs-8038-einhell
  {"store":"bricomarche","sku":"szlifierka-tasmowa-tc-bs-8038-einhell","sourceUrl":"https://www.bricomarche.pl/szlifierka-tasmowa-tc-bs-8038-einhell","currency":"PLN","unit":"szt.","value":267,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szpachla-gumowa-200-mm-condor
  {"store":"bricomarche","sku":"szpachla-gumowa-200-mm-condor","sourceUrl":"https://www.bricomarche.pl/szpachla-gumowa-200-mm-condor","currency":"PLN","unit":"szt.","value":6.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szpachla-gumowa-300-mm-condor
  {"store":"bricomarche","sku":"szpachla-gumowa-300-mm-condor","sourceUrl":"https://www.bricomarche.pl/szpachla-gumowa-300-mm-condor","currency":"PLN","unit":"szt.","value":9.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szybkoschnaca-emulsja-gruntujaca-uni-grunt-1-kg-atlas
  {"store":"bricomarche","sku":"szybkoschnaca-emulsja-gruntujaca-uni-grunt-1-kg-atlas","sourceUrl":"https://www.bricomarche.pl/szybkoschnaca-emulsja-gruntujaca-uni-grunt-1-kg-atlas","currency":"PLN","unit":"opak.","value":14.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tapeta-winylowa-na-flizelinie-angielski-wzor-kwiatki
  {"store":"bricomarche","sku":"tapeta-winylowa-na-flizelinie-angielski-wzor-kwiatki","sourceUrl":"https://www.bricomarche.pl/tapeta-winylowa-na-flizelinie-angielski-wzor-kwiatki","currency":"PLN","unit":"szt.","value":74.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tapeta-winylowa-na-flizelinie-beton
  {"store":"bricomarche","sku":"tapeta-winylowa-na-flizelinie-beton","sourceUrl":"https://www.bricomarche.pl/tapeta-winylowa-na-flizelinie-beton","currency":"PLN","unit":"szt.","value":69.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tapeta-winylowa-na-flizelinie-czarno-zloty-marmur
  {"store":"bricomarche","sku":"tapeta-winylowa-na-flizelinie-czarno-zloty-marmur","sourceUrl":"https://www.bricomarche.pl/tapeta-winylowa-na-flizelinie-czarno-zloty-marmur","currency":"PLN","unit":"szt.","value":79.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tapeta-winylowa-na-flizelinie-jasno-zielona
  {"store":"bricomarche","sku":"tapeta-winylowa-na-flizelinie-jasno-zielona","sourceUrl":"https://www.bricomarche.pl/tapeta-winylowa-na-flizelinie-jasno-zielona","currency":"PLN","unit":"szt.","value":69.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tapeta-winylowa-na-flizelinie-komiks-dla-dzieci-grandeco
  {"store":"bricomarche","sku":"tapeta-winylowa-na-flizelinie-komiks-dla-dzieci-grandeco","sourceUrl":"https://www.bricomarche.pl/tapeta-winylowa-na-flizelinie-komiks-dla-dzieci-grandeco","currency":"PLN","unit":"szt.","value":59.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tapeta-winylowa-na-flizelinie-lamele
  {"store":"bricomarche","sku":"tapeta-winylowa-na-flizelinie-lamele","sourceUrl":"https://www.bricomarche.pl/tapeta-winylowa-na-flizelinie-lamele","currency":"PLN","unit":"szt.","value":69.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tapeta-winylowa-na-flizelinie-lamele-2
  {"store":"bricomarche","sku":"tapeta-winylowa-na-flizelinie-lamele-2","sourceUrl":"https://www.bricomarche.pl/tapeta-winylowa-na-flizelinie-lamele-2","currency":"PLN","unit":"szt.","value":69.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tapeta-winylowa-na-flizelinie-marmur
  {"store":"bricomarche","sku":"tapeta-winylowa-na-flizelinie-marmur","sourceUrl":"https://www.bricomarche.pl/tapeta-winylowa-na-flizelinie-marmur","currency":"PLN","unit":"szt.","value":69.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tapeta-winylowa-na-flizelinie-w-kwiaty
  {"store":"bricomarche","sku":"tapeta-winylowa-na-flizelinie-w-kwiaty","sourceUrl":"https://www.bricomarche.pl/tapeta-winylowa-na-flizelinie-w-kwiaty","currency":"PLN","unit":"szt.","value":69.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tapeta-winylowa-na-flizelinie-w-liscie
  {"store":"bricomarche","sku":"tapeta-winylowa-na-flizelinie-w-liscie","sourceUrl":"https://www.bricomarche.pl/tapeta-winylowa-na-flizelinie-w-liscie","currency":"PLN","unit":"szt.","value":69.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tapeta-winylowa-na-flizelinie-wzor-piaskowy-bez
  {"store":"bricomarche","sku":"tapeta-winylowa-na-flizelinie-wzor-piaskowy-bez","sourceUrl":"https://www.bricomarche.pl/tapeta-winylowa-na-flizelinie-wzor-piaskowy-bez","currency":"PLN","unit":"szt.","value":69.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/umywalka-market-40-cm-cersanit
  {"store":"bricomarche","sku":"umywalka-market-40-cm-cersanit","sourceUrl":"https://www.bricomarche.pl/umywalka-market-40-cm-cersanit","currency":"PLN","unit":"szt.","value":159,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/umywalka-market-50-cersanit
  {"store":"bricomarche","sku":"umywalka-market-50-cersanit","sourceUrl":"https://www.bricomarche.pl/umywalka-market-50-cersanit","currency":"PLN","unit":"szt.","value":168.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/umywalka-market-55-cersanit
  {"store":"bricomarche","sku":"umywalka-market-55-cersanit","sourceUrl":"https://www.bricomarche.pl/umywalka-market-55-cersanit","currency":"PLN","unit":"szt.","value":189,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/umywalka-market-60-new-cersanit
  {"store":"bricomarche","sku":"umywalka-market-60-new-cersanit","sourceUrl":"https://www.bricomarche.pl/umywalka-market-60-new-cersanit","currency":"PLN","unit":"szt.","value":179,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/umywalka-meblowa-cersania-40-new-cersanit
  {"store":"bricomarche","sku":"umywalka-meblowa-cersania-40-new-cersanit","sourceUrl":"https://www.bricomarche.pl/umywalka-meblowa-cersania-40-new-cersanit","currency":"PLN","unit":"szt.","value":317,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/umywalka-meblowa-cersania-50-new-cersanit
  {"store":"bricomarche","sku":"umywalka-meblowa-cersania-50-new-cersanit","sourceUrl":"https://www.bricomarche.pl/umywalka-meblowa-cersania-50-new-cersanit","currency":"PLN","unit":"szt.","value":349,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/umywalka-meblowa-cersania-60-new-cersanit
  {"store":"bricomarche","sku":"umywalka-meblowa-cersania-60-new-cersanit","sourceUrl":"https://www.bricomarche.pl/umywalka-meblowa-cersania-60-new-cersanit","currency":"PLN","unit":"szt.","value":375,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/umywalka-meblowa-moduo-60-box
  {"store":"bricomarche","sku":"umywalka-meblowa-moduo-60-box","sourceUrl":"https://www.bricomarche.pl/umywalka-meblowa-moduo-60-box","currency":"PLN","unit":"szt.","value":375,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/umywalka-mito-red-50
  {"store":"bricomarche","sku":"umywalka-mito-red-50","sourceUrl":"https://www.bricomarche.pl/umywalka-mito-red-50","currency":"PLN","unit":"szt.","value":167,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/umywalka-mito-red-55-cersanit
  {"store":"bricomarche","sku":"umywalka-mito-red-55-cersanit","sourceUrl":"https://www.bricomarche.pl/umywalka-mito-red-55-cersanit","currency":"PLN","unit":"szt.","value":189,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/umywalka-mito-red-60
  {"store":"bricomarche","sku":"umywalka-mito-red-60","sourceUrl":"https://www.bricomarche.pl/umywalka-mito-red-60","currency":"PLN","unit":"szt.","value":197,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/umywalka-nablatatowa-aurora-50-x-37-5-x-13-cm
  {"store":"bricomarche","sku":"umywalka-nablatatowa-aurora-50-x-37-5-x-13-cm","sourceUrl":"https://www.bricomarche.pl/umywalka-nablatatowa-aurora-50-x-37-5-x-13-cm","currency":"PLN","unit":"szt.","value":199,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/umywalka-nablatowa-caspia-44-ring-box
  {"store":"bricomarche","sku":"umywalka-nablatowa-caspia-44-ring-box","sourceUrl":"https://www.bricomarche.pl/umywalka-nablatowa-caspia-44-ring-box","currency":"PLN","unit":"szt.","value":487,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/umywalka-nablatowa-caspia-60-oval-box
  {"store":"bricomarche","sku":"umywalka-nablatowa-caspia-60-oval-box","sourceUrl":"https://www.bricomarche.pl/umywalka-nablatowa-caspia-60-oval-box","currency":"PLN","unit":"szt.","value":487,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/umywalka-nablatowa-city-50-owalna-z-ceramicznym-korkiem-box-cersanit
  {"store":"bricomarche","sku":"umywalka-nablatowa-city-50-owalna-z-ceramicznym-korkiem-box-cersanit","sourceUrl":"https://www.bricomarche.pl/umywalka-nablatowa-city-50-owalna-z-ceramicznym-korkiem-box-cersanit","currency":"PLN","unit":"szt.","value":419,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/umywalka-nablatowa-flavia-59-x-39-x-17-cm
  {"store":"bricomarche","sku":"umywalka-nablatowa-flavia-59-x-39-x-17-cm","sourceUrl":"https://www.bricomarche.pl/umywalka-nablatowa-flavia-59-x-39-x-17-cm","currency":"PLN","unit":"szt.","value":199,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/umywalka-nablatowa-moduo-55-nieregularna-cersanit
  {"store":"bricomarche","sku":"umywalka-nablatowa-moduo-55-nieregularna-cersanit","sourceUrl":"https://www.bricomarche.pl/umywalka-nablatowa-moduo-55-nieregularna-cersanit","currency":"PLN","unit":"szt.","value":449,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/umywalka-parva-40-prawa
  {"store":"bricomarche","sku":"umywalka-parva-40-prawa","sourceUrl":"https://www.bricomarche.pl/umywalka-parva-40-prawa","currency":"PLN","unit":"szt.","value":219,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/umywalka-president-45-0-otw
  {"store":"bricomarche","sku":"umywalka-president-45-0-otw","sourceUrl":"https://www.bricomarche.pl/umywalka-president-45-0-otw","currency":"PLN","unit":"szt.","value":239,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/umywalka-president-45-cersanit
  {"store":"bricomarche","sku":"umywalka-president-45-cersanit","sourceUrl":"https://www.bricomarche.pl/umywalka-president-45-cersanit","currency":"PLN","unit":"szt.","value":219,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/umywalka-president-50-cersanit
  {"store":"bricomarche","sku":"umywalka-president-50-cersanit","sourceUrl":"https://www.bricomarche.pl/umywalka-president-50-cersanit","currency":"PLN","unit":"szt.","value":237,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/umywalka-president-55
  {"store":"bricomarche","sku":"umywalka-president-55","sourceUrl":"https://www.bricomarche.pl/umywalka-president-55","currency":"PLN","unit":"szt.","value":267,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/umywalka-president-60-cersanit
  {"store":"bricomarche","sku":"umywalka-president-60-cersanit","sourceUrl":"https://www.bricomarche.pl/umywalka-president-60-cersanit","currency":"PLN","unit":"szt.","value":229,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/umywalka-wiszaca-viviana-44-x-34-x-19-cm
  {"store":"bricomarche","sku":"umywalka-wiszaca-viviana-44-x-34-x-19-cm","sourceUrl":"https://www.bricomarche.pl/umywalka-wiszaca-viviana-44-x-34-x-19-cm","currency":"PLN","unit":"szt.","value":149,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wanna-asymetryczna-joanna-new-lewa-140-x-90-cm
  {"store":"bricomarche","sku":"wanna-asymetryczna-joanna-new-lewa-140-x-90-cm","sourceUrl":"https://www.bricomarche.pl/wanna-asymetryczna-joanna-new-lewa-140-x-90-cm","currency":"PLN","unit":"szt.","value":779,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wanna-asymetryczna-joanna-new-lewa-150-x-95-cm
  {"store":"bricomarche","sku":"wanna-asymetryczna-joanna-new-lewa-150-x-95-cm","sourceUrl":"https://www.bricomarche.pl/wanna-asymetryczna-joanna-new-lewa-150-x-95-cm","currency":"PLN","unit":"szt.","value":827,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wanna-asymetryczna-joanna-new-lewa-160-x-95-cm
  {"store":"bricomarche","sku":"wanna-asymetryczna-joanna-new-lewa-160-x-95-cm","sourceUrl":"https://www.bricomarche.pl/wanna-asymetryczna-joanna-new-lewa-160-x-95-cm","currency":"PLN","unit":"szt.","value":939,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wanna-asymetryczna-joanna-new-prawa-140-x-90-cm
  {"store":"bricomarche","sku":"wanna-asymetryczna-joanna-new-prawa-140-x-90-cm","sourceUrl":"https://www.bricomarche.pl/wanna-asymetryczna-joanna-new-prawa-140-x-90-cm","currency":"PLN","unit":"szt.","value":779,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wanna-asymetryczna-joanna-new-prawa-150-x-95-cm
  {"store":"bricomarche","sku":"wanna-asymetryczna-joanna-new-prawa-150-x-95-cm","sourceUrl":"https://www.bricomarche.pl/wanna-asymetryczna-joanna-new-prawa-150-x-95-cm","currency":"PLN","unit":"szt.","value":827,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wanna-asymetryczna-joanna-new-prawa-160-x-95-cm
  {"store":"bricomarche","sku":"wanna-asymetryczna-joanna-new-prawa-160-x-95-cm","sourceUrl":"https://www.bricomarche.pl/wanna-asymetryczna-joanna-new-prawa-160-x-95-cm","currency":"PLN","unit":"szt.","value":857,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wanna-prostokatna-balinea-140-x-70-cm
  {"store":"bricomarche","sku":"wanna-prostokatna-balinea-140-x-70-cm","sourceUrl":"https://www.bricomarche.pl/wanna-prostokatna-balinea-140-x-70-cm","currency":"PLN","unit":"szt.","value":599,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wanna-prostokatna-balinea-150-x-70-cm
  {"store":"bricomarche","sku":"wanna-prostokatna-balinea-150-x-70-cm","sourceUrl":"https://www.bricomarche.pl/wanna-prostokatna-balinea-150-x-70-cm","currency":"PLN","unit":"szt.","value":647,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wanna-prostokatna-balinea-160-x-70-cm
  {"store":"bricomarche","sku":"wanna-prostokatna-balinea-160-x-70-cm","sourceUrl":"https://www.bricomarche.pl/wanna-prostokatna-balinea-160-x-70-cm","currency":"PLN","unit":"szt.","value":689,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wanna-prostokatna-balinea-170-x-70-cm
  {"store":"bricomarche","sku":"wanna-prostokatna-balinea-170-x-70-cm","sourceUrl":"https://www.bricomarche.pl/wanna-prostokatna-balinea-170-x-70-cm","currency":"PLN","unit":"szt.","value":717,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wanna-prostokatna-lorena-140-x-70-cm
  {"store":"bricomarche","sku":"wanna-prostokatna-lorena-140-x-70-cm","sourceUrl":"https://www.bricomarche.pl/wanna-prostokatna-lorena-140-x-70-cm","currency":"PLN","unit":"szt.","value":527,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wanna-prostokatna-lorena-150-x-70-cm
  {"store":"bricomarche","sku":"wanna-prostokatna-lorena-150-x-70-cm","sourceUrl":"https://www.bricomarche.pl/wanna-prostokatna-lorena-150-x-70-cm","currency":"PLN","unit":"szt.","value":569,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wanna-prostokatna-lorena-160-x-70-cm
  {"store":"bricomarche","sku":"wanna-prostokatna-lorena-160-x-70-cm","sourceUrl":"https://www.bricomarche.pl/wanna-prostokatna-lorena-160-x-70-cm","currency":"PLN","unit":"szt.","value":599,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wanna-prostokatna-mito-red-140-x-70-cm
  {"store":"bricomarche","sku":"wanna-prostokatna-mito-red-140-x-70-cm","sourceUrl":"https://www.bricomarche.pl/wanna-prostokatna-mito-red-140-x-70-cm","currency":"PLN","unit":"szt.","value":567,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wanna-prostokatna-mito-red-160-x-70-cm
  {"store":"bricomarche","sku":"wanna-prostokatna-mito-red-160-x-70-cm","sourceUrl":"https://www.bricomarche.pl/wanna-prostokatna-mito-red-160-x-70-cm","currency":"PLN","unit":"szt.","value":599,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wanna-prostokatna-mito-red-170-x-70-cm
  {"store":"bricomarche","sku":"wanna-prostokatna-mito-red-170-x-70-cm","sourceUrl":"https://www.bricomarche.pl/wanna-prostokatna-mito-red-170-x-70-cm","currency":"PLN","unit":"szt.","value":649,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wanna-prostokatna-nao-150-x-70-cm
  {"store":"bricomarche","sku":"wanna-prostokatna-nao-150-x-70-cm","sourceUrl":"https://www.bricomarche.pl/wanna-prostokatna-nao-150-x-70-cm","currency":"PLN","unit":"szt.","value":657,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/waz-natryskowy-l-175-cm-z-nakretka-stozkowa
  {"store":"bricomarche","sku":"waz-natryskowy-l-175-cm-z-nakretka-stozkowa","sourceUrl":"https://www.bricomarche.pl/waz-natryskowy-l-175-cm-z-nakretka-stozkowa","currency":"PLN","unit":"szt.","value":41.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wkretak-akumulatorowy-3-6-v-lamany-nutool-red
  {"store":"bricomarche","sku":"wkretak-akumulatorowy-3-6-v-lamany-nutool-red","sourceUrl":"https://www.bricomarche.pl/wkretak-akumulatorowy-3-6-v-lamany-nutool-red","currency":"PLN","unit":"szt.","value":79.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wkretak-akumulatorowy-micro-usb-3-6v-li-ion-plastikowe-pudelko-akcesoria-neo
  {"store":"bricomarche","sku":"wkretak-akumulatorowy-micro-usb-3-6v-li-ion-plastikowe-pudelko-akcesoria-neo","sourceUrl":"https://www.bricomarche.pl/wkretak-akumulatorowy-micro-usb-3-6v-li-ion-plastikowe-pudelko-akcesoria-neo","currency":"PLN","unit":"szt.","value":135,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wkretak-akumulatorowy-tc-sd-3-6-li-einhell
  {"store":"bricomarche","sku":"wkretak-akumulatorowy-tc-sd-3-6-li-einhell","sourceUrl":"https://www.bricomarche.pl/wkretak-akumulatorowy-tc-sd-3-6-li-einhell","currency":"PLN","unit":"szt.","value":94.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wkretak-udarowy-z-szescioma-koncowkami-zestaw-7-elementow-condor
  {"store":"bricomarche","sku":"wkretak-udarowy-z-szescioma-koncowkami-zestaw-7-elementow-condor","sourceUrl":"https://www.bricomarche.pl/wkretak-udarowy-z-szescioma-koncowkami-zestaw-7-elementow-condor","currency":"PLN","unit":"szt.","value":44.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wkretarka-12-v-yato
  {"store":"bricomarche","sku":"wkretarka-12-v-yato","sourceUrl":"https://www.bricomarche.pl/wkretarka-12-v-yato","currency":"PLN","unit":"szt.","value":247,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wkretarka-18-v-2x-aku
  {"store":"bricomarche","sku":"wkretarka-18-v-2x-aku","sourceUrl":"https://www.bricomarche.pl/wkretarka-18-v-2x-aku","currency":"PLN","unit":"szt.","value":217,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wkretarka-sieciowa-300-w-vws300
  {"store":"bricomarche","sku":"wkretarka-sieciowa-300-w-vws300","sourceUrl":"https://www.bricomarche.pl/wkretarka-sieciowa-300-w-vws300","currency":"PLN","unit":"szt.","value":175,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wkretarka-sieciowa-500-w-th-dy-500-e
  {"store":"bricomarche","sku":"wkretarka-sieciowa-500-w-th-dy-500-e","sourceUrl":"https://www.bricomarche.pl/wkretarka-sieciowa-500-w-th-dy-500-e","currency":"PLN","unit":"szt.","value":237,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wkretarka-sieciowa-nutool-red
  {"store":"bricomarche","sku":"wkretarka-sieciowa-nutool-red","sourceUrl":"https://www.bricomarche.pl/wkretarka-sieciowa-nutool-red","currency":"PLN","unit":"szt.","value":179,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wkretarka-z-udarem-18-v-z-akumulatorem-sthor
  {"store":"bricomarche","sku":"wkretarka-z-udarem-18-v-z-akumulatorem-sthor","sourceUrl":"https://www.bricomarche.pl/wkretarka-z-udarem-18-v-z-akumulatorem-sthor","currency":"PLN","unit":"szt.","value":157,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wycinak-otworow-do-glazury-30-110-mm-condor
  {"store":"bricomarche","sku":"wycinak-otworow-do-glazury-30-110-mm-condor","sourceUrl":"https://www.bricomarche.pl/wycinak-otworow-do-glazury-30-110-mm-condor","currency":"PLN","unit":"szt.","value":43.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wycinarka-otworow-w-glazurze-o-40-100-mm-topex
  {"store":"bricomarche","sku":"wycinarka-otworow-w-glazurze-o-40-100-mm-topex","sourceUrl":"https://www.bricomarche.pl/wycinarka-otworow-w-glazurze-o-40-100-mm-topex","currency":"PLN","unit":"szt.","value":34.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zaprawa-klejowa-ff-450-5-kg-sopro
  {"store":"bricomarche","sku":"zaprawa-klejowa-ff-450-5-kg-sopro","sourceUrl":"https://www.bricomarche.pl/zaprawa-klejowa-ff-450-5-kg-sopro","currency":"PLN","unit":"szt.","value":26.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zaprawa-klejowa-uelastyczniona-22-5-kg-atlas
  {"store":"bricomarche","sku":"zaprawa-klejowa-uelastyczniona-22-5-kg-atlas","sourceUrl":"https://www.bricomarche.pl/zaprawa-klejowa-uelastyczniona-22-5-kg-atlas","currency":"PLN","unit":"szt.","value":32.97,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zdzierak-do-fug-50-mm-2-ostrza
  {"store":"bricomarche","sku":"zdzierak-do-fug-50-mm-2-ostrza","sourceUrl":"https://www.bricomarche.pl/zdzierak-do-fug-50-mm-2-ostrza","currency":"PLN","unit":"szt.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zdzierak-do-fug-50-mm-hardy
  {"store":"bricomarche","sku":"zdzierak-do-fug-50-mm-hardy","sourceUrl":"https://www.bricomarche.pl/zdzierak-do-fug-50-mm-hardy","currency":"PLN","unit":"szt.","value":11.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-664-elisa-gracja-ontario-50-biala-dsm-szafka-umywalka
  {"store":"bricomarche","sku":"zestaw-664-elisa-gracja-ontario-50-biala-dsm-szafka-umywalka","sourceUrl":"https://www.bricomarche.pl/zestaw-664-elisa-gracja-ontario-50-biala-dsm-szafka-umywalka","currency":"PLN","unit":"szt.","value":559,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-arsena-szafka-z-umywalka-cersania-60-dsm-biala-1
  {"store":"bricomarche","sku":"zestaw-arsena-szafka-z-umywalka-cersania-60-dsm-biala-1","sourceUrl":"https://www.bricomarche.pl/zestaw-arsena-szafka-z-umywalka-cersania-60-dsm-biala-1","currency":"PLN","unit":"szt.","value":379,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-bianco-cersania-60-biala-new-dsm-szafka-umywalka
  {"store":"bricomarche","sku":"zestaw-bianco-cersania-60-biala-new-dsm-szafka-umywalka","sourceUrl":"https://www.bricomarche.pl/zestaw-bianco-cersania-60-biala-new-dsm-szafka-umywalka","currency":"PLN","unit":"szt.","value":817,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-claso-carina-szafka-z-umywalka-50-bialy-dsm
  {"store":"bricomarche","sku":"zestaw-claso-carina-szafka-z-umywalka-50-bialy-dsm","sourceUrl":"https://www.bricomarche.pl/zestaw-claso-carina-szafka-z-umywalka-50-bialy-dsm","currency":"PLN","unit":"szt.","value":427,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-do-poziomowania-plytek-w-wiaderku-klipsy-fuga-1-5-mm-plytki-3-16-mm-100-sztuk-kliny-50-sztuk-hardy
  {"store":"bricomarche","sku":"zestaw-do-poziomowania-plytek-w-wiaderku-klipsy-fuga-1-5-mm-plytki-3-16-mm-100-sztuk-kliny-50-sztuk-hardy","sourceUrl":"https://www.bricomarche.pl/zestaw-do-poziomowania-plytek-w-wiaderku-klipsy-fuga-1-5-mm-plytki-3-16-mm-100-sztuk-kliny-50-sztuk-hardy","currency":"PLN","unit":"szt.","value":49.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-do-poziomowania-plytek-w-wiaderku-klipsy-fuga-1-5-mm-plytki-3-16-mm-300-sztuk-kliny-100-sztuk-hardy
  {"store":"bricomarche","sku":"zestaw-do-poziomowania-plytek-w-wiaderku-klipsy-fuga-1-5-mm-plytki-3-16-mm-300-sztuk-kliny-100-sztuk-hardy","sourceUrl":"https://www.bricomarche.pl/zestaw-do-poziomowania-plytek-w-wiaderku-klipsy-fuga-1-5-mm-plytki-3-16-mm-300-sztuk-kliny-100-sztuk-hardy","currency":"PLN","unit":"szt.","value":159,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-do-poziomowania-plytek-w-wiaderku-klipsy-fuga-1-mm-plytki-3-16-mm-100-sztuk-kliny-50-sztuk-hardy
  {"store":"bricomarche","sku":"zestaw-do-poziomowania-plytek-w-wiaderku-klipsy-fuga-1-mm-plytki-3-16-mm-100-sztuk-kliny-50-sztuk-hardy","sourceUrl":"https://www.bricomarche.pl/zestaw-do-poziomowania-plytek-w-wiaderku-klipsy-fuga-1-mm-plytki-3-16-mm-100-sztuk-kliny-50-sztuk-hardy","currency":"PLN","unit":"szt.","value":49.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-do-poziomowania-plytek-w-wiaderku-klipsy-fuga-1-mm-plytki-3-16-mm-300-sztuk-kliny-100-sztuk-hardy
  {"store":"bricomarche","sku":"zestaw-do-poziomowania-plytek-w-wiaderku-klipsy-fuga-1-mm-plytki-3-16-mm-300-sztuk-kliny-100-sztuk-hardy","sourceUrl":"https://www.bricomarche.pl/zestaw-do-poziomowania-plytek-w-wiaderku-klipsy-fuga-1-mm-plytki-3-16-mm-300-sztuk-kliny-100-sztuk-hardy","currency":"PLN","unit":"szt.","value":129,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-do-poziomowania-plytek-w-wiaderku-klipsy-fuga-2-mm-plytki-3-16-mm-100-sztuk-kliny-50-sztuk-hardy
  {"store":"bricomarche","sku":"zestaw-do-poziomowania-plytek-w-wiaderku-klipsy-fuga-2-mm-plytki-3-16-mm-100-sztuk-kliny-50-sztuk-hardy","sourceUrl":"https://www.bricomarche.pl/zestaw-do-poziomowania-plytek-w-wiaderku-klipsy-fuga-2-mm-plytki-3-16-mm-100-sztuk-kliny-50-sztuk-hardy","currency":"PLN","unit":"szt.","value":59.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-do-poziomowania-plytek-w-wiaderku-klipsy-fuga-2-mm-plytki-3-16-mm-300-sztuk-kliny-100-sztuk-hardy
  {"store":"bricomarche","sku":"zestaw-do-poziomowania-plytek-w-wiaderku-klipsy-fuga-2-mm-plytki-3-16-mm-300-sztuk-kliny-100-sztuk-hardy","sourceUrl":"https://www.bricomarche.pl/zestaw-do-poziomowania-plytek-w-wiaderku-klipsy-fuga-2-mm-plytki-3-16-mm-300-sztuk-kliny-100-sztuk-hardy","currency":"PLN","unit":"szt.","value":159,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-do-poziomowania-plytek-w-wiaderku-klipsy-fuga-3-mm-plytki-3-16-mm-100-sztuk-kliny-50-sztuk-hardy
  {"store":"bricomarche","sku":"zestaw-do-poziomowania-plytek-w-wiaderku-klipsy-fuga-3-mm-plytki-3-16-mm-100-sztuk-kliny-50-sztuk-hardy","sourceUrl":"https://www.bricomarche.pl/zestaw-do-poziomowania-plytek-w-wiaderku-klipsy-fuga-3-mm-plytki-3-16-mm-100-sztuk-kliny-50-sztuk-hardy","currency":"PLN","unit":"szt.","value":45.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-do-poziomowania-plytek-w-wiaderku-klipsy-fuga-3-mm-plytki-3-16-mm-300-sztuk-kliny-100-sztuk-hardy
  {"store":"bricomarche","sku":"zestaw-do-poziomowania-plytek-w-wiaderku-klipsy-fuga-3-mm-plytki-3-16-mm-300-sztuk-kliny-100-sztuk-hardy","sourceUrl":"https://www.bricomarche.pl/zestaw-do-poziomowania-plytek-w-wiaderku-klipsy-fuga-3-mm-plytki-3-16-mm-300-sztuk-kliny-100-sztuk-hardy","currency":"PLN","unit":"szt.","value":109,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-lara-szafka-z-umywalka-como-60-szary
  {"store":"bricomarche","sku":"zestaw-lara-szafka-z-umywalka-como-60-szary","sourceUrl":"https://www.bricomarche.pl/zestaw-lara-szafka-z-umywalka-como-60-szary","currency":"PLN","unit":"szt.","value":747,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-natryskowy-uchwyt-punktowy-aton-chrom
  {"store":"bricomarche","sku":"zestaw-natryskowy-uchwyt-punktowy-aton-chrom","sourceUrl":"https://www.bricomarche.pl/zestaw-natryskowy-uchwyt-punktowy-aton-chrom","currency":"PLN","unit":"szt.","value":127,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-sati-cersania-40-biala-dsm-szafka-umywalka
  {"store":"bricomarche","sku":"zestaw-sati-cersania-40-biala-dsm-szafka-umywalka","sourceUrl":"https://www.bricomarche.pl/zestaw-sati-cersania-40-biala-dsm-szafka-umywalka","currency":"PLN","unit":"szt.","value":357,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-sati-cersania-60-biala-dsm-szafka-umyw
  {"store":"bricomarche","sku":"zestaw-sati-cersania-60-biala-dsm-szafka-umyw","sourceUrl":"https://www.bricomarche.pl/zestaw-sati-cersania-60-biala-dsm-szafka-umyw","currency":"PLN","unit":"szt.","value":439,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-szafka-z-umywalka-gaja-d60-bialy-nielakierowany
  {"store":"bricomarche","sku":"zestaw-szafka-z-umywalka-gaja-d60-bialy-nielakierowany","sourceUrl":"https://www.bricomarche.pl/zestaw-szafka-z-umywalka-gaja-d60-bialy-nielakierowany","currency":"PLN","unit":"szt.","value":449,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-szafka-z-umywalka-iga-60-cm-biala
  {"store":"bricomarche","sku":"zestaw-szafka-z-umywalka-iga-60-cm-biala","sourceUrl":"https://www.bricomarche.pl/zestaw-szafka-z-umywalka-iga-60-cm-biala","currency":"PLN","unit":"szt.","value":579,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-venus-szafka-z-umywalka-65-bialy-defra
  {"store":"bricomarche","sku":"zestaw-venus-szafka-z-umywalka-65-bialy-defra","sourceUrl":"https://www.bricomarche.pl/zestaw-venus-szafka-z-umywalka-65-bialy-defra","currency":"PLN","unit":"szt.","value":375,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-wkretarka-latarka-torba-nutool
  {"store":"bricomarche","sku":"zestaw-wkretarka-latarka-torba-nutool","sourceUrl":"https://www.bricomarche.pl/zestaw-wkretarka-latarka-torba-nutool","currency":"PLN","unit":"szt.","value":317,"fetchedAt":"2027-01-01"},
];
