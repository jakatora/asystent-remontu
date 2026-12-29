import { computeRoomAreas, round1 } from './geometry';
import { countInstallations } from './placement';
import { quantityForFinish, resolveFloorMaterial, resolveWallMaterial } from './finish-catalog';
import { estimateSupplies } from './supplies';
import { tiledWallAreaM2 } from './tile-layout';
import type { MaterialSuggestion, RoomDesign } from '@/types/room-designer';

const PAINT_COVERAGE_M2_PER_L = 10;
const PAINT_COATS = 2;
const WASTE = 1.1;
const FLOOR_WASTE = 1.1;

export function estimatePaintLiters(wallM2: number): number {
  return round1((wallM2 * PAINT_COATS) / PAINT_COVERAGE_M2_PER_L * WASTE);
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

  const wallProduct = resolveWallMaterial(design);
  if (wallProduct) {
    const wallArea = wallProduct.wallFinish === 'tiles' ? tiledWallAreaM2(design, areas.netWallM2) : areas.netWallM2;
    const qty = quantityForFinish(wallProduct, wallArea, design.priceOverrides?.[wallProduct.id]);
    suggestions.push({
      materialId: `designer-finish-${wallProduct.id}`,
      name: wallProduct.namePl,
      quantity: qty.liters ?? qty.packages,
      unit: qty.liters != null ? 'l' : 'opak.',
      notes: `${wallProduct.notesPl} Ilość z zapasem ${qty.withWasteM2.toFixed(2).replace('.', ',')} m².`,
    });
  } else if (design.wallFinish === 'paint' || design.wallFinish === 'wallpaper') {
    suggestions.push({
      materialId: 'designer-paint',
      name: design.wallFinish === 'paint' ? 'Farba ścienna' : 'Klej / grunt pod tapetę',
      quantity: estimatePaintLiters(areas.netWallM2),
      unit: 'l',
      notes: 'Szacunek: 2 warstwy, 10 m²/l, +10% zapasu',
    });
  }

  const floorProduct = resolveFloorMaterial(design);
  if (floorProduct) {
    const qty = quantityForFinish(floorProduct, areas.floorM2, design.priceOverrides?.[floorProduct.id]);
    suggestions.push({
      materialId: `designer-finish-${floorProduct.id}`,
      name: floorProduct.namePl,
      quantity: qty.packages,
      unit: 'opak.',
      notes: `${floorProduct.notesPl} Ilość z zapasem ${qty.withWasteM2.toFixed(2).replace('.', ',')} m².`,
    });
  } else {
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
