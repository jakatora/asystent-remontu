import React, { useMemo, useState } from 'react';
import { Platform, Share, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Txt } from '@/components/ui/Txt';
import { Colors as C } from '@/constants/colors';
import { useRoomDesigner } from '@/context/RoomDesignerContext';
import type { RoomDesign } from '@/types/room-designer';
import {
  changeRooms,
  pickRooms,
  quantityText,
  shoppingText,
  type RoomOrders,
  type OrderSettings,
} from '@/features/room-designer/room-orders';

export function useBasketScope(active: RoomDesign) {
  const { designs } = useRoomDesigner();
  const [ids, select] = useState<string[]>([]);
  const [shared, share] = useState(false);
  const [open, expand] = useState(false);
  const choices = useMemo(
    () =>
      designs.filter(
        (d) => d.id !== active.id && (d.variantGroupId || d.id) !== (active.variantGroupId || active.id)
      ),
    [designs, active.id, active.variantGroupId]
  );
  const others = useMemo(() => pickRooms(choices, ids), [choices, ids]);
  return { active, choices, others, shared, open, expand, share, select };
}

export function BasketScope({ scope }: { scope: ReturnType<typeof useBasketScope> }) {
  const { active, choices, others, shared, open, expand, share, select } = scope;
  if (!choices.length) return null;
  const ids = others.map((d) => d.id);
  const count = 1 + ids.length;
  const roomLabel =
    count % 10 >= 2 && count % 10 <= 4 && !(count % 100 >= 12 && count % 100 <= 14) ? ' pokoje' : ' pokoi';
  const all = pickRooms(choices, [...choices.map((d) => d.id).reverse(), ...ids]);
  const hasVariants = all.length < choices.length;
  return (
    <View style={s.card}>
      <TouchableOpacity
        testID="basket-scope"
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={s.row}
        onPress={() => expand(!open)}
      >
        <Feather name="layers" size={18} color={C.primaryDark} />
        <Txt w="semibold" style={[s.title, { flex: 1 }]}>
          {others.length ? 'Wspólny koszyk · ' + count + roomLabel : 'Dodaj inne pomieszczenia'}
        </Txt>
        <Feather name={open ? 'chevron-up' : 'chevron-down'} size={18} color={C.primaryDark} />
      </TouchableOpacity>
      {!!others.length && !open && (
        <Txt style={s.detail}>{[active, ...others].map((r) => r.name).join(' · ')}</Txt>
      )}
      {open && (
        <>
          <Txt style={s.detail}>Bieżące pomieszczenie · {active.name}</Txt>
          {hasVariants && <Txt style={s.detail}>Dla każdego pomieszczenia możesz wybrać jeden wariant.</Txt>}
          {choices.length > 1 && (
            <View style={s.inline}>
              <TouchableOpacity
                testID="basket-all"
                accessibilityRole="button"
                style={s.row}
                onPress={() => select(all.map((d) => d.id))}
              >
                <Txt w="semibold" style={s.link}>
                  Wszystkie
                </Txt>
              </TouchableOpacity>
              <TouchableOpacity
                testID="basket-one"
                accessibilityRole="button"
                style={s.row}
                onPress={() => select([])}
              >
                <Txt w="semibold" style={s.link}>
                  Tylko bieżące
                </Txt>
              </TouchableOpacity>
            </View>
          )}
          {choices.map((d) => {
            const on = ids.includes(d.id);
            return (
              <TouchableOpacity
                key={d.id}
                testID={'basket-room-' + d.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                onPress={() => select(changeRooms(choices, ids, d.id))}
                style={[s.check, { backgroundColor: on ? C.primaryBg : C.background }]}
              >
                <Feather
                  name={on ? 'check-square' : 'square'}
                  size={18}
                  color={on ? C.primaryDark : C.textSecondary}
                />
                <View style={{ flex: 1 }}>
                  <Txt w="medium" style={s.title}>
                    {d.name}
                  </Txt>
                  <Txt style={s.detail}>
                    {quantityText(d.lengthM)} × {quantityText(d.widthM)} m
                  </Txt>
                </View>
              </TouchableOpacity>
            );
          })}
        </>
      )}
      {!!others.length && (
        <TouchableOpacity
          testID="basket-shared"
          accessibilityRole="checkbox"
          accessibilityState={{ checked: shared }}
          onPress={() => share(!shared)}
          style={s.row}
        >
          <Feather name={shared ? 'check-square' : 'square'} size={18} color={C.primaryDark} />
          <Txt style={[s.title, { flex: 1 }]}>Użyję tych samych narzędzi w kilku pokojach</Txt>
        </TouchableOpacity>
      )}
      {open && (
        <TouchableOpacity
          testID="basket-scope-close"
          accessibilityRole="button"
          style={s.row}
          onPress={() => expand(false)}
        >
          <Txt w="semibold" style={s.link}>
            Pokaż porównanie
          </Txt>
        </TouchableOpacity>
      )}
    </View>
  );
}

export function ShareChoice({
  cart,
  settings,
  id,
  emphasize,
}: {
  cart: RoomOrders;
  settings: OrderSettings;
  id: string;
  emphasize?: boolean;
}) {
  const [notice, set] = useState<{ cart: RoomOrders; message: string }>();
  const copy = async () => {
    try {
      const message = shoppingText(cart, settings);
      if (Platform.OS === 'web') {
        await navigator.clipboard.writeText(message);
        set({ cart, message: 'Skopiowano listę z podziałem na sklepy.' });
      } else await Share.share({ message, title: 'Zakupy z pokoi' });
    } catch {
      set({ cart, message: 'Nie udało się udostępnić listy. Spróbuj ponownie.' });
    }
  };
  return (
    <>
      <TouchableOpacity
        accessibilityRole="button"
        testID={'basket-copy-' + id}
        onPress={copy}
        style={[s.check, { justifyContent: 'center', backgroundColor: emphasize ? C.primary : C.primaryBg }]}
      >
        <Feather
          name={Platform.OS === 'web' ? 'copy' : 'share'}
          size={17}
          color={emphasize ? C.white : C.primaryDark}
        />
        <Txt w="semibold" style={[s.link, { flexShrink: 1, color: emphasize ? C.white : C.primaryDark }]}>
          {Platform.OS === 'web' ? 'Kopiuj listę zakupów' : 'Udostępnij listę zakupów'}
        </Txt>
      </TouchableOpacity>
      {notice?.cart === cart && (
        <Txt accessibilityLiveRegion="polite" style={s.detail}>
          {notice.message}
        </Txt>
      )}
    </>
  );
}

const s = StyleSheet.create({
  card: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    gap: 5,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 44 },
  inline: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', columnGap: 20 },
  check: { flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 46, padding: 10, borderRadius: 10 },
  title: { fontSize: 14, lineHeight: 20, color: C.text },
  detail: { fontSize: 13, lineHeight: 18, color: C.textSecondary },
  link: { fontSize: 14, lineHeight: 20, color: C.primaryDark },
});
