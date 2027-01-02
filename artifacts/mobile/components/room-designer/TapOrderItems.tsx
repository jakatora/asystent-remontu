import React, { useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Txt } from '@/components/ui/Txt';
import { Colors as C } from '@/constants/colors';
import type { OrderLine } from '@/features/room-designer/room-orders';
import { formatPln } from '@/features/room-designer/room-cost';

export function TapOrderItems({ lines, prefix = 'tap' }: { lines: readonly OrderLine[]; prefix?: string }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        testID={prefix + '-order-expand'}
        onPress={() => setExpanded(!expanded)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 10,
          minHeight: 44,
          backgroundColor: C.surface,
          borderRadius: 10,
          gap: 6,
        }}
      >
        <Txt w="semibold" style={{ fontSize: 13, lineHeight: 18, flex: 1, color: C.primaryDark }}>
          {expanded ? 'Ukryj produkty' : 'Co obejmuje cena?'} ({lines.length})
        </Txt>
        <Feather size={17} color={C.primaryDark} name={expanded ? 'chevron-up' : 'chevron-down'} />
      </TouchableOpacity>
      {expanded && (
        <View testID={prefix + '-order-lines'} style={{ gap: 8 }}>
          {lines.map((line) => (
            <View key={line.key} style={{ gap: 2 }}>
              <Txt style={{ fontSize: 13, lineHeight: 18, color: C.text }}>{line.name}</Txt>
              <Txt w="semibold" style={{ fontSize: 13, lineHeight: 18, color: C.text }}>
                {line.quantity} {line.unit} ·{' '}
                {line.amount == null ? 'Brak ceny' : formatPln(line.amount / 100)}
              </Txt>
            </View>
          ))}
          <Txt style={{ fontSize: 13, lineHeight: 18, color: C.textSecondary }}>
            Zakupy u innych sprzedawców liczymy osobno.
          </Txt>
        </View>
      )}
    </View>
  );
}
