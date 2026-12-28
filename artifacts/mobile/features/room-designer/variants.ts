import { computeRoomAreas } from './geometry';
import { estimateFlooringM2, estimatePaintLiters } from './materials-bridge';
import { countInstallations, isInstallationKind } from './placement';
import type { DesignComparison, RoomDesign } from '@/types/room-designer';

export function compareDesign(design: RoomDesign): DesignComparison {
  const areas = computeRoomAreas(design);
  return {
    floorM2: areas.floorM2,
    netWallM2: areas.netWallM2,
    itemCount: design.items.length,
    furnitureCount: design.items.filter((item) => !isInstallationKind(item.kind)).length,
    wallFinish: design.wallFinish,
    floorFinish: design.floorFinish,
    wallColor: design.wallColor,
    floorColor: design.floorColor,
    paintLiters: estimatePaintLiters(areas.netWallM2),
    flooringM2: estimateFlooringM2(areas.floorM2),
    installations: countInstallations(design.items),
  };
}

export function findVariantSiblings(designs: readonly RoomDesign[], design: RoomDesign): RoomDesign[] {
  if (!design.variantGroupId) return [design];
  return designs
    .filter((entry) => entry.variantGroupId === design.variantGroupId)
    .sort((a, b) => (a.variantLabel ?? '').localeCompare(b.variantLabel ?? ''));
}
