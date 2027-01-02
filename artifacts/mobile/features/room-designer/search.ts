// Keep the same tokens in the bundled catalogue and the server-side product index.
const originalForms: Record<string, string> = {
  plytka: 'plytka',
  plytki: 'plytka',
  plytek: 'plytka',
  plytke: 'plytka',
  kafel: 'plytka',
  kafelki: 'plytka',
  kafelka: 'plytka',
  kafelkami: 'plytka',
  kafle: 'plytka',
  kafelkow: 'plytka',
  tiles: 'plytka',
  black: 'czarn',
  nero: 'czarn',
  czern: 'czarn',
  biel: 'bial',
  white: 'bial',
  bianco: 'bial',
  gris: 'szar',
  grey: 'szar',
  gray: 'szar',
  grafit: 'grafit',
  anthracite: 'antracyt',
  antracytowy: 'antracyt',
  marble: 'marmur',
  beige: 'bez',
  wood: 'drewno',
  oak: 'dab',
  glossy: 'polysk',
  poler: 'polysk',
  matowy: 'mat',
  matowa: 'mat',
  matowe: 'mat',
  matt: 'mat',
  matte: 'mat',
  polerowany: 'polysk',
  polerowana: 'polysk',
  blyszczacy: 'polysk',
  blyszczaca: 'polysk',
  sciana: 'scien',
  sciany: 'scien',
  scienne: 'scien',
  scienna: 'scien',
  scienny: 'scien',
  podloga: 'podlog',
  podloge: 'podlog',
  podlogowa: 'podlog',
  podlogowe: 'podlog',
  podlogowy: 'podlog',
  pedzle: 'pedzel',
  pedzli: 'pedzel',
  pedzelek: 'pedzel',
  walki: 'walek',
  farby: 'farba',
  panele: 'panel',
  brico: 'bricomarche',
  mercury: 'merkury',
};
const forms: Record<string, string> = {
  ...originalForms,
  scian: 'scien',
  sciane: 'scien',
  podlogi: 'podlog',
  paneli: 'panel',
  panelami: 'panel',
  fototapety: 'fototapeta',
  fototapet: 'fototapeta',
  fototapete: 'fototapeta',
  tapety: 'tapeta',
  tapet: 'tapeta',
  tapete: 'tapeta',
  tapetami: 'tapeta',
  farbe: 'farba',
  farb: 'farba',
  winylowe: 'winylowy',
  winylowych: 'winylowy',
  laminowane: 'laminowany',
  krzesla: 'krzeslo',
  szafy: 'szafa',
  szafki: 'szafka',
  sofy: 'sofa',
  kabiny: 'kabina',
  prysznicowe: 'prysznicowa',
  umywalki: 'umywalka',
  wanny: 'wanna',
  kabine: 'kabina',
  prysznicowych: 'prysznicowa',
  biurka: 'biurko',
  fotele: 'fotel',
  lozka: 'lozko',
  stoly: 'stol',
  lustra: 'lustro',
  baterie: 'bateria',
  lampy: 'lampa',
  lampki: 'lampka',
  plafony: 'plafon',
  lampe: 'lampa',
  zyrandole: 'zyrandol',
  plafonu: 'plafon',
  kinkiety: 'kinkiet',
  wiszace: 'wiszaca',
  wiszacy: 'wiszaca',
  wiszacych: 'wiszaca',
  stojace: 'stojaca',
  stojacy: 'stojaca',
  sufitowe: 'sufitowa',
  lazienkowe: 'lazienkowa',
  lazienkowy: 'lazienkowa',
  podszafkowe: 'podszafkowa',
  przecinarki: 'przecinarka',
  przyssawki: 'przyssawka',
  silikony: 'silikon',
  brodziki: 'brodzik',
  podklady: 'podklad',
  listwy: 'listwa',
  drzwiami: 'drzwi',
  wiertarki: 'wiertarka',
  wkretarki: 'wkretarka',
  mlotowiertarki: 'mlotowiertarka',
  wiertla: 'wiertlo',
  poziomnica: 'poziomica',
  poziomnice: 'poziomica',
  poziomice: 'poziomica',
  szpachle: 'szpachla',
  pace: 'paca',
  mlotki: 'mlotek',
  tasmy: 'tasma',
  zarowki: 'zarowka',
  zaslony: 'zaslona',
  rolety: 'roleta',
  zaslone: 'zaslona',
  dywany: 'dywan',
  fugi: 'fuga',
  kleje: 'klej',
  kable: 'kabel',
  gniazdka: 'gniazdko',
  stelaze: 'stelaz',
  materace: 'materac',
  syfony: 'syfon',
  polki: 'polka',
  blaty: 'blat',
};
// Only accept a complete product label here. Leave sizes, colours and numbers
// in product titles intact. A store name can appear on either side of the label.
const shopName = '(?:brico(?:march[eé])?|castorama|leroy(?:\\s*merlin)?|merkury(?:\\s*market)?)';
const labelQuery = new RegExp(
  '^(' + shopName + '\\s+)?(?:(?:ean|gtin)(?:-?13)?|sku|(?:kod|nr|numer)(?:\\s+(?:produktu|sklepu|artyku[łl]u|karty))?)?[ :\\t]*(\\d\\s*\\d{6}\\s*\\d{6}|\\d{6,14})(\\s+' + shopName + ')?$', 'i'
);
function referenceQuery(input: string) {
  if (input.length > 95 || !/\d{6}/.test(input)) return input;
  const m = input.trim().match(labelQuery);
  return m ? (m[1] ?? '') + m[2].replace(/\s/g, '') + (m[3] ?? '') : input;
}

export function searchTerms(value: string) {
  return termsForIndex(value, false);
}
// The first production index kept some Polish inflections and units intact.
export function termsForIndex(value: string, original: boolean) {
  const aliases = original ? originalForms : forms;
  let clean = referenceQuery(value)
    .toLowerCase()
    .replace(/ł/g, 'l')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/(\d)\s*[×x]\s*(?=\d)/g, '$1x')
    .replace(/(\d),(?=\d)/g, '$1.');
  if (!original) clean = clean.replace(/(\d)\s*(?:litr(?:y|ow)?|l)\b/g, '$1 l');
  const words = clean.match(/\d+(?:\.\d+)?x\d+(?:\.\d+)?|[a-z0-9]+(?:\.[0-9]+)?/g) ?? [];
  return [
    ...new Set(
      words
        .filter((t) => !['do', 'w', 'na', 'z', 'i', 'cm'].includes(t))
        .map((word) =>
          Object.prototype.hasOwnProperty.call(aliases, word)
            ? aliases[word]
            : word
                .replace(
                  /^(czarn|bial|szar|zielon|niebiesk|czerwon|brazow|bezow|granatow)(?:a|e|i|y|ej|ych|ego|ym|u|ie)$/,
                  '$1'
                )
                .replace(/^bezow$/, 'bez')
        )
    ),
  ];
}

export function productTerms(value: string) {
  const terms = searchTerms(value.replace(/(\d{1,3})\s*\/\s*(?=\d{1,3}(?:[.,]\d+)?(?:\s|$))/g, '$1x'));
  if (terms.some((t) => ['gres', 'glazura', 'terakota', 'mozaika'].includes(t))) terms.push('plytka');
  return terms;
}

// Avoid offering heating mats, tile-cutters and rugs as tile finishes.
export function isTileTitle(value: string) {
  const words = productTerms(value);
  if (!words.includes('plytka')) return false;
  const names = ['gres', 'glazura', 'terakota', 'mozaika', 'plytka'];
  const position = words.findIndex((t) => names.includes(t));
  if (position > 3 || position < 0) return false;
  // "Płytka" is also a switch plate, a hardware part or the adjective "shallow".
  // A tile motif in the name of wallpaper or a decal does not change the product.
  if (
    words.some(
      (w) =>
        /^(?:stopnic|podstopnic|parapet|cokol|cokoly|palisad|koron[ay]$|krzesl|gniazdko|koncentrat|podklad$|czyszcz|nablyszcz|myjac|pilnik|tynk|kominek|stolek|stol$|szafka|haczy|zaslon|maskujac|dystrybucj|filcu|rosliny$)/.test(w) ||
        /^(spluk|perforowan|naprawcz|montazow|zawias|oczkow|kolczast|wzmacniaj|odgalezn|przycisk|wlacznik|wylacznik|lacznik|kotw|spink|zaczep|blokad)/.test(
          w
        ) ||
        /^(mocujac|filtruj|drukowan|elektron|zaworow|sterujac|prowadzac|sciern|plaskownik|karabincz|szamot|grill|palenisk|patelni|miseczk)/.test(
          w
        ) ||
        /^(fototapet|tapet|naklej|wiert|dluto|szpachl|zacier|przycin|polerka|szczotk|bitow|wiesz|sznur|magnetycz|rolet|parasol|namiot)/.test(
          w
        )
    )
  )
    return false;
  return !words.some((t) =>
    [
      'farba',
      'filcowa',
      'fotel',
      'lozko',
      'stolik',
      'obraz',
      'mural',
      'grunt',
      'lampa',
      'tasma',
      'ekran',
      'frez',
      'obcegi',
      'korek',
      'folia',
      'pasta',
      'maszynka',
      'parawan',
      'pilka',
      'wycinak',
      'szyna',
      'wiertarka',
      'polka',
      'garnek',
      'hak',
      'lustro',
      'wkret',
      'sruba',
      'klej',
      'odplyw',
      'fuga',
      'zestaw',
      'przecinarka',
      'wiertlo',
      'otwornica',
      'tarcza',
      'marker',
      'mata',
      'chodnik',
      'naklejki',
      'dywan',
      'klipsy',
      'listwa',
      'profil',
      'pila',
      'krzyzyki',
      'czyszczenia',
      'mycia',
      'srodek',
      'impregnat',
      'wspornik',
      'system',
      'klin',
      'kliny',
      'szablon',
      'noz',
      'gabka',
      'usuwania',
      'zmywacz',
      'przyssawka',
      'uchwyt',
      'ramka',
      'szlifierka',
      'narzedzie',
      'wklad',
      'ciecia',
      'szczypce',
      'podnosniki',
      'doniczka',
      'donica',
      'talerz',
      'misa',
      'podstawka',
      'odwodnienie',
      'poziomowania',
      'uchwyty',
      'sznurek',
      'silikon',
      'urzadzenie',
      'obrobki',
      'obrzeze',
      'platforma',
      'puszka',
    ].includes(t)
  );
}
/** Only suggest a ceramic tile take-off (including grout) with positive material cues.
 * The broader store search can still return vinyl and peel-and-stick floor coverings. */
export function ceramicCandidate(value: string) {
  if (!isTileTitle(value)) return false;
  const words = productTerms(value);
  if (
    words.some((w) =>
      /^(?:samoprzylep|winyl|dywan|drenaz|taras|elewacyj|garaz|gumow|puzzl|akacj|drewnian|kompozyt|poliuretan|filcow|plastik|piankow|przyklejan|lustrzan|bitum|trawnik|wykladzin|podkladk|panel|odklej|szklarn|balkonow|nakladk)/.test(
        w
      )
    )
  )
    return false;
  if (
    words.some((w) =>
      [
        'wpc',
        'pvc',
        'spc',
        'pcv',
        'pet',
        'peel',
        'klik',
        'eva',
        'pc',
        'puzzle',
        'stal',
        'stali',
        'plaskie',
        'basen',
        'podest',
      ].includes(w)
    )
  )
    return false;
  // Terakota is also a colour name. Avoid accepting e.g. a balcony screen or plant pot.
  return (
    words.some(
      (w) =>
        [
          'gres',
          'gresu',
          'glazura',
          'mozaika',
          'zellige',
          'gresowa',
          'gresowe',
          'klinkierowa',
          'kamienna',
          'granitowa',
          'mozaikowa',
          'marmurowa',
          'cementowe',
          'ceglopodobna',
        ].includes(w) || /^(ceramiczn|porcelanow|meksykansk)/.test(w)
    ) ||
    (words[0] === 'terakota' && words.some((w) => /\d/.test(w))) ||
    (words.includes('plytka') &&
      (words.includes('scien') || words.includes('podlog')) &&
      words.some((w) => /\d/.test(w)))
  );
}
// Include both unit spellings only for values explicitly listed by the retailer.
export function lightKeywords(light?: {form:string;lumens?:number;kelvin?:number;ip?:string}) {
  if(!light)return '';
  const shape=light.form==='floor'?'lampa podłogowa stojąca':light.form==='pendant'?'lampa wisząca sufitowa':'lampa sufitowa';
  return [shape, light.ip, light.ip?.replace(/^IP/,'IP '),
    light.kelvin && light.kelvin+'K '+light.kelvin+' K',
    light.lumens && light.lumens+'lm '+light.lumens+' lm'].filter(Boolean).join(' ');
}

export function reversedTileSize(query: readonly string[]) {
  if (!query.some((q) => /^\d+(?:\.\d+)?x\d+(?:\.\d+)?$/.test(q)) ||
      !query.some((q) => ['plytka','gres','glazura','mozaika','terakota'].includes(q))) return;
  const size = query.find((q) => /^\d+(?:\.\d+)?x\d+(?:\.\d+)?$/.test(q))!;
  const reverse = size.split('x').reverse().join('x');
  return size !== reverse ? { size, reverse } : undefined;
}

export function matchesTerms(terms: readonly string[], query: readonly string[]) {
  return query.every((q) =>
    terms.some((word) => word === q || (q.length >= 3 && !/\d/.test(q) && word.startsWith(q))) ||
    (q.includes('x') && terms.includes('plytka') && reversedTileSize(query)?.size === q &&
      terms.includes(q.split('x').reverse().join('x')))
  );
}
