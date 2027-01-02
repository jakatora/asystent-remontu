import type { TileGrid } from '@/types/room-designer';
import type { InstallationCard } from './designer-supplies';

type ClinkerPack = InstallationCard & {
  store: 'leroymerlin';
  fromPLN: number;
} & ({ part: 'glue' | 'primer' } | { part: 'grout'; tone: TileGrid['grout']; kg: 2 | 5 });

// Direct chain offers. The lowest amount displayed for home delivery applies
// to the listing alone and must never be treated as the price for a basket.
export const CLINKER_PACKS: readonly ClinkerPack[] = [
  // source: https://www.leroymerlin.pl/produkty/fuga-ceramiczna-atlas-szary-035-2-kg-82616759.html
  {
    sourceUrl: 'https://www.leroymerlin.pl/produkty/fuga-ceramiczna-atlas-szary-035-2-kg-82616759.html',
    store: 'leroymerlin',
    sku: '82616759',
    name: 'Fuga ceramiczna Atlas Szary 035 2 kg',
    image: 'https://media.adeo.com/media/2817976/media.png',
    fetchedAt: '2027-01-02',
    currency: 'PLN',
    unit: 'szt.',
    value: 40.99,
    group: 'supplies',
    section: 'Fugi',
    fromPLN: 59,
    part: 'grout',
    tone: 'grey',
    kg: 2,
  },
  // source: https://www.leroymerlin.pl/produkty/fuga-ceramiczna-atlas-szary-035-5-kg-82616792.html
  {
    sourceUrl: 'https://www.leroymerlin.pl/produkty/fuga-ceramiczna-atlas-szary-035-5-kg-82616792.html',
    store: 'leroymerlin',
    sku: '82616792',
    name: 'Fuga ceramiczna Atlas Szary 035 5 kg',
    image: 'https://media.adeo.com/media/2817466/media.png',
    fetchedAt: '2027-01-02',
    currency: 'PLN',
    unit: 'szt.',
    value: 81.49,
    group: 'supplies',
    section: 'Fugi',
    fromPLN: 59,
    part: 'grout',
    tone: 'grey',
    kg: 5,
  },
  // source: https://www.leroymerlin.pl/produkty/klej-do-klinkieru-flexo-25-kg-ultrament-43954400.html
  {
    sourceUrl: 'https://www.leroymerlin.pl/produkty/klej-do-klinkieru-flexo-25-kg-ultrament-43954400.html',
    store: 'leroymerlin',
    sku: '43954400',
    name: 'Klej do klinkieru FLEXO 25 kg ULTRAMENT',
    image: 'https://media.adeo.com/media/2771164/media.png',
    fetchedAt: '2027-01-02',
    currency: 'PLN',
    unit: 'szt.',
    value: 74.49,
    group: 'supplies',
    section: 'Kleje, fugi i kliny',
    fromPLN: 14.99,
    part: 'glue',
  },
  // source: https://www.leroymerlin.pl/produkty/fuga-ceramiczna-atlas-grafitowy-037-2-kg-82616761.html
  {
    sourceUrl: 'https://www.leroymerlin.pl/produkty/fuga-ceramiczna-atlas-grafitowy-037-2-kg-82616761.html',
    store: 'leroymerlin',
    sku: '82616761',
    name: 'Fuga ceramiczna Atlas Grafitowy 037 2 kg',
    image: 'https://media.adeo.com/media/2817484/media.png',
    fetchedAt: '2027-01-02',
    currency: 'PLN',
    unit: 'szt.',
    value: 40.99,
    group: 'supplies',
    section: 'Fugi',
    fromPLN: 8.99,
    part: 'grout',
    tone: 'graphite',
    kg: 2,
  },
  // source: https://www.leroymerlin.pl/produkty/fuga-ceramiczna-atlas-jasnobezowy-019-2-kg-82616751.html
  {
    sourceUrl: 'https://www.leroymerlin.pl/produkty/fuga-ceramiczna-atlas-jasnobezowy-019-2-kg-82616751.html',
    store: 'leroymerlin',
    sku: '82616751',
    name: 'Fuga ceramiczna Atlas Jasnobeżowy 019 2 kg',
    image: 'https://media.adeo.com/media/2818237/media.png',
    fetchedAt: '2027-01-02',
    currency: 'PLN',
    unit: 'szt.',
    value: 40.99,
    group: 'supplies',
    section: 'Fugi',
    fromPLN: 8.99,
    part: 'grout',
    tone: 'sand',
    kg: 2,
  },
  // source: https://www.leroymerlin.pl/produkty/fuga-ceramiczna-atlas-jasnobezowy-019-5-kg-82616787.html
  {
    sourceUrl: 'https://www.leroymerlin.pl/produkty/fuga-ceramiczna-atlas-jasnobezowy-019-5-kg-82616787.html',
    store: 'leroymerlin',
    sku: '82616787',
    name: 'Fuga ceramiczna Atlas Jasnobeżowy 019 5 kg',
    image: 'https://media.adeo.com/media/2822057/media.png',
    fetchedAt: '2027-01-02',
    currency: 'PLN',
    unit: 'szt.',
    value: 81.49,
    group: 'supplies',
    section: 'Fugi',
    fromPLN: 8.99,
    part: 'grout',
    tone: 'sand',
    kg: 5,
  },
  // source: https://www.leroymerlin.pl/produkty/fuga-ceramiczna-atlas-bialy-001-5-kg-82616785.html
  {
    sourceUrl: 'https://www.leroymerlin.pl/produkty/fuga-ceramiczna-atlas-bialy-001-5-kg-82616785.html',
    store: 'leroymerlin',
    sku: '82616785',
    name: 'Fuga ceramiczna Atlas Biały 001 5 kg',
    image: 'https://media.adeo.com/media/2820648/media.png',
    fetchedAt: '2027-01-02',
    currency: 'PLN',
    unit: 'szt.',
    value: 81.49,
    group: 'supplies',
    section: 'Fugi',
    fromPLN: 14.99,
    part: 'grout',
    tone: 'light',
    kg: 5,
  },
  // source: https://www.leroymerlin.pl/produkty/fuga-ceramiczna-atlas-bialy-001-2-kg-82616749.html
  {
    sourceUrl: 'https://www.leroymerlin.pl/produkty/fuga-ceramiczna-atlas-bialy-001-2-kg-82616749.html',
    store: 'leroymerlin',
    sku: '82616749',
    name: 'Fuga ceramiczna Atlas Biały 001 2 kg',
    image: 'https://media.adeo.com/media/2821322/media.png',
    fetchedAt: '2027-01-02',
    currency: 'PLN',
    unit: 'szt.',
    value: 40.99,
    group: 'supplies',
    section: 'Fugi',
    fromPLN: 59,
    part: 'grout',
    tone: 'light',
    kg: 2,
  },
  // source: https://www.leroymerlin.pl/produkty/fuga-ceramiczna-atlas-grafitowy-037-5-kg-82616794.html
  {
    sourceUrl: 'https://www.leroymerlin.pl/produkty/fuga-ceramiczna-atlas-grafitowy-037-5-kg-82616794.html',
    store: 'leroymerlin',
    sku: '82616794',
    name: 'Fuga ceramiczna Atlas Grafitowy 037 5 kg',
    image: 'https://media.adeo.com/media/2821371/media.png',
    fetchedAt: '2027-01-02',
    currency: 'PLN',
    unit: 'szt.',
    value: 81.49,
    group: 'supplies',
    section: 'Fugi',
    fromPLN: 14.99,
    part: 'grout',
    tone: 'graphite',
    kg: 5,
  },
  // source: https://www.leroymerlin.pl/produkty/grunt-gleboko-penetrujacy-uni-grunt-5l-atlas-40515811.html
  {
    sourceUrl:
      'https://www.leroymerlin.pl/produkty/grunt-gleboko-penetrujacy-uni-grunt-5l-atlas-40515811.html',
    store: 'leroymerlin',
    sku: '40515811',
    name: 'Grunt Głęboko Penetrujący Uni-Grunt 5 l Atlas',
    image: 'https://media.adeo.com/media/4789467/media.png',
    fetchedAt: '2027-01-02',
    currency: 'PLN',
    unit: 'szt.',
    value: 42.49,
    group: 'supplies',
    section: 'Grunty',
    fromPLN: 59,
    part: 'primer',
  },
];

// 2027-01-02. Width, length, thickness, pack and category verified in each
// Merkury Market specification. Some product titles omit the last digit.
export const CLINKER_THICKNESS_MM: ReadonlyMap<string, number> = new Map([
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-alaska-rustykalna-24-56-5,5816.html
  ['5816', 6.5],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-rustykalna-colorado-24-56-5,5818.html
  ['5818', 6.5],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-rustykalna-dakota-24-56-5,5819.html
  ['5819', 6.5],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-rustykalna-montana-24-56-5,5820.html
  ['5820', 6.5],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-rustykjalna-nevada-24-56-5,5821.html
  ['5821', 6.5],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-atakama-rustykalna-24-56-5,5823.html
  ['5823', 6.5],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-country-wisnia-gladka-24-56-5,5825.html
  ['5825', 6.5],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-rustykalna-country-wisnia-24-56-5,5826.html
  ['5826', 6.5],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-rustykalna-rot-24-56-5,5844.html
  ['5844', 6.5],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-cieniowana-rustykalna-rot-24-56-5,5845.html
  ['5845', 6.5],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-gladka-burgund-24-56-5,5852.html
  ['5852', 6.5],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-cieniowana-gladka-burgund-24-56-5,5853.html
  ['5853', 6.5],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-rustykalna-burgund-24-56-5,5854.html
  ['5854', 6.5],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-cieniowana-rustykalna-burgund-24-56,5855.html
  ['5855', 6.5],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-gladka-braz-24-56-5,5874.html
  ['5874', 6.5],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-rustyklana-braz-24-56-5,5875.html
  ['5875', 6.5],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-szkliwiona-miodowa-24-56-5,5885.html
  ['5885', 6.5],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-szkliwiona-wisniowa-24-56-5,5889.html
  ['5889', 6.5],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-szkliwiona-brazowa-24-56-5,5893.html
  ['5893', 6.5],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-loft-brick-cardamom-245658,9962.html
  ['9962', 8],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-loft-brick-chili-245658,9963.html
  ['9963', 8],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-loft-brick-curry-245658,9964.html
  ['9964', 8],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-loft-brick-masala-245658,9965.html
  ['9965', 8],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-loft-brick-pepper-245658,9966.html
  ['9966', 8],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-loft-brick-salt-245658,9967.html
  ['9967', 8],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-retro-brick-cardamom-245658,9968.html
  ['9968', 8],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-retro-brick-chili-245658,9969.html
  ['9969', 8],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-retro-brick-curry-245658,9970.html
  ['9970', 8],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-retro-brick-masala-245658,9971.html
  ['9971', 8],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-retro-brick-pepper-245658,9972.html
  ['9972', 8],
  // source: https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-retro-brick-salt-245658,9973.html
  ['9973', 8],
]);
