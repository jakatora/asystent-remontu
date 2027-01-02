import { finishTileCharge, type TileCharge } from './tile-delivery';
import { asFinish, STORE_FINISHES, storeLabel, storeFor, type Store } from './store-finishes';
import { productTerms, searchTerms } from './search';
import { finishQuery } from './finish-properties';
import { tileRequest } from './tile-query';
import type { FloorFinish, RoomDesign, WallFinish, WallId } from '@/types/room-designer';
import type { ShopPrice } from '@/types/domain';
import { withRetailTiles, priorTileVersions } from './retail-tiles';
import { BRICO_ARCHIVED } from '@/data/designer-brico-review';
import { labelFinish, reviewFinish } from './pack-labels';
import { retailSurfaces } from './retail-surfaces';
import { allowsLinerio } from './linerio-placement';
import { SLAT_PANELS, type SlatPlan } from './slat-panels';
import { clinkerCard } from './clinker';
import { gypsumCard, GYPSUM_TILES } from './gypsum';
import { EXTRA_FINISH_CATALOG } from './finish-catalog-extra';

export type FinishCategory = 'plytki-podlogowe' | 'plytki-scienne' | 'podlogi' | 'farby' | 'panele-scienne' | 'tapety';
export type FinishSurface = 'mat' | 'polysk' | 'struktura' | 'satyna' | 'inna';
export type FinishLook = 'marmur' | 'beton' | 'kamien' | 'drewno' | 'cegielka' | 'mozaika' | 'gladka';
export type ColorFamily = 'jasny' | 'bez' | 'szary' | 'ciemny' | 'kolor';
export type PriceKind = 'zweryfikowana' | 'orientacyjna' | 'sprawdz';

export interface FinishProduct {
  readonly id: string;
  readonly image?: string;
  readonly namePl: string;
  readonly category: FinishCategory;
  readonly appliesTo: 'floor' | 'wall' | 'both';
  readonly color: string;
  readonly colorFamily: ColorFamily;
  readonly formatLabel: string;
  readonly formatNote?: string;
  readonly tileWM: number;
  readonly tileHM: number;
  readonly surface: FinishSurface;
  readonly surfaceDetail?: string;
  readonly look: FinishLook;
  readonly floorFinish?: FloorFinish;
  readonly wallFinish?: WallFinish;
  readonly packageM2: number;
  readonly piecesPerPack?: number;
  readonly tileEan?: string;
  readonly packEan?: string;
  readonly otherEan?: string;
  /** Product code printed by the merchant, independent of the card's URL. */
  readonly tileArticle?: string;
  readonly packagePricePLN?: number;
  readonly pricePerM2?: number;
  readonly priceKind: PriceKind;
  readonly wasteRatio: number;
  readonly coverageM2PerLiter?: number;
  readonly coats?: number;
  readonly ceiling?: boolean;
  readonly paintSeries?: string;
  readonly paintShade?: string;
  readonly canLiters?: number;
  readonly soldByPiece?: boolean;
  readonly roll?: { widthM: number; lengthM: number; repeatCm: number; shiftCm: number };
  readonly sourceUrl: string;
  readonly fetchedAt: string;
  readonly shops: readonly ShopPrice[];
  readonly notesPl: string;
  readonly dryOnly?: boolean;
  readonly searchKeywords?: string;
}

const D = '2026-12-29';

function castorama(url: string, pricePLN?: number): ShopPrice {
  return { shop: 'castorama', pricePLN, url, verifiedAt: D };
}

function leroySearch(query: string): ShopPrice {
  return {
    shop: 'leroyMerlin',
    url: `https://www.leroymerlin.pl/search?q=${encodeURIComponent(query)}`,
    verifiedAt: D,
  };
}

const BASE_FINISH_CATALOG: readonly FinishProduct[] = [
  {
    id: 'maldo-anthracite-60',
    namePl: 'Gres Maldo 60×60 antracyt mat',
    category: 'plytki-podlogowe',
    appliesTo: 'both',
    color: '#3F4650',
    colorFamily: 'ciemny',
    formatLabel: '60×60',
    tileWM: 0.6,
    tileHM: 0.6,
    surface: 'mat',
    look: 'beton',
    floorFinish: 'tiles',
    wallFinish: 'tiles',
    packageM2: 1.44,
    packagePricePLN: 84.93,
    pricePerM2: 58.98,
    priceKind: 'zweryfikowana',
    wasteRatio: 0.1,
    sourceUrl: 'https://www.castorama.pl/gres-maldo-opp-60-x-60-cm-anthracite-1-44-m2/5063022655943_CAPL.prd',
    image: 'https://media2.castorama.pl/is/image/CastoramaPL/gres-maldo-opp-60-x-60-cm-anthracite-1-44-m2~5063022655943_37c_pl_cp?%24MOB_PREV%24=&%24height=600&%24width=600',
    fetchedAt: D,
    shops: [
      castorama('https://www.castorama.pl/gres-maldo-opp-60-x-60-cm-anthracite-1-44-m2/5063022655943_CAPL.prd', 84.93),
      leroySearch('gres antracyt 60x60'),
    ],
    notesPl: 'Cena Castorama z karty produktu, 29.12.2026. Opakowanie 1,44 m².',
  },
  {
    id: 'kronos-anthracite-60',
    namePl: 'Gres Kronos 60×60 antracyt mat',
    category: 'plytki-podlogowe',
    appliesTo: 'both',
    color: '#4B5563',
    colorFamily: 'ciemny',
    formatLabel: '60×60',
    tileWM: 0.6,
    tileHM: 0.6,
    surface: 'mat',
    look: 'kamien',
    floorFinish: 'tiles',
    wallFinish: 'tiles',
    packageM2: 1.8,
    packagePricePLN: 111.56,
    pricePerM2: 61.98,
    priceKind: 'zweryfikowana',
    wasteRatio: 0.1,
    sourceUrl:
      'https://www.castorama.pl/gres-mrozoodporny-szkliwiony-kronos-60-x-60-cm-antracyt-1-8-m2/5059340818658_CAPL.prd',
    fetchedAt: D,
    shops: [
      castorama(
        'https://www.castorama.pl/gres-mrozoodporny-szkliwiony-kronos-60-x-60-cm-antracyt-1-8-m2/5059340818658_CAPL.prd',
        111.56
      ),
      leroySearch('gres antracyt 60x60'),
    ],
    notesPl: 'Cena Castorama z karty produktu, 29.12.2026. Opakowanie 1,8 m².',
  },
  {
    id: 'livourne-black-60',
    image:
      'https://media2.castorama.pl/is/image/CastoramaPL/gres-mrozoodporny-szkliwiony-livourne-colours-60-x-60-cm-black-1-08-m2~3663602523185_02c?%24MOB_PREV%24=&%24height=600&%24width=600',
    namePl: 'Gres Livourne 60×60 czarny połysk',
    category: 'plytki-podlogowe',
    appliesTo: 'both',
    color: '#3C424A',
    colorFamily: 'ciemny',
    formatLabel: '60×60',
    tileWM: 0.6,
    tileHM: 0.6,
    surface: 'polysk',
    look: 'kamien',
    floorFinish: 'tiles',
    wallFinish: 'tiles',
    packageM2: 1.08,
    packagePricePLN: 91.78,
    pricePerM2: 84.98,
    priceKind: 'zweryfikowana',
    wasteRatio: 0.1,
    sourceUrl:
      'https://www.castorama.pl/gres-mrozoodporny-szkliwiony-livourne-colours-60-x-60-cm-black-1-08-m2/3663602523185_CAPL.prd',
    fetchedAt: D,
    shops: [
      castorama(
        'https://www.castorama.pl/gres-mrozoodporny-szkliwiony-livourne-colours-60-x-60-cm-black-1-08-m2/3663602523185_CAPL.prd',
        91.78
      ),
      leroySearch('gres czarny poler 60x60'),
    ],
    notesPl: 'Cena Castorama z karty produktu, 29.12.2026. Opakowanie 1,08 m².',
  },
  {
    id: 'lomero-white-60',
    namePl: 'Gres Lomero 60×60 biały marmur mat',
    category: 'plytki-podlogowe',
    appliesTo: 'both',
    color: '#F4F1EA',
    colorFamily: 'jasny',
    formatLabel: '60×60',
    tileWM: 0.6,
    tileHM: 0.6,
    surface: 'mat',
    look: 'marmur',
    floorFinish: 'tiles',
    wallFinish: 'tiles',
    packageM2: 1.44,
    packagePricePLN: 86.37,
    pricePerM2: 59.98,
    priceKind: 'zweryfikowana',
    wasteRatio: 0.1,
    sourceUrl:
      'https://www.castorama.pl/gres-lomero-ceramstic-60-x-60-cm-bialy-mat-1-44-m2-30-kg/5907180100610_CAPL.prd',
    image: 'https://media2.castorama.pl/is/image/CastoramaPL/gres-lomero-ceramstic-60-x-60-cm-bialy-mat-1-44-m2-30-kg~5907180100610_02c_CP?%24MOB_PREV%24=&%24height=600&%24width=600',
    fetchedAt: D,
    shops: [
      castorama(
        'https://www.castorama.pl/gres-lomero-ceramstic-60-x-60-cm-bialy-mat-1-44-m2-30-kg/5907180100610_CAPL.prd',
        86.37
      ),
      leroySearch('gres bialy marmur 60x60'),
    ],
    notesPl: 'Cena Castorama z karty produktu, 29.12.2026. Opakowanie 1,44 m².',
  },
  {
    id: 'tanger-lightgrey-60',
    namePl: 'Gres Tanger 60×60 jasny szary struktura',
    category: 'plytki-podlogowe',
    appliesTo: 'both',
    color: '#C5CDD6',
    colorFamily: 'szary',
    formatLabel: '60×60',
    tileWM: 0.6,
    tileHM: 0.6,
    surface: 'struktura',
    look: 'kamien',
    floorFinish: 'tiles',
    wallFinish: 'tiles',
    packageM2: 1.44,
    packagePricePLN: 71.97,
    pricePerM2: 49.98,
    priceKind: 'zweryfikowana',
    wasteRatio: 0.1,
    sourceUrl:
      'https://www.castorama.pl/gres-mrozoodporny-szkliwiony-tanger-60-x-60-cm-light-grey-1-44-m2/5904754163538_CAPL.prd',
    image: 'https://media2.castorama.pl/is/image/CastoramaPL/gres-mrozoodporny-szkliwiony-tanger-60-x-60-cm-light-grey-1-44-m2~5904754163538_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600',
    fetchedAt: D,
    shops: [
      castorama(
        'https://www.castorama.pl/gres-mrozoodporny-szkliwiony-tanger-60-x-60-cm-light-grey-1-44-m2/5904754163538_CAPL.prd',
        71.97
      ),
      leroySearch('gres jasny szary 60x60'),
    ],
    notesPl: 'Cena Castorama z karty produktu, 29.12.2026. Opakowanie 1,44 m².',
  },
  {
    id: 'norwegio-beige-30x60',
    namePl: 'Gres Norwegio 30×60 beż drewno',
    category: 'plytki-podlogowe',
    appliesTo: 'both',
    color: '#C4A882',
    colorFamily: 'bez',
    formatLabel: '30×60',
    tileWM: 0.3,
    tileHM: 0.6,
    surface: 'mat',
    look: 'drewno',
    floorFinish: 'tiles',
    wallFinish: 'tiles',
    packageM2: 1.44,
    packagePricePLN: 79.17,
    pricePerM2: 54.98,
    priceKind: 'zweryfikowana',
    wasteRatio: 0.1,
    sourceUrl:
      'https://www.castorama.pl/gres-mrozoodporny-szkliwiony-norwegio-goodhome-30-x-60-cm-beige-1-44-m2/3663602687511_CAPL.prd',
    image: 'https://media2.castorama.pl/is/image/CastoramaPL/mozaika-ceramiczna-goodhome-norwegio-bezowa-60-x-30-cm-matowa~3663602687511_02c?%24MOB_PREV%24=&%24height=600&%24width=600',
    fetchedAt: D,
    shops: [
      castorama(
        'https://www.castorama.pl/gres-mrozoodporny-szkliwiony-norwegio-goodhome-30-x-60-cm-beige-1-44-m2/3663602687511_CAPL.prd',
        79.17
      ),
      leroySearch('gres drewnopodobny 30x60'),
    ],
    notesPl: 'Cena Castorama z karty produktu, 29.12.2026. Opakowanie 1,44 m².',
  },
  {
    id: 'athena-oak-20x120',
    namePl: 'Gres Athena 20×120 dąb carving',
    category: 'plytki-podlogowe',
    appliesTo: 'both',
    color: '#A67C52',
    colorFamily: 'bez',
    formatLabel: '20×120',
    tileWM: 0.2,
    tileHM: 1.2,
    surface: 'struktura',
    look: 'drewno',
    floorFinish: 'tiles',
    wallFinish: 'tiles',
    packageM2: 1.2,
    packagePricePLN: 130,
    pricePerM2: 108.33,
    priceKind: 'zweryfikowana',
    wasteRatio: 0.1,
    sourceUrl: 'https://www.castorama.pl/gres-athena-20-x-120-cm-oak-carving-1-2-m2/5902767924740_CAPL.prd',
    image: 'https://media2.castorama.pl/is/image/CastoramaPL/gres-athena-20-x-120-cm-oak-carving-1-2-m2~5902767924740_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600',
    fetchedAt: D,
    shops: [
      castorama('https://www.castorama.pl/gres-athena-20-x-120-cm-oak-carving-1-2-m2/5902767924740_CAPL.prd', 130),
      leroySearch('gres drewnopodobny 20x120'),
    ],
    notesPl: 'Cena Castorama z karty produktu, 29.12.2026. Opakowanie 1,2 m².',
  },
  {
    id: 'calacata-60x120',
    namePl: 'Gres Calacata 60×120 biały połysk',
    category: 'plytki-podlogowe',
    appliesTo: 'both',
    color: '#F7F4EE',
    colorFamily: 'jasny',
    formatLabel: '60×120',
    tileWM: 0.6,
    tileHM: 1.2,
    surface: 'polysk',
    look: 'marmur',
    floorFinish: 'tiles',
    wallFinish: 'tiles',
    packageM2: 1.44,
    packagePricePLN: 129.57,
    pricePerM2: 89.98,
    priceKind: 'zweryfikowana',
    wasteRatio: 0.1,
    sourceUrl: 'https://www.castorama.pl/gres-calacata-ceramstic-60-x-120-cm-virgil-1-44-m2/5907220760477_CAPL.prd',
    image: 'https://media2.castorama.pl/is/image/CastoramaPL/gres-calacata-ceramstic-60-x-120-cm-virgil-1-44-m2~5907220760477_01c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600',
    fetchedAt: D,
    shops: [
      castorama(
        'https://www.castorama.pl/gres-calacata-ceramstic-60-x-120-cm-virgil-1-44-m2/5907220760477_CAPL.prd',
        129.57
      ),
      leroySearch('gres marmur 60x120'),
    ],
    notesPl: 'Cena Castorama z karty produktu, 29.12.2026. Opakowanie 1,44 m².',
  },
  {
    id: 'domiati-beige-30x60',
    namePl: 'Glazura Domiati 30×60 beż mat',
    category: 'plytki-scienne',
    appliesTo: 'wall',
    color: '#E4D3BE',
    colorFamily: 'bez',
    formatLabel: '30×60',
    tileWM: 0.3,
    tileHM: 0.6,
    surface: 'mat',
    look: 'beton',
    wallFinish: 'tiles',
    packageM2: 1.25,
    packagePricePLN: 91.23,
    pricePerM2: 72.98,
    priceKind: 'zweryfikowana',
    wasteRatio: 0.1,
    sourceUrl: 'https://www.castorama.pl/glazura-domiati-goodhome-30-x-60-cm-beige-1-25-m2/5063022639530_CAPL.prd',
    image: 'https://media2.castorama.pl/is/image/CastoramaPL/glazura-domiati-goodhome-30-x-60-cm-beige-1-25-m2~5063022639530_02c_pl_cp?%24MOB_PREV%24=&%24height=600&%24width=600',
    fetchedAt: D,
    shops: [
      castorama(
        'https://www.castorama.pl/glazura-domiati-goodhome-30-x-60-cm-beige-1-25-m2/5063022639530_CAPL.prd',
        91.23
      ),
      leroySearch('glazura bezowa 30x60'),
    ],
    notesPl: 'Cena Castorama z karty produktu, 29.12.2026. Opakowanie 1,25 m².',
  },
  {
    id: 'sirene-blue-30x60',
    namePl: 'Glazura Sirene 30×60 niebieska połysk',
    category: 'plytki-scienne',
    appliesTo: 'wall',
    color: '#3D6F99',
    colorFamily: 'kolor',
    formatLabel: '30×60',
    tileWM: 0.3,
    tileHM: 0.6,
    surface: 'polysk',
    look: 'gladka',
    wallFinish: 'tiles',
    packageM2: 1.25,
    packagePricePLN: 113.73,
    pricePerM2: 90.98,
    priceKind: 'zweryfikowana',
    wasteRatio: 0.1,
    sourceUrl: 'https://www.castorama.pl/glazura-sirene-goodhome-30-x-60-cm-blue-1-25-m2/5063022639004_CAPL.prd',
    image: 'https://media2.castorama.pl/is/image/CastoramaPL/glazura-sirene-goodhome-30-x-60-cm-blue-1-25-m2~5063022639004_02c_pl_cp?%24MOB_PREV%24=&%24height=600&%24width=600',
    fetchedAt: D,
    shops: [
      castorama(
        'https://www.castorama.pl/glazura-sirene-goodhome-30-x-60-cm-blue-1-25-m2/5063022639004_CAPL.prd',
        113.73
      ),
      leroySearch('glazura niebieska 30x60'),
    ],
    notesPl: 'Cena Castorama z karty produktu, 29.12.2026. Opakowanie 1,25 m².',
  },
  {
    id: 'margot-green-30x60',
    namePl: 'Glazura Margot 30×60 zielony marmur',
    category: 'plytki-scienne',
    appliesTo: 'wall',
    color: '#6F8F78',
    colorFamily: 'kolor',
    formatLabel: '30×60',
    tileWM: 0.308,
    tileHM: 0.608,
    surface: 'polysk',
    look: 'marmur',
    wallFinish: 'tiles',
    packageM2: 1.12,
    packagePricePLN: 78.38,
    pricePerM2: 69.98,
    priceKind: 'zweryfikowana',
    wasteRatio: 0.1,
    sourceUrl: 'https://www.castorama.pl/glazura-margot-arte-30-8-x-60-8-cm-zielona-1-12-m2/5903238055833_CAPL.prd',
    image: 'https://media2.castorama.pl/is/image/CastoramaPL/glazura-margot-arte-30-8-x-60-8-cm-zielona-1-12-m2~5903238055833_02c_CP?%24MOB_PREV%24=&%24height=600&%24width=600',
    fetchedAt: D,
    shops: [
      castorama(
        'https://www.castorama.pl/glazura-margot-arte-30-8-x-60-8-cm-zielona-1-12-m2/5903238055833_CAPL.prd',
        78.38
      ),
      leroySearch('glazura zielona marmur'),
    ],
    notesPl: 'Cena Castorama z karty produktu, 29.12.2026. Opakowanie 1,12 m².',
  },
  {
    id: 'metro-white-10x20',
    namePl: 'Cegiełka Metro 10×20 biała połysk',
    category: 'plytki-scienne',
    appliesTo: 'wall',
    color: '#F8FAFC',
    colorFamily: 'jasny',
    formatLabel: '10×20',
    tileWM: 0.2,
    tileHM: 0.1,
    surface: 'polysk',
    look: 'cegielka',
    wallFinish: 'tiles',
    soldByPiece: true,
    piecesPerPack: 1,
    packageM2: 0.02,
    packagePricePLN: 1.39,
    pricePerM2: 69.5,
    priceKind: 'zweryfikowana',
    wasteRatio: 0.1,
    sourceUrl:
      'https://www.castorama.pl/departments/py-tka-cienna-ilcom-metro-white-bia-a-poler-10-x-20-cm-gat-i-1szt-/8429919040693_CAPL.prd',
    image: 'https://media2.castorama.pl/is/image/CastoramaPL/p-ytka-cienna-ilcom-metro-white-bia-a-poler-10-x-20-cm-gat-i-1szt-~8429919040693_01c_MP?%24MOB_PREV%24=&%24height=600&%24width=600',
    fetchedAt: D,
    shops: [
      castorama(
        'https://www.castorama.pl/departments/py-tka-cienna-ilcom-metro-white-bia-a-poler-10-x-20-cm-gat-i-1szt-/8429919040693_CAPL.prd',
        1.39
      ),
      leroySearch('plytka metro biala 10x20'),
    ],
    notesPl: 'Cena Castorama z karty produktu, 29.12.2026. Sprzedaż na sztuki, 0,02 m².',
  },
  {
    // source: https://www.castorama.pl/mozaika-genovia-colours-30-x-30-cm-czarna/3663602994237_CAPL.prd
    id: 'genovia-mosaic',
    namePl: 'Mozaika Genovia 30×30 czarno-szara',
    category: 'plytki-scienne',
    appliesTo: 'wall',
    color: '#2F3540',
    colorFamily: 'ciemny',
    formatLabel: 'arkusz 29,5×29,5',
    tileWM: 0.295,
    tileHM: 0.295,
    soldByPiece: true,
    piecesPerPack: 1,
    surface: 'polysk',
    look: 'mozaika',
    wallFinish: 'tiles',
    packageM2: 0.09,
    packagePricePLN: 24.98,
    pricePerM2: 277.56,
    priceKind: 'zweryfikowana',
    wasteRatio: 0.1,
    sourceUrl: 'https://www.castorama.pl/mozaika-genovia-colours-30-x-30-cm-czarna/3663602994237_CAPL.prd',
    image: 'https://media2.castorama.pl/is/image/CastoramaPL/mozaika-szklana-colours-genovia-czarna-szara-29-5-x-29-5-cm-blyszczaca~3663602994237_02c?%24MOB_PREV%24=&%24height=600&%24width=600',
    fetchedAt: '2027-01-01',
    shops: [
      {...castorama('https://www.castorama.pl/mozaika-genovia-colours-30-x-30-cm-czarna/3663602994237_CAPL.prd', 24.98),verifiedAt:'2027-01-01'},
      leroySearch('mozaika szklana czarna'),
    ],
    notesPl: 'Cena Castoramy za arkusz z 01.01.2027. Do zakupów liczymy deklarowane 0,09 m². Wymiar do docinek to 29,5 × 29,5 cm.',
  },
  {
    id: 'calgary-laminate',
    namePl: 'Panele laminowane Dąb Calgary AC4',
    category: 'podlogi',
    appliesTo: 'floor',
    color: '#C4A574',
    colorFamily: 'bez',
    formatLabel: 'deska 19,3×138',
    tileWM: 0.193,
    tileHM: 1.38,
    surface: 'mat',
    look: 'drewno',
    floorFinish: 'oak-panels',
    packageM2: 2.397,
    packagePricePLN: 67.07,
    pricePerM2: 27.98,
    priceKind: 'zweryfikowana',
    wasteRatio: 0.07,
    sourceUrl: 'https://www.castorama.pl/panele-podlogowe-laminowane-dab-calgary-ac4-2-397-m2/5063022713162_CAPL.prd',
    image: 'https://media2.castorama.pl/is/image/CastoramaPL/panele-podlogowe-laminowane-dab-calgary-ac4-2-397-m2~5063022713162_37c?%24MOB_PREV%24=&%24height=600&%24width=600',
    fetchedAt: D,
    shops: [
      castorama(
        'https://www.castorama.pl/panele-podlogowe-laminowane-dab-calgary-ac4-2-397-m2/5063022713162_CAPL.prd',
        67.07
      ),
      leroySearch('panele laminowane dab'),
    ],
    notesPl: 'Cena Castorama z karty produktu, 29.12.2026. Opakowanie 2,397 m².',
  },
  {
    id: 'magnat-white-5l',
    namePl: 'Farba Magnat Ceramic C45 biały 5 l',
    category: 'farby',
    appliesTo: 'wall',
    color: '#F8FAFC',
    colorFamily: 'jasny',
    formatLabel: 'puszka 5 l',
    tileWM: 0,
    tileHM: 0,
    surface: 'mat',
    look: 'gladka',
    wallFinish: 'paint',
    packageM2: 40,
    packagePricePLN: 248,
    pricePerM2: 6.2,
    priceKind: 'zweryfikowana',
    wasteRatio: 0.1,
    coverageM2PerLiter: 16,
    coats: 2,
    canLiters: 5,
    sourceUrl: 'https://www.castorama.pl/farba-magnat-ceramic-c45-bialy-5-l/5903973153214_CAPL.prd',
    image: 'https://media2.castorama.pl/is/image/CastoramaPL/farba-magnat-ceramic-c45-bialy-5-l~5903973153214_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600',
    fetchedAt: D,
    shops: [
      castorama('https://www.castorama.pl/farba-magnat-ceramic-c45-bialy-5-l/5903973153214_CAPL.prd', 248),
      leroySearch('Magnat Ceramic bialy 5 l'),
    ],
    notesPl: 'Cena i wydajność 16 m²/l z karty Castorama, 29.12.2026. 2 warstwy.',
  },
  {
    id: 'magnat-grey-2-5l',
    namePl: 'Farba Magnat Ceramic C29 szary piryt 2,5 l',
    category: 'farby',
    appliesTo: 'wall',
    color: '#8B9098',
    colorFamily: 'szary',
    formatLabel: 'puszka 2,5 l',
    tileWM: 0,
    tileHM: 0,
    surface: 'mat',
    look: 'gladka',
    wallFinish: 'paint',
    packageM2: 17.5,
    packagePricePLN: 148,
    pricePerM2: 8.46,
    priceKind: 'zweryfikowana',
    wasteRatio: 0.1,
    coverageM2PerLiter: 14,
    coats: 2,
    canLiters: 2.5,
    sourceUrl: 'https://www.castorama.pl/farba-magnat-ceramic-c29-szary-piryt-2-5-l/5903973109051_CAPL.prd',
    image: 'https://media2.castorama.pl/is/image/CastoramaPL/farba-magnat-ceramic-c29-szary-piryt-2-5-l~5903973109051_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600',
    fetchedAt: D,
    shops: [
      castorama('https://www.castorama.pl/farba-magnat-ceramic-c29-szary-piryt-2-5-l/5903973109051_CAPL.prd', 148),
      leroySearch('Magnat Ceramic szary'),
    ],
    notesPl: 'Cena i wydajność 14 m²/l z karty Castorama, 29.12.2026. 2 warstwy.',
  },
  {
    id: 'magnat-beige-2-5l',
    namePl: 'Farba Magnat Ceramic C58 mglisty krzemień 2,5 l',
    category: 'farby',
    appliesTo: 'wall',
    color: '#E7D7C3',
    colorFamily: 'bez',
    formatLabel: 'puszka 2,5 l',
    tileWM: 0,
    tileHM: 0,
    surface: 'mat',
    look: 'gladka',
    wallFinish: 'paint',
    packageM2: 20,
    packagePricePLN: 148,
    pricePerM2: 7.4,
    priceKind: 'zweryfikowana',
    wasteRatio: 0.1,
    coverageM2PerLiter: 16,
    coats: 2,
    canLiters: 2.5,
    sourceUrl: 'https://www.castorama.pl/farba-magnat-ceramic-c58-mglisty-krzemien-2-5-l/5903973155355_CAPL.prd',
    image: 'https://media2.castorama.pl/is/image/CastoramaPL/farba-magnat-ceramic-c58-mglisty-krzemien-2-5-l~5903973155355_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600',
    fetchedAt: D,
    shops: [
      castorama('https://www.castorama.pl/farba-magnat-ceramic-c58-mglisty-krzemien-2-5-l/5903973155355_CAPL.prd', 148),
      leroySearch('Magnat Ceramic bez'),
    ],
    notesPl: 'Cena i wydajność 16 m²/l z karty Castorama, 29.12.2026. 2 warstwy.',
  },
  {
    id: 'decosa-anthracite',
    namePl: 'Panel Decosa Concrete antracyt 100×50',
    category: 'panele-scienne',
    appliesTo: 'wall',
    color: '#3A414C',
    colorFamily: 'ciemny',
    formatLabel: '100×50',
    tileWM: 0.5,
    tileHM: 1,
    surface: 'struktura',
    look: 'beton',
    wallFinish: 'architectural-concrete',
    packageM2: 4,
    packagePricePLN: 128,
    pricePerM2: 32,
    priceKind: 'zweryfikowana',
    wasteRatio: 0.08,
    sourceUrl: 'https://www.castorama.pl/panel-decosa-concrete-100-x-50-cm-antracyt/5904666700067_CAPL.prd',
    image: 'https://media2.castorama.pl/is/image/CastoramaPL/panel-decosa-concrete-100-x-50-cm-antracyt~5904666700067_02c_PL_CP?%24MOB_PREV%24=&%24height=600&%24width=600',
    fetchedAt: D,
    shops: [
      castorama('https://www.castorama.pl/panel-decosa-concrete-100-x-50-cm-antracyt/5904666700067_CAPL.prd', 128),
      leroySearch('panel scienny beton'),
    ],
    notesPl: 'Cena Castorama z karty produktu, 29.12.2026. Opakowanie 4 m².',
  },
];

const BUILT_IN = withRetailTiles([
  ...STORE_FINISHES,
  ...BASE_FINISH_CATALOG,
  ...EXTRA_FINISH_CATALOG,
]);
const reviewed = retailSurfaces([...BUILT_IN, ...SLAT_PANELS, ...GYPSUM_TILES]).map(labelFinish).map(reviewFinish);
export const FINISH_CATALOG: readonly FinishProduct[] = reviewed.filter((p) => !BRICO_ARCHIVED.has(p.sourceUrl));

const BY_ID = new Map([...priorTileVersions(), ...reviewed].map((item) => [item.id, item]));

export function getFinishProduct(id: string | undefined): FinishProduct | undefined {
  return id ? BY_ID.get(id) : undefined;
}

export function ceilingPaint(design: Pick<RoomDesign,'ceilingPaintId'|'roomType'>) {
  const product=getFinishProduct(design.ceilingPaintId);
  return product?.ceiling && product.canLiters && product.wallFinish==='paint' &&
    !(product.dryOnly && design.roomType==='lazienka') ? product : undefined;
}

export interface FinishFilter {
  readonly bathroomWall?: { design: RoomDesign; wall: WallId | 'all' };
  readonly store?: Store;
  readonly query?: string;
  readonly category?: FinishCategory | 'wszystkie';
  readonly colorFamily?: ColorFamily | 'wszystkie';
  readonly format?: string | 'wszystkie';
  readonly surface?: FinishSurface | 'wszystkie';
  readonly look?: Exclude<FinishLook, 'gladka'> | 'wszystkie';
  readonly maxPricePerM2?: number;
  readonly roomType?: RoomDesign['roomType'];
  readonly appliesTo?: 'floor' | 'wall';
}

function matchesCategory(item: FinishProduct, category: FinishCategory): boolean {
  if (item.category === category) return true;
  if (category === 'plytki-scienne' && item.appliesTo === 'both' && item.category === 'plytki-podlogowe') return true;
  if (category === 'plytki-podlogowe' && item.appliesTo === 'both' && item.category === 'plytki-scienne') return true;
  return false;
}

export function brickKeywords(p?: FinishProduct) {
  return p && isBrickTile(p) ? 'cegła cegiełka cegiełki brick ' + (clinkerCard(p) ? 'klinkier płytka klinkierowa ' : '') + p.id.split(':').pop() : '';
}

export function isBrickTile(p?: FinishProduct) {
  const gypsum = gypsumCard(p);
  return gypsum ? gypsum.kind !== 'stone' : p?.wallFinish === 'tiles' && /^Płytka cegłopodobna/i.test(p.namePl);
}

export function isDecorativeTile(p?: FinishProduct) {
  return !!gypsumCard(p) || isBrickTile(p);
}

const INDEXED_TERMS = new Map<FinishProduct, string[]>();

export function filterFinishCatalog(filter: FinishFilter = {}): FinishProduct[] {
  const search = filter.query ?? '';
  const bath = filter.roomType === 'lazienka' || filter.bathroomWall?.design.roomType === 'lazienka';
  const query = searchTerms(tileRequest(search, bath)?.query ?? search);
  const match = finishQuery(query, search);
  return FINISH_CATALOG.filter((item) => {
    if (item.dryOnly && bath) {
      const context = filter.bathroomWall;
      if (filter.appliesTo !== 'wall' || !context || !allowsLinerio(context.design, context.wall, item)) return false;
    }
    if (filter.store && storeFor(item.sourceUrl) !== filter.store) return false;
    if (filter.appliesTo && item.appliesTo !== 'both' && item.appliesTo !== filter.appliesTo) return false;
    if (filter.category && filter.category !== 'wszystkie' && !matchesCategory(item, filter.category)) return false;
    if (filter.colorFamily && filter.colorFamily !== 'wszystkie' && item.colorFamily !== filter.colorFamily)
      return false;
    if (filter.format && filter.format !== 'wszystkie' && item.formatLabel !== filter.format) return false;
    if (filter.look && filter.look !== 'wszystkie' && item.look !== filter.look) return false;
    if (filter.surface && filter.surface !== 'wszystkie' && item.surface !== filter.surface) return false;
    if (filter.maxPricePerM2 != null && (item.pricePerM2 == null || item.pricePerM2 > filter.maxPricePerM2))
      return false;
    if (!query.length) return true;
    const cached = INDEXED_TERMS.get(item);
    if (cached) return match(item, cached);
    const tile = item.floorFinish === 'tiles' || item.wallFinish === 'tiles';
    const tags = [
      item.namePl,
      item.formatLabel,
      item.tileWM && item.tileHM ? [item.tileHM, item.tileWM].map(v => round2(100 * v)).join('x') : '',
      item.searchKeywords,
      item.tileEan,
      item.tileArticle,
      item.look === 'gladka' ? '' : item.look,
      item.surfaceDetail ?? (item.surface === 'inna' ? '' : item.surface),
      item.colorFamily,
      storeLabel(item.sourceUrl),
      tile ? 'płytka' : '',
      brickKeywords(item),
      item.appliesTo !== 'floor' ? 'ścienna' : '',
      item.appliesTo !== 'wall' ? 'podłogowa' : '',
      item.notesPl.match(/\d{7,14}/g)?.join(' '),
      item.sourceUrl.match(/\d{7,14}/g)?.join(' '),
    ];
    const terms = productTerms(tags.join(' '));
    INDEXED_TERMS.set(item, terms);
    return match(item, terms);
  });
}

export function interleaveByColor(items: readonly FinishProduct[]): FinishProduct[] {
  const buckets = new Map<ColorFamily, FinishProduct[]>();
  for (const item of items) {
    const list = buckets.get(item.colorFamily) ?? [];
    list.push(item);
    buckets.set(item.colorFamily, list);
  }
  const order: ColorFamily[] = ['jasny', 'bez', 'szary', 'ciemny', 'kolor'];
  const result: FinishProduct[] = [];
  let added = true;
  while (added) {
    added = false;
    for (const family of order) {
      const next = buckets.get(family)?.shift();
      if (!next) continue;
      result.push(next);
      added = true;
    }
  }
  return result;
}

export interface FinishQuantity {
  readonly tileCharge?: TileCharge;
  readonly slats?: SlatPlan;
  readonly packDemand:number;
  readonly areaM2: number;
  readonly withWasteM2: number;
  readonly packages: number;
  readonly liters?: number;
  readonly strips?: number;
  readonly stripsPerRoll?: number;
  readonly totalPLN: number | null;
  readonly unitPricePLN: number | null;
}

export function saleUnit(product: FinishProduct) {
  return product.roll ? 'rol.' : product.canLiters ? 'pusz.' : product.soldByPiece ? 'szt.' : 'opak.';
}

export function quantityForFinish(product: FinishProduct, areaM2: number, unitPriceOverride?: number): FinishQuantity {
  const area = Math.max(0, areaM2);
  if (product.canLiters && product.coverageM2PerLiter && product.coats) {
    const required = ((area * product.coats) / product.coverageM2PerLiter) * (1 + product.wasteRatio);
    const liters = Math.ceil(required * 10 - 1e-9) / 10;
    const packages = Math.max(area > 0 ? 1 : 0, Math.ceil(required / product.canLiters - 1e-9));
    const unit = unitPriceOverride ?? product.packagePricePLN ?? null;
    return {
      areaM2: round2(area),
      withWasteM2: round2(area * (1 + product.wasteRatio)),
      packDemand:required / product.canLiters,
      packages,
      liters,
      unitPricePLN: unit,
      totalPLN: unit == null ? null : round2(packages * unit),
    };
  }
  const withWaste = area * (1 + product.wasteRatio);
  const packages = area <= 0 ? 0 : Math.ceil(withWaste / product.packageM2 - 1e-9);
  const unit = unitPriceOverride ?? product.packagePricePLN ?? null;
  const charge = unitPriceOverride == null && saleUnit(product) === 'opak.'
    ? finishTileCharge(product, packages) : undefined;
  return {
    ...(charge ? { tileCharge: charge } : {}),
    areaM2: round2(area),
    withWasteM2: round2(withWaste),
    packDemand: withWaste / product.packageM2,
    packages,
    unitPricePLN: unit,
    totalPLN: charge ? charge.amount / 100 : unit == null ? null : round2(packages * unit),
  };
}

export function resolveFloorMaterial(
  design: Pick<RoomDesign, 'floorMaterialId' | 'floorFinish' | 'tiles'>
): FinishProduct | undefined {
  return (
    asFinish(design.tiles?.find((t) => t.id === design.floorMaterialId)) ?? getFinishProduct(design.floorMaterialId)
  );
}

export function resolveWallMaterial(
  design: Pick<RoomDesign, 'wallMaterialId' | 'wallMaterialOverrides' | 'wallOverrides' | 'tiles'>,
  wall?: WallId
): FinishProduct | undefined {
  const id =
    wall && design.wallOverrides?.[wall]
      ? design.wallMaterialOverrides?.[wall]
      : (wall && design.wallMaterialOverrides?.[wall]) || design.wallMaterialId;
  return asFinish(design.tiles?.find((t) => t.id === id)) ?? getFinishProduct(id);
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}
