import type { PartialFixtureCard } from './fixture-products';
import type { FinishProduct } from './finish-catalog';

export const departments = {
  tiles: 'Płytki',
  paint: 'Farby',
  floors: 'Podłogi',
  walls: 'Ściany',
  bath: 'Łazienka',
  kitchen: 'Kuchnia',
  furniture: 'Meble',
  lighting: 'Oświetlenie',
  tools: 'Narzędzia',
  supplies: 'Montaż i chemia',
  systems: 'Instalacje',
  decor: 'Dekoracje',
  joinery: 'Drzwi i okna',
  other: 'Pozostałe',
} as const;
export type Department = keyof typeof departments;
type Section = readonly [Department, string];

// Match the shop's path, not words in the title. A cutter, a spacer and a box of
// ceramic tiles can all have "płytki" on their labels but go into different lists.
const sections: readonly [RegExp, ...Section][] = [
  [/\/(pedzle-|walki$|wiaderka-|zestawy-malarskie|uchwyty-i-kije|pistolety-agregaty)/, 'tools', 'Malowanie'],
  [/\/(maszynki-|narzedzia-do-fugowania|pace-zebate)/, 'tools', 'Układanie płytek'],
  [/\/(wiertarki|mlotowiertarki|wkretarki|wiertarko-|zakretarki)/, 'tools', 'Wiertarki i wkrętarki'],
  [/\/(akcesoria-do-wiertarek|akcesoria-do-wkretarek|akumulatory-do-)/, 'tools', 'Osprzęt'],
  [/\/(mieszarki|sprzet-i-narzedzia-budowlane)/, 'tools', 'Zaprawy i gładzie'],
  [/\/(szlifierki|wyrzynarki|pily-i-)/, 'tools', 'Cięcie i szlifowanie'],
  [/\/narzedzia-pomiarowe/, 'tools', 'Pomiary'],
  [/\/narzedzia-reczne\//, 'tools', 'Ręczne'],
  [/\/(warsztat|elektronarzedzia)\//, 'tools', 'Warsztat'],
  [/\/(kleje-do-plytek|fugi|krzyzyki-|srodki-do-czyszczenia)/, 'supplies', 'Kleje, fugi i kliny'],
  [/\/(silikony|hydroizolacja|pianki-montazowe)/, 'supplies', 'Uszczelnianie'],
  [/\/(grunty|gipsy|tynki|wylewki)/, 'supplies', 'Grunty i zaprawy'],
  [/\/(folie|tasmy)/, 'supplies', 'Folie i taśmy'],
  [/\/artykuly-metalowe\//, 'supplies', 'Mocowania'],
  [/\/budowanie\//, 'supplies', 'Materiały budowlane'],
  [/\/(kamien-dekoracyjny|dekory-scienne|plytki-klinkierowe)/, 'walls', 'Kamień i dekory'],
  [/\/stopnice-/, 'floors', 'Stopnice i cokoły'],
  [/\/plytki-i-gresy\//, 'tiles', 'Sprawdź przeznaczenie'],
  [/\/farby-/, 'paint', 'Pozostałe farby'],
  [/\/oswietlenie\/zarowki/, 'lighting', 'Żarówki'],
  [/\/(kinkiety|oswietlenie-lazienkowe|oswietlenie-podszafkowe)/, 'lighting', 'Ścienne i meblowe'],
  [/\/(lampy-stolowe|lampy-biurowe|lampy-podlogowe)/, 'lighting', 'Stojące'],
  [/\/oswietlenie-led/, 'lighting', 'LED'],
  [/\/oswietlenie\//, 'lighting', 'Sufitowe'],
  [/\/(listwy-|elementy-do-listew)/, 'floors', 'Listwy'],
  [/\/(podklady-podlogowe|panele-podlogowe\/akcesoria-)/, 'floors', 'Podkłady i montaż'],
  [/\/panele-podlogowe\//, 'floors', 'Panele'],
  [/\/tapety$/, 'walls', 'Tapety'],
  [/\/(lamele-scienne|panele-scienne)/, 'walls', 'Lamele i panele'],
  [/\/baterie-lazienkowe\//, 'bath', 'Baterie'],
  [/\/prysznice\//, 'bath', 'Prysznice'],
  [/\/wanny\//, 'bath', 'Wanny'],
  [/\/wc[,%-]/, 'bath', 'Toalety'],
  [/\/umywalki-lazienkowe\//, 'bath', 'Umywalki'],
  [/\/meble-lazienkowe\//, 'bath', 'Szafki i blaty'],
  [/\/lustra-do-lazienki\//, 'bath', 'Lustra'],
  [/\/lazienka-i-kuchnia\//, 'bath', 'Akcesoria'],
  [/\/kuchnia\/baterie-kuchenne\//, 'kitchen', 'Baterie kuchenne'],
  [/\/kuchnia\/okapy-akcesoria\//, 'kitchen', 'Okapy i filtry'],
  [/\/kuchnia\/meble-kuchenne\/blaty/, 'kitchen', 'Blaty'],
  [/\/kuchnia\/meble-kuchenne\//, 'kitchen', 'Szafki'],
  [/\/kuchnia\//, 'kitchen', 'Akcesoria'],
  [/\/blaty\//, 'kitchen', 'Blaty'],
  [/\/meble-i-dodatki\//, 'furniture', 'Pozostałe meble'],
  [/\/dekoracje-okienne\//, 'decor', 'Okna'],
  [/\/dywany-i-wykladziny\//, 'decor', 'Dywany i wykładziny'],
  [/\/dekoracje-wnetrz\//, 'decor', 'Dodatki'],
  [/\/osprzet-elektryczny\/gniazda\//, 'systems', 'Gniazdka'],
  [/\/osprzet-elektryczny\/ramki\//, 'systems', 'Ramki elektryczne'],
  [/\/osprzet-elektryczny\/wlaczniki/, 'systems', 'Włączniki'],
  [/\/elektryka\//, 'systems', 'Elektryka'],
  [/\/hydraulika\//, 'systems', 'Hydraulika'],
  [/\/ogrzewanie\//, 'systems', 'Ogrzewanie'],
  [/\/ogrzewanie-i-wentylacja\//, 'systems', 'Wentylacja'],
  [/\/stolarka\//, 'joinery', 'Akcesoria i pozostałe'],
];
const furniture: Partial<Record<PartialFixtureCard['kind'], Section>> = {
  bathtub: ['bath', 'Wanny'],
  shower: ['bath', 'Prysznice'],
  toilet: ['bath', 'Toalety'],
  washbasin: ['bath', 'Umywalki'],
  washer: ['bath', 'Pralki'],
  'towel-radiator': ['bath', 'Grzejniki'],
  mirror: ['bath', 'Lustra'],
  stove: ['kitchen', 'Kuchenki'],
  fridge: ['kitchen', 'AGD'],
  'range-hood': ['kitchen', 'AGD'],
  sink: ['kitchen', 'Zlewy'],
  'kitchen-counter': ['kitchen', 'Blaty'],
  'floor-lamp': ['lighting', 'Stojące'],
  'ceiling-lamp': ['lighting', 'Sufitowe'],
  'ceiling-light-point': ['lighting', 'Sufitowe'],
  'wall-light-point': ['lighting', 'Ścienne i meblowe'],
  radiator: ['systems', 'Ogrzewanie'],
  'wall-radiator': ['systems', 'Ogrzewanie'],
  outlet: ['systems', 'Elektryka'],
  'light-switch': ['systems', 'Elektryka'],
  rug: ['decor', 'Dywany i wykładziny'],
  plant: ['decor', 'Dodatki'],
  partition: ['other', 'Ścianki'],
  'wall-tv': ['other', 'Telewizory'],
  bed: ['furniture', 'Łóżka'],
  nightstand: ['furniture', 'Szafki nocne'],
  desk: ['furniture', 'Biurka'],
  'coffee-table': ['furniture', 'Stoliki'],
  'dining-table': ['furniture', 'Stoły'],
  chair: ['furniture', 'Krzesła'],
  'office-chair': ['furniture', 'Krzesła'],
  armchair: ['furniture', 'Fotele'],
  sofa: ['furniture', 'Sofy'],
  dresser: ['furniture', 'Komody'],
  wardrobe: ['furniture', 'Szafy'],
  'tv-stand': ['furniture', 'Szafki RTV'],
  shelf: ['furniture', 'Regały'],
};
export function sectionFor(path: string, finish?: FinishProduct, model?: PartialFixtureCard): Section {
  if (finish) {
    switch (finish.category) {
      case 'plytki-scienne':
      case 'plytki-podlogowe':
        return [
          'tiles',
          finish.appliesTo === 'both'
            ? 'Podłoga i ściany'
            : finish.appliesTo === 'floor'
              ? 'Tylko podłoga'
              : 'Tylko ściany',
        ];
      case 'podlogi':
        return ['floors', 'Panele'];
      case 'farby':
        return ['paint', finish.dryOnly ? 'Do suchych wnętrz' : 'Farby do wnętrz'];
      case 'tapety':
        return ['walls', 'Tapety'];
      case 'panele-scienne':
        return ['walls', 'Lamele i panele'];
    }
  }
  if (model) {
    if (model.vanity) return ['bath','Szafki z umywalką'];
    if (model.cabinet)
      return [
        'kitchen',
        model.cabinet === 'lower' ? 'Szafki dolne' : model.cabinet === 'upper' ? 'Szafki wiszące' : 'Słupki',
      ];
    return furniture[model.kind] ?? ['furniture', 'Pozostałe meble'];
  }
  for (const [pattern, group, label] of sections) if (pattern.test(path)) return [group, label];
  return ['other', 'Pozostałe'];
}
