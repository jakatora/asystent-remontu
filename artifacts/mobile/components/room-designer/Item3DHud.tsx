import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';

interface Item3DHudProps {
  readonly visible: boolean;
  readonly wallMounted: boolean;
  readonly colliding: boolean;
  readonly onRotate15: () => void;
  readonly onRotate90: () => void;
  readonly onLiftUp?: () => void;
  readonly onLiftDown?: () => void;
}

function HudButton({ label, onPress, testID }: { label: string; onPress: () => void; testID: string }) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      testID={testID}
      onPress={onPress}
      style={{
        minHeight: 36,
        paddingHorizontal: 10,
        borderRadius: 10,
        backgroundColor: 'rgba(255,255,255,0.94)',
        borderWidth: 1,
        borderColor: Colors.border,
        justifyContent: 'center',
      }}
    >
      <Txt w="semibold" style={{ fontSize: 12, color: Colors.primaryDark }}>
        {label}
      </Txt>
    </TouchableOpacity>
  );
}

export function Item3DHud({
  visible,
  wallMounted,
  colliding,
  onRotate15,
  onRotate90,
  onLiftUp,
  onLiftDown,
}: Item3DHudProps) {
  if (!visible) return null;
  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', right: 10, bottom: 10, gap: 6, alignItems: 'flex-end' }}
      testID="item-3d-hud"
    >
      {colliding && (
        <View
          style={{
            backgroundColor: 'rgba(220,38,38,0.92)',
            borderRadius: 8,
            paddingHorizontal: 8,
            paddingVertical: 4,
          }}
        >
          <Txt w="semibold" style={{ fontSize: 11, color: '#fff' }}>
            Kolizja
          </Txt>
        </View>
      )}
      <View style={{ flexDirection: 'row', gap: 6 }}>
        <HudButton label="Obróć 15°" onPress={onRotate15} testID="rotate-15" />
        <HudButton label="Obróć 90°" onPress={onRotate90} testID="rotate-90" />
      </View>
      {wallMounted && onLiftUp && onLiftDown && (
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <HudButton label="Wyżej" onPress={onLiftUp} testID="lift-up" />
          <HudButton label="Niżej" onPress={onLiftDown} testID="lift-down" />
        </View>
      )}
    </View>
  );
}
