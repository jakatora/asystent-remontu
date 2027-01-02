import React from 'react';
import { View } from 'react-native';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';
import { formatPlDate, formatPln } from '@/features/room-designer/room-cost';
import { tilePriceChange } from '@/features/room-designer/tile-offers';

const money = (value: number) => formatPln(value).replace(' ', '\u00a0');

export function TilePriceChange({
  url,
  price,
  unit,
  packages,
}: {
  url?: string;
  price?: number | null;
  unit: string;
  packages: number;
}) {
  const change = tilePriceChange(url, unit, price, packages);
  if (!change) return null;
  const higher = change.delta > 0;
  const style = { fontSize: 13, lineHeight: 18, color: higher ? '#92400E' : '#166534' };
  return (
    <View testID={'tile-price-change-' + change.sku} style={{ gap: 1 }}>
      <Txt w="semibold" style={style}>
        {higher ? 'Drożej o ' : 'Taniej o '}
        {money(Math.abs(change.delta) / 100)} / opak.
      </Txt>
      <Txt style={{ fontSize: 12, lineHeight: 17, color: Colors.textSecondary }}>
        Było {money(change.priorValue)} · {formatPlDate(change.priorAt)}
      </Txt>
      {packages > 1 && (
        <Txt style={style}>
          {packages} opak. · {money(Math.abs(change.total) / 100)} {higher ? 'więcej' : 'mniej'}
        </Txt>
      )}
    </View>
  );
}
