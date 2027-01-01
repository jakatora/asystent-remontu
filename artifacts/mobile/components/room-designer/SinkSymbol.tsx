import React from 'react';
import { G, Rect, Line, Circle } from 'react-native-svg';
import { type SinkCard, sinkFinish } from '@/features/room-designer/sink-products';
import { tapDrawing } from '@/features/room-designer/tap-fit';
import { kitchenTap, tapFinish } from '@/features/room-designer/tap-products';
import { sinkDrawing } from '@/features/room-designer/sink-drawing';

type Props = {
  card: SinkCard;
  tapKey?:string;
  baseWidthM: number;
  side: 'left' | 'right';
  x: number;
  y: number;
  scale: number;
  stroke: string;
  emphasis: boolean;
};

export function SinkSymbol({ card, tapKey, baseWidthM, side, x, y, scale, stroke, emphasis }: Props) {
  const tap=kitchenTap(tapKey);
  const pos=tapDrawing(card,baseWidthM,side,tap);
  const { width, depth, basins, grooves, radius } = sinkDrawing(card, baseWidthM, side);
  return (
    <G transform={'translate(' + x + ' ' + y + ')'}>
      <Rect
        x={(-width * scale) / 2}
        y={(-depth * scale) / 2}
        width={width * scale}
        height={depth * scale}
        rx={radius * scale || Math.min(5, scale * 0.03)}
        fill={sinkFinish(card)}
        stroke={stroke}
        strokeWidth={emphasis ? 2 : 1}
      />
      {basins.map((b, i) => (
        <G key={i}>
          <Rect
            x={(b.x - b.width / 2) * scale}
            y={(b.z - b.depth / 2) * scale}
            width={b.width * scale}
            height={b.depth * scale}
            rx={b.radius * scale || Math.min(7, scale * 0.035)}
            fill="#BED9E5"
            stroke="#526778"
            strokeWidth={1}
          />
          <Circle
            cx={b.x * scale}
            cy={(b.z - b.depth * 0.12) * scale}
            r={Math.min(5, scale * 0.032, b.width * scale * 0.2)}
            fill="#334155"
          />
        </G>
      ))}
      {grooves.map((g, i) => (
        <Line
          key={i}
          x1={(g.x - g.width / 2) * scale}
          x2={(g.x + g.width / 2) * scale}
          y1={g.z * scale}
          y2={g.z * scale}
          stroke="#F8FAFC"
          strokeWidth={emphasis ? 2 : 1}
        />
      ))}
      {tap && !card.tap && <G>
        <Circle cx={pos.x*scale} cy={pos.z*scale} r={Math.max(3,scale*0.022)} stroke="#FFF" strokeWidth={1} fill={tapFinish(tap)}/>
        <Line x1={pos.x*scale} x2={pos.x*scale} y1={pos.z*scale} y2={(pos.z+pos.reach)*scale} stroke="#FFF" strokeWidth={Math.max(4,scale*0.024+2)} strokeLinecap="round" />
        <Line x1={pos.x*scale} x2={pos.x*scale} y1={pos.z*scale} y2={(pos.z+pos.reach)*scale} stroke={tapFinish(tap)} strokeWidth={Math.max(2,scale*0.024)} strokeLinecap="round"/>
        <Circle cx={pos.x*scale} cy={(pos.z+pos.reach)*scale} r={Math.max(1.7,scale*0.014)} fill="#334155"/>
      </G>}
    </G>
  );
}
