import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import type { RoomDesign } from '@/types/room-designer';
import type { EditorAction } from '@/features/room-designer/reducer';
import type { Destination } from '@/features/room-designer/designer-delivery';
import type { DestinationForm } from './DeliveryDestination';
export type TileSheetProps = {
  design: RoomDesign;
  dispatch: (a: EditorAction) => void;
  form: DestinationForm;
  close: () => void;
};
export function useTileSearch<S, T extends object>(
  design: RoomDesign,
  scope: S,
  destination: Destination | undefined,
  search: (room: RoomDesign, scope: S, address?: Destination) => Generator<T | undefined>,
  enabled = true
) {
  // Receipts and the local tariff expire at midnight (+01:00). The
  // minute clock must not dismiss a review while someone is reading it.
  const day = destination && Math.floor((destination.now + 3600000) / 86400000) * 86400000 - 3600000;
  const code = destination?.postcode,
    area = destination?.area;
  const request = useMemo(
    () => ({
      design,
      scope,
      search,
      address: day != null && code ? { postcode: code, area, now: day } : undefined,
    }),
    [design, scope, day, code, area, search]
  );
  const [result, save] = useState<{ request: typeof request; answer: T[] }>();
  useEffect(() => {
    if (!enabled) return;
    let timer: ReturnType<typeof setTimeout>;
    const rows: T[] = [];
    const job = request.search(request.design, request.scope, request.address);
    // Yield between small batches, including on slower phones. A postcode
    // edit, a different selection or closing the sheet cancels outstanding work.
    function batch() {
      const start = Date.now();
      do {
        const next = job.next();
        if (next.done) {
          save({ request, answer: rows });
          return;
        }
        if (next.value) rows.push(next.value);
      } while (Date.now() - start < 10);
      timer = setTimeout(batch, 8);
    }
    timer = setTimeout(batch, 80);
    return () => clearTimeout(timer);
  }, [request, enabled]);
  return enabled && result?.request === request ? result.answer : undefined;
}
export function TileSheet({
  scroll,
  close,
  prefix,
  title,
  children,
}: {
  scroll: React.RefObject<ScrollView | null>;
  close: () => void;
  prefix: string;
  title: string;
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible transparent animationType="fade" onRequestClose={close}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.overlay}>
        <View
          style={[s.sheet, { marginTop: insets.top + 10, marginBottom: insets.bottom + 10 }]}
          accessibilityViewIsModal
          testID={prefix === 'pair' ? 'tile-pairs' : 'tile-patterns'}
        >
          <View style={[s.row, { paddingHorizontal: 14 }]}>
            <Txt w="bold" accessibilityRole="header" style={[s.head, s.flex]}>
              {title}
            </Txt>
            <TouchableOpacity
              accessibilityLabel="Zamknij"
              accessibilityRole="button"
              testID={prefix + '-close'}
              style={s.close}
              onPress={close}
            >
              <Feather name="x" color={C.text} size={22} />
            </TouchableOpacity>
          </View>
          <ScrollView
            ref={scroll}
            keyboardShouldPersistTaps="handled"
            style={s.flex}
            contentContainerStyle={s.list}
          >
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
export function SearchPending() {
  return (
    <View style={s.row}>
      <ActivityIndicator color={C.primary} />
      <Txt style={s.copy}>Porównuję zestawy…</Txt>
    </View>
  );
}
const copy = { fontSize: 14, lineHeight: 20, color: C.text };
export const s = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderRadius: 10,
    borderColor: C.border,
    color: C.text,
    padding: 10,
    minHeight: 44,
    fontSize: 15,
  },
  overlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', alignItems: 'center', paddingHorizontal: 8 },
  sheet: {
    flex: 1,
    backgroundColor: C.surface,
    width: '100%',
    maxWidth: 540,
    borderRadius: 18,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  close: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1, minWidth: 0 },
  list: { padding: 14, paddingTop: 4, gap: 12, paddingBottom: 24 },
  head: { ...copy, fontSize: 18, lineHeight: 24 },
  copy,
  hint: { ...copy, color: C.textSecondary, fontSize: 13, lineHeight: 18 },
  notice: { ...copy, color: '#854D0E' },
  summary: { padding: 12, borderRadius: 12, backgroundColor: '#F1F5F9', gap: 4 },
  box: { gap: 10, padding: 12, borderRadius: 12, borderColor: C.border, borderWidth: 1 },
});
