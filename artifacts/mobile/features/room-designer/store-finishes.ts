import type { RoomTile } from '@/types/room-designer';
import type { FinishProduct } from './finish-catalog';

export const stores = {
  castorama: 'Castorama',
  leroymerlin: 'Leroy Merlin',
  merkurymarket: 'Merkury Market',
  bricomarche: 'Bricomarché',
} as const;
export type Store = keyof typeof stores;
export function storeFor(url?: string): Store | undefined {
  return (Object.keys(stores) as Store[]).find(
    (shop) => url?.startsWith('https://www.' + shop + '.pl/') && !url.includes('/search')
  );
}
export function storeLabel(url?: string) {
  const key = storeFor(url);
  return key ? stores[key] : undefined;
}

const base: FinishProduct = {
  id: '',
  namePl: '',
  category: 'plytki-podlogowe',
  appliesTo: 'both',
  color: '#242427',
  colorFamily: 'ciemny',
  formatLabel: '60×60',
  tileWM: 0.6,
  tileHM: 0.6,
  surface: 'polysk',
  look: 'gladka',
  floorFinish: 'tiles',
  wallFinish: 'tiles',
  packageM2: 1.44,
  priceKind: 'sprawdz',
  wasteRatio: 0.1,
  sourceUrl: '',
  fetchedAt: '2027-01-01',
  shops: [],
  notesPl: '4 szt. w paczce. Cena zależy od sklepu.',
};

export const STORE_FINISHES: FinishProduct[] = [
  // source: https://www.merkurymarket.pl/produkt/gres-solace-black-high-glossy-rekt-6060,151995.html
  {
    ...base,
    id: 'solace-black-60',
    namePl: 'Gres Solace Black High Glossy 60×60',
    look: 'marmur',
    color: '#252526',
    sourceUrl: 'https://www.merkurymarket.pl/produkt/gres-solace-black-high-glossy-rekt-6060,151995.html',
    image:
      'https://www.merkurymarket.pl/gfx/merkurymarket/_thumbs/sklep_oferta/151995/gres_solace_black_high_glossy_rekt_6060_v1,a4p0v5ebqFTw4Yiqmplna7Jqi3x4mp2m-jpg.webp',
    priceKind: 'zweryfikowana',
    pricePerM2: 109,
    packagePricePLN: 156.96,
    notesPl: 'Merkury Market · 3513539 · cena z 01.01.2027.',
  },
  // source: https://www.bricomarche.pl/gres-szkliwiony-toronto-super-black-60-x-60-cm-egen
  {
    ...base,
    id: 'brico-toronto-60',
    namePl: 'Gres Egen Toronto Super Black 60×60',
    color: '#161619',
    sourceUrl: 'https://www.bricomarche.pl/gres-szkliwiony-toronto-super-black-60-x-60-cm-egen',
    image:
      'https://api.bricomarche.pl/api/images/gallery_545_400/thumbnails/images/58/587576/gres-szkliwiony-toronto-super-black-60-x-60-cm-egen-339006.jpg',
    notesPl: 'Bricomarché · EAN 5901750709920 · 4 szt. w paczce.',
  },
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-toronto-super-black-60x60-egen-82800797.html
  {
    ...base,
    id: 'leroy-toronto-60',
    namePl: 'Gres Egen Toronto Super Black 60×60',
    color: '#161619',
    appliesTo: 'floor',
    wallFinish: undefined,
    sourceUrl: 'https://www.leroymerlin.pl/produkty/gres-szkliwiony-toronto-super-black-60x60-egen-82800797.html',
    image: 'https://media.adeo.com/media/2832795/media.png',
    notesPl: 'Leroy Merlin · 82800797 · 4 szt. w paczce.',
  },
  // source: https://www.leroymerlin.pl/produkty/gres-szkliwiony-monolook-black-lappato-59-8x59-8-cersanit-95501262.html
  {
    ...base,
    id: 'leroy-monolook-598',
    namePl: 'Gres Monolook Black Lappato Cersanit',
    appliesTo: 'floor',
    wallFinish: undefined,
    formatLabel: '59,8×59,8',
    tileWM: 0.598,
    tileHM: 0.598,
    packageM2: 1.07,
    sourceUrl:
      'https://www.leroymerlin.pl/produkty/gres-szkliwiony-monolook-black-lappato-59-8x59-8-cersanit-95501262.html',
    image: 'https://media.adeo.com/media/4742967/media.png',
    notesPl: 'Leroy Merlin · 95501262 · 3 szt. w paczce.',
  },
  // source: https://www.bricomarche.pl/gres-szkliwiony-marton-gris-60-x-60-cm-egen
  {
    ...base,
    id: 'brico-marton-gris',
    namePl: 'Gres Marton Gris Egen 60×60',
    colorFamily: 'szary',
    color: '#9F9995',
    look: 'kamien',
    surface: 'struktura',
    sourceUrl: 'https://www.bricomarche.pl/gres-szkliwiony-marton-gris-60-x-60-cm-egen',
    image:
      'https://api.bricomarche.pl/api/images/gallery_545_400/thumbnails/images/11/1130657/gres-szkliwiony-marton-gris-60-x-60-cm-egen-702897.jpg',
    notesPl: 'Bricomarché · EAN 5901750723216 · 4 szt. w paczce.',
  },
  // source: https://www.bricomarche.pl/gres-szkliwiony-blonze-grey-60-x-60-cm-egen
  {
    ...base,
    id: 'brico-blonze-grey',
    namePl: 'Gres Blonze Grey Egen 60×60',
    colorFamily: 'szary',
    color: '#B3ACAA',
    look: 'gladka',
    surface: 'polysk',
    appliesTo: 'floor',
    wallFinish: undefined,
    sourceUrl: 'https://www.bricomarche.pl/gres-szkliwiony-blonze-grey-60-x-60-cm-egen',
    image:
      'https://api.bricomarche.pl/api/images/gallery_545_400/thumbnails/images/17/178687/gres-szkliwiony-blonze-grey-60-x-60-cm-egen-191814.jpg',
    notesPl: 'Bricomarché · EAN 5901750709791 · 4 szt. w paczce.',
  },
  // source: https://www.bricomarche.pl/gres-szkliwiony-tweed-grey-60-x-60-cm-egen
  {
    ...base,
    id: 'brico-tweed-grey',
    namePl: 'Gres Tweed Grey Egen 60×60',
    colorFamily: 'szary',
    color: '#89898B',
    look: 'gladka',
    surface: 'polysk',
    packageM2: 1.41,
    sourceUrl: 'https://www.bricomarche.pl/gres-szkliwiony-tweed-grey-60-x-60-cm-egen',
    image:
      'https://api.bricomarche.pl/api/images/gallery_545_400/thumbnails/images/55/550162/gres-szkliwiony-tweed-grey-60-x-60-cm-egen-198793.jpg',
    notesPl: 'Bricomarché · EAN 8680506091836 · 4 szt. w paczce.',
  },
  // source: https://www.bricomarche.pl/gres-szkliwiony-avorio-bianco-60-x-60-cm-polysk-prime-ceramics
  {
    ...base,
    id: 'brico-avorio-bianco',
    namePl: 'Gres Avorio Bianco Prime Ceramics 60×60',
    colorFamily: 'bez',
    color: '#D8CBB7',
    look: 'marmur',
    surface: 'polysk',
    sourceUrl: 'https://www.bricomarche.pl/gres-szkliwiony-avorio-bianco-60-x-60-cm-polysk-prime-ceramics',
    image:
      'https://api.bricomarche.pl/api/images/gallery_545_400/thumbnails/images/11/1118751/gres-szkliwiony-avorio-bianco-60-x-60-cm-polysk-prime-ceramics-659901.jpg',
    notesPl: 'Bricomarché · EAN 5908235906096 · 4 szt. w paczce.',
  },
  // source: https://www.castorama.pl/gres-galactic-ceramstic-60-x-60-cm-black-1-44-m2/5907180101051_CAPL.prd
  {
    ...base,
    id: 'galactic-black-60',
    namePl: 'Gres Galactic Ceramstic czarny 60×60',
    color: '#2E3034',
    look: 'kamien',
    sourceUrl: 'https://www.castorama.pl/gres-galactic-ceramstic-60-x-60-cm-black-1-44-m2/5907180101051_CAPL.prd',
    image:
      'https://media2.castorama.pl/is/image/CastoramaPL/gres-galactic-ceramstic-60-x-60-cm-czarny-1-44-m2~5907180101051_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600',
    priceKind: 'zweryfikowana',
    pricePerM2: 128,
    packagePricePLN: 184.32,
    notesPl: 'Castorama · 4 szt. w paczce · cena z 01.01.2027.',
  },
];

export function asFinish(tile?: RoomTile): FinishProduct | undefined {
  if (!tile) return undefined;
  return {
    ...base,
    id: tile.id,
    namePl: tile.name,
    image: tile.image,
    sourceUrl: tile.url,
    packageM2: tile.packageM2,
    formatLabel: tile.widthCm + '×' + tile.heightCm,
    tileWM: tile.widthCm / 100,
    tileHM: tile.heightCm / 100,
    color: tile.color,
    surface: 'mat',
    fetchedAt: tile.checkedOn ?? '',
    priceKind: tile.packagePricePLN != null ? 'zweryfikowana' : 'sprawdz',
    packagePricePLN: tile.packagePricePLN,
    notesPl: (storeLabel(tile.url) ?? '') + (tile.checkedOn ? ' · Parametry z karty produktu.' : ' · Parametry podane przez użytkownika.'),
  };
}
