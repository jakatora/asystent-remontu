import React from 'react';
import { Modal, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Feather } from '@expo/vector-icons';
import { Txt } from '@/components/ui/Txt';
import { Colors as C } from '@/constants/colors';
import type { PlacedItem } from '@/types/room-designer';
import { tubLabels, tubPath, tubProfile, type TubProfile } from '@/features/room-designer/tub-profile';
import { bathFor, shapeLabel } from '@/features/room-designer/shower-trays';

type Props = { item: PlacedItem; choose: (p?: TubProfile) => void; close: () => void };
export function TubProfilePicker({ item, choose, close }: Props) {
  const edges = useSafeAreaInsets();
  const shape = shapeLabel(bathFor(item)?.shape);
  return (
    <Modal transparent animationType="fade" onRequestClose={close}>
      <View style={[s.back, { paddingTop: edges.top + 12, paddingBottom: edges.bottom + 12 }]}>
        <View style={s.card}>
          <View style={s.head}>
            <Txt w="semibold" style={s.title}>
              Obrys wanny
            </Txt>
            <TouchableOpacity
              accessibilityLabel="Zamknij"
              accessibilityRole="button"
              onPress={close}
              style={s.close}
            >
              <Feather name="x" size={22} color={C.text} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={s.list}>
            <Txt w="semibold" style={s.name}>
              {item.model?.name ?? item.name}
            </Txt>
            <Txt style={s.copy}>
              {shape ? 'Kształt z karty · ' + shape + '. ' : ''}Wybierz zbliżony kształt do podglądu. Cena,
              wymiary i miejsce zarezerwowane na planie pozostaną bez zmian.
            </Txt>
            {(Object.keys(tubLabels) as TubProfile[]).map((k) => {
              const active = tubProfile(item) === k;
              return (
                <TouchableOpacity
                  key={k}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active }}
                  onPress={() => choose(k)}
                  testID={'tub-profile-' + k}
                  style={[s.row, active && s.active]}
                >
                  <Svg width={76} height={44} viewBox="-39 -23 78 46">
                    <Path
                      d={tubPath(k, 70, 37)}
                      fill="white"
                      stroke={active ? C.primaryDark : '#334155'}
                      strokeWidth={2}
                    />
                    <Path d={tubPath(k, 70, 37, 4)} fill="#DCEEF8" stroke="#69869A" />
                  </Svg>
                  <Txt w="medium" style={[s.name, { flex: 1 }]}>
                    {tubLabels[k]}
                  </Txt>
                  <Feather
                    name={active ? 'check-circle' : 'circle'}
                    size={18}
                    color={active ? C.primaryDark : C.textMuted}
                  />
                </TouchableOpacity>
              );
            })}
            {!!item.tubProfile && (
              <TouchableOpacity accessibilityRole="button" onPress={() => choose()} style={s.reset}>
                <Txt w="medium" style={{ color: C.primaryDark }}>
                  Przywróć domyślny obrys
                </Txt>
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
const s = StyleSheet.create({
  back: {
    flex: 1,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(15,23,42,.53)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 460,
    maxHeight: '100%',
    backgroundColor: '#fff',
    borderRadius: 18,
    overflow: 'hidden',
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: C.border,
  },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 19, lineHeight: 24, color: C.text, flex: 1 },
  list: { padding: 16, gap: 12 },
  name: { fontSize: 15, lineHeight: 21, color: C.text },
  copy: { fontSize: 14, lineHeight: 20, color: C.textSecondary },
  row: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderColor: C.border,
    borderWidth: 1,
  },
  active: { borderColor: C.primary, backgroundColor: C.primaryBg },
  reset: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});
