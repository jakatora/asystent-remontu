import React from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import type { RoomDesign } from '@/types/room-designer';

export function LampSwitches({ design, toggle }: { design: RoomDesign; toggle: (id: string) => void }) {
  const lamps = design.items.filter((item) => item.kind === 'floor-lamp' || item.kind === 'ceiling-lamp');
  if (!lamps.length) return null;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      testID="lamp-switches"
      style={{ flexGrow: 0, marginTop: 5 }}
      contentContainerStyle={{ alignItems: 'center', gap: 7, paddingRight: 12 }}
    >
      {lamps.map((item, index) => {
        const on = !item.lightOff;
        const name = item.model?.name ?? item.name;
        return (
          <TouchableOpacity
            key={item.id}
            testID={'lamp-' + index}
            accessibilityRole="switch"
            accessibilityState={{ checked: on }}
            aria-checked={on}
            accessibilityLabel={name}
            onPress={() => toggle(item.id)}
            style={{
              borderRadius: 11,
              paddingVertical: 6,
              paddingHorizontal: 9,
              minHeight: 44,
              maxWidth: 225,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              backgroundColor: on ? Colors.primaryBg : Colors.surfaceAlt,
              borderWidth: 1,
              borderColor: on ? Colors.primaryLight : Colors.border,
            }}
          >
            <Feather name="power" color={on ? Colors.primaryDark : Colors.textSecondary} size={17} />
            <View style={{ flexShrink: 1 }}>
              <Txt
                w="semibold"
                numberOfLines={1}
                style={{ fontSize: 13, lineHeight: 17, color: Colors.text }}
              >
                {index + 1}. {name}
              </Txt>
              <Txt
                style={{
                  fontSize: 12,
                  lineHeight: 16,
                  color: on ? Colors.primaryDark : Colors.textSecondary,
                }}
              >
                {on ? 'Włączona' : 'Wyłączona'}
              </Txt>
            </View>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}
