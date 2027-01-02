import React from 'react';
import { View } from 'react-native';
import Svg, { Line, Polygon, Rect } from 'react-native-svg';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';
import { clampOpening, collisionLayer, itemAabb } from '@/features/room-designer/geometry';
import { openingStart, outlineBounds, roomOutline } from '@/features/room-designer/room-shape';
import type { ModelFit } from '@/features/room-designer/model-fit';
import type { RoomDesign } from '@/types/room-designer';

const small = { fontSize: 13, lineHeight: 18, color: Colors.textSecondary };
const green = '#166534',
  brown = '#934400';
export function ModelFitPreview({
  design,
  fit,
  reducedDepth,
}: {
  design: RoomDesign;
  fit: ModelFit;
  reducedDepth?: boolean;
}) {
  if (fit.state === 'input') return null;
  if (fit.state !== 'placed')
    return (
      <Txt testID="fit-unavailable" style={{ ...small, color: brown }}>
        {fit.state === 'tall'
          ? 'Wysokość przekracza wysokość pokoju.'
          : 'Nie znaleziono miejsca przy tych ustawieniach.'}
      </Txt>
    );
  const { placed, others, alternative, unfolds, warnings } = fit;
  const points = roomOutline(design);
  const bounds = outlineBounds(points);
  const outline = alternative && itemAabb(alternative);
  const x = Math.min(bounds.minX, outline?.minX ?? Infinity) - 0.08;
  const y = Math.min(bounds.minY, outline?.minY ?? Infinity) - 0.08;
  const w = Math.max(bounds.maxX, outline?.maxX ?? -Infinity) - x + 0.08;
  const h = Math.max(bounds.maxY, outline?.maxY ?? -Infinity) - y + 0.08;
  const blocked = warnings.some((v) => v.reason === 'bounds' || v.reason === 'overlap' || v.reason === 'wall');
  const caution = reducedDepth || warnings.length > 0 || unfolds === false;
  return (
    <View testID="fit-preview" style={{ gap: 6, padding: 10, borderRadius: 12, backgroundColor: '#F3F6F9' }}>
      <Txt w="semibold" style={{ fontSize: 14, color: caution ? brown : green }}>
        {blocked
          ? 'Sprawdź położenie na planie'
          : warnings.length
            ? 'Ograniczony dostęp do wyposażenia'
            : reducedDepth
              ? 'Sprawdzono tylko mniejszy obrys'
              : 'Znaleziono miejsce na planie'}
      </Txt>
      <Svg
        height={146}
        width="100%"
        viewBox={[x, y, w, h].join(' ')}
        accessibilityLabel="Rzut pomieszczenia z wybranym modelem"
      >
        <Polygon
          points={points.map((p) => p.x + ',' + p.y).join(' ')}
          fill="white"
          stroke="#64748B"
          strokeWidth={0.032}
        />
        {others
          .filter((o) => collisionLayer(o.kind) !== 'none')
          .map((o) => (
            <Rect
              key={o.id}
              x={o.x - o.widthM / 2}
              y={o.y - o.depthM / 2}
              width={o.widthM}
              height={o.depthM}
              rotation={o.rotationDeg}
              originX={o.x}
              originY={o.y}
              rx={0.035}
              stroke="#94A3B8"
              fill="#CBD5E1"
              strokeWidth={0.018}
            />
          ))}
        {design.openings.map((o) => {
          const open = clampOpening(design, o);
          const p = openingStart(design, open);
          return (
            <Line
              key={o.id}
              x1={p.x}
              y1={p.y}
              x2={p.x + (p.along ? open.widthM : 0)}
              y2={p.y + (!p.along ? open.widthM : 0)}
              stroke={o.kind === 'door' ? '#855E43' : '#269DC3'}
              strokeWidth={0.07}
            />
          );
        })}
        <Rect
          x={placed.x - placed.widthM / 2}
          y={placed.y - placed.depthM / 2}
          width={placed.widthM}
          height={placed.depthM}
          rotation={placed.rotationDeg}
          originX={placed.x}
          originY={placed.y}
          fill="#FFDAC3"
          stroke={Colors.primary}
          strokeWidth={0.032}
          rx={0.03}
        />
        {alternative && (
          <Rect
            x={alternative.x - alternative.widthM / 2}
            y={alternative.y - alternative.depthM / 2}
            width={alternative.widthM}
            height={alternative.depthM}
            rotation={alternative.rotationDeg}
            originX={alternative.x}
            originY={alternative.y}
            strokeDasharray=".075 .045"
            fill="none"
            stroke={unfolds ? green : '#B42318'}
            strokeWidth={0.038}
          />
        )}
      </Svg>
      <Txt style={small}>Pomarańczowy obrys pokazuje wybrany model.</Txt>
      {unfolds != null && (
        <Txt testID="table-clearance" w="semibold" style={{ ...small, color: unfolds ? green : '#9B2C1B' }}>
          {unfolds
            ? 'Po rozłożeniu blat mieści się w tym miejscu.'
            : 'W tym miejscu brakuje przestrzeni na rozłożenie blatu.'}{' '}
          Linia przerywana zakłada rozłożenie symetryczne.
        </Txt>
      )}
      {warnings.some(w => w.reason === 'wall') &&
        <Txt style={small}>Element zasłania okno lub drzwi. Zmień ścianę albo wysokość montażu.</Txt>}
      {warnings.some(w => w.reason==='swing')
        ? <Txt style={small}>Mebel w zasięgu drzwi. Zmień ustawienie lub kierunek otwierania.</Txt>
        : warnings.some(w => w.reason !== 'wall') && <Txt style={small}>Sprawdź przejścia i przestrzeń przed meblami.</Txt>}
    </View>
  );
}
