import React, { useState } from 'react';
import { Modal, ScrollView, StyleSheet, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import type { RoomDesign } from '@/types/room-designer';
import type { clearanceProposal } from '@/features/room-designer/clearance-proposal';
import { FloorPlanCanvas } from './FloorPlanCanvas';
import { Action } from './ShopSearch';

type Props = {
  design: RoomDesign;
  proposal: NonNullable<ReturnType<typeof clearanceProposal>>;
  save: () => void;
  close: () => void;
};
export function ClearancePreview({ design, proposal, save, close }: Props) {
  const [before, setBefore] = useState(false);
  const { height } = useWindowDimensions();
  const edges = useSafeAreaInsets();
  const { item, room } = proposal;
  const wall = {
    north: 'przy górnej ścianie',
    south: 'przy dolnej ścianie',
    west: 'przy lewej ścianie',
    east: 'przy prawej ścianie',
  }[proposal.wall];
  return (
    <Modal transparent animationType="fade" onRequestClose={close}>
      <View style={[s.back, { paddingTop: edges.top + 10, paddingBottom: edges.bottom + 10 }]}>
        <View style={s.card}>
          <View style={s.head}>
            <Txt w="semibold" style={s.title}>
              Propozycja ustawienia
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
              {item.name} · {wall}
            </Txt>
            <View style={s.row}>
              <Action id="layout-before" label="Teraz" active={before} press={() => setBefore(true)} />
              <Action id="layout-after" label="Po zmianie" active={!before} press={() => setBefore(false)} />
            </View>
            <View pointerEvents="none" style={{ height: Math.min(360, Math.max(168, height * 0.36)) }}>
              <FloorPlanCanvas
                design={before ? design : room}
                selectedItemId={item.id}
                onSelectItem={() => {}}
                onMoveItem={() => {}}
              />
            </View>
            <Txt style={s.copy}>
              Zmieni się tylko położenie zaznaczonego elementu. Sprawdź dostęp do przyłączy i wymagane odstępy
              w instrukcji producenta.
            </Txt>
            <Action label="Zastosuj propozycję" active id="apply-placement" press={save} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
const s = StyleSheet.create({
  back: {
    flex: 1,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(15,23,42,.53)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 510,
    maxHeight: '100%',
    backgroundColor: '#fff',
    borderRadius: 18,
    overflow: 'hidden',
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: C.border,
  },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 18, lineHeight: 24, color: C.text, flex: 1 },
  list: { padding: 14, gap: 10 },
  name: { fontSize: 15, lineHeight: 21, color: C.text },
  copy: { fontSize: 14, lineHeight: 20, color: C.textSecondary },
  row: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
});
