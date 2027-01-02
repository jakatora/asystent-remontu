import { MATCHED_CARDS } from '@/data/designer-compared';
import { SHOP_PRICES } from '@/data/designer-shop-prices';
import { validGtin } from './product-barcode';

// One closed retail container, reviewed against both shop cards. The shop labels
// 'szt.' and 'opak.' are NOT interchangeable outside this exact list of pairs.
// Keep weight and volume distinct. The offers still use each shop's own unit.
const reviewed: readonly [string, string, string][] = [
  // source: https://www.bricomarche.pl/farba-emulsyjna-eko-biala-10-l-sniezka
  // source: https://www.castorama.pl/farba-akrylowa-sniezka-eko-biala-10-l/5903973005797_CAPL.prd
  ['5903973005797', 'farba-emulsyjna-eko-biala-10-l-sniezka', '10 l'],
  // source: https://www.bricomarche.pl/farba-lateksowa-easycare-plamoodporna-nieskazitelna-biel-9-l-dulux
  // source: https://www.castorama.pl/farba-plamoodporna-dulux-easycare-nieskazitelna-biel-9-l/5904078198759_CAPL.prd
  ['5904078198759', 'farba-lateksowa-easycare-plamoodporna-nieskazitelna-biel-9-l-dulux', '9 l'],
  // source: https://www.bricomarche.pl/farba-emulsyjna-ultra-matt-lateksowa-biala-10-l-magnat
  // source: https://www.castorama.pl/farba-magnat-ultra-matt-snieznobiala-10-l/5903973142867_CAPL.prd
  ['5903973142867', 'farba-emulsyjna-ultra-matt-lateksowa-biala-10-l-magnat', '10 l'],
  // source: https://www.bricomarche.pl/szybkoschnaca-emulsja-gruntujaca-uni-grunt-1-kg-atlas
  // source: https://www.castorama.pl/grunt-gleboko-penetrujacy-atlas-uni-grunt-1-kg/5905400520019_CAPL.prd
  ['5905400520019', 'szybkoschnaca-emulsja-gruntujaca-uni-grunt-1-kg-atlas', '1 kg'],
  // source: https://www.bricomarche.pl/gruntownik-10-kg-atlas
  // source: https://www.castorama.pl/gruntownik-atlas-10-kg/5905400193756_CAPL.prd
  ['5905400193756', 'gruntownik-10-kg-atlas', '10 kg'],
  // source: https://www.bricomarche.pl/srodek-gruntujacy-do-betonu-betokontakt-1-kg-knauf
  // source: https://www.castorama.pl/srodek-gruntujacy-knauf-betokontakt-1-kg/4006379075980_CAPL.prd
  ['4006379075980', 'srodek-gruntujacy-do-betonu-betokontakt-1-kg-knauf', '1 kg'],
  // source: https://www.bricomarche.pl/grunt-nkp-5-kg-atlas
  // source: https://www.castorama.pl/grunt-atlas-nkp-5-kg/5905400606621_CAPL.prd
  ['5905400606621', 'grunt-nkp-5-kg-atlas', '5 kg'],
  // source: https://www.bricomarche.pl/silikon-sanitarny-bialy-280-ml-soudal
  // source: https://www.castorama.pl/silikon-sanitarny-soudal-280-ml-bialy/5411183157064_CAPL.prd
  ['5411183157064', 'silikon-sanitarny-bialy-280-ml-soudal', '280 ml'],
  // source: https://www.bricomarche.pl/silikon-sanitarny-bezbarwny-280-ml-soudal
  // source: https://www.castorama.pl/silikon-sanitarny-soudal-280-ml-bezbarwny/5411183157576_CAPL.prd
  ['5411183157576', 'silikon-sanitarny-bezbarwny-280-ml-soudal', '280 ml'],
  // source: https://www.bricomarche.pl/silikon-sanitarny-extra-bialy-280-ml
  // source: https://www.castorama.pl/silikon-sanitarny-soudal-extra-bialy-280-ml/5411183157279_CAPL.prd
  ['5411183157279', 'silikon-sanitarny-extra-bialy-280-ml', '280 ml'],
  // source: https://www.bricomarche.pl/silikon-sanitarny-idealna-lazienka-280-ml-bialy-tytan-professional
  // source: https://www.castorama.pl/silikon-sanitarny-tytan-idealna-lazienka-bialy-280-ml/5902120186365_CAPL.prd
  ['5902120186365', 'silikon-sanitarny-idealna-lazienka-280-ml-bialy-tytan-professional', '280 ml'],
  // source: https://www.bricomarche.pl/silikon-sanitarny-silton-s-000-transparentny-280-ml-atlas
  // source: https://www.castorama.pl/silikon-atlas-000-transparentny-280-ml/5905400279160_CAPL.prd
  ['5905400279160', 'silikon-sanitarny-silton-s-000-transparentny-280-ml-atlas', '280 ml'],
  // source: https://www.bricomarche.pl/silikon-sanitarny-silton-s-001-bialy-280-ml-atlas
  // source: https://www.castorama.pl/silikon-atlas-001-bialy-280-ml/5905400277227_CAPL.prd
  ['5905400277227', 'silikon-sanitarny-silton-s-001-bialy-280-ml-atlas', '280 ml'],
  // source: https://www.bricomarche.pl/silikon-sanitarny-silton-s-019-jasnobezowy-280-ml-atlas
  // source: https://www.castorama.pl/silikon-atlas-019-jasny-bez-280-ml/5905400277203_CAPL.prd
  ['5905400277203', 'silikon-sanitarny-silton-s-019-jasnobezowy-280-ml-atlas', '280 ml'],
  // source: https://www.bricomarche.pl/silikon-sanitarny-silton-s-020-bezowy-280-ml-atlas
  // source: https://www.castorama.pl/silikon-atlas-020-bez-280-ml/5905400277197_CAPL.prd
  ['5905400277197', 'silikon-sanitarny-silton-s-020-bezowy-280-ml-atlas', '280 ml'],
  // source: https://www.bricomarche.pl/silikon-sanitarny-silton-s-022-orzechowy-280-ml-atlas
  // source: https://www.castorama.pl/silikon-atlas-022-orzechowy-280-ml/5905400277180_CAPL.prd
  ['5905400277180', 'silikon-sanitarny-silton-s-022-orzechowy-280-ml-atlas', '280 ml'],
  // source: https://www.bricomarche.pl/silikon-sanitarny-silton-s-023-brazowy-280-ml-atlas
  // source: https://www.castorama.pl/silikon-atlas-023-braz-280-ml/5905400277173_CAPL.prd
  ['5905400277173', 'silikon-sanitarny-silton-s-023-brazowy-280-ml-atlas', '280 ml'],
  // source: https://www.bricomarche.pl/folia-w-plynie-szybkoschnaca-2-kg-atlas
  // source: https://www.castorama.pl/folia-w-plynie-atlas-szybkoschnaca-2-kg/5905400514483_CAPL.prd
  ['5905400514483', 'folia-w-plynie-szybkoschnaca-2-kg-atlas', '2 kg'],
  // source: https://www.bricomarche.pl/szklo-wodne-sodowe-0-5-l-tworzywo-dragon
  // source: https://www.castorama.pl/szklo-wodne-sodowe-dragon-r-145-0-5-l/5903649001726_CAPL.prd
  ['5903649001726', 'szklo-wodne-sodowe-0-5-l-tworzywo-dragon', '0,5 l'],
  // source: https://www.bricomarche.pl/folia-w-plynie-szybkoschnaca-5-kg-atlas
  // source: https://www.castorama.pl/folia-w-plynie-atlas-szybkoschnaca-5-kg/5905400514490_CAPL.prd
  ['5905400514490', 'folia-w-plynie-szybkoschnaca-5-kg-atlas', '5 kg'],
  // source: https://www.bricomarche.pl/folia-w-plynie-szybkoschnaca-15-kg-atlas
  // source: https://www.castorama.pl/folia-w-plynie-atlas-szybkoschnaca-15-kg/5905400514506_CAPL.prd
  ['5905400514506', 'folia-w-plynie-szybkoschnaca-15-kg-atlas', '15 kg'],
  // source: https://www.bricomarche.pl/folia-w-plynie-ceresit-cl-51-2-kg
  // source: https://www.castorama.pl/folia-izolacyjna-w-plynie-ceresit-cl-51-2-kg/5900089142033_CAPL.prd
  ['5900089142033', 'folia-w-plynie-ceresit-cl-51-2-kg', '2 kg'],
  // source: https://www.bricomarche.pl/folia-w-plynie-ceresit-cl-51-5-kg
  // source: https://www.castorama.pl/folia-izolacyjna-w-plynie-ceresit-cl-51-5-kg/5900089151042_CAPL.prd
  ['5900089151042', 'folia-w-plynie-ceresit-cl-51-5-kg', '5 kg'],
  // source: https://www.bricomarche.pl/folia-w-plynie-ceresit-cl-51-15-kg
  // source: https://www.castorama.pl/folia-izolacyjna-w-plynie-ceresit-cl-51-15-kg/5900089151172_CAPL.prd
  ['5900089151172', 'folia-w-plynie-ceresit-cl-51-15-kg', '15 kg'],
  // source: https://www.bricomarche.pl/farba-dulux-easycare-kuchnia-i-lazienka-biala-2-5-l
  // source: https://www.castorama.pl/farba-dulux-easycare-kuchnia-i-lazienka-bialy-2-5-l/5904078199794_CAPL.prd
  ['5904078199794', 'farba-dulux-easycare-kuchnia-i-lazienka-biala-2-5-l', '2,5 l'],
  // source: https://www.bricomarche.pl/farba-dulux-easycare-kuchnia-i-lazienka-finska-sauna-2-5-l
  // source: https://www.castorama.pl/farba-dulux-easycare-kuchnia-i-lazienka-finska-sauna-2-5-l/5904078199909_CAPL.prd
  ['5904078199909', 'farba-dulux-easycare-kuchnia-i-lazienka-finska-sauna-2-5-l', '2,5 l'],
  // source: https://www.bricomarche.pl/farba-dulux-easycare-kuchnia-i-lazienka-biala-1-l
  // source: https://www.castorama.pl/farba-dulux-easycare-kuchnia-i-lazienka-bialy-mat-1-l/5904078199268_CAPL.prd
  ['5904078199268', 'farba-dulux-easycare-kuchnia-i-lazienka-biala-1-l', '1 l'],
  // source: https://www.bricomarche.pl/farba-dulux-easycare-kuchnia-i-lazienka-biala-5-l
  // source: https://www.castorama.pl/farba-dulux-easycare-kuchnia-i-lazienka-bialy-5-l/5904078199275_CAPL.prd
  ['5904078199275', 'farba-dulux-easycare-kuchnia-i-lazienka-biala-5-l', '5 l'],
  // source: https://www.bricomarche.pl/srodek-gruntujacy-universalgrund-5-l-knauf
  // source: https://www.castorama.pl/grunt-uniwersalny-knauf-5-l/5901793357737_CAPL.prd
  ['5901793357737', 'srodek-gruntujacy-universalgrund-5-l-knauf', '5 l'],
  // source: https://www.bricomarche.pl/warstwa-sczepna-na-trudne-podloza-grunto-plast-5-kg-atlas
  // source: https://www.castorama.pl/grunto-plast-atlas-warstwa-sczepna-5-kg/5905400008050_CAPL.prd
  ['5905400008050', 'warstwa-sczepna-na-trudne-podloza-grunto-plast-5-kg-atlas', '5 kg'],
  // source: https://www.bricomarche.pl/farba-gruntujaca-nobikor-popielaty-0-5-l-nobiles
  // source: https://www.castorama.pl/farba-nobiles-nobikor-popielata-0-5-l/5904078069042_CAPL.prd
  ['5904078069042', 'farba-gruntujaca-nobikor-popielaty-0-5-l-nobiles', '0,5 l'],
  // source: https://www.bricomarche.pl/masa-szpachlowa-knauf-uniflott-5-kg-2
  // source: https://www.castorama.pl/masa-szpachlowa-knauf-uniflott-5-kg/4003982557568_CAPL.prd
  ['4003982557568', 'masa-szpachlowa-knauf-uniflott-5-kg-2', '5 kg'],
  // source: https://www.bricomarche.pl/gotowa-masa-szpachlowa-super-finish-28-kg-knauf
  // source: https://www.castorama.pl/gotowa-masa-szpachlowa-knauf-super-finish-28-kg/5901793357935_CAPL.prd
  ['5901793357935', 'gotowa-masa-szpachlowa-super-finish-28-kg-knauf', '28 kg'],
  // source: https://www.bricomarche.pl/zaprawa-szpachlowa-do-spoinowania-plyt-gk-c-40-5-kg-cekol
  // source: https://www.castorama.pl/zaprawa-szpachlowa-do-spoinowania-plyt-gk-cekol-c-40-5-kg/5906474400054_CAPL.prd
  ['5906474400054', 'zaprawa-szpachlowa-do-spoinowania-plyt-gk-c-40-5-kg-cekol', '5 kg'],
  // source: https://www.bricomarche.pl/uszczelniacz-do-zamkow-paneli-clic-protect-125-ml
  // source: https://www.castorama.pl/uszczelniacz-click-protect-125-ml/3549210024071_CAPL.prd
  ['3549210024071', 'uszczelniacz-do-zamkow-paneli-clic-protect-125-ml', '125 ml'],
];
const containers = new Map<string, { cast: string; brico: string; content: string }>();
{
  const cast = new Map(MATCHED_CARDS.map((row) => [row.sku, row]));
  const brico = new Map(SHOP_PRICES.map((row) => [row.sku, row]));
  for (const [ean, slug, content] of reviewed) {
    const c = cast.get(ean),
      b = brico.get(slug);
    if (
      !validGtin(ean) ||
      !c ||
      !b ||
      c.unit !== 'szt.' ||
      b.unit !== 'opak.' ||
      c.currency !== 'PLN' ||
      b.currency !== 'PLN'
    )
      continue;
    containers.set(ean, { cast: c.sourceUrl, brico: b.sourceUrl, content });
  }
}

type RetailUnit = { url: string; name: string; unit: string; ean?: string };

// An EAN or a number in a title alone cannot establish one-to-one equivalence.
// A new size, multipack, conflicting code or replacement SKU needs a fresh review.
function oneContainer(name: string, content: string) {
  const amounts = name.match(/\d+(?:[,.]\d+)?\s*(?:kg|mg|g|ml|l)\b/gi);
  return (
    amounts?.length === 1 &&
    amounts[0] === content &&
    !/(?:\d\s*[x×*+]|[x×*+]\s*\d|\b(?:zestaw|komplet|pakiet|dwupak|multipak|gratis|szt|opak)\b|\d[ -]*pak\b)/i.test(
      name
    )
  );
}
export function sameContainer(a: RetailUnit, b: RetailUnit) {
  if (!a.ean || a.ean !== b.ean) return;
  const row = containers.get(a.ean);
  if (!row) return;
  const [box, piece] = a.url === row.brico ? [a, b] : [b, a];
  if (
    box.url !== row.brico ||
    piece.url !== row.cast ||
    box.unit !== 'opak.' ||
    piece.unit !== 'szt.' ||
    !oneContainer(box.name, row.content) ||
    !oneContainer(piece.name, row.content)
  )
    return;
  return row.content;
}
