import {muralPlanLines} from '@/features/room-designer/mural-layout';
import { tubProfile, tubPath, tubRim } from '@/features/room-designer/tub-profile';
import { bathTap } from '@/features/room-designer/bath-tap-products';
import { mixerGeometry } from '@/features/room-designer/bath-tap-fit';
import {tapFinish} from '@/features/room-designer/tap-products';
import { bathFor, showerOutline } from '@/features/room-designer/shower-trays';
import { SinkSymbol } from './SinkSymbol';
import { installedSink, sinkLocal, sinkWorktops } from '@/features/room-designer/sink-layout';
import {wallItemsBlockingOpenings} from '@/features/room-designer/openings-audit';
import React, { useMemo, useRef, useState } from 'react';
import { curvedRug, rugContains, rugSurface } from '@/features/room-designer/rug-layout';
import { PanResponder, Platform, View, type GestureResponderEvent } from 'react-native';
import { openingProduct, productTone, passageConflicts, swingConflicts, swingPlan } from '@/features/room-designer/opening-products';
import Svg, { Circle, Ellipse, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import {
  collidingIds,
  findClearanceIssues,
  openingClearance,
  furnitureClearanceBox,
  itemAabb,
  itemFootprint,
} from '@/features/room-designer/geometry';
import { isInstallationKind, isWallMountedKind, visiblePlanItems } from '@/features/room-designer/placement';
import { isDevice } from '@/features/room-designer/electric-kind';
import { stackedWith } from '@/features/room-designer/fixture-placement';
import { Colors } from '@/constants/colors';
import { resolveFloorMaterial } from '@/features/room-designer/finish-catalog';
import { GROUT, layoutTiles, orientedTileSize } from '@/features/room-designer/tile-layout';
import { roomOutline, roomShapeOf, openingStart, outlineBounds } from '@/features/room-designer/room-shape';
import { ClipPath, Defs, Polygon } from 'react-native-svg';
import type { PlacedItem, RoomDesign } from '@/types/room-designer';

// For small default pieces use a familiar short label that fits entirely
// inside the footprint. Keep the product or custom name on selected models.
const planCaptions = new Map<string, readonly [number, string][]>([
  ['Krzesło biurowe', [[88, 'Krzesło biurowe'], [44, 'Krzesło'], [26, 'Krz.']]],
  ['Krzesło', [[44, 'Krzesło'], [26, 'Krz.']]],
  ['Roślina', [[44, 'Roślina'], [30, 'Rośl.']]],
  ['Umywalka', [[56, 'Umywalka'], [38, 'Umyw.'], [27, 'Um.']]],
  ['Regał', [[33, 'Regał'], [27, 'Reg.']]],
  ['Szafa', [[33, 'Szafa']]],
  ['Biurko', [[38, 'Biurko']]],
]);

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
  const dragRef = useRef<{
    id: string; x: number; y: number; pageX: number; pageY: number; scale: number;
    lastX: number; lastY: number; moved: boolean;
  } | null>(null);
  const collisions = useMemo(() => collidingIds(design.items,design.heightM), [design.items,design.heightM]);
  const clearance = useMemo(() => new Set(findClearanceIssues(design).map((issue) => issue.itemId)), [design]);
  const obstructions = useMemo(() => {
    const items = new Set<string>();
    const passage = new Set<string>();
    const swing = new Set<string>();
    for(const entry of wallItemsBlockingOpenings(design)){
      items.add(entry.itemId);
      swing.add(entry.openingId);
    }
    for (const o of design.openings) {
      for (const item of passageConflicts(design,o)) {
        items.add(item.id);
        passage.add(o.id);
      }
      for (const item of swingConflicts(design,o)) {
        items.add(item.id);
        swing.add(o.id);
      }
    }
    return { items, passage, swing };
  },[design]);
  const planItems = useMemo(() => visiblePlanItems(design).sort((a,b)=>Number(b.kind==='rug')-Number(a.kind==='rug')||Number(isDevice(a.kind))-Number(isDevice(b.kind))), [design]);

  const pad = Math.max(28, Math.min(52, Math.min(size.width, size.height) * 0.12));
  const bounds = outlineBounds(roomOutline(design));
  const spanX = bounds.maxX - bounds.minX,
    spanY = bounds.maxY - bounds.minY;
  const scale = Math.max(0.01, Math.min((size.width - pad * 2) / spanX, (size.height - pad * 2) / spanY));
  // Keep the entire width (including the unit) inside a narrow modal. Pinch neither
  // the plan nor the hit targets when the existing margin is already sufficient.
  const horizontalSpace = size.width - spanX * scale;
  const unitSpace = design.widthM >= 10 ? 48 : 43;
  const originX = Math.min(horizontalSpace / 2, horizontalSpace - unitSpace) - bounds.minX * scale;
  const originY = (size.height - spanY * scale) / 2 - bounds.minY * scale;
  const outline = roomOutline(design)
    .map((p) => [originX + p.x * scale, originY + p.y * scale].join(','))
    .join(' ');
  const clipId = 'plan' + React.useId().replace(/[^a-zA-Z0-9]/g, '');

  const toScreen = (x: number, y: number) => ({ x: originX + x * scale, y: originY + y * scale });
  const toWorld = (sx: number, sy: number) => ({ x: (sx - originX) / scale, y: (sy - originY) / scale });

  const hitItem = (sx: number, sy: number): PlacedItem | null => {
    const world = toWorld(sx, sy);
    for (let i = planItems.length - 1; i >= 0; i--) {
      const item = planItems[i];
      if(item.kind==='rug'&&!rugContains(item,world.x,world.y))continue;
      const box = itemAabb(item);
      // Hit-test at least the visible wall symbol, even for a 3 mm mirror.
      const wall=isWallMountedKind(item.kind)||isDevice(item.kind);
      const dx=wall?Math.max(0,9/scale-(box.maxX-box.minX)/2):0;
      const dy=wall?Math.max(0,(isDevice(item.kind)?9:7)/scale-(box.maxY-box.minY)/2):0;
      if (world.x >= box.minX-dx && world.x <= box.maxX+dx && world.y >= box.minY-dy && world.y <= box.maxY+dy) {
        return item;
      }
    }
    return null;
  };

  const hitOpening = (sx: number, sy: number) => {
    const world = toWorld(sx, sy);
    for (const opening of design.openings) {
      const start = openingStart(design, opening);
      const distance = start.along ? world.y - start.y : world.x - start.x;
      const delta = start.along ? world.x - start.x : world.y - start.y;
      if (Math.abs(distance) <= 0.18 && delta >= 0 && delta <= opening.widthM) return opening;
    }
    return null;
  };

  // Selection and collision notices can resize the canvas during a drag. Measure the
  // full pointer displacement in the scale captured at touch-down, not each new layout.
  const pan = useMemo(() => {
    const update = (evt: GestureResponderEvent, release: boolean) => {
      const drag = dragRef.current;
      if (!drag) return;
      const { pageX, pageY } = evt.nativeEvent;
      const dx = pageX - drag.pageX;
      const dy = pageY - drag.pageY;
      if (Number.isFinite(dx) && Number.isFinite(dy) && (drag.moved || Math.hypot(dx, dy) >= 4)) {
        drag.moved = true;
        drag.lastX = drag.x + dx / drag.scale;
        drag.lastY = drag.y + dy / drag.scale;
      }
      if (drag.moved) onMoveItem(drag.id, drag.lastX, drag.lastY, release);
      if (release) dragRef.current = null;
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const { locationX, locationY, pageX, pageY } = evt.nativeEvent;
        const item = hitItem(locationX, locationY);
        if (!item) {
          const opening = hitOpening(locationX, locationY);
          onSelectItem(null);
          onSelectOpening?.(opening?.id ?? null);
          dragRef.current = null;
          return;
        }
        onSelectOpening?.(null);
        const { id, x, y } = item;
        dragRef.current = { id, x, y, pageX, pageY, scale, lastX: x, lastY: y, moved: false };
        onSelectItem(id);
      },
      onPanResponderMove: (evt) => update(evt, false),
      onPanResponderRelease: (evt) => update(evt, true),
      onPanResponderTerminate: () => {
        const drag = dragRef.current;
        if (drag?.moved) onMoveItem(drag.id, drag.lastX, drag.lastY, true);
        dragRef.current = null;
      },
    });
  }, [design, planItems, originX, originY, scale, onMoveItem, onSelectItem, onSelectOpening]);

  const gridLines: React.ReactNode[] = [];
  if (design.snapEnabled) {
    for (let x = 0; x <= design.lengthM + 0.001; x += design.gridM * 5) {
      const a = toScreen(x, 0);
      const b = toScreen(x, design.widthM);
      gridLines.push(<Line key={`gx-${x}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#E2E8F0" strokeWidth={1} />);
    }
    for (let y = 0; y <= design.widthM + 0.001; y += design.gridM * 5) {
      const a = toScreen(0, y);
      const b = toScreen(design.lengthM, y);
      gridLines.push(<Line key={`gy-${y}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#E2E8F0" strokeWidth={1} />);
    }
  }

  return (
    <View
      style={{
        flex: 1,
        width: '100%',
        height: '100%',
        ...(Platform.OS === 'web' ? { userSelect: 'none' as const, touchAction: 'none' as const } : {}),
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        overflow: 'hidden',
      }}
      onLayout={(e) =>
        setSize({
          width: Math.max(1, e.nativeEvent.layout.width),
          height: Math.max(1, e.nativeEvent.layout.height),
        })
      }
      {...pan.panHandlers}
      testID="floor-plan-canvas"
    >
      <Svg width={size.width} height={size.height} pointerEvents="none">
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
          <Polygon points={outline} fill={design.floorColor} stroke="#0F172A" strokeWidth={3} />
        )}
        <Defs>
          <ClipPath id={clipId}>
            <Polygon points={outline} />
          </ClipPath>
        </Defs>
        <G clipPath={'url(#' + clipId + ')'}>
          {floorTileLines(design, originX, originY, scale)}
          {gridLines}
        </G>
        {muralPlanLines(design).map(({wall,x1,x2,y1,y2,color})=>{
          const a=toScreen(x1,y1),b=toScreen(x2,y2);
          return <G key={'mural-'+wall}>
            <Line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#F8FAFC" strokeWidth={6}/>
            <Line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={color} strokeWidth={4}/>
          </G>;
        })}
        {design.openings.map((opening) => {
          const { x, y, along } = openingStart(design, opening);
          const start = toScreen(x, y);
          const length = opening.widthM * scale;
          const swing=swingPlan(design,opening);
          const tone=productTone(openingProduct(opening.shopKey,opening.kind));
          const blocked=obstructions.swing.has(opening.id);
          const entry=obstructions.passage.has(opening.id)?openingClearance(design,opening):null;
          const entrance=entry?toScreen(entry.minX,entry.minY):null;
          const color=blocked?'#B91C1C':'#25616E';
          let arc='';
          let arrow='';
          if(swing && opening.swing==='out'){
            // Use a short arrow across the wall so an exterior arc never runs off the canvas.
            const mx=start.x+(along?length/2:0),my=start.y+(along?0:length/2);
            const sx=along?0:swing.dx,sy=along?swing.dy:0;
            const pt=(normal:number,side=0)=>(mx+sx*normal+sy*side)+' '+(my+sy*normal-sx*side);
            arrow='M'+pt(-14)+'L'+pt(9)+'M'+pt(4,5)+'L'+pt(9)+'L'+pt(4,-5);
          } else if(swing){
            const h=toScreen(swing.hx,swing.hy),r=scale*swing.r;
            const x=h.x+swing.dx*r,y=h.y+swing.dy*r;
            const sweep=(swing.dx*swing.dy*(swing.along?1:-1))>0?1:0;
            arc='M'+h.x+' '+h.y+'L'+(swing.along?x:h.x)+' '+(swing.along?h.y:y)+
              ' A'+r+' '+r+' 0 0 '+sweep+' '+(swing.along?h.x:x)+' '+(swing.along?y:h.y)+'Z';
          }
          return (
            <G key={opening.id}>
            {entry && entrance && (
              <Rect x={entrance.x} y={entrance.y}
                width={(entry.maxX-entry.minX)*scale} height={(entry.maxY-entry.minY)*scale}
                fill="#EF4444" fillOpacity={0.12} stroke="#B91C1C" strokeWidth={1.5} strokeDasharray="4 2"/>
            )}
            {!!arc&&<Path d={arc} fill={color} fillOpacity={0.14} stroke={color} strokeWidth={1.5} strokeDasharray="4 2"/>}
            <Rect
              x={along ? start.x : start.x - 4}
              y={along ? start.y - 4 : start.y}
              width={Math.max(0, along ? length : 8)}
              height={Math.max(0, along ? 8 : length)}
              fill={blocked?'#B91C1C':opening.kind === 'door' ? tone??'#92400E' : '#38BDF8'}
              stroke={opening.id === selectedOpeningId ? Colors.primary : tone?'#475569':'transparent'}
              strokeWidth={opening.id === selectedOpeningId ? 2 : tone?1:0}
            />
            {!!arrow&&<Path d={arrow} fill="none" stroke={entry?"#B91C1C":"#075985"} strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round"/>}
            </G>
          );
        })}
        {planItems.map((item, index) => {
          const stack = stackedWith(planItems, item);
          const onTop = stack.length > 0 && stack.every((other) => planItems.indexOf(other) < index);
          const box = itemAabb(item);
          const tl = toScreen(box.minX, box.minY);
          const footprint = itemFootprint(item);
          const selected = item.id === selectedItemId || (isDevice(item.kind) && stack.some(o=>o.id===selectedItemId));
          const bad = collisions.has(item.id) || obstructions.items.has(item.id);
          const tight = clearance.has(item.id);
          const front = furnitureClearanceBox(design, item);
          const frontTl = front ? toScreen(front.minX, front.minY) : null;
          const rug=item.kind==='rug'?rugSurface(item):undefined;
          const install = isInstallationKind(item.kind);
          const wallMounted = isWallMountedKind(item.kind);
          const drawW = Math.max(footprint.width * scale, wallMounted || install ? 18 : 8);
          const drawH = Math.max(footprint.depth * scale, wallMounted ? 14 : install ? 10 : 8);
          const drawX = tl.x + (footprint.width * scale - drawW) / 2;
          const drawY = tl.y + (footprint.depth * scale - drawH) / 2;
          const cx = tl.x + (footprint.width * scale) / 2;
          const cy = tl.y + (footprint.depth * scale) / 2;
          const cabinet = item.kind === 'kitchen-counter' && item.model;
          const caption = cabinet ? Math.round(item.widthM * 1000) / 10 + ' cm' :
            item.kind === 'kitchen-counter' && item.variant === 'prep' && drawW < 120 ? 'Blat' :
            item.kind === 'coffee-table' && drawW < 89 ? 'Stolik' : item.kind === 'fridge' && drawW < 56 ? 'Lod.' : item.name;
          const labelWidth = item.kind === 'toilet' && caption === 'WC' ? 20 :
            (cabinet || caption === 'Blat' || caption === 'Lod.') ? 30 : 36;
          const sizes = !item.model && !cabinet ? planCaptions.get(caption) : undefined;
          const label = sizes
            ? sizes.find(([min]) => drawW >= min)?.[1]
            : drawW <= labelWidth ? undefined
              : caption.length * 5.8 > drawW - 3
                ? caption.slice(0, Math.max(1, Math.floor((drawW - 12) / 5.8))) + '…'
                : caption;
          const marker = item.kind === 'outlet' ? 'G' : item.kind === 'light-switch' ? 'W' : 'P';
          return (
            <G key={item.id}>
              {front && frontTl && (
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
              ) : rug ? (
                <G transform={'translate('+cx+' '+cy+') rotate('+(-item.rotationDeg)+')'}>
                  {curvedRug(item)?<Ellipse cx={0} cy={0} rx={item.widthM*scale/2} ry={item.depthM*scale/2}
                    fill={rug.body} stroke={selected?Colors.primary:'#665949'} strokeWidth={selected?2.5:1} />:
                    <Rect x={-item.widthM*scale/2} y={-item.depthM*scale/2} width={item.widthM*scale} height={item.depthM*scale}
                    fill={rug.body} stroke={selected?Colors.primary:'#665949'} strokeWidth={selected?2.5:1} />}
                  {rug.bands.map(b=><Rect key={b.offset} x={-b.width*scale*.49} y={(b.offset-b.depth/2)*scale} width={b.width*scale*.98} height={b.depth*scale} fill={rug.accent}/>)}
                </G>
              ) : item.kind==='bathtub' ? (
                <G transform={'translate('+cx+' '+cy+') rotate('+(-item.rotationDeg)+')'}>
                  <Path d={tubPath(tubProfile(item),item.widthM*scale,item.depthM*scale)}
                    fill={item.materials?.body??item.color} fillOpacity={.92} stroke={bad?'#EF4444':selected?Colors.primary:'#334155'}
                    strokeWidth={selected||bad?2.5:1.2}/>
                  <Path d={tubPath(tubProfile(item),item.widthM*scale,item.depthM*scale,tubRim(item.widthM,item.depthM)*scale)}
                    fill="#E0F2FE" stroke="#7993A6" strokeWidth={.9}/>
                </G>
              ) : item.kind==='shower' ? (
                <G transform={'translate('+cx+' '+cy+') rotate('+(-item.rotationDeg)+')'}>
                  <Path d={'M '+showerOutline(item).map(([x,z])=>(x*scale)+' '+(z*scale)).join(' L ')+' Z'}
                    fill={item.color} fillOpacity={.88} stroke={bad?'#EF4444':selected?Colors.primary:'#185D7A'}
                    strokeWidth={selected||bad?2.5:1.2} strokeDasharray={bathFor(item)?.walkIn?'4 3':undefined} />
                  {bathFor(item)?.walkIn&&<Line x1={-item.widthM*scale/2} x2={item.widthM*scale/2}
                    y1={item.depthM*scale/2} y2={item.depthM*scale/2} stroke="#0E7490" strokeWidth={3}/>}
                  {!!item.showerBase && <Circle cx={-item.widthM*scale*.22} cy={-item.depthM*scale*.22}
                    r={Math.max(1.7,Math.min(4,scale*.048))} fill="#F8FAFC" stroke="#334155" strokeWidth={1.2}/>}
                </G>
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
                  opacity={wallMounted?0.92:1}
                />
              )}
              {item.kind==='washbasin'&&item.model&&!stack.length&&(
                <G transform={'rotate('+(-item.rotationDeg)+' '+cx+' '+cy+')'}>
                  <Ellipse cx={cx} cy={cy} rx={item.widthM*scale*.38} ry={item.depthM*scale*.34} fill="#E0F2FE" stroke="#64748B" strokeWidth={0.9} />
                  <Circle cx={cx} cy={cy} r={Math.max(1,Math.min(2,item.widthM*scale*.05))} fill="#475569" />
                </G>
              )}
              {item.bathTap && !stack.length && (()=>{
                const tap=bathTap(item.bathTap.key);
                if(!tap)return null;
                const shape=mixerGeometry(item,tap,item.bathTap);
                const x=shape.x*scale,y=shape.z*scale;
                return <G transform={'translate('+cx+' '+cy+') rotate('+(-item.rotationDeg)+')'}>
                  <Line x1={x} y1={y} x2={x} y2={y+Math.max(4,Math.min(scale*shape.reach,drawH*.31))}
                    stroke="#334155" strokeWidth={2.2} strokeLinecap="round" />
                  <Circle cx={x} cy={y} r={Math.max(2.2,Math.min(4,scale*.03))}
                    fill={tapFinish(tap)} stroke="#334155" strokeWidth={1}/>
                </G>
              })()}
              {onTop && (isDevice(item.kind) || (drawW >= 13 && drawH >= 13)) && (
                <G>
                  <Circle
                    cx={cx}
                    cy={cy}
                    r={8}
                    fill={selected ? Colors.primary : '#FFF'}
                    stroke="#293447"
                    strokeWidth={1}
                  />
                  <SvgText
                    x={cx}
                    y={cy + 3}
                    fill={selected ? '#FFF' : '#152235'}
                    fontSize={10}
                    fontWeight="700"
                    textAnchor="middle"
                  >
                    {String(stack.length + 1)}
                  </SvgText>
                </G>
              )}
              {!item.fittedSink && !stack.length && !(item.kind==='washbasin'&&item.model) &&
                !install &&
                !wallMounted &&
                item.kind !== 'ceiling-lamp' &&
                item.kind !== 'rug' &&
                !!label &&
                drawH > 16 &&
                (cabinet || cy > originY + 16) && (
                  <SvgText
                    x={cx}
                    y={cy + 3}
                    fill={itemTextColor(item.color)}
                    fontSize={10}
                    fontWeight="700"
                    textAnchor="middle"
                  >
                    {label}
                  </SvgText>
                )}
            </G>
          );
        })}
        {sinkWorktops(design).map(({surface:o})=>{
          const pos = toScreen(o.x,o.y);
          return <G key={'top-'+o.id} transform={'translate('+pos.x+' '+pos.y+') rotate('+(-o.rotationDeg)+')'}>
            <Rect x={-o.widthM*scale/2} y={-o.depthM*scale/2} width={o.widthM*scale} height={o.depthM*scale} fill="#F4E3CA" fillOpacity={0.28} stroke="#805D42" strokeWidth={1} rx={2}/>
          </G>;
        })}
        {design.items.map(item => {
          const fit=installedSink(design,item);
          if(!fit)return null;
          const {card,spec}=fit;
          const v=sinkLocal(item,card,spec.topDepthCm,spec.side);
          const cx = originX + item.x * scale, cy = originY + item.y * scale;
          return <G key={'basin-' + item.id} transform={'translate(' + cx + ' ' + cy + ') rotate(' + (-item.rotationDeg) + ')'}>
            <SinkSymbol
              card={card} tapKey={spec.tapKey} baseWidthM={item.widthM} side={spec.side}
              x={v.x * scale} y={v.z * scale} scale={scale}
              stroke={fit.problem ? '#B91C1C' : '#334155'} emphasis={!!fit.problem}
            />
          </G>;
        })}
        <SvgText
          x={originX + (design.lengthM * scale) / 2}
          y={originY + bounds.minY * scale - 16}
          fill="#64748B"
          fontSize={11}
          textAnchor="middle"
        >
          {`${design.lengthM.toFixed(2).replace('.', ',')} m`}
        </SvgText>
        <SvgText
          x={originX + bounds.maxX * scale + 5}
          y={originY + (design.widthM * scale) / 2}
          fill="#64748B"
          fontSize={11}
          textAnchor="start"
        >
          {`${design.widthM.toFixed(2).replace('.', ',')} m`}
        </SvgText>
      </Svg>
    </View>
  );
}

function floorTileLines(design: RoomDesign, originX: number, originY: number, scale: number) {
  const material = resolveFloorMaterial(design);
  if (!material || material.tileWM <= 0 || material.tileHM <= 0) return null;
  const size = orientedTileSize(material, design.floorTileDirection);
  const {minX,minY,maxX,maxY} = outlineBounds(roomOutline(design));
  const width=maxX-minX, height=maxY-minY;
  if (size.w * scale < 4 || size.h * scale < 4 || (width * height) / (size.w * size.h) > 2400)
    return null;
  const grid=design.floorFinish==='tiles'?design.floorTileGrid:undefined;
  return layoutTiles(width,height, size.w, size.h, design.floorTileOffset,grid).map((tile, index) => (
    <Rect
      key={`tile-${index}`}
      x={originX + (minX + tile.x) * scale}
      y={originY + (minY + tile.y) * scale}
      width={tile.w * scale}
      height={tile.h * scale}
      fill="none"
      stroke={grid?.jointMm?GROUT[grid.grout].color:floorLineColor(design.floorColor)}
      strokeWidth={1}
    />
  ));
}

function itemTextColor(color: string) {
  const hex = color.slice(1);
  const rgb = Number.parseInt(
    hex.length === 3
      ? hex
          .split('')
          .map((c) => c + c)
          .join('')
      : hex,
    16
  );
  const linear = (channel: number) => {
    const value = (channel & 255) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  const luminance = 0.2126 * linear(rgb >> 16) + 0.7152 * linear(rgb >> 8) + 0.0722 * linear(rgb);
  return luminance < 0.18 ? '#FFFFFF' : '#050A12';
}

function floorLineColor(hex: string): string {
  const value = hex.replace('#', '');
  const n = parseInt(
    value.length === 3
      ? value
          .split('')
          .map((c) => c + c)
          .join('')
      : value,
    16
  );
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const dark = (r * 299 + g * 587 + b * 114) / 1000 < 90;
  return dark ? 'rgba(226,232,240,0.7)' : 'rgba(15,23,42,0.28)';
}
