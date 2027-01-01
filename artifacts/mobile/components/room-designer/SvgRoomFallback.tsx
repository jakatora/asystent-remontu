import {ceilingPaint} from '@/features/room-designer/finish-catalog';
import {CeilingPreview} from './CeilingPreview';
import React, { useMemo, useState } from 'react';
import { PanResponder, View } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import { buildSceneGraph } from '@/features/room-designer/scene3d';
import { useOrbitCamera } from './useOrbitCamera';
import type { CameraPresetId, RoomDesign } from '@/types/room-designer';

interface Props {
  design: RoomDesign;
  cameraPreset: CameraPresetId;
  selectedItemId?:string|null;
  detail?: boolean;
}

function project(
  point: [number, number, number],
  camera: readonly [number, number, number],
  target: readonly [number, number, number],
  width: number,
  height: number
): { x: number; y: number; z: number } {
  const fx = target[0] - camera[0];
  const fy = target[1] - camera[1];
  const fz = target[2] - camera[2];
  const fl = Math.hypot(fx, fy, fz) || 1;
  const forward: [number, number, number] = [fx / fl, fy / fl, fz / fl];
  const right: [number, number, number] = [forward[2], 0, -forward[0]];
  const rl = Math.hypot(right[0], right[2]) || 1;
  right[0] /= rl;
  right[2] /= rl;
  const up: [number, number, number] = [
    right[1] * forward[2] - right[2] * forward[1],
    right[2] * forward[0] - right[0] * forward[2],
    right[0] * forward[1] - right[1] * forward[0],
  ];
  const dx = point[0] - camera[0];
  const dy = point[1] - camera[1];
  const dz = point[2] - camera[2];
  const cx = dx * right[0] + dy * right[1] + dz * right[2];
  const cy = dx * up[0] + dy * up[1] + dz * up[2];
  const cz = dx * forward[0] + dy * forward[1] + dz * forward[2];
  const scale = (Math.min(width, height) * 0.9) / Math.max(cz, 0.4);
  return { x: width / 2 + cx * scale, y: height / 2 - cy * scale, z: cz };
}

export function SvgRoomFallback({ design, cameraPreset,selectedItemId,detail }: Props) {
  const orbit = useOrbitCamera(design, cameraPreset,selectedItemId,detail);
  const [size, setSize] = useState({ width: 320, height: 280 });
  const last = React.useRef({ x: 0, y: 0 });
  const pan = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: (evt) => {
      last.current = { x: evt.nativeEvent.pageX, y: evt.nativeEvent.pageY };
    },
    onPanResponderMove: (evt) => {
      orbit.orbit(evt.nativeEvent.pageX - last.current.x, evt.nativeEvent.pageY - last.current.y);
      last.current = { x: evt.nativeEvent.pageX, y: evt.nativeEvent.pageY };
    },
  });

  const graph = useMemo(() => buildSceneGraph(design, cameraPreset,orbit.position), [design, cameraPreset,orbit.position]);

  const paint = ceilingPaint(design);
  if (paint && cameraPreset==='ceiling' && !detail) return (
    <View style={{flex:1,justifyContent:'center'}} testID="room-view-3d-fallback">
      <View style={{width:'100%',aspectRatio:320/144,maxHeight:'100%'}}><CeilingPreview design={design} color={paint.color}/></View>
    </View>
  );
  const faces = graph.meshes
    .filter((mesh) => mesh.visible)
    .map((mesh) => {
      const [sx, sy, sz] = mesh.size;
      const [px, py, pz] = mesh.position;
      const corners: [number, number, number][] = [
        [px - sx / 2, py + sy / 2, pz - sz / 2],
        [px + sx / 2, py + sy / 2, pz - sz / 2],
        [px + sx / 2, py + sy / 2, pz + sz / 2],
        [px - sx / 2, py + sy / 2, pz + sz / 2],
      ];
      const projected = corners.map((corner) => project(corner, orbit.position, orbit.target, size.width, size.height));
      const depth = projected.reduce((sum, p) => sum + p.z, 0) / projected.length;
      return { mesh, projected, depth };
    })
    .sort((a, b) => b.depth - a.depth);

  return (
    <View
      style={{ flex: 1, backgroundColor: '#0F172A', borderRadius: 16, overflow: 'hidden' }}
      onLayout={(e) => setSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
      {...pan.panHandlers}
      testID="room-view-3d-fallback"
    >
      <Svg width={size.width} height={size.height}>
        {faces.map(({ mesh, projected }) => (
          <Polygon
            key={mesh.id}
            points={projected.map((p) => `${p.x},${p.y}`).join(' ')}
            fill={mesh.color}
            opacity={mesh.role === 'shadow' ? 0.25 : 0.95}
            stroke="#0F172A"
            strokeWidth={0.6}
          />
        ))}
      </Svg>
    </View>
  );
}
