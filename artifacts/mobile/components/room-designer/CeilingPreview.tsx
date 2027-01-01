import React from 'react';
import Svg, { Path, Rect, Line, Ellipse } from 'react-native-svg';
import type { RoomDesign } from '@/types/room-designer';
import { resolveWallSurface } from '@/features/room-designer/walls';

/** A colour study, also available on devices without WebGL. Use the 3D view for geometry. */
export function CeilingPreview({ design, color }: { design: RoomDesign; color: string }) {
  const wall = (side: 'north' | 'west' | 'east') => resolveWallSurface(design, side).color;
  const hasLamp = design.items.some((i) => i.kind === 'ceiling-lamp');
  return (
    <Svg width="100%" height="100%" viewBox="0 0 320 144" preserveAspectRatio="none">
      <Rect width={320} height={144} fill={wall('north')} />
      <Path d="M0 0 L70 53 V120 L0 144Z" fill={wall('west')} />
      <Path d="M320 0 L250 53 V120 L320 144Z" fill={wall('east')} />
      <Path d="M0 0 L70 53 V120 L0 144Z" fill="#192735" opacity={0.14} />
      <Path d="M320 0 L250 53 V120 L320 144Z" fill="#192735" opacity={0.075} />
      <Path d="M0 144 L70 120 H250 L320 144Z" fill={design.floorColor} />
      <Path d="M0 0 H320 L250 53 H70Z" fill={color} />
      <Path d="M0 0 L70 53 H250 L320 0" fill="none" stroke="#26282C" strokeOpacity={0.28} strokeWidth={1} />
      <Path d="M0 142 L70 118 H250 L320 142" stroke="#FFFEF9" strokeWidth={4} fill="none" />
      {hasLamp && (
        <>
          <Ellipse cx={160} cy={25} rx={6} ry={2} fill="#44413C" />
          <Line x1={160} y1={25} x2={160} y2={58} stroke="#403B35" strokeWidth={1.7} />
          <Path d="M143 67 Q160 41 177 67Z" fill="#413F3B" />
          <Ellipse cx={160} cy={67} rx={17} ry={2.5} fill="#FFF2D6" />
        </>
      )}
    </Svg>
  );
}
