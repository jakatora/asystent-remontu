import { computeRoomAreas, round1 } from './geometry';
import { countInstallations } from './placement';
import { quantityForFinish, resolveFloorMaterial, resolveWallMaterial } from './finish-catalog';
import { estimateSupplies } from './supplies';
import { finishAreas } from './surface-measure';
import type { MaterialSuggestion, RoomDesign } from '@/types/room-designer';

const PAINT_COVERAGE_M2_PER_L = 10;
const PAINT_COATS = 2;
const WASTE = 1.1;
const FLOOR_WASTE = 1.1;

export function estimatePaintLiters(wallM2: number): number {
  return round1(((wallM2 * PAINT_COATS) / PAINT_COVERAGE_M2_PER_L) * WASTE);
}

export function estimateFlooringM2(floorM2: number): number {
  return round1(floorM2 * FLOOR_WASTE);
}

export function buildMaterialSuggestions(design: RoomDesign): MaterialSuggestion[] {
  const areas = computeRoomAreas(design);
  const suggestions: MaterialSuggestion[] = [
    {
      materialId: 'designer-floor-area',
      name: 'Powierzchnia podłogi',
      quantity: areas.floorM2,
      unit: 'm²',
      notes: `Wymiary ${design.lengthM} × ${design.widthM} m`,
    },
    {
      materialId: 'designer-wall-area',
      name: 'Powierzchnia ścian netto',
      quantity: areas.netWallM2,
      unit: 'm²',
      notes: `Po odjęciu drzwi i okien (${areas.openingM2} m²)`,
    },
  ];

  for (const { product, finish, floor, wall } of finishAreas(design)) {
    if (product) {
      const qty = quantityForFinish(product, floor + wall, design.priceOverrides?.[product.id]);
      suggestions.push({
        materialId: 'designer-finish-' + product.id,
        name: product.namePl,
        quantity: qty.packages,
        unit: product.canLiters ? 'pusz.' : 'opak.',
        notes: product.notesPl + ' Z zapasem ' + qty.withWasteM2.toFixed(2).replace('.', ',') + ' m².',
      });
    } else if (wall && (finish === 'paint' || finish === 'wallpaper')) {
      suggestions.push({
        materialId: finish === 'paint' ? 'designer-paint' : 'designer-wallpaper',
        name: finish === 'paint' ? 'Farba ścienna' : 'Klej / grunt pod tapetę',
        quantity: estimatePaintLiters(wall),
        unit: 'l',
        notes: 'Szacunek dla ' + wall.toFixed(2).replace('.', ',') + ' m²',
      });
    }
  }
  const floorProduct = resolveFloorMaterial(design);
  if (!floorProduct) {
    suggestions.push({
      materialId: 'designer-flooring',
      name:
        design.floorFinish === 'tiles'
          ? 'Płytki podłogowe'
          : design.floorFinish === 'carpet'
            ? 'Wykładzina'
            : design.floorFinish === 'concrete'
              ? 'Posadzka / mikrocement'
              : 'Panele / parkiet',
      quantity: estimateFlooringM2(areas.floorM2),
      unit: 'm²',
      notes: 'Powierzchnia podłogi + 10% zapasu na docinki',
    });
  }

  const tiledFloor = floorProduct?.floorFinish === 'tiles' || (!floorProduct && design.floorFinish === 'tiles');
  if (!tiledFloor) {
    suggestions.push({
      materialId: 'designer-skirting',
      name: 'Listwy przypodłogowe',
      quantity: round1(areas.perimeterM * WASTE),
      unit: 'mb',
      notes: 'Obwód pomieszczenia + 10% zapasu',
    });
  }

  const installations = countInstallations(design.items);
  if (installations.outlets > 0) {
    suggestions.push({
      materialId: 'designer-outlets',
      name: 'Gniazdka elektryczne',
      quantity: installations.outlets,
      unit: 'szt.',
      notes: 'Liczba gniazdek z warstwy instalacji konfiguratora',
    });
  }
  if (installations.switches > 0) {
    suggestions.push({
      materialId: 'designer-switches',
      name: 'Włączniki światła',
      quantity: installations.switches,
      unit: 'szt.',
      notes: 'Liczba włączników z warstwy instalacji konfiguratora',
    });
  }
  if (installations.lightPoints > 0) {
    suggestions.push({
      materialId: 'designer-light-points',
      name: 'Punkty świetlne',
      quantity: installations.lightPoints,
      unit: 'szt.',
      notes: 'Punkty sufitowe i ścienne z warstwy instalacji konfiguratora',
    });
  }

  for (const supply of estimateSupplies(design)) {
    suggestions.push({
      materialId: supply.id,
      name: supply.name,
      quantity: supply.quantity,
      unit: supply.unit,
      notes: `${supply.note} ${supply.sourceUrl}`,
    });
  }

  return suggestions;
}
