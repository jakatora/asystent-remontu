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
  // source: https://www.bricomarche.pl/bateria-umywalkowa-dokos-biala-chrom-invena
  {"store":"bricomarche","sku":"bateria-umywalkowa-dokos-biala-chrom-invena","sourceUrl":"https://www.bricomarche.pl/bateria-umywalkowa-dokos-biala-chrom-invena","currency":"PLN","unit":"szt.","value":199,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-umywalkowa-stojaca-classica-chrom-ferro
  {"store":"bricomarche","sku":"bateria-umywalkowa-stojaca-classica-chrom-ferro","sourceUrl":"https://www.bricomarche.pl/bateria-umywalkowa-stojaca-classica-chrom-ferro","currency":"PLN","unit":"szt.","value":69.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-umywalkowa-stojaca-czarna-noia-bez-korka-chrom-kuchinox
  {"store":"bricomarche","sku":"bateria-umywalkowa-stojaca-czarna-noia-bez-korka-chrom-kuchinox","sourceUrl":"https://www.bricomarche.pl/bateria-umywalkowa-stojaca-czarna-noia-bez-korka-chrom-kuchinox","currency":"PLN","unit":"szt.","value":79.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-umywalkowa-sztorcowa-omikron-srebrna
  {"store":"bricomarche","sku":"bateria-umywalkowa-sztorcowa-omikron-srebrna","sourceUrl":"https://www.bricomarche.pl/bateria-umywalkowa-sztorcowa-omikron-srebrna","currency":"PLN","unit":"szt.","value":74.99,"fetchedAt":"2027-01-01"},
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
  // source: https://www.bricomarche.pl/lustro-arsena-z-polka-biale-mont
  {"store":"bricomarche","sku":"lustro-arsena-z-polka-biale-mont","sourceUrl":"https://www.bricomarche.pl/lustro-arsena-z-polka-biale-mont","currency":"PLN","unit":"szt.","value":199,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/maskownica-knauf-g-k-do-rur-u100-250-x-150-x-2000
  {"store":"bricomarche","sku":"maskownica-knauf-g-k-do-rur-u100-250-x-150-x-2000","sourceUrl":"https://www.bricomarche.pl/maskownica-knauf-g-k-do-rur-u100-250-x-150-x-2000","currency":"PLN","unit":"szt.","value":259,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/maskownica-knauf-g-k-do-rur-u50-150-x-100-x-2000
  {"store":"bricomarche","sku":"maskownica-knauf-g-k-do-rur-u50-150-x-100-x-2000","sourceUrl":"https://www.bricomarche.pl/maskownica-knauf-g-k-do-rur-u50-150-x-100-x-2000","currency":"PLN","unit":"szt.","value":187,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/maskownica-knauf-g-k-karnisza-50-x-200-x-2000
  {"store":"bricomarche","sku":"maskownica-knauf-g-k-karnisza-50-x-200-x-2000","sourceUrl":"https://www.bricomarche.pl/maskownica-knauf-g-k-karnisza-50-x-200-x-2000","currency":"PLN","unit":"szt.","value":175,"fetchedAt":"2027-01-01"},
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
  // source: https://www.bricomarche.pl/set-moduo-40-bialy-dsm-szafka-umywalka
  {"store":"bricomarche","sku":"set-moduo-40-bialy-dsm-szafka-umywalka","sourceUrl":"https://www.bricomarche.pl/set-moduo-40-bialy-dsm-szafka-umywalka","currency":"PLN","unit":"szt.","value":447,"fetchedAt":"2027-01-01"},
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
  // source: https://www.bricomarche.pl/szafka-modulowa-otwarta-moduo-20-dab-zmont
  {"store":"bricomarche","sku":"szafka-modulowa-otwarta-moduo-20-dab-zmont","sourceUrl":"https://www.bricomarche.pl/szafka-modulowa-otwarta-moduo-20-dab-zmont","currency":"PLN","unit":"szt.","value":275,"fetchedAt":"2027-01-01"},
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
  // source: https://www.bricomarche.pl/szafka-wiszaca-venus-a30-dsm-l-p-1d0s-biala
  {"store":"bricomarche","sku":"szafka-wiszaca-venus-a30-dsm-l-p-1d0s-biala","sourceUrl":"https://www.bricomarche.pl/szafka-wiszaca-venus-a30-dsm-l-p-1d0s-biala","currency":"PLN","unit":"szt.","value":157,"fetchedAt":"2027-01-01"},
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
  // source: https://www.bricomarche.pl/zaprawa-klejowa-ff-450-5-kg-sopro
  {"store":"bricomarche","sku":"zaprawa-klejowa-ff-450-5-kg-sopro","sourceUrl":"https://www.bricomarche.pl/zaprawa-klejowa-ff-450-5-kg-sopro","currency":"PLN","unit":"szt.","value":26.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zaprawa-klejowa-uelastyczniona-22-5-kg-atlas
  {"store":"bricomarche","sku":"zaprawa-klejowa-uelastyczniona-22-5-kg-atlas","sourceUrl":"https://www.bricomarche.pl/zaprawa-klejowa-uelastyczniona-22-5-kg-atlas","currency":"PLN","unit":"szt.","value":32.97,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-664-elisa-gracja-ontario-50-biala-dsm-szafka-umywalka
  {"store":"bricomarche","sku":"zestaw-664-elisa-gracja-ontario-50-biala-dsm-szafka-umywalka","sourceUrl":"https://www.bricomarche.pl/zestaw-664-elisa-gracja-ontario-50-biala-dsm-szafka-umywalka","currency":"PLN","unit":"szt.","value":559,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-bianco-cersania-60-biala-new-dsm-szafka-umywalka
  {"store":"bricomarche","sku":"zestaw-bianco-cersania-60-biala-new-dsm-szafka-umywalka","sourceUrl":"https://www.bricomarche.pl/zestaw-bianco-cersania-60-biala-new-dsm-szafka-umywalka","currency":"PLN","unit":"szt.","value":817,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-claso-carina-szafka-z-umywalka-50-bialy-dsm
  {"store":"bricomarche","sku":"zestaw-claso-carina-szafka-z-umywalka-50-bialy-dsm","sourceUrl":"https://www.bricomarche.pl/zestaw-claso-carina-szafka-z-umywalka-50-bialy-dsm","currency":"PLN","unit":"szt.","value":427,"fetchedAt":"2027-01-01"},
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
