export interface FloorPoint {
  readonly x: number;
  readonly y: number;
}

export function viewPointToNdc(
  localX: number,
  localY: number,
  viewWidth: number,
  viewHeight: number
): { x: number; y: number } {
  const width = Math.max(viewWidth, 1);
  const height = Math.max(viewHeight, 1);
  return {
    x: (localX / width) * 2 - 1,
    y: -((localY / height) * 2 - 1),
  };
}

/**
 * Map a native GL touch into clip space.
 * Touches usually arrive in layout points. The drawing buffer is layout size times the pixel ratio,
 * so the touch is scaled by that ratio before the perspective divide. If a device already reports
 * drawing-buffer pixels, the larger coordinate space is used directly.
 */
export function nativeTouchToNdc(
  localX: number,
  localY: number,
  viewWidth: number,
  viewHeight: number,
  drawingWidth: number,
  drawingHeight: number,
  pixelRatio = 1
): { x: number; y: number } {
  const viewW = Math.max(viewWidth, 1);
  const viewH = Math.max(viewHeight, 1);
  const bufferW = drawingWidth > 1 ? drawingWidth : viewW * Math.max(pixelRatio, 1);
  const bufferH = drawingHeight > 1 ? drawingHeight : viewH * Math.max(pixelRatio, 1);
  const bufferTouch = localX > viewW + 1 || localY > viewH + 1;
  if (bufferTouch) return viewPointToNdc(localX, localY, bufferW, bufferH);
  return viewPointToNdc(localX * (bufferW / viewW), localY * (bufferH / viewH), bufferW, bufferH);
}

export function grabOffset(item: FloorPoint, floorPoint: FloorPoint): FloorPoint {
  return { x: item.x - floorPoint.x, y: item.y - floorPoint.y };
}

export function draggedPosition(floorPoint: FloorPoint, offset: FloorPoint): FloorPoint {
  return { x: floorPoint.x + offset.x, y: floorPoint.y + offset.y };
}

export function slideAlongWall(
  wall: 'north' | 'south' | 'east' | 'west',
  point: FloorPoint,
  room: { lengthM: number; widthM: number },
  inset: number
): FloorPoint {
  if (wall === 'north') return { x: clamp(point.x, inset, room.lengthM - inset), y: inset };
  if (wall === 'south') return { x: clamp(point.x, inset, room.lengthM - inset), y: room.widthM - inset };
  if (wall === 'west') return { x: inset, y: clamp(point.y, inset, room.widthM - inset) };
  return { x: room.lengthM - inset, y: clamp(point.y, inset, room.widthM - inset) };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
