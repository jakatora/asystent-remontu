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
const batch0: readonly ShopPrice[] = [
  // source: https://www.bricomarche.pl/agregat-hvlp-do-malowania-natryskowego-700-w-1-l-ded7413
  {"store":"bricomarche","sku":"agregat-hvlp-do-malowania-natryskowego-700-w-1-l-ded7413","sourceUrl":"https://www.bricomarche.pl/agregat-hvlp-do-malowania-natryskowego-700-w-1-l-ded7413","currency":"PLN","unit":"szt.","value":387,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/akumulator-20-v-2-0-ah-kaltmann-brushless
  {"store":"bricomarche","sku":"akumulator-20-v-2-0-ah-kaltmann-brushless","sourceUrl":"https://www.bricomarche.pl/akumulator-20-v-2-0-ah-kaltmann-brushless","currency":"PLN","unit":"szt.","value":127,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/akumulator-do-elektronarzedzi-18-v-li-ion-3-ah-yato
  {"store":"bricomarche","sku":"akumulator-do-elektronarzedzi-18-v-li-ion-3-ah-yato","sourceUrl":"https://www.bricomarche.pl/akumulator-do-elektronarzedzi-18-v-li-ion-3-ah-yato","currency":"PLN","unit":"szt.","value":99.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/akumulator-do-elektronarzedzi-18-v-li-ion-4-ah-yato
  {"store":"bricomarche","sku":"akumulator-do-elektronarzedzi-18-v-li-ion-4-ah-yato","sourceUrl":"https://www.bricomarche.pl/akumulator-do-elektronarzedzi-18-v-li-ion-4-ah-yato","currency":"PLN","unit":"szt.","value":119,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/akumulator-do-elektronarzedzi-18-v-li-ion-6-ah-yato
  {"store":"bricomarche","sku":"akumulator-do-elektronarzedzi-18-v-li-ion-6-ah-yato","sourceUrl":"https://www.bricomarche.pl/akumulator-do-elektronarzedzi-18-v-li-ion-6-ah-yato","currency":"PLN","unit":"szt.","value":147,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/akumulator-do-elektronarzedzi-6-0-ah-18-v-hogert
  {"store":"bricomarche","sku":"akumulator-do-elektronarzedzi-6-0-ah-18-v-hogert","sourceUrl":"https://www.bricomarche.pl/akumulator-do-elektronarzedzi-6-0-ah-18-v-hogert","currency":"PLN","unit":"szt.","value":227,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/akumulator-power-x-change-18-v-2-x-4-ah-einhell
  {"store":"bricomarche","sku":"akumulator-power-x-change-18-v-2-x-4-ah-einhell","sourceUrl":"https://www.bricomarche.pl/akumulator-power-x-change-18-v-2-x-4-ah-einhell","currency":"PLN","unit":"szt.","value":317,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/akumulator-power-x-change-18-v-2-x-5-2-ah-plus-einhell
  {"store":"bricomarche","sku":"akumulator-power-x-change-18-v-2-x-5-2-ah-plus-einhell","sourceUrl":"https://www.bricomarche.pl/akumulator-power-x-change-18-v-2-x-5-2-ah-plus-einhell","currency":"PLN","unit":"szt.","value":517,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/akumulator-power-x-change-18-v-3-ah-sealed-plus-einhell
  {"store":"bricomarche","sku":"akumulator-power-x-change-18-v-3-ah-sealed-plus-einhell","sourceUrl":"https://www.bricomarche.pl/akumulator-power-x-change-18-v-3-ah-sealed-plus-einhell","currency":"PLN","unit":"szt.","value":229,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/akumulator-power-x-change-18-v-4-ah-sealed-plus-einhell
  {"store":"bricomarche","sku":"akumulator-power-x-change-18-v-4-ah-sealed-plus-einhell","sourceUrl":"https://www.bricomarche.pl/akumulator-power-x-change-18-v-4-ah-sealed-plus-einhell","currency":"PLN","unit":"szt.","value":227,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/akumulator-power-x-change-18-v-multi-ah-5-8-ah-plus-einhell
  {"store":"bricomarche","sku":"akumulator-power-x-change-18-v-multi-ah-5-8-ah-plus-einhell","sourceUrl":"https://www.bricomarche.pl/akumulator-power-x-change-18-v-multi-ah-5-8-ah-plus-einhell","currency":"PLN","unit":"szt.","value":517,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/akumulatorowa-szlifierka-katowa-kaltmann-titanium
  {"store":"bricomarche","sku":"akumulatorowa-szlifierka-katowa-kaltmann-titanium","sourceUrl":"https://www.bricomarche.pl/akumulatorowa-szlifierka-katowa-kaltmann-titanium","currency":"PLN","unit":"szt.","value":249,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/akumulatorowy-agregat-do-malowania-natryskowego-0-9-l-18-v
  {"store":"bricomarche","sku":"akumulatorowy-agregat-do-malowania-natryskowego-0-9-l-18-v","sourceUrl":"https://www.bricomarche.pl/akumulatorowy-agregat-do-malowania-natryskowego-0-9-l-18-v","currency":"PLN","unit":"szt.","value":299,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-bidetowa-sztorcowa-cersania-chrom
  {"store":"bricomarche","sku":"bateria-bidetowa-sztorcowa-cersania-chrom","sourceUrl":"https://www.bricomarche.pl/bateria-bidetowa-sztorcowa-cersania-chrom","currency":"PLN","unit":"szt.","value":217,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-bidetowa-sztorcowa-suaro-chrom
  {"store":"bricomarche","sku":"bateria-bidetowa-sztorcowa-suaro-chrom","sourceUrl":"https://www.bricomarche.pl/bateria-bidetowa-sztorcowa-suaro-chrom","currency":"PLN","unit":"szt.","value":319,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-boro-chromowana-umywalkowa-stojaca
  {"store":"bricomarche","sku":"bateria-boro-chromowana-umywalkowa-stojaca","sourceUrl":"https://www.bricomarche.pl/bateria-boro-chromowana-umywalkowa-stojaca","currency":"PLN","unit":"szt.","value":139,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-jednouchwytowa-prysznicowa-swift-35-mm-srebrny-grohe
  {"store":"bricomarche","sku":"bateria-jednouchwytowa-prysznicowa-swift-35-mm-srebrny-grohe","sourceUrl":"https://www.bricomarche.pl/bateria-jednouchwytowa-prysznicowa-swift-35-mm-srebrny-grohe","currency":"PLN","unit":"szt.","value":257,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-jednouchwytowa-wannowa-swift-35-mm-srebrny-grohe
  {"store":"bricomarche","sku":"bateria-jednouchwytowa-wannowa-swift-35-mm-srebrny-grohe","sourceUrl":"https://www.bricomarche.pl/bateria-jednouchwytowa-wannowa-swift-35-mm-srebrny-grohe","currency":"PLN","unit":"szt.","value":327,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-kuchenna-stojaca-fitness-nero-z-elastyczna-wylewka-ferro
  {"store":"bricomarche","sku":"bateria-kuchenna-stojaca-fitness-nero-z-elastyczna-wylewka-ferro","sourceUrl":"https://www.bricomarche.pl/bateria-kuchenna-stojaca-fitness-nero-z-elastyczna-wylewka-ferro","currency":"PLN","unit":"szt.","value":179,"fetchedAt":"2027-01-01"},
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
  // source: https://www.bricomarche.pl/bateria-zlewozmywakowa-limanero-35-mm-deante
  {"store":"bricomarche","sku":"bateria-zlewozmywakowa-limanero-35-mm-deante","sourceUrl":"https://www.bricomarche.pl/bateria-zlewozmywakowa-limanero-35-mm-deante","currency":"PLN","unit":"szt.","value":239,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-zlewozmywakowa-scienna-lapis
  {"store":"bricomarche","sku":"bateria-zlewozmywakowa-scienna-lapis","sourceUrl":"https://www.bricomarche.pl/bateria-zlewozmywakowa-scienna-lapis","currency":"PLN","unit":"szt.","value":89.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-zlewozmywakowa-selva-stojaca-z-elastyczna-2-funkcyjna-wylewka-bez
  {"store":"bricomarche","sku":"bateria-zlewozmywakowa-selva-stojaca-z-elastyczna-2-funkcyjna-wylewka-bez","sourceUrl":"https://www.bricomarche.pl/bateria-zlewozmywakowa-selva-stojaca-z-elastyczna-2-funkcyjna-wylewka-bez","currency":"PLN","unit":"szt.","value":109,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-zlewozmywakowa-selva-stojaca-z-elastyczna-2-funkcyjna-wylewka-czarny
  {"store":"bricomarche","sku":"bateria-zlewozmywakowa-selva-stojaca-z-elastyczna-2-funkcyjna-wylewka-czarny","sourceUrl":"https://www.bricomarche.pl/bateria-zlewozmywakowa-selva-stojaca-z-elastyczna-2-funkcyjna-wylewka-czarny","currency":"PLN","unit":"szt.","value":109,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-zlewozmywakowa-sztorcowa-lapis
  {"store":"bricomarche","sku":"bateria-zlewozmywakowa-sztorcowa-lapis","sourceUrl":"https://www.bricomarche.pl/bateria-zlewozmywakowa-sztorcowa-lapis","currency":"PLN","unit":"szt.","value":43.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-zlewozmywakowa-sztorcowa-omikron-srebrna
  {"store":"bricomarche","sku":"bateria-zlewozmywakowa-sztorcowa-omikron-srebrna","sourceUrl":"https://www.bricomarche.pl/bateria-zlewozmywakowa-sztorcowa-omikron-srebrna","currency":"PLN","unit":"szt.","value":76.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bateria-zlewozmywakowa-z-filtrem-magic-czarna-invena
  {"store":"bricomarche","sku":"bateria-zlewozmywakowa-z-filtrem-magic-czarna-invena","sourceUrl":"https://www.bricomarche.pl/bateria-zlewozmywakowa-z-filtrem-magic-czarna-invena","currency":"PLN","unit":"szt.","value":449,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bezszczotkowa-mlotowiertarka-20-v-z-akumulatorem-4-0-ah-i-ladowarka-kaltmann-titanium
  {"store":"bricomarche","sku":"bezszczotkowa-mlotowiertarka-20-v-z-akumulatorem-4-0-ah-i-ladowarka-kaltmann-titanium","sourceUrl":"https://www.bricomarche.pl/bezszczotkowa-mlotowiertarka-20-v-z-akumulatorem-4-0-ah-i-ladowarka-kaltmann-titanium","currency":"PLN","unit":"szt.","value":847,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bezszczotkowa-mlotowiertarka-akumulatorowa-4-funkcyjna-20-v-kaltmann-titanium
  {"store":"bricomarche","sku":"bezszczotkowa-mlotowiertarka-akumulatorowa-4-funkcyjna-20-v-kaltmann-titanium","sourceUrl":"https://www.bricomarche.pl/bezszczotkowa-mlotowiertarka-akumulatorowa-4-funkcyjna-20-v-kaltmann-titanium","currency":"PLN","unit":"szt.","value":549,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bezszczotkowa-mlotowiertarka-akumulatorowa-z-funkcja-podkuwania-18-v-hogert
  {"store":"bricomarche","sku":"bezszczotkowa-mlotowiertarka-akumulatorowa-z-funkcja-podkuwania-18-v-hogert","sourceUrl":"https://www.bricomarche.pl/bezszczotkowa-mlotowiertarka-akumulatorowa-z-funkcja-podkuwania-18-v-hogert","currency":"PLN","unit":"szt.","value":979,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bezszczotkowa-pilarka-szablasta-akumulatorowa-18-v-hogert
  {"store":"bricomarche","sku":"bezszczotkowa-pilarka-szablasta-akumulatorowa-18-v-hogert","sourceUrl":"https://www.bricomarche.pl/bezszczotkowa-pilarka-szablasta-akumulatorowa-18-v-hogert","currency":"PLN","unit":"szt.","value":659,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bezszczotkowa-udarowa-wiertarko-wkretarka-akumulatorowa-20-v-kaltmann-titanium
  {"store":"bricomarche","sku":"bezszczotkowa-udarowa-wiertarko-wkretarka-akumulatorowa-20-v-kaltmann-titanium","sourceUrl":"https://www.bricomarche.pl/bezszczotkowa-udarowa-wiertarko-wkretarka-akumulatorowa-20-v-kaltmann-titanium","currency":"PLN","unit":"szt.","value":319,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bezszczotkowa-wiertarko-wkretarka-akumulatorowa-80-nm-18-v-hogert
  {"store":"bricomarche","sku":"bezszczotkowa-wiertarko-wkretarka-akumulatorowa-80-nm-18-v-hogert","sourceUrl":"https://www.bricomarche.pl/bezszczotkowa-wiertarko-wkretarka-akumulatorowa-80-nm-18-v-hogert","currency":"PLN","unit":"szt.","value":499,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bezszczotkowa-wiertarko-wkretarka-udarowa-akumulatorowa-80-nm-18-v-hogert
  {"store":"bricomarche","sku":"bezszczotkowa-wiertarko-wkretarka-udarowa-akumulatorowa-80-nm-18-v-hogert","sourceUrl":"https://www.bricomarche.pl/bezszczotkowa-wiertarko-wkretarka-udarowa-akumulatorowa-80-nm-18-v-hogert","currency":"PLN","unit":"szt.","value":599,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bidet-zawieszany-moduo-box
  {"store":"bricomarche","sku":"bidet-zawieszany-moduo-box","sourceUrl":"https://www.bricomarche.pl/bidet-zawieszany-moduo-box","currency":"PLN","unit":"szt.","value":699,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bidet-zawieszany-um-city-oval-box
  {"store":"bricomarche","sku":"bidet-zawieszany-um-city-oval-box","sourceUrl":"https://www.bricomarche.pl/bidet-zawieszany-um-city-oval-box","currency":"PLN","unit":"szt.","value":897,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bit-koncowka-magnetyczna-1-4-10-mm-faster-tools
  {"store":"bricomarche","sku":"bit-koncowka-magnetyczna-1-4-10-mm-faster-tools","sourceUrl":"https://www.bricomarche.pl/bit-koncowka-magnetyczna-1-4-10-mm-faster-tools","currency":"PLN","unit":"szt.","value":2.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bit-koncowka-magnetyczna-1-4-8-mm-faster-tools
  {"store":"bricomarche","sku":"bit-koncowka-magnetyczna-1-4-8-mm-faster-tools","sourceUrl":"https://www.bricomarche.pl/bit-koncowka-magnetyczna-1-4-8-mm-faster-tools","currency":"PLN","unit":"szt.","value":2.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bity-udarowe-hex6-x-25-mm-2-szt-graphite
  {"store":"bricomarche","sku":"bity-udarowe-hex6-x-25-mm-2-szt-graphite","sourceUrl":"https://www.bricomarche.pl/bity-udarowe-hex6-x-25-mm-2-szt-graphite","currency":"PLN","unit":"szt.","value":6.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bity-udarowe-ph3-x-50-mm-2-szt-graphite
  {"store":"bricomarche","sku":"bity-udarowe-ph3-x-50-mm-2-szt-graphite","sourceUrl":"https://www.bricomarche.pl/bity-udarowe-ph3-x-50-mm-2-szt-graphite","currency":"PLN","unit":"szt.","value":8.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bity-udarowe-pz2-x-25-mm-20-szt-graphite
  {"store":"bricomarche","sku":"bity-udarowe-pz2-x-25-mm-20-szt-graphite","sourceUrl":"https://www.bricomarche.pl/bity-udarowe-pz2-x-25-mm-20-szt-graphite","currency":"PLN","unit":"szt.","value":35.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bity-udarowe-pz3-x-25-mm-20-szt-graphite
  {"store":"bricomarche","sku":"bity-udarowe-pz3-x-25-mm-20-szt-graphite","sourceUrl":"https://www.bricomarche.pl/bity-udarowe-pz3-x-25-mm-20-szt-graphite","currency":"PLN","unit":"szt.","value":32.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/blachowkret-4-8-x-25-mm-leb-walcowy-ocynk-suki-2
  {"store":"bricomarche","sku":"blachowkret-4-8-x-25-mm-leb-walcowy-ocynk-suki-2","sourceUrl":"https://www.bricomarche.pl/blachowkret-4-8-x-25-mm-leb-walcowy-ocynk-suki-2","currency":"PLN","unit":"opak.","value":3.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/blat-alhambra-3050-x-600-x-38-mm-u2r5-juan
  {"store":"bricomarche","sku":"blat-alhambra-3050-x-600-x-38-mm-u2r5-juan","sourceUrl":"https://www.bricomarche.pl/blat-alhambra-3050-x-600-x-38-mm-u2r5-juan","currency":"PLN","unit":"szt.","value":367,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/blat-amber-3050-x-600-x-38-mm-u2r5-juan
  {"store":"bricomarche","sku":"blat-amber-3050-x-600-x-38-mm-u2r5-juan","sourceUrl":"https://www.bricomarche.pl/blat-amber-3050-x-600-x-38-mm-u2r5-juan","currency":"PLN","unit":"szt.","value":399,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/blat-andromeda-czarna-3050-x-600-x-38-mm-u2r5-juan
  {"store":"bricomarche","sku":"blat-andromeda-czarna-3050-x-600-x-38-mm-u2r5-juan","sourceUrl":"https://www.bricomarche.pl/blat-andromeda-czarna-3050-x-600-x-38-mm-u2r5-juan","currency":"PLN","unit":"szt.","value":459,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/blat-beton-elemental-3050-x-600-x-38-mm-u2r5-juan
  {"store":"bricomarche","sku":"blat-beton-elemental-3050-x-600-x-38-mm-u2r5-juan","sourceUrl":"https://www.bricomarche.pl/blat-beton-elemental-3050-x-600-x-38-mm-u2r5-juan","currency":"PLN","unit":"szt.","value":467,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/blat-beton-santuro-3050-x-600-x-38-mm-u2r5-juan
  {"store":"bricomarche","sku":"blat-beton-santuro-3050-x-600-x-38-mm-u2r5-juan","sourceUrl":"https://www.bricomarche.pl/blat-beton-santuro-3050-x-600-x-38-mm-u2r5-juan","currency":"PLN","unit":"szt.","value":379,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/blat-bialy-3050-x-600-x-28-mm-lr14-w-juan
  {"store":"bricomarche","sku":"blat-bialy-3050-x-600-x-28-mm-lr14-w-juan","sourceUrl":"https://www.bricomarche.pl/blat-bialy-3050-x-600-x-28-mm-lr14-w-juan","currency":"PLN","unit":"szt.","value":274.47,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/blat-dab-arlington-3050-x-600-x-38-mm-u2r5-juan
  {"store":"bricomarche","sku":"blat-dab-arlington-3050-x-600-x-38-mm-u2r5-juan","sourceUrl":"https://www.bricomarche.pl/blat-dab-arlington-3050-x-600-x-38-mm-u2r5-juan","currency":"PLN","unit":"szt.","value":359.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/blat-dab-craft-k003n-pr-3050-x-600-x-38-mm-u2r5-juan
  {"store":"bricomarche","sku":"blat-dab-craft-k003n-pr-3050-x-600-x-38-mm-u2r5-juan","sourceUrl":"https://www.bricomarche.pl/blat-dab-craft-k003n-pr-3050-x-600-x-38-mm-u2r5-juan","currency":"PLN","unit":"szt.","value":367,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/blat-dab-dziki-3050-x-600-x-38-mm-u2r5-juan
  {"store":"bricomarche","sku":"blat-dab-dziki-3050-x-600-x-38-mm-u2r5-juan","sourceUrl":"https://www.bricomarche.pl/blat-dab-dziki-3050-x-600-x-38-mm-u2r5-juan","currency":"PLN","unit":"szt.","value":377,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/blat-granit-czarny-3050-x-600-x-38-mm-u2r5-juan
  {"store":"bricomarche","sku":"blat-granit-czarny-3050-x-600-x-38-mm-u2r5-juan","sourceUrl":"https://www.bricomarche.pl/blat-granit-czarny-3050-x-600-x-38-mm-u2r5-juan","currency":"PLN","unit":"szt.","value":358.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/blat-granit-miodowy-3050-x-600-x-28-mm-lr14-w-juan
  {"store":"bricomarche","sku":"blat-granit-miodowy-3050-x-600-x-28-mm-lr14-w-juan","sourceUrl":"https://www.bricomarche.pl/blat-granit-miodowy-3050-x-600-x-28-mm-lr14-w-juan","currency":"PLN","unit":"szt.","value":298.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/blat-hikora-naturalna-3050-x-600-x-38-mm-u2r5-juan
  {"store":"bricomarche","sku":"blat-hikora-naturalna-3050-x-600-x-38-mm-u2r5-juan","sourceUrl":"https://www.bricomarche.pl/blat-hikora-naturalna-3050-x-600-x-38-mm-u2r5-juan","currency":"PLN","unit":"szt.","value":369,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/blat-lazienkowy-moduo-120-dab
  {"store":"bricomarche","sku":"blat-lazienkowy-moduo-120-dab","sourceUrl":"https://www.bricomarche.pl/blat-lazienkowy-moduo-120-dab","currency":"PLN","unit":"szt.","value":227,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/blat-lazienkowy-moduo-140-dab
  {"store":"bricomarche","sku":"blat-lazienkowy-moduo-140-dab","sourceUrl":"https://www.bricomarche.pl/blat-lazienkowy-moduo-140-dab","currency":"PLN","unit":"szt.","value":227,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/blat-lazienkowy-moduo-60-dab
  {"store":"bricomarche","sku":"blat-lazienkowy-moduo-60-dab","sourceUrl":"https://www.bricomarche.pl/blat-lazienkowy-moduo-60-dab","currency":"PLN","unit":"szt.","value":127,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/blat-lazienkowy-moduo-80-dab-cersanit
  {"store":"bricomarche","sku":"blat-lazienkowy-moduo-80-dab-cersanit","sourceUrl":"https://www.bricomarche.pl/blat-lazienkowy-moduo-80-dab-cersanit","currency":"PLN","unit":"szt.","value":167,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/blat-pietra-3050-x-600-x-38-mm-u2r5-juan
  {"store":"bricomarche","sku":"blat-pietra-3050-x-600-x-38-mm-u2r5-juan","sourceUrl":"https://www.bricomarche.pl/blat-pietra-3050-x-600-x-38-mm-u2r5-juan","currency":"PLN","unit":"szt.","value":327,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/blat-salamanca-3050-x-600-x-28-mm-lr14-w-juan
  {"store":"bricomarche","sku":"blat-salamanca-3050-x-600-x-28-mm-lr14-w-juan","sourceUrl":"https://www.bricomarche.pl/blat-salamanca-3050-x-600-x-28-mm-lr14-w-juan","currency":"PLN","unit":"szt.","value":316.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/blat-skyfall-3050-x-600-x-38-mm-u2r5-juan
  {"store":"bricomarche","sku":"blat-skyfall-3050-x-600-x-38-mm-u2r5-juan","sourceUrl":"https://www.bricomarche.pl/blat-skyfall-3050-x-600-x-38-mm-u2r5-juan","currency":"PLN","unit":"szt.","value":349,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/blat-snowland-3050-x-600-x-38-mm-u2r5-juan
  {"store":"bricomarche","sku":"blat-snowland-3050-x-600-x-38-mm-u2r5-juan","sourceUrl":"https://www.bricomarche.pl/blat-snowland-3050-x-600-x-38-mm-u2r5-juan","currency":"PLN","unit":"szt.","value":367,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/bloker-wilgoci-2-5-kg-ultrament
  {"store":"bricomarche","sku":"bloker-wilgoci-2-5-kg-ultrament","sourceUrl":"https://www.bricomarche.pl/bloker-wilgoci-2-5-kg-ultrament","currency":"PLN","unit":"szt.","value":197,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/brzeszczot-300-mm-plaski-wolframowy
  {"store":"bricomarche","sku":"brzeszczot-300-mm-plaski-wolframowy","sourceUrl":"https://www.bricomarche.pl/brzeszczot-300-mm-plaski-wolframowy","currency":"PLN","unit":"szt.","value":12.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/dedra-064a2-wkretak-elektrotechniczny-plaski-4-mm
  {"store":"bricomarche","sku":"dedra-064a2-wkretak-elektrotechniczny-plaski-4-mm","sourceUrl":"https://www.bricomarche.pl/dedra-064a2-wkretak-elektrotechniczny-plaski-4-mm","currency":"PLN","unit":"szt.","value":5.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/dedra-064a3-wkretak-elektrotechniczny-plaski-5-5mm
  {"store":"bricomarche","sku":"dedra-064a3-wkretak-elektrotechniczny-plaski-5-5mm","sourceUrl":"https://www.bricomarche.pl/dedra-064a3-wkretak-elektrotechniczny-plaski-5-5mm","currency":"PLN","unit":"szt.","value":6.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/dedra-064a4-wkretak-elektrotechniczny-plaski-6-5mm
  {"store":"bricomarche","sku":"dedra-064a4-wkretak-elektrotechniczny-plaski-6-5mm","sourceUrl":"https://www.bricomarche.pl/dedra-064a4-wkretak-elektrotechniczny-plaski-6-5mm","currency":"PLN","unit":"szt.","value":8.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/dedra-064a5-wkretak-elektrotechniczny-plaski-8-mm
  {"store":"bricomarche","sku":"dedra-064a5-wkretak-elektrotechniczny-plaski-8-mm","sourceUrl":"https://www.bricomarche.pl/dedra-064a5-wkretak-elektrotechniczny-plaski-8-mm","currency":"PLN","unit":"szt.","value":12.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/dedra-064b1-wkretak-elektrotechniczny-krzyzowy-ph
  {"store":"bricomarche","sku":"dedra-064b1-wkretak-elektrotechniczny-krzyzowy-ph","sourceUrl":"https://www.bricomarche.pl/dedra-064b1-wkretak-elektrotechniczny-krzyzowy-ph","currency":"PLN","unit":"szt.","value":5.29,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/dedra-064b2-wkretak-elektrotechniczny-krzyzowy-ph
  {"store":"bricomarche","sku":"dedra-064b2-wkretak-elektrotechniczny-krzyzowy-ph","sourceUrl":"https://www.bricomarche.pl/dedra-064b2-wkretak-elektrotechniczny-krzyzowy-ph","currency":"PLN","unit":"szt.","value":6.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/dedra-064b3-wkretak-elektrotechniczny-krzyzowy-ph
  {"store":"bricomarche","sku":"dedra-064b3-wkretak-elektrotechniczny-krzyzowy-ph","sourceUrl":"https://www.bricomarche.pl/dedra-064b3-wkretak-elektrotechniczny-krzyzowy-ph","currency":"PLN","unit":"szt.","value":7.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/dedra-064b4-wkretak-elektrotechniczny-krzyzowy-ph
  {"store":"bricomarche","sku":"dedra-064b4-wkretak-elektrotechniczny-krzyzowy-ph","sourceUrl":"https://www.bricomarche.pl/dedra-064b4-wkretak-elektrotechniczny-krzyzowy-ph","currency":"PLN","unit":"szt.","value":12.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/deska-sedesowa-biala-kizomba
  {"store":"bricomarche","sku":"deska-sedesowa-biala-kizomba","sourceUrl":"https://www.bricomarche.pl/deska-sedesowa-biala-kizomba","currency":"PLN","unit":"szt.","value":109,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/deska-sedesowa-zumba-awd-interior
  {"store":"bricomarche","sku":"deska-sedesowa-zumba-awd-interior","sourceUrl":"https://www.bricomarche.pl/deska-sedesowa-zumba-awd-interior","currency":"PLN","unit":"szt.","value":79.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/deska-wc-kuba-polipropylenowa
  {"store":"bricomarche","sku":"deska-wc-kuba-polipropylenowa","sourceUrl":"https://www.bricomarche.pl/deska-wc-kuba-polipropylenowa","currency":"PLN","unit":"szt.","value":27.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/deska-wc-wolnoopadajaca-duro-go-on
  {"store":"bricomarche","sku":"deska-wc-wolnoopadajaca-duro-go-on","sourceUrl":"https://www.bricomarche.pl/deska-wc-wolnoopadajaca-duro-go-on","currency":"PLN","unit":"szt.","value":59.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/deska-wc-wolnoopadajaca-polipropylenowa-go-on
  {"store":"bricomarche","sku":"deska-wc-wolnoopadajaca-polipropylenowa-go-on","sourceUrl":"https://www.bricomarche.pl/deska-wc-wolnoopadajaca-polipropylenowa-go-on","currency":"PLN","unit":"szt.","value":49.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/deszczownia-z-bateria-mieszaczowa-neo-joko-round
  {"store":"bricomarche","sku":"deszczownia-z-bateria-mieszaczowa-neo-joko-round","sourceUrl":"https://www.bricomarche.pl/deszczownia-z-bateria-mieszaczowa-neo-joko-round","currency":"PLN","unit":"szt.","value":279,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/deszczownia-z-bateria-mieszaczowa-neo-joko-square
  {"store":"bricomarche","sku":"deszczownia-z-bateria-mieszaczowa-neo-joko-square","sourceUrl":"https://www.bricomarche.pl/deszczownia-z-bateria-mieszaczowa-neo-joko-square","currency":"PLN","unit":"szt.","value":249,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/dluto-do-drewna-32-mm-proline
  {"store":"bricomarche","sku":"dluto-do-drewna-32-mm-proline","sourceUrl":"https://www.bricomarche.pl/dluto-do-drewna-32-mm-proline","currency":"PLN","unit":"szt.","value":37.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/dozownik-kuchenny-zestaw-3-el-bialy
  {"store":"bricomarche","sku":"dozownik-kuchenny-zestaw-3-el-bialy","sourceUrl":"https://www.bricomarche.pl/dozownik-kuchenny-zestaw-3-el-bialy","currency":"PLN","unit":"szt.","value":74.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/dozownik-kuchenny-zestaw-3-el-czarny
  {"store":"bricomarche","sku":"dozownik-kuchenny-zestaw-3-el-czarny","sourceUrl":"https://www.bricomarche.pl/dozownik-kuchenny-zestaw-3-el-czarny","currency":"PLN","unit":"szt.","value":59.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/dozownik-kuchenny-zestaw-3-el-lemon
  {"store":"bricomarche","sku":"dozownik-kuchenny-zestaw-3-el-lemon","sourceUrl":"https://www.bricomarche.pl/dozownik-kuchenny-zestaw-3-el-lemon","currency":"PLN","unit":"szt.","value":59.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/dozownik-kuchenny-zestaw-3-el-srebrny
  {"store":"bricomarche","sku":"dozownik-kuchenny-zestaw-3-el-srebrny","sourceUrl":"https://www.bricomarche.pl/dozownik-kuchenny-zestaw-3-el-srebrny","currency":"PLN","unit":"szt.","value":67.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/dozownik-kuchenny-zestaw-3-el-szary
  {"store":"bricomarche","sku":"dozownik-kuchenny-zestaw-3-el-szary","sourceUrl":"https://www.bricomarche.pl/dozownik-kuchenny-zestaw-3-el-szary","currency":"PLN","unit":"szt.","value":63.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/dozownik-kuchenny-zestaw-3-el-turkus
  {"store":"bricomarche","sku":"dozownik-kuchenny-zestaw-3-el-turkus","sourceUrl":"https://www.bricomarche.pl/dozownik-kuchenny-zestaw-3-el-turkus","currency":"PLN","unit":"szt.","value":59.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/dozownik-okragly-york-bialy-milo
  {"store":"bricomarche","sku":"dozownik-okragly-york-bialy-milo","sourceUrl":"https://www.bricomarche.pl/dozownik-okragly-york-bialy-milo","currency":"PLN","unit":"szt.","value":58.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/dozownik-okragly-york-czarny-milo
  {"store":"bricomarche","sku":"dozownik-okragly-york-czarny-milo","sourceUrl":"https://www.bricomarche.pl/dozownik-okragly-york-czarny-milo","currency":"PLN","unit":"szt.","value":54.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/drzwi-przeciwpylowe-remontowe-wielorazowego-uzytku
  {"store":"bricomarche","sku":"drzwi-przeciwpylowe-remontowe-wielorazowego-uzytku","sourceUrl":"https://www.bricomarche.pl/drzwi-przeciwpylowe-remontowe-wielorazowego-uzytku","currency":"PLN","unit":"szt.","value":44.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/drzwi-przeciwpylowe-remontowe-z-tasma-wielorazowego-uzytku
  {"store":"bricomarche","sku":"drzwi-przeciwpylowe-remontowe-z-tasma-wielorazowego-uzytku","sourceUrl":"https://www.bricomarche.pl/drzwi-przeciwpylowe-remontowe-z-tasma-wielorazowego-uzytku","currency":"PLN","unit":"szt.","value":54.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/dywan-sztuczna-trawa-serano-25-mm-100-x-200-cm
  {"store":"bricomarche","sku":"dywan-sztuczna-trawa-serano-25-mm-100-x-200-cm","sourceUrl":"https://www.bricomarche.pl/dywan-sztuczna-trawa-serano-25-mm-100-x-200-cm","currency":"PLN","unit":"szt.","value":109,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/dywan-sztuczna-trawa-serano-25-mm-100-x-300-cm
  {"store":"bricomarche","sku":"dywan-sztuczna-trawa-serano-25-mm-100-x-300-cm","sourceUrl":"https://www.bricomarche.pl/dywan-sztuczna-trawa-serano-25-mm-100-x-300-cm","currency":"PLN","unit":"szt.","value":169,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/elastyczna-zaprawa-klejaca-cm16-flexible-22-5-kg-ceresit
  {"store":"bricomarche","sku":"elastyczna-zaprawa-klejaca-cm16-flexible-22-5-kg-ceresit","sourceUrl":"https://www.bricomarche.pl/elastyczna-zaprawa-klejaca-cm16-flexible-22-5-kg-ceresit","currency":"PLN","unit":"szt.","value":53.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/elastyczna-zaprawa-klejaca-cm17-super-flexible-5-kg-ceresit
  {"store":"bricomarche","sku":"elastyczna-zaprawa-klejaca-cm17-super-flexible-5-kg-ceresit","sourceUrl":"https://www.bricomarche.pl/elastyczna-zaprawa-klejaca-cm17-super-flexible-5-kg-ceresit","currency":"PLN","unit":"szt.","value":36.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/emulsja-podkladowa-grunt-pg03-bialy-10-l-sentic
  {"store":"bricomarche","sku":"emulsja-podkladowa-grunt-pg03-bialy-10-l-sentic","sourceUrl":"https://www.bricomarche.pl/emulsja-podkladowa-grunt-pg03-bialy-10-l-sentic","currency":"PLN","unit":"opak.","value":99.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-akrylowa-absolute-white-3-l-dulux
  {"store":"bricomarche","sku":"farba-akrylowa-absolute-white-3-l-dulux","sourceUrl":"https://www.bricomarche.pl/farba-akrylowa-absolute-white-3-l-dulux","currency":"PLN","unit":"opak.","value":38.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-akrylowa-dulux-absolute-white-1-l-dulux
  {"store":"bricomarche","sku":"farba-akrylowa-dulux-absolute-white-1-l-dulux","sourceUrl":"https://www.bricomarche.pl/farba-akrylowa-dulux-absolute-white-1-l-dulux","currency":"PLN","unit":"opak.","value":12.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-akrylowa-dulux-absolute-white-5-l-dulux
  {"store":"bricomarche","sku":"farba-akrylowa-dulux-absolute-white-5-l-dulux","sourceUrl":"https://www.bricomarche.pl/farba-akrylowa-dulux-absolute-white-5-l-dulux","currency":"PLN","unit":"opak.","value":53.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-akrylowa-gruntujaca-beckers-designer-primer-3l
  {"store":"bricomarche","sku":"farba-akrylowa-gruntujaca-beckers-designer-primer-3l","sourceUrl":"https://www.bricomarche.pl/farba-akrylowa-gruntujaca-beckers-designer-primer-3l","currency":"PLN","unit":"opak.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-akrylowa-super-akryl-biala-10-l-nobiles
  {"store":"bricomarche","sku":"farba-akrylowa-super-akryl-biala-10-l-nobiles","sourceUrl":"https://www.bricomarche.pl/farba-akrylowa-super-akryl-biala-10-l-nobiles","currency":"PLN","unit":"opak.","value":117,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-do-wnetrz-super-biala-snieznobiala-10-l-dekoral
  {"store":"bricomarche","sku":"farba-do-wnetrz-super-biala-snieznobiala-10-l-dekoral","sourceUrl":"https://www.bricomarche.pl/farba-do-wnetrz-super-biala-snieznobiala-10-l-dekoral","currency":"PLN","unit":"opak.","value":79.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-dulux-easycare-kuchnia-i-lazienka-biala-1-l
  {"store":"bricomarche","sku":"farba-dulux-easycare-kuchnia-i-lazienka-biala-1-l","sourceUrl":"https://www.bricomarche.pl/farba-dulux-easycare-kuchnia-i-lazienka-biala-1-l","currency":"PLN","unit":"opak.","value":48.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-dulux-easycare-kuchnia-i-lazienka-biala-2-5-l
  {"store":"bricomarche","sku":"farba-dulux-easycare-kuchnia-i-lazienka-biala-2-5-l","sourceUrl":"https://www.bricomarche.pl/farba-dulux-easycare-kuchnia-i-lazienka-biala-2-5-l","currency":"PLN","unit":"opak.","value":107,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-dulux-easycare-kuchnia-i-lazienka-biala-5-l
  {"store":"bricomarche","sku":"farba-dulux-easycare-kuchnia-i-lazienka-biala-5-l","sourceUrl":"https://www.bricomarche.pl/farba-dulux-easycare-kuchnia-i-lazienka-biala-5-l","currency":"PLN","unit":"opak.","value":197,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-dulux-easycare-kuchnia-i-lazienka-finska-sauna-2-5-l
  {"store":"bricomarche","sku":"farba-dulux-easycare-kuchnia-i-lazienka-finska-sauna-2-5-l","sourceUrl":"https://www.bricomarche.pl/farba-dulux-easycare-kuchnia-i-lazienka-finska-sauna-2-5-l","currency":"PLN","unit":"opak.","value":107,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-dulux-idealny-sufit-9-l
  {"store":"bricomarche","sku":"farba-dulux-idealny-sufit-9-l","sourceUrl":"https://www.bricomarche.pl/farba-dulux-idealny-sufit-9-l","currency":"PLN","unit":"opak.","value":219,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-emulsyjna-eko-biala-10-l-sniezka
  {"store":"bricomarche","sku":"farba-emulsyjna-eko-biala-10-l-sniezka","sourceUrl":"https://www.bricomarche.pl/farba-emulsyjna-eko-biala-10-l-sniezka","currency":"PLN","unit":"opak.","value":87.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-emulsyjna-ultra-matt-lateksowa-biala-10-l-magnat
  {"store":"bricomarche","sku":"farba-emulsyjna-ultra-matt-lateksowa-biala-10-l-magnat","sourceUrl":"https://www.bricomarche.pl/farba-emulsyjna-ultra-matt-lateksowa-biala-10-l-magnat","currency":"PLN","unit":"opak.","value":159,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-gruntujaca-nobikor-czarny-1-l-nobiles
  {"store":"bricomarche","sku":"farba-gruntujaca-nobikor-czarny-1-l-nobiles","sourceUrl":"https://www.bricomarche.pl/farba-gruntujaca-nobikor-czarny-1-l-nobiles","currency":"PLN","unit":"opak.","value":44.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-gruntujaca-nobikor-czerwony-tlenkowy-0-5-l-nobiles
  {"store":"bricomarche","sku":"farba-gruntujaca-nobikor-czerwony-tlenkowy-0-5-l-nobiles","sourceUrl":"https://www.bricomarche.pl/farba-gruntujaca-nobikor-czerwony-tlenkowy-0-5-l-nobiles","currency":"PLN","unit":"opak.","value":24.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-gruntujaca-nobikor-czerwony-tlenkowy-1-l-nobiles
  {"store":"bricomarche","sku":"farba-gruntujaca-nobikor-czerwony-tlenkowy-1-l-nobiles","sourceUrl":"https://www.bricomarche.pl/farba-gruntujaca-nobikor-czerwony-tlenkowy-1-l-nobiles","currency":"PLN","unit":"opak.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-gruntujaca-nobikor-czerwony-tlenkowy-5-l-nobiles
  {"store":"bricomarche","sku":"farba-gruntujaca-nobikor-czerwony-tlenkowy-5-l-nobiles","sourceUrl":"https://www.bricomarche.pl/farba-gruntujaca-nobikor-czerwony-tlenkowy-5-l-nobiles","currency":"PLN","unit":"opak.","value":189,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-gruntujaca-nobikor-popielaty-0-5-l-nobiles
  {"store":"bricomarche","sku":"farba-gruntujaca-nobikor-popielaty-0-5-l-nobiles","sourceUrl":"https://www.bricomarche.pl/farba-gruntujaca-nobikor-popielaty-0-5-l-nobiles","currency":"PLN","unit":"opak.","value":24.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-gruntujaca-nobikor-popielaty-1-l-nobiles
  {"store":"bricomarche","sku":"farba-gruntujaca-nobikor-popielaty-1-l-nobiles","sourceUrl":"https://www.bricomarche.pl/farba-gruntujaca-nobikor-popielaty-1-l-nobiles","currency":"PLN","unit":"opak.","value":44.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-gruntujaca-nobikor-popielaty-5-l-nobiles
  {"store":"bricomarche","sku":"farba-gruntujaca-nobikor-popielaty-5-l-nobiles","sourceUrl":"https://www.bricomarche.pl/farba-gruntujaca-nobikor-popielaty-5-l-nobiles","currency":"PLN","unit":"opak.","value":199,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-lateksowa-easycare-plamoodporna-nieskazitelna-biel-9-l-dulux
  {"store":"bricomarche","sku":"farba-lateksowa-easycare-plamoodporna-nieskazitelna-biel-9-l-dulux","sourceUrl":"https://www.bricomarche.pl/farba-lateksowa-easycare-plamoodporna-nieskazitelna-biel-9-l-dulux","currency":"PLN","unit":"opak.","value":219,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-podkladowa-8-l-dulux
  {"store":"bricomarche","sku":"farba-podkladowa-8-l-dulux","sourceUrl":"https://www.bricomarche.pl/farba-podkladowa-8-l-dulux","currency":"PLN","unit":"szt.","value":89.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-podkladowa-beckers-designer-primer-10-l
  {"store":"bricomarche","sku":"farba-podkladowa-beckers-designer-primer-10-l","sourceUrl":"https://www.bricomarche.pl/farba-podkladowa-beckers-designer-primer-10-l","currency":"PLN","unit":"opak.","value":99.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-podkladowa-grunt-l-3-l-dekoral
  {"store":"bricomarche","sku":"farba-podkladowa-grunt-l-3-l-dekoral","sourceUrl":"https://www.bricomarche.pl/farba-podkladowa-grunt-l-3-l-dekoral","currency":"PLN","unit":"opak.","value":31.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/farba-podkladowa-grunt-l-5-l-dekoral
  {"store":"bricomarche","sku":"farba-podkladowa-grunt-l-5-l-dekoral","sourceUrl":"https://www.bricomarche.pl/farba-podkladowa-grunt-l-5-l-dekoral","currency":"PLN","unit":"opak.","value":49.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/filtr-farbiarski-3-sztuki
  {"store":"bricomarche","sku":"filtr-farbiarski-3-sztuki","sourceUrl":"https://www.bricomarche.pl/filtr-farbiarski-3-sztuki","currency":"PLN","unit":"szt.","value":20.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/firana-alicja-140-x-250-cm-przelotki-biala
  {"store":"bricomarche","sku":"firana-alicja-140-x-250-cm-przelotki-biala","sourceUrl":"https://www.bricomarche.pl/firana-alicja-140-x-250-cm-przelotki-biala","currency":"PLN","unit":"szt.","value":68.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/firana-astera-140-x-270-cm-tasma-bialy
  {"store":"bricomarche","sku":"firana-astera-140-x-270-cm-tasma-bialy","sourceUrl":"https://www.bricomarche.pl/firana-astera-140-x-270-cm-tasma-bialy","currency":"PLN","unit":"szt.","value":68.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/firana-belissa-300-x-170-cm-tasma-flex-bialy
  {"store":"bricomarche","sku":"firana-belissa-300-x-170-cm-tasma-flex-bialy","sourceUrl":"https://www.bricomarche.pl/firana-belissa-300-x-170-cm-tasma-flex-bialy","currency":"PLN","unit":"szt.","value":84.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/firana-cassie-300-x-150-cm-przelotki-bialo-zloty
  {"store":"bricomarche","sku":"firana-cassie-300-x-150-cm-przelotki-bialo-zloty","sourceUrl":"https://www.bricomarche.pl/firana-cassie-300-x-150-cm-przelotki-bialo-zloty","currency":"PLN","unit":"szt.","value":99.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/firana-esim-140-x-250-cm-przelotki-bialy
  {"store":"bricomarche","sku":"firana-esim-140-x-250-cm-przelotki-bialy","sourceUrl":"https://www.bricomarche.pl/firana-esim-140-x-250-cm-przelotki-bialy","currency":"PLN","unit":"szt.","value":42.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/firana-gotowa-na-przelotkach-rebecca-300-x-150-cm-bialy
  {"store":"bricomarche","sku":"firana-gotowa-na-przelotkach-rebecca-300-x-150-cm-bialy","sourceUrl":"https://www.bricomarche.pl/firana-gotowa-na-przelotkach-rebecca-300-x-150-cm-bialy","currency":"PLN","unit":"szt.","value":44.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/firana-gotowa-na-przelotkach-rebecca-350-x-250-cm-bialy
  {"store":"bricomarche","sku":"firana-gotowa-na-przelotkach-rebecca-350-x-250-cm-bialy","sourceUrl":"https://www.bricomarche.pl/firana-gotowa-na-przelotkach-rebecca-350-x-250-cm-bialy","currency":"PLN","unit":"szt.","value":74.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/firana-gotowa-na-tasmie-marszczacej-rebecca-350-x-250-cm-bialy
  {"store":"bricomarche","sku":"firana-gotowa-na-tasmie-marszczacej-rebecca-350-x-250-cm-bialy","sourceUrl":"https://www.bricomarche.pl/firana-gotowa-na-tasmie-marszczacej-rebecca-350-x-250-cm-bialy","currency":"PLN","unit":"szt.","value":74.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/firana-gotowa-z-tasma-rebecca-300-x-150-cm-bialy
  {"store":"bricomarche","sku":"firana-gotowa-z-tasma-rebecca-300-x-150-cm-bialy","sourceUrl":"https://www.bricomarche.pl/firana-gotowa-z-tasma-rebecca-300-x-150-cm-bialy","currency":"PLN","unit":"szt.","value":49.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/firana-rebecca-140-x-250-cm-przelotki-bialy
  {"store":"bricomarche","sku":"firana-rebecca-140-x-250-cm-przelotki-bialy","sourceUrl":"https://www.bricomarche.pl/firana-rebecca-140-x-250-cm-przelotki-bialy","currency":"PLN","unit":"szt.","value":34.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/firana-tonia-140-x-270-cm-tasma-flex-bialy
  {"store":"bricomarche","sku":"firana-tonia-140-x-270-cm-tasma-flex-bialy","sourceUrl":"https://www.bricomarche.pl/firana-tonia-140-x-270-cm-tasma-flex-bialy","currency":"PLN","unit":"szt.","value":51.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/folia-ochronna-na-zamek-120-x-220-cm
  {"store":"bricomarche","sku":"folia-ochronna-na-zamek-120-x-220-cm","sourceUrl":"https://www.bricomarche.pl/folia-ochronna-na-zamek-120-x-220-cm","currency":"PLN","unit":"szt.","value":61.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/folia-stretch-1-2-kg-transparentna-90-m
  {"store":"bricomarche","sku":"folia-stretch-1-2-kg-transparentna-90-m","sourceUrl":"https://www.bricomarche.pl/folia-stretch-1-2-kg-transparentna-90-m","currency":"PLN","unit":"szt.","value":24.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/folia-stretch-bezbarwna-80-m-x-50-cm
  {"store":"bricomarche","sku":"folia-stretch-bezbarwna-80-m-x-50-cm","sourceUrl":"https://www.bricomarche.pl/folia-stretch-bezbarwna-80-m-x-50-cm","currency":"PLN","unit":"szt.","value":29.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/folia-w-plynie-15-kg-primacol-professional
  {"store":"bricomarche","sku":"folia-w-plynie-15-kg-primacol-professional","sourceUrl":"https://www.bricomarche.pl/folia-w-plynie-15-kg-primacol-professional","currency":"PLN","unit":"szt.","value":299,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/folia-w-plynie-ceresit-cl-51-15-kg
  {"store":"bricomarche","sku":"folia-w-plynie-ceresit-cl-51-15-kg","sourceUrl":"https://www.bricomarche.pl/folia-w-plynie-ceresit-cl-51-15-kg","currency":"PLN","unit":"opak.","value":299,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/folia-w-plynie-ceresit-cl-51-2-kg
  {"store":"bricomarche","sku":"folia-w-plynie-ceresit-cl-51-2-kg","sourceUrl":"https://www.bricomarche.pl/folia-w-plynie-ceresit-cl-51-2-kg","currency":"PLN","unit":"opak.","value":68.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/folia-w-plynie-ceresit-cl-51-5-kg
  {"store":"bricomarche","sku":"folia-w-plynie-ceresit-cl-51-5-kg","sourceUrl":"https://www.bricomarche.pl/folia-w-plynie-ceresit-cl-51-5-kg","currency":"PLN","unit":"opak.","value":127,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/folia-w-plynie-szybkoschnaca-15-kg-atlas
  {"store":"bricomarche","sku":"folia-w-plynie-szybkoschnaca-15-kg-atlas","sourceUrl":"https://www.bricomarche.pl/folia-w-plynie-szybkoschnaca-15-kg-atlas","currency":"PLN","unit":"opak.","value":317,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/folia-w-plynie-szybkoschnaca-2-kg-atlas
  {"store":"bricomarche","sku":"folia-w-plynie-szybkoschnaca-2-kg-atlas","sourceUrl":"https://www.bricomarche.pl/folia-w-plynie-szybkoschnaca-2-kg-atlas","currency":"PLN","unit":"opak.","value":68.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/folia-w-plynie-szybkoschnaca-5-kg-atlas
  {"store":"bricomarche","sku":"folia-w-plynie-szybkoschnaca-5-kg-atlas","sourceUrl":"https://www.bricomarche.pl/folia-w-plynie-szybkoschnaca-5-kg-atlas","currency":"PLN","unit":"opak.","value":127.99,"fetchedAt":"2027-01-01"},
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
  // source: https://www.bricomarche.pl/gips-budowlany-dolina-nidy-15-kg
  {"store":"bricomarche","sku":"gips-budowlany-dolina-nidy-15-kg","sourceUrl":"https://www.bricomarche.pl/gips-budowlany-dolina-nidy-15-kg","currency":"PLN","unit":"opak.","value":19.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gips-budowlany-gs-9-20-kg-franspol
  {"store":"bricomarche","sku":"gips-budowlany-gs-9-20-kg-franspol","sourceUrl":"https://www.bricomarche.pl/gips-budowlany-gs-9-20-kg-franspol","currency":"PLN","unit":"opak.","value":31.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gips-szpachlowy-francuski-20-kg-megaron
  {"store":"bricomarche","sku":"gips-szpachlowy-francuski-20-kg-megaron","sourceUrl":"https://www.bricomarche.pl/gips-szpachlowy-francuski-20-kg-megaron","currency":"PLN","unit":"opak.","value":45.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gips-szpachlowy-gs-100-2-kg-cekol
  {"store":"bricomarche","sku":"gips-szpachlowy-gs-100-2-kg-cekol","sourceUrl":"https://www.bricomarche.pl/gips-szpachlowy-gs-100-2-kg-cekol","currency":"PLN","unit":"opak.","value":6.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gladz-gipsowa-biala-super-finisz-20-kg-megaron
  {"store":"bricomarche","sku":"gladz-gipsowa-biala-super-finisz-20-kg-megaron","sourceUrl":"https://www.bricomarche.pl/gladz-gipsowa-biala-super-finisz-20-kg-megaron","currency":"PLN","unit":"opak.","value":45.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gladz-gipsowa-finisz-20-kg-megaron
  {"store":"bricomarche","sku":"gladz-gipsowa-finisz-20-kg-megaron","sourceUrl":"https://www.bricomarche.pl/gladz-gipsowa-finisz-20-kg-megaron","currency":"PLN","unit":"opak.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gladz-gotowa-polimerowa-biala-rotband-finish-28-kg-knauf
  {"store":"bricomarche","sku":"gladz-gotowa-polimerowa-biala-rotband-finish-28-kg-knauf","sourceUrl":"https://www.bricomarche.pl/gladz-gotowa-polimerowa-biala-rotband-finish-28-kg-knauf","currency":"PLN","unit":"opak.","value":78.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gladz-szpachlowa-gs-200-5-kg-cekol
  {"store":"bricomarche","sku":"gladz-szpachlowa-gs-200-5-kg-cekol","sourceUrl":"https://www.bricomarche.pl/gladz-szpachlowa-gs-200-5-kg-cekol","currency":"PLN","unit":"opak.","value":14.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gladz-szpachlowa-wykonczeniowa-fs20-finisz-17-kg-acryl-putz
  {"store":"bricomarche","sku":"gladz-szpachlowa-wykonczeniowa-fs20-finisz-17-kg-acryl-putz","sourceUrl":"https://www.bricomarche.pl/gladz-szpachlowa-wykonczeniowa-fs20-finisz-17-kg-acryl-putz","currency":"PLN","unit":"opak.","value":52.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gladz-szpachlowa-wykonczeniowa-fs20-finisz-27-kg-acryl-putz
  {"store":"bricomarche","sku":"gladz-szpachlowa-wykonczeniowa-fs20-finisz-27-kg-acryl-putz","sourceUrl":"https://www.bricomarche.pl/gladz-szpachlowa-wykonczeniowa-fs20-finisz-27-kg-acryl-putz","currency":"PLN","unit":"opak.","value":74.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/glowica-termostatyczna-wi-fi-tuya-smart-orno
  {"store":"bricomarche","sku":"glowica-termostatyczna-wi-fi-tuya-smart-orno","sourceUrl":"https://www.bricomarche.pl/glowica-termostatyczna-wi-fi-tuya-smart-orno","currency":"PLN","unit":"szt.","value":179,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-antenowe-pojedyncze-typ-f-biale-simon-54
  {"store":"bricomarche","sku":"gniazdo-antenowe-pojedyncze-typ-f-biale-simon-54","sourceUrl":"https://www.bricomarche.pl/gniazdo-antenowe-pojedyncze-typ-f-biale-simon-54","currency":"PLN","unit":"szt.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-bryzgoszczelne-akcent-biale-z-uziemieniem-ip-44
  {"store":"bricomarche","sku":"gniazdo-bryzgoszczelne-akcent-biale-z-uziemieniem-ip-44","sourceUrl":"https://www.bricomarche.pl/gniazdo-bryzgoszczelne-akcent-biale-z-uziemieniem-ip-44","currency":"PLN","unit":"szt.","value":18.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-do-wersji-ip44-simon10-z-uszczelka-biale-klapka-transparentna-modul-16-a-250-v-zaciski
  {"store":"bricomarche","sku":"gniazdo-do-wersji-ip44-simon10-z-uszczelka-biale-klapka-transparentna-modul-16-a-250-v-zaciski","sourceUrl":"https://www.bricomarche.pl/gniazdo-do-wersji-ip44-simon10-z-uszczelka-biale-klapka-transparentna-modul-16-a-250-v-zaciski","currency":"PLN","unit":"szt.","value":14.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-hermetyczne-podwojne-z-uziemieniem-gh-2z-bialy-dymna-klapka
  {"store":"bricomarche","sku":"gniazdo-hermetyczne-podwojne-z-uziemieniem-gh-2z-bialy-dymna-klapka","sourceUrl":"https://www.bricomarche.pl/gniazdo-hermetyczne-podwojne-z-uziemieniem-gh-2z-bialy-dymna-klapka","currency":"PLN","unit":"szt.","value":15.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-hermetyczne-podwojne-z-uziemieniem-gh-2z-bialy-klapka
  {"store":"bricomarche","sku":"gniazdo-hermetyczne-podwojne-z-uziemieniem-gh-2z-bialy-klapka","sourceUrl":"https://www.bricomarche.pl/gniazdo-hermetyczne-podwojne-z-uziemieniem-gh-2z-bialy-klapka","currency":"PLN","unit":"szt.","value":15.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-hermetyczne-podwojne-z-uziemieniem-gh-2z-czarne-dymna-klapka
  {"store":"bricomarche","sku":"gniazdo-hermetyczne-podwojne-z-uziemieniem-gh-2z-czarne-dymna-klapka","sourceUrl":"https://www.bricomarche.pl/gniazdo-hermetyczne-podwojne-z-uziemieniem-gh-2z-czarne-dymna-klapka","currency":"PLN","unit":"szt.","value":15.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-hermetyczne-pojedyncze-z-uziemieniem-gh-1-bialy-biala-klapka
  {"store":"bricomarche","sku":"gniazdo-hermetyczne-pojedyncze-z-uziemieniem-gh-1-bialy-biala-klapka","sourceUrl":"https://www.bricomarche.pl/gniazdo-hermetyczne-pojedyncze-z-uziemieniem-gh-1-bialy-biala-klapka","currency":"PLN","unit":"szt.","value":11.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-hermetyczne-pojedyncze-z-uziemieniem-gh-1-bialy-dymna-klapka
  {"store":"bricomarche","sku":"gniazdo-hermetyczne-pojedyncze-z-uziemieniem-gh-1-bialy-dymna-klapka","sourceUrl":"https://www.bricomarche.pl/gniazdo-hermetyczne-pojedyncze-z-uziemieniem-gh-1-bialy-dymna-klapka","currency":"PLN","unit":"szt.","value":11.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-natynkowe-ip55-tuya-smart-orno
  {"store":"bricomarche","sku":"gniazdo-natynkowe-ip55-tuya-smart-orno","sourceUrl":"https://www.bricomarche.pl/gniazdo-natynkowe-ip55-tuya-smart-orno","currency":"PLN","unit":"szt.","value":99.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-poczworne-natynkowe-4x-2p-z-biale-todo-orno
  {"store":"bricomarche","sku":"gniazdo-poczworne-natynkowe-4x-2p-z-biale-todo-orno","sourceUrl":"https://www.bricomarche.pl/gniazdo-poczworne-natynkowe-4x-2p-z-biale-todo-orno","currency":"PLN","unit":"szt.","value":17.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-podwojne-akcent-biale-z-uziemieniem
  {"store":"bricomarche","sku":"gniazdo-podwojne-akcent-biale-z-uziemieniem","sourceUrl":"https://www.bricomarche.pl/gniazdo-podwojne-akcent-biale-z-uziemieniem","currency":"PLN","unit":"szt.","value":12.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-podwojne-natynkowe-2x-2p-z-biale-todo-orno
  {"store":"bricomarche","sku":"gniazdo-podwojne-natynkowe-2x-2p-z-biale-todo-orno","sourceUrl":"https://www.bricomarche.pl/gniazdo-podwojne-natynkowe-2x-2p-z-biale-todo-orno","currency":"PLN","unit":"szt.","value":11.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-podwojne-natynkowe-ip44-z-klapka-dymna-hydroluxe-brazowe
  {"store":"bricomarche","sku":"gniazdo-podwojne-natynkowe-ip44-z-klapka-dymna-hydroluxe-brazowe","sourceUrl":"https://www.bricomarche.pl/gniazdo-podwojne-natynkowe-ip44-z-klapka-dymna-hydroluxe-brazowe","currency":"PLN","unit":"szt.","value":19.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-podwojne-vega-z-uziemieniem-biale
  {"store":"bricomarche","sku":"gniazdo-podwojne-vega-z-uziemieniem-biale","sourceUrl":"https://www.bricomarche.pl/gniazdo-podwojne-vega-z-uziemieniem-biale","currency":"PLN","unit":"szt.","value":11.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-podwojne-z-uziemieniem-czarne-gp-2z-simon10
  {"store":"bricomarche","sku":"gniazdo-podwojne-z-uziemieniem-czarne-gp-2z-simon10","sourceUrl":"https://www.bricomarche.pl/gniazdo-podwojne-z-uziemieniem-czarne-gp-2z-simon10","currency":"PLN","unit":"szt.","value":17.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-podwojne-z-uziemieniem-hydroluxe-biale
  {"store":"bricomarche","sku":"gniazdo-podwojne-z-uziemieniem-hydroluxe-biale","sourceUrl":"https://www.bricomarche.pl/gniazdo-podwojne-z-uziemieniem-hydroluxe-biale","currency":"PLN","unit":"szt.","value":18.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-podwojne-z-uziemieniem-i-przeslonami-biale-simon-54-premium
  {"store":"bricomarche","sku":"gniazdo-podwojne-z-uziemieniem-i-przeslonami-biale-simon-54-premium","sourceUrl":"https://www.bricomarche.pl/gniazdo-podwojne-z-uziemieniem-i-przeslonami-biale-simon-54-premium","currency":"PLN","unit":"szt.","value":29.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-podwojne-z-uziemieniem-vega-czarny
  {"store":"bricomarche","sku":"gniazdo-podwojne-z-uziemieniem-vega-czarny","sourceUrl":"https://www.bricomarche.pl/gniazdo-podwojne-z-uziemieniem-vega-czarny","currency":"PLN","unit":"szt.","value":16.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-pojedyncze-akcent-biale-z-uziemieniem
  {"store":"bricomarche","sku":"gniazdo-pojedyncze-akcent-biale-z-uziemieniem","sourceUrl":"https://www.bricomarche.pl/gniazdo-pojedyncze-akcent-biale-z-uziemieniem","currency":"PLN","unit":"szt.","value":10.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-pojedyncze-hermetyczne-vega-z-uziemieniem-biale
  {"store":"bricomarche","sku":"gniazdo-pojedyncze-hermetyczne-vega-z-uziemieniem-biale","sourceUrl":"https://www.bricomarche.pl/gniazdo-pojedyncze-hermetyczne-vega-z-uziemieniem-biale","currency":"PLN","unit":"szt.","value":19.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-pojedyncze-hermetyczne-z-uziemieniem-vega-czarny
  {"store":"bricomarche","sku":"gniazdo-pojedyncze-hermetyczne-z-uziemieniem-vega-czarny","sourceUrl":"https://www.bricomarche.pl/gniazdo-pojedyncze-hermetyczne-z-uziemieniem-vega-czarny","currency":"PLN","unit":"szt.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-pojedyncze-natynkowe-ip44-z-klapka-dymna-hydroluxe-brazowe
  {"store":"bricomarche","sku":"gniazdo-pojedyncze-natynkowe-ip44-z-klapka-dymna-hydroluxe-brazowe","sourceUrl":"https://www.bricomarche.pl/gniazdo-pojedyncze-natynkowe-ip44-z-klapka-dymna-hydroluxe-brazowe","currency":"PLN","unit":"szt.","value":13.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-pojedyncze-vega-z-uziemieniem-biale
  {"store":"bricomarche","sku":"gniazdo-pojedyncze-vega-z-uziemieniem-biale","sourceUrl":"https://www.bricomarche.pl/gniazdo-pojedyncze-vega-z-uziemieniem-biale","currency":"PLN","unit":"szt.","value":7.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-pojedyncze-z-uziemieniem-biale-klapka-biala-simon10
  {"store":"bricomarche","sku":"gniazdo-pojedyncze-z-uziemieniem-biale-klapka-biala-simon10","sourceUrl":"https://www.bricomarche.pl/gniazdo-pojedyncze-z-uziemieniem-biale-klapka-biala-simon10","currency":"PLN","unit":"szt.","value":13.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-pojedyncze-z-uziemieniem-czarne-gp-1z-simon10
  {"store":"bricomarche","sku":"gniazdo-pojedyncze-z-uziemieniem-czarne-gp-1z-simon10","sourceUrl":"https://www.bricomarche.pl/gniazdo-pojedyncze-z-uziemieniem-czarne-gp-1z-simon10","currency":"PLN","unit":"szt.","value":14.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-pojedyncze-z-uziemieniem-czarne-klapka-czarna-simon10
  {"store":"bricomarche","sku":"gniazdo-pojedyncze-z-uziemieniem-czarne-klapka-czarna-simon10","sourceUrl":"https://www.bricomarche.pl/gniazdo-pojedyncze-z-uziemieniem-czarne-klapka-czarna-simon10","currency":"PLN","unit":"szt.","value":22.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-pojedyncze-z-uziemieniem-czarne-klapka-transparentna-simon10
  {"store":"bricomarche","sku":"gniazdo-pojedyncze-z-uziemieniem-czarne-klapka-transparentna-simon10","sourceUrl":"https://www.bricomarche.pl/gniazdo-pojedyncze-z-uziemieniem-czarne-klapka-transparentna-simon10","currency":"PLN","unit":"szt.","value":17.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-pojedyncze-z-uziemieniem-dymne-hydroluxe-biale
  {"store":"bricomarche","sku":"gniazdo-pojedyncze-z-uziemieniem-dymne-hydroluxe-biale","sourceUrl":"https://www.bricomarche.pl/gniazdo-pojedyncze-z-uziemieniem-dymne-hydroluxe-biale","currency":"PLN","unit":"szt.","value":11.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-pojedyncze-z-uziemieniem-ip44-biale-z-przeslonami-simon-54-premium
  {"store":"bricomarche","sku":"gniazdo-pojedyncze-z-uziemieniem-ip44-biale-z-przeslonami-simon-54-premium","sourceUrl":"https://www.bricomarche.pl/gniazdo-pojedyncze-z-uziemieniem-ip44-biale-z-przeslonami-simon-54-premium","currency":"PLN","unit":"szt.","value":26.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-pojedyncze-z-uziemieniem-simon10-modul-16-a-250-v-biale
  {"store":"bricomarche","sku":"gniazdo-pojedyncze-z-uziemieniem-simon10-modul-16-a-250-v-biale","sourceUrl":"https://www.bricomarche.pl/gniazdo-pojedyncze-z-uziemieniem-simon10-modul-16-a-250-v-biale","currency":"PLN","unit":"szt.","value":8.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-pojedyncze-z-uziemieniem-vega-czarny
  {"store":"bricomarche","sku":"gniazdo-pojedyncze-z-uziemieniem-vega-czarny","sourceUrl":"https://www.bricomarche.pl/gniazdo-pojedyncze-z-uziemieniem-vega-czarny","currency":"PLN","unit":"szt.","value":13.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-potrojne-natynkowe-3x-2p-z-biale-todo-orno
  {"store":"bricomarche","sku":"gniazdo-potrojne-natynkowe-3x-2p-z-biale-todo-orno","sourceUrl":"https://www.bricomarche.pl/gniazdo-potrojne-natynkowe-3x-2p-z-biale-todo-orno","currency":"PLN","unit":"szt.","value":13.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-przenosne-16a-380-415v-ip44-3p-z-elektro
  {"store":"bricomarche","sku":"gniazdo-przenosne-16a-380-415v-ip44-3p-z-elektro","sourceUrl":"https://www.bricomarche.pl/gniazdo-przenosne-16a-380-415v-ip44-3p-z-elektro","currency":"PLN","unit":"szt.","value":36.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-silowe-przenosne-4p-16-a
  {"store":"bricomarche","sku":"gniazdo-silowe-przenosne-4p-16-a","sourceUrl":"https://www.bricomarche.pl/gniazdo-silowe-przenosne-4p-16-a","currency":"PLN","unit":"szt.","value":27.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-silowe-przenosne-4p-32-a-szare
  {"store":"bricomarche","sku":"gniazdo-silowe-przenosne-4p-32-a-szare","sourceUrl":"https://www.bricomarche.pl/gniazdo-silowe-przenosne-4p-32-a-szare","currency":"PLN","unit":"szt.","value":31.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-silowe-przenosne-5p-16-a
  {"store":"bricomarche","sku":"gniazdo-silowe-przenosne-5p-16-a","sourceUrl":"https://www.bricomarche.pl/gniazdo-silowe-przenosne-5p-16-a","currency":"PLN","unit":"szt.","value":28.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-silowe-przenosne-5p-32-a
  {"store":"bricomarche","sku":"gniazdo-silowe-przenosne-5p-32-a","sourceUrl":"https://www.bricomarche.pl/gniazdo-silowe-przenosne-5p-32-a","currency":"PLN","unit":"szt.","value":29.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-silowe-stale-4p-16-a-400-v
  {"store":"bricomarche","sku":"gniazdo-silowe-stale-4p-16-a-400-v","sourceUrl":"https://www.bricomarche.pl/gniazdo-silowe-stale-4p-16-a-400-v","currency":"PLN","unit":"szt.","value":22.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-silowe-stale-4p-32-a-400-v
  {"store":"bricomarche","sku":"gniazdo-silowe-stale-4p-32-a-400-v","sourceUrl":"https://www.bricomarche.pl/gniazdo-silowe-stale-4p-32-a-400-v","currency":"PLN","unit":"szt.","value":26.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-silowe-stale-5p-16-a
  {"store":"bricomarche","sku":"gniazdo-silowe-stale-5p-16-a","sourceUrl":"https://www.bricomarche.pl/gniazdo-silowe-stale-5p-16-a","currency":"PLN","unit":"szt.","value":38.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-silowe-stale-5p-32-a
  {"store":"bricomarche","sku":"gniazdo-silowe-stale-5p-32-a","sourceUrl":"https://www.bricomarche.pl/gniazdo-silowe-stale-5p-32-a","currency":"PLN","unit":"szt.","value":42.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-stale-16a-380-415v-ip44-3p-z-n-elektro
  {"store":"bricomarche","sku":"gniazdo-stale-16a-380-415v-ip44-3p-z-n-elektro","sourceUrl":"https://www.bricomarche.pl/gniazdo-stale-16a-380-415v-ip44-3p-z-n-elektro","currency":"PLN","unit":"szt.","value":36.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gniazdo-usb-podwojne-quadrum-qr1028b-2-1-a-czarne-vilma
  {"store":"bricomarche","sku":"gniazdo-usb-podwojne-quadrum-qr1028b-2-1-a-czarne-vilma","sourceUrl":"https://www.bricomarche.pl/gniazdo-usb-podwojne-quadrum-qr1028b-2-1-a-czarne-vilma","currency":"PLN","unit":"szt.","value":99.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gotowa-gladz-szpachlowa-finisz-1-5-kg-franspol
  {"store":"bricomarche","sku":"gotowa-gladz-szpachlowa-finisz-1-5-kg-franspol","sourceUrl":"https://www.bricomarche.pl/gotowa-gladz-szpachlowa-finisz-1-5-kg-franspol","currency":"PLN","unit":"opak.","value":11.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gotowa-masa-szpachlowa-super-finish-28-kg-knauf
  {"store":"bricomarche","sku":"gotowa-masa-szpachlowa-super-finish-28-kg-knauf","sourceUrl":"https://www.bricomarche.pl/gotowa-masa-szpachlowa-super-finish-28-kg-knauf","currency":"PLN","unit":"opak.","value":117,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-antygrzybiczny-1-l-pulmas
  {"store":"bricomarche","sku":"grunt-antygrzybiczny-1-l-pulmas","sourceUrl":"https://www.bricomarche.pl/grunt-antygrzybiczny-1-l-pulmas","currency":"PLN","unit":"opak.","value":19.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-gleboko-penetrujacy-1-l-pulmas-2
  {"store":"bricomarche","sku":"grunt-gleboko-penetrujacy-1-l-pulmas-2","sourceUrl":"https://www.bricomarche.pl/grunt-gleboko-penetrujacy-1-l-pulmas-2","currency":"PLN","unit":"opak.","value":11.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-gleboko-penetrujacy-5-l-sniezka
  {"store":"bricomarche","sku":"grunt-gleboko-penetrujacy-5-l-sniezka","sourceUrl":"https://www.bricomarche.pl/grunt-gleboko-penetrujacy-5-l-sniezka","currency":"PLN","unit":"opak.","value":48.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-gleboko-penetrujacy-emulsja-5-l-tytan
  {"store":"bricomarche","sku":"grunt-gleboko-penetrujacy-emulsja-5-l-tytan","sourceUrl":"https://www.bricomarche.pl/grunt-gleboko-penetrujacy-emulsja-5-l-tytan","currency":"PLN","unit":"szt.","value":53.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-koncentrat-5-l-tytan-professional
  {"store":"bricomarche","sku":"grunt-koncentrat-5-l-tytan-professional","sourceUrl":"https://www.bricomarche.pl/grunt-koncentrat-5-l-tytan-professional","currency":"PLN","unit":"opak.","value":61.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-lateksowy-10-l
  {"store":"bricomarche","sku":"grunt-lateksowy-10-l","sourceUrl":"https://www.bricomarche.pl/grunt-lateksowy-10-l","currency":"PLN","unit":"opak.","value":93.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-nkp-10-kg-wiadro-atlas
  {"store":"bricomarche","sku":"grunt-nkp-10-kg-wiadro-atlas","sourceUrl":"https://www.bricomarche.pl/grunt-nkp-10-kg-wiadro-atlas","currency":"PLN","unit":"opak.","value":97.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-nkp-5-kg-atlas
  {"store":"bricomarche","sku":"grunt-nkp-5-kg-atlas","sourceUrl":"https://www.bricomarche.pl/grunt-nkp-5-kg-atlas","currency":"PLN","unit":"opak.","value":57.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-popular-5-l
  {"store":"bricomarche","sku":"grunt-popular-5-l","sourceUrl":"https://www.bricomarche.pl/grunt-popular-5-l","currency":"PLN","unit":"opak.","value":14.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-primagrunt-nk-niekapiacy-1-l
  {"store":"bricomarche","sku":"grunt-primagrunt-nk-niekapiacy-1-l","sourceUrl":"https://www.bricomarche.pl/grunt-primagrunt-nk-niekapiacy-1-l","currency":"PLN","unit":"opak.","value":12.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-primagrunt-nk-niekapiacy-10-l
  {"store":"bricomarche","sku":"grunt-primagrunt-nk-niekapiacy-10-l","sourceUrl":"https://www.bricomarche.pl/grunt-primagrunt-nk-niekapiacy-10-l","currency":"PLN","unit":"opak.","value":76.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-primagrunt-nk-niekapiacy-5-l
  {"store":"bricomarche","sku":"grunt-primagrunt-nk-niekapiacy-5-l","sourceUrl":"https://www.bricomarche.pl/grunt-primagrunt-nk-niekapiacy-5-l","currency":"PLN","unit":"opak.","value":32.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-primer-g-pro-5-l-mapei
  {"store":"bricomarche","sku":"grunt-primer-g-pro-5-l-mapei","sourceUrl":"https://www.bricomarche.pl/grunt-primer-g-pro-5-l-mapei","currency":"PLN","unit":"opak.","value":107,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-primer-plus-5-l-jurga
  {"store":"bricomarche","sku":"grunt-primer-plus-5-l-jurga","sourceUrl":"https://www.bricomarche.pl/grunt-primer-plus-5-l-jurga","currency":"PLN","unit":"opak.","value":24.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-szczepny-kontakt-1-5-kg
  {"store":"bricomarche","sku":"grunt-szczepny-kontakt-1-5-kg","sourceUrl":"https://www.bricomarche.pl/grunt-szczepny-kontakt-1-5-kg","currency":"PLN","unit":"opak.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-uniwersalny-mapegrunt-plus-5-l
  {"store":"bricomarche","sku":"grunt-uniwersalny-mapegrunt-plus-5-l","sourceUrl":"https://www.bricomarche.pl/grunt-uniwersalny-mapegrunt-plus-5-l","currency":"PLN","unit":"opak.","value":53.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grunt-zelowy-1-l-jurga
  {"store":"bricomarche","sku":"grunt-zelowy-1-l-jurga","sourceUrl":"https://www.bricomarche.pl/grunt-zelowy-1-l-jurga","currency":"PLN","unit":"opak.","value":13.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gruntownik-10-kg-atlas
  {"store":"bricomarche","sku":"gruntownik-10-kg-atlas","sourceUrl":"https://www.bricomarche.pl/gruntownik-10-kg-atlas","currency":"PLN","unit":"opak.","value":52.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grzejnik-aluminiowy-500-w-elektryczny-czarny
  {"store":"bricomarche","sku":"grzejnik-aluminiowy-500-w-elektryczny-czarny","sourceUrl":"https://www.bricomarche.pl/grzejnik-aluminiowy-500-w-elektryczny-czarny","currency":"PLN","unit":"szt.","value":349,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/grzejnik-aluminiowy-55-5-x-72-x-7-5-cm-747-w-bialy-go-on
  {"store":"bricomarche","sku":"grzejnik-aluminiowy-55-5-x-72-x-7-5-cm-747-w-bialy-go-on","sourceUrl":"https://www.bricomarche.pl/grzejnik-aluminiowy-55-5-x-72-x-7-5-cm-747-w-bialy-go-on","currency":"PLN","unit":"szt.","value":277,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gwozdz-2-0-x-40-mm-leb-plaski-surowy-115-g-suki
  {"store":"bricomarche","sku":"gwozdz-2-0-x-40-mm-leb-plaski-surowy-115-g-suki","sourceUrl":"https://www.bricomarche.pl/gwozdz-2-0-x-40-mm-leb-plaski-surowy-115-g-suki","currency":"PLN","unit":"opak.","value":7.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gwozdz-papiak-2-5-x-25-mm-ocynk-120-g-suki
  {"store":"bricomarche","sku":"gwozdz-papiak-2-5-x-25-mm-ocynk-120-g-suki","sourceUrl":"https://www.bricomarche.pl/gwozdz-papiak-2-5-x-25-mm-ocynk-120-g-suki","currency":"PLN","unit":"opak.","value":8.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gwozdzie-20-mm-rockworth
  {"store":"bricomarche","sku":"gwozdzie-20-mm-rockworth","sourceUrl":"https://www.bricomarche.pl/gwozdzie-20-mm-rockworth","currency":"PLN","unit":"opak.","value":15.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gwozdzie-25-mm-rockworth
  {"store":"bricomarche","sku":"gwozdzie-25-mm-rockworth","sourceUrl":"https://www.bricomarche.pl/gwozdzie-25-mm-rockworth","currency":"PLN","unit":"opak.","value":14.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gwozdzie-30-mm-rockworth
  {"store":"bricomarche","sku":"gwozdzie-30-mm-rockworth","sourceUrl":"https://www.bricomarche.pl/gwozdzie-30-mm-rockworth","currency":"PLN","unit":"opak.","value":15.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/gwozdzie-32-mm-rockworth
  {"store":"bricomarche","sku":"gwozdzie-32-mm-rockworth","sourceUrl":"https://www.bricomarche.pl/gwozdzie-32-mm-rockworth","currency":"PLN","unit":"opak.","value":19.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/hydrogabka-20-x-14-x-7-cm
  {"store":"bricomarche","sku":"hydrogabka-20-x-14-x-7-cm","sourceUrl":"https://www.bricomarche.pl/hydrogabka-20-x-14-x-7-cm","currency":"PLN","unit":"szt.","value":15.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/hydrozelowy-klej-do-plytek-q-4-plus-5-kg-cekol
  {"store":"bricomarche","sku":"hydrozelowy-klej-do-plytek-q-4-plus-5-kg-cekol","sourceUrl":"https://www.bricomarche.pl/hydrozelowy-klej-do-plytek-q-4-plus-5-kg-cekol","currency":"PLN","unit":"opak.","value":22.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/inteligentne-gniazdo-podtynkowe-pojedyncze-tuya-smart-biale-orno
  {"store":"bricomarche","sku":"inteligentne-gniazdo-podtynkowe-pojedyncze-tuya-smart-biale-orno","sourceUrl":"https://www.bricomarche.pl/inteligentne-gniazdo-podtynkowe-pojedyncze-tuya-smart-biale-orno","currency":"PLN","unit":"szt.","value":79.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/inteligentne-gniazdo-podtynkowe-pojedyncze-tuya-smart-czarne-orno
  {"store":"bricomarche","sku":"inteligentne-gniazdo-podtynkowe-pojedyncze-tuya-smart-czarne-orno","sourceUrl":"https://www.bricomarche.pl/inteligentne-gniazdo-podtynkowe-pojedyncze-tuya-smart-czarne-orno","currency":"PLN","unit":"szt.","value":79.99,"fetchedAt":"2027-01-01"},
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
  // source: https://www.bricomarche.pl/katownik-japonski-trojwymiarowy-metalowy-neo
  {"store":"bricomarche","sku":"katownik-japonski-trojwymiarowy-metalowy-neo","sourceUrl":"https://www.bricomarche.pl/katownik-japonski-trojwymiarowy-metalowy-neo","currency":"PLN","unit":"szt.","value":46.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kielnia-do-gipsu-80-mm
  {"store":"bricomarche","sku":"kielnia-do-gipsu-80-mm","sourceUrl":"https://www.bricomarche.pl/kielnia-do-gipsu-80-mm","currency":"PLN","unit":"szt.","value":19.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kielnia-fugowa-10-mm-condor
  {"store":"bricomarche","sku":"kielnia-fugowa-10-mm-condor","sourceUrl":"https://www.bricomarche.pl/kielnia-fugowa-10-mm-condor","currency":"PLN","unit":"szt.","value":9.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kielnia-katowa-zewnetrzna-80-x-60-x-60-mm-condor
  {"store":"bricomarche","sku":"kielnia-katowa-zewnetrzna-80-x-60-x-60-mm-condor","sourceUrl":"https://www.bricomarche.pl/kielnia-katowa-zewnetrzna-80-x-60-x-60-mm-condor","currency":"PLN","unit":"szt.","value":13.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kielnia-koci-jezyk-140-mm-stal-nierdzewna-uchwyt-drewniany
  {"store":"bricomarche","sku":"kielnia-koci-jezyk-140-mm-stal-nierdzewna-uchwyt-drewniany","sourceUrl":"https://www.bricomarche.pl/kielnia-koci-jezyk-140-mm-stal-nierdzewna-uchwyt-drewniany","currency":"PLN","unit":"szt.","value":17.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kielnia-murarska-200-x-160-mm-top-tools
  {"store":"bricomarche","sku":"kielnia-murarska-200-x-160-mm-top-tools","sourceUrl":"https://www.bricomarche.pl/kielnia-murarska-200-x-160-mm-top-tools","currency":"PLN","unit":"szt.","value":9.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kielnia-murarska-nierdzewna-18-cm
  {"store":"bricomarche","sku":"kielnia-murarska-nierdzewna-18-cm","sourceUrl":"https://www.bricomarche.pl/kielnia-murarska-nierdzewna-18-cm","currency":"PLN","unit":"szt.","value":23.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kielnia-murarska-seria-30-ze-stali-nierdzewnej-18-x-12-cm-drewniana-zolta-raczka-hardy
  {"store":"bricomarche","sku":"kielnia-murarska-seria-30-ze-stali-nierdzewnej-18-x-12-cm-drewniana-zolta-raczka-hardy","sourceUrl":"https://www.bricomarche.pl/kielnia-murarska-seria-30-ze-stali-nierdzewnej-18-x-12-cm-drewniana-zolta-raczka-hardy","currency":"PLN","unit":"szt.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kielnia-murarska-trojkatna-18-x-18-cm-drewniana-raczka-hardy
  {"store":"bricomarche","sku":"kielnia-murarska-trojkatna-18-x-18-cm-drewniana-raczka-hardy","sourceUrl":"https://www.bricomarche.pl/kielnia-murarska-trojkatna-18-x-18-cm-drewniana-raczka-hardy","currency":"PLN","unit":"szt.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kielnia-murarska-trojkatna-20-cm-stalowa-raczka-drewniana
  {"store":"bricomarche","sku":"kielnia-murarska-trojkatna-20-cm-stalowa-raczka-drewniana","sourceUrl":"https://www.bricomarche.pl/kielnia-murarska-trojkatna-20-cm-stalowa-raczka-drewniana","currency":"PLN","unit":"szt.","value":22.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kielnia-szpachlowa-12-x-8-cm-stal-nierdzewna-raczka-2k-hardy
  {"store":"bricomarche","sku":"kielnia-szpachlowa-12-x-8-cm-stal-nierdzewna-raczka-2k-hardy","sourceUrl":"https://www.bricomarche.pl/kielnia-szpachlowa-12-x-8-cm-stal-nierdzewna-raczka-2k-hardy","currency":"PLN","unit":"szt.","value":19.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kielnia-szpachlowa-18-cm-nierdzewna
  {"store":"bricomarche","sku":"kielnia-szpachlowa-18-cm-nierdzewna","sourceUrl":"https://www.bricomarche.pl/kielnia-szpachlowa-18-cm-nierdzewna","currency":"PLN","unit":"szt.","value":23.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kielnia-sztukatorska-10-x-6-cm-stal-nierdzewna-raczka-2k-hardy
  {"store":"bricomarche","sku":"kielnia-sztukatorska-10-x-6-cm-stal-nierdzewna-raczka-2k-hardy","sourceUrl":"https://www.bricomarche.pl/kielnia-sztukatorska-10-x-6-cm-stal-nierdzewna-raczka-2k-hardy","currency":"PLN","unit":"szt.","value":17.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kielnia-sztukatorska-10-x-8-cm-stal-nierdzewna-raczka-2k-hardy
  {"store":"bricomarche","sku":"kielnia-sztukatorska-10-x-8-cm-stal-nierdzewna-raczka-2k-hardy","sourceUrl":"https://www.bricomarche.pl/kielnia-sztukatorska-10-x-8-cm-stal-nierdzewna-raczka-2k-hardy","currency":"PLN","unit":"szt.","value":17.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kielnia-sztukatorska-nierdzewna-typ-160-132-mm-raczka-dwuskladnikowa-proline
  {"store":"bricomarche","sku":"kielnia-sztukatorska-nierdzewna-typ-160-132-mm-raczka-dwuskladnikowa-proline","sourceUrl":"https://www.bricomarche.pl/kielnia-sztukatorska-nierdzewna-typ-160-132-mm-raczka-dwuskladnikowa-proline","currency":"PLN","unit":"szt.","value":27.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kielnia-sztukatorska-seria-30-ze-stali-nierdzewnej-6-x-10-cm-drewniana-zolta-raczka-hardy
  {"store":"bricomarche","sku":"kielnia-sztukatorska-seria-30-ze-stali-nierdzewnej-6-x-10-cm-drewniana-zolta-raczka-hardy","sourceUrl":"https://www.bricomarche.pl/kielnia-sztukatorska-seria-30-ze-stali-nierdzewnej-6-x-10-cm-drewniana-zolta-raczka-hardy","currency":"PLN","unit":"szt.","value":24.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kielnia-trapezowa-160-mm-nierdzewna
  {"store":"bricomarche","sku":"kielnia-trapezowa-160-mm-nierdzewna","sourceUrl":"https://www.bricomarche.pl/kielnia-trapezowa-160-mm-nierdzewna","currency":"PLN","unit":"szt.","value":24.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kielnia-trapezowa-180-mm-nierdzewna
  {"store":"bricomarche","sku":"kielnia-trapezowa-180-mm-nierdzewna","sourceUrl":"https://www.bricomarche.pl/kielnia-trapezowa-180-mm-nierdzewna","currency":"PLN","unit":"szt.","value":27.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kielnia-trapezowa-180-mm-stal-nierdzewna-drewniana-raczka-condor
  {"store":"bricomarche","sku":"kielnia-trapezowa-180-mm-stal-nierdzewna-drewniana-raczka-condor","sourceUrl":"https://www.bricomarche.pl/kielnia-trapezowa-180-mm-stal-nierdzewna-drewniana-raczka-condor","currency":"PLN","unit":"szt.","value":25.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kielnia-zebata-16-x-11-cm-8-x-8-mm-stal-nierdzewna-raczka-2k-hardy
  {"store":"bricomarche","sku":"kielnia-zebata-16-x-11-cm-8-x-8-mm-stal-nierdzewna-raczka-2k-hardy","sourceUrl":"https://www.bricomarche.pl/kielnia-zebata-16-x-11-cm-8-x-8-mm-stal-nierdzewna-raczka-2k-hardy","currency":"PLN","unit":"szt.","value":29.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/klamka-ergo-na-kwadratowym-szyldzie-klucz-13-x-12-x-5-cm-czarna
  {"store":"bricomarche","sku":"klamka-ergo-na-kwadratowym-szyldzie-klucz-13-x-12-x-5-cm-czarna","sourceUrl":"https://www.bricomarche.pl/klamka-ergo-na-kwadratowym-szyldzie-klucz-13-x-12-x-5-cm-czarna","currency":"PLN","unit":"szt.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/klamka-ergo-na-kwadratowym-szyldzie-klucz-13-x-12-x-5-cm-srebrna
  {"store":"bricomarche","sku":"klamka-ergo-na-kwadratowym-szyldzie-klucz-13-x-12-x-5-cm-srebrna","sourceUrl":"https://www.bricomarche.pl/klamka-ergo-na-kwadratowym-szyldzie-klucz-13-x-12-x-5-cm-srebrna","currency":"PLN","unit":"szt.","value":37.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/klamka-ergo-na-kwadratowym-szyldzie-na-wkladke-13-x-12-x-5-cm-czarna
  {"store":"bricomarche","sku":"klamka-ergo-na-kwadratowym-szyldzie-na-wkladke-13-x-12-x-5-cm-czarna","sourceUrl":"https://www.bricomarche.pl/klamka-ergo-na-kwadratowym-szyldzie-na-wkladke-13-x-12-x-5-cm-czarna","currency":"PLN","unit":"szt.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/klamka-ergo-na-kwadratowym-szyldzie-na-wkladke-13-x-12-x-5-cm-srebrna
  {"store":"bricomarche","sku":"klamka-ergo-na-kwadratowym-szyldzie-na-wkladke-13-x-12-x-5-cm-srebrna","sourceUrl":"https://www.bricomarche.pl/klamka-ergo-na-kwadratowym-szyldzie-na-wkladke-13-x-12-x-5-cm-srebrna","currency":"PLN","unit":"szt.","value":37.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/klamka-ergo-na-kwadratowym-szyldzie-wc-13-x-12-x-5-cm-czarna
  {"store":"bricomarche","sku":"klamka-ergo-na-kwadratowym-szyldzie-wc-13-x-12-x-5-cm-czarna","sourceUrl":"https://www.bricomarche.pl/klamka-ergo-na-kwadratowym-szyldzie-wc-13-x-12-x-5-cm-czarna","currency":"PLN","unit":"szt.","value":41.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/klamka-ergo-na-kwadratowym-szyldzie-wc-13-x-12-x-5-cm-srebrna
  {"store":"bricomarche","sku":"klamka-ergo-na-kwadratowym-szyldzie-wc-13-x-12-x-5-cm-srebrna","sourceUrl":"https://www.bricomarche.pl/klamka-ergo-na-kwadratowym-szyldzie-wc-13-x-12-x-5-cm-srebrna","currency":"PLN","unit":"szt.","value":41.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/klamka-szyfrowa-czarna-z-klawiatura-dotykowa-czytnikiem-linii-papilarnych-i-funkcja-smart-virone
  {"store":"bricomarche","sku":"klamka-szyfrowa-czarna-z-klawiatura-dotykowa-czytnikiem-linii-papilarnych-i-funkcja-smart-virone","sourceUrl":"https://www.bricomarche.pl/klamka-szyfrowa-czarna-z-klawiatura-dotykowa-czytnikiem-linii-papilarnych-i-funkcja-smart-virone","currency":"PLN","unit":"szt.","value":279,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/klamka-uno-czarna-na-okraglym-szyldzie-do-wc-italian-line
  {"store":"bricomarche","sku":"klamka-uno-czarna-na-okraglym-szyldzie-do-wc-italian-line","sourceUrl":"https://www.bricomarche.pl/klamka-uno-czarna-na-okraglym-szyldzie-do-wc-italian-line","currency":"PLN","unit":"szt.","value":41.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/klamka-uno-czarna-na-okraglym-szyldzie-na-klucz-italian-line
  {"store":"bricomarche","sku":"klamka-uno-czarna-na-okraglym-szyldzie-na-klucz-italian-line","sourceUrl":"https://www.bricomarche.pl/klamka-uno-czarna-na-okraglym-szyldzie-na-klucz-italian-line","currency":"PLN","unit":"szt.","value":37.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/klamka-uno-czarna-na-okraglym-szyldzie-na-wklad-italian-line
  {"store":"bricomarche","sku":"klamka-uno-czarna-na-okraglym-szyldzie-na-wklad-italian-line","sourceUrl":"https://www.bricomarche.pl/klamka-uno-czarna-na-okraglym-szyldzie-na-wklad-italian-line","currency":"PLN","unit":"szt.","value":37.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/klamka-uno-srebrna-na-okraglym-szyldzie-do-wc-italian-line
  {"store":"bricomarche","sku":"klamka-uno-srebrna-na-okraglym-szyldzie-do-wc-italian-line","sourceUrl":"https://www.bricomarche.pl/klamka-uno-srebrna-na-okraglym-szyldzie-do-wc-italian-line","currency":"PLN","unit":"szt.","value":41.99,"fetchedAt":"2027-01-01"},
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
  // source: https://www.bricomarche.pl/klucz-do-rusztowan-19x22-mm-topex
  {"store":"bricomarche","sku":"klucz-do-rusztowan-19x22-mm-topex","sourceUrl":"https://www.bricomarche.pl/klucz-do-rusztowan-19x22-mm-topex","currency":"PLN","unit":"szt.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/klucz-dynamometryczny-1-2-10-110-nm-yato
  {"store":"bricomarche","sku":"klucz-dynamometryczny-1-2-10-110-nm-yato","sourceUrl":"https://www.bricomarche.pl/klucz-dynamometryczny-1-2-10-110-nm-yato","currency":"PLN","unit":"szt.","value":129,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/klucz-dynamometryczny-1-2-20-220-nm-yato
  {"store":"bricomarche","sku":"klucz-dynamometryczny-1-2-20-220-nm-yato","sourceUrl":"https://www.bricomarche.pl/klucz-dynamometryczny-1-2-20-220-nm-yato","currency":"PLN","unit":"szt.","value":129,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/klucz-nastawny-300-mm-zakres-0-35-mm-top-tools
  {"store":"bricomarche","sku":"klucz-nastawny-300-mm-zakres-0-35-mm-top-tools","sourceUrl":"https://www.bricomarche.pl/klucz-nastawny-300-mm-zakres-0-35-mm-top-tools","currency":"PLN","unit":"szt.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/klucz-plasko-oczkowy-6-22-mm-zestaw-12-sztuk-top-tools
  {"store":"bricomarche","sku":"klucz-plasko-oczkowy-6-22-mm-zestaw-12-sztuk-top-tools","sourceUrl":"https://www.bricomarche.pl/klucz-plasko-oczkowy-6-22-mm-zestaw-12-sztuk-top-tools","currency":"PLN","unit":"szt.","value":27.99,"fetchedAt":"2027-01-01"},
];
const batch1: readonly ShopPrice[] = [
  // source: https://www.bricomarche.pl/klucz-szesciokatny-2-0-10-mm-zestaw-8-sztuk-top-tools
  {"store":"bricomarche","sku":"klucz-szesciokatny-2-0-10-mm-zestaw-8-sztuk-top-tools","sourceUrl":"https://www.bricomarche.pl/klucz-szesciokatny-2-0-10-mm-zestaw-8-sztuk-top-tools","currency":"PLN","unit":"szt.","value":7.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kolek-ramowy-rozporowy-z-wkretem-z-lbem-szesciokatnym-10-x-140-wkret-met-2
  {"store":"bricomarche","sku":"kolek-ramowy-rozporowy-z-wkretem-z-lbem-szesciokatnym-10-x-140-wkret-met-2","sourceUrl":"https://www.bricomarche.pl/kolek-ramowy-rozporowy-z-wkretem-z-lbem-szesciokatnym-10-x-140-wkret-met-2","currency":"PLN","unit":"szt.","value":3.99,"fetchedAt":"2027-01-01"},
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
  // source: https://www.bricomarche.pl/kompakt-wc-210-senator-zenit-010-3-6-l-deska-pp-mito
  {"store":"bricomarche","sku":"kompakt-wc-210-senator-zenit-010-3-6-l-deska-pp-mito","sourceUrl":"https://www.bricomarche.pl/kompakt-wc-210-senator-zenit-010-3-6-l-deska-pp-mito","currency":"PLN","unit":"szt.","value":299,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kompakt-wc-696-cersania-simpleon-010-3-6-l-deska-slim-dur-mito
  {"store":"bricomarche","sku":"kompakt-wc-696-cersania-simpleon-010-3-6-l-deska-slim-dur-mito","sourceUrl":"https://www.bricomarche.pl/kompakt-wc-696-cersania-simpleon-010-3-6-l-deska-slim-dur-mito","currency":"PLN","unit":"szt.","value":599,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kompakt-wc-698-cersania-ii-simpleon-010-3-6-l-deska-dur-mito
  {"store":"bricomarche","sku":"kompakt-wc-698-cersania-ii-simpleon-010-3-6-l-deska-dur-mito","sourceUrl":"https://www.bricomarche.pl/kompakt-wc-698-cersania-ii-simpleon-010-3-6-l-deska-dur-mito","currency":"PLN","unit":"szt.","value":617,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kompakt-wc-778-zip-simpleon-010-3-5-l-deska-dur-mito
  {"store":"bricomarche","sku":"kompakt-wc-778-zip-simpleon-010-3-5-l-deska-dur-mito","sourceUrl":"https://www.bricomarche.pl/kompakt-wc-778-zip-simpleon-010-3-5-l-deska-dur-mito","currency":"PLN","unit":"szt.","value":579,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kompakt-wc-780-zip-simpleon-010-3-5-l-deska-slim-mito
  {"store":"bricomarche","sku":"kompakt-wc-780-zip-simpleon-010-3-5-l-deska-slim-mito","sourceUrl":"https://www.bricomarche.pl/kompakt-wc-780-zip-simpleon-010-3-5-l-deska-slim-mito","currency":"PLN","unit":"szt.","value":549,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kompakt-wc-782-zip-simpleon-020-3-5-l-deska-dur-mito
  {"store":"bricomarche","sku":"kompakt-wc-782-zip-simpleon-020-3-5-l-deska-dur-mito","sourceUrl":"https://www.bricomarche.pl/kompakt-wc-782-zip-simpleon-020-3-5-l-deska-dur-mito","currency":"PLN","unit":"szt.","value":617,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kompakt-wc-784-zip-simpleon-020-3-5-l-deska-slim-dur-mito
  {"store":"bricomarche","sku":"kompakt-wc-784-zip-simpleon-020-3-5-l-deska-slim-dur-mito","sourceUrl":"https://www.bricomarche.pl/kompakt-wc-784-zip-simpleon-020-3-5-l-deska-slim-dur-mito","currency":"PLN","unit":"szt.","value":649,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kompakt-wc-926-se010-3-6-l-deska-pp-mito
  {"store":"bricomarche","sku":"kompakt-wc-926-se010-3-6-l-deska-pp-mito","sourceUrl":"https://www.bricomarche.pl/kompakt-wc-926-se010-3-6-l-deska-pp-mito","currency":"PLN","unit":"szt.","value":269.48,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kompakt-wc-kaskada-206-010-3-6-l-z-deska-pp-mito
  {"store":"bricomarche","sku":"kompakt-wc-kaskada-206-010-3-6-l-z-deska-pp-mito","sourceUrl":"https://www.bricomarche.pl/kompakt-wc-kaskada-206-010-3-6-l-z-deska-pp-mito","currency":"PLN","unit":"szt.","value":247,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/komplet-do-mocowania-muszli-ustepowej-10-x-50-wkret-met-4
  {"store":"bricomarche","sku":"komplet-do-mocowania-muszli-ustepowej-10-x-50-wkret-met-4","sourceUrl":"https://www.bricomarche.pl/komplet-do-mocowania-muszli-ustepowej-10-x-50-wkret-met-4","currency":"PLN","unit":"opak.","value":4.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/komplet-do-mocowania-pisuaru-12-x-80-wkret-met
  {"store":"bricomarche","sku":"komplet-do-mocowania-pisuaru-12-x-80-wkret-met","sourceUrl":"https://www.bricomarche.pl/komplet-do-mocowania-pisuaru-12-x-80-wkret-met","currency":"PLN","unit":"opak.","value":9.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/komplet-do-mocowania-pisuaru-14-x-80-wkret-met-2
  {"store":"bricomarche","sku":"komplet-do-mocowania-pisuaru-14-x-80-wkret-met-2","sourceUrl":"https://www.bricomarche.pl/komplet-do-mocowania-pisuaru-14-x-80-wkret-met-2","currency":"PLN","unit":"opak.","value":17.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/komplet-do-mocowania-umywalki-12-x-80-wkret-met
  {"store":"bricomarche","sku":"komplet-do-mocowania-umywalki-12-x-80-wkret-met","sourceUrl":"https://www.bricomarche.pl/komplet-do-mocowania-umywalki-12-x-80-wkret-met","currency":"PLN","unit":"opak.","value":6.98,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/komplet-do-mocowania-umywalki-12-x-80-wkret-met-2
  {"store":"bricomarche","sku":"komplet-do-mocowania-umywalki-12-x-80-wkret-met-2","sourceUrl":"https://www.bricomarche.pl/komplet-do-mocowania-umywalki-12-x-80-wkret-met-2","currency":"PLN","unit":"opak.","value":6.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/komplet-lakierniczy-5-czesci-higo-ega
  {"store":"bricomarche","sku":"komplet-lakierniczy-5-czesci-higo-ega","sourceUrl":"https://www.bricomarche.pl/komplet-lakierniczy-5-czesci-higo-ega","currency":"PLN","unit":"szt.","value":177,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/komplet-pistolet-termiczny-6-paleczek-kleju-pattex
  {"store":"bricomarche","sku":"komplet-pistolet-termiczny-6-paleczek-kleju-pattex","sourceUrl":"https://www.bricomarche.pl/komplet-pistolet-termiczny-6-paleczek-kleju-pattex","currency":"PLN","unit":"szt.","value":69.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/koncowka-dwustronna-krzyzowa-i-plaska-ph2-x-sl6-50-mm-zestaw-2-szt-drel
  {"store":"bricomarche","sku":"koncowka-dwustronna-krzyzowa-i-plaska-ph2-x-sl6-50-mm-zestaw-2-szt-drel","sourceUrl":"https://www.bricomarche.pl/koncowka-dwustronna-krzyzowa-i-plaska-ph2-x-sl6-50-mm-zestaw-2-szt-drel","currency":"PLN","unit":"szt.","value":2.89,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/koncowka-krzyzowa-pz2-x-25-mm-zestaw-30-szt-drel
  {"store":"bricomarche","sku":"koncowka-krzyzowa-pz2-x-25-mm-zestaw-30-szt-drel","sourceUrl":"https://www.bricomarche.pl/koncowka-krzyzowa-pz2-x-25-mm-zestaw-30-szt-drel","currency":"PLN","unit":"szt.","value":17.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/koncowka-krzyzowa-tytanowana-ph2-x-100-mm-jufisto
  {"store":"bricomarche","sku":"koncowka-krzyzowa-tytanowana-ph2-x-100-mm-jufisto","sourceUrl":"https://www.bricomarche.pl/koncowka-krzyzowa-tytanowana-ph2-x-100-mm-jufisto","currency":"PLN","unit":"szt.","value":9.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/koncowka-krzyzowa-tytanowana-ph2-x-50-mm-zestaw-10-szt-jufisto
  {"store":"bricomarche","sku":"koncowka-krzyzowa-tytanowana-ph2-x-50-mm-zestaw-10-szt-jufisto","sourceUrl":"https://www.bricomarche.pl/koncowka-krzyzowa-tytanowana-ph2-x-50-mm-zestaw-10-szt-jufisto","currency":"PLN","unit":"szt.","value":33.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/koncowka-krzyzowa-tytanowana-ph2-x-75-mm-jufisto
  {"store":"bricomarche","sku":"koncowka-krzyzowa-tytanowana-ph2-x-75-mm-jufisto","sourceUrl":"https://www.bricomarche.pl/koncowka-krzyzowa-tytanowana-ph2-x-75-mm-jufisto","currency":"PLN","unit":"szt.","value":6.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/koncowka-krzyzowa-z-ogranicznikiem-pz2-x-25-mm-zestaw-2-sztuki-condor
  {"store":"bricomarche","sku":"koncowka-krzyzowa-z-ogranicznikiem-pz2-x-25-mm-zestaw-2-sztuki-condor","sourceUrl":"https://www.bricomarche.pl/koncowka-krzyzowa-z-ogranicznikiem-pz2-x-25-mm-zestaw-2-sztuki-condor","currency":"PLN","unit":"szt.","value":4.19,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/koncowka-wkretakowa-i-nasadki-z-uchwytem-zestaw-22-sztuki-top-tools
  {"store":"bricomarche","sku":"koncowka-wkretakowa-i-nasadki-z-uchwytem-zestaw-22-sztuki-top-tools","sourceUrl":"https://www.bricomarche.pl/koncowka-wkretakowa-i-nasadki-z-uchwytem-zestaw-22-sztuki-top-tools","currency":"PLN","unit":"szt.","value":42.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/koncowka-wkretakowa-precyzyjne-z-uchwytem-37-sztuk-topex
  {"store":"bricomarche","sku":"koncowka-wkretakowa-precyzyjne-z-uchwytem-37-sztuk-topex","sourceUrl":"https://www.bricomarche.pl/koncowka-wkretakowa-precyzyjne-z-uchwytem-37-sztuk-topex","currency":"PLN","unit":"szt.","value":52.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/koncowka-wkretakowa-precyzyjne-z-uchwytem-zestaw-32-sztuki-topex
  {"store":"bricomarche","sku":"koncowka-wkretakowa-precyzyjne-z-uchwytem-zestaw-32-sztuki-topex","sourceUrl":"https://www.bricomarche.pl/koncowka-wkretakowa-precyzyjne-z-uchwytem-zestaw-32-sztuki-topex","currency":"PLN","unit":"szt.","value":36.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/koncowka-wkretakowa-tx30-x-50-mm-graphite
  {"store":"bricomarche","sku":"koncowka-wkretakowa-tx30-x-50-mm-graphite","sourceUrl":"https://www.bricomarche.pl/koncowka-wkretakowa-tx30-x-50-mm-graphite","currency":"PLN","unit":"szt.","value":9.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/koncowka-wkretakowa-z-uchwytem-zestaw-6-sztuk-top-tools
  {"store":"bricomarche","sku":"koncowka-wkretakowa-z-uchwytem-zestaw-6-sztuk-top-tools","sourceUrl":"https://www.bricomarche.pl/koncowka-wkretakowa-z-uchwytem-zestaw-6-sztuk-top-tools","currency":"PLN","unit":"szt.","value":10.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/koncowka-wkretakowa-z-uchwytem-zestaw-99-sztuk-neo
  {"store":"bricomarche","sku":"koncowka-wkretakowa-z-uchwytem-zestaw-99-sztuk-neo","sourceUrl":"https://www.bricomarche.pl/koncowka-wkretakowa-z-uchwytem-zestaw-99-sztuk-neo","currency":"PLN","unit":"szt.","value":117,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/koncowka-wkretakowa-zestaw-22-sztuki-graphite
  {"store":"bricomarche","sku":"koncowka-wkretakowa-zestaw-22-sztuki-graphite","sourceUrl":"https://www.bricomarche.pl/koncowka-wkretakowa-zestaw-22-sztuki-graphite","currency":"PLN","unit":"szt.","value":92.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/koncowka-wyciskacza-21b330-i-21b360-topex
  {"store":"bricomarche","sku":"koncowka-wyciskacza-21b330-i-21b360-topex","sourceUrl":"https://www.bricomarche.pl/koncowka-wyciskacza-21b330-i-21b360-topex","currency":"PLN","unit":"szt.","value":5.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/konektor-kablowy-prosty-3-x-1-5-mm2-orno
  {"store":"bricomarche","sku":"konektor-kablowy-prosty-3-x-1-5-mm2-orno","sourceUrl":"https://www.bricomarche.pl/konektor-kablowy-prosty-3-x-1-5-mm2-orno","currency":"PLN","unit":"szt.","value":11.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/konektor-kablowy-prosty-3-x-4-mm2-orno
  {"store":"bricomarche","sku":"konektor-kablowy-prosty-3-x-4-mm2-orno","sourceUrl":"https://www.bricomarche.pl/konektor-kablowy-prosty-3-x-4-mm2-orno","currency":"PLN","unit":"szt.","value":12.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/konektor-kablowy-trojnik-t-3-x-4-mm2-orno
  {"store":"bricomarche","sku":"konektor-kablowy-trojnik-t-3-x-4-mm2-orno","sourceUrl":"https://www.bricomarche.pl/konektor-kablowy-trojnik-t-3-x-4-mm2-orno","currency":"PLN","unit":"szt.","value":24.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/korek-axus-klik-klak-1-1-4-mosiezny-duzy-grzybek-ceramiczny-bialy-blister-z-zawieszka
  {"store":"bricomarche","sku":"korek-axus-klik-klak-1-1-4-mosiezny-duzy-grzybek-ceramiczny-bialy-blister-z-zawieszka","sourceUrl":"https://www.bricomarche.pl/korek-axus-klik-klak-1-1-4-mosiezny-duzy-grzybek-ceramiczny-bialy-blister-z-zawieszka","currency":"PLN","unit":"szt.","value":65.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/korek-gumowy-zlew-umywalka-uniwersalny
  {"store":"bricomarche","sku":"korek-gumowy-zlew-umywalka-uniwersalny","sourceUrl":"https://www.bricomarche.pl/korek-gumowy-zlew-umywalka-uniwersalny","currency":"PLN","unit":"szt.","value":6.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/korek-syfonu-umywalki-bialy-z-lancuszkiem-1-szt
  {"store":"bricomarche","sku":"korek-syfonu-umywalki-bialy-z-lancuszkiem-1-szt","sourceUrl":"https://www.bricomarche.pl/korek-syfonu-umywalki-bialy-z-lancuszkiem-1-szt","currency":"PLN","unit":"szt.","value":10.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/korek-syfonu-wanny-bialy-z-lancuszkiem-1-szt
  {"store":"bricomarche","sku":"korek-syfonu-wanny-bialy-z-lancuszkiem-1-szt","sourceUrl":"https://www.bricomarche.pl/korek-syfonu-wanny-bialy-z-lancuszkiem-1-szt","currency":"PLN","unit":"szt.","value":7.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/korek-syfonu-zlewu-bialy-z-lancuszkiem
  {"store":"bricomarche","sku":"korek-syfonu-zlewu-bialy-z-lancuszkiem","sourceUrl":"https://www.bricomarche.pl/korek-syfonu-zlewu-bialy-z-lancuszkiem","currency":"PLN","unit":"szt.","value":7.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/korek-uniwersalny-z-uchwytem-i-oslona-chromowana-fi-38-5-mm-wadep
  {"store":"bricomarche","sku":"korek-uniwersalny-z-uchwytem-i-oslona-chromowana-fi-38-5-mm-wadep","sourceUrl":"https://www.bricomarche.pl/korek-uniwersalny-z-uchwytem-i-oslona-chromowana-fi-38-5-mm-wadep","currency":"PLN","unit":"szt.","value":7.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/korek-uniwersalny-z-uchwytem-i-oslona-chromowana-fi-45-5-mm-wadep
  {"store":"bricomarche","sku":"korek-uniwersalny-z-uchwytem-i-oslona-chromowana-fi-45-5-mm-wadep","sourceUrl":"https://www.bricomarche.pl/korek-uniwersalny-z-uchwytem-i-oslona-chromowana-fi-45-5-mm-wadep","currency":"PLN","unit":"szt.","value":8.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/korek-zlew-wanna
  {"store":"bricomarche","sku":"korek-zlew-wanna","sourceUrl":"https://www.bricomarche.pl/korek-zlew-wanna","currency":"PLN","unit":"szt.","value":2.29,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/korpus-wentylatora-silent-100h
  {"store":"bricomarche","sku":"korpus-wentylatora-silent-100h","sourceUrl":"https://www.bricomarche.pl/korpus-wentylatora-silent-100h","currency":"PLN","unit":"szt.","value":149,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/korpus-wentylatora-silent-125h
  {"store":"bricomarche","sku":"korpus-wentylatora-silent-125h","sourceUrl":"https://www.bricomarche.pl/korpus-wentylatora-silent-125h","currency":"PLN","unit":"szt.","value":159,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/korpus-wentylatora-silent-125t
  {"store":"bricomarche","sku":"korpus-wentylatora-silent-125t","sourceUrl":"https://www.bricomarche.pl/korpus-wentylatora-silent-125t","currency":"PLN","unit":"szt.","value":138.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kotwa-rozporowa-kt-8-x-45-andpol
  {"store":"bricomarche","sku":"kotwa-rozporowa-kt-8-x-45-andpol","sourceUrl":"https://www.bricomarche.pl/kotwa-rozporowa-kt-8-x-45-andpol","currency":"PLN","unit":"opak.","value":6.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kratka-140-x-300-mm-z-siatka-biala
  {"store":"bricomarche","sku":"kratka-140-x-300-mm-z-siatka-biala","sourceUrl":"https://www.bricomarche.pl/kratka-140-x-300-mm-z-siatka-biala","currency":"PLN","unit":"szt.","value":28.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kratka-190-x-190-mm-z-siatka-biala
  {"store":"bricomarche","sku":"kratka-190-x-190-mm-z-siatka-biala","sourceUrl":"https://www.bricomarche.pl/kratka-190-x-190-mm-z-siatka-biala","currency":"PLN","unit":"szt.","value":27.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kratka-do-zlewu-28-x-28-cm-szara-practic
  {"store":"bricomarche","sku":"kratka-do-zlewu-28-x-28-cm-szara-practic","sourceUrl":"https://www.bricomarche.pl/kratka-do-zlewu-28-x-28-cm-szara-practic","currency":"PLN","unit":"szt.","value":8.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kratka-do-zlewu-29-x-29-cm-biala-practic
  {"store":"bricomarche","sku":"kratka-do-zlewu-29-x-29-cm-biala-practic","sourceUrl":"https://www.bricomarche.pl/kratka-do-zlewu-29-x-29-cm-biala-practic","currency":"PLN","unit":"szt.","value":8.5,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kratka-do-zlewu-okragla-biala-practic
  {"store":"bricomarche","sku":"kratka-do-zlewu-okragla-biala-practic","sourceUrl":"https://www.bricomarche.pl/kratka-do-zlewu-okragla-biala-practic","currency":"PLN","unit":"szt.","value":8.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kratka-do-zlewu-okragla-szara-practic
  {"store":"bricomarche","sku":"kratka-do-zlewu-okragla-szara-practic","sourceUrl":"https://www.bricomarche.pl/kratka-do-zlewu-okragla-szara-practic","currency":"PLN","unit":"szt.","value":8.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kratka-okragla-z-siatka-100-mm-bezowa
  {"store":"bricomarche","sku":"kratka-okragla-z-siatka-100-mm-bezowa","sourceUrl":"https://www.bricomarche.pl/kratka-okragla-z-siatka-100-mm-bezowa","currency":"PLN","unit":"szt.","value":3.69,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/kuweta-malarska-flowtray-581-x-385-x-112-mm-rs
  {"store":"bricomarche","sku":"kuweta-malarska-flowtray-581-x-385-x-112-mm-rs","sourceUrl":"https://www.bricomarche.pl/kuweta-malarska-flowtray-581-x-385-x-112-mm-rs","currency":"PLN","unit":"szt.","value":29.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lacznik-do-szynoprzewodow-connector-l-black-horoz
  {"store":"bricomarche","sku":"lacznik-do-szynoprzewodow-connector-l-black-horoz","sourceUrl":"https://www.bricomarche.pl/lacznik-do-szynoprzewodow-connector-l-black-horoz","currency":"PLN","unit":"szt.","value":19.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lacznik-do-szynoprzewodow-connector-l-white-horoz
  {"store":"bricomarche","sku":"lacznik-do-szynoprzewodow-connector-l-white-horoz","sourceUrl":"https://www.bricomarche.pl/lacznik-do-szynoprzewodow-connector-l-white-horoz","currency":"PLN","unit":"szt.","value":19.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lacznik-gniazdo-2p-z-aquatic-mini-bialo-czarny-orno
  {"store":"bricomarche","sku":"lacznik-gniazdo-2p-z-aquatic-mini-bialo-czarny-orno","sourceUrl":"https://www.bricomarche.pl/lacznik-gniazdo-2p-z-aquatic-mini-bialo-czarny-orno","currency":"PLN","unit":"szt.","value":24.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lacznik-jednobiegunowy-10-ax-bialy-simon-54-premium
  {"store":"bricomarche","sku":"lacznik-jednobiegunowy-10-ax-bialy-simon-54-premium","sourceUrl":"https://www.bricomarche.pl/lacznik-jednobiegunowy-10-ax-bialy-simon-54-premium","currency":"PLN","unit":"szt.","value":17.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lacznik-jednobiegunowy-akcent-bialy
  {"store":"bricomarche","sku":"lacznik-jednobiegunowy-akcent-bialy","sourceUrl":"https://www.bricomarche.pl/lacznik-jednobiegunowy-akcent-bialy","currency":"PLN","unit":"szt.","value":11.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lacznik-jednobiegunowy-modul-10-ax-250-v-zaciski-srub-bialy-simon10
  {"store":"bricomarche","sku":"lacznik-jednobiegunowy-modul-10-ax-250-v-zaciski-srub-bialy-simon10","sourceUrl":"https://www.bricomarche.pl/lacznik-jednobiegunowy-modul-10-ax-250-v-zaciski-srub-bialy-simon10","currency":"PLN","unit":"szt.","value":8.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lacznik-jednobiegunowy-natynkowy-bialy-todo-orno
  {"store":"bricomarche","sku":"lacznik-jednobiegunowy-natynkowy-bialy-todo-orno","sourceUrl":"https://www.bricomarche.pl/lacznik-jednobiegunowy-natynkowy-bialy-todo-orno","currency":"PLN","unit":"szt.","value":4.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lacznik-krzyzowy-10ax-bialy-simon-54-premium
  {"store":"bricomarche","sku":"lacznik-krzyzowy-10ax-bialy-simon-54-premium","sourceUrl":"https://www.bricomarche.pl/lacznik-krzyzowy-10ax-bialy-simon-54-premium","currency":"PLN","unit":"szt.","value":26.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lacznik-krzyzowy-czarny-lp-4-simon10
  {"store":"bricomarche","sku":"lacznik-krzyzowy-czarny-lp-4-simon10","sourceUrl":"https://www.bricomarche.pl/lacznik-krzyzowy-czarny-lp-4-simon10","currency":"PLN","unit":"szt.","value":24.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lacznik-krzyzowy-modul-10-ax-250-v-zaciski-srubowe-simon10
  {"store":"bricomarche","sku":"lacznik-krzyzowy-modul-10-ax-250-v-zaciski-srubowe-simon10","sourceUrl":"https://www.bricomarche.pl/lacznik-krzyzowy-modul-10-ax-250-v-zaciski-srubowe-simon10","currency":"PLN","unit":"szt.","value":16.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lacznik-krzyzowy-vega-bialy
  {"store":"bricomarche","sku":"lacznik-krzyzowy-vega-bialy","sourceUrl":"https://www.bricomarche.pl/lacznik-krzyzowy-vega-bialy","currency":"PLN","unit":"szt.","value":16.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lacznik-podswietlany-schodowy-10-ax-bialy-simon-54-premium
  {"store":"bricomarche","sku":"lacznik-podswietlany-schodowy-10-ax-bialy-simon-54-premium","sourceUrl":"https://www.bricomarche.pl/lacznik-podswietlany-schodowy-10-ax-bialy-simon-54-premium","currency":"PLN","unit":"szt.","value":26.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lacznik-podwojny-vega-bialy
  {"store":"bricomarche","sku":"lacznik-podwojny-vega-bialy","sourceUrl":"https://www.bricomarche.pl/lacznik-podwojny-vega-bialy","currency":"PLN","unit":"szt.","value":10.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lacznik-pojedynczy-vega-bialy
  {"store":"bricomarche","sku":"lacznik-pojedynczy-vega-bialy","sourceUrl":"https://www.bricomarche.pl/lacznik-pojedynczy-vega-bialy","currency":"PLN","unit":"szt.","value":8.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lacznik-schodowy-10-ax-bialy-simon-54-premium
  {"store":"bricomarche","sku":"lacznik-schodowy-10-ax-bialy-simon-54-premium","sourceUrl":"https://www.bricomarche.pl/lacznik-schodowy-10-ax-bialy-simon-54-premium","currency":"PLN","unit":"szt.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lacznik-schodowy-modul-10-ax-250-v-zaciski-srub-bialy-simon10
  {"store":"bricomarche","sku":"lacznik-schodowy-modul-10-ax-250-v-zaciski-srub-bialy-simon10","sourceUrl":"https://www.bricomarche.pl/lacznik-schodowy-modul-10-ax-250-v-zaciski-srub-bialy-simon10","currency":"PLN","unit":"szt.","value":12.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lacznik-schodowy-podwojny-czarny-simon10
  {"store":"bricomarche","sku":"lacznik-schodowy-podwojny-czarny-simon10","sourceUrl":"https://www.bricomarche.pl/lacznik-schodowy-podwojny-czarny-simon10","currency":"PLN","unit":"szt.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lacznik-schodowy-podwojny-modul-10-ax-250-v-zaciski-srub-bialy-simon10
  {"store":"bricomarche","sku":"lacznik-schodowy-podwojny-modul-10-ax-250-v-zaciski-srub-bialy-simon10","sourceUrl":"https://www.bricomarche.pl/lacznik-schodowy-podwojny-modul-10-ax-250-v-zaciski-srub-bialy-simon10","currency":"PLN","unit":"szt.","value":26.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lacznik-swiatlo-lp-5v-bialy-vega-polmark
  {"store":"bricomarche","sku":"lacznik-swiatlo-lp-5v-bialy-vega-polmark","sourceUrl":"https://www.bricomarche.pl/lacznik-swiatlo-lp-5v-bialy-vega-polmark","currency":"PLN","unit":"szt.","value":12.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lacznik-swiecznikowy-10-ax-bialy-simon-54-premium
  {"store":"bricomarche","sku":"lacznik-swiecznikowy-10-ax-bialy-simon-54-premium","sourceUrl":"https://www.bricomarche.pl/lacznik-swiecznikowy-10-ax-bialy-simon-54-premium","currency":"PLN","unit":"szt.","value":19.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lacznik-zaluzjowy-lp-7v-bialy-vega
  {"store":"bricomarche","sku":"lacznik-zaluzjowy-lp-7v-bialy-vega","sourceUrl":"https://www.bricomarche.pl/lacznik-zaluzjowy-lp-7v-bialy-vega","currency":"PLN","unit":"szt.","value":15.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ladowarka-do-elektronarzedzi-18-v-2-2-a-yato
  {"store":"bricomarche","sku":"ladowarka-do-elektronarzedzi-18-v-2-2-a-yato","sourceUrl":"https://www.bricomarche.pl/ladowarka-do-elektronarzedzi-18-v-2-2-a-yato","currency":"PLN","unit":"szt.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lamele-scienne-stegu-linea-slim-265-x-15-cm-debowo-czarny
  {"store":"bricomarche","sku":"lamele-scienne-stegu-linea-slim-265-x-15-cm-debowo-czarny","sourceUrl":"https://www.bricomarche.pl/lamele-scienne-stegu-linea-slim-265-x-15-cm-debowo-czarny","currency":"PLN","unit":"szt.","value":127,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lamele-scienne-stegu-linea-slim-265-x-15-cm-granatowo-czarny
  {"store":"bricomarche","sku":"lamele-scienne-stegu-linea-slim-265-x-15-cm-granatowo-czarny","sourceUrl":"https://www.bricomarche.pl/lamele-scienne-stegu-linea-slim-265-x-15-cm-granatowo-czarny","currency":"PLN","unit":"szt.","value":99.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lamele-scienne-stegu-linea-slim-265-x-15-cm-kremowo-czarny
  {"store":"bricomarche","sku":"lamele-scienne-stegu-linea-slim-265-x-15-cm-kremowo-czarny","sourceUrl":"https://www.bricomarche.pl/lamele-scienne-stegu-linea-slim-265-x-15-cm-kremowo-czarny","currency":"PLN","unit":"szt.","value":99.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lamele-scienne-stegu-linea-slim-265-x-15-cm-zielono-czarny
  {"store":"bricomarche","sku":"lamele-scienne-stegu-linea-slim-265-x-15-cm-zielono-czarny","sourceUrl":"https://www.bricomarche.pl/lamele-scienne-stegu-linea-slim-265-x-15-cm-zielono-czarny","currency":"PLN","unit":"szt.","value":99.99,"fetchedAt":"2027-01-01"},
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
  // source: https://www.bricomarche.pl/lata-gipsowka-250-cm-faster-tools
  {"store":"bricomarche","sku":"lata-gipsowka-250-cm-faster-tools","sourceUrl":"https://www.bricomarche.pl/lata-gipsowka-250-cm-faster-tools","currency":"PLN","unit":"szt.","value":117,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lata-murarska-1-5-m-60-x-30-mm
  {"store":"bricomarche","sku":"lata-murarska-1-5-m-60-x-30-mm","sourceUrl":"https://www.bricomarche.pl/lata-murarska-1-5-m-60-x-30-mm","currency":"PLN","unit":"szt.","value":64.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lata-murarska-3-m-z-poziomica
  {"store":"bricomarche","sku":"lata-murarska-3-m-z-poziomica","sourceUrl":"https://www.bricomarche.pl/lata-murarska-3-m-z-poziomica","currency":"PLN","unit":"szt.","value":217,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lata-murarska-aluminiowa-prostokatna-2-0-m-proline-z-libelka
  {"store":"bricomarche","sku":"lata-murarska-aluminiowa-prostokatna-2-0-m-proline-z-libelka","sourceUrl":"https://www.bricomarche.pl/lata-murarska-aluminiowa-prostokatna-2-0-m-proline-z-libelka","currency":"PLN","unit":"szt.","value":135,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lata-murarska-aluminiowa-prostokatna-2-5-m-proline
  {"store":"bricomarche","sku":"lata-murarska-aluminiowa-prostokatna-2-5-m-proline","sourceUrl":"https://www.bricomarche.pl/lata-murarska-aluminiowa-prostokatna-2-5-m-proline","currency":"PLN","unit":"szt.","value":149,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lata-murarska-aluminiowa-trapezowa-1-2-m-proline-do-tynkow-gipsowych
  {"store":"bricomarche","sku":"lata-murarska-aluminiowa-trapezowa-1-2-m-proline-do-tynkow-gipsowych","sourceUrl":"https://www.bricomarche.pl/lata-murarska-aluminiowa-trapezowa-1-2-m-proline-do-tynkow-gipsowych","currency":"PLN","unit":"szt.","value":78.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lata-murarska-aluminiowa-trapezowa-1-5-m-proline-do-tynkow-gipsowych
  {"store":"bricomarche","sku":"lata-murarska-aluminiowa-trapezowa-1-5-m-proline-do-tynkow-gipsowych","sourceUrl":"https://www.bricomarche.pl/lata-murarska-aluminiowa-trapezowa-1-5-m-proline-do-tynkow-gipsowych","currency":"PLN","unit":"szt.","value":91.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lata-murarska-aluminiowa-trapezowa-2-0-m-proline-do-tynkow-gipsowych
  {"store":"bricomarche","sku":"lata-murarska-aluminiowa-trapezowa-2-0-m-proline-do-tynkow-gipsowych","sourceUrl":"https://www.bricomarche.pl/lata-murarska-aluminiowa-trapezowa-2-0-m-proline-do-tynkow-gipsowych","currency":"PLN","unit":"szt.","value":119.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lata-murarska-z-poziomica-1-5-m-hardy
  {"store":"bricomarche","sku":"lata-murarska-z-poziomica-1-5-m-hardy","sourceUrl":"https://www.bricomarche.pl/lata-murarska-z-poziomica-1-5-m-hardy","currency":"PLN","unit":"szt.","value":98.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lata-murarska-z-poziomica-2-5-m-hardy
  {"store":"bricomarche","sku":"lata-murarska-z-poziomica-2-5-m-hardy","sourceUrl":"https://www.bricomarche.pl/lata-murarska-z-poziomica-2-5-m-hardy","currency":"PLN","unit":"szt.","value":149,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lata-murarska-z-poziomica-2-m-hardy
  {"store":"bricomarche","sku":"lata-murarska-z-poziomica-2-m-hardy","sourceUrl":"https://www.bricomarche.pl/lata-murarska-z-poziomica-2-m-hardy","currency":"PLN","unit":"szt.","value":117,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lata-tynkarska-trapezowa-1-5-m
  {"store":"bricomarche","sku":"lata-tynkarska-trapezowa-1-5-m","sourceUrl":"https://www.bricomarche.pl/lata-tynkarska-trapezowa-1-5-m","currency":"PLN","unit":"szt.","value":78.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lata-tynkarska-trapezowa-2-5-m-hardy
  {"store":"bricomarche","sku":"lata-tynkarska-trapezowa-2-5-m-hardy","sourceUrl":"https://www.bricomarche.pl/lata-tynkarska-trapezowa-2-5-m-hardy","currency":"PLN","unit":"szt.","value":129,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lata-tynkarska-trapezowa-2-m-hardy
  {"store":"bricomarche","sku":"lata-tynkarska-trapezowa-2-m-hardy","sourceUrl":"https://www.bricomarche.pl/lata-tynkarska-trapezowa-2-m-hardy","currency":"PLN","unit":"szt.","value":89.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lata-tynkarska-trapezowa-3-m
  {"store":"bricomarche","sku":"lata-tynkarska-trapezowa-3-m","sourceUrl":"https://www.bricomarche.pl/lata-tynkarska-trapezowa-3-m","currency":"PLN","unit":"szt.","value":149,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lata-tynkarska-typ-h-1-5-m
  {"store":"bricomarche","sku":"lata-tynkarska-typ-h-1-5-m","sourceUrl":"https://www.bricomarche.pl/lata-tynkarska-typ-h-1-5-m","currency":"PLN","unit":"szt.","value":107,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lata-tynkarska-typ-h-2-5-m
  {"store":"bricomarche","sku":"lata-tynkarska-typ-h-2-5-m","sourceUrl":"https://www.bricomarche.pl/lata-tynkarska-typ-h-2-5-m","currency":"PLN","unit":"szt.","value":189,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lata-tynkarska-typ-h-2-m
  {"store":"bricomarche","sku":"lata-tynkarska-typ-h-2-m","sourceUrl":"https://www.bricomarche.pl/lata-tynkarska-typ-h-2-m","currency":"PLN","unit":"szt.","value":148.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lata-z-uchwytami-i-wskaznikami-250-cm-faster-tools
  {"store":"bricomarche","sku":"lata-z-uchwytami-i-wskaznikami-250-cm-faster-tools","sourceUrl":"https://www.bricomarche.pl/lata-z-uchwytami-i-wskaznikami-250-cm-faster-tools","currency":"PLN","unit":"szt.","value":159,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/listwa-podblatowa-3-gniazda-1-4-m
  {"store":"bricomarche","sku":"listwa-podblatowa-3-gniazda-1-4-m","sourceUrl":"https://www.bricomarche.pl/listwa-podblatowa-3-gniazda-1-4-m","currency":"PLN","unit":"szt.","value":93.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/listwa-podblatowa-4-gniazda-1-4-m
  {"store":"bricomarche","sku":"listwa-podblatowa-4-gniazda-1-4-m","sourceUrl":"https://www.bricomarche.pl/listwa-podblatowa-4-gniazda-1-4-m","currency":"PLN","unit":"szt.","value":109,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/listwa-przedluzacza-wpuszczana-w-blat-2-gniazda-2-x-usb-srebrna
  {"store":"bricomarche","sku":"listwa-przedluzacza-wpuszczana-w-blat-2-gniazda-2-x-usb-srebrna","sourceUrl":"https://www.bricomarche.pl/listwa-przedluzacza-wpuszczana-w-blat-2-gniazda-2-x-usb-srebrna","currency":"PLN","unit":"szt.","value":175,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/listwa-przedluzacza-wpuszczana-w-blat-3-gniazda-czarna
  {"store":"bricomarche","sku":"listwa-przedluzacza-wpuszczana-w-blat-3-gniazda-czarna","sourceUrl":"https://www.bricomarche.pl/listwa-przedluzacza-wpuszczana-w-blat-3-gniazda-czarna","currency":"PLN","unit":"szt.","value":157,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/listwa-przedluzacza-wpuszczana-w-blat-3-gniazda-srebrna
  {"store":"bricomarche","sku":"listwa-przedluzacza-wpuszczana-w-blat-3-gniazda-srebrna","sourceUrl":"https://www.bricomarche.pl/listwa-przedluzacza-wpuszczana-w-blat-3-gniazda-srebrna","currency":"PLN","unit":"szt.","value":179,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/listwa-przedluzacza-wpuszczana-w-blat-3-gniazda-srebrna-2
  {"store":"bricomarche","sku":"listwa-przedluzacza-wpuszczana-w-blat-3-gniazda-srebrna-2","sourceUrl":"https://www.bricomarche.pl/listwa-przedluzacza-wpuszczana-w-blat-3-gniazda-srebrna-2","currency":"PLN","unit":"szt.","value":157,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lustro-arsena-z-polka-biale-mont
  {"store":"bricomarche","sku":"lustro-arsena-z-polka-biale-mont","sourceUrl":"https://www.bricomarche.pl/lustro-arsena-z-polka-biale-mont","currency":"PLN","unit":"szt.","value":199,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/lustro-olivia-white
  {"store":"bricomarche","sku":"lustro-olivia-white","sourceUrl":"https://www.bricomarche.pl/lustro-olivia-white","currency":"PLN","unit":"szt.","value":617,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/masa-naprawcza-superlekka-szybkoschnaca-lt22-light-0-75-l-acryl-putz
  {"store":"bricomarche","sku":"masa-naprawcza-superlekka-szybkoschnaca-lt22-light-0-75-l-acryl-putz","sourceUrl":"https://www.bricomarche.pl/masa-naprawcza-superlekka-szybkoschnaca-lt22-light-0-75-l-acryl-putz","currency":"PLN","unit":"opak.","value":34.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/masa-szpachlowa-do-laczenia-plyt-g-k-smig-c-50-zbrojony-17-kg
  {"store":"bricomarche","sku":"masa-szpachlowa-do-laczenia-plyt-g-k-smig-c-50-zbrojony-17-kg","sourceUrl":"https://www.bricomarche.pl/masa-szpachlowa-do-laczenia-plyt-g-k-smig-c-50-zbrojony-17-kg","currency":"PLN","unit":"opak.","value":115.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/masa-szpachlowa-knauf-uniflott-5-kg-2
  {"store":"bricomarche","sku":"masa-szpachlowa-knauf-uniflott-5-kg-2","sourceUrl":"https://www.bricomarche.pl/masa-szpachlowa-knauf-uniflott-5-kg-2","currency":"PLN","unit":"opak.","value":33.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/masa-szpachlowa-naprawcza-elastyczna-330-g-dragon
  {"store":"bricomarche","sku":"masa-szpachlowa-naprawcza-elastyczna-330-g-dragon","sourceUrl":"https://www.bricomarche.pl/masa-szpachlowa-naprawcza-elastyczna-330-g-dragon","currency":"PLN","unit":"opak.","value":10.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/masa-szpachlowa-szybkoschnaca-lekka-100-ml-dragon
  {"store":"bricomarche","sku":"masa-szpachlowa-szybkoschnaca-lekka-100-ml-dragon","sourceUrl":"https://www.bricomarche.pl/masa-szpachlowa-szybkoschnaca-lekka-100-ml-dragon","currency":"PLN","unit":"opak.","value":9.99,"fetchedAt":"2027-01-01"},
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
  // source: https://www.bricomarche.pl/mata-do-zlewu-bable-29-x-29-cm-czarna-practic
  {"store":"bricomarche","sku":"mata-do-zlewu-bable-29-x-29-cm-czarna-practic","sourceUrl":"https://www.bricomarche.pl/mata-do-zlewu-bable-29-x-29-cm-czarna-practic","currency":"PLN","unit":"szt.","value":8.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mata-do-zlewu-okragla-czarna-practic
  {"store":"bricomarche","sku":"mata-do-zlewu-okragla-czarna-practic","sourceUrl":"https://www.bricomarche.pl/mata-do-zlewu-okragla-czarna-practic","currency":"PLN","unit":"szt.","value":8.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/miara-zwijana-stalowa-5-m-x-19-mm-top-tools
  {"store":"bricomarche","sku":"miara-zwijana-stalowa-5-m-x-19-mm-top-tools","sourceUrl":"https://www.bricomarche.pl/miara-zwijana-stalowa-5-m-x-19-mm-top-tools","currency":"PLN","unit":"szt.","value":11.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/miernik-cyfrowy
  {"store":"bricomarche","sku":"miernik-cyfrowy","sourceUrl":"https://www.bricomarche.pl/miernik-cyfrowy","currency":"PLN","unit":"szt.","value":42.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/miernik-uniwersalny-va-830b-vayox
  {"store":"bricomarche","sku":"miernik-uniwersalny-va-830b-vayox","sourceUrl":"https://www.bricomarche.pl/miernik-uniwersalny-va-830b-vayox","currency":"PLN","unit":"szt.","value":23.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-akumulatorowe-18-v
  {"store":"bricomarche","sku":"mieszadlo-akumulatorowe-18-v","sourceUrl":"https://www.bricomarche.pl/mieszadlo-akumulatorowe-18-v","currency":"PLN","unit":"szt.","value":467,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-budowlane-m14-120-x-600-mm-do-zapraw-klejowych
  {"store":"bricomarche","sku":"mieszadlo-budowlane-m14-120-x-600-mm-do-zapraw-klejowych","sourceUrl":"https://www.bricomarche.pl/mieszadlo-budowlane-m14-120-x-600-mm-do-zapraw-klejowych","currency":"PLN","unit":"szt.","value":89.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-budowlane-m14-140-x-600-mm-do-zapraw-cementowych
  {"store":"bricomarche","sku":"mieszadlo-budowlane-m14-140-x-600-mm-do-zapraw-cementowych","sourceUrl":"https://www.bricomarche.pl/mieszadlo-budowlane-m14-140-x-600-mm-do-zapraw-cementowych","currency":"PLN","unit":"szt.","value":89.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-budowlane-m14-160-x-600-mm-do-zapraw-cementowych
  {"store":"bricomarche","sku":"mieszadlo-budowlane-m14-160-x-600-mm-do-zapraw-cementowych","sourceUrl":"https://www.bricomarche.pl/mieszadlo-budowlane-m14-160-x-600-mm-do-zapraw-cementowych","currency":"PLN","unit":"szt.","value":99.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-do-gipsu-100-mm
  {"store":"bricomarche","sku":"mieszadlo-do-gipsu-100-mm","sourceUrl":"https://www.bricomarche.pl/mieszadlo-do-gipsu-100-mm","currency":"PLN","unit":"szt.","value":29.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-do-gipsu-80-mm
  {"store":"bricomarche","sku":"mieszadlo-do-gipsu-80-mm","sourceUrl":"https://www.bricomarche.pl/mieszadlo-do-gipsu-80-mm","currency":"PLN","unit":"szt.","value":16.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-do-mas-szpachlowych-ocynkowane-180-mm-do-15-kg
  {"store":"bricomarche","sku":"mieszadlo-do-mas-szpachlowych-ocynkowane-180-mm-do-15-kg","sourceUrl":"https://www.bricomarche.pl/mieszadlo-do-mas-szpachlowych-ocynkowane-180-mm-do-15-kg","currency":"PLN","unit":"szt.","value":29.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-do-zapraw-100-mm-koncowka-m14-neo
  {"store":"bricomarche","sku":"mieszadlo-do-zapraw-100-mm-koncowka-m14-neo","sourceUrl":"https://www.bricomarche.pl/mieszadlo-do-zapraw-100-mm-koncowka-m14-neo","currency":"PLN","unit":"szt.","value":32.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-do-zapraw-100-mm-sds-blue-dolphin
  {"store":"bricomarche","sku":"mieszadlo-do-zapraw-100-mm-sds-blue-dolphin","sourceUrl":"https://www.bricomarche.pl/mieszadlo-do-zapraw-100-mm-sds-blue-dolphin","currency":"PLN","unit":"szt.","value":45.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-do-zapraw-850-w-m14-0-900-min-1
  {"store":"bricomarche","sku":"mieszadlo-do-zapraw-850-w-m14-0-900-min-1","sourceUrl":"https://www.bricomarche.pl/mieszadlo-do-zapraw-850-w-m14-0-900-min-1","currency":"PLN","unit":"szt.","value":239,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-elektryczne-1200-w-ded7928
  {"store":"bricomarche","sku":"mieszadlo-elektryczne-1200-w-ded7928","sourceUrl":"https://www.bricomarche.pl/mieszadlo-elektryczne-1200-w-ded7928","currency":"PLN","unit":"szt.","value":417,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-elektryczne-1300-w-2-biegi
  {"store":"bricomarche","sku":"mieszadlo-elektryczne-1300-w-2-biegi","sourceUrl":"https://www.bricomarche.pl/mieszadlo-elektryczne-1300-w-2-biegi","currency":"PLN","unit":"szt.","value":357,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-malarsko-tynkarskie-sds-95-x-600-mm-ocynkowane
  {"store":"bricomarche","sku":"mieszadlo-malarsko-tynkarskie-sds-95-x-600-mm-ocynkowane","sourceUrl":"https://www.bricomarche.pl/mieszadlo-malarsko-tynkarskie-sds-95-x-600-mm-ocynkowane","currency":"PLN","unit":"szt.","value":53.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-nk1-do-zapraw-120-x-600-mm-faster-tools
  {"store":"bricomarche","sku":"mieszadlo-nk1-do-zapraw-120-x-600-mm-faster-tools","sourceUrl":"https://www.bricomarche.pl/mieszadlo-nk1-do-zapraw-120-x-600-mm-faster-tools","currency":"PLN","unit":"szt.","value":48.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-nk2-do-zapraw-120-x-600-mm-faster-tools
  {"store":"bricomarche","sku":"mieszadlo-nk2-do-zapraw-120-x-600-mm-faster-tools","sourceUrl":"https://www.bricomarche.pl/mieszadlo-nk2-do-zapraw-120-x-600-mm-faster-tools","currency":"PLN","unit":"szt.","value":51.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-slimakowe-100-mm-hex-blue-dolphin
  {"store":"bricomarche","sku":"mieszadlo-slimakowe-100-mm-hex-blue-dolphin","sourceUrl":"https://www.bricomarche.pl/mieszadlo-slimakowe-100-mm-hex-blue-dolphin","currency":"PLN","unit":"szt.","value":58.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-slimakowe-120-mm-hex-blue-dolphin
  {"store":"bricomarche","sku":"mieszadlo-slimakowe-120-mm-hex-blue-dolphin","sourceUrl":"https://www.bricomarche.pl/mieszadlo-slimakowe-120-mm-hex-blue-dolphin","currency":"PLN","unit":"szt.","value":49.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-slimakowe-120-mm-sds-blue-dolphin
  {"store":"bricomarche","sku":"mieszadlo-slimakowe-120-mm-sds-blue-dolphin","sourceUrl":"https://www.bricomarche.pl/mieszadlo-slimakowe-120-mm-sds-blue-dolphin","currency":"PLN","unit":"szt.","value":79.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-slimakowe-70-mm-hex-blue-dolphin
  {"store":"bricomarche","sku":"mieszadlo-slimakowe-70-mm-hex-blue-dolphin","sourceUrl":"https://www.bricomarche.pl/mieszadlo-slimakowe-70-mm-hex-blue-dolphin","currency":"PLN","unit":"szt.","value":27.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-srubowe-105-mm-hex-blue-dolphin
  {"store":"bricomarche","sku":"mieszadlo-srubowe-105-mm-hex-blue-dolphin","sourceUrl":"https://www.bricomarche.pl/mieszadlo-srubowe-105-mm-hex-blue-dolphin","currency":"PLN","unit":"szt.","value":49.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-srubowe-105-mm-sds
  {"store":"bricomarche","sku":"mieszadlo-srubowe-105-mm-sds","sourceUrl":"https://www.bricomarche.pl/mieszadlo-srubowe-105-mm-sds","currency":"PLN","unit":"szt.","value":75.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-tc-mx-1200-e-einhell
  {"store":"bricomarche","sku":"mieszadlo-tc-mx-1200-e-einhell","sourceUrl":"https://www.bricomarche.pl/mieszadlo-tc-mx-1200-e-einhell","currency":"PLN","unit":"szt.","value":327,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-tc-mx-1400-2-e-einhell
  {"store":"bricomarche","sku":"mieszadlo-tc-mx-1400-2-e-einhell","sourceUrl":"https://www.bricomarche.pl/mieszadlo-tc-mx-1400-2-e-einhell","currency":"PLN","unit":"szt.","value":447,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-trojlopatkowe-120-mm-m14
  {"store":"bricomarche","sku":"mieszadlo-trojlopatkowe-120-mm-m14","sourceUrl":"https://www.bricomarche.pl/mieszadlo-trojlopatkowe-120-mm-m14","currency":"PLN","unit":"szt.","value":93.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-tynkarsko-malarskie-80-x-400-mm
  {"store":"bricomarche","sku":"mieszadlo-tynkarsko-malarskie-80-x-400-mm","sourceUrl":"https://www.bricomarche.pl/mieszadlo-tynkarsko-malarskie-80-x-400-mm","currency":"PLN","unit":"szt.","value":22.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszadlo-z-mikserem-1600-w-nutool-red
  {"store":"bricomarche","sku":"mieszadlo-z-mikserem-1600-w-nutool-red","sourceUrl":"https://www.bricomarche.pl/mieszadlo-z-mikserem-1600-w-nutool-red","currency":"PLN","unit":"szt.","value":427,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszarka-1250-w-400-800-obr-min-graphite
  {"store":"bricomarche","sku":"mieszarka-1250-w-400-800-obr-min-graphite","sourceUrl":"https://www.bricomarche.pl/mieszarka-1250-w-400-800-obr-min-graphite","currency":"PLN","unit":"szt.","value":359,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszarka-1400-w-graphite
  {"store":"bricomarche","sku":"mieszarka-1400-w-graphite","sourceUrl":"https://www.bricomarche.pl/mieszarka-1400-w-graphite","currency":"PLN","unit":"szt.","value":417,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mieszarka-1600-w-5-6-kg-graphite
  {"store":"bricomarche","sku":"mieszarka-1600-w-5-6-kg-graphite","sourceUrl":"https://www.bricomarche.pl/mieszarka-1600-w-5-6-kg-graphite","currency":"PLN","unit":"szt.","value":447,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/miniroleta-go-on-perla-ecru-1800-57-x-150-cm
  {"store":"bricomarche","sku":"miniroleta-go-on-perla-ecru-1800-57-x-150-cm","sourceUrl":"https://www.bricomarche.pl/miniroleta-go-on-perla-ecru-1800-57-x-150-cm","currency":"PLN","unit":"szt.","value":34.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/miniroleta-go-on-perla-ecru-1800-62-x-150-cm
  {"store":"bricomarche","sku":"miniroleta-go-on-perla-ecru-1800-62-x-150-cm","sourceUrl":"https://www.bricomarche.pl/miniroleta-go-on-perla-ecru-1800-62-x-150-cm","currency":"PLN","unit":"szt.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/miniroleta-go-on-perla-ecru-1800-73-x-150-cm
  {"store":"bricomarche","sku":"miniroleta-go-on-perla-ecru-1800-73-x-150-cm","sourceUrl":"https://www.bricomarche.pl/miniroleta-go-on-perla-ecru-1800-73-x-150-cm","currency":"PLN","unit":"szt.","value":44.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/miniroleta-go-on-perla-szary-2082-57-x-150-cm
  {"store":"bricomarche","sku":"miniroleta-go-on-perla-szary-2082-57-x-150-cm","sourceUrl":"https://www.bricomarche.pl/miniroleta-go-on-perla-szary-2082-57-x-150-cm","currency":"PLN","unit":"szt.","value":34.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/miniroleta-go-on-perla-szary-2082-62-x-150-cm
  {"store":"bricomarche","sku":"miniroleta-go-on-perla-szary-2082-62-x-150-cm","sourceUrl":"https://www.bricomarche.pl/miniroleta-go-on-perla-szary-2082-62-x-150-cm","currency":"PLN","unit":"szt.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/miniroleta-go-on-perla-szary-2082-73-x-150-cm
  {"store":"bricomarche","sku":"miniroleta-go-on-perla-szary-2082-73-x-150-cm","sourceUrl":"https://www.bricomarche.pl/miniroleta-go-on-perla-szary-2082-73-x-150-cm","currency":"PLN","unit":"szt.","value":44.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/miska-wc-bezkolnierzowa-wiszaca-borgio-z-systemem-tornado
  {"store":"bricomarche","sku":"miska-wc-bezkolnierzowa-wiszaca-borgio-z-systemem-tornado","sourceUrl":"https://www.bricomarche.pl/miska-wc-bezkolnierzowa-wiszaca-borgio-z-systemem-tornado","currency":"PLN","unit":"szt.","value":467,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/miska-wc-wiszaca-orlando-miska-bezkolnierzowa
  {"store":"bricomarche","sku":"miska-wc-wiszaca-orlando-miska-bezkolnierzowa","sourceUrl":"https://www.bricomarche.pl/miska-wc-wiszaca-orlando-miska-bezkolnierzowa","currency":"PLN","unit":"szt.","value":499,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlot-udarowo-obrotowy-18-v
  {"store":"bricomarche","sku":"mlot-udarowo-obrotowy-18-v","sourceUrl":"https://www.bricomarche.pl/mlot-udarowo-obrotowy-18-v","currency":"PLN","unit":"szt.","value":397,"fetchedAt":"2027-01-01"},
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
  // source: https://www.bricomarche.pl/mlotowiertarka-800-w-walizka-nutool
  {"store":"bricomarche","sku":"mlotowiertarka-800-w-walizka-nutool","sourceUrl":"https://www.bricomarche.pl/mlotowiertarka-800-w-walizka-nutool","currency":"PLN","unit":"szt.","value":299.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotowiertarka-900-w-0-1300r-min-4-funkcje-walizka-sds-plus
  {"store":"bricomarche","sku":"mlotowiertarka-900-w-0-1300r-min-4-funkcje-walizka-sds-plus","sourceUrl":"https://www.bricomarche.pl/mlotowiertarka-900-w-0-1300r-min-4-funkcje-walizka-sds-plus","currency":"PLN","unit":"szt.","value":367,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotowiertarka-900-w-vmw-900-red-vertex
  {"store":"bricomarche","sku":"mlotowiertarka-900-w-vmw-900-red-vertex","sourceUrl":"https://www.bricomarche.pl/mlotowiertarka-900-w-vmw-900-red-vertex","currency":"PLN","unit":"szt.","value":239,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotowiertarka-akumulatorowa-sds-energy-18v-li-ion-0-8j-bez-akumulatora-graphite
  {"store":"bricomarche","sku":"mlotowiertarka-akumulatorowa-sds-energy-18v-li-ion-0-8j-bez-akumulatora-graphite","sourceUrl":"https://www.bricomarche.pl/mlotowiertarka-akumulatorowa-sds-energy-18v-li-ion-0-8j-bez-akumulatora-graphite","currency":"PLN","unit":"szt.","value":199,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotowiertarka-gbh-220-bosch-professional
  {"store":"bricomarche","sku":"mlotowiertarka-gbh-220-bosch-professional","sourceUrl":"https://www.bricomarche.pl/mlotowiertarka-gbh-220-bosch-professional","currency":"PLN","unit":"szt.","value":535,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotowiertarka-pbh-18v-14-solo
  {"store":"bricomarche","sku":"mlotowiertarka-pbh-18v-14-solo","sourceUrl":"https://www.bricomarche.pl/mlotowiertarka-pbh-18v-14-solo","currency":"PLN","unit":"szt.","value":397,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotowiertarka-sds-1050-w-tresnar
  {"store":"bricomarche","sku":"mlotowiertarka-sds-1050-w-tresnar","sourceUrl":"https://www.bricomarche.pl/mlotowiertarka-sds-1050-w-tresnar","currency":"PLN","unit":"szt.","value":517,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotowiertarka-sds-900-w-3-4-j-walizka-graphite
  {"store":"bricomarche","sku":"mlotowiertarka-sds-900-w-3-4-j-walizka-graphite","sourceUrl":"https://www.bricomarche.pl/mlotowiertarka-sds-900-w-3-4-j-walizka-graphite","currency":"PLN","unit":"szt.","value":357,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotowiertarka-sds-plus-800w-dewalt
  {"store":"bricomarche","sku":"mlotowiertarka-sds-plus-800w-dewalt","sourceUrl":"https://www.bricomarche.pl/mlotowiertarka-sds-plus-800w-dewalt","currency":"PLN","unit":"szt.","value":687,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotowiertarka-udarowa-16-mm-18-v-dedra
  {"store":"bricomarche","sku":"mlotowiertarka-udarowa-16-mm-18-v-dedra","sourceUrl":"https://www.bricomarche.pl/mlotowiertarka-udarowa-16-mm-18-v-dedra","currency":"PLN","unit":"szt.","value":335,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotowiertarka-udarowa-sds-800-w-waart
  {"store":"bricomarche","sku":"mlotowiertarka-udarowa-sds-800-w-waart","sourceUrl":"https://www.bricomarche.pl/mlotowiertarka-udarowa-sds-800-w-waart","currency":"PLN","unit":"szt.","value":549,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/mlotowiertarka-vnp1150-vertex
  {"store":"bricomarche","sku":"mlotowiertarka-vnp1150-vertex","sourceUrl":"https://www.bricomarche.pl/mlotowiertarka-vnp1150-vertex","currency":"PLN","unit":"szt.","value":367,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/multiszlifierka-te-os-13-einhell
  {"store":"bricomarche","sku":"multiszlifierka-te-os-13-einhell","sourceUrl":"https://www.bricomarche.pl/multiszlifierka-te-os-13-einhell","currency":"PLN","unit":"szt.","value":167,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/nasadka-do-wkretarki-5-x-6-x-7-x-8-x-9-x-10-x-11-x-12-mm-zestaw-8-sztuk-condor
  {"store":"bricomarche","sku":"nasadka-do-wkretarki-5-x-6-x-7-x-8-x-9-x-10-x-11-x-12-mm-zestaw-8-sztuk-condor","sourceUrl":"https://www.bricomarche.pl/nasadka-do-wkretarki-5-x-6-x-7-x-8-x-9-x-10-x-11-x-12-mm-zestaw-8-sztuk-condor","currency":"PLN","unit":"szt.","value":10.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/nasadka-gumowa-do-mlotka-brukarskiego-1-kg
  {"store":"bricomarche","sku":"nasadka-gumowa-do-mlotka-brukarskiego-1-kg","sourceUrl":"https://www.bricomarche.pl/nasadka-gumowa-do-mlotka-brukarskiego-1-kg","currency":"PLN","unit":"szt.","value":12.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/nasadka-szesciokatna-3-8-17-mm-neo
  {"store":"bricomarche","sku":"nasadka-szesciokatna-3-8-17-mm-neo","sourceUrl":"https://www.bricomarche.pl/nasadka-szesciokatna-3-8-17-mm-neo","currency":"PLN","unit":"szt.","value":5.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/noz-25-prosty-18-mm
  {"store":"bricomarche","sku":"noz-25-prosty-18-mm","sourceUrl":"https://www.bricomarche.pl/noz-25-prosty-18-mm","currency":"PLN","unit":"szt.","value":2.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/noz-do-szkla-topex
  {"store":"bricomarche","sku":"noz-do-szkla-topex","sourceUrl":"https://www.bricomarche.pl/noz-do-szkla-topex","currency":"PLN","unit":"szt.","value":10.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/noz-do-welny-mineralnej-i-styropianu-280-mm-drel
  {"store":"bricomarche","sku":"noz-do-welny-mineralnej-i-styropianu-280-mm-drel","sourceUrl":"https://www.bricomarche.pl/noz-do-welny-mineralnej-i-styropianu-280-mm-drel","currency":"PLN","unit":"szt.","value":18.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/noz-termiczny-do-styropianu
  {"store":"bricomarche","sku":"noz-termiczny-do-styropianu","sourceUrl":"https://www.bricomarche.pl/noz-termiczny-do-styropianu","currency":"PLN","unit":"szt.","value":169,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/noz-z-ostrzem-lamanym-18-mm-topex-2
  {"store":"bricomarche","sku":"noz-z-ostrzem-lamanym-18-mm-topex-2","sourceUrl":"https://www.bricomarche.pl/noz-z-ostrzem-lamanym-18-mm-topex-2","currency":"PLN","unit":"szt.","value":7.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/nozyce-do-blachy-250-mm-proste-top-tools
  {"store":"bricomarche","sku":"nozyce-do-blachy-250-mm-proste-top-tools","sourceUrl":"https://www.bricomarche.pl/nozyce-do-blachy-250-mm-proste-top-tools","currency":"PLN","unit":"szt.","value":14.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/nozyce-do-blachy-500-w-walizka-graphite
  {"store":"bricomarche","sku":"nozyce-do-blachy-500-w-walizka-graphite","sourceUrl":"https://www.bricomarche.pl/nozyce-do-blachy-500-w-walizka-graphite","currency":"PLN","unit":"szt.","value":469,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/obcinak-do-rur-z-tworzyw-0-42-mm-neo-2
  {"store":"bricomarche","sku":"obcinak-do-rur-z-tworzyw-0-42-mm-neo-2","sourceUrl":"https://www.bricomarche.pl/obcinak-do-rur-z-tworzyw-0-42-mm-neo-2","currency":"PLN","unit":"szt.","value":56.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/obudowa-wanny-joanna-new-140-lewa-prawa-cw
  {"store":"bricomarche","sku":"obudowa-wanny-joanna-new-140-lewa-prawa-cw","sourceUrl":"https://www.bricomarche.pl/obudowa-wanny-joanna-new-140-lewa-prawa-cw","currency":"PLN","unit":"szt.","value":737,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/obudowa-wanny-joanna-new-150-lewa-prawa-cw
  {"store":"bricomarche","sku":"obudowa-wanny-joanna-new-150-lewa-prawa-cw","sourceUrl":"https://www.bricomarche.pl/obudowa-wanny-joanna-new-150-lewa-prawa-cw","currency":"PLN","unit":"szt.","value":737,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/obudowa-wanny-joanna-new-160-lewa-prawa-cw
  {"store":"bricomarche","sku":"obudowa-wanny-joanna-new-160-lewa-prawa-cw","sourceUrl":"https://www.bricomarche.pl/obudowa-wanny-joanna-new-160-lewa-prawa-cw","currency":"PLN","unit":"szt.","value":719,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/obudowa-wanny-lorena-140-cm-front
  {"store":"bricomarche","sku":"obudowa-wanny-lorena-140-cm-front","sourceUrl":"https://www.bricomarche.pl/obudowa-wanny-lorena-140-cm-front","currency":"PLN","unit":"szt.","value":419,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/obudowa-wanny-lorena-150-cm-front
  {"store":"bricomarche","sku":"obudowa-wanny-lorena-150-cm-front","sourceUrl":"https://www.bricomarche.pl/obudowa-wanny-lorena-150-cm-front","currency":"PLN","unit":"szt.","value":417,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/obudowa-wanny-lorena-160-cm-front
  {"store":"bricomarche","sku":"obudowa-wanny-lorena-160-cm-front","sourceUrl":"https://www.bricomarche.pl/obudowa-wanny-lorena-160-cm-front","currency":"PLN","unit":"szt.","value":399,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/obudowa-wanny-lorena-170-cm-front
  {"store":"bricomarche","sku":"obudowa-wanny-lorena-170-cm-front","sourceUrl":"https://www.bricomarche.pl/obudowa-wanny-lorena-170-cm-front","currency":"PLN","unit":"szt.","value":419,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/obudowa-wanny-mito-red-140-cm-front
  {"store":"bricomarche","sku":"obudowa-wanny-mito-red-140-cm-front","sourceUrl":"https://www.bricomarche.pl/obudowa-wanny-mito-red-140-cm-front","currency":"PLN","unit":"szt.","value":319,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/obudowa-wanny-mito-red-150-cm-front
  {"store":"bricomarche","sku":"obudowa-wanny-mito-red-150-cm-front","sourceUrl":"https://www.bricomarche.pl/obudowa-wanny-mito-red-150-cm-front","currency":"PLN","unit":"szt.","value":319,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/obudowa-wanny-mito-red-160-cm-front
  {"store":"bricomarche","sku":"obudowa-wanny-mito-red-160-cm-front","sourceUrl":"https://www.bricomarche.pl/obudowa-wanny-mito-red-160-cm-front","currency":"PLN","unit":"szt.","value":317,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/obudowa-wanny-mito-red-170-cm-front
  {"store":"bricomarche","sku":"obudowa-wanny-mito-red-170-cm-front","sourceUrl":"https://www.bricomarche.pl/obudowa-wanny-mito-red-170-cm-front","currency":"PLN","unit":"szt.","value":317,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/obudowa-wanny-mito-red-bok
  {"store":"bricomarche","sku":"obudowa-wanny-mito-red-bok","sourceUrl":"https://www.bricomarche.pl/obudowa-wanny-mito-red-bok","currency":"PLN","unit":"szt.","value":235,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odkurzacz-bosch-advancedvac-20
  {"store":"bricomarche","sku":"odkurzacz-bosch-advancedvac-20","sourceUrl":"https://www.bricomarche.pl/odkurzacz-bosch-advancedvac-20","currency":"PLN","unit":"szt.","value":669,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odkurzacz-do-popiolu-18-l-800-w-toya
  {"store":"bricomarche","sku":"odkurzacz-do-popiolu-18-l-800-w-toya","sourceUrl":"https://www.bricomarche.pl/odkurzacz-do-popiolu-18-l-800-w-toya","currency":"PLN","unit":"szt.","value":119,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odkurzacz-kominkowy-1200-w-20-l
  {"store":"bricomarche","sku":"odkurzacz-kominkowy-1200-w-20-l","sourceUrl":"https://www.bricomarche.pl/odkurzacz-kominkowy-1200-w-20-l","currency":"PLN","unit":"szt.","value":157,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odkurzacz-przemyslowy-1400-w-ze-zbiornikiem-30-l
  {"store":"bricomarche","sku":"odkurzacz-przemyslowy-1400-w-ze-zbiornikiem-30-l","sourceUrl":"https://www.bricomarche.pl/odkurzacz-przemyslowy-1400-w-ze-zbiornikiem-30-l","currency":"PLN","unit":"szt.","value":287,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odkurzacz-uniwersalny-wd-1-classic-z-workiem-karcher
  {"store":"bricomarche","sku":"odkurzacz-uniwersalny-wd-1-classic-z-workiem-karcher","sourceUrl":"https://www.bricomarche.pl/odkurzacz-uniwersalny-wd-1-classic-z-workiem-karcher","currency":"PLN","unit":"szt.","value":259,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odkurzacz-uniwersalny-wd-3-p-v-17-4-20-kaercher
  {"store":"bricomarche","sku":"odkurzacz-uniwersalny-wd-3-p-v-17-4-20-kaercher","sourceUrl":"https://www.bricomarche.pl/odkurzacz-uniwersalny-wd-3-p-v-17-4-20-kaercher","currency":"PLN","unit":"szt.","value":499,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odkurzacz-uniwersalny-wd-3-s-v-17-4-20-kaercher
  {"store":"bricomarche","sku":"odkurzacz-uniwersalny-wd-3-s-v-17-4-20-kaercher","sourceUrl":"https://www.bricomarche.pl/odkurzacz-uniwersalny-wd-3-s-v-17-4-20-kaercher","currency":"PLN","unit":"szt.","value":417,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odkurzacz-uniwersalny-wd-3-v-17-4-20-kaercher-2
  {"store":"bricomarche","sku":"odkurzacz-uniwersalny-wd-3-v-17-4-20-kaercher-2","sourceUrl":"https://www.bricomarche.pl/odkurzacz-uniwersalny-wd-3-v-17-4-20-kaercher-2","currency":"PLN","unit":"szt.","value":299,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odkurzacz-uniwersalny-wd-5-v-25-5-22-kaercher
  {"store":"bricomarche","sku":"odkurzacz-uniwersalny-wd-5-v-25-5-22-kaercher","sourceUrl":"https://www.bricomarche.pl/odkurzacz-uniwersalny-wd-5-v-25-5-22-kaercher","currency":"PLN","unit":"szt.","value":797,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odkurzacz-warsztatowy-1200-w-20-l
  {"store":"bricomarche","sku":"odkurzacz-warsztatowy-1200-w-20-l","sourceUrl":"https://www.bricomarche.pl/odkurzacz-warsztatowy-1200-w-20-l","currency":"PLN","unit":"szt.","value":337,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odkurzacz-warsztatowy-1400-w-30-l-yato
  {"store":"bricomarche","sku":"odkurzacz-warsztatowy-1400-w-30-l-yato","sourceUrl":"https://www.bricomarche.pl/odkurzacz-warsztatowy-1400-w-30-l-yato","currency":"PLN","unit":"szt.","value":329,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odkurzacz-warsztatowy-mokro-sucho-20-l-1200-w-kingxxel
  {"store":"bricomarche","sku":"odkurzacz-warsztatowy-mokro-sucho-20-l-1200-w-kingxxel","sourceUrl":"https://www.bricomarche.pl/odkurzacz-warsztatowy-mokro-sucho-20-l-1200-w-kingxxel","currency":"PLN","unit":"szt.","value":249,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odkurzacz-warsztatowy-th-vc-1820-s
  {"store":"bricomarche","sku":"odkurzacz-warsztatowy-th-vc-1820-s","sourceUrl":"https://www.bricomarche.pl/odkurzacz-warsztatowy-th-vc-1820-s","currency":"PLN","unit":"szt.","value":267,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odkurzacz-warsztatowy-z-gniazdem-35-l-kingxxel
  {"store":"bricomarche","sku":"odkurzacz-warsztatowy-z-gniazdem-35-l-kingxxel","sourceUrl":"https://www.bricomarche.pl/odkurzacz-warsztatowy-z-gniazdem-35-l-kingxxel","currency":"PLN","unit":"szt.","value":329,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odkurzacz-warsztatowy-z-otrzasaczem-1600-w-30-l-yato
  {"store":"bricomarche","sku":"odkurzacz-warsztatowy-z-otrzasaczem-1600-w-30-l-yato","sourceUrl":"https://www.bricomarche.pl/odkurzacz-warsztatowy-z-otrzasaczem-1600-w-30-l-yato","currency":"PLN","unit":"szt.","value":549,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odplyw-liniowy-axus-standard-800-mm-duo
  {"store":"bricomarche","sku":"odplyw-liniowy-axus-standard-800-mm-duo","sourceUrl":"https://www.bricomarche.pl/odplyw-liniowy-axus-standard-800-mm-duo","currency":"PLN","unit":"szt.","value":199,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odplyw-liniowy-odwracalny-nero-ruszt-pod-plytki-pelny-100-cm-deante
  {"store":"bricomarche","sku":"odplyw-liniowy-odwracalny-nero-ruszt-pod-plytki-pelny-100-cm-deante","sourceUrl":"https://www.bricomarche.pl/odplyw-liniowy-odwracalny-nero-ruszt-pod-plytki-pelny-100-cm-deante","currency":"PLN","unit":"szt.","value":597,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odplyw-liniowy-odwracalny-nero-ruszt-pod-plytki-pelny-80-cm-deante
  {"store":"bricomarche","sku":"odplyw-liniowy-odwracalny-nero-ruszt-pod-plytki-pelny-80-cm-deante","sourceUrl":"https://www.bricomarche.pl/odplyw-liniowy-odwracalny-nero-ruszt-pod-plytki-pelny-80-cm-deante","currency":"PLN","unit":"szt.","value":547,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odplyw-liniowy-odwracalny-ruszt-pod-plytki-pelny-60-cm-syfon-deante
  {"store":"bricomarche","sku":"odplyw-liniowy-odwracalny-ruszt-pod-plytki-pelny-60-cm-syfon-deante","sourceUrl":"https://www.bricomarche.pl/odplyw-liniowy-odwracalny-ruszt-pod-plytki-pelny-60-cm-syfon-deante","currency":"PLN","unit":"szt.","value":429,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odplyw-liniowy-pod-plytke-70-cm
  {"store":"bricomarche","sku":"odplyw-liniowy-pod-plytke-70-cm","sourceUrl":"https://www.bricomarche.pl/odplyw-liniowy-pod-plytke-70-cm","currency":"PLN","unit":"szt.","value":549,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odsaczarka-do-naczyn-pierre-z-duza-taca-szara-keeeper
  {"store":"bricomarche","sku":"odsaczarka-do-naczyn-pierre-z-duza-taca-szara-keeeper","sourceUrl":"https://www.bricomarche.pl/odsaczarka-do-naczyn-pierre-z-duza-taca-szara-keeeper","currency":"PLN","unit":"szt.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odsaczarka-do-naczyn-pierre-z-duza-taca-transparent-keeeper
  {"store":"bricomarche","sku":"odsaczarka-do-naczyn-pierre-z-duza-taca-transparent-keeeper","sourceUrl":"https://www.bricomarche.pl/odsaczarka-do-naczyn-pierre-z-duza-taca-transparent-keeeper","currency":"PLN","unit":"szt.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odsaczarka-do-naczyn-pierre-z-mala-taca-szara-keeeper
  {"store":"bricomarche","sku":"odsaczarka-do-naczyn-pierre-z-mala-taca-szara-keeeper","sourceUrl":"https://www.bricomarche.pl/odsaczarka-do-naczyn-pierre-z-mala-taca-szara-keeeper","currency":"PLN","unit":"szt.","value":16.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odsaczarka-do-naczyn-pierre-z-mala-taca-transparent-keeeper
  {"store":"bricomarche","sku":"odsaczarka-do-naczyn-pierre-z-mala-taca-transparent-keeeper","sourceUrl":"https://www.bricomarche.pl/odsaczarka-do-naczyn-pierre-z-mala-taca-transparent-keeeper","currency":"PLN","unit":"szt.","value":16.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-400-mm-syfon-obrotowy
  {"store":"bricomarche","sku":"odwodnienie-liniowe-axus-standard-rynna-abs-l-400-mm-syfon-obrotowy","sourceUrl":"https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-400-mm-syfon-obrotowy","currency":"PLN","unit":"szt.","value":189,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-400-mm-syfon-obrotowy-2
  {"store":"bricomarche","sku":"odwodnienie-liniowe-axus-standard-rynna-abs-l-400-mm-syfon-obrotowy-2","sourceUrl":"https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-400-mm-syfon-obrotowy-2","currency":"PLN","unit":"szt.","value":189,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-400-mm-syfon-obrotowy-fala
  {"store":"bricomarche","sku":"odwodnienie-liniowe-axus-standard-rynna-abs-l-400-mm-syfon-obrotowy-fala","sourceUrl":"https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-400-mm-syfon-obrotowy-fala","currency":"PLN","unit":"szt.","value":189,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-400-mm-syfon-obrotowy-kwadrat
  {"store":"bricomarche","sku":"odwodnienie-liniowe-axus-standard-rynna-abs-l-400-mm-syfon-obrotowy-kwadrat","sourceUrl":"https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-400-mm-syfon-obrotowy-kwadrat","currency":"PLN","unit":"szt.","value":189,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-600-mm-duo
  {"store":"bricomarche","sku":"odwodnienie-liniowe-axus-standard-rynna-abs-l-600-mm-duo","sourceUrl":"https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-600-mm-duo","currency":"PLN","unit":"szt.","value":179,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-600-mm-fala
  {"store":"bricomarche","sku":"odwodnienie-liniowe-axus-standard-rynna-abs-l-600-mm-fala","sourceUrl":"https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-600-mm-fala","currency":"PLN","unit":"szt.","value":189,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-600-mm-kostka
  {"store":"bricomarche","sku":"odwodnienie-liniowe-axus-standard-rynna-abs-l-600-mm-kostka","sourceUrl":"https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-600-mm-kostka","currency":"PLN","unit":"szt.","value":177,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-600-mm-kwadrat
  {"store":"bricomarche","sku":"odwodnienie-liniowe-axus-standard-rynna-abs-l-600-mm-kwadrat","sourceUrl":"https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-600-mm-kwadrat","currency":"PLN","unit":"szt.","value":175,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-700-mm-duo
  {"store":"bricomarche","sku":"odwodnienie-liniowe-axus-standard-rynna-abs-l-700-mm-duo","sourceUrl":"https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-700-mm-duo","currency":"PLN","unit":"szt.","value":187,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-700-mm-fala
  {"store":"bricomarche","sku":"odwodnienie-liniowe-axus-standard-rynna-abs-l-700-mm-fala","sourceUrl":"https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-700-mm-fala","currency":"PLN","unit":"szt.","value":189,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-700-mm-kostka
  {"store":"bricomarche","sku":"odwodnienie-liniowe-axus-standard-rynna-abs-l-700-mm-kostka","sourceUrl":"https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-700-mm-kostka","currency":"PLN","unit":"szt.","value":219,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-700-mm-kwadrat
  {"store":"bricomarche","sku":"odwodnienie-liniowe-axus-standard-rynna-abs-l-700-mm-kwadrat","sourceUrl":"https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-700-mm-kwadrat","currency":"PLN","unit":"szt.","value":189,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-800-mm-maskownica-nierdzewna-mat
  {"store":"bricomarche","sku":"odwodnienie-liniowe-axus-standard-rynna-abs-l-800-mm-maskownica-nierdzewna-mat","sourceUrl":"https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-800-mm-maskownica-nierdzewna-mat","currency":"PLN","unit":"szt.","value":229,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-800-mm-maskownica-nierdzewna-mat-fala
  {"store":"bricomarche","sku":"odwodnienie-liniowe-axus-standard-rynna-abs-l-800-mm-maskownica-nierdzewna-mat-fala","sourceUrl":"https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-800-mm-maskownica-nierdzewna-mat-fala","currency":"PLN","unit":"szt.","value":229,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-800-mm-maskownica-nierdzewna-mat-kwadrat
  {"store":"bricomarche","sku":"odwodnienie-liniowe-axus-standard-rynna-abs-l-800-mm-maskownica-nierdzewna-mat-kwadrat","sourceUrl":"https://www.bricomarche.pl/odwodnienie-liniowe-axus-standard-rynna-abs-l-800-mm-maskownica-nierdzewna-mat-kwadrat","currency":"PLN","unit":"szt.","value":217,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/olowek-stolarski-240-mm-hb-neo
  {"store":"bricomarche","sku":"olowek-stolarski-240-mm-hb-neo","sourceUrl":"https://www.bricomarche.pl/olowek-stolarski-240-mm-hb-neo","currency":"PLN","unit":"szt.","value":3.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/organizer-do-lodowki-midi
  {"store":"bricomarche","sku":"organizer-do-lodowki-midi","sourceUrl":"https://www.bricomarche.pl/organizer-do-lodowki-midi","currency":"PLN","unit":"szt.","value":17.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/organizer-do-lodowki-mini-transparentny
  {"store":"bricomarche","sku":"organizer-do-lodowki-mini-transparentny","sourceUrl":"https://www.bricomarche.pl/organizer-do-lodowki-mini-transparentny","currency":"PLN","unit":"szt.","value":15.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/organizer-do-szuflad-l-infinity-curver
  {"store":"bricomarche","sku":"organizer-do-szuflad-l-infinity-curver","sourceUrl":"https://www.bricomarche.pl/organizer-do-szuflad-l-infinity-curver","currency":"PLN","unit":"szt.","value":7.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/organizer-wiszacy-28-5-x-12-x-31-5-cm-bialy
  {"store":"bricomarche","sku":"organizer-wiszacy-28-5-x-12-x-31-5-cm-bialy","sourceUrl":"https://www.bricomarche.pl/organizer-wiszacy-28-5-x-12-x-31-5-cm-bialy","currency":"PLN","unit":"szt.","value":16.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/oslona-wentylacyjna-10x14-10
  {"store":"bricomarche","sku":"oslona-wentylacyjna-10x14-10","sourceUrl":"https://www.bricomarche.pl/oslona-wentylacyjna-10x14-10","currency":"PLN","unit":"szt.","value":37.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/oslona-wentylacyjna-11x27-tus-biala-2
  {"store":"bricomarche","sku":"oslona-wentylacyjna-11x27-tus-biala-2","sourceUrl":"https://www.bricomarche.pl/oslona-wentylacyjna-11x27-tus-biala-2","currency":"PLN","unit":"szt.","value":22.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/oslona-wentylacyjna-14x14-t-okap-o125
  {"store":"bricomarche","sku":"oslona-wentylacyjna-14x14-t-okap-o125","sourceUrl":"https://www.bricomarche.pl/oslona-wentylacyjna-14x14-t-okap-o125","currency":"PLN","unit":"szt.","value":17.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/oslona-wentylacyjna-14x14-tus-o100-bialy
  {"store":"bricomarche","sku":"oslona-wentylacyjna-14x14-tus-o100-bialy","sourceUrl":"https://www.bricomarche.pl/oslona-wentylacyjna-14x14-tus-o100-bialy","currency":"PLN","unit":"szt.","value":19.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/oslona-wentylacyjna-14x14-tzn-o100-bialy
  {"store":"bricomarche","sku":"oslona-wentylacyjna-14x14-tzn-o100-bialy","sourceUrl":"https://www.bricomarche.pl/oslona-wentylacyjna-14x14-tzn-o100-bialy","currency":"PLN","unit":"szt.","value":13.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/oslona-wentylacyjna-14x21-tuzs-bialy
  {"store":"bricomarche","sku":"oslona-wentylacyjna-14x21-tuzs-bialy","sourceUrl":"https://www.bricomarche.pl/oslona-wentylacyjna-14x21-tuzs-bialy","currency":"PLN","unit":"szt.","value":24.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/oslona-wentylacyjna-15x15-ms-nierdzewna
  {"store":"bricomarche","sku":"oslona-wentylacyjna-15x15-ms-nierdzewna","sourceUrl":"https://www.bricomarche.pl/oslona-wentylacyjna-15x15-ms-nierdzewna","currency":"PLN","unit":"szt.","value":32.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ostrza-do-zdzieraka-50-mm-94
  {"store":"bricomarche","sku":"ostrza-do-zdzieraka-50-mm-94","sourceUrl":"https://www.bricomarche.pl/ostrza-do-zdzieraka-50-mm-94","currency":"PLN","unit":"szt.","value":5.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ostrze-do-gilotyny-75-22-x-10-5-x-2-mm
  {"store":"bricomarche","sku":"ostrze-do-gilotyny-75-22-x-10-5-x-2-mm","sourceUrl":"https://www.bricomarche.pl/ostrze-do-gilotyny-75-22-x-10-5-x-2-mm","currency":"PLN","unit":"szt.","value":14.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ostrze-do-gilotyny-do-ciecia-glazury-serii-71-73-o15-x-1-5-mm-otwor-6-mm-hardy
  {"store":"bricomarche","sku":"ostrze-do-gilotyny-do-ciecia-glazury-serii-71-73-o15-x-1-5-mm-otwor-6-mm-hardy","sourceUrl":"https://www.bricomarche.pl/ostrze-do-gilotyny-do-ciecia-glazury-serii-71-73-o15-x-1-5-mm-otwor-6-mm-hardy","currency":"PLN","unit":"szt.","value":18.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ostrze-zapasowe-do-szpachli-powierzchniowej-100-cm-mckenzie
  {"store":"bricomarche","sku":"ostrze-zapasowe-do-szpachli-powierzchniowej-100-cm-mckenzie","sourceUrl":"https://www.bricomarche.pl/ostrze-zapasowe-do-szpachli-powierzchniowej-100-cm-mckenzie","currency":"PLN","unit":"szt.","value":57.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-nierdzewna-27-x-13-cm
  {"store":"bricomarche","sku":"paca-nierdzewna-27-x-13-cm","sourceUrl":"https://www.bricomarche.pl/paca-nierdzewna-27-x-13-cm","currency":"PLN","unit":"szt.","value":14.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-nierdzewna-27-x-13-cm-zab-10-x-10
  {"store":"bricomarche","sku":"paca-nierdzewna-27-x-13-cm-zab-10-x-10","sourceUrl":"https://www.bricomarche.pl/paca-nierdzewna-27-x-13-cm-zab-10-x-10","currency":"PLN","unit":"szt.","value":14.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-nierdzewna-27-x-13-cm-zab-4-x-4
  {"store":"bricomarche","sku":"paca-nierdzewna-27-x-13-cm-zab-4-x-4","sourceUrl":"https://www.bricomarche.pl/paca-nierdzewna-27-x-13-cm-zab-4-x-4","currency":"PLN","unit":"szt.","value":13.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-nierdzewna-27-x-13-cm-zab-6-x-6
  {"store":"bricomarche","sku":"paca-nierdzewna-27-x-13-cm-zab-6-x-6","sourceUrl":"https://www.bricomarche.pl/paca-nierdzewna-27-x-13-cm-zab-6-x-6","currency":"PLN","unit":"szt.","value":13.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-nierdzewna-27-x-13-cm-zab-6-x-6-uchwyt-2k
  {"store":"bricomarche","sku":"paca-nierdzewna-27-x-13-cm-zab-6-x-6-uchwyt-2k","sourceUrl":"https://www.bricomarche.pl/paca-nierdzewna-27-x-13-cm-zab-6-x-6-uchwyt-2k","currency":"PLN","unit":"szt.","value":26.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-nierdzewna-27-x-13-cm-zab-8-x-8
  {"store":"bricomarche","sku":"paca-nierdzewna-27-x-13-cm-zab-8-x-8","sourceUrl":"https://www.bricomarche.pl/paca-nierdzewna-27-x-13-cm-zab-8-x-8","currency":"PLN","unit":"szt.","value":14.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-nierdzewna-27-x-13-cm-zab-8-x-8-uchwyt-2k
  {"store":"bricomarche","sku":"paca-nierdzewna-27-x-13-cm-zab-8-x-8-uchwyt-2k","sourceUrl":"https://www.bricomarche.pl/paca-nierdzewna-27-x-13-cm-zab-8-x-8-uchwyt-2k","currency":"PLN","unit":"szt.","value":26.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-nierdzewna-massive-rs-ostra-do-wylewek-stopka-aluminiowa-405-x-115-mm-mann
  {"store":"bricomarche","sku":"paca-nierdzewna-massive-rs-ostra-do-wylewek-stopka-aluminiowa-405-x-115-mm-mann","sourceUrl":"https://www.bricomarche.pl/paca-nierdzewna-massive-rs-ostra-do-wylewek-stopka-aluminiowa-405-x-115-mm-mann","currency":"PLN","unit":"szt.","value":37.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-nierdzewna-massive-rs-stopka-aluminiowa-280-x-120-mm-mann
  {"store":"bricomarche","sku":"paca-nierdzewna-massive-rs-stopka-aluminiowa-280-x-120-mm-mann","sourceUrl":"https://www.bricomarche.pl/paca-nierdzewna-massive-rs-stopka-aluminiowa-280-x-120-mm-mann","currency":"PLN","unit":"szt.","value":29.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-nierdzewna-massive-rs-stopka-aluminiowa-320-x-120-mm-mann
  {"store":"bricomarche","sku":"paca-nierdzewna-massive-rs-stopka-aluminiowa-320-x-120-mm-mann","sourceUrl":"https://www.bricomarche.pl/paca-nierdzewna-massive-rs-stopka-aluminiowa-320-x-120-mm-mann","currency":"PLN","unit":"szt.","value":31.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-nierdzewna-massive-rs-stopka-aluminiowa-400-x-120-mm-mann
  {"store":"bricomarche","sku":"paca-nierdzewna-massive-rs-stopka-aluminiowa-400-x-120-mm-mann","sourceUrl":"https://www.bricomarche.pl/paca-nierdzewna-massive-rs-stopka-aluminiowa-400-x-120-mm-mann","currency":"PLN","unit":"szt.","value":36.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-nierdzewna-massive-rs-stopka-aluminiowa-wzmocniona-280-x-116-mm-mann
  {"store":"bricomarche","sku":"paca-nierdzewna-massive-rs-stopka-aluminiowa-wzmocniona-280-x-116-mm-mann","sourceUrl":"https://www.bricomarche.pl/paca-nierdzewna-massive-rs-stopka-aluminiowa-wzmocniona-280-x-116-mm-mann","currency":"PLN","unit":"szt.","value":41.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-nierdzewna-massive-rs-stopka-aluminiowa-wzmocniona-405-x-116-mm-mann
  {"store":"bricomarche","sku":"paca-nierdzewna-massive-rs-stopka-aluminiowa-wzmocniona-405-x-116-mm-mann","sourceUrl":"https://www.bricomarche.pl/paca-nierdzewna-massive-rs-stopka-aluminiowa-wzmocniona-405-x-116-mm-mann","currency":"PLN","unit":"szt.","value":57.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-nierdzewna-szwajcarska
  {"store":"bricomarche","sku":"paca-nierdzewna-szwajcarska","sourceUrl":"https://www.bricomarche.pl/paca-nierdzewna-szwajcarska","currency":"PLN","unit":"szt.","value":57.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-nierdzewna-zab-10-x-10-27-x-13-cm-uchwyt-2k-coteka
  {"store":"bricomarche","sku":"paca-nierdzewna-zab-10-x-10-27-x-13-cm-uchwyt-2k-coteka","sourceUrl":"https://www.bricomarche.pl/paca-nierdzewna-zab-10-x-10-27-x-13-cm-uchwyt-2k-coteka","currency":"PLN","unit":"szt.","value":26.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-stucco-20-x-9-cm-stal-nierdzewna-hardy
  {"store":"bricomarche","sku":"paca-stucco-20-x-9-cm-stal-nierdzewna-hardy","sourceUrl":"https://www.bricomarche.pl/paca-stucco-20-x-9-cm-stal-nierdzewna-hardy","currency":"PLN","unit":"szt.","value":28.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-styropianowa-27-x-13-cm-35
  {"store":"bricomarche","sku":"paca-styropianowa-27-x-13-cm-35","sourceUrl":"https://www.bricomarche.pl/paca-styropianowa-27-x-13-cm-35","currency":"PLN","unit":"szt.","value":9.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-styropianowa-60-x-14-cm
  {"store":"bricomarche","sku":"paca-styropianowa-60-x-14-cm","sourceUrl":"https://www.bricomarche.pl/paca-styropianowa-60-x-14-cm","currency":"PLN","unit":"szt.","value":17.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-styropianowa-75-x-14-cm
  {"store":"bricomarche","sku":"paca-styropianowa-75-x-14-cm","sourceUrl":"https://www.bricomarche.pl/paca-styropianowa-75-x-14-cm","currency":"PLN","unit":"szt.","value":18.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-styropianowa-skosna-34-x-8-cm
  {"store":"bricomarche","sku":"paca-styropianowa-skosna-34-x-8-cm","sourceUrl":"https://www.bricomarche.pl/paca-styropianowa-skosna-34-x-8-cm","currency":"PLN","unit":"szt.","value":6.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-wenecka-240-x-97-x-80-mm-uchwyt-dwumaterialowy-neo
  {"store":"bricomarche","sku":"paca-wenecka-240-x-97-x-80-mm-uchwyt-dwumaterialowy-neo","sourceUrl":"https://www.bricomarche.pl/paca-wenecka-240-x-97-x-80-mm-uchwyt-dwumaterialowy-neo","currency":"PLN","unit":"szt.","value":61.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-z-filcem-8-mm-27-x-13-cm
  {"store":"bricomarche","sku":"paca-z-filcem-8-mm-27-x-13-cm","sourceUrl":"https://www.bricomarche.pl/paca-z-filcem-8-mm-27-x-13-cm","currency":"PLN","unit":"szt.","value":24.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-z-gabka-gumowa-10-mm-27-x-13-cm
  {"store":"bricomarche","sku":"paca-z-gabka-gumowa-10-mm-27-x-13-cm","sourceUrl":"https://www.bricomarche.pl/paca-z-gabka-gumowa-10-mm-27-x-13-cm","currency":"PLN","unit":"szt.","value":19.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-z-guma-4-mm-27-x-13-cm
  {"store":"bricomarche","sku":"paca-z-guma-4-mm-27-x-13-cm","sourceUrl":"https://www.bricomarche.pl/paca-z-guma-4-mm-27-x-13-cm","currency":"PLN","unit":"szt.","value":12.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-z-hydrogabka
  {"store":"bricomarche","sku":"paca-z-hydrogabka","sourceUrl":"https://www.bricomarche.pl/paca-z-hydrogabka","currency":"PLN","unit":"szt.","value":13.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-z-hydrogabka-28-x-14-cm-grubosc-okladziny-30-mm-raczka-czarna-hardy
  {"store":"bricomarche","sku":"paca-z-hydrogabka-28-x-14-cm-grubosc-okladziny-30-mm-raczka-czarna-hardy","sourceUrl":"https://www.bricomarche.pl/paca-z-hydrogabka-28-x-14-cm-grubosc-okladziny-30-mm-raczka-czarna-hardy","currency":"PLN","unit":"szt.","value":19.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-z-zebami-270-x-128-mm-zab-6-x-6-x-6-mm-uchwyt-drewniany-neo
  {"store":"bricomarche","sku":"paca-z-zebami-270-x-128-mm-zab-6-x-6-x-6-mm-uchwyt-drewniany-neo","sourceUrl":"https://www.bricomarche.pl/paca-z-zebami-270-x-128-mm-zab-6-x-6-x-6-mm-uchwyt-drewniany-neo","currency":"PLN","unit":"szt.","value":35.99,"fetchedAt":"2027-01-01"},
];
const batch2: readonly ShopPrice[] = [
  // source: https://www.bricomarche.pl/paca-z-zebami-270-x-128-mm-zab-8-x-8-x-8-mm-uchwyt-drewniany-neo
  {"store":"bricomarche","sku":"paca-z-zebami-270-x-128-mm-zab-8-x-8-x-8-mm-uchwyt-drewniany-neo","sourceUrl":"https://www.bricomarche.pl/paca-z-zebami-270-x-128-mm-zab-8-x-8-x-8-mm-uchwyt-drewniany-neo","currency":"PLN","unit":"szt.","value":33.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-z-zebami-380-x-128-mm-zab-10-x-10-x-10-mm-uchwyt-drewniany-neo
  {"store":"bricomarche","sku":"paca-z-zebami-380-x-128-mm-zab-10-x-10-x-10-mm-uchwyt-drewniany-neo","sourceUrl":"https://www.bricomarche.pl/paca-z-zebami-380-x-128-mm-zab-10-x-10-x-10-mm-uchwyt-drewniany-neo","currency":"PLN","unit":"szt.","value":41.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-z-zebami-480-x-128-mm-zab-10-x-10-x-10-mm-uchwyt-drewniany-neo
  {"store":"bricomarche","sku":"paca-z-zebami-480-x-128-mm-zab-10-x-10-x-10-mm-uchwyt-drewniany-neo","sourceUrl":"https://www.bricomarche.pl/paca-z-zebami-480-x-128-mm-zab-10-x-10-x-10-mm-uchwyt-drewniany-neo","currency":"PLN","unit":"szt.","value":49.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-z-zebami-480-x-128-mm-zab-8-x-8-x-8-mm-uchwyt-drewniany-neo
  {"store":"bricomarche","sku":"paca-z-zebami-480-x-128-mm-zab-8-x-8-x-8-mm-uchwyt-drewniany-neo","sourceUrl":"https://www.bricomarche.pl/paca-z-zebami-480-x-128-mm-zab-8-x-8-x-8-mm-uchwyt-drewniany-neo","currency":"PLN","unit":"szt.","value":54.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-z-zebami-6-x-6-x-6-mm-280-x-130-mm-topex
  {"store":"bricomarche","sku":"paca-z-zebami-6-x-6-x-6-mm-280-x-130-mm-topex","sourceUrl":"https://www.bricomarche.pl/paca-z-zebami-6-x-6-x-6-mm-280-x-130-mm-topex","currency":"PLN","unit":"szt.","value":15.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-z-zebami-8-x-8-x-8-mm-280-x-130-mm-topex
  {"store":"bricomarche","sku":"paca-z-zebami-8-x-8-x-8-mm-280-x-130-mm-topex","sourceUrl":"https://www.bricomarche.pl/paca-z-zebami-8-x-8-x-8-mm-280-x-130-mm-topex","currency":"PLN","unit":"szt.","value":16.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-zebata-28-x-12-cm-10-x-10-mm-stal-nierdzewna-raczka-2k-hardy
  {"store":"bricomarche","sku":"paca-zebata-28-x-12-cm-10-x-10-mm-stal-nierdzewna-raczka-2k-hardy","sourceUrl":"https://www.bricomarche.pl/paca-zebata-28-x-12-cm-10-x-10-mm-stal-nierdzewna-raczka-2k-hardy","currency":"PLN","unit":"szt.","value":34.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-zebata-28-x-12-cm-12-x-12-mm-stal-nierdzewna-raczka-2k-hardy
  {"store":"bricomarche","sku":"paca-zebata-28-x-12-cm-12-x-12-mm-stal-nierdzewna-raczka-2k-hardy","sourceUrl":"https://www.bricomarche.pl/paca-zebata-28-x-12-cm-12-x-12-mm-stal-nierdzewna-raczka-2k-hardy","currency":"PLN","unit":"szt.","value":34.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-zebata-28-x-12-cm-6-x-6-mm-stal-nierdzewna-raczka-2k-hardy
  {"store":"bricomarche","sku":"paca-zebata-28-x-12-cm-6-x-6-mm-stal-nierdzewna-raczka-2k-hardy","sourceUrl":"https://www.bricomarche.pl/paca-zebata-28-x-12-cm-6-x-6-mm-stal-nierdzewna-raczka-2k-hardy","currency":"PLN","unit":"szt.","value":34.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-zebata-28-x-12-cm-8-x-8-mm-stal-nierdzewna-raczka-2k-hardy
  {"store":"bricomarche","sku":"paca-zebata-28-x-12-cm-8-x-8-mm-stal-nierdzewna-raczka-2k-hardy","sourceUrl":"https://www.bricomarche.pl/paca-zebata-28-x-12-cm-8-x-8-mm-stal-nierdzewna-raczka-2k-hardy","currency":"PLN","unit":"szt.","value":34.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/paca-zebata-seria-25-ze-stali-nierdzewnej-28-x-12-cm-zab-8-x-8-mm-hardy
  {"store":"bricomarche","sku":"paca-zebata-seria-25-ze-stali-nierdzewnej-28-x-12-cm-zab-8-x-8-mm-hardy","sourceUrl":"https://www.bricomarche.pl/paca-zebata-seria-25-ze-stali-nierdzewnej-28-x-12-cm-zab-8-x-8-mm-hardy","currency":"PLN","unit":"szt.","value":29.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/panel-escudo-100-chrom
  {"store":"bricomarche","sku":"panel-escudo-100-chrom","sourceUrl":"https://www.bricomarche.pl/panel-escudo-100-chrom","currency":"PLN","unit":"szt.","value":26.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/panel-escudo-100-ecru
  {"store":"bricomarche","sku":"panel-escudo-100-ecru","sourceUrl":"https://www.bricomarche.pl/panel-escudo-100-ecru","currency":"PLN","unit":"szt.","value":16.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/panel-escudo-100-grafit-struktura
  {"store":"bricomarche","sku":"panel-escudo-100-grafit-struktura","sourceUrl":"https://www.bricomarche.pl/panel-escudo-100-grafit-struktura","currency":"PLN","unit":"szt.","value":49.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/panel-escudo-100srebro
  {"store":"bricomarche","sku":"panel-escudo-100srebro","sourceUrl":"https://www.bricomarche.pl/panel-escudo-100srebro","currency":"PLN","unit":"szt.","value":24.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/panel-escudo-125-bialy
  {"store":"bricomarche","sku":"panel-escudo-125-bialy","sourceUrl":"https://www.bricomarche.pl/panel-escudo-125-bialy","currency":"PLN","unit":"szt.","value":23.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/panel-linea-100-bialy
  {"store":"bricomarche","sku":"panel-linea-100-bialy","sourceUrl":"https://www.bricomarche.pl/panel-linea-100-bialy","currency":"PLN","unit":"szt.","value":19.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/panel-scienny-dab-arlington-3050-x-600-x-10-mm-bz-juan
  {"store":"bricomarche","sku":"panel-scienny-dab-arlington-3050-x-600-x-10-mm-bz-juan","sourceUrl":"https://www.bricomarche.pl/panel-scienny-dab-arlington-3050-x-600-x-10-mm-bz-juan","currency":"PLN","unit":"szt.","value":389,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/panel-scienny-dab-nebraska-3050-x-600-x-10-mm-bz-juan
  {"store":"bricomarche","sku":"panel-scienny-dab-nebraska-3050-x-600-x-10-mm-bz-juan","sourceUrl":"https://www.bricomarche.pl/panel-scienny-dab-nebraska-3050-x-600-x-10-mm-bz-juan","currency":"PLN","unit":"szt.","value":377,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/panel-scienny-granit-czarny-3050-x-600-x-10-mm-bz-juan
  {"store":"bricomarche","sku":"panel-scienny-granit-czarny-3050-x-600-x-10-mm-bz-juan","sourceUrl":"https://www.bricomarche.pl/panel-scienny-granit-czarny-3050-x-600-x-10-mm-bz-juan","currency":"PLN","unit":"szt.","value":427,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/panel-scienny-sandr-3050-x-600-x-10-mm-bz-juan
  {"store":"bricomarche","sku":"panel-scienny-sandr-3050-x-600-x-10-mm-bz-juan","sourceUrl":"https://www.bricomarche.pl/panel-scienny-sandr-3050-x-600-x-10-mm-bz-juan","currency":"PLN","unit":"szt.","value":377,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/panel-trax-125-inox
  {"store":"bricomarche","sku":"panel-trax-125-inox","sourceUrl":"https://www.bricomarche.pl/panel-trax-125-inox","currency":"PLN","unit":"szt.","value":58.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/panel-trax-glass-100-czarny-polysk
  {"store":"bricomarche","sku":"panel-trax-glass-100-czarny-polysk","sourceUrl":"https://www.bricomarche.pl/panel-trax-glass-100-czarny-polysk","currency":"PLN","unit":"szt.","value":68.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/parapet-granit-miodowy-305-x-29-x-2-8-cm-ur14-juan
  {"store":"bricomarche","sku":"parapet-granit-miodowy-305-x-29-x-2-8-cm-ur14-juan","sourceUrl":"https://www.bricomarche.pl/parapet-granit-miodowy-305-x-29-x-2-8-cm-ur14-juan","currency":"PLN","unit":"szt.","value":179,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pierscien-ozdobny-luba-d-black-struehm
  {"store":"bricomarche","sku":"pierscien-ozdobny-luba-d-black-struehm","sourceUrl":"https://www.bricomarche.pl/pierscien-ozdobny-luba-d-black-struehm","currency":"PLN","unit":"szt.","value":17.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pila-do-gazobetonu-700-mm-17-zebow-hm
  {"store":"bricomarche","sku":"pila-do-gazobetonu-700-mm-17-zebow-hm","sourceUrl":"https://www.bricomarche.pl/pila-do-gazobetonu-700-mm-17-zebow-hm","currency":"PLN","unit":"szt.","value":95.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pila-do-gazobetonu-700-mm-34-zeby-hm
  {"store":"bricomarche","sku":"pila-do-gazobetonu-700-mm-34-zeby-hm","sourceUrl":"https://www.bricomarche.pl/pila-do-gazobetonu-700-mm-34-zeby-hm","currency":"PLN","unit":"szt.","value":127.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pila-do-metalu-250-300-mm-topex
  {"store":"bricomarche","sku":"pila-do-metalu-250-300-mm-topex","sourceUrl":"https://www.bricomarche.pl/pila-do-metalu-250-300-mm-topex","currency":"PLN","unit":"szt.","value":19.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pila-do-metalu-300-mm-top-tools
  {"store":"bricomarche","sku":"pila-do-metalu-300-mm-top-tools","sourceUrl":"https://www.bricomarche.pl/pila-do-metalu-300-mm-top-tools","currency":"PLN","unit":"szt.","value":12.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pila-do-metalu-300-mm-top-tools-1
  {"store":"bricomarche","sku":"pila-do-metalu-300-mm-top-tools-1","sourceUrl":"https://www.bricomarche.pl/pila-do-metalu-300-mm-top-tools-1","currency":"PLN","unit":"szt.","value":14.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pila-do-metalu-300-mm-topex
  {"store":"bricomarche","sku":"pila-do-metalu-300-mm-topex","sourceUrl":"https://www.bricomarche.pl/pila-do-metalu-300-mm-topex","currency":"PLN","unit":"szt.","value":31.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pila-do-metalu-300-mm-uchwyt-guma
  {"store":"bricomarche","sku":"pila-do-metalu-300-mm-uchwyt-guma","sourceUrl":"https://www.bricomarche.pl/pila-do-metalu-300-mm-uchwyt-guma","currency":"PLN","unit":"szt.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pila-grzbietnica-300-mm-12tpi
  {"store":"bricomarche","sku":"pila-grzbietnica-300-mm-12tpi","sourceUrl":"https://www.bricomarche.pl/pila-grzbietnica-300-mm-12tpi","currency":"PLN","unit":"szt.","value":23.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pila-szablasta-20-v-z-akumulatorem-2-0-ah-turbo-i-ladowarka-kaltmann-titanium
  {"store":"bricomarche","sku":"pila-szablasta-20-v-z-akumulatorem-2-0-ah-turbo-i-ladowarka-kaltmann-titanium","sourceUrl":"https://www.bricomarche.pl/pila-szablasta-20-v-z-akumulatorem-2-0-ah-turbo-i-ladowarka-kaltmann-titanium","currency":"PLN","unit":"szt.","value":479,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pila-szablasta-psa-700-bosch-2
  {"store":"bricomarche","sku":"pila-szablasta-psa-700-bosch-2","sourceUrl":"https://www.bricomarche.pl/pila-szablasta-psa-700-bosch-2","currency":"PLN","unit":"szt.","value":427,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pila-szablasta-te-ap-18-li-solo-pxc-einhell
  {"store":"bricomarche","sku":"pila-szablasta-te-ap-18-li-solo-pxc-einhell","sourceUrl":"https://www.bricomarche.pl/pila-szablasta-te-ap-18-li-solo-pxc-einhell","currency":"PLN","unit":"szt.","value":287,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pila-szablasta-te-ap-750-e-einhell
  {"store":"bricomarche","sku":"pila-szablasta-te-ap-750-e-einhell","sourceUrl":"https://www.bricomarche.pl/pila-szablasta-te-ap-750-e-einhell","currency":"PLN","unit":"szt.","value":279,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pilarka-reczna-1500-w
  {"store":"bricomarche","sku":"pilarka-reczna-1500-w","sourceUrl":"https://www.bricomarche.pl/pilarka-reczna-1500-w","currency":"PLN","unit":"szt.","value":279,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pilarka-szablowa-900-w-skok-20-mm-ilosc-suwow-0-2600-min-karton-graphite
  {"store":"bricomarche","sku":"pilarka-szablowa-900-w-skok-20-mm-ilosc-suwow-0-2600-min-karton-graphite","sourceUrl":"https://www.bricomarche.pl/pilarka-szablowa-900-w-skok-20-mm-ilosc-suwow-0-2600-min-karton-graphite","currency":"PLN","unit":"szt.","value":259,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pilarka-tarczowa-1200-w-tarcza-185-x-20-mm-graphite
  {"store":"bricomarche","sku":"pilarka-tarczowa-1200-w-tarcza-185-x-20-mm-graphite","sourceUrl":"https://www.bricomarche.pl/pilarka-tarczowa-1200-w-tarcza-185-x-20-mm-graphite","currency":"PLN","unit":"szt.","value":257,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pilarka-tarczowa-1400-w-4
  {"store":"bricomarche","sku":"pilarka-tarczowa-1400-w-4","sourceUrl":"https://www.bricomarche.pl/pilarka-tarczowa-1400-w-4","currency":"PLN","unit":"szt.","value":319,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pilarka-tarczowa-1500-w-185-x-20-mm-graphite
  {"store":"bricomarche","sku":"pilarka-tarczowa-1500-w-185-x-20-mm-graphite","sourceUrl":"https://www.bricomarche.pl/pilarka-tarczowa-1500-w-185-x-20-mm-graphite","currency":"PLN","unit":"szt.","value":327,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pilarka-tarczowa-185-mm-1300-w-tresnar
  {"store":"bricomarche","sku":"pilarka-tarczowa-185-mm-1300-w-tresnar","sourceUrl":"https://www.bricomarche.pl/pilarka-tarczowa-185-mm-1300-w-tresnar","currency":"PLN","unit":"szt.","value":435,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pilarka-tarczowa-185-mm-1500-w-yato
  {"store":"bricomarche","sku":"pilarka-tarczowa-185-mm-1500-w-yato","sourceUrl":"https://www.bricomarche.pl/pilarka-tarczowa-185-mm-1500-w-yato","currency":"PLN","unit":"szt.","value":249,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pilarka-tarczowa-akumulatorowa-20-v-kaltmann-titanium
  {"store":"bricomarche","sku":"pilarka-tarczowa-akumulatorowa-20-v-kaltmann-titanium","sourceUrl":"https://www.bricomarche.pl/pilarka-tarczowa-akumulatorowa-20-v-kaltmann-titanium","currency":"PLN","unit":"szt.","value":379,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pilarka-tarczowa-vpt1200-vertex
  {"store":"bricomarche","sku":"pilarka-tarczowa-vpt1200-vertex","sourceUrl":"https://www.bricomarche.pl/pilarka-tarczowa-vpt1200-vertex","currency":"PLN","unit":"szt.","value":199,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pilarka-ukosowa-1400-w-tarcza-185-x-16-mm-graphite
  {"store":"bricomarche","sku":"pilarka-ukosowa-1400-w-tarcza-185-x-16-mm-graphite","sourceUrl":"https://www.bricomarche.pl/pilarka-ukosowa-1400-w-tarcza-185-x-16-mm-graphite","currency":"PLN","unit":"szt.","value":649,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pilarka-ukosowa-254-mm-1800-w-z-posuwem
  {"store":"bricomarche","sku":"pilarka-ukosowa-254-mm-1800-w-z-posuwem","sourceUrl":"https://www.bricomarche.pl/pilarka-ukosowa-254-mm-1800-w-z-posuwem","currency":"PLN","unit":"szt.","value":967,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pilarka-uniwersalna-1600-w-254-x-30-mm-graphite
  {"store":"bricomarche","sku":"pilarka-uniwersalna-1600-w-254-x-30-mm-graphite","sourceUrl":"https://www.bricomarche.pl/pilarka-uniwersalna-1600-w-254-x-30-mm-graphite","currency":"PLN","unit":"szt.","value":867,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pilka-do-metalu-150-mm-3-brzeszczoty
  {"store":"bricomarche","sku":"pilka-do-metalu-150-mm-3-brzeszczoty","sourceUrl":"https://www.bricomarche.pl/pilka-do-metalu-150-mm-3-brzeszczoty","currency":"PLN","unit":"szt.","value":17.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-do-farb-0-8-l-tc-sy-400-p-spray-system-einhell
  {"store":"bricomarche","sku":"pistolet-do-farb-0-8-l-tc-sy-400-p-spray-system-einhell","sourceUrl":"https://www.bricomarche.pl/pistolet-do-farb-0-8-l-tc-sy-400-p-spray-system-einhell","currency":"PLN","unit":"szt.","value":217,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-do-farb-tc-sy-500-p-spray-sys
  {"store":"bricomarche","sku":"pistolet-do-farb-tc-sy-500-p-spray-sys","sourceUrl":"https://www.bricomarche.pl/pistolet-do-farb-tc-sy-500-p-spray-sys","currency":"PLN","unit":"szt.","value":247,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-do-farb-tc-sy-700-s
  {"store":"bricomarche","sku":"pistolet-do-farb-tc-sy-700-s","sourceUrl":"https://www.bricomarche.pl/pistolet-do-farb-tc-sy-700-s","currency":"PLN","unit":"szt.","value":357,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-do-kartuszy-hkm
  {"store":"bricomarche","sku":"pistolet-do-kartuszy-hkm","sourceUrl":"https://www.bricomarche.pl/pistolet-do-kartuszy-hkm","currency":"PLN","unit":"szt.","value":28.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-do-kleju-11-2-mm-proline-20-200-w
  {"store":"bricomarche","sku":"pistolet-do-kleju-11-2-mm-proline-20-200-w","sourceUrl":"https://www.bricomarche.pl/pistolet-do-kleju-11-2-mm-proline-20-200-w","currency":"PLN","unit":"szt.","value":46.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-do-kleju-11-2-mm-proline-25-778-w
  {"store":"bricomarche","sku":"pistolet-do-kleju-11-2-mm-proline-25-778-w","sourceUrl":"https://www.bricomarche.pl/pistolet-do-kleju-11-2-mm-proline-25-778-w","currency":"PLN","unit":"szt.","value":48.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-do-kleju-na-goraco-tytan-11-mm-200-w-maan
  {"store":"bricomarche","sku":"pistolet-do-kleju-na-goraco-tytan-11-mm-200-w-maan","sourceUrl":"https://www.bricomarche.pl/pistolet-do-kleju-na-goraco-tytan-11-mm-200-w-maan","currency":"PLN","unit":"szt.","value":59.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-do-lakierowania-0-6-l-3-5-5-bar-higo-ega
  {"store":"bricomarche","sku":"pistolet-do-lakierowania-0-6-l-3-5-5-bar-higo-ega","sourceUrl":"https://www.bricomarche.pl/pistolet-do-lakierowania-0-6-l-3-5-5-bar-higo-ega","currency":"PLN","unit":"szt.","value":57.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-do-lakierowania-1-l-3-5-5-bar-higo-ega
  {"store":"bricomarche","sku":"pistolet-do-lakierowania-1-l-3-5-5-bar-higo-ega","sourceUrl":"https://www.bricomarche.pl/pistolet-do-lakierowania-1-l-3-5-5-bar-higo-ega","currency":"PLN","unit":"szt.","value":66.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-do-lakierowania-1-l-faster-tools
  {"store":"bricomarche","sku":"pistolet-do-lakierowania-1-l-faster-tools","sourceUrl":"https://www.bricomarche.pl/pistolet-do-lakierowania-1-l-faster-tools","currency":"PLN","unit":"szt.","value":83.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-do-lakierowania-1-l-faster-tools-2
  {"store":"bricomarche","sku":"pistolet-do-lakierowania-1-l-faster-tools-2","sourceUrl":"https://www.bricomarche.pl/pistolet-do-lakierowania-1-l-faster-tools-2","currency":"PLN","unit":"szt.","value":71.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-do-lakierowania-z-regulacja-faster-tools-2
  {"store":"bricomarche","sku":"pistolet-do-lakierowania-z-regulacja-faster-tools-2","sourceUrl":"https://www.bricomarche.pl/pistolet-do-lakierowania-z-regulacja-faster-tools-2","currency":"PLN","unit":"szt.","value":169,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-do-pian-standard-plus-tytan
  {"store":"bricomarche","sku":"pistolet-do-pian-standard-plus-tytan","sourceUrl":"https://www.bricomarche.pl/pistolet-do-pian-standard-plus-tytan","currency":"PLN","unit":"szt.","value":159,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-do-pianki-montazowej
  {"store":"bricomarche","sku":"pistolet-do-pianki-montazowej","sourceUrl":"https://www.bricomarche.pl/pistolet-do-pianki-montazowej","currency":"PLN","unit":"szt.","value":28.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-do-pianki-montazowej-faster-tools
  {"store":"bricomarche","sku":"pistolet-do-pianki-montazowej-faster-tools","sourceUrl":"https://www.bricomarche.pl/pistolet-do-pianki-montazowej-faster-tools","currency":"PLN","unit":"szt.","value":58.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-do-pianki-montazowej-mega-2
  {"store":"bricomarche","sku":"pistolet-do-pianki-montazowej-mega-2","sourceUrl":"https://www.bricomarche.pl/pistolet-do-pianki-montazowej-mega-2","currency":"PLN","unit":"szt.","value":42.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-do-pianki-montazowej-neo
  {"store":"bricomarche","sku":"pistolet-do-pianki-montazowej-neo","sourceUrl":"https://www.bricomarche.pl/pistolet-do-pianki-montazowej-neo","currency":"PLN","unit":"szt.","value":107,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-elektryczny-natryskowy-hvlp-600-w-graffity-revolution-air
  {"store":"bricomarche","sku":"pistolet-elektryczny-natryskowy-hvlp-600-w-graffity-revolution-air","sourceUrl":"https://www.bricomarche.pl/pistolet-elektryczny-natryskowy-hvlp-600-w-graffity-revolution-air","currency":"PLN","unit":"szt.","value":275,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-klejowy-11-mm-40-w-top-tools
  {"store":"bricomarche","sku":"pistolet-klejowy-11-mm-40-w-top-tools","sourceUrl":"https://www.bricomarche.pl/pistolet-klejowy-11-mm-40-w-top-tools","currency":"PLN","unit":"szt.","value":24.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-klejowy-11-mm-78-w-topex
  {"store":"bricomarche","sku":"pistolet-klejowy-11-mm-78-w-topex","sourceUrl":"https://www.bricomarche.pl/pistolet-klejowy-11-mm-78-w-topex","currency":"PLN","unit":"szt.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-klejowy-8-mm-10-w-top-tools
  {"store":"bricomarche","sku":"pistolet-klejowy-8-mm-10-w-top-tools","sourceUrl":"https://www.bricomarche.pl/pistolet-klejowy-8-mm-10-w-top-tools","currency":"PLN","unit":"szt.","value":16.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-lakierniczy-0-6-l-dysza-2-5-mm-impax
  {"store":"bricomarche","sku":"pistolet-lakierniczy-0-6-l-dysza-2-5-mm-impax","sourceUrl":"https://www.bricomarche.pl/pistolet-lakierniczy-0-6-l-dysza-2-5-mm-impax","currency":"PLN","unit":"szt.","value":54.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-lakierniczy-lvlp-dysza-1-5-mm-maan
  {"store":"bricomarche","sku":"pistolet-lakierniczy-lvlp-dysza-1-5-mm-maan","sourceUrl":"https://www.bricomarche.pl/pistolet-lakierniczy-lvlp-dysza-1-5-mm-maan","currency":"PLN","unit":"szt.","value":54.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-malarski-1-3-l-w450
  {"store":"bricomarche","sku":"pistolet-malarski-1-3-l-w450","sourceUrl":"https://www.bricomarche.pl/pistolet-malarski-1-3-l-w450","currency":"PLN","unit":"szt.","value":447,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-malarski-1-3-l-w590-wagner
  {"store":"bricomarche","sku":"pistolet-malarski-1-3-l-w590-wagner","sourceUrl":"https://www.bricomarche.pl/pistolet-malarski-1-3-l-w590-wagner","currency":"PLN","unit":"szt.","value":759,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-malarski-akumulatorowy-kaltmann-titanium
  {"store":"bricomarche","sku":"pistolet-malarski-akumulatorowy-kaltmann-titanium","sourceUrl":"https://www.bricomarche.pl/pistolet-malarski-akumulatorowy-kaltmann-titanium","currency":"PLN","unit":"szt.","value":279,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-na-wklady-klejowe-11-mm-60-w-draumet
  {"store":"bricomarche","sku":"pistolet-na-wklady-klejowe-11-mm-60-w-draumet","sourceUrl":"https://www.bricomarche.pl/pistolet-na-wklady-klejowe-11-mm-60-w-draumet","currency":"PLN","unit":"szt.","value":28.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pistolet-natryskowy-malarski-400-w-nutool-red
  {"store":"bricomarche","sku":"pistolet-natryskowy-malarski-400-w-nutool-red","sourceUrl":"https://www.bricomarche.pl/pistolet-natryskowy-malarski-400-w-nutool-red","currency":"PLN","unit":"szt.","value":249,"fetchedAt":"2027-01-01"},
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
  // source: https://www.bricomarche.pl/plaskownik-alu-anodowany-2000-x-30-x-2
  {"store":"bricomarche","sku":"plaskownik-alu-anodowany-2000-x-30-x-2","sourceUrl":"https://www.bricomarche.pl/plaskownik-alu-anodowany-2000-x-30-x-2","currency":"PLN","unit":"szt.","value":28.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pliarka-tarczowa-1650-w-190-mm-5500-obr-min-stanley-fatmax
  {"store":"bricomarche","sku":"pliarka-tarczowa-1650-w-190-mm-5500-obr-min-stanley-fatmax","sourceUrl":"https://www.bricomarche.pl/pliarka-tarczowa-1650-w-190-mm-5500-obr-min-stanley-fatmax","currency":"PLN","unit":"szt.","value":435,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/plisa-verona-1811-ciemno-szary-72-5-x-150-cm
  {"store":"bricomarche","sku":"plisa-verona-1811-ciemno-szary-72-5-x-150-cm","sourceUrl":"https://www.bricomarche.pl/plisa-verona-1811-ciemno-szary-72-5-x-150-cm","currency":"PLN","unit":"szt.","value":89.99,"fetchedAt":"2027-01-01"},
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
  // source: https://www.bricomarche.pl/podkladowa-masa-tynkarska-cerplast-bialy-10-kg-atlas
  {"store":"bricomarche","sku":"podkladowa-masa-tynkarska-cerplast-bialy-10-kg-atlas","sourceUrl":"https://www.bricomarche.pl/podkladowa-masa-tynkarska-cerplast-bialy-10-kg-atlas","currency":"PLN","unit":"szt.","value":109,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pojemnik-do-pistoletu-do-farb-tc-sy-700-s-0-8-l
  {"store":"bricomarche","sku":"pojemnik-do-pistoletu-do-farb-tc-sy-700-s-0-8-l","sourceUrl":"https://www.bricomarche.pl/pojemnik-do-pistoletu-do-farb-tc-sy-700-s-0-8-l","currency":"PLN","unit":"szt.","value":19.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pojemnik-na-sztucce-pablo-7-czesciowy-szary-keeeper
  {"store":"bricomarche","sku":"pojemnik-na-sztucce-pablo-7-czesciowy-szary-keeeper","sourceUrl":"https://www.bricomarche.pl/pojemnik-na-sztucce-pablo-7-czesciowy-szary-keeeper","currency":"PLN","unit":"szt.","value":13.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/pojemnik-na-sztucce-pablo-7-czesciowy-transparent-keeeper
  {"store":"bricomarche","sku":"pojemnik-na-sztucce-pablo-7-czesciowy-transparent-keeeper","sourceUrl":"https://www.bricomarche.pl/pojemnik-na-sztucce-pablo-7-czesciowy-transparent-keeeper","currency":"PLN","unit":"szt.","value":11.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/poziomica-aluminiowa-1500-mm-2-libelki-profesjonalna
  {"store":"bricomarche","sku":"poziomica-aluminiowa-1500-mm-2-libelki-profesjonalna","sourceUrl":"https://www.bricomarche.pl/poziomica-aluminiowa-1500-mm-2-libelki-profesjonalna","currency":"PLN","unit":"szt.","value":59.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/poziomica-rs-2-libelle-trapezoidalna-400-mm-maan
  {"store":"bricomarche","sku":"poziomica-rs-2-libelle-trapezoidalna-400-mm-maan","sourceUrl":"https://www.bricomarche.pl/poziomica-rs-2-libelle-trapezoidalna-400-mm-maan","currency":"PLN","unit":"szt.","value":69.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/poziomica-rs-3-libelle-600-mm-maan
  {"store":"bricomarche","sku":"poziomica-rs-3-libelle-600-mm-maan","sourceUrl":"https://www.bricomarche.pl/poziomica-rs-3-libelle-600-mm-maan","currency":"PLN","unit":"szt.","value":79.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/poziomnica-aluminiowa-typ-400-80-cm-3-libelle-top-tools
  {"store":"bricomarche","sku":"poziomnica-aluminiowa-typ-400-80-cm-3-libelle-top-tools","sourceUrl":"https://www.bricomarche.pl/poziomnica-aluminiowa-typ-400-80-cm-3-libelle-top-tools","currency":"PLN","unit":"szt.","value":17.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/praska-do-zaciskania-zlaczek-pex-teleskopowa-360-yato
  {"store":"bricomarche","sku":"praska-do-zaciskania-zlaczek-pex-teleskopowa-360-yato","sourceUrl":"https://www.bricomarche.pl/praska-do-zaciskania-zlaczek-pex-teleskopowa-360-yato","currency":"PLN","unit":"szt.","value":349,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/preparat-gruntujacy-gs-83-beton-kontakt-1-5-kg-cekol
  {"store":"bricomarche","sku":"preparat-gruntujacy-gs-83-beton-kontakt-1-5-kg-cekol","sourceUrl":"https://www.bricomarche.pl/preparat-gruntujacy-gs-83-beton-kontakt-1-5-kg-cekol","currency":"PLN","unit":"opak.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/preparat-gruntujacy-primer-plus-1-l-jurga
  {"store":"bricomarche","sku":"preparat-gruntujacy-primer-plus-1-l-jurga","sourceUrl":"https://www.bricomarche.pl/preparat-gruntujacy-primer-plus-1-l-jurga","currency":"PLN","unit":"opak.","value":12.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/preparat-gruntujacy-primer-silicate-5-l-jurga
  {"store":"bricomarche","sku":"preparat-gruntujacy-primer-silicate-5-l-jurga","sourceUrl":"https://www.bricomarche.pl/preparat-gruntujacy-primer-silicate-5-l-jurga","currency":"PLN","unit":"opak.","value":46.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/probnik-elektryczny-neonowy-190mm-100-500v
  {"store":"bricomarche","sku":"probnik-elektryczny-neonowy-190mm-100-500v","sourceUrl":"https://www.bricomarche.pl/probnik-elektryczny-neonowy-190mm-100-500v","currency":"PLN","unit":"szt.","value":4.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/probnik-elektryczny-z-detektorem-przewodow
  {"store":"bricomarche","sku":"probnik-elektryczny-z-detektorem-przewodow","sourceUrl":"https://www.bricomarche.pl/probnik-elektryczny-z-detektorem-przewodow","currency":"PLN","unit":"szt.","value":49.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/probnik-instalacji-samochodowej-6-24-v-140-mm-topex
  {"store":"bricomarche","sku":"probnik-instalacji-samochodowej-6-24-v-140-mm-topex","sourceUrl":"https://www.bricomarche.pl/probnik-instalacji-samochodowej-6-24-v-140-mm-topex","currency":"PLN","unit":"szt.","value":6.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/profil-alu-a-ppl1-20x1000x5-0
  {"store":"bricomarche","sku":"profil-alu-a-ppl1-20x1000x5-0","sourceUrl":"https://www.bricomarche.pl/profil-alu-a-ppl1-20x1000x5-0","currency":"PLN","unit":"szt.","value":19.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/profil-katowy-alu-1000-x-20-x-20-x-1-5
  {"store":"bricomarche","sku":"profil-katowy-alu-1000-x-20-x-20-x-1-5","sourceUrl":"https://www.bricomarche.pl/profil-katowy-alu-1000-x-20-x-20-x-1-5","currency":"PLN","unit":"szt.","value":15.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/profil-katowy-alu-anodowany-2000-x-15-x-15-x-1
  {"store":"bricomarche","sku":"profil-katowy-alu-anodowany-2000-x-15-x-15-x-1","sourceUrl":"https://www.bricomarche.pl/profil-katowy-alu-anodowany-2000-x-15-x-15-x-1","currency":"PLN","unit":"szt.","value":19.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/profil-katowy-alu-anodowany-2000-x-40-x-20-x-2
  {"store":"bricomarche","sku":"profil-katowy-alu-anodowany-2000-x-40-x-20-x-2","sourceUrl":"https://www.bricomarche.pl/profil-katowy-alu-anodowany-2000-x-40-x-20-x-2","currency":"PLN","unit":"szt.","value":56.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/profil-katowy-alu-anodowany-2000-x-40-x-40-x-2
  {"store":"bricomarche","sku":"profil-katowy-alu-anodowany-2000-x-40-x-40-x-2","sourceUrl":"https://www.bricomarche.pl/profil-katowy-alu-anodowany-2000-x-40-x-40-x-2","currency":"PLN","unit":"szt.","value":97.74,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/profil-katowy-alu-anodowany-2600-x-25-x-25-x-1-5
  {"store":"bricomarche","sku":"profil-katowy-alu-anodowany-2600-x-25-x-25-x-1-5","sourceUrl":"https://www.bricomarche.pl/profil-katowy-alu-anodowany-2600-x-25-x-25-x-1-5","currency":"PLN","unit":"szt.","value":69.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/profil-katowy-alu-anodowany-brazowy-1000-x-15-x-15-x-1
  {"store":"bricomarche","sku":"profil-katowy-alu-anodowany-brazowy-1000-x-15-x-15-x-1","sourceUrl":"https://www.bricomarche.pl/profil-katowy-alu-anodowany-brazowy-1000-x-15-x-15-x-1","currency":"PLN","unit":"szt.","value":16.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/profil-katowy-alu-anodowany-brazowy-1000-x-20-x-20-x-1-5
  {"store":"bricomarche","sku":"profil-katowy-alu-anodowany-brazowy-1000-x-20-x-20-x-1-5","sourceUrl":"https://www.bricomarche.pl/profil-katowy-alu-anodowany-brazowy-1000-x-20-x-20-x-1-5","currency":"PLN","unit":"szt.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/profil-katowy-alu-anodowany-brazowy-1000-x-25-x-25-x-1-5
  {"store":"bricomarche","sku":"profil-katowy-alu-anodowany-brazowy-1000-x-25-x-25-x-1-5","sourceUrl":"https://www.bricomarche.pl/profil-katowy-alu-anodowany-brazowy-1000-x-25-x-25-x-1-5","currency":"PLN","unit":"szt.","value":36.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/profil-katowy-alu-anodowany-zloty-1000-x-10-x-10-x-2
  {"store":"bricomarche","sku":"profil-katowy-alu-anodowany-zloty-1000-x-10-x-10-x-2","sourceUrl":"https://www.bricomarche.pl/profil-katowy-alu-anodowany-zloty-1000-x-10-x-10-x-2","currency":"PLN","unit":"szt.","value":15.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/profil-katowy-alu-anodowany-zloty-1000-x-20-x-20-x-1-5
  {"store":"bricomarche","sku":"profil-katowy-alu-anodowany-zloty-1000-x-20-x-20-x-1-5","sourceUrl":"https://www.bricomarche.pl/profil-katowy-alu-anodowany-zloty-1000-x-20-x-20-x-1-5","currency":"PLN","unit":"szt.","value":19.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/profil-katowy-alu-anodowany-zloty-1000-x-25-x-25-x-1-5
  {"store":"bricomarche","sku":"profil-katowy-alu-anodowany-zloty-1000-x-25-x-25-x-1-5","sourceUrl":"https://www.bricomarche.pl/profil-katowy-alu-anodowany-zloty-1000-x-25-x-25-x-1-5","currency":"PLN","unit":"szt.","value":27.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/profil-katowy-alu-anodowany-zloty-1000-x-30-x-30-x-2
  {"store":"bricomarche","sku":"profil-katowy-alu-anodowany-zloty-1000-x-30-x-30-x-2","sourceUrl":"https://www.bricomarche.pl/profil-katowy-alu-anodowany-zloty-1000-x-30-x-30-x-2","currency":"PLN","unit":"szt.","value":35.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/profil-u-alu-1000-x-10-x-8-x-1-x-8
  {"store":"bricomarche","sku":"profil-u-alu-1000-x-10-x-8-x-1-x-8","sourceUrl":"https://www.bricomarche.pl/profil-u-alu-1000-x-10-x-8-x-1-x-8","currency":"PLN","unit":"szt.","value":8.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/profil-u-alu-2000-x-8-x-8-x-1-x-6
  {"store":"bricomarche","sku":"profil-u-alu-2000-x-8-x-8-x-1-x-6","sourceUrl":"https://www.bricomarche.pl/profil-u-alu-2000-x-8-x-8-x-1-x-6","currency":"PLN","unit":"szt.","value":12.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/profil-u-alu-anodowany-1000-x-15-x-8-x-1-5-x-12
  {"store":"bricomarche","sku":"profil-u-alu-anodowany-1000-x-15-x-8-x-1-5-x-12","sourceUrl":"https://www.bricomarche.pl/profil-u-alu-anodowany-1000-x-15-x-8-x-1-5-x-12","currency":"PLN","unit":"szt.","value":12.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/profil-wykonczeniowy-samozaciskowy-2000-x-20-x-9-x-10
  {"store":"bricomarche","sku":"profil-wykonczeniowy-samozaciskowy-2000-x-20-x-9-x-10","sourceUrl":"https://www.bricomarche.pl/profil-wykonczeniowy-samozaciskowy-2000-x-20-x-9-x-10","currency":"PLN","unit":"szt.","value":38.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przebijak-z-ochraniaczem-14-x-250-mm-top-tools
  {"store":"bricomarche","sku":"przebijak-z-ochraniaczem-14-x-250-mm-top-tools","sourceUrl":"https://www.bricomarche.pl/przebijak-z-ochraniaczem-14-x-250-mm-top-tools","currency":"PLN","unit":"szt.","value":9.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przebijak-z-ochraniaczem-19-x-300-mm-topex
  {"store":"bricomarche","sku":"przebijak-z-ochraniaczem-19-x-300-mm-topex","sourceUrl":"https://www.bricomarche.pl/przebijak-z-ochraniaczem-19-x-300-mm-topex","currency":"PLN","unit":"szt.","value":34.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przecinak-10-mm-neo
  {"store":"bricomarche","sku":"przecinak-10-mm-neo","sourceUrl":"https://www.bricomarche.pl/przecinak-10-mm-neo","currency":"PLN","unit":"szt.","value":13.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przecinak-13-mm-neo
  {"store":"bricomarche","sku":"przecinak-13-mm-neo","sourceUrl":"https://www.bricomarche.pl/przecinak-13-mm-neo","currency":"PLN","unit":"szt.","value":13.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przecinak-16-mm-neo
  {"store":"bricomarche","sku":"przecinak-16-mm-neo","sourceUrl":"https://www.bricomarche.pl/przecinak-16-mm-neo","currency":"PLN","unit":"szt.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przecinak-z-ochraniaczem-14-x-250-mm-top-tools
  {"store":"bricomarche","sku":"przecinak-z-ochraniaczem-14-x-250-mm-top-tools","sourceUrl":"https://www.bricomarche.pl/przecinak-z-ochraniaczem-14-x-250-mm-top-tools","currency":"PLN","unit":"szt.","value":9.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przecinak-z-ochraniaczem-16-x-300-mm-top-tools
  {"store":"bricomarche","sku":"przecinak-z-ochraniaczem-16-x-300-mm-top-tools","sourceUrl":"https://www.bricomarche.pl/przecinak-z-ochraniaczem-16-x-300-mm-top-tools","currency":"PLN","unit":"szt.","value":12.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przecinak-z-ochraniaczem-16-x-300-mm-topex
  {"store":"bricomarche","sku":"przecinak-z-ochraniaczem-16-x-300-mm-topex","sourceUrl":"https://www.bricomarche.pl/przecinak-z-ochraniaczem-16-x-300-mm-topex","currency":"PLN","unit":"szt.","value":16.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przecinak-z-ochraniaczem-19-x-400-mm-topex
  {"store":"bricomarche","sku":"przecinak-z-ochraniaczem-19-x-400-mm-topex","sourceUrl":"https://www.bricomarche.pl/przecinak-z-ochraniaczem-19-x-400-mm-topex","currency":"PLN","unit":"szt.","value":23.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przecinak-z-ochraniaczem-19-x-500-mm-topex
  {"store":"bricomarche","sku":"przecinak-z-ochraniaczem-19-x-500-mm-topex","sourceUrl":"https://www.bricomarche.pl/przecinak-z-ochraniaczem-19-x-500-mm-topex","currency":"PLN","unit":"szt.","value":25.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przecinak-z-ochraniaczem-20-x-300-mm-neo
  {"store":"bricomarche","sku":"przecinak-z-ochraniaczem-20-x-300-mm-neo","sourceUrl":"https://www.bricomarche.pl/przecinak-z-ochraniaczem-20-x-300-mm-neo","currency":"PLN","unit":"szt.","value":64.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przecinarka-do-glazury-bt180e-600-w-nutool
  {"store":"bricomarche","sku":"przecinarka-do-glazury-bt180e-600-w-nutool","sourceUrl":"https://www.bricomarche.pl/przecinarka-do-glazury-bt180e-600-w-nutool","currency":"PLN","unit":"szt.","value":435,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przecinarka-do-glazury-ntc180-600-w-nutool
  {"store":"bricomarche","sku":"przecinarka-do-glazury-ntc180-600-w-nutool","sourceUrl":"https://www.bricomarche.pl/przecinarka-do-glazury-ntc180-600-w-nutool","currency":"PLN","unit":"szt.","value":299.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przelacznik-irs-101-1b-niebieski-prk0007c-vayox
  {"store":"bricomarche","sku":"przelacznik-irs-101-1b-niebieski-prk0007c-vayox","sourceUrl":"https://www.bricomarche.pl/przelacznik-irs-101-1b-niebieski-prk0007c-vayox","currency":"PLN","unit":"szt.","value":4.69,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przewod-ydy-p-3-x-1-5-450-750-v-100-m-zeit
  {"store":"bricomarche","sku":"przewod-ydy-p-3-x-1-5-450-750-v-100-m-zeit","sourceUrl":"https://www.bricomarche.pl/przewod-ydy-p-3-x-1-5-450-750-v-100-m-zeit","currency":"PLN","unit":"szt.","value":319,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przewod-ydy-p-3-x-2-5-450-750-v-100-m
  {"store":"bricomarche","sku":"przewod-ydy-p-3-x-2-5-450-750-v-100-m","sourceUrl":"https://www.bricomarche.pl/przewod-ydy-p-3-x-2-5-450-750-v-100-m","currency":"PLN","unit":"opak.","value":519,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przewod-ydy-p-3-x-2-5-450-750-v-100-m-zeit
  {"store":"bricomarche","sku":"przewod-ydy-p-3-x-2-5-450-750-v-100-m-zeit","sourceUrl":"https://www.bricomarche.pl/przewod-ydy-p-3-x-2-5-450-750-v-100-m-zeit","currency":"PLN","unit":"szt.","value":519,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przewod-ydyp-3-x-2-5-10-m-bialy-aks-zielonka
  {"store":"bricomarche","sku":"przewod-ydyp-3-x-2-5-10-m-bialy-aks-zielonka","sourceUrl":"https://www.bricomarche.pl/przewod-ydyp-3-x-2-5-10-m-bialy-aks-zielonka","currency":"PLN","unit":"szt.","value":70,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przewod-ydyp-3x1-5-750-v-100-m
  {"store":"bricomarche","sku":"przewod-ydyp-3x1-5-750-v-100-m","sourceUrl":"https://www.bricomarche.pl/przewod-ydyp-3x1-5-750-v-100-m","currency":"PLN","unit":"opak.","value":319,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przyssawka-do-szyb-podwojna-2-x-118-mm-udzwig-do-70-kg-maan
  {"store":"bricomarche","sku":"przyssawka-do-szyb-podwojna-2-x-118-mm-udzwig-do-70-kg-maan","sourceUrl":"https://www.bricomarche.pl/przyssawka-do-szyb-podwojna-2-x-118-mm-udzwig-do-70-kg-maan","currency":"PLN","unit":"szt.","value":24.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przyssawka-do-szyb-podwojna-aluminiowa-2-x-123-mm-udzwig-do-120-kg-maan
  {"store":"bricomarche","sku":"przyssawka-do-szyb-podwojna-aluminiowa-2-x-123-mm-udzwig-do-120-kg-maan","sourceUrl":"https://www.bricomarche.pl/przyssawka-do-szyb-podwojna-aluminiowa-2-x-123-mm-udzwig-do-120-kg-maan","currency":"PLN","unit":"szt.","value":59.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/przyssawka-do-szyb-potrojna-aluminiowa-3-x-123-mm-udzwig-do-190-kg-maan
  {"store":"bricomarche","sku":"przyssawka-do-szyb-potrojna-aluminiowa-3-x-123-mm-udzwig-do-190-kg-maan","sourceUrl":"https://www.bricomarche.pl/przyssawka-do-szyb-potrojna-aluminiowa-3-x-123-mm-udzwig-do-190-kg-maan","currency":"PLN","unit":"szt.","value":72.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/punktak-12-7-x-152-mm-topex
  {"store":"bricomarche","sku":"punktak-12-7-x-152-mm-topex","sourceUrl":"https://www.bricomarche.pl/punktak-12-7-x-152-mm-topex","currency":"PLN","unit":"szt.","value":11.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/punktak-6-3-x-100-mm-topex
  {"store":"bricomarche","sku":"punktak-6-3-x-100-mm-topex","sourceUrl":"https://www.bricomarche.pl/punktak-6-3-x-100-mm-topex","currency":"PLN","unit":"szt.","value":7.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/punktak-8-0-x-120-mm-neo
  {"store":"bricomarche","sku":"punktak-8-0-x-120-mm-neo","sourceUrl":"https://www.bricomarche.pl/punktak-8-0-x-120-mm-neo","currency":"PLN","unit":"szt.","value":14.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/punktak-9-4-x-127-5-mm-topex
  {"store":"bricomarche","sku":"punktak-9-4-x-127-5-mm-topex","sourceUrl":"https://www.bricomarche.pl/punktak-9-4-x-127-5-mm-topex","currency":"PLN","unit":"szt.","value":8.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-1-krotna-simon10-uniwersalna-poziom-i-pion-biala
  {"store":"bricomarche","sku":"ramka-1-krotna-simon10-uniwersalna-poziom-i-pion-biala","sourceUrl":"https://www.bricomarche.pl/ramka-1-krotna-simon10-uniwersalna-poziom-i-pion-biala","currency":"PLN","unit":"szt.","value":2.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-do-panelu-o100-biala
  {"store":"bricomarche","sku":"ramka-do-panelu-o100-biala","sourceUrl":"https://www.bricomarche.pl/ramka-do-panelu-o100-biala","currency":"PLN","unit":"szt.","value":11.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-poczworna-biala-simon-54-premium
  {"store":"bricomarche","sku":"ramka-poczworna-biala-simon-54-premium","sourceUrl":"https://www.bricomarche.pl/ramka-poczworna-biala-simon-54-premium","currency":"PLN","unit":"szt.","value":12.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-poczworna-czarna-simon10
  {"store":"bricomarche","sku":"ramka-poczworna-czarna-simon10","sourceUrl":"https://www.bricomarche.pl/ramka-poczworna-czarna-simon10","currency":"PLN","unit":"szt.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-poczworna-niloe-step-biala-legrand
  {"store":"bricomarche","sku":"ramka-poczworna-niloe-step-biala-legrand","sourceUrl":"https://www.bricomarche.pl/ramka-poczworna-niloe-step-biala-legrand","currency":"PLN","unit":"szt.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-poczworna-perla-biala
  {"store":"bricomarche","sku":"ramka-poczworna-perla-biala","sourceUrl":"https://www.bricomarche.pl/ramka-poczworna-perla-biala","currency":"PLN","unit":"szt.","value":12.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-poczworna-perla-srebrna
  {"store":"bricomarche","sku":"ramka-poczworna-perla-srebrna","sourceUrl":"https://www.bricomarche.pl/ramka-poczworna-perla-srebrna","currency":"PLN","unit":"szt.","value":10.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-poczworna-rosa-biala
  {"store":"bricomarche","sku":"ramka-poczworna-rosa-biala","sourceUrl":"https://www.bricomarche.pl/ramka-poczworna-rosa-biala","currency":"PLN","unit":"szt.","value":13.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-poczworna-rosa-czarny-mat
  {"store":"bricomarche","sku":"ramka-poczworna-rosa-czarny-mat","sourceUrl":"https://www.bricomarche.pl/ramka-poczworna-rosa-czarny-mat","currency":"PLN","unit":"szt.","value":18.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-poczworna-szklana-biala-quad
  {"store":"bricomarche","sku":"ramka-poczworna-szklana-biala-quad","sourceUrl":"https://www.bricomarche.pl/ramka-poczworna-szklana-biala-quad","currency":"PLN","unit":"szt.","value":109,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-poczworna-uniwersalna-poziom-i-pion-biala-simon10
  {"store":"bricomarche","sku":"ramka-poczworna-uniwersalna-poziom-i-pion-biala-simon10","sourceUrl":"https://www.bricomarche.pl/ramka-poczworna-uniwersalna-poziom-i-pion-biala-simon10","currency":"PLN","unit":"szt.","value":12.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-podwojna-szklana-biala-oval
  {"store":"bricomarche","sku":"ramka-podwojna-szklana-biala-oval","sourceUrl":"https://www.bricomarche.pl/ramka-podwojna-szklana-biala-oval","currency":"PLN","unit":"szt.","value":31.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-podwojna-szklana-biala-quad
  {"store":"bricomarche","sku":"ramka-podwojna-szklana-biala-quad","sourceUrl":"https://www.bricomarche.pl/ramka-podwojna-szklana-biala-quad","currency":"PLN","unit":"szt.","value":51.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-podwojna-szklana-czarna-quad
  {"store":"bricomarche","sku":"ramka-podwojna-szklana-czarna-quad","sourceUrl":"https://www.bricomarche.pl/ramka-podwojna-szklana-czarna-quad","currency":"PLN","unit":"szt.","value":52.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-podwojna-szklana-czarny-oval
  {"store":"bricomarche","sku":"ramka-podwojna-szklana-czarny-oval","sourceUrl":"https://www.bricomarche.pl/ramka-podwojna-szklana-czarny-oval","currency":"PLN","unit":"szt.","value":32.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-pojedyncza-as-r-1g-00
  {"store":"bricomarche","sku":"ramka-pojedyncza-as-r-1g-00","sourceUrl":"https://www.bricomarche.pl/ramka-pojedyncza-as-r-1g-00","currency":"PLN","unit":"szt.","value":2.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-pojedyncza-as-r-1g-18
  {"store":"bricomarche","sku":"ramka-pojedyncza-as-r-1g-18","sourceUrl":"https://www.bricomarche.pl/ramka-pojedyncza-as-r-1g-18","currency":"PLN","unit":"szt.","value":7.29,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-pojedyncza-biala-simon-54-premium
  {"store":"bricomarche","sku":"ramka-pojedyncza-biala-simon-54-premium","sourceUrl":"https://www.bricomarche.pl/ramka-pojedyncza-biala-simon-54-premium","currency":"PLN","unit":"szt.","value":3.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-pojedyncza-czarna-simon10
  {"store":"bricomarche","sku":"ramka-pojedyncza-czarna-simon10","sourceUrl":"https://www.bricomarche.pl/ramka-pojedyncza-czarna-simon10","currency":"PLN","unit":"szt.","value":7.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-pojedyncza-inox-rosa
  {"store":"bricomarche","sku":"ramka-pojedyncza-inox-rosa","sourceUrl":"https://www.bricomarche.pl/ramka-pojedyncza-inox-rosa","currency":"PLN","unit":"szt.","value":8.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-pojedyncza-medium-biala
  {"store":"bricomarche","sku":"ramka-pojedyncza-medium-biala","sourceUrl":"https://www.bricomarche.pl/ramka-pojedyncza-medium-biala","currency":"PLN","unit":"szt.","value":2.29,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-pojedyncza-niloe-step-bialy-mat
  {"store":"bricomarche","sku":"ramka-pojedyncza-niloe-step-bialy-mat","sourceUrl":"https://www.bricomarche.pl/ramka-pojedyncza-niloe-step-bialy-mat","currency":"PLN","unit":"szt.","value":3.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-pojedyncza-niloe-step-czarny-mat
  {"store":"bricomarche","sku":"ramka-pojedyncza-niloe-step-czarny-mat","sourceUrl":"https://www.bricomarche.pl/ramka-pojedyncza-niloe-step-czarny-mat","currency":"PLN","unit":"szt.","value":11.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-pojedyncza-perla-ra-1p-czarny-mat
  {"store":"bricomarche","sku":"ramka-pojedyncza-perla-ra-1p-czarny-mat","sourceUrl":"https://www.bricomarche.pl/ramka-pojedyncza-perla-ra-1p-czarny-mat","currency":"PLN","unit":"szt.","value":5.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-pojedyncza-plastikowa-biala-oval
  {"store":"bricomarche","sku":"ramka-pojedyncza-plastikowa-biala-oval","sourceUrl":"https://www.bricomarche.pl/ramka-pojedyncza-plastikowa-biala-oval","currency":"PLN","unit":"szt.","value":2.19,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-pojedyncza-plastikowa-czarna-oval
  {"store":"bricomarche","sku":"ramka-pojedyncza-plastikowa-czarna-oval","sourceUrl":"https://www.bricomarche.pl/ramka-pojedyncza-plastikowa-czarna-oval","currency":"PLN","unit":"szt.","value":3.19,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-pojedyncza-plastikowa-czarna-quad
  {"store":"bricomarche","sku":"ramka-pojedyncza-plastikowa-czarna-quad","sourceUrl":"https://www.bricomarche.pl/ramka-pojedyncza-plastikowa-czarna-quad","currency":"PLN","unit":"szt.","value":3.89,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-pojedyncza-r-1d-grafit-mat-sigma
  {"store":"bricomarche","sku":"ramka-pojedyncza-r-1d-grafit-mat-sigma","sourceUrl":"https://www.bricomarche.pl/ramka-pojedyncza-r-1d-grafit-mat-sigma","currency":"PLN","unit":"szt.","value":7.5,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-pojedyncza-rosa-2
  {"store":"bricomarche","sku":"ramka-pojedyncza-rosa-2","sourceUrl":"https://www.bricomarche.pl/ramka-pojedyncza-rosa-2","currency":"PLN","unit":"szt.","value":7.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-pojedyncza-rosa-czarny-mat
  {"store":"bricomarche","sku":"ramka-pojedyncza-rosa-czarny-mat","sourceUrl":"https://www.bricomarche.pl/ramka-pojedyncza-rosa-czarny-mat","currency":"PLN","unit":"szt.","value":7.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-pojedyncza-szklana-biala-oval
  {"store":"bricomarche","sku":"ramka-pojedyncza-szklana-biala-oval","sourceUrl":"https://www.bricomarche.pl/ramka-pojedyncza-szklana-biala-oval","currency":"PLN","unit":"szt.","value":16.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-pojedyncza-szklana-biala-quad
  {"store":"bricomarche","sku":"ramka-pojedyncza-szklana-biala-quad","sourceUrl":"https://www.bricomarche.pl/ramka-pojedyncza-szklana-biala-quad","currency":"PLN","unit":"szt.","value":25.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-pojedyncza-szklana-czarna-oval
  {"store":"bricomarche","sku":"ramka-pojedyncza-szklana-czarna-oval","sourceUrl":"https://www.bricomarche.pl/ramka-pojedyncza-szklana-czarna-oval","currency":"PLN","unit":"szt.","value":17.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-pojedyncza-szklana-czarna-quad
  {"store":"bricomarche","sku":"ramka-pojedyncza-szklana-czarna-quad","sourceUrl":"https://www.bricomarche.pl/ramka-pojedyncza-szklana-czarna-quad","currency":"PLN","unit":"szt.","value":26.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-pojedyncza-szklana-gleboka-czern-r-1q-rosa
  {"store":"bricomarche","sku":"ramka-pojedyncza-szklana-gleboka-czern-r-1q-rosa","sourceUrl":"https://www.bricomarche.pl/ramka-pojedyncza-szklana-gleboka-czern-r-1q-rosa","currency":"PLN","unit":"szt.","value":29.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-pojedyncza-szklana-krysztalowa-biel-r-1q-rosa
  {"store":"bricomarche","sku":"ramka-pojedyncza-szklana-krysztalowa-biel-r-1q-rosa","sourceUrl":"https://www.bricomarche.pl/ramka-pojedyncza-szklana-krysztalowa-biel-r-1q-rosa","currency":"PLN","unit":"szt.","value":29.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-potrojna-szklana-biala-oval
  {"store":"bricomarche","sku":"ramka-potrojna-szklana-biala-oval","sourceUrl":"https://www.bricomarche.pl/ramka-potrojna-szklana-biala-oval","currency":"PLN","unit":"szt.","value":48.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-potrojna-szklana-biala-quad
  {"store":"bricomarche","sku":"ramka-potrojna-szklana-biala-quad","sourceUrl":"https://www.bricomarche.pl/ramka-potrojna-szklana-biala-quad","currency":"PLN","unit":"szt.","value":81.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-potrojna-szklana-czarna-oval
  {"store":"bricomarche","sku":"ramka-potrojna-szklana-czarna-oval","sourceUrl":"https://www.bricomarche.pl/ramka-potrojna-szklana-czarna-oval","currency":"PLN","unit":"szt.","value":53.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/ramka-potrojna-szklana-czarna-quad
  {"store":"bricomarche","sku":"ramka-potrojna-szklana-czarna-quad","sourceUrl":"https://www.bricomarche.pl/ramka-potrojna-szklana-czarna-quad","currency":"PLN","unit":"szt.","value":56.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/redukcja-1-2-x-3-8-jufisto
  {"store":"bricomarche","sku":"redukcja-1-2-x-3-8-jufisto","sourceUrl":"https://www.bricomarche.pl/redukcja-1-2-x-3-8-jufisto","currency":"PLN","unit":"szt.","value":8.29,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/redukcja-1-4-x-3-8-jufisto
  {"store":"bricomarche","sku":"redukcja-1-4-x-3-8-jufisto","sourceUrl":"https://www.bricomarche.pl/redukcja-1-4-x-3-8-jufisto","currency":"PLN","unit":"szt.","value":5.29,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/redukcje-zestaw-3-szt-topex
  {"store":"bricomarche","sku":"redukcje-zestaw-3-szt-topex","sourceUrl":"https://www.bricomarche.pl/redukcje-zestaw-3-szt-topex","currency":"PLN","unit":"szt.","value":18.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/reflektor-2-punktowy-oro-gavia-2xgu10-czarny
  {"store":"bricomarche","sku":"reflektor-2-punktowy-oro-gavia-2xgu10-czarny","sourceUrl":"https://www.bricomarche.pl/reflektor-2-punktowy-oro-gavia-2xgu10-czarny","currency":"PLN","unit":"szt.","value":59.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/reflektor-3-punktowy-oro-gavia-3xgu10-bialy-led-pol
  {"store":"bricomarche","sku":"reflektor-3-punktowy-oro-gavia-3xgu10-bialy-led-pol","sourceUrl":"https://www.bricomarche.pl/reflektor-3-punktowy-oro-gavia-3xgu10-bialy-led-pol","currency":"PLN","unit":"szt.","value":99.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/roleta-dzien-i-noc-35-x-140-cm-bialy-go-on
  {"store":"bricomarche","sku":"roleta-dzien-i-noc-35-x-140-cm-bialy-go-on","sourceUrl":"https://www.bricomarche.pl/roleta-dzien-i-noc-35-x-140-cm-bialy-go-on","currency":"PLN","unit":"szt.","value":29.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/roleta-dzien-i-noc-35-x-140-cm-ciemny-popiel-go-on
  {"store":"bricomarche","sku":"roleta-dzien-i-noc-35-x-140-cm-ciemny-popiel-go-on","sourceUrl":"https://www.bricomarche.pl/roleta-dzien-i-noc-35-x-140-cm-ciemny-popiel-go-on","currency":"PLN","unit":"szt.","value":29.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/roleta-dzien-i-noc-42-5-x-140-cm-bialy-go-on
  {"store":"bricomarche","sku":"roleta-dzien-i-noc-42-5-x-140-cm-bialy-go-on","sourceUrl":"https://www.bricomarche.pl/roleta-dzien-i-noc-42-5-x-140-cm-bialy-go-on","currency":"PLN","unit":"szt.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/roleta-dzien-i-noc-42-5-x-140-cm-krem-go-on
  {"store":"bricomarche","sku":"roleta-dzien-i-noc-42-5-x-140-cm-krem-go-on","sourceUrl":"https://www.bricomarche.pl/roleta-dzien-i-noc-42-5-x-140-cm-krem-go-on","currency":"PLN","unit":"szt.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/roleta-dzien-i-noc-57-x-140-cm-szary-go-on
  {"store":"bricomarche","sku":"roleta-dzien-i-noc-57-x-140-cm-szary-go-on","sourceUrl":"https://www.bricomarche.pl/roleta-dzien-i-noc-57-x-140-cm-szary-go-on","currency":"PLN","unit":"szt.","value":44.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/roleta-dzien-i-noc-68-x-140-cm-bialy-go-on
  {"store":"bricomarche","sku":"roleta-dzien-i-noc-68-x-140-cm-bialy-go-on","sourceUrl":"https://www.bricomarche.pl/roleta-dzien-i-noc-68-x-140-cm-bialy-go-on","currency":"PLN","unit":"szt.","value":49.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/roleta-dzien-i-noc-68-x-215-cm-bialy-go-on
  {"store":"bricomarche","sku":"roleta-dzien-i-noc-68-x-215-cm-bialy-go-on","sourceUrl":"https://www.bricomarche.pl/roleta-dzien-i-noc-68-x-215-cm-bialy-go-on","currency":"PLN","unit":"szt.","value":69.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/roleta-dzien-i-noc-72-5-x-140-cm-bialy-go-on
  {"store":"bricomarche","sku":"roleta-dzien-i-noc-72-5-x-140-cm-bialy-go-on","sourceUrl":"https://www.bricomarche.pl/roleta-dzien-i-noc-72-5-x-140-cm-bialy-go-on","currency":"PLN","unit":"szt.","value":54.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/roleta-dzien-i-noc-72-5-x-140-cm-krem-go-on
  {"store":"bricomarche","sku":"roleta-dzien-i-noc-72-5-x-140-cm-krem-go-on","sourceUrl":"https://www.bricomarche.pl/roleta-dzien-i-noc-72-5-x-140-cm-krem-go-on","currency":"PLN","unit":"szt.","value":54.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/roleta-dzien-i-noc-80-x-140-cm-bialy-go-on
  {"store":"bricomarche","sku":"roleta-dzien-i-noc-80-x-140-cm-bialy-go-on","sourceUrl":"https://www.bricomarche.pl/roleta-dzien-i-noc-80-x-140-cm-bialy-go-on","currency":"PLN","unit":"szt.","value":59.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/roleta-dzien-i-noc-mocca-57-x-140-cm-go-on
  {"store":"bricomarche","sku":"roleta-dzien-i-noc-mocca-57-x-140-cm-go-on","sourceUrl":"https://www.bricomarche.pl/roleta-dzien-i-noc-mocca-57-x-140-cm-go-on","currency":"PLN","unit":"szt.","value":44.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/roleta-dzien-i-noc-mocca-68-x-140-cm-go-on
  {"store":"bricomarche","sku":"roleta-dzien-i-noc-mocca-68-x-140-cm-go-on","sourceUrl":"https://www.bricomarche.pl/roleta-dzien-i-noc-mocca-68-x-140-cm-go-on","currency":"PLN","unit":"szt.","value":49.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/roleta-dzien-i-noc-mocca-72-5-x-140-cm-go-on
  {"store":"bricomarche","sku":"roleta-dzien-i-noc-mocca-72-5-x-140-cm-go-on","sourceUrl":"https://www.bricomarche.pl/roleta-dzien-i-noc-mocca-72-5-x-140-cm-go-on","currency":"PLN","unit":"szt.","value":54.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/rura-kwadratowa-alu-anodowana-2000-x-15-x-15-x-1
  {"store":"bricomarche","sku":"rura-kwadratowa-alu-anodowana-2000-x-15-x-15-x-1","sourceUrl":"https://www.bricomarche.pl/rura-kwadratowa-alu-anodowana-2000-x-15-x-15-x-1","currency":"PLN","unit":"szt.","value":25.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/rura-okragla-alu-anodowana-2000-x-8-x-1
  {"store":"bricomarche","sku":"rura-okragla-alu-anodowana-2000-x-8-x-1","sourceUrl":"https://www.bricomarche.pl/rura-okragla-alu-anodowana-2000-x-8-x-1","currency":"PLN","unit":"szt.","value":14.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/rysik-do-glazury-140-mm-drel
  {"store":"bricomarche","sku":"rysik-do-glazury-140-mm-drel","sourceUrl":"https://www.bricomarche.pl/rysik-do-glazury-140-mm-drel","currency":"PLN","unit":"szt.","value":8.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/scisk-automatyczny-150-x-50-mm-topex
  {"store":"bricomarche","sku":"scisk-automatyczny-150-x-50-mm-topex","sourceUrl":"https://www.bricomarche.pl/scisk-automatyczny-150-x-50-mm-topex","currency":"PLN","unit":"szt.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/scisk-automatyczny-200-x-50-mm-topex
  {"store":"bricomarche","sku":"scisk-automatyczny-200-x-50-mm-topex","sourceUrl":"https://www.bricomarche.pl/scisk-automatyczny-200-x-50-mm-topex","currency":"PLN","unit":"szt.","value":24.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/scisk-automatyczny-300-x-50-mm-topex
  {"store":"bricomarche","sku":"scisk-automatyczny-300-x-50-mm-topex","sourceUrl":"https://www.bricomarche.pl/scisk-automatyczny-300-x-50-mm-topex","currency":"PLN","unit":"szt.","value":29.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/scisk-automatyczny-450-x-50-mm-topex
  {"store":"bricomarche","sku":"scisk-automatyczny-450-x-50-mm-topex","sourceUrl":"https://www.bricomarche.pl/scisk-automatyczny-450-x-50-mm-topex","currency":"PLN","unit":"szt.","value":28.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/scisk-modelarski-typ-g-zestaw-3-sztuki-top-tools
  {"store":"bricomarche","sku":"scisk-modelarski-typ-g-zestaw-3-sztuki-top-tools","sourceUrl":"https://www.bricomarche.pl/scisk-modelarski-typ-g-zestaw-3-sztuki-top-tools","currency":"PLN","unit":"szt.","value":22.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/scisk-naroznikowy-75-x-75-mm-top-tools
  {"store":"bricomarche","sku":"scisk-naroznikowy-75-x-75-mm-top-tools","sourceUrl":"https://www.bricomarche.pl/scisk-naroznikowy-75-x-75-mm-top-tools","currency":"PLN","unit":"szt.","value":12.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/scisk-stolarski-120-x-300-mm-faster-tools
  {"store":"bricomarche","sku":"scisk-stolarski-120-x-300-mm-faster-tools","sourceUrl":"https://www.bricomarche.pl/scisk-stolarski-120-x-300-mm-faster-tools","currency":"PLN","unit":"szt.","value":41.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/scisk-stolarski-50-x-150-mm-faster-tools
  {"store":"bricomarche","sku":"scisk-stolarski-50-x-150-mm-faster-tools","sourceUrl":"https://www.bricomarche.pl/scisk-stolarski-50-x-150-mm-faster-tools","currency":"PLN","unit":"szt.","value":14.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/scisk-stolarski-50-x-150-mm-top-tools
  {"store":"bricomarche","sku":"scisk-stolarski-50-x-150-mm-top-tools","sourceUrl":"https://www.bricomarche.pl/scisk-stolarski-50-x-150-mm-top-tools","currency":"PLN","unit":"szt.","value":8.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/scisk-stolarski-50-x-150-mm-zestaw-2-sztuki-top-tools
  {"store":"bricomarche","sku":"scisk-stolarski-50-x-150-mm-zestaw-2-sztuki-top-tools","sourceUrl":"https://www.bricomarche.pl/scisk-stolarski-50-x-150-mm-zestaw-2-sztuki-top-tools","currency":"PLN","unit":"szt.","value":23.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/scisk-stolarski-50-x-200-mm-zestaw-2-sztuki-top-tools
  {"store":"bricomarche","sku":"scisk-stolarski-50-x-200-mm-zestaw-2-sztuki-top-tools","sourceUrl":"https://www.bricomarche.pl/scisk-stolarski-50-x-200-mm-zestaw-2-sztuki-top-tools","currency":"PLN","unit":"szt.","value":25.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/scisk-stolarski-50-x-300-mm-top-tools
  {"store":"bricomarche","sku":"scisk-stolarski-50-x-300-mm-top-tools","sourceUrl":"https://www.bricomarche.pl/scisk-stolarski-50-x-300-mm-top-tools","currency":"PLN","unit":"szt.","value":15.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/scisk-stolarski-f500-x-120-mm-din5117-tuv
  {"store":"bricomarche","sku":"scisk-stolarski-f500-x-120-mm-din5117-tuv","sourceUrl":"https://www.bricomarche.pl/scisk-stolarski-f500-x-120-mm-din5117-tuv","currency":"PLN","unit":"szt.","value":61.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/scisk-stolarski-typu-f-120-x-1000-mm-drewniana-raczka-condor
  {"store":"bricomarche","sku":"scisk-stolarski-typu-f-120-x-1000-mm-drewniana-raczka-condor","sourceUrl":"https://www.bricomarche.pl/scisk-stolarski-typu-f-120-x-1000-mm-drewniana-raczka-condor","currency":"PLN","unit":"szt.","value":72.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/scisk-stolarski-typu-f-120-x-800-mm-drewniana-raczka-condor
  {"store":"bricomarche","sku":"scisk-stolarski-typu-f-120-x-800-mm-drewniana-raczka-condor","sourceUrl":"https://www.bricomarche.pl/scisk-stolarski-typu-f-120-x-800-mm-drewniana-raczka-condor","currency":"PLN","unit":"szt.","value":64.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/scisk-stolarski-typu-f-50-x-300-mm-drewniana-raczka-jufisto
  {"store":"bricomarche","sku":"scisk-stolarski-typu-f-50-x-300-mm-drewniana-raczka-jufisto","sourceUrl":"https://www.bricomarche.pl/scisk-stolarski-typu-f-50-x-300-mm-drewniana-raczka-jufisto","currency":"PLN","unit":"szt.","value":32.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/scisk-stolarski-typu-g-1-2-3-zestaw-3-sztuki-condor
  {"store":"bricomarche","sku":"scisk-stolarski-typu-g-1-2-3-zestaw-3-sztuki-condor","sourceUrl":"https://www.bricomarche.pl/scisk-stolarski-typu-g-1-2-3-zestaw-3-sztuki-condor","currency":"PLN","unit":"szt.","value":28.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/scyzoryk-13-funkcji-98z027-topex
  {"store":"bricomarche","sku":"scyzoryk-13-funkcji-98z027-topex","sourceUrl":"https://www.bricomarche.pl/scyzoryk-13-funkcji-98z027-topex","currency":"PLN","unit":"szt.","value":16.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/scyzoryk-biwakowy-pomaranczowy-neo
  {"store":"bricomarche","sku":"scyzoryk-biwakowy-pomaranczowy-neo","sourceUrl":"https://www.bricomarche.pl/scyzoryk-biwakowy-pomaranczowy-neo","currency":"PLN","unit":"szt.","value":48.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/separator-do-popiolu-18-l-yato
  {"store":"bricomarche","sku":"separator-do-popiolu-18-l-yato","sourceUrl":"https://www.bricomarche.pl/separator-do-popiolu-18-l-yato","currency":"PLN","unit":"szt.","value":89.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/set-miska-zawieszana-delfi-deska-dur-antybakteryjna-mito
  {"store":"bricomarche","sku":"set-miska-zawieszana-delfi-deska-dur-antybakteryjna-mito","sourceUrl":"https://www.bricomarche.pl/set-miska-zawieszana-delfi-deska-dur-antybakteryjna-mito","currency":"PLN","unit":"szt.","value":587,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/set-moduo-40-bialy-dsm-szafka-umywalka
  {"store":"bricomarche","sku":"set-moduo-40-bialy-dsm-szafka-umywalka","sourceUrl":"https://www.bricomarche.pl/set-moduo-40-bialy-dsm-szafka-umywalka","currency":"PLN","unit":"szt.","value":447,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/silikon-sanitarny-bezbarwny-280-ml-soudal
  {"store":"bricomarche","sku":"silikon-sanitarny-bezbarwny-280-ml-soudal","sourceUrl":"https://www.bricomarche.pl/silikon-sanitarny-bezbarwny-280-ml-soudal","currency":"PLN","unit":"opak.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/silikon-sanitarny-bialy-280-ml-soudal
  {"store":"bricomarche","sku":"silikon-sanitarny-bialy-280-ml-soudal","sourceUrl":"https://www.bricomarche.pl/silikon-sanitarny-bialy-280-ml-soudal","currency":"PLN","unit":"opak.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/silikon-sanitarny-extra-bialy-280-ml
  {"store":"bricomarche","sku":"silikon-sanitarny-extra-bialy-280-ml","sourceUrl":"https://www.bricomarche.pl/silikon-sanitarny-extra-bialy-280-ml","currency":"PLN","unit":"opak.","value":26.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/silikon-sanitarny-idealna-lazienka-280-ml-bialy-tytan-professional
  {"store":"bricomarche","sku":"silikon-sanitarny-idealna-lazienka-280-ml-bialy-tytan-professional","sourceUrl":"https://www.bricomarche.pl/silikon-sanitarny-idealna-lazienka-280-ml-bialy-tytan-professional","currency":"PLN","unit":"opak.","value":32.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/silikon-sanitarny-silton-s-000-transparentny-280-ml-atlas
  {"store":"bricomarche","sku":"silikon-sanitarny-silton-s-000-transparentny-280-ml-atlas","sourceUrl":"https://www.bricomarche.pl/silikon-sanitarny-silton-s-000-transparentny-280-ml-atlas","currency":"PLN","unit":"opak.","value":34.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/silikon-sanitarny-silton-s-001-bialy-280-ml-atlas
  {"store":"bricomarche","sku":"silikon-sanitarny-silton-s-001-bialy-280-ml-atlas","sourceUrl":"https://www.bricomarche.pl/silikon-sanitarny-silton-s-001-bialy-280-ml-atlas","currency":"PLN","unit":"opak.","value":36.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/silikon-sanitarny-silton-s-019-jasnobezowy-280-ml-atlas
  {"store":"bricomarche","sku":"silikon-sanitarny-silton-s-019-jasnobezowy-280-ml-atlas","sourceUrl":"https://www.bricomarche.pl/silikon-sanitarny-silton-s-019-jasnobezowy-280-ml-atlas","currency":"PLN","unit":"opak.","value":45.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/silikon-sanitarny-silton-s-020-bezowy-280-ml-atlas
  {"store":"bricomarche","sku":"silikon-sanitarny-silton-s-020-bezowy-280-ml-atlas","sourceUrl":"https://www.bricomarche.pl/silikon-sanitarny-silton-s-020-bezowy-280-ml-atlas","currency":"PLN","unit":"opak.","value":45.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/silikon-sanitarny-silton-s-022-orzechowy-280-ml-atlas
  {"store":"bricomarche","sku":"silikon-sanitarny-silton-s-022-orzechowy-280-ml-atlas","sourceUrl":"https://www.bricomarche.pl/silikon-sanitarny-silton-s-022-orzechowy-280-ml-atlas","currency":"PLN","unit":"opak.","value":45.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/silikon-sanitarny-silton-s-023-brazowy-280-ml-atlas
  {"store":"bricomarche","sku":"silikon-sanitarny-silton-s-023-brazowy-280-ml-atlas","sourceUrl":"https://www.bricomarche.pl/silikon-sanitarny-silton-s-023-brazowy-280-ml-atlas","currency":"PLN","unit":"opak.","value":45.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sitko-do-zlewu-6-cm-niebieski
  {"store":"bricomarche","sku":"sitko-do-zlewu-6-cm-niebieski","sourceUrl":"https://www.bricomarche.pl/sitko-do-zlewu-6-cm-niebieski","currency":"PLN","unit":"szt.","value":1.59,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sitko-do-zlewu-plastikowe-8-cm-szary
  {"store":"bricomarche","sku":"sitko-do-zlewu-plastikowe-8-cm-szary","sourceUrl":"https://www.bricomarche.pl/sitko-do-zlewu-plastikowe-8-cm-szary","currency":"PLN","unit":"szt.","value":1.39,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sklejka-antyposlizgowa-12-mm
  {"store":"bricomarche","sku":"sklejka-antyposlizgowa-12-mm","sourceUrl":"https://www.bricomarche.pl/sklejka-antyposlizgowa-12-mm","currency":"PLN","unit":"szt.","value":647,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sklejka-antyposlizgowa-15-mm
  {"store":"bricomarche","sku":"sklejka-antyposlizgowa-15-mm","sourceUrl":"https://www.bricomarche.pl/sklejka-antyposlizgowa-15-mm","currency":"PLN","unit":"szt.","value":717,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sklejka-antyposlizgowa-18-mm
  {"store":"bricomarche","sku":"sklejka-antyposlizgowa-18-mm","sourceUrl":"https://www.bricomarche.pl/sklejka-antyposlizgowa-18-mm","currency":"PLN","unit":"szt.","value":829,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sklejka-antyposlizgowa-6-5-mm
  {"store":"bricomarche","sku":"sklejka-antyposlizgowa-6-5-mm","sourceUrl":"https://www.bricomarche.pl/sklejka-antyposlizgowa-6-5-mm","currency":"PLN","unit":"szt.","value":399,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sklejka-konstrukcyjna-12-mm
  {"store":"bricomarche","sku":"sklejka-konstrukcyjna-12-mm","sourceUrl":"https://www.bricomarche.pl/sklejka-konstrukcyjna-12-mm","currency":"PLN","unit":"szt.","value":389,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sklejka-konstrukcyjna-9-mm
  {"store":"bricomarche","sku":"sklejka-konstrukcyjna-9-mm","sourceUrl":"https://www.bricomarche.pl/sklejka-konstrukcyjna-9-mm","currency":"PLN","unit":"szt.","value":319,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sklejka-sucha-10-mm
  {"store":"bricomarche","sku":"sklejka-sucha-10-mm","sourceUrl":"https://www.bricomarche.pl/sklejka-sucha-10-mm","currency":"PLN","unit":"szt.","value":417,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sklejka-sucha-12-mm
  {"store":"bricomarche","sku":"sklejka-sucha-12-mm","sourceUrl":"https://www.bricomarche.pl/sklejka-sucha-12-mm","currency":"PLN","unit":"szt.","value":447,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sklejka-sucha-18-mm
  {"store":"bricomarche","sku":"sklejka-sucha-18-mm","sourceUrl":"https://www.bricomarche.pl/sklejka-sucha-18-mm","currency":"PLN","unit":"szt.","value":597,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sklejka-sucha-4-mm
  {"store":"bricomarche","sku":"sklejka-sucha-4-mm","sourceUrl":"https://www.bricomarche.pl/sklejka-sucha-4-mm","currency":"PLN","unit":"szt.","value":237,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sklejka-sucha-6-5-mm
  {"store":"bricomarche","sku":"sklejka-sucha-6-5-mm","sourceUrl":"https://www.bricomarche.pl/sklejka-sucha-6-5-mm","currency":"PLN","unit":"szt.","value":319,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sklejka-sucha-8-mm
  {"store":"bricomarche","sku":"sklejka-sucha-8-mm","sourceUrl":"https://www.bricomarche.pl/sklejka-sucha-8-mm","currency":"PLN","unit":"szt.","value":349,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sklejka-wodoodporna-lisc-18-mm
  {"store":"bricomarche","sku":"sklejka-wodoodporna-lisc-18-mm","sourceUrl":"https://www.bricomarche.pl/sklejka-wodoodporna-lisc-18-mm","currency":"PLN","unit":"szt.","value":675,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/skrobak-do-fug-2-ostrza-50-mm-topex
  {"store":"bricomarche","sku":"skrobak-do-fug-2-ostrza-50-mm-topex","sourceUrl":"https://www.bricomarche.pl/skrobak-do-fug-2-ostrza-50-mm-topex","currency":"PLN","unit":"szt.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/skrobak-malarski-uni-grade
  {"store":"bricomarche","sku":"skrobak-malarski-uni-grade","sourceUrl":"https://www.bricomarche.pl/skrobak-malarski-uni-grade","currency":"PLN","unit":"szt.","value":7.99,"fetchedAt":"2027-01-01"},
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
  // source: https://www.bricomarche.pl/srodek-gruntujacy-universalgrund-5-l-knauf
  {"store":"bricomarche","sku":"srodek-gruntujacy-universalgrund-5-l-knauf","sourceUrl":"https://www.bricomarche.pl/srodek-gruntujacy-universalgrund-5-l-knauf","currency":"PLN","unit":"opak.","value":36.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sruba-do-drewna-10-x-120-mm-leb-6-katny-ocynkowana-suki
  {"store":"bricomarche","sku":"sruba-do-drewna-10-x-120-mm-leb-6-katny-ocynkowana-suki","sourceUrl":"https://www.bricomarche.pl/sruba-do-drewna-10-x-120-mm-leb-6-katny-ocynkowana-suki","currency":"PLN","unit":"szt.","value":2.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sruba-do-drewna-12-x-240-mm-leb-6-katny-ocynkowana-suki
  {"store":"bricomarche","sku":"sruba-do-drewna-12-x-240-mm-leb-6-katny-ocynkowana-suki","sourceUrl":"https://www.bricomarche.pl/sruba-do-drewna-12-x-240-mm-leb-6-katny-ocynkowana-suki","currency":"PLN","unit":"szt.","value":6.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sruba-do-sitek-wadep
  {"store":"bricomarche","sku":"sruba-do-sitek-wadep","sourceUrl":"https://www.bricomarche.pl/sruba-do-sitek-wadep","currency":"PLN","unit":"szt.","value":2.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sruba-maszynowa-m8-x-20-mm-ocynk-suki
  {"store":"bricomarche","sku":"sruba-maszynowa-m8-x-20-mm-ocynk-suki","sourceUrl":"https://www.bricomarche.pl/sruba-maszynowa-m8-x-20-mm-ocynk-suki","currency":"PLN","unit":"opak.","value":4.39,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sruba-z-gwintem-dwustronnym-m5-x-40-mm-ocynk-suki
  {"store":"bricomarche","sku":"sruba-z-gwintem-dwustronnym-m5-x-40-mm-ocynk-suki","sourceUrl":"https://www.bricomarche.pl/sruba-z-gwintem-dwustronnym-m5-x-40-mm-ocynk-suki","currency":"PLN","unit":"opak.","value":6.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sruba-z-gwintem-dwustronnym-m8-x-50-torx-ocynk-suki
  {"store":"bricomarche","sku":"sruba-z-gwintem-dwustronnym-m8-x-50-torx-ocynk-suki","sourceUrl":"https://www.bricomarche.pl/sruba-z-gwintem-dwustronnym-m8-x-50-torx-ocynk-suki","currency":"PLN","unit":"opak.","value":8.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sruba-z-uchem-m6-andpol
  {"store":"bricomarche","sku":"sruba-z-uchem-m6-andpol","sourceUrl":"https://www.bricomarche.pl/sruba-z-uchem-m6-andpol","currency":"PLN","unit":"szt.","value":5.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sruba-zamkowa-m5-x-40-mm-ocynk-suki
  {"store":"bricomarche","sku":"sruba-zamkowa-m5-x-40-mm-ocynk-suki","sourceUrl":"https://www.bricomarche.pl/sruba-zamkowa-m5-x-40-mm-ocynk-suki","currency":"PLN","unit":"opak.","value":4.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sruba-zamkowa-m6-x-40-mm-ocynk-suki
  {"store":"bricomarche","sku":"sruba-zamkowa-m6-x-40-mm-ocynk-suki","sourceUrl":"https://www.bricomarche.pl/sruba-zamkowa-m6-x-40-mm-ocynk-suki","currency":"PLN","unit":"opak.","value":4.89,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sruba-zamkowa-m6-x-60-mm-ocynk-suki
  {"store":"bricomarche","sku":"sruba-zamkowa-m6-x-60-mm-ocynk-suki","sourceUrl":"https://www.bricomarche.pl/sruba-zamkowa-m6-x-60-mm-ocynk-suki","currency":"PLN","unit":"opak.","value":5.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/sruba-zlewozmywakowa-stal-nierdzewna
  {"store":"bricomarche","sku":"sruba-zlewozmywakowa-stal-nierdzewna","sourceUrl":"https://www.bricomarche.pl/sruba-zlewozmywakowa-stal-nierdzewna","currency":"PLN","unit":"szt.","value":4.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/stelaz-podtynkowy-aqua-do-bidetu-cersanit
  {"store":"bricomarche","sku":"stelaz-podtynkowy-aqua-do-bidetu-cersanit","sourceUrl":"https://www.bricomarche.pl/stelaz-podtynkowy-aqua-do-bidetu-cersanit","currency":"PLN","unit":"szt.","value":617,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/stelaz-podtynkowy-solido-start-grohe
  {"store":"bricomarche","sku":"stelaz-podtynkowy-solido-start-grohe","sourceUrl":"https://www.bricomarche.pl/stelaz-podtynkowy-solido-start-grohe","currency":"PLN","unit":"szt.","value":599,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/stojak-na-talerze-quick-dry-czarny-kosmos
  {"store":"bricomarche","sku":"stojak-na-talerze-quick-dry-czarny-kosmos","sourceUrl":"https://www.bricomarche.pl/stojak-na-talerze-quick-dry-czarny-kosmos","currency":"PLN","unit":"szt.","value":13.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/stojak-na-talerze-quick-dry-szary
  {"store":"bricomarche","sku":"stojak-na-talerze-quick-dry-szary","sourceUrl":"https://www.bricomarche.pl/stojak-na-talerze-quick-dry-szary","currency":"PLN","unit":"szt.","value":12.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/suszarka-do-naczyn-bez
  {"store":"bricomarche","sku":"suszarka-do-naczyn-bez","sourceUrl":"https://www.bricomarche.pl/suszarka-do-naczyn-bez","currency":"PLN","unit":"szt.","value":29.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/suszarka-do-naczyn-silikonowa-camelia-2-poziomy-biala
  {"store":"bricomarche","sku":"suszarka-do-naczyn-silikonowa-camelia-2-poziomy-biala","sourceUrl":"https://www.bricomarche.pl/suszarka-do-naczyn-silikonowa-camelia-2-poziomy-biala","currency":"PLN","unit":"szt.","value":99.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/suszarka-molly-mala
  {"store":"bricomarche","sku":"suszarka-molly-mala","sourceUrl":"https://www.bricomarche.pl/suszarka-molly-mala","currency":"PLN","unit":"szt.","value":28.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/syfon-brodzikowy-fi-90-czyszczony-od-gory-dekiel-chrom-stal-nierdzewna
  {"store":"bricomarche","sku":"syfon-brodzikowy-fi-90-czyszczony-od-gory-dekiel-chrom-stal-nierdzewna","sourceUrl":"https://www.bricomarche.pl/syfon-brodzikowy-fi-90-czyszczony-od-gory-dekiel-chrom-stal-nierdzewna","currency":"PLN","unit":"szt.","value":61.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/syfon-brodzikowy-speed-2-o50-2
  {"store":"bricomarche","sku":"syfon-brodzikowy-speed-2-o50-2","sourceUrl":"https://www.bricomarche.pl/syfon-brodzikowy-speed-2-o50-2","currency":"PLN","unit":"szt.","value":91.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/syfon-brodzikowy-speed-fi90-mm-czarny
  {"store":"bricomarche","sku":"syfon-brodzikowy-speed-fi90-mm-czarny","sourceUrl":"https://www.bricomarche.pl/syfon-brodzikowy-speed-fi90-mm-czarny","currency":"PLN","unit":"szt.","value":98.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/syfon-pralkowy-podtynkowy-blaszka-chromowana-koncowka-chromowana
  {"store":"bricomarche","sku":"syfon-pralkowy-podtynkowy-blaszka-chromowana-koncowka-chromowana","sourceUrl":"https://www.bricomarche.pl/syfon-pralkowy-podtynkowy-blaszka-chromowana-koncowka-chromowana","currency":"PLN","unit":"szt.","value":46.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/syfon-rurowy-do-glebokiego-brodzika-z-click-clackiem-metalowym
  {"store":"bricomarche","sku":"syfon-rurowy-do-glebokiego-brodzika-z-click-clackiem-metalowym","sourceUrl":"https://www.bricomarche.pl/syfon-rurowy-do-glebokiego-brodzika-z-click-clackiem-metalowym","currency":"PLN","unit":"szt.","value":63.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/syfon-umywalkowy-bez-spustu-butelkowy-odplyw-fi32-xleo
  {"store":"bricomarche","sku":"syfon-umywalkowy-bez-spustu-butelkowy-odplyw-fi32-xleo","sourceUrl":"https://www.bricomarche.pl/syfon-umywalkowy-bez-spustu-butelkowy-odplyw-fi32-xleo","currency":"PLN","unit":"szt.","value":10.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/syfon-umywalkowy-butelkowy-klik-klak-z-przelewem
  {"store":"bricomarche","sku":"syfon-umywalkowy-butelkowy-klik-klak-z-przelewem","sourceUrl":"https://www.bricomarche.pl/syfon-umywalkowy-butelkowy-klik-klak-z-przelewem","currency":"PLN","unit":"szt.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/syfon-umywalkowy-butelkowy-metalowy-czarny-z-klik-klakiem
  {"store":"bricomarche","sku":"syfon-umywalkowy-butelkowy-metalowy-czarny-z-klik-klakiem","sourceUrl":"https://www.bricomarche.pl/syfon-umywalkowy-butelkowy-metalowy-czarny-z-klik-klakiem","currency":"PLN","unit":"szt.","value":117,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/syfon-umywalkowy-butelkowy-odejscie-proste
  {"store":"bricomarche","sku":"syfon-umywalkowy-butelkowy-odejscie-proste","sourceUrl":"https://www.bricomarche.pl/syfon-umywalkowy-butelkowy-odejscie-proste","currency":"PLN","unit":"szt.","value":15.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/syfon-umywalkowy-butelkowy-z-korkiem-klik-klak
  {"store":"bricomarche","sku":"syfon-umywalkowy-butelkowy-z-korkiem-klik-klak","sourceUrl":"https://www.bricomarche.pl/syfon-umywalkowy-butelkowy-z-korkiem-klik-klak","currency":"PLN","unit":"szt.","value":66.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/syfon-umywalkowy-universal-spust-klik-klak-bez-przelewu-czyszczony-z-gory-duzy-grzybek-nierdzewny
  {"store":"bricomarche","sku":"syfon-umywalkowy-universal-spust-klik-klak-bez-przelewu-czyszczony-z-gory-duzy-grzybek-nierdzewny","sourceUrl":"https://www.bricomarche.pl/syfon-umywalkowy-universal-spust-klik-klak-bez-przelewu-czyszczony-z-gory-duzy-grzybek-nierdzewny","currency":"PLN","unit":"szt.","value":29.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/syfon-wannowy-przelewowy-ze-spustem-metalowym-typu-click-clack
  {"store":"bricomarche","sku":"syfon-wannowy-przelewowy-ze-spustem-metalowym-typu-click-clack","sourceUrl":"https://www.bricomarche.pl/syfon-wannowy-przelewowy-ze-spustem-metalowym-typu-click-clack","currency":"PLN","unit":"szt.","value":89.99,"fetchedAt":"2027-01-01"},
];
const batch3: readonly ShopPrice[] = [
  // source: https://www.bricomarche.pl/syfon-zlewozmywakowy-1-komorowy-automatyczny-sitko-3-5
  {"store":"bricomarche","sku":"syfon-zlewozmywakowy-1-komorowy-automatyczny-sitko-3-5","sourceUrl":"https://www.bricomarche.pl/syfon-zlewozmywakowy-1-komorowy-automatyczny-sitko-3-5","currency":"PLN","unit":"szt.","value":63.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/syfon-zlewozmywakowy-1-komorowy-butelkowy-odejscie-proste-o50
  {"store":"bricomarche","sku":"syfon-zlewozmywakowy-1-komorowy-butelkowy-odejscie-proste-o50","sourceUrl":"https://www.bricomarche.pl/syfon-zlewozmywakowy-1-komorowy-butelkowy-odejscie-proste-o50","currency":"PLN","unit":"szt.","value":15.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/syfon-zlewozmywakowy-1-komorowy-sitko-metalowe-odplyw-fi-50-xleo
  {"store":"bricomarche","sku":"syfon-zlewozmywakowy-1-komorowy-sitko-metalowe-odplyw-fi-50-xleo","sourceUrl":"https://www.bricomarche.pl/syfon-zlewozmywakowy-1-komorowy-sitko-metalowe-odplyw-fi-50-xleo","currency":"PLN","unit":"szt.","value":16.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/syfon-zlewozmywakowy-rurowy-bez-spustu-pralka-zmywarka
  {"store":"bricomarche","sku":"syfon-zlewozmywakowy-rurowy-bez-spustu-pralka-zmywarka","sourceUrl":"https://www.bricomarche.pl/syfon-zlewozmywakowy-rurowy-bez-spustu-pralka-zmywarka","currency":"PLN","unit":"szt.","value":23.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/syfon-zlewozmywakowy-z-sitkiem-2
  {"store":"bricomarche","sku":"syfon-zlewozmywakowy-z-sitkiem-2","sourceUrl":"https://www.bricomarche.pl/syfon-zlewozmywakowy-z-sitkiem-2","currency":"PLN","unit":"szt.","value":78.99,"fetchedAt":"2027-01-01"},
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
  // source: https://www.bricomarche.pl/szafka-z-umywalka-venus-50-cm
  {"store":"bricomarche","sku":"szafka-z-umywalka-venus-50-cm","sourceUrl":"https://www.bricomarche.pl/szafka-z-umywalka-venus-50-cm","currency":"PLN","unit":"szt.","value":287,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szczypce-do-glazury-200-mm-topex
  {"store":"bricomarche","sku":"szczypce-do-glazury-200-mm-topex","sourceUrl":"https://www.bricomarche.pl/szczypce-do-glazury-200-mm-topex","currency":"PLN","unit":"szt.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szczypce-do-glazury-210-mm-topex
  {"store":"bricomarche","sku":"szczypce-do-glazury-210-mm-topex","sourceUrl":"https://www.bricomarche.pl/szczypce-do-glazury-210-mm-topex","currency":"PLN","unit":"szt.","value":18.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szklo-wodne-sodowe-0-5-l-tworzywo-dragon
  {"store":"bricomarche","sku":"szklo-wodne-sodowe-0-5-l-tworzywo-dragon","sourceUrl":"https://www.bricomarche.pl/szklo-wodne-sodowe-0-5-l-tworzywo-dragon","currency":"PLN","unit":"opak.","value":12.99,"fetchedAt":"2027-01-01"},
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
  // source: https://www.bricomarche.pl/szpachelka-malarska-12-cm-mckenzie
  {"store":"bricomarche","sku":"szpachelka-malarska-12-cm-mckenzie","sourceUrl":"https://www.bricomarche.pl/szpachelka-malarska-12-cm-mckenzie","currency":"PLN","unit":"szt.","value":15.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szpachelka-skrobak-3-cm-nierdzewna-polerowana-2k
  {"store":"bricomarche","sku":"szpachelka-skrobak-3-cm-nierdzewna-polerowana-2k","sourceUrl":"https://www.bricomarche.pl/szpachelka-skrobak-3-cm-nierdzewna-polerowana-2k","currency":"PLN","unit":"szt.","value":19.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szpachelka-skrobak-malarski-60-mm-faster-tools
  {"store":"bricomarche","sku":"szpachelka-skrobak-malarski-60-mm-faster-tools","sourceUrl":"https://www.bricomarche.pl/szpachelka-skrobak-malarski-60-mm-faster-tools","currency":"PLN","unit":"szt.","value":8.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szpachelka-uniwersalna-perfect-seal-mala
  {"store":"bricomarche","sku":"szpachelka-uniwersalna-perfect-seal-mala","sourceUrl":"https://www.bricomarche.pl/szpachelka-uniwersalna-perfect-seal-mala","currency":"PLN","unit":"szt.","value":14.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szpachelki-japonki-plastikowe-5-7-10-12-cm
  {"store":"bricomarche","sku":"szpachelki-japonki-plastikowe-5-7-10-12-cm","sourceUrl":"https://www.bricomarche.pl/szpachelki-japonki-plastikowe-5-7-10-12-cm","currency":"PLN","unit":"szt.","value":5.29,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szpachla-fasadowa-massive-rs-ergo-450-mm-mann
  {"store":"bricomarche","sku":"szpachla-fasadowa-massive-rs-ergo-450-mm-mann","sourceUrl":"https://www.bricomarche.pl/szpachla-fasadowa-massive-rs-ergo-450-mm-mann","currency":"PLN","unit":"szt.","value":34.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szpachla-fasadowa-massive-rs-ergo-600-mm-mann
  {"store":"bricomarche","sku":"szpachla-fasadowa-massive-rs-ergo-600-mm-mann","sourceUrl":"https://www.bricomarche.pl/szpachla-fasadowa-massive-rs-ergo-600-mm-mann","currency":"PLN","unit":"szt.","value":43.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szpachla-gumowa-200-mm-condor
  {"store":"bricomarche","sku":"szpachla-gumowa-200-mm-condor","sourceUrl":"https://www.bricomarche.pl/szpachla-gumowa-200-mm-condor","currency":"PLN","unit":"szt.","value":6.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szpachla-gumowa-300-mm-condor
  {"store":"bricomarche","sku":"szpachla-gumowa-300-mm-condor","sourceUrl":"https://www.bricomarche.pl/szpachla-gumowa-300-mm-condor","currency":"PLN","unit":"szt.","value":9.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szpachla-malarska-10-cm
  {"store":"bricomarche","sku":"szpachla-malarska-10-cm","sourceUrl":"https://www.bricomarche.pl/szpachla-malarska-10-cm","currency":"PLN","unit":"szt.","value":3.39,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szpachla-malarska-12-cm
  {"store":"bricomarche","sku":"szpachla-malarska-12-cm","sourceUrl":"https://www.bricomarche.pl/szpachla-malarska-12-cm","currency":"PLN","unit":"szt.","value":6.29,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szpachla-malarska-3-cm
  {"store":"bricomarche","sku":"szpachla-malarska-3-cm","sourceUrl":"https://www.bricomarche.pl/szpachla-malarska-3-cm","currency":"PLN","unit":"szt.","value":2.39,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szpachla-malarska-4-cm
  {"store":"bricomarche","sku":"szpachla-malarska-4-cm","sourceUrl":"https://www.bricomarche.pl/szpachla-malarska-4-cm","currency":"PLN","unit":"szt.","value":3.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szpachla-malarska-4-cm-2
  {"store":"bricomarche","sku":"szpachla-malarska-4-cm-2","sourceUrl":"https://www.bricomarche.pl/szpachla-malarska-4-cm-2","currency":"PLN","unit":"szt.","value":2.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szpachla-malarska-5-cm
  {"store":"bricomarche","sku":"szpachla-malarska-5-cm","sourceUrl":"https://www.bricomarche.pl/szpachla-malarska-5-cm","currency":"PLN","unit":"szt.","value":2.59,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szpachla-malarska-6-cm
  {"store":"bricomarche","sku":"szpachla-malarska-6-cm","sourceUrl":"https://www.bricomarche.pl/szpachla-malarska-6-cm","currency":"PLN","unit":"szt.","value":2.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szpachla-malarska-6-cm-2
  {"store":"bricomarche","sku":"szpachla-malarska-6-cm-2","sourceUrl":"https://www.bricomarche.pl/szpachla-malarska-6-cm-2","currency":"PLN","unit":"szt.","value":4.19,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szpachla-malarska-8-cm
  {"store":"bricomarche","sku":"szpachla-malarska-8-cm","sourceUrl":"https://www.bricomarche.pl/szpachla-malarska-8-cm","currency":"PLN","unit":"szt.","value":4.89,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szpachla-malarska-8-cm-2
  {"store":"bricomarche","sku":"szpachla-malarska-8-cm-2","sourceUrl":"https://www.bricomarche.pl/szpachla-malarska-8-cm-2","currency":"PLN","unit":"szt.","value":2.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szpachla-nierdzewna-massive-rs-250-mm-mann
  {"store":"bricomarche","sku":"szpachla-nierdzewna-massive-rs-250-mm-mann","sourceUrl":"https://www.bricomarche.pl/szpachla-nierdzewna-massive-rs-250-mm-mann","currency":"PLN","unit":"szt.","value":37.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szpachla-sztukatorska-60-mm-nierdzewna-uchwyt-drewniany
  {"store":"bricomarche","sku":"szpachla-sztukatorska-60-mm-nierdzewna-uchwyt-drewniany","sourceUrl":"https://www.bricomarche.pl/szpachla-sztukatorska-60-mm-nierdzewna-uchwyt-drewniany","currency":"PLN","unit":"szt.","value":16.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szybka-ladowarka-do-elektronarzedzi-6-a-18-v-hogert
  {"store":"bricomarche","sku":"szybka-ladowarka-do-elektronarzedzi-6-a-18-v-hogert","sourceUrl":"https://www.bricomarche.pl/szybka-ladowarka-do-elektronarzedzi-6-a-18-v-hogert","currency":"PLN","unit":"szt.","value":129,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/szybkoschnaca-emulsja-gruntujaca-uni-grunt-1-kg-atlas
  {"store":"bricomarche","sku":"szybkoschnaca-emulsja-gruntujaca-uni-grunt-1-kg-atlas","sourceUrl":"https://www.bricomarche.pl/szybkoschnaca-emulsja-gruntujaca-uni-grunt-1-kg-atlas","currency":"PLN","unit":"opak.","value":14.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tabletki-do-pochlaniacza-6-sztuk
  {"store":"bricomarche","sku":"tabletki-do-pochlaniacza-6-sztuk","sourceUrl":"https://www.bricomarche.pl/tabletki-do-pochlaniacza-6-sztuk","currency":"PLN","unit":"szt.","value":67.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tacka-biala-35-5-x-23-cm
  {"store":"bricomarche","sku":"tacka-biala-35-5-x-23-cm","sourceUrl":"https://www.bricomarche.pl/tacka-biala-35-5-x-23-cm","currency":"PLN","unit":"szt.","value":14.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tacka-do-suszarki-biala-szeroka-utwardzana-50-x-22-5-cm
  {"store":"bricomarche","sku":"tacka-do-suszarki-biala-szeroka-utwardzana-50-x-22-5-cm","sourceUrl":"https://www.bricomarche.pl/tacka-do-suszarki-biala-szeroka-utwardzana-50-x-22-5-cm","currency":"PLN","unit":"szt.","value":15.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tacka-do-suszarki-srebrna-28-x-26-1-cm
  {"store":"bricomarche","sku":"tacka-do-suszarki-srebrna-28-x-26-1-cm","sourceUrl":"https://www.bricomarche.pl/tacka-do-suszarki-srebrna-28-x-26-1-cm","currency":"PLN","unit":"szt.","value":14.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tacka-do-suszarki-srebrna-55-x-24-cm
  {"store":"bricomarche","sku":"tacka-do-suszarki-srebrna-55-x-24-cm","sourceUrl":"https://www.bricomarche.pl/tacka-do-suszarki-srebrna-55-x-24-cm","currency":"PLN","unit":"szt.","value":18.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tacka-do-suszarki-srebrna-waska-75-x-22-5-cm
  {"store":"bricomarche","sku":"tacka-do-suszarki-srebrna-waska-75-x-22-5-cm","sourceUrl":"https://www.bricomarche.pl/tacka-do-suszarki-srebrna-waska-75-x-22-5-cm","currency":"PLN","unit":"szt.","value":21.99,"fetchedAt":"2027-01-01"},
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
  // source: https://www.bricomarche.pl/tasma-do-laczenia-papieru-malarskiego-48-mm-x-45-yd
  {"store":"bricomarche","sku":"tasma-do-laczenia-papieru-malarskiego-48-mm-x-45-yd","sourceUrl":"https://www.bricomarche.pl/tasma-do-laczenia-papieru-malarskiego-48-mm-x-45-yd","currency":"PLN","unit":"szt.","value":15.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tasma-dwustronna-do-wykladzin-mocna-10-m-x-50-mm-tesa
  {"store":"bricomarche","sku":"tasma-dwustronna-do-wykladzin-mocna-10-m-x-50-mm-tesa","sourceUrl":"https://www.bricomarche.pl/tasma-dwustronna-do-wykladzin-mocna-10-m-x-50-mm-tesa","currency":"PLN","unit":"szt.","value":29.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tasma-dwustronna-do-wykladzin-mocna-50-mm-x-5-m-tesa
  {"store":"bricomarche","sku":"tasma-dwustronna-do-wykladzin-mocna-50-mm-x-5-m-tesa","sourceUrl":"https://www.bricomarche.pl/tasma-dwustronna-do-wykladzin-mocna-50-mm-x-5-m-tesa","currency":"PLN","unit":"szt.","value":19.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tasma-dwustronna-usuwalna-do-mocowania-wykladzin-i-materialow-podlogowych-z-pcv-10-m-x-50-mm-tesa
  {"store":"bricomarche","sku":"tasma-dwustronna-usuwalna-do-mocowania-wykladzin-i-materialow-podlogowych-z-pcv-10-m-x-50-mm-tesa","sourceUrl":"https://www.bricomarche.pl/tasma-dwustronna-usuwalna-do-mocowania-wykladzin-i-materialow-podlogowych-z-pcv-10-m-x-50-mm-tesa","currency":"PLN","unit":"szt.","value":54.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tasma-dywanowa-4-cm-kolor-jasnobrazowy-ciemnobezowy-2
  {"store":"bricomarche","sku":"tasma-dywanowa-4-cm-kolor-jasnobrazowy-ciemnobezowy-2","sourceUrl":"https://www.bricomarche.pl/tasma-dywanowa-4-cm-kolor-jasnobrazowy-ciemnobezowy-2","currency":"PLN","unit":"szt.","value":5.29,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tasma-naroznikowa-244-50-mm-x-30-m-scley
  {"store":"bricomarche","sku":"tasma-naroznikowa-244-50-mm-x-30-m-scley","sourceUrl":"https://www.bricomarche.pl/tasma-naroznikowa-244-50-mm-x-30-m-scley","currency":"PLN","unit":"szt.","value":86.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tasma-ochronna-tkaninowa-211-38-mm-x-50-m-uniwersalna-scley
  {"store":"bricomarche","sku":"tasma-ochronna-tkaninowa-211-38-mm-x-50-m-uniwersalna-scley","sourceUrl":"https://www.bricomarche.pl/tasma-ochronna-tkaninowa-211-38-mm-x-50-m-uniwersalna-scley","currency":"PLN","unit":"szt.","value":22.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tasma-tynkarska-30-dni-38-mm-x-50-m-blue-dolphin
  {"store":"bricomarche","sku":"tasma-tynkarska-30-dni-38-mm-x-50-m-blue-dolphin","sourceUrl":"https://www.bricomarche.pl/tasma-tynkarska-30-dni-38-mm-x-50-m-blue-dolphin","currency":"PLN","unit":"szt.","value":27.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tasma-tynkarska-30-dni-48-mm-x-50-m-blue-dolphin
  {"store":"bricomarche","sku":"tasma-tynkarska-30-dni-48-mm-x-50-m-blue-dolphin","sourceUrl":"https://www.bricomarche.pl/tasma-tynkarska-30-dni-48-mm-x-50-m-blue-dolphin","currency":"PLN","unit":"szt.","value":34.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tasma-tynkarska-38-mm-x-50-m-blue-dolphin
  {"store":"bricomarche","sku":"tasma-tynkarska-38-mm-x-50-m-blue-dolphin","sourceUrl":"https://www.bricomarche.pl/tasma-tynkarska-38-mm-x-50-m-blue-dolphin","currency":"PLN","unit":"szt.","value":26.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tasma-tynkarska-48-mm-x-20-m-blue-dolphin
  {"store":"bricomarche","sku":"tasma-tynkarska-48-mm-x-20-m-blue-dolphin","sourceUrl":"https://www.bricomarche.pl/tasma-tynkarska-48-mm-x-20-m-blue-dolphin","currency":"PLN","unit":"szt.","value":17.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tasma-tynkarska-48-mm-x-50-m-blue-dolphin
  {"store":"bricomarche","sku":"tasma-tynkarska-48-mm-x-50-m-blue-dolphin","sourceUrl":"https://www.bricomarche.pl/tasma-tynkarska-48-mm-x-50-m-blue-dolphin","currency":"PLN","unit":"szt.","value":38.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tasma-tynkarska-dla-wykonawcow-48-mm-x-50-m-3-sztuki
  {"store":"bricomarche","sku":"tasma-tynkarska-dla-wykonawcow-48-mm-x-50-m-3-sztuki","sourceUrl":"https://www.bricomarche.pl/tasma-tynkarska-dla-wykonawcow-48-mm-x-50-m-3-sztuki","currency":"PLN","unit":"szt.","value":99.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/tasma-wzmacniajaca-papierowa-23-m-2
  {"store":"bricomarche","sku":"tasma-wzmacniajaca-papierowa-23-m-2","sourceUrl":"https://www.bricomarche.pl/tasma-wzmacniajaca-papierowa-23-m-2","currency":"PLN","unit":"szt.","value":19.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/teksa-16-mm-czerniona-25-g-suki
  {"store":"bricomarche","sku":"teksa-16-mm-czerniona-25-g-suki","sourceUrl":"https://www.bricomarche.pl/teksa-16-mm-czerniona-25-g-suki","currency":"PLN","unit":"opak.","value":10.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/uchwyt-do-koncowek-1-4-300-mm-neo
  {"store":"bricomarche","sku":"uchwyt-do-koncowek-1-4-300-mm-neo","sourceUrl":"https://www.bricomarche.pl/uchwyt-do-koncowek-1-4-300-mm-neo","currency":"PLN","unit":"szt.","value":44.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/uchwyt-do-koncowek-1-4-65-mm-neo
  {"store":"bricomarche","sku":"uchwyt-do-koncowek-1-4-65-mm-neo","sourceUrl":"https://www.bricomarche.pl/uchwyt-do-koncowek-1-4-65-mm-neo","currency":"PLN","unit":"szt.","value":33.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/uchwyt-do-walka-regulowany-screwgrip-400-mm
  {"store":"bricomarche","sku":"uchwyt-do-walka-regulowany-screwgrip-400-mm","sourceUrl":"https://www.bricomarche.pl/uchwyt-do-walka-regulowany-screwgrip-400-mm","currency":"PLN","unit":"szt.","value":49.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/uchwyt-uwp-6-x-16-uchwyt-wciskany-plaski-100-sztuk-szary-aks-zielonka
  {"store":"bricomarche","sku":"uchwyt-uwp-6-x-16-uchwyt-wciskany-plaski-100-sztuk-szary-aks-zielonka","sourceUrl":"https://www.bricomarche.pl/uchwyt-uwp-6-x-16-uchwyt-wciskany-plaski-100-sztuk-szary-aks-zielonka","currency":"PLN","unit":"szt.","value":9.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/uchwyt-wciskany-okragly-uwo-3-x-6-100-sztuk-szary-aks-zielonka
  {"store":"bricomarche","sku":"uchwyt-wciskany-okragly-uwo-3-x-6-100-sztuk-szary-aks-zielonka","sourceUrl":"https://www.bricomarche.pl/uchwyt-wciskany-okragly-uwo-3-x-6-100-sztuk-szary-aks-zielonka","currency":"PLN","unit":"szt.","value":7.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/uchwyt-wciskany-okragly-uwo-8-x-20-50-sztuk-szary-aks-zielonka
  {"store":"bricomarche","sku":"uchwyt-wciskany-okragly-uwo-8-x-20-50-sztuk-szary-aks-zielonka","sourceUrl":"https://www.bricomarche.pl/uchwyt-wciskany-okragly-uwo-8-x-20-50-sztuk-szary-aks-zielonka","currency":"PLN","unit":"szt.","value":7.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/uchwyt-wciskany-plaski-6-x-12-100-sztuk-szary-aks-zielonka
  {"store":"bricomarche","sku":"uchwyt-wciskany-plaski-6-x-12-100-sztuk-szary-aks-zielonka","sourceUrl":"https://www.bricomarche.pl/uchwyt-wciskany-plaski-6-x-12-100-sztuk-szary-aks-zielonka","currency":"PLN","unit":"opak.","value":8.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/uchwyt-wciskany-plaski-uwp-6-x-10-100-sztuk-szary-aks-zielonka
  {"store":"bricomarche","sku":"uchwyt-wciskany-plaski-uwp-6-x-10-100-sztuk-szary-aks-zielonka","sourceUrl":"https://www.bricomarche.pl/uchwyt-wciskany-plaski-uwp-6-x-10-100-sztuk-szary-aks-zielonka","currency":"PLN","unit":"opak.","value":8.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/uchwyt-wciskany-plaski-uwpp-2-x-6-x-12-100-sztuk-szary-aks-zielonka
  {"store":"bricomarche","sku":"uchwyt-wciskany-plaski-uwpp-2-x-6-x-12-100-sztuk-szary-aks-zielonka","sourceUrl":"https://www.bricomarche.pl/uchwyt-wciskany-plaski-uwpp-2-x-6-x-12-100-sztuk-szary-aks-zielonka","currency":"PLN","unit":"szt.","value":9.99,"fetchedAt":"2027-01-01"},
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
  // source: https://www.bricomarche.pl/uniwersalny-miernik-cyfrowy-orangjo
  {"store":"bricomarche","sku":"uniwersalny-miernik-cyfrowy-orangjo","sourceUrl":"https://www.bricomarche.pl/uniwersalny-miernik-cyfrowy-orangjo","currency":"PLN","unit":"szt.","value":19.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/uszczelniacz-do-zamkow-paneli-clic-protect-125-ml
  {"store":"bricomarche","sku":"uszczelniacz-do-zamkow-paneli-clic-protect-125-ml","sourceUrl":"https://www.bricomarche.pl/uszczelniacz-do-zamkow-paneli-clic-protect-125-ml","currency":"PLN","unit":"opak.","value":24.99,"fetchedAt":"2027-01-01"},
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
  // source: https://www.bricomarche.pl/warstwa-sczepna-na-trudne-podloza-grunto-plast-5-kg-atlas
  {"store":"bricomarche","sku":"warstwa-sczepna-na-trudne-podloza-grunto-plast-5-kg-atlas","sourceUrl":"https://www.bricomarche.pl/warstwa-sczepna-na-trudne-podloza-grunto-plast-5-kg-atlas","currency":"PLN","unit":"opak.","value":59.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/waz-natryskowy-l-175-cm-z-nakretka-stozkowa
  {"store":"bricomarche","sku":"waz-natryskowy-l-175-cm-z-nakretka-stozkowa","sourceUrl":"https://www.bricomarche.pl/waz-natryskowy-l-175-cm-z-nakretka-stozkowa","currency":"PLN","unit":"szt.","value":41.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wc-kompakt-stive
  {"store":"bricomarche","sku":"wc-kompakt-stive","sourceUrl":"https://www.bricomarche.pl/wc-kompakt-stive","currency":"PLN","unit":"szt.","value":217,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wc-kompakt-z-deska-duroplast-makalu-kerra
  {"store":"bricomarche","sku":"wc-kompakt-z-deska-duroplast-makalu-kerra","sourceUrl":"https://www.bricomarche.pl/wc-kompakt-z-deska-duroplast-makalu-kerra","currency":"PLN","unit":"szt.","value":649,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wentylator-lazienkowy-wa100w-bialy-0-59-kg-o100-wlacznik-pociagany-awenta
  {"store":"bricomarche","sku":"wentylator-lazienkowy-wa100w-bialy-0-59-kg-o100-wlacznik-pociagany-awenta","sourceUrl":"https://www.bricomarche.pl/wentylator-lazienkowy-wa100w-bialy-0-59-kg-o100-wlacznik-pociagany-awenta","currency":"PLN","unit":"szt.","value":79.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wentylator-lazienkowy-wa120-bialy-0-6-kg-o120-kostka-podlaczeniowa-awenta
  {"store":"bricomarche","sku":"wentylator-lazienkowy-wa120-bialy-0-6-kg-o120-kostka-podlaczeniowa-awenta","sourceUrl":"https://www.bricomarche.pl/wentylator-lazienkowy-wa120-bialy-0-6-kg-o120-kostka-podlaczeniowa-awenta","currency":"PLN","unit":"szt.","value":79.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wentylator-lazienkowy-wa120t-bialy-0-6-kg-o120-opoznienie-wylaczenia-awenta
  {"store":"bricomarche","sku":"wentylator-lazienkowy-wa120t-bialy-0-6-kg-o120-opoznienie-wylaczenia-awenta","sourceUrl":"https://www.bricomarche.pl/wentylator-lazienkowy-wa120t-bialy-0-6-kg-o120-opoznienie-wylaczenia-awenta","currency":"PLN","unit":"szt.","value":127,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wentylator-lazienkowy-wa150-bialy-0-74-kg-o150-kostka-podlaczeniowa-awenta
  {"store":"bricomarche","sku":"wentylator-lazienkowy-wa150-bialy-0-74-kg-o150-kostka-podlaczeniowa-awenta","sourceUrl":"https://www.bricomarche.pl/wentylator-lazienkowy-wa150-bialy-0-74-kg-o150-kostka-podlaczeniowa-awenta","currency":"PLN","unit":"szt.","value":83.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wentylator-lazienkowy-wa150h-bialy-0-75-kg-o150-czujnik-wilgoci-awenta
  {"store":"bricomarche","sku":"wentylator-lazienkowy-wa150h-bialy-0-75-kg-o150-czujnik-wilgoci-awenta","sourceUrl":"https://www.bricomarche.pl/wentylator-lazienkowy-wa150h-bialy-0-75-kg-o150-czujnik-wilgoci-awenta","currency":"PLN","unit":"szt.","value":159,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wentylator-lazienkowy-wa150t-bialy-0-74-kg-o150-opoznienie-wylaczenia-awenta
  {"store":"bricomarche","sku":"wentylator-lazienkowy-wa150t-bialy-0-74-kg-o150-opoznienie-wylaczenia-awenta","sourceUrl":"https://www.bricomarche.pl/wentylator-lazienkowy-wa150t-bialy-0-74-kg-o150-opoznienie-wylaczenia-awenta","currency":"PLN","unit":"szt.","value":129,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wentylator-lazienkowy-wa150wp-bialy-0-8-kg-o150-wlacznik-pociagany-i-przewod-awenta
  {"store":"bricomarche","sku":"wentylator-lazienkowy-wa150wp-bialy-0-8-kg-o150-wlacznik-pociagany-i-przewod-awenta","sourceUrl":"https://www.bricomarche.pl/wentylator-lazienkowy-wa150wp-bialy-0-8-kg-o150-wlacznik-pociagany-i-przewod-awenta","currency":"PLN","unit":"szt.","value":107,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wentylator-lazienkowy-wc120t-bialy-0-607-kg-o120-opoznienie-wylaczenia-awenta
  {"store":"bricomarche","sku":"wentylator-lazienkowy-wc120t-bialy-0-607-kg-o120-opoznienie-wylaczenia-awenta","sourceUrl":"https://www.bricomarche.pl/wentylator-lazienkowy-wc120t-bialy-0-607-kg-o120-opoznienie-wylaczenia-awenta","currency":"PLN","unit":"szt.","value":129,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wentylator-lazienkowy-web125-bialy-0-75-kg-o125-kostka-podlaczeniowa-awenta
  {"store":"bricomarche","sku":"wentylator-lazienkowy-web125-bialy-0-75-kg-o125-kostka-podlaczeniowa-awenta","sourceUrl":"https://www.bricomarche.pl/wentylator-lazienkowy-web125-bialy-0-75-kg-o125-kostka-podlaczeniowa-awenta","currency":"PLN","unit":"szt.","value":127,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wentylator-lazienkowy-web150-bialy-0-82-kg-o150-kostka-podlaczeniowa-awenta
  {"store":"bricomarche","sku":"wentylator-lazienkowy-web150-bialy-0-82-kg-o150-kostka-podlaczeniowa-awenta","sourceUrl":"https://www.bricomarche.pl/wentylator-lazienkowy-web150-bialy-0-82-kg-o150-kostka-podlaczeniowa-awenta","currency":"PLN","unit":"szt.","value":139,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wentylator-lazienkowy-wes100t-srebrny-0-61-kg-o100-opoznienie-wylaczenia-awenta
  {"store":"bricomarche","sku":"wentylator-lazienkowy-wes100t-srebrny-0-61-kg-o100-opoznienie-wylaczenia-awenta","sourceUrl":"https://www.bricomarche.pl/wentylator-lazienkowy-wes100t-srebrny-0-61-kg-o100-opoznienie-wylaczenia-awenta","currency":"PLN","unit":"szt.","value":147,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wentylator-lazienkowy-wgb100w-bialy-0-59-kg-o100-wlacznik-pociagany-awenta
  {"store":"bricomarche","sku":"wentylator-lazienkowy-wgb100w-bialy-0-59-kg-o100-wlacznik-pociagany-awenta","sourceUrl":"https://www.bricomarche.pl/wentylator-lazienkowy-wgb100w-bialy-0-59-kg-o100-wlacznik-pociagany-awenta","currency":"PLN","unit":"szt.","value":139,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wentylator-lazienkowy-wgb125w-bialy-0-7-kg-o125-wlacznik-pociagany-awenta
  {"store":"bricomarche","sku":"wentylator-lazienkowy-wgb125w-bialy-0-7-kg-o125-wlacznik-pociagany-awenta","sourceUrl":"https://www.bricomarche.pl/wentylator-lazienkowy-wgb125w-bialy-0-7-kg-o125-wlacznik-pociagany-awenta","currency":"PLN","unit":"szt.","value":119,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wentylator-lazienkowy-wm100t-bialy-0-74-kg-o100-opoznienie-wylaczenia-awenta
  {"store":"bricomarche","sku":"wentylator-lazienkowy-wm100t-bialy-0-74-kg-o100-opoznienie-wylaczenia-awenta","sourceUrl":"https://www.bricomarche.pl/wentylator-lazienkowy-wm100t-bialy-0-74-kg-o100-opoznienie-wylaczenia-awenta","currency":"PLN","unit":"szt.","value":169.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wentylator-lazienkowy-wr100r-bialy-0-57-kg-o100-czujnik-ruchu-awenta
  {"store":"bricomarche","sku":"wentylator-lazienkowy-wr100r-bialy-0-57-kg-o100-czujnik-ruchu-awenta","sourceUrl":"https://www.bricomarche.pl/wentylator-lazienkowy-wr100r-bialy-0-57-kg-o100-czujnik-ruchu-awenta","currency":"PLN","unit":"szt.","value":187,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wentylator-osiowy-plaski-100-mm-standard-bialy
  {"store":"bricomarche","sku":"wentylator-osiowy-plaski-100-mm-standard-bialy","sourceUrl":"https://www.bricomarche.pl/wentylator-osiowy-plaski-100-mm-standard-bialy","currency":"PLN","unit":"szt.","value":78.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wentylator-osiowy-wo200-bialy-2-1-kg-o200-kostka-podlaczeniowa-awenta
  {"store":"bricomarche","sku":"wentylator-osiowy-wo200-bialy-2-1-kg-o200-kostka-podlaczeniowa-awenta","sourceUrl":"https://www.bricomarche.pl/wentylator-osiowy-wo200-bialy-2-1-kg-o200-kostka-podlaczeniowa-awenta","currency":"PLN","unit":"szt.","value":227,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wezyk-nierdzewny-1-2-x-1-2-100-cm-ww
  {"store":"bricomarche","sku":"wezyk-nierdzewny-1-2-x-1-2-100-cm-ww","sourceUrl":"https://www.bricomarche.pl/wezyk-nierdzewny-1-2-x-1-2-100-cm-ww","currency":"PLN","unit":"szt.","value":14.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wezyk-nierdzewny-1-2-x-3-8-30-cm-ww
  {"store":"bricomarche","sku":"wezyk-nierdzewny-1-2-x-3-8-30-cm-ww","sourceUrl":"https://www.bricomarche.pl/wezyk-nierdzewny-1-2-x-3-8-30-cm-ww","currency":"PLN","unit":"szt.","value":8.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wezyk-nierdzewny-1-2-x-3-8-50-cm-wz-fluvius
  {"store":"bricomarche","sku":"wezyk-nierdzewny-1-2-x-3-8-50-cm-wz-fluvius","sourceUrl":"https://www.bricomarche.pl/wezyk-nierdzewny-1-2-x-3-8-50-cm-wz-fluvius","currency":"PLN","unit":"szt.","value":19.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wezyk-przylaczeniowy-1-2x1-2x-100-cm-ww
  {"store":"bricomarche","sku":"wezyk-przylaczeniowy-1-2x1-2x-100-cm-ww","sourceUrl":"https://www.bricomarche.pl/wezyk-przylaczeniowy-1-2x1-2x-100-cm-ww","currency":"PLN","unit":"szt.","value":24.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wezyk-przylaczeniowy-1-2x1-2x-150-cm-ww
  {"store":"bricomarche","sku":"wezyk-przylaczeniowy-1-2x1-2x-150-cm-ww","sourceUrl":"https://www.bricomarche.pl/wezyk-przylaczeniowy-1-2x1-2x-150-cm-ww","currency":"PLN","unit":"szt.","value":26.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wezyk-przylaczeniowy-1-2x1-2x-20-cm-ww
  {"store":"bricomarche","sku":"wezyk-przylaczeniowy-1-2x1-2x-20-cm-ww","sourceUrl":"https://www.bricomarche.pl/wezyk-przylaczeniowy-1-2x1-2x-20-cm-ww","currency":"PLN","unit":"szt.","value":12.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wezyk-przylaczeniowy-1-2x1-2x-30-cm-ww
  {"store":"bricomarche","sku":"wezyk-przylaczeniowy-1-2x1-2x-30-cm-ww","sourceUrl":"https://www.bricomarche.pl/wezyk-przylaczeniowy-1-2x1-2x-30-cm-ww","currency":"PLN","unit":"szt.","value":16.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wezyk-przylaczeniowy-1-2x1-2x-30-cm-wz
  {"store":"bricomarche","sku":"wezyk-przylaczeniowy-1-2x1-2x-30-cm-wz","sourceUrl":"https://www.bricomarche.pl/wezyk-przylaczeniowy-1-2x1-2x-30-cm-wz","currency":"PLN","unit":"szt.","value":15.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wezyk-przylaczeniowy-1-2x1-2x-40-cm-ww
  {"store":"bricomarche","sku":"wezyk-przylaczeniowy-1-2x1-2x-40-cm-ww","sourceUrl":"https://www.bricomarche.pl/wezyk-przylaczeniowy-1-2x1-2x-40-cm-ww","currency":"PLN","unit":"szt.","value":16.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wezyk-przylaczeniowy-1-2x1-2x-50-cm-wz
  {"store":"bricomarche","sku":"wezyk-przylaczeniowy-1-2x1-2x-50-cm-wz","sourceUrl":"https://www.bricomarche.pl/wezyk-przylaczeniowy-1-2x1-2x-50-cm-wz","currency":"PLN","unit":"szt.","value":16.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wezyk-przylaczeniowy-1-2x1-2x-60-cm-ww
  {"store":"bricomarche","sku":"wezyk-przylaczeniowy-1-2x1-2x-60-cm-ww","sourceUrl":"https://www.bricomarche.pl/wezyk-przylaczeniowy-1-2x1-2x-60-cm-ww","currency":"PLN","unit":"szt.","value":24.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wezyk-przylaczeniowy-1-2x1-2x-80-cm-ww
  {"store":"bricomarche","sku":"wezyk-przylaczeniowy-1-2x1-2x-80-cm-ww","sourceUrl":"https://www.bricomarche.pl/wezyk-przylaczeniowy-1-2x1-2x-80-cm-ww","currency":"PLN","unit":"szt.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wezyk-przylaczeniowy-1-2x3-8x-40-cm-ww
  {"store":"bricomarche","sku":"wezyk-przylaczeniowy-1-2x3-8x-40-cm-ww","sourceUrl":"https://www.bricomarche.pl/wezyk-przylaczeniowy-1-2x3-8x-40-cm-ww","currency":"PLN","unit":"szt.","value":15.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wezyk-przylaczeniowy-wz-3-8-x-3-8-x-300-mm
  {"store":"bricomarche","sku":"wezyk-przylaczeniowy-wz-3-8-x-3-8-x-300-mm","sourceUrl":"https://www.bricomarche.pl/wezyk-przylaczeniowy-wz-3-8-x-3-8-x-300-mm","currency":"PLN","unit":"szt.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wezyk-w-oplocie-ze-stali-nierdzewnej-1-2-150-cm-gw-invena
  {"store":"bricomarche","sku":"wezyk-w-oplocie-ze-stali-nierdzewnej-1-2-150-cm-gw-invena","sourceUrl":"https://www.bricomarche.pl/wezyk-w-oplocie-ze-stali-nierdzewnej-1-2-150-cm-gw-invena","currency":"PLN","unit":"szt.","value":28.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wezyk-w-oplocie-ze-stali-nierdzewnej-3-8-40-cm-gw-invena
  {"store":"bricomarche","sku":"wezyk-w-oplocie-ze-stali-nierdzewnej-3-8-40-cm-gw-invena","sourceUrl":"https://www.bricomarche.pl/wezyk-w-oplocie-ze-stali-nierdzewnej-3-8-40-cm-gw-invena","currency":"PLN","unit":"szt.","value":11.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wezyk-w-oplocie-ze-stali-nierdzewnej-z-gieta-koncowka-90-1-2-120-cm-gw-invena
  {"store":"bricomarche","sku":"wezyk-w-oplocie-ze-stali-nierdzewnej-z-gieta-koncowka-90-1-2-120-cm-gw-invena","sourceUrl":"https://www.bricomarche.pl/wezyk-w-oplocie-ze-stali-nierdzewnej-z-gieta-koncowka-90-1-2-120-cm-gw-invena","currency":"PLN","unit":"szt.","value":48.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wezyk-w-oplocie-ze-stali-nierdzewnej-z-zaciskiem-1-2-gw-x-3-8-gz-40-cm-invena
  {"store":"bricomarche","sku":"wezyk-w-oplocie-ze-stali-nierdzewnej-z-zaciskiem-1-2-gw-x-3-8-gz-40-cm-invena","sourceUrl":"https://www.bricomarche.pl/wezyk-w-oplocie-ze-stali-nierdzewnej-z-zaciskiem-1-2-gw-x-3-8-gz-40-cm-invena","currency":"PLN","unit":"szt.","value":29.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiadro-8-l-zolte
  {"store":"bricomarche","sku":"wiadro-8-l-zolte","sourceUrl":"https://www.bricomarche.pl/wiadro-8-l-zolte","currency":"PLN","unit":"szt.","value":54.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiadro-glazurnika-24-l-kratka-rolka-kolka
  {"store":"bricomarche","sku":"wiadro-glazurnika-24-l-kratka-rolka-kolka","sourceUrl":"https://www.bricomarche.pl/wiadro-glazurnika-24-l-kratka-rolka-kolka","currency":"PLN","unit":"szt.","value":189,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiadro-malarskie-flowbucket-20-l-rs
  {"store":"bricomarche","sku":"wiadro-malarskie-flowbucket-20-l-rs","sourceUrl":"https://www.bricomarche.pl/wiadro-malarskie-flowbucket-20-l-rs","currency":"PLN","unit":"szt.","value":69.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiadro-malarskie-flowbucket-8-l-rs
  {"store":"bricomarche","sku":"wiadro-malarskie-flowbucket-8-l-rs","sourceUrl":"https://www.bricomarche.pl/wiadro-malarskie-flowbucket-8-l-rs","currency":"PLN","unit":"szt.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wibrator-do-betonu-1200-w-bulawa-3-m-35-mm-yato
  {"store":"bricomarche","sku":"wibrator-do-betonu-1200-w-bulawa-3-m-35-mm-yato","sourceUrl":"https://www.bricomarche.pl/wibrator-do-betonu-1200-w-bulawa-3-m-35-mm-yato","currency":"PLN","unit":"szt.","value":269,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarka-stolowa-nbd350-13-mm-350-w-nutool
  {"store":"bricomarche","sku":"wiertarka-stolowa-nbd350-13-mm-350-w-nutool","sourceUrl":"https://www.bricomarche.pl/wiertarka-stolowa-nbd350-13-mm-350-w-nutool","currency":"PLN","unit":"szt.","value":549,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarka-udarowa-1100-w-2-biegowa-13-mm-samoblokujacy-uchwyt
  {"store":"bricomarche","sku":"wiertarka-udarowa-1100-w-2-biegowa-13-mm-samoblokujacy-uchwyt","sourceUrl":"https://www.bricomarche.pl/wiertarka-udarowa-1100-w-2-biegowa-13-mm-samoblokujacy-uchwyt","currency":"PLN","unit":"szt.","value":369,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarka-udarowa-550-w-uchwyt-kluczykowy-13-mm-obroty-0-3000-min-walizka-graphite
  {"store":"bricomarche","sku":"wiertarka-udarowa-550-w-uchwyt-kluczykowy-13-mm-obroty-0-3000-min-walizka-graphite","sourceUrl":"https://www.bricomarche.pl/wiertarka-udarowa-550-w-uchwyt-kluczykowy-13-mm-obroty-0-3000-min-walizka-graphite","currency":"PLN","unit":"szt.","value":175,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarka-udarowa-600-w-230v-nutool
  {"store":"bricomarche","sku":"wiertarka-udarowa-600-w-230v-nutool","sourceUrl":"https://www.bricomarche.pl/wiertarka-udarowa-600-w-230v-nutool","currency":"PLN","unit":"szt.","value":127,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarka-udarowa-650-w-tresnar
  {"store":"bricomarche","sku":"wiertarka-udarowa-650-w-tresnar","sourceUrl":"https://www.bricomarche.pl/wiertarka-udarowa-650-w-tresnar","currency":"PLN","unit":"szt.","value":199,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarka-udarowa-850-w-uchwyt-kluczykowy-13-mm-obroty-0-3000-min-graphite
  {"store":"bricomarche","sku":"wiertarka-udarowa-850-w-uchwyt-kluczykowy-13-mm-obroty-0-3000-min-graphite","sourceUrl":"https://www.bricomarche.pl/wiertarka-udarowa-850-w-uchwyt-kluczykowy-13-mm-obroty-0-3000-min-graphite","currency":"PLN","unit":"szt.","value":247,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarka-udarowa-860-w-nutool
  {"store":"bricomarche","sku":"wiertarka-udarowa-860-w-nutool","sourceUrl":"https://www.bricomarche.pl/wiertarka-udarowa-860-w-nutool","currency":"PLN","unit":"szt.","value":179.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarka-udarowa-860-w-nutool-2
  {"store":"bricomarche","sku":"wiertarka-udarowa-860-w-nutool-2","sourceUrl":"https://www.bricomarche.pl/wiertarka-udarowa-860-w-nutool-2","currency":"PLN","unit":"szt.","value":159,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarka-udarowa-900-w-nutool
  {"store":"bricomarche","sku":"wiertarka-udarowa-900-w-nutool","sourceUrl":"https://www.bricomarche.pl/wiertarka-udarowa-900-w-nutool","currency":"PLN","unit":"szt.","value":175,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarka-udarowa-dh-id1331-z1j-dh31-13-500-w-high-hope
  {"store":"bricomarche","sku":"wiertarka-udarowa-dh-id1331-z1j-dh31-13-500-w-high-hope","sourceUrl":"https://www.bricomarche.pl/wiertarka-udarowa-dh-id1331-z1j-dh31-13-500-w-high-hope","currency":"PLN","unit":"szt.","value":69.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarka-udarowa-dwubiegowa-1050-w-uchwyt-kluczykowy-13-mm-obroty-i-1100-ii-3000-min-walizka-graphite
  {"store":"bricomarche","sku":"wiertarka-udarowa-dwubiegowa-1050-w-uchwyt-kluczykowy-13-mm-obroty-i-1100-ii-3000-min-walizka-graphite","sourceUrl":"https://www.bricomarche.pl/wiertarka-udarowa-dwubiegowa-1050-w-uchwyt-kluczykowy-13-mm-obroty-i-1100-ii-3000-min-walizka-graphite","currency":"PLN","unit":"szt.","value":335,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarka-udarowa-easylmpact-570-bosch
  {"store":"bricomarche","sku":"wiertarka-udarowa-easylmpact-570-bosch","sourceUrl":"https://www.bricomarche.pl/wiertarka-udarowa-easylmpact-570-bosch","currency":"PLN","unit":"szt.","value":257,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarka-udarowa-elektryczna-600-w-waart
  {"store":"bricomarche","sku":"wiertarka-udarowa-elektryczna-600-w-waart","sourceUrl":"https://www.bricomarche.pl/wiertarka-udarowa-elektryczna-600-w-waart","currency":"PLN","unit":"szt.","value":247,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarka-udarowa-gsb-13-re-professional
  {"store":"bricomarche","sku":"wiertarka-udarowa-gsb-13-re-professional","sourceUrl":"https://www.bricomarche.pl/wiertarka-udarowa-gsb-13-re-professional","currency":"PLN","unit":"szt.","value":327,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarka-udarowa-nhd501-500-w-nutool
  {"store":"bricomarche","sku":"wiertarka-udarowa-nhd501-500-w-nutool","sourceUrl":"https://www.bricomarche.pl/wiertarka-udarowa-nhd501-500-w-nutool","currency":"PLN","unit":"szt.","value":81.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarka-udarowa-nhd710-710-w-230-v-50-hz-nutool
  {"store":"bricomarche","sku":"wiertarka-udarowa-nhd710-710-w-230-v-50-hz-nutool","sourceUrl":"https://www.bricomarche.pl/wiertarka-udarowa-nhd710-710-w-230-v-50-hz-nutool","currency":"PLN","unit":"szt.","value":137,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarka-udarowa-tc-id-650-e-einhell
  {"store":"bricomarche","sku":"wiertarka-udarowa-tc-id-650-e-einhell","sourceUrl":"https://www.bricomarche.pl/wiertarka-udarowa-tc-id-650-e-einhell","currency":"PLN","unit":"szt.","value":157,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarka-udarowa-vwu710red-710w-vertex
  {"store":"bricomarche","sku":"wiertarka-udarowa-vwu710red-710w-vertex","sourceUrl":"https://www.bricomarche.pl/wiertarka-udarowa-vwu710red-710w-vertex","currency":"PLN","unit":"szt.","value":109,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarka-udarowa-vwu900-900-w-vertex
  {"store":"bricomarche","sku":"wiertarka-udarowa-vwu900-900-w-vertex","sourceUrl":"https://www.bricomarche.pl/wiertarka-udarowa-vwu900-900-w-vertex","currency":"PLN","unit":"szt.","value":177,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarko-wkretarka-12-v-1x1-5-ah-li-ion-3-5h
  {"store":"bricomarche","sku":"wiertarko-wkretarka-12-v-1x1-5-ah-li-ion-3-5h","sourceUrl":"https://www.bricomarche.pl/wiertarko-wkretarka-12-v-1x1-5-ah-li-ion-3-5h","currency":"PLN","unit":"szt.","value":179,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarko-wkretarka-18-v-1-akumulator-nutool-red
  {"store":"bricomarche","sku":"wiertarko-wkretarka-18-v-1-akumulator-nutool-red","sourceUrl":"https://www.bricomarche.pl/wiertarko-wkretarka-18-v-1-akumulator-nutool-red","currency":"PLN","unit":"szt.","value":129,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarko-wkretarka-akumulatorowa-20-v-akumulator-2x2-0ah-ladowarka-mckenzie
  {"store":"bricomarche","sku":"wiertarko-wkretarka-akumulatorowa-20-v-akumulator-2x2-0ah-ladowarka-mckenzie","sourceUrl":"https://www.bricomarche.pl/wiertarko-wkretarka-akumulatorowa-20-v-akumulator-2x2-0ah-ladowarka-mckenzie","currency":"PLN","unit":"szt.","value":349,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarko-wkretarka-akumulatorowa-21-v-1-5-ah-vertex
  {"store":"bricomarche","sku":"wiertarko-wkretarka-akumulatorowa-21-v-1-5-ah-vertex","sourceUrl":"https://www.bricomarche.pl/wiertarko-wkretarka-akumulatorowa-21-v-1-5-ah-vertex","currency":"PLN","unit":"szt.","value":129,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarko-wkretarka-akumulatorowa-50nm-18v-hogert
  {"store":"bricomarche","sku":"wiertarko-wkretarka-akumulatorowa-50nm-18v-hogert","sourceUrl":"https://www.bricomarche.pl/wiertarko-wkretarka-akumulatorowa-50nm-18v-hogert","currency":"PLN","unit":"szt.","value":429,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarko-wkretarka-akumulatorowa-te-cd-18-44-li-i-2-5-ah-einhell
  {"store":"bricomarche","sku":"wiertarko-wkretarka-akumulatorowa-te-cd-18-44-li-i-2-5-ah-einhell","sourceUrl":"https://www.bricomarche.pl/wiertarko-wkretarka-akumulatorowa-te-cd-18-44-li-i-2-5-ah-einhell","currency":"PLN","unit":"szt.","value":279,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarko-wkretarka-bezszczotkowa-20-v-z-akumulatorem-i-ladowarka-kinpow
  {"store":"bricomarche","sku":"wiertarko-wkretarka-bezszczotkowa-20-v-z-akumulatorem-i-ladowarka-kinpow","sourceUrl":"https://www.bricomarche.pl/wiertarko-wkretarka-bezszczotkowa-20-v-z-akumulatorem-i-ladowarka-kinpow","currency":"PLN","unit":"szt.","value":199,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarko-wkretarka-bezszczotkowa-akumulator-2-ah-18-v-45-nm-yato
  {"store":"bricomarche","sku":"wiertarko-wkretarka-bezszczotkowa-akumulator-2-ah-18-v-45-nm-yato","sourceUrl":"https://www.bricomarche.pl/wiertarko-wkretarka-bezszczotkowa-akumulator-2-ah-18-v-45-nm-yato","currency":"PLN","unit":"szt.","value":197,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarko-wkretarka-li-ion-18-v-2-baterie
  {"store":"bricomarche","sku":"wiertarko-wkretarka-li-ion-18-v-2-baterie","sourceUrl":"https://www.bricomarche.pl/wiertarko-wkretarka-li-ion-18-v-2-baterie","currency":"PLN","unit":"szt.","value":259,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarko-wkretarka-sieciowa-nutool-nesd280
  {"store":"bricomarche","sku":"wiertarko-wkretarka-sieciowa-nutool-nesd280","sourceUrl":"https://www.bricomarche.pl/wiertarko-wkretarka-sieciowa-nutool-nesd280","currency":"PLN","unit":"szt.","value":129,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarko-wkretarka-tc-cd-18-35-li-solo-einhell
  {"store":"bricomarche","sku":"wiertarko-wkretarka-tc-cd-18-35-li-solo-einhell","sourceUrl":"https://www.bricomarche.pl/wiertarko-wkretarka-tc-cd-18-35-li-solo-einhell","currency":"PLN","unit":"szt.","value":147,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarko-wkretarka-te-cd-18-li-bl-solo-pxc-einhell
  {"store":"bricomarche","sku":"wiertarko-wkretarka-te-cd-18-li-bl-solo-pxc-einhell","sourceUrl":"https://www.bricomarche.pl/wiertarko-wkretarka-te-cd-18-li-bl-solo-pxc-einhell","currency":"PLN","unit":"szt.","value":349,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarko-wkretarka-th-cd-12-2-li-einhell
  {"store":"bricomarche","sku":"wiertarko-wkretarka-th-cd-12-2-li-einhell","sourceUrl":"https://www.bricomarche.pl/wiertarko-wkretarka-th-cd-12-2-li-einhell","currency":"PLN","unit":"szt.","value":189,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarko-wkretarka-udarowa-akumulatorowa-50-nm-18-v-hogert
  {"store":"bricomarche","sku":"wiertarko-wkretarka-udarowa-akumulatorowa-50-nm-18-v-hogert","sourceUrl":"https://www.bricomarche.pl/wiertarko-wkretarka-udarowa-akumulatorowa-50-nm-18-v-hogert","currency":"PLN","unit":"szt.","value":439,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarko-wkretarka-udarowa-gsb-180-li-1x2-0-ah
  {"store":"bricomarche","sku":"wiertarko-wkretarka-udarowa-gsb-180-li-1x2-0-ah","sourceUrl":"https://www.bricomarche.pl/wiertarko-wkretarka-udarowa-gsb-180-li-1x2-0-ah","currency":"PLN","unit":"szt.","value":477,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarko-wkretarka-udarowa-te-cd-18-50-li-i-bl-solo-einhell
  {"store":"bricomarche","sku":"wiertarko-wkretarka-udarowa-te-cd-18-50-li-i-bl-solo-einhell","sourceUrl":"https://www.bricomarche.pl/wiertarko-wkretarka-udarowa-te-cd-18-50-li-i-bl-solo-einhell","currency":"PLN","unit":"szt.","value":319,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertarko-wkretarka-xr-18v
  {"store":"bricomarche","sku":"wiertarko-wkretarka-xr-18v","sourceUrl":"https://www.bricomarche.pl/wiertarko-wkretarka-xr-18v","currency":"PLN","unit":"szt.","value":897,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wiertnica-diamentowa-ze-statywem-2200-w-yato
  {"store":"bricomarche","sku":"wiertnica-diamentowa-ze-statywem-2200-w-yato","sourceUrl":"https://www.bricomarche.pl/wiertnica-diamentowa-ze-statywem-2200-w-yato","currency":"PLN","unit":"szt.","value":739,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wilgotnosciomierz-z-ekranem-lcd-drel
  {"store":"bricomarche","sku":"wilgotnosciomierz-z-ekranem-lcd-drel","sourceUrl":"https://www.bricomarche.pl/wilgotnosciomierz-z-ekranem-lcd-drel","currency":"PLN","unit":"szt.","value":69.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wklad-do-pochlaniacza-wilgoci-tabletka-250-g
  {"store":"bricomarche","sku":"wklad-do-pochlaniacza-wilgoci-tabletka-250-g","sourceUrl":"https://www.bricomarche.pl/wklad-do-pochlaniacza-wilgoci-tabletka-250-g","currency":"PLN","unit":"szt.","value":9.29,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wklad-do-szuflad-azurowy-antracyt
  {"store":"bricomarche","sku":"wklad-do-szuflad-azurowy-antracyt","sourceUrl":"https://www.bricomarche.pl/wklad-do-szuflad-azurowy-antracyt","currency":"PLN","unit":"szt.","value":9.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wklad-do-szuflad-azurowy-szary
  {"store":"bricomarche","sku":"wklad-do-szuflad-azurowy-szary","sourceUrl":"https://www.bricomarche.pl/wklad-do-szuflad-azurowy-szary","currency":"PLN","unit":"szt.","value":9.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wklad-do-szuflad-azurowy-zielony
  {"store":"bricomarche","sku":"wklad-do-szuflad-azurowy-zielony","sourceUrl":"https://www.bricomarche.pl/wklad-do-szuflad-azurowy-zielony","currency":"PLN","unit":"szt.","value":9.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wklad-do-szuflad-pelny-molly-bialy
  {"store":"bricomarche","sku":"wklad-do-szuflad-pelny-molly-bialy","sourceUrl":"https://www.bricomarche.pl/wklad-do-szuflad-pelny-molly-bialy","currency":"PLN","unit":"szt.","value":9.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wklad-do-szuflad-pelny-molly-rozowy
  {"store":"bricomarche","sku":"wklad-do-szuflad-pelny-molly-rozowy","sourceUrl":"https://www.bricomarche.pl/wklad-do-szuflad-pelny-molly-rozowy","currency":"PLN","unit":"szt.","value":8.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wklad-do-szuflad-pelny-molly-szary
  {"store":"bricomarche","sku":"wklad-do-szuflad-pelny-molly-szary","sourceUrl":"https://www.bricomarche.pl/wklad-do-szuflad-pelny-molly-szary","currency":"PLN","unit":"szt.","value":9.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wklad-do-szuflad-pelny-molly-zielony
  {"store":"bricomarche","sku":"wklad-do-szuflad-pelny-molly-zielony","sourceUrl":"https://www.bricomarche.pl/wklad-do-szuflad-pelny-molly-zielony","currency":"PLN","unit":"szt.","value":9.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wklad-do-szuflad-rozsuwany
  {"store":"bricomarche","sku":"wklad-do-szuflad-rozsuwany","sourceUrl":"https://www.bricomarche.pl/wklad-do-szuflad-rozsuwany","currency":"PLN","unit":"szt.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wklad-workowy-do-wiadra-malarskiego-flowliner-5-sztuk-rs
  {"store":"bricomarche","sku":"wklad-workowy-do-wiadra-malarskiego-flowliner-5-sztuk-rs","sourceUrl":"https://www.bricomarche.pl/wklad-workowy-do-wiadra-malarskiego-flowliner-5-sztuk-rs","currency":"PLN","unit":"szt.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wklady-do-kuwety-malarskiej-flowliner-359-x-326-x-112-mm-5-szt-rs
  {"store":"bricomarche","sku":"wklady-do-kuwety-malarskiej-flowliner-359-x-326-x-112-mm-5-szt-rs","sourceUrl":"https://www.bricomarche.pl/wklady-do-kuwety-malarskiej-flowliner-359-x-326-x-112-mm-5-szt-rs","currency":"PLN","unit":"szt.","value":34.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wklady-do-wiadra-malarskiego-flowliner-8-l-5-sztuk-rs
  {"store":"bricomarche","sku":"wklady-do-wiadra-malarskiego-flowliner-8-l-5-sztuk-rs","sourceUrl":"https://www.bricomarche.pl/wklady-do-wiadra-malarskiego-flowliner-8-l-5-sztuk-rs","currency":"PLN","unit":"szt.","value":36.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wkret-uniwersalny-5-x-50-mm-leb-polokragly-pz2-ocynk
  {"store":"bricomarche","sku":"wkret-uniwersalny-5-x-50-mm-leb-polokragly-pz2-ocynk","sourceUrl":"https://www.bricomarche.pl/wkret-uniwersalny-5-x-50-mm-leb-polokragly-pz2-ocynk","currency":"PLN","unit":"opak.","value":4.39,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wkretak-akumulatorowy-3-6-v-lamany-nutool-red
  {"store":"bricomarche","sku":"wkretak-akumulatorowy-3-6-v-lamany-nutool-red","sourceUrl":"https://www.bricomarche.pl/wkretak-akumulatorowy-3-6-v-lamany-nutool-red","currency":"PLN","unit":"szt.","value":79.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wkretak-akumulatorowy-micro-usb-3-6v-li-ion-plastikowe-pudelko-akcesoria-neo
  {"store":"bricomarche","sku":"wkretak-akumulatorowy-micro-usb-3-6v-li-ion-plastikowe-pudelko-akcesoria-neo","sourceUrl":"https://www.bricomarche.pl/wkretak-akumulatorowy-micro-usb-3-6v-li-ion-plastikowe-pudelko-akcesoria-neo","currency":"PLN","unit":"szt.","value":135,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wkretak-akumulatorowy-tc-sd-3-6-li-einhell
  {"store":"bricomarche","sku":"wkretak-akumulatorowy-tc-sd-3-6-li-einhell","sourceUrl":"https://www.bricomarche.pl/wkretak-akumulatorowy-tc-sd-3-6-li-einhell","currency":"PLN","unit":"szt.","value":94.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wkretak-krzyzowy-1000-v-ph0-x-60-mm-topex
  {"store":"bricomarche","sku":"wkretak-krzyzowy-1000-v-ph0-x-60-mm-topex","sourceUrl":"https://www.bricomarche.pl/wkretak-krzyzowy-1000-v-ph0-x-60-mm-topex","currency":"PLN","unit":"szt.","value":9.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wkretak-krzyzowy-1000-v-ph1-x-80-mm-topex
  {"store":"bricomarche","sku":"wkretak-krzyzowy-1000-v-ph1-x-80-mm-topex","sourceUrl":"https://www.bricomarche.pl/wkretak-krzyzowy-1000-v-ph1-x-80-mm-topex","currency":"PLN","unit":"szt.","value":11.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wkretak-krzyzowy-1000-v-ph2-x-100-mm-topex
  {"store":"bricomarche","sku":"wkretak-krzyzowy-1000-v-ph2-x-100-mm-topex","sourceUrl":"https://www.bricomarche.pl/wkretak-krzyzowy-1000-v-ph2-x-100-mm-topex","currency":"PLN","unit":"szt.","value":16.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wkretak-plaski-1000-v-2-5-x-75-mm-crmo-topex
  {"store":"bricomarche","sku":"wkretak-plaski-1000-v-2-5-x-75-mm-crmo-topex","sourceUrl":"https://www.bricomarche.pl/wkretak-plaski-1000-v-2-5-x-75-mm-crmo-topex","currency":"PLN","unit":"szt.","value":9.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wkretak-plaski-1000-v-4-0-x-100-mm-crmo-topex
  {"store":"bricomarche","sku":"wkretak-plaski-1000-v-4-0-x-100-mm-crmo-topex","sourceUrl":"https://www.bricomarche.pl/wkretak-plaski-1000-v-4-0-x-100-mm-crmo-topex","currency":"PLN","unit":"szt.","value":11.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wkretak-plaski-1000-v-5-5-x-125-mm-crmo-topex
  {"store":"bricomarche","sku":"wkretak-plaski-1000-v-5-5-x-125-mm-crmo-topex","sourceUrl":"https://www.bricomarche.pl/wkretak-plaski-1000-v-5-5-x-125-mm-crmo-topex","currency":"PLN","unit":"szt.","value":16.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wkretak-udarowy-z-szescioma-koncowkami-zestaw-7-elementow-condor
  {"store":"bricomarche","sku":"wkretak-udarowy-z-szescioma-koncowkami-zestaw-7-elementow-condor","sourceUrl":"https://www.bricomarche.pl/wkretak-udarowy-z-szescioma-koncowkami-zestaw-7-elementow-condor","currency":"PLN","unit":"szt.","value":44.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wkretaki-1000-v-zestaw-6-sztuk-39d155-topex
  {"store":"bricomarche","sku":"wkretaki-1000-v-zestaw-6-sztuk-39d155-topex","sourceUrl":"https://www.bricomarche.pl/wkretaki-1000-v-zestaw-6-sztuk-39d155-topex","currency":"PLN","unit":"szt.","value":41.99,"fetchedAt":"2027-01-01"},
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
  // source: https://www.bricomarche.pl/wtyczka-przenosna-16-a-380-415-v-ip44-3p-z-elektro
  {"store":"bricomarche","sku":"wtyczka-przenosna-16-a-380-415-v-ip44-3p-z-elektro","sourceUrl":"https://www.bricomarche.pl/wtyczka-przenosna-16-a-380-415-v-ip44-3p-z-elektro","currency":"PLN","unit":"szt.","value":21.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wtyczka-przenosna-16-a-380-415-v-ip44-3p-z-n-elektro
  {"store":"bricomarche","sku":"wtyczka-przenosna-16-a-380-415-v-ip44-3p-z-n-elektro","sourceUrl":"https://www.bricomarche.pl/wtyczka-przenosna-16-a-380-415-v-ip44-3p-z-n-elektro","currency":"PLN","unit":"szt.","value":27.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wtyczka-przenosna-32-a-380-415-v-ip44-3p-z-n-elektro
  {"store":"bricomarche","sku":"wtyczka-przenosna-32-a-380-415-v-ip44-3p-z-n-elektro","sourceUrl":"https://www.bricomarche.pl/wtyczka-przenosna-32-a-380-415-v-ip44-3p-z-n-elektro","currency":"PLN","unit":"szt.","value":36.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wtyczka-silowa-4p-16-a-duwi
  {"store":"bricomarche","sku":"wtyczka-silowa-4p-16-a-duwi","sourceUrl":"https://www.bricomarche.pl/wtyczka-silowa-4p-16-a-duwi","currency":"PLN","unit":"szt.","value":18.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wtyczka-silowa-5p-16-a-duwi
  {"store":"bricomarche","sku":"wtyczka-silowa-5p-16-a-duwi","sourceUrl":"https://www.bricomarche.pl/wtyczka-silowa-5p-16-a-duwi","currency":"PLN","unit":"szt.","value":18.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wtyczka-silowa-5p-32-a-duwi
  {"store":"bricomarche","sku":"wtyczka-silowa-5p-32-a-duwi","sourceUrl":"https://www.bricomarche.pl/wtyczka-silowa-5p-32-a-duwi","currency":"PLN","unit":"szt.","value":25.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wybijak-3-0-mm-neo
  {"store":"bricomarche","sku":"wybijak-3-0-mm-neo","sourceUrl":"https://www.bricomarche.pl/wybijak-3-0-mm-neo","currency":"PLN","unit":"szt.","value":14.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wycinak-otworow-do-glazury-30-110-mm-condor
  {"store":"bricomarche","sku":"wycinak-otworow-do-glazury-30-110-mm-condor","sourceUrl":"https://www.bricomarche.pl/wycinak-otworow-do-glazury-30-110-mm-condor","currency":"PLN","unit":"szt.","value":43.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wycinaki-do-otworow-zakres-3-12-mm-9-sztuk-topex
  {"store":"bricomarche","sku":"wycinaki-do-otworow-zakres-3-12-mm-9-sztuk-topex","sourceUrl":"https://www.bricomarche.pl/wycinaki-do-otworow-zakres-3-12-mm-9-sztuk-topex","currency":"PLN","unit":"szt.","value":52.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wycinarka-otworow-w-glazurze-o-40-100-mm-topex
  {"store":"bricomarche","sku":"wycinarka-otworow-w-glazurze-o-40-100-mm-topex","sourceUrl":"https://www.bricomarche.pl/wycinarka-otworow-w-glazurze-o-40-100-mm-topex","currency":"PLN","unit":"szt.","value":34.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wyciskacz-do-mas-plastycznych-szkieletowy-condor
  {"store":"bricomarche","sku":"wyciskacz-do-mas-plastycznych-szkieletowy-condor","sourceUrl":"https://www.bricomarche.pl/wyciskacz-do-mas-plastycznych-szkieletowy-condor","currency":"PLN","unit":"szt.","value":14.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wyciskacz-do-silikonu
  {"store":"bricomarche","sku":"wyciskacz-do-silikonu","sourceUrl":"https://www.bricomarche.pl/wyciskacz-do-silikonu","currency":"PLN","unit":"szt.","value":9.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wyciskacz-mechaniczny-szkieletowy-kartusz-310-ml-tytan
  {"store":"bricomarche","sku":"wyciskacz-mechaniczny-szkieletowy-kartusz-310-ml-tytan","sourceUrl":"https://www.bricomarche.pl/wyciskacz-mechaniczny-szkieletowy-kartusz-310-ml-tytan","currency":"PLN","unit":"szt.","value":12.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wykretak-do-srub-zestaw-5-sztuk-topex
  {"store":"bricomarche","sku":"wykretak-do-srub-zestaw-5-sztuk-topex","sourceUrl":"https://www.bricomarche.pl/wykretak-do-srub-zestaw-5-sztuk-topex","currency":"PLN","unit":"szt.","value":32.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wykretaki-do-zerwanych-srub-z-wiertlami-pilotujacymi-zestaw-10-sztuk-neo
  {"store":"bricomarche","sku":"wykretaki-do-zerwanych-srub-z-wiertlami-pilotujacymi-zestaw-10-sztuk-neo","sourceUrl":"https://www.bricomarche.pl/wykretaki-do-zerwanych-srub-z-wiertlami-pilotujacymi-zestaw-10-sztuk-neo","currency":"PLN","unit":"szt.","value":92.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wykrywacz-profili-i-przewodow
  {"store":"bricomarche","sku":"wykrywacz-profili-i-przewodow","sourceUrl":"https://www.bricomarche.pl/wykrywacz-profili-i-przewodow","currency":"PLN","unit":"szt.","value":117,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wylacznik-hermetyczny-pojedynczy-wh-1-czarny
  {"store":"bricomarche","sku":"wylacznik-hermetyczny-pojedynczy-wh-1-czarny","sourceUrl":"https://www.bricomarche.pl/wylacznik-hermetyczny-pojedynczy-wh-1-czarny","currency":"PLN","unit":"szt.","value":9.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wylacznik-lancuszkowy-srebrny
  {"store":"bricomarche","sku":"wylacznik-lancuszkowy-srebrny","sourceUrl":"https://www.bricomarche.pl/wylacznik-lancuszkowy-srebrny","currency":"PLN","unit":"szt.","value":8.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wyrzynarka-18-v
  {"store":"bricomarche","sku":"wyrzynarka-18-v","sourceUrl":"https://www.bricomarche.pl/wyrzynarka-18-v","currency":"PLN","unit":"szt.","value":257,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wyrzynarka-18-v-yato
  {"store":"bricomarche","sku":"wyrzynarka-18-v-yato","sourceUrl":"https://www.bricomarche.pl/wyrzynarka-18-v-yato","currency":"PLN","unit":"szt.","value":287,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wyrzynarka-20-v-zestaw-startowy-2-0-ah-kaltmann-titanium
  {"store":"bricomarche","sku":"wyrzynarka-20-v-zestaw-startowy-2-0-ah-kaltmann-titanium","sourceUrl":"https://www.bricomarche.pl/wyrzynarka-20-v-zestaw-startowy-2-0-ah-kaltmann-titanium","currency":"PLN","unit":"szt.","value":399,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wyrzynarka-450-w-0-3000-min-1-graphite
  {"store":"bricomarche","sku":"wyrzynarka-450-w-0-3000-min-1-graphite","sourceUrl":"https://www.bricomarche.pl/wyrzynarka-450-w-0-3000-min-1-graphite","currency":"PLN","unit":"szt.","value":137,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wyrzynarka-500-w-k-w500-kaltmann
  {"store":"bricomarche","sku":"wyrzynarka-500-w-k-w500-kaltmann","sourceUrl":"https://www.bricomarche.pl/wyrzynarka-500-w-k-w500-kaltmann","currency":"PLN","unit":"szt.","value":117,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wyrzynarka-600-w-dedra
  {"store":"bricomarche","sku":"wyrzynarka-600-w-dedra","sourceUrl":"https://www.bricomarche.pl/wyrzynarka-600-w-dedra","currency":"PLN","unit":"szt.","value":239,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wyrzynarka-650w-ilosc-suwow-0-3100-min-1-graphite
  {"store":"bricomarche","sku":"wyrzynarka-650w-ilosc-suwow-0-3100-min-1-graphite","sourceUrl":"https://www.bricomarche.pl/wyrzynarka-650w-ilosc-suwow-0-3100-min-1-graphite","currency":"PLN","unit":"szt.","value":187,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wyrzynarka-710-w-stanley-fatmax
  {"store":"bricomarche","sku":"wyrzynarka-710-w-stanley-fatmax","sourceUrl":"https://www.bricomarche.pl/wyrzynarka-710-w-stanley-fatmax","currency":"PLN","unit":"szt.","value":539,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wyrzynarka-akumulatorowa-20-v-kaltmann-titanium
  {"store":"bricomarche","sku":"wyrzynarka-akumulatorowa-20-v-kaltmann-titanium","sourceUrl":"https://www.bricomarche.pl/wyrzynarka-akumulatorowa-20-v-kaltmann-titanium","currency":"PLN","unit":"szt.","value":257,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wyrzynarka-akumulatorowa-tc-js-18-70-li-2-5-ah-einhell
  {"store":"bricomarche","sku":"wyrzynarka-akumulatorowa-tc-js-18-70-li-2-5-ah-einhell","sourceUrl":"https://www.bricomarche.pl/wyrzynarka-akumulatorowa-tc-js-18-70-li-2-5-ah-einhell","currency":"PLN","unit":"szt.","value":259,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wyrzynarka-akumulatorowa-tc-js-18-li-solo-einhell
  {"store":"bricomarche","sku":"wyrzynarka-akumulatorowa-tc-js-18-li-solo-einhell","sourceUrl":"https://www.bricomarche.pl/wyrzynarka-akumulatorowa-tc-js-18-li-solo-einhell","currency":"PLN","unit":"szt.","value":227,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wyrzynarka-mpk480-480-w-nutool
  {"store":"bricomarche","sku":"wyrzynarka-mpk480-480-w-nutool","sourceUrl":"https://www.bricomarche.pl/wyrzynarka-mpk480-480-w-nutool","currency":"PLN","unit":"szt.","value":159,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wyrzynarka-mpkl750-750-w-nutool
  {"store":"bricomarche","sku":"wyrzynarka-mpkl750-750-w-nutool","sourceUrl":"https://www.bricomarche.pl/wyrzynarka-mpkl750-750-w-nutool","currency":"PLN","unit":"szt.","value":249,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wyrzynarka-n20js-20-v-nutool
  {"store":"bricomarche","sku":"wyrzynarka-n20js-20-v-nutool","sourceUrl":"https://www.bricomarche.pl/wyrzynarka-n20js-20-v-nutool","currency":"PLN","unit":"szt.","value":249,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wyrzynarka-nj450-400-w-nutool
  {"store":"bricomarche","sku":"wyrzynarka-nj450-400-w-nutool","sourceUrl":"https://www.bricomarche.pl/wyrzynarka-nj450-400-w-nutool","currency":"PLN","unit":"szt.","value":139,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wyrzynarka-przewodowa-500-w-t-gst680-bosch
  {"store":"bricomarche","sku":"wyrzynarka-przewodowa-500-w-t-gst680-bosch","sourceUrl":"https://www.bricomarche.pl/wyrzynarka-przewodowa-500-w-t-gst680-bosch","currency":"PLN","unit":"szt.","value":317,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wyrzynarka-pst-650-500-w-bosch
  {"store":"bricomarche","sku":"wyrzynarka-pst-650-500-w-bosch","sourceUrl":"https://www.bricomarche.pl/wyrzynarka-pst-650-500-w-bosch","currency":"PLN","unit":"szt.","value":229,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wyrzynarka-tc-js-60-1-400-w-einhell
  {"store":"bricomarche","sku":"wyrzynarka-tc-js-60-1-400-w-einhell","sourceUrl":"https://www.bricomarche.pl/wyrzynarka-tc-js-60-1-400-w-einhell","currency":"PLN","unit":"szt.","value":159.9,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wyrzynarka-te-js-18-v-li-solo-pxc-einhell
  {"store":"bricomarche","sku":"wyrzynarka-te-js-18-v-li-solo-pxc-einhell","sourceUrl":"https://www.bricomarche.pl/wyrzynarka-te-js-18-v-li-solo-pxc-einhell","currency":"PLN","unit":"szt.","value":299,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/wyrzynarka-th-js-85-einhell
  {"store":"bricomarche","sku":"wyrzynarka-th-js-85-einhell","sourceUrl":"https://www.bricomarche.pl/wyrzynarka-th-js-85-einhell","currency":"PLN","unit":"szt.","value":267,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zaciskarka-do-rur-pex-th-16-26-mm-yato
  {"store":"bricomarche","sku":"zaciskarka-do-rur-pex-th-16-26-mm-yato","sourceUrl":"https://www.bricomarche.pl/zaciskarka-do-rur-pex-th-16-26-mm-yato","currency":"PLN","unit":"szt.","value":249,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zaprawa-klejowa-ff-450-5-kg-sopro
  {"store":"bricomarche","sku":"zaprawa-klejowa-ff-450-5-kg-sopro","sourceUrl":"https://www.bricomarche.pl/zaprawa-klejowa-ff-450-5-kg-sopro","currency":"PLN","unit":"szt.","value":26.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zaprawa-klejowa-uelastyczniona-22-5-kg-atlas
  {"store":"bricomarche","sku":"zaprawa-klejowa-uelastyczniona-22-5-kg-atlas","sourceUrl":"https://www.bricomarche.pl/zaprawa-klejowa-uelastyczniona-22-5-kg-atlas","currency":"PLN","unit":"szt.","value":32.97,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zaprawa-szpachlowa-do-spoinowania-plyt-gk-c-40-5-kg-cekol
  {"store":"bricomarche","sku":"zaprawa-szpachlowa-do-spoinowania-plyt-gk-c-40-5-kg-cekol","sourceUrl":"https://www.bricomarche.pl/zaprawa-szpachlowa-do-spoinowania-plyt-gk-c-40-5-kg-cekol","currency":"PLN","unit":"opak.","value":33.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zarowka-led-amm-e14-g45-4-9w-ww
  {"store":"bricomarche","sku":"zarowka-led-amm-e14-g45-4-9w-ww","sourceUrl":"https://www.bricomarche.pl/zarowka-led-amm-e14-g45-4-9w-ww","currency":"PLN","unit":"szt.","value":4.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zasilacz-led-poweled-p-24-v-30-w
  {"store":"bricomarche","sku":"zasilacz-led-poweled-p-24-v-30-w","sourceUrl":"https://www.bricomarche.pl/zasilacz-led-poweled-p-24-v-30-w","currency":"PLN","unit":"szt.","value":45.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zasilacz-led-poweled-p-24-v-60-w
  {"store":"bricomarche","sku":"zasilacz-led-poweled-p-24-v-60-w","sourceUrl":"https://www.bricomarche.pl/zasilacz-led-poweled-p-24-v-60-w","currency":"PLN","unit":"szt.","value":69.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zaslona-jodelka-140-x-260-cm-bezowa
  {"store":"bricomarche","sku":"zaslona-jodelka-140-x-260-cm-bezowa","sourceUrl":"https://www.bricomarche.pl/zaslona-jodelka-140-x-260-cm-bezowa","currency":"PLN","unit":"szt.","value":39.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zaslona-melanie-140-x-250-cm-przelotki-grafitowy
  {"store":"bricomarche","sku":"zaslona-melanie-140-x-250-cm-przelotki-grafitowy","sourceUrl":"https://www.bricomarche.pl/zaslona-melanie-140-x-250-cm-przelotki-grafitowy","currency":"PLN","unit":"szt.","value":57.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zaslona-velvet-na-kolkach-140-x-260-cm-szary
  {"store":"bricomarche","sku":"zaslona-velvet-na-kolkach-140-x-260-cm-szary","sourceUrl":"https://www.bricomarche.pl/zaslona-velvet-na-kolkach-140-x-260-cm-szary","currency":"PLN","unit":"szt.","value":84.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zaslona-velvet-na-kolkach-140-x-260-cm-zielony
  {"store":"bricomarche","sku":"zaslona-velvet-na-kolkach-140-x-260-cm-zielony","sourceUrl":"https://www.bricomarche.pl/zaslona-velvet-na-kolkach-140-x-260-cm-zielony","currency":"PLN","unit":"szt.","value":84.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zaslona-welwetowa-matylda-140-x-260-cm-braz
  {"store":"bricomarche","sku":"zaslona-welwetowa-matylda-140-x-260-cm-braz","sourceUrl":"https://www.bricomarche.pl/zaslona-welwetowa-matylda-140-x-260-cm-braz","currency":"PLN","unit":"szt.","value":43.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zaslona-z-kolkami-grater-140-x-260-cm-ciemnoszary
  {"store":"bricomarche","sku":"zaslona-z-kolkami-grater-140-x-260-cm-ciemnoszary","sourceUrl":"https://www.bricomarche.pl/zaslona-z-kolkami-grater-140-x-260-cm-ciemnoszary","currency":"PLN","unit":"szt.","value":69.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zaslona-z-kolkami-grater-140-x-260-cm-jasnoszary
  {"store":"bricomarche","sku":"zaslona-z-kolkami-grater-140-x-260-cm-jasnoszary","sourceUrl":"https://www.bricomarche.pl/zaslona-z-kolkami-grater-140-x-260-cm-jasnoszary","currency":"PLN","unit":"szt.","value":69.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zaslona-z-kolkami-grater-140-x-260-cm-taupe
  {"store":"bricomarche","sku":"zaslona-z-kolkami-grater-140-x-260-cm-taupe","sourceUrl":"https://www.bricomarche.pl/zaslona-z-kolkami-grater-140-x-260-cm-taupe","currency":"PLN","unit":"szt.","value":69.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zaslona-z-kolkami-grater-140-x-260-cm-zielony
  {"store":"bricomarche","sku":"zaslona-z-kolkami-grater-140-x-260-cm-zielony","sourceUrl":"https://www.bricomarche.pl/zaslona-z-kolkami-grater-140-x-260-cm-zielony","currency":"PLN","unit":"szt.","value":69.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zaslona-z-kolkami-velvet-140-x-260-cm-bezowa
  {"store":"bricomarche","sku":"zaslona-z-kolkami-velvet-140-x-260-cm-bezowa","sourceUrl":"https://www.bricomarche.pl/zaslona-z-kolkami-velvet-140-x-260-cm-bezowa","currency":"PLN","unit":"szt.","value":84.99,"fetchedAt":"2027-01-01"},
];
const batch4: readonly ShopPrice[] = [
  // source: https://www.bricomarche.pl/zaslona-z-kolkami-velvet-140-x-260-cm-granatowa
  {"store":"bricomarche","sku":"zaslona-z-kolkami-velvet-140-x-260-cm-granatowa","sourceUrl":"https://www.bricomarche.pl/zaslona-z-kolkami-velvet-140-x-260-cm-granatowa","currency":"PLN","unit":"szt.","value":84.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zaslona-z-tasma-velutto-140-x-260-cm-bezowy
  {"store":"bricomarche","sku":"zaslona-z-tasma-velutto-140-x-260-cm-bezowy","sourceUrl":"https://www.bricomarche.pl/zaslona-z-tasma-velutto-140-x-260-cm-bezowy","currency":"PLN","unit":"szt.","value":84.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zaslona-z-tasma-velutto-140-x-260-cm-ciemnoniebieska
  {"store":"bricomarche","sku":"zaslona-z-tasma-velutto-140-x-260-cm-ciemnoniebieska","sourceUrl":"https://www.bricomarche.pl/zaslona-z-tasma-velutto-140-x-260-cm-ciemnoniebieska","currency":"PLN","unit":"szt.","value":84.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zaslona-z-tasma-velutto-140-x-260-cm-zielona
  {"store":"bricomarche","sku":"zaslona-z-tasma-velutto-140-x-260-cm-zielona","sourceUrl":"https://www.bricomarche.pl/zaslona-z-tasma-velutto-140-x-260-cm-zielona","currency":"PLN","unit":"szt.","value":84.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zawor-spustowy-z-przelewem-g5-4-czarny-4
  {"store":"bricomarche","sku":"zawor-spustowy-z-przelewem-g5-4-czarny-4","sourceUrl":"https://www.bricomarche.pl/zawor-spustowy-z-przelewem-g5-4-czarny-4","currency":"PLN","unit":"szt.","value":78.99,"fetchedAt":"2027-01-01"},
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
  // source: https://www.bricomarche.pl/zestaw-bitow-specjalistycznych-imbus-torx-spline-40-elementow-yato
  {"store":"bricomarche","sku":"zestaw-bitow-specjalistycznych-imbus-torx-spline-40-elementow-yato","sourceUrl":"https://www.bricomarche.pl/zestaw-bitow-specjalistycznych-imbus-torx-spline-40-elementow-yato","currency":"PLN","unit":"szt.","value":64.99,"fetchedAt":"2027-01-01"},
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
  // source: https://www.bricomarche.pl/zestaw-kluczy-108-elementow-1-2-1-4-neo
  {"store":"bricomarche","sku":"zestaw-kluczy-108-elementow-1-2-1-4-neo","sourceUrl":"https://www.bricomarche.pl/zestaw-kluczy-108-elementow-1-2-1-4-neo","currency":"PLN","unit":"szt.","value":279,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-kluczy-nasadowych-1-4-1-2-72-szt
  {"store":"bricomarche","sku":"zestaw-kluczy-nasadowych-1-4-1-2-72-szt","sourceUrl":"https://www.bricomarche.pl/zestaw-kluczy-nasadowych-1-4-1-2-72-szt","currency":"PLN","unit":"szt.","value":149,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-kluczy-nasadowych-72-czesci-yt-38782-yato
  {"store":"bricomarche","sku":"zestaw-kluczy-nasadowych-72-czesci-yt-38782-yato","sourceUrl":"https://www.bricomarche.pl/zestaw-kluczy-nasadowych-72-czesci-yt-38782-yato","currency":"PLN","unit":"szt.","value":187,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-kluczy-plasko-oczkowych-crv-12-szt-w-pokrowcu
  {"store":"bricomarche","sku":"zestaw-kluczy-plasko-oczkowych-crv-12-szt-w-pokrowcu","sourceUrl":"https://www.bricomarche.pl/zestaw-kluczy-plasko-oczkowych-crv-12-szt-w-pokrowcu","currency":"PLN","unit":"szt.","value":69.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-lara-szafka-z-umywalka-como-60-szary
  {"store":"bricomarche","sku":"zestaw-lara-szafka-z-umywalka-como-60-szary","sourceUrl":"https://www.bricomarche.pl/zestaw-lara-szafka-z-umywalka-como-60-szary","currency":"PLN","unit":"szt.","value":747,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-narzedzi-w-walizce-80-elementow-einhell
  {"store":"bricomarche","sku":"zestaw-narzedzi-w-walizce-80-elementow-einhell","sourceUrl":"https://www.bricomarche.pl/zestaw-narzedzi-w-walizce-80-elementow-einhell","currency":"PLN","unit":"szt.","value":419,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-narzedziowy-1-2-122-elementow-xxl-yato
  {"store":"bricomarche","sku":"zestaw-narzedziowy-1-2-122-elementow-xxl-yato","sourceUrl":"https://www.bricomarche.pl/zestaw-narzedziowy-1-2-122-elementow-xxl-yato","currency":"PLN","unit":"szt.","value":389,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-narzedziowy-1-2-77-elementy-l-yato
  {"store":"bricomarche","sku":"zestaw-narzedziowy-1-2-77-elementy-l-yato","sourceUrl":"https://www.bricomarche.pl/zestaw-narzedziowy-1-2-77-elementy-l-yato","currency":"PLN","unit":"szt.","value":279,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-narzedziowy-1-2-82-elementy-l-yato
  {"store":"bricomarche","sku":"zestaw-narzedziowy-1-2-82-elementy-l-yato","sourceUrl":"https://www.bricomarche.pl/zestaw-narzedziowy-1-2-82-elementy-l-yato","currency":"PLN","unit":"szt.","value":249,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-narzedziowy-1-4-3-8-92-elementy-yato
  {"store":"bricomarche","sku":"zestaw-narzedziowy-1-4-3-8-92-elementy-yato","sourceUrl":"https://www.bricomarche.pl/zestaw-narzedziowy-1-4-3-8-92-elementy-yato","currency":"PLN","unit":"szt.","value":269,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-natryskowy-uchwyt-punktowy-aton-chrom
  {"store":"bricomarche","sku":"zestaw-natryskowy-uchwyt-punktowy-aton-chrom","sourceUrl":"https://www.bricomarche.pl/zestaw-natryskowy-uchwyt-punktowy-aton-chrom","currency":"PLN","unit":"szt.","value":127,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-podtynkowy-z-miska-wc-mille-c60-system-40-mech-whb316-deska-dur-slim-przycisk-czarny-mat-cersanit
  {"store":"bricomarche","sku":"zestaw-podtynkowy-z-miska-wc-mille-c60-system-40-mech-whb316-deska-dur-slim-przycisk-czarny-mat-cersanit","sourceUrl":"https://www.bricomarche.pl/zestaw-podtynkowy-z-miska-wc-mille-c60-system-40-mech-whb316-deska-dur-slim-przycisk-czarny-mat-cersanit","currency":"PLN","unit":"szt.","value":879,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-pojemnik-800-ml-glowica-dysze-x3-do-pistoletu-do-farb-tc-sy-700-s-2
  {"store":"bricomarche","sku":"zestaw-pojemnik-800-ml-glowica-dysze-x3-do-pistoletu-do-farb-tc-sy-700-s-2","sourceUrl":"https://www.bricomarche.pl/zestaw-pojemnik-800-ml-glowica-dysze-x3-do-pistoletu-do-farb-tc-sy-700-s-2","currency":"PLN","unit":"szt.","value":59.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-sati-cersania-40-biala-dsm-szafka-umywalka
  {"store":"bricomarche","sku":"zestaw-sati-cersania-40-biala-dsm-szafka-umywalka","sourceUrl":"https://www.bricomarche.pl/zestaw-sati-cersania-40-biala-dsm-szafka-umywalka","currency":"PLN","unit":"szt.","value":357,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-sati-cersania-60-biala-dsm-szafka-umyw
  {"store":"bricomarche","sku":"zestaw-sati-cersania-60-biala-dsm-szafka-umyw","sourceUrl":"https://www.bricomarche.pl/zestaw-sati-cersania-60-biala-dsm-szafka-umyw","currency":"PLN","unit":"szt.","value":439,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-sitek-z-korkiem-do-syfonow-umywalkowych
  {"store":"bricomarche","sku":"zestaw-sitek-z-korkiem-do-syfonow-umywalkowych","sourceUrl":"https://www.bricomarche.pl/zestaw-sitek-z-korkiem-do-syfonow-umywalkowych","currency":"PLN","unit":"szt.","value":23.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-startowy-18-v-aku-4-0-ah-z-zasilaczem-einhell
  {"store":"bricomarche","sku":"zestaw-startowy-18-v-aku-4-0-ah-z-zasilaczem-einhell","sourceUrl":"https://www.bricomarche.pl/zestaw-startowy-18-v-aku-4-0-ah-z-zasilaczem-einhell","currency":"PLN","unit":"szt.","value":139,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-startowy-alliance-18-v-bosch
  {"store":"bricomarche","sku":"zestaw-startowy-alliance-18-v-bosch","sourceUrl":"https://www.bricomarche.pl/zestaw-startowy-alliance-18-v-bosch","currency":"PLN","unit":"szt.","value":119,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-startowy-power-x-change-18-v-akumulator-2-x-4-ah-ladowarka-twin-einhell
  {"store":"bricomarche","sku":"zestaw-startowy-power-x-change-18-v-akumulator-2-x-4-ah-ladowarka-twin-einhell","sourceUrl":"https://www.bricomarche.pl/zestaw-startowy-power-x-change-18-v-akumulator-2-x-4-ah-ladowarka-twin-einhell","currency":"PLN","unit":"szt.","value":367,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-startowy-power-x-change-18-v-akumulator-5-2-ah-zasilacz-einhell
  {"store":"bricomarche","sku":"zestaw-startowy-power-x-change-18-v-akumulator-5-2-ah-zasilacz-einhell","sourceUrl":"https://www.bricomarche.pl/zestaw-startowy-power-x-change-18-v-akumulator-5-2-ah-zasilacz-einhell","currency":"PLN","unit":"szt.","value":287,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-startowy-pxc-akumulator-18v-2-5ah-ladowarka
  {"store":"bricomarche","sku":"zestaw-startowy-pxc-akumulator-18v-2-5ah-ladowarka","sourceUrl":"https://www.bricomarche.pl/zestaw-startowy-pxc-akumulator-18v-2-5ah-ladowarka","currency":"PLN","unit":"szt.","value":117,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-stelaz-podtynkowy-z-miska-wc-cersania-c44-system-40-mech-whb414-deska-dur-przycisk-chrom-polysk-mito
  {"store":"bricomarche","sku":"zestaw-stelaz-podtynkowy-z-miska-wc-cersania-c44-system-40-mech-whb414-deska-dur-przycisk-chrom-polysk-mito","sourceUrl":"https://www.bricomarche.pl/zestaw-stelaz-podtynkowy-z-miska-wc-cersania-c44-system-40-mech-whb414-deska-dur-przycisk-chrom-polysk-mito","currency":"PLN","unit":"szt.","value":917,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-stelaz-podtynkowy-z-miska-wc-savio-c46-system-40-mech-whb214-deska-slim-dur-przycisk-chrom-polysk-mito
  {"store":"bricomarche","sku":"zestaw-stelaz-podtynkowy-z-miska-wc-savio-c46-system-40-mech-whb214-deska-slim-dur-przycisk-chrom-polysk-mito","sourceUrl":"https://www.bricomarche.pl/zestaw-stelaz-podtynkowy-z-miska-wc-savio-c46-system-40-mech-whb214-deska-slim-dur-przycisk-chrom-polysk-mito","currency":"PLN","unit":"szt.","value":835,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-szafka-z-umywalka-gaja-d60-bialy-nielakierowany
  {"store":"bricomarche","sku":"zestaw-szafka-z-umywalka-gaja-d60-bialy-nielakierowany","sourceUrl":"https://www.bricomarche.pl/zestaw-szafka-z-umywalka-gaja-d60-bialy-nielakierowany","currency":"PLN","unit":"szt.","value":449,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-szafka-z-umywalka-iga-60-cm-biala
  {"store":"bricomarche","sku":"zestaw-szafka-z-umywalka-iga-60-cm-biala","sourceUrl":"https://www.bricomarche.pl/zestaw-szafka-z-umywalka-iga-60-cm-biala","currency":"PLN","unit":"szt.","value":579,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-venus-szafka-z-umywalka-65-bialy-defra
  {"store":"bricomarche","sku":"zestaw-venus-szafka-z-umywalka-65-bialy-defra","sourceUrl":"https://www.bricomarche.pl/zestaw-venus-szafka-z-umywalka-65-bialy-defra","currency":"PLN","unit":"szt.","value":375,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-wkretarka-latarka-torba-nutool
  {"store":"bricomarche","sku":"zestaw-wkretarka-latarka-torba-nutool","sourceUrl":"https://www.bricomarche.pl/zestaw-wkretarka-latarka-torba-nutool","currency":"PLN","unit":"szt.","value":317,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zestaw-wybijakow-przecinakow-i-punktakow-12-sztuk-neo
  {"store":"bricomarche","sku":"zestaw-wybijakow-przecinakow-i-punktakow-12-sztuk-neo","sourceUrl":"https://www.bricomarche.pl/zestaw-wybijakow-przecinakow-i-punktakow-12-sztuk-neo","currency":"PLN","unit":"szt.","value":107,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zlaczka-compact-2-przewodowa-z-dzwigniami-przezroczysta-bl-5szt
  {"store":"bricomarche","sku":"zlaczka-compact-2-przewodowa-z-dzwigniami-przezroczysta-bl-5szt","sourceUrl":"https://www.bricomarche.pl/zlaczka-compact-2-przewodowa-z-dzwigniami-przezroczysta-bl-5szt","currency":"PLN","unit":"szt.","value":12.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zlaczka-wago-max-2-5-mm2-4-krotna-5-sztuk-czerwony
  {"store":"bricomarche","sku":"zlaczka-wago-max-2-5-mm2-4-krotna-5-sztuk-czerwony","sourceUrl":"https://www.bricomarche.pl/zlaczka-wago-max-2-5-mm2-4-krotna-5-sztuk-czerwony","currency":"PLN","unit":"szt.","value":8.29,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zlaczka-wago-max-4-mm2-z-dzwigniami-przelotowa-5-sztuk
  {"store":"bricomarche","sku":"zlaczka-wago-max-4-mm2-z-dzwigniami-przelotowa-5-sztuk","sourceUrl":"https://www.bricomarche.pl/zlaczka-wago-max-4-mm2-z-dzwigniami-przelotowa-5-sztuk","currency":"PLN","unit":"szt.","value":16.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zszywka-typu-f-14-mm-opakowanie-1000-sztuk-jufisto
  {"store":"bricomarche","sku":"zszywka-typu-f-14-mm-opakowanie-1000-sztuk-jufisto","sourceUrl":"https://www.bricomarche.pl/zszywka-typu-f-14-mm-opakowanie-1000-sztuk-jufisto","currency":"PLN","unit":"opak.","value":4.89,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zszywka-typu-j-10-mm-opakowanie-1000-sztuk-waart
  {"store":"bricomarche","sku":"zszywka-typu-j-10-mm-opakowanie-1000-sztuk-waart","sourceUrl":"https://www.bricomarche.pl/zszywka-typu-j-10-mm-opakowanie-1000-sztuk-waart","currency":"PLN","unit":"opak.","value":5.79,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zszywki-13-mm-rockworth
  {"store":"bricomarche","sku":"zszywki-13-mm-rockworth","sourceUrl":"https://www.bricomarche.pl/zszywki-13-mm-rockworth","currency":"PLN","unit":"opak.","value":14.99,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zszywki-16-mm-rockworth
  {"store":"bricomarche","sku":"zszywki-16-mm-rockworth","sourceUrl":"https://www.bricomarche.pl/zszywki-16-mm-rockworth","currency":"PLN","unit":"opak.","value":16.49,"fetchedAt":"2027-01-01"},
  // source: https://www.bricomarche.pl/zszywki-32-mm-rockworth
  {"store":"bricomarche","sku":"zszywki-32-mm-rockworth","sourceUrl":"https://www.bricomarche.pl/zszywki-32-mm-rockworth","currency":"PLN","unit":"opak.","value":31.99,"fetchedAt":"2027-01-01"},
];
export const SHOP_PRICES: readonly ShopPrice[] = [...batch0, ...batch1, ...batch2, ...batch3, ...batch4];
