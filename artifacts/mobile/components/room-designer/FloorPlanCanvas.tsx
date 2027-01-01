import React, { useMemo, useRef, useState } from 'react';
import { PanResponder, View } from 'react-native';
import Svg, { Circle, G, Line, Rect, Text as SvgText } from 'react-native-svg';
import { collidingIds, findClearanceIssues, frontClearanceBox, itemAabb, itemFootprint } from '@/features/room-designer/geometry';
import { getCatalogItem } from '@/features/room-designer/catalog';
import { isInstallationKind, isWallMountedKind, visiblePlanItems } from '@/features/room-designer/placement';
import { Colors } from '@/constants/colors';
import { resolveFloorMaterial } from '@/features/room-designer/finish-catalog';
import { layoutTiles, orientedTileSize } from '@/features/room-designer/tile-layout';
import { pointInRoom, roomOutline, roomShapeOf } from '@/features/room-designer/room-shape';
import { Polygon } from 'react-native-svg';
import type { PlacedItem, RoomDesign } from '@/types/room-designer';

interface FloorPlanCanvasProps {
  design: RoomDesign;
  selectedItemId: string | null;
  selectedOpeningId?: string | null;
  onSelectItem: (id: string | null) => void;
  onSelectOpening?: (id: string | null) => void;
  onMoveItem: (id: string, x: number, y: number, recordHistory: boolean) => void;
}

export function FloorPlanCanvas({
  design,
  selectedItemId,
  selectedOpeningId = null,
  onSelectItem,
  onSelectOpening,
  onMoveItem,
}: FloorPlanCanvasProps) {
  const [size, setSize] = useState({ width: 320, height: 280 });
  const dragRef = useRef<{ id: string; offsetX: number; offsetY: number } | null>(null);
  const collisions = useMemo(() => collidingIds(design.items), [design.items]);
  const clearance = useMemo(() => new Set(findClearanceIssues(design).map((issue) => issue.itemId)), [design]);
  const planItems = useMemo(() => visiblePlanItems(design), [design]);

  const pad = Math.max(28, Math.min(52, Math.min(size.width, size.height) * 0.12));
  const scale = Math.min(
    (size.width - pad * 2) / Math.max(design.lengthM, 0.1),
    (size.height - pad * 2) / Math.max(design.widthM, 0.1)
  );
  const originX = (size.width - design.lengthM * scale) / 2;
  const originY = (size.height - design.widthM * scale) / 2;

  const toScreen = (x: number, y: number) => ({ x: originX + x * scale, y: originY + y * scale });
  const toWorld = (sx: number, sy: number) => ({ x: (sx - originX) / scale, y: (sy - originY) / scale });

  const hitItem = (sx: number, sy: number): PlacedItem | null => {
    const world = toWorld(sx, sy);
    for (let i = planItems.length - 1; i >= 0; i--) {
      const item = planItems[i];
      const box = itemAabb(item);
      if (world.x >= box.minX && world.x <= box.maxX && world.y >= box.minY && world.y <= box.maxY) {
        return item;
      }
    }
    return null;
  };

  const hitOpening = (sx: number, sy: number) => {
    const world = toWorld(sx, sy);
    for (const opening of design.openings) {
      const along = opening.wall === 'north' || opening.wall === 'south';
      if (along) {
        const y = opening.wall === 'north' ? 0 : design.widthM;
        if (Math.abs(world.y - y) <= 0.18 && world.x >= opening.offsetM && world.x <= opening.offsetM + opening.widthM) {
          return opening;
        }
      } else {
        const x = opening.wall === 'west' ? 0 : design.lengthM;
        if (Math.abs(world.x - x) <= 0.18 && world.y >= opening.offsetM && world.y <= opening.offsetM + opening.widthM) {
          return opening;
        }
      }
    }
    return null;
  };

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          const item = hitItem(locationX, locationY);
          if (!item) {
            const opening = hitOpening(locationX, locationY);
            onSelectItem(null);
            onSelectOpening?.(opening?.id ?? null);
            dragRef.current = null;
            return;
          }
          onSelectOpening?.(null);
          const world = toWorld(locationX, locationY);
          dragRef.current = { id: item.id, offsetX: world.x - item.x, offsetY: world.y - item.y };
          onSelectItem(item.id);
        },
        onPanResponderMove: (evt) => {
          if (!dragRef.current) return;
          const { locationX, locationY } = evt.nativeEvent;
          const world = toWorld(locationX, locationY);
          onMoveItem(dragRef.current.id, world.x - dragRef.current.offsetX, world.y - dragRef.current.offsetY, false);
        },
        onPanResponderRelease: (evt) => {
          if (!dragRef.current) return;
          const { locationX, locationY } = evt.nativeEvent;
          const world = toWorld(locationX, locationY);
          onMoveItem(dragRef.current.id, world.x - dragRef.current.offsetX, world.y - dragRef.current.offsetY, true);
          dragRef.current = null;
        },
      }),
    [design, planItems, originX, originY, scale, onMoveItem, onSelectItem, onSelectOpening]
  );

  const gridLines: React.ReactNode[] = [];
  if (design.snapEnabled) {
    const outline = roomOutline(design);
    const bounds = {
      minX: Math.min(...outline.map((point) => point.x)),
      maxX: Math.max(...outline.map((point) => point.x)),
      minY: Math.min(...outline.map((point) => point.y)),
      maxY: Math.max(...outline.map((point) => point.y)),
    };
    for (let x = bounds.minX; x <= bounds.maxX + 0.001; x += design.gridM * 5) {
      for (let y = bounds.minY; y < bounds.maxY - 0.001; y += design.gridM) {
        const nextY = Math.min(bounds.maxY, y + design.gridM);
        if (!pointInRoom((x + x) / 2, (y + nextY) / 2, outline, 0.01)) continue;
        const a = toScreen(x, y);
        const b = toScreen(x, nextY);
        gridLines.push(<Line key={`gx-${x}-${y}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#E2E8F0" strokeWidth={1} />);
      }
    }
    for (let y = bounds.minY; y <= bounds.maxY + 0.001; y += design.gridM * 5) {
      for (let x = bounds.minX; x < bounds.maxX - 0.001; x += design.gridM) {
        const nextX = Math.min(bounds.maxX, x + design.gridM);
        if (!pointInRoom((x + nextX) / 2, y, outline, 0.01)) continue;
        const a = toScreen(x, y);
        const b = toScreen(nextX, y);
        gridLines.push(<Line key={`gy-${y}-${x}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#E2E8F0" strokeWidth={1} />);
      }
    }
  }

  return (
    <View
      style={{ flex: 1, width: '100%', height: '100%', backgroundColor: '#F8FAFC', borderRadius: 16, overflow: 'hidden' }}
      onLayout={(e) =>
        setSize({
          width: Math.max(1, e.nativeEvent.layout.width),
          height: Math.max(1, e.nativeEvent.layout.height),
        })
      }
      {...pan.panHandlers}
      testID="floor-plan-canvas"
    >
      <Svg width={size.width} height={size.height}>
        {roomShapeOf(design) === 'rect' ? (
          <Rect
            x={originX}
            y={originY}
            width={design.lengthM * scale}
            height={design.widthM * scale}
            fill={design.floorColor}
            stroke="#0F172A"
            strokeWidth={3}
          />
        ) : (
          <Polygon
            points={roomOutline(design).map((point) => `${originX + point.x * scale},${originY + point.y * scale}`).join(' ')}
            fill={design.floorColor}
            stroke="#0F172A"
            strokeWidth={3}
          />
        )}
        {floorTileLines(design, originX, originY, scale)}
        {gridLines}
        {design.openings.map((opening) => {
          const along = opening.wall === 'north' || opening.wall === 'south';
          const start = along
            ? toScreen(opening.offsetM, opening.wall === 'north' ? 0 : design.widthM)
            : toScreen(opening.wall === 'west' ? 0 : design.lengthM, opening.offsetM);
          const length = opening.widthM * scale;
          return (
            <Rect
              key={opening.id}
              x={along ? start.x : start.x - 4}
              y={along ? start.y - 4 : start.y}
              width={Math.max(0, along ? length : 8)}
              height={Math.max(0, along ? 8 : length)}
              fill={opening.kind === 'door' ? '#92400E' : '#38BDF8'}
              stroke={opening.id === selectedOpeningId ? Colors.primary : 'transparent'}
              strokeWidth={opening.id === selectedOpeningId ? 2 : 0}
            />
          );
        })}
        {planItems.map((item) => {
          const box = itemAabb(item);
          const tl = toScreen(box.minX, box.minY);
          const footprint = itemFootprint(item);
          const selected = item.id === selectedItemId;
          const bad = collisions.has(item.id);
          const tight = clearance.has(item.id);
          const catalog = getCatalogItem(item.kind);
          const front = catalog.clearanceFrontM > 0 ? frontClearanceBox(item, catalog.clearanceFrontM) : null;
          const frontTl = front ? toScreen(front.minX, front.minY) : null;
          const install = isInstallationKind(item.kind);
          const wallMounted = isWallMountedKind(item.kind);
          const drawW = Math.max(footprint.width * scale, wallMounted || install ? 18 : 8);
          const drawH = Math.max(footprint.depth * scale, wallMounted ? 14 : install ? 10 : 8);
          const drawX = tl.x + (footprint.width * scale - drawW) / 2;
          const drawY = tl.y + (footprint.depth * scale - drawH) / 2;
          const cx = tl.x + (footprint.width * scale) / 2;
          const cy = tl.y + (footprint.depth * scale) / 2;
          const marker = item.kind === 'outlet' ? 'G' : item.kind === 'light-switch' ? 'W' : 'P';
          return (
            <G key={item.id}>
              {front && frontTl && (selected || tight) && (
                <Rect
                  x={frontTl.x}
                  y={frontTl.y}
                  width={Math.max(0, (front.maxX - front.minX) * scale)}
                  height={Math.max(0, (front.maxY - front.minY) * scale)}
                  fill={tight ? 'rgba(239,68,68,0.12)' : 'rgba(59,130,246,0.10)'}
                  stroke={tight ? '#EF4444' : '#93C5FD'}
                  strokeDasharray="4 3"
                />
              )}
              {item.kind === 'ceiling-lamp' ? (
                <Circle
                  cx={cx}
                  cy={cy}
                  r={7}
                  fill="#FDE68A"
                  stroke={selected ? Colors.primary : '#B45309'}
                  strokeWidth={selected ? 2.5 : 1.4}
                />
              ) : install ? (
                <>
                  <Circle
                    cx={cx}
                    cy={cy}
                    r={8}
                    fill={item.kind === 'outlet' ? '#FFFFFF' : item.kind === 'light-switch' ? '#FEF3C7' : '#FDE68A'}
                    stroke={selected ? Colors.primary : item.kind === 'outlet' ? '#0F172A' : '#B45309'}
                    strokeWidth={selected ? 2.5 : 1.6}
                  />
                  <SvgText x={cx} y={cy + 3} fill="#0F172A" fontSize={8} fontWeight="700" textAnchor="middle">
                    {marker}
                  </SvgText>
                </>
              ) : (
                <Rect
                  x={drawX}
                  y={drawY}
                  width={drawW}
                  height={drawH}
                  rx={4}
                  fill={item.color}
                  stroke={bad ? '#EF4444' : selected ? Colors.primary : wallMounted ? '#0369A1' : '#0F172A'}
                  strokeWidth={selected || bad ? 2.5 : wallMounted ? 1.8 : 1}
                  strokeDasharray={wallMounted ? '5 3' : undefined}
                  opacity={0.92}
                />
              )}
              {!install && !wallMounted && item.kind !== 'ceiling-lamp' && item.kind !== 'rug' && drawW > 36 && drawH > 16 && cy > originY + 16 && (
                <SvgText
                  x={cx}
                  y={cy + 3}
                  fill="#0F172A"
                  fontSize={10}
                  fontWeight="600"
                  textAnchor="middle"
                >
                  {item.name}
                </SvgText>
              )}
            </G>
          );
        })}
        {roomShapeOf(design) === 'rect' ? (
          <>
            <SvgText x={originX + (design.lengthM * scale) / 2} y={originY - 16} fill="#64748B" fontSize={11} textAnchor="middle">
              {`${design.lengthM.toFixed(2).replace('.', ',')} m`}
            </SvgText>
            <SvgText
              x={originX + design.lengthM * scale + 8}
              y={originY + (design.widthM * scale) / 2}
              fill="#64748B"
              fontSize={11}
              textAnchor="start"
            >
              {`${design.widthM.toFixed(2).replace('.', ',')} m`}
            </SvgText>
          </>
        ) : (
          roomOutline(design).map((point, index, points) => {
            const next = points[(index + 1) % points.length];
            const length = Math.hypot(next.x - point.x, next.y - point.y);
            const mx = originX + ((point.x + next.x) / 2) * scale;
            const my = originY + ((point.y + next.y) / 2) * scale;
            const horizontal = Math.abs(next.x - point.x) >= Math.abs(next.y - point.y);
            return (
              <SvgText
                key={`dim-${index}`}
                x={horizontal ? mx : mx + (point.x < design.lengthM / 2 ? -8 : 8)}
                y={horizontal ? my + (point.y < design.widthM / 2 ? -8 : 14) : my}
                fill="#64748B"
                fontSize={10}
                textAnchor={horizontal ? 'middle' : point.x < design.lengthM / 2 ? 'end' : 'start'}
              >
                {`${length.toFixed(2).replace('.', ',')} m`}
              </SvgText>
            );
          })
        )}
      </Svg>
    </View>
  );
}

function floorTileLines(
  design: RoomDesign,
  originX: number,
  originY: number,
  scale: number
) {
  const material = resolveFloorMaterial(design);
  if (!material || material.tileWM <= 0 || material.tileHM <= 0 || material.floorFinish !== 'tiles') return null;
  const size = orientedTileSize(material, design.floorTileDirection);
  if (size.w * scale < 4 || size.h * scale < 4) return null;
  return layoutTiles(design.lengthM, design.widthM, size.w, size.h, design.floorTileOffset).map((tile, index) => (
    <Rect
      key={`tile-${index}`}
      x={originX + tile.x * scale}
      y={originY + tile.y * scale}
      width={tile.w * scale}
      height={tile.h * scale}
      fill="none"
      stroke={floorLineColor(design.floorColor)}
      strokeWidth={1}
    />
  ));
}

function floorLineColor(hex: string): string {
  const value = hex.replace('#', '');
  const n = parseInt(value.length === 3 ? value.split('').map((c) => c + c).join('') : value, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const dark = (r * 299 + g * 587 + b * 114) / 1000 < 90;
  return dark ? 'rgba(226,232,240,0.7)' : 'rgba(15,23,42,0.28)';
}
