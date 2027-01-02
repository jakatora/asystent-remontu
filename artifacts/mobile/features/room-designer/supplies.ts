import { wetZoneM2 } from './wet-zones';
export { wetZoneM2 } from './wet-zones';
import { clinkerSupplies } from './clinker';
import { steguSupplies } from './wall-supplies';
import { linerioSupply } from './linerio-glue';
import { adhesiveNeed, decimal } from './adhesive';
import { packPicture, supplySets, type PackSet } from './supply-range';
import { stores, type Store } from './store-finishes';
import type { SupplyFamily } from '@/types/room-designer';
import { computeRoomAreas } from './geometry';
import { resolveFloorMaterial, resolveWallMaterial, isDecorativeTile } from './finish-catalog';
import { finishAreas } from './surface-measure';
import { DEFAULT_DEPTH_MM, groutKg, groutOffers } from './grout';
import type { TileGrid, RoomDesign } from '@/types/room-designer';

export interface SupplyLine {
  readonly image?: string;
  readonly family?: SupplyFamily;
  readonly clinker?: { readonly tone: TileGrid['grout'] };
  readonly demand?: number;
  readonly owned?: boolean;
  readonly shop?: Store;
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

const D = '01.01.2027';
export const productName = {
  adhesive: 'Klej Atlas Plus',
  waterproofing: 'Folia w płynie Ceresit CL 51',
  silicone: 'Silikon sanitarny Soudal biały',
};
export function packName(family: SupplyFamily, size: number) {
  return productName[family] + ' ' + (family === 'silicone' ? '280 ml' : size + ' kg');
}
export function supplyPacks(d: RoomDesign, family: SupplyFamily, pack: PackSet, note: string): SupplyLine[] {
  const plan = d.supplyPlans?.[family];
  return pack.choices.map(({ offer: p, quantity }) => {
    const owned = plan?.owned;
    const line = supply(
      p.id,
      packName(family, p.size),
      (quantity * pack.demand) / pack.capacity,
      p.unit,
      p.value,
      p.manual ? 'orientacyjna' : 'zweryfikowana',
      stores[p.store] +
        ' · ' +
        (p.manual ? 'cena własna' : p.fetchedAt.split('-').reverse().join('.')) +
        '. ' +
        note,
      p.sourceUrl
    );
    return {
      ...line,
      quantity,
      owned,
      family,
      demand: pack.demand,
      shop: plan?.shop,
      image: p.image,
      totalPLN: owned ? 0 : Math.round(quantity * p.value * 100) / 100,
    };
  });
}
function range(d: RoomDesign, family: SupplyFamily, demand: number, note: string) {
  if (demand <= 0) return [];
  return supplyPacks(d, family, supplySets(d, family, demand).active, note);
}

export function estimateSupplies(design: RoomDesign): SupplyLine[] {
  const areas = computeRoomAreas(design);
  const floor = resolveFloorMaterial(design);
  const wall = resolveWallMaterial(design);
  const lines: SupplyLine[] = [];
  const tiledFloor = design.floorFinish === 'tiles' || floor?.floorFinish === 'tiles';
  const wallTileM2 = tiledWallProductAreaM2(design);
  const tiledWall = wallTileM2 > 0;
  const surfaces = finishAreas(design);
  const painted = surfaces
    .filter((g) => g.finish === 'paint' && g.product)
    .reduce((sum, g) => sum + g.wall + (g.ceiling ?? 0), 0);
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
    const glue = adhesiveNeed(design);
    lines.push(...range(design, 'adhesive', glue.kg, glue.note));
    const groups = new Map<TileGrid['grout'], { kg: number; details: Set<string> }>();
    let fallbackM2 = 0;
    for (const { product, floor, wall, finish } of finishAreas(design)) {
      const addGrout = (area: number, grid?: TileGrid) => {
        if (!area) return;
        if (product?.look === 'mozaika') {
          // Counting joints on the outside of a sheet misses all the tesserae.
          const rate = grid?.mosaicRates?.[product.id];
          if (grid && rate) {
            const entry = groups.get(grid.grout) ?? { kg: 0, details: new Set<string>() };
            entry.kg += area * rate;
            entry.details.add('mozaika · wpisano ' + String(rate).replace('.', ',') + ' kg/m²');
            groups.set(grid.grout, entry);
          }
          return;
        }
        if (!grid?.jointMm || !product || !(product.tileWM > 0 && product.tileHM > 0)) {
          fallbackM2 += area;
          return;
        }
        const entry = groups.get(grid.grout) ?? { kg: 0, details: new Set<string>() };
        entry.kg += groutKg(area, product.tileWM, product.tileHM, grid);
        entry.details.add(
          grid.jointMm +
            ' mm, głębokość ' +
            String(grid.depthMm ?? DEFAULT_DEPTH_MM).replace('.', ',') +
            ' mm'
        );
        groups.set(grid.grout, entry);
      };
      if (tiledFloor) addGrout(floor, design.floorTileGrid);
      if (!isDecorativeTile(product) && (product?.wallFinish === 'tiles' || (!product && finish === 'tiles')))
        addGrout(wall, design.wallTileGrid);
    }
    for (const [color, { kg, details }] of groups) {
      const offer = groutOffers[color];
      lines.push(
        supply(
          'supply-grout-' + color,
          offer.name,
          kg / 2,
          'opak.',
          offer.value,
          'orientacyjna',
          ([...details].some(d=>d.startsWith('mozaika')) ? 'Szacowane zużycie z uwzględnieniem danych użytkownika · ' : 'Szacowane zużycie według karty Atlas · ') +
            kg.toFixed(2).replace('.', ',') +
            ' kg. Fuga ' +
            [...details].join(' / ') +
            '. Cena za 2 kg z dnia ' +
            offer.fetchedAt +
            '.',
          offer.sourceUrl
        )
      );
    }
    if (fallbackM2 > 0)
      lines.push(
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
      ...range(
        design,
        'silicone',
        (areas.perimeterM * 1.1) / 12,
        'Szacunek według obwodu ' +
          decimal(areas.perimeterM) +
          ' m i 10% zapasu. Przyjęto 12 m na 280 ml. Sprawdź długość i przekrój spoiny.'
      )
    );
  }

  if (design.roomType === 'lazienka' && (tiledFloor || tiledWall)) {
    const wetM2 =
      design.waterproofingScope === 'room'
        ? areas.floorM2 + areas.netWallM2
        : wetZoneM2(design, areas.floorM2);
    const kg = wetM2 * 1.1;
    const scope =
      design.waterproofingScope === 'room'
        ? 'całe pomieszczenie'
        : 'podłoga i przyległe ściany do 35 cm od wanny (do 1,2 m) lub prysznica (do 2 m)';
    lines.push(
      ...range(
        design,
        'waterproofing',
        kg,
        'Szacowany zakres · ' +
          scope +
          ' · ' +
          decimal(wetM2) +
          ' m² × 1,1 kg/m² za dwie warstwy ≈ ' +
          decimal(kg) +
          ' kg. Sprawdź rzeczywisty zakres uszczelnienia.'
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

  const glue = linerioSupply(design, surfaces);
  if (glue) lines.push(glue);
  lines.push(...steguSupplies(design, surfaces), ...clinkerSupplies(design, surfaces));
  return lines;
}

export function supplyAreas(design: RoomDesign): {
  tiledFloorM2: number;
  tiledWallM2: number;
  waterproofM2: number;
} {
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
    // Decorative brick has no confirmed ceramic adhesive or joint system.
    .filter((g) => !isDecorativeTile(g.product) && (g.product?.wallFinish === 'tiles' || (!g.product && g.finish === 'tiles')))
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
    image: packPicture(sourceUrl),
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
