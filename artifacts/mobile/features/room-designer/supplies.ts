import { computeRoomAreas } from './geometry';
import { resolveFloorMaterial, resolveWallMaterial } from './finish-catalog';
import { finishAreas } from './surface-measure';
import { DEFAULT_DEPTH_MM, groutKg, groutOffers } from './grout';
import type { TileGrid, RoomDesign } from '@/types/room-designer';

export interface SupplyLine {
  readonly packDemand: number;
  readonly id: string;
  readonly name: string;
  readonly quantity: number;
  readonly unit: string;
  readonly unitPricePLN: number;
  readonly totalPLN: number;
  readonly priceKind: 'zweryfikowana' | 'orientacyjna';
  readonly note: string;
  readonly sourceUrl: string;
}

const D = '29.12.2026';

export function estimateSupplies(design: RoomDesign): SupplyLine[] {
  const areas = computeRoomAreas(design);
  const floor = resolveFloorMaterial(design);
  const wall = resolveWallMaterial(design);
  const lines: SupplyLine[] = [];
  const tiledFloor = design.floorFinish === 'tiles' || floor?.floorFinish === 'tiles';
  const wallTileM2 = tiledWallProductAreaM2(design);
  const tiledWall = wallTileM2 > 0;
  const painted = finishAreas(design)
    .filter((g) => g.finish === 'paint' && g.product)
    .reduce((sum, g) => sum + g.wall, 0);
  const floating =
    floor?.category === 'podlogi' ||
    (!floor && (design.floorFinish === 'oak-panels' || design.floorFinish === 'parquet'));
  const vinyl =
    /\b(spc|lvt)\b|winylow/i.test(floor?.namePl ?? '') ||
    floor?.id.includes('vinyl') === true ||
    floor?.id.includes('spc') === true ||
    floor?.id.includes('kronostep') === true ||
    floor?.id.includes('classen') === true;

  const tiledM2 = (tiledFloor ? areas.floorM2 : 0) + wallTileM2;
  if (tiledM2 > 0) {
    lines.push(
      supply(
        'supply-adhesive',
        'Klej Atlas Plus 25 kg',
        (tiledM2 * 1.1) / 7,
        'worek',
        63.98,
        'zweryfikowana',
        `Powierzchnia płytek ${tiledM2.toFixed(2).replace('.', ',')} m². Pokrycie 7 m² z karty produktu, zapas 10%. Sprawdzono ${D}.`,
        'https://www.castorama.pl/klej-wysokoelastyczny-atlas-plus-odksztalcalny-25-kg/5905400658866_CAPL.prd'
      )
    );
    const groups = new Map<TileGrid['grout'], {kg:number; details:Set<string>}>();
    let fallbackM2 = 0;
    for (const {product,floor,wall} of finishAreas(design)) {
      const addGrout = (area:number, grid?:TileGrid) => {
        if (!area) return;
        if (!grid?.jointMm || !product || !(product.tileWM>0 && product.tileHM>0)) {
          fallbackM2 += area;
          return;
        }
        const entry = groups.get(grid.grout) ?? {kg:0, details:new Set<string>()};
        entry.kg += groutKg(area, product.tileWM, product.tileHM, grid);
        entry.details.add(grid.jointMm + ' mm, głębokość ' + String(grid.depthMm??DEFAULT_DEPTH_MM).replace('.',',') + ' mm');
        groups.set(grid.grout,entry);
      };
      if (tiledFloor) addGrout(floor,design.floorTileGrid);
      if (product?.wallFinish === 'tiles') addGrout(wall,design.wallTileGrid);
    }
    for (const [color,{kg,details}] of groups) {
      const offer=groutOffers[color];
      lines.push(supply('supply-grout-'+color,offer.name,kg/2,'opak.',offer.value,'orientacyjna',
        'Szacowane zużycie według karty Atlas · '+ kg.toFixed(2).replace('.',',')+' kg. Fuga '+
        [...details].join(' / ')+'. Cena za 2 kg z dnia '+offer.fetchedAt+'.',offer.sourceUrl));
    }
    if(fallbackM2>0) lines.push(
      supply(
        'supply-grout',
        'Fuga Atlas 202 popielaty 2 kg',
        (fallbackM2 * 0.4) / 2,
        'opak.',
        39.98,
        'orientacyjna',
        `Bez podanej szerokości fugi · ${fallbackM2.toFixed(2).replace('.', ',')} m². Orientacyjnie 0,4 kg/m². Sprawdzono ${D}.`,
        'https://www.castorama.pl/fuga-ceramiczna-atlas-202-popielaty-2-kg/5905400572674_CAPL.prd'
      )
    );
  }

  if (painted || tiledM2 > 0) {
    const primeM2 = painted + tiledM2;
    lines.push(
      supply(
        'supply-primer',
        'Grunt Dragon 5 l',
        ((primeM2 / 12) * 1.1) / 5,
        'szt.',
        69.99,
        'zweryfikowana',
        `Wydajność 12 m²/l z karty produktu. Sprawdzono ${D}.`,
        'https://www.castorama.pl/departments/grunt-g-boko-penetruj-cy-akrylowy-dragon-5l/5903649007612_CAPL.prd'
      )
    );
  }

  if (design.roomType === 'lazienka' || design.roomType === 'kuchnia' || tiledWall) {
    lines.push(
      supply(
        'supply-silicone',
        'Silikon sanitarny Soudal 280 ml',
        (areas.perimeterM * 1.1) / 12,
        'szt.',
        19.98,
        'zweryfikowana',
        `Pokrycie liniowe 12 m z karty produktu. Sprawdzono ${D}.`,
        'https://www.castorama.pl/silikon-sanitarny-soudal-280-ml-bialy/5411183157064_CAPL.prd'
      )
    );
  }

  if (design.roomType === 'lazienka' && (tiledFloor || tiledWall)) {
    const wetM2 =
      design.waterproofingScope === 'room' ? areas.floorM2 + areas.netWallM2 : wetZoneM2(design, areas.floorM2);
    const kg = wetM2 * 1.1;
    const scope =
      design.waterproofingScope === 'room'
        ? 'całe pomieszczenie'
        : 'strefy mokre: podłoga łazienki oraz ściany przy wannie i prysznicu';
    lines.push(
      supply(
        'supply-waterproofing',
        'Folia w płynie Ceresit CL 51 5 kg',
        kg / 5,
        'szt.',
        118,
        'zweryfikowana',
        `Zużycie ok. 1,1 kg/m² przy dwóch warstwach, karta techniczna Ceresit CL 51. ${scope}: ${wetM2.toFixed(2).replace('.', ',')} m², ${kg.toFixed(1).replace('.', ',')} kg. Sprawdzono ${D}.`,
        'https://datasheets.tdx.henkel.com/CERESIT-CL-51-pl_PL.pdf'
      )
    );
  }

  const integrated = /\bixpe\b|(?:wbudowan|zintegrowan)\w* podkład/i.test(floor?.namePl ?? '');
  if (floating && !integrated) {
    const need = areas.floorM2 * 1.05;
    if (vinyl) {
      lines.push(
        supply(
          'supply-underlay-vinyl',
          'Podkład Volden XPS LVT 1 mm',
          need / 6,
          'opak.',
          112.38,
          'zweryfikowana',
          'Przyjęto ostrożnie 6 m² z tabeli, nazwa produktu podaje 6,25 m². Sprawdź podkład do wybranych paneli. Sprawdzono 01.01.2027.',
          'https://www.castorama.pl/podklad-podlogowy-pod-panele-winylowe-volden-xps-lvt-pod-panele-winylowe-1-mm-6-25-m2/5063022038326_CAPL.prd'
        )
      );
    } else {
      lines.push(
        supply(
          'supply-underlay-laminate',
          'Podkład Volden włókno drzewne 5 mm',
          need / 6.99,
          'opak.',
          83.74,
          'zweryfikowana',
          `Pokrycie 6,99 m² z karty produktu. Sprawdzono ${D}.`,
          'https://www.castorama.pl/podklad-podlogowy-pod-panele-laminowane-volden-wlokno-drzewne-5-mm-6-99-m2/5063022038852_CAPL.prd'
        )
      );
    }
  }
  if (floating && !tiledFloor) {
    lines.push(
      supply(
        'supply-skirting',
        'Listwa MDF GoodHome 60 mm 2,2 m',
        (areas.perimeterM * 1.1) / 2.2,
        'szt.',
        37.98,
        'zweryfikowana',
        `Długość 2,2 m z karty produktu, zapas 10%. Sprawdzono ${D}.`,
        'https://www.castorama.pl/listwa-mdf-goodhome-60-mm-biala-lakierowana-decor-4/5059340804392_CAPL.prd'
      )
    );
  }

  return lines;
}

export function wetZoneM2(design: RoomDesign, floorM2: number): number {
  const wet = design.items.filter((item) => item.kind === 'shower' || item.kind === 'bathtub');
  let wallM2 = 0;
  for (const item of wet) {
    const height = item.kind === 'shower' ? Math.min(2, design.heightM) : Math.min(1.2, design.heightM);
    const nearNorth = item.y - item.depthM / 2 <= 0.35;
    const nearSouth = design.widthM - (item.y + item.depthM / 2) <= 0.35;
    const nearWest = item.x - item.widthM / 2 <= 0.35;
    const nearEast = design.lengthM - (item.x + item.widthM / 2) <= 0.35;
    if (nearNorth) wallM2 += item.widthM * height;
    if (nearSouth) wallM2 += item.widthM * height;
    if (nearWest) wallM2 += item.depthM * height;
    if (nearEast) wallM2 += item.depthM * height;
    if (!nearNorth && !nearSouth && !nearWest && !nearEast) wallM2 += (item.widthM + item.depthM) * height;
  }
  return Math.round((floorM2 + wallM2) * 100) / 100;
}

export function supplyAreas(design: RoomDesign): { tiledFloorM2: number; tiledWallM2: number; waterproofM2: number } {
  const areas = computeRoomAreas(design);
  const floor = resolveFloorMaterial(design);
  const wall = resolveWallMaterial(design);
  const tiledFloorM2 = design.floorFinish === 'tiles' || floor?.floorFinish === 'tiles' ? areas.floorM2 : 0;
  const tiledWallM2 = tiledWallProductAreaM2(design);
  const waterproofM2 =
    design.waterproofingScope === 'room' ? areas.floorM2 + areas.netWallM2 : wetZoneM2(design, areas.floorM2);
  return { tiledFloorM2, tiledWallM2, waterproofM2 };
}

export function tiledWallProductAreaM2(design: RoomDesign): number {
  const sum = finishAreas(design)
    .filter((g) => g.product?.wallFinish === 'tiles')
    .reduce((n, g) => n + g.wall, 0);
  return Math.round(sum * 100) / 100;
}

function supply(
  id: string,
  name: string,
  packDemand: number,
  unit: string,
  unitPricePLN: number,
  priceKind: SupplyLine['priceKind'],
  note: string,
  sourceUrl: string
): SupplyLine {
  const quantity = Math.max(1, Math.ceil(packDemand - 1e-9));
  return {
    id,
    name,
    packDemand,
    quantity,
    unit,
    unitPricePLN,
    totalPLN: Math.round(quantity * unitPricePLN * 100) / 100,
    priceKind,
    note,
    sourceUrl,
  };
}
