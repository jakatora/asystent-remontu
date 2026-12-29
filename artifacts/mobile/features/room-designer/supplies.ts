import { computeRoomAreas } from './geometry';
import { resolveFloorMaterial, resolveWallMaterial } from './finish-catalog';
import { tiledWallAreaM2 } from './tile-layout';
import type { RoomDesign } from '@/types/room-designer';

export interface SupplyLine {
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
  const tiledFloor = floor?.floorFinish === 'tiles' || (!floor && design.floorFinish === 'tiles');
  const tiledWall = wall?.wallFinish === 'tiles' || (!wall && design.wallFinish === 'tiles');
  const painted = wall?.wallFinish === 'paint' || (!wall && (design.wallFinish === 'paint' || design.wallFinish === 'wallpaper'));
  const floating = floor?.category === 'podlogi' || (!floor && (design.floorFinish === 'oak-panels' || design.floorFinish === 'parquet'));
  const vinyl = floor?.id.includes('vinyl') === true || floor?.id.includes('spc') === true || floor?.id.includes('kronostep') === true || floor?.id.includes('classen') === true;

  const wallTileM2 = tiledWall ? tiledWallAreaM2(design, areas.netWallM2) : 0;
  const tiledM2 = (tiledFloor ? areas.floorM2 : 0) + wallTileM2;
  if (tiledM2 > 0) {
    const bags = Math.ceil((tiledM2 * 1.1) / 7);
    lines.push(supply('supply-adhesive', 'Klej Atlas Plus 25 kg', bags, 'worek', 63.98, 'zweryfikowana', `Pokrycie 7 m² z karty produktu, zapas 10%. Sprawdzono ${D}.`, 'https://www.castorama.pl/klej-wysokoelastyczny-atlas-plus-odksztalcalny-25-kg/5905400658866_CAPL.prd'));
    const groutKg = Math.ceil(tiledM2 * 0.4 * 10) / 10;
    const groutPacks = Math.max(1, Math.ceil(groutKg / 2));
    lines.push(supply('supply-grout', 'Fuga Atlas 202 popielaty 2 kg', groutPacks, 'opak.', 39.98, 'orientacyjna', `Cena worka z karty sklepu. Zużycie 0,4 kg/m² jest ceną orientacyjną, nie z karty fugi. Sprawdzono ${D}.`, 'https://www.castorama.pl/fuga-ceramiczna-atlas-202-popielaty-2-kg/5905400572674_CAPL.prd'));
  }

  if (painted || tiledM2 > 0) {
    const primeM2 = painted ? areas.netWallM2 : tiledM2;
    const liters = Math.ceil((primeM2 / 12) * 1.1 * 10) / 10;
    const cans = Math.max(1, Math.ceil(liters / 5));
    lines.push(supply('supply-primer', 'Grunt Dragon 5 l', cans, 'szt.', 69.99, 'zweryfikowana', `Wydajność 12 m²/l z karty produktu. Sprawdzono ${D}.`, 'https://www.castorama.pl/departments/grunt-g-boko-penetruj-cy-akrylowy-dragon-5l/5903649007612_CAPL.prd'));
  }

  if (design.roomType === 'lazienka' || design.roomType === 'kuchnia' || tiledWall) {
    const tubes = Math.max(1, Math.ceil((areas.perimeterM * 1.1) / 12));
    lines.push(supply('supply-silicone', 'Silikon sanitarny Soudal 280 ml', tubes, 'szt.', 19.98, 'zweryfikowana', `Pokrycie liniowe 12 m z karty produktu. Sprawdzono ${D}.`, 'https://www.castorama.pl/silikon-sanitarny-soudal-280-ml-bialy/5411183157064_CAPL.prd'));
  }

  if (design.roomType === 'lazienka' && (tiledFloor || tiledWall)) {
    const wetM2 = design.waterproofingScope === 'room' ? areas.floorM2 + areas.netWallM2 : wetZoneM2(design, areas.floorM2);
    const kg = wetM2 * 1.1;
    const packs = Math.max(1, Math.ceil(kg / 5));
    const scope = design.waterproofingScope === 'room' ? 'całe pomieszczenie' : 'strefy mokre: podłoga i ściany przy wannie lub prysznicu';
    lines.push(supply('supply-waterproofing', 'Folia w płynie Ceresit CL 51 5 kg', packs, 'szt.', 118, 'zweryfikowana', `Wydajność 1,1 kg/m² z karty produktu, ${scope}, ${wetM2.toFixed(2).replace('.', ',')} m². Sprawdzono ${D}.`, 'https://www.castorama.pl/folia-izolacyjna-w-plynie-ceresit-cl-51-5-kg/5900089151042_CAPL.prd'));
  }

  if (floating) {
    const need = areas.floorM2 * 1.05;
    if (vinyl) {
      const packs = Math.max(1, Math.ceil(need / 6));
      lines.push(supply('supply-underlay-vinyl', 'Podkład Volden XPS LVT 1 mm', packs, 'opak.', 112.38, 'zweryfikowana', `Pokrycie 6 m² z karty produktu. Sprawdzono ${D}.`, 'https://www.castorama.pl/podklad-podlogowy-pod-panele-winylowe-volden-xps-lvt-pod-panele-winylowe-1-mm-6-25-m2/5063022038326_CAPL.prd'));
    } else {
      const packs = Math.max(1, Math.ceil(need / 6.99));
      lines.push(supply('supply-underlay-laminate', 'Podkład Volden włókno drzewne 5 mm', packs, 'opak.', 83.74, 'zweryfikowana', `Pokrycie 6,99 m² z karty produktu. Sprawdzono ${D}.`, 'https://www.castorama.pl/podklad-podlogowy-pod-panele-laminowane-volden-wlokno-drzewne-5-mm-6-99-m2/5063022038852_CAPL.prd'));
    }
    if (!tiledFloor) {
      const pieces = Math.max(1, Math.ceil((areas.perimeterM * 1.1) / 2.2));
      lines.push(supply('supply-skirting', 'Listwa MDF GoodHome 60 mm 2,2 m', pieces, 'szt.', 37.98, 'zweryfikowana', `Długość 2,2 m z karty produktu, zapas 10%. Sprawdzono ${D}.`, 'https://www.castorama.pl/listwa-mdf-goodhome-60-mm-biala-lakierowana-decor-4/5059340804392_CAPL.prd'));
    }
  }

  return lines;
}

export function wetZoneM2(design: RoomDesign, floorM2: number): number {
  const wet = design.items.filter((item) => item.kind === 'shower' || item.kind === 'bathtub');
  const wallBand = wet.reduce((sum, item) => sum + (item.widthM + item.depthM) * 2 * Math.min(2, design.heightM), 0);
  return Math.round((floorM2 + wallBand) * 100) / 100;
}

function supply(
  id: string,
  name: string,
  quantity: number,
  unit: string,
  unitPricePLN: number,
  priceKind: SupplyLine['priceKind'],
  note: string,
  sourceUrl: string
): SupplyLine {
  return {
    id,
    name,
    quantity,
    unit,
    unitPricePLN,
    totalPLN: Math.round(quantity * unitPricePLN * 100) / 100,
    priceKind,
    note,
    sourceUrl,
  };
}
