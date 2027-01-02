import React, { useState } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { Txt } from '@/components/ui/Txt';
import { Colors as C } from '@/constants/colors';
import { basketBudget, spendingLimit, type BudgetMode } from '@/features/room-designer/basket-budget';
import { asMoney, quantityText, unitFor, type RoomOrders } from '@/features/room-designer/room-orders';
import { stores } from '@/features/room-designer/store-finishes';
import { Action } from './ShopSearch';

const money = (value: number) => asMoney(Math.abs(value)).replace(' ', '\u00a0');

export function LimitField({
  text,
  set,
  multi,
}: {
  text?: string;
  set: (value?: string) => void;
  multi: boolean;
}) {
  if (text === undefined)
    return <Action id="basket-budget-open" label="Sprawdź budżet na zakupy" press={() => set('')} />;
  return (
    <View style={{ gap: 6 }}>
      <Txt w="semibold" style={s.text}>
        {multi ? 'Wspólny budżet na pozostałe zakupy' : 'Budżet na pozostałe zakupy'}
      </Txt>
      <View style={s.row}>
        <TextInput
          value={text}
          testID="basket-budget"
          accessibilityLabel="Budżet na zakupy w złotych"
          placeholder="Kwota w zł"
          placeholderTextColor={C.textSecondary}
          keyboardType="decimal-pad"
          maxLength={24}
          onChangeText={set}
          style={s.input}
        />
        <Action id="basket-budget-clear" label="Usuń limit" press={() => set(undefined)} />
      </View>
      {!!text.trim() && !spendingLimit(text) && (
        <Txt testID="basket-budget-error" style={s.warn}>
          Wpisz dodatnią kwotę, np. 4 200,50.
        </Txt>
      )}
      <Txt style={s.small}>Limit dotyczy tylko tego porównania i wybranych pokoi.</Txt>
    </View>
  );
}

function unresolved(cart: RoomOrders, mode: BudgetMode) {
  const rows: string[] = [];
  for (const o of cart.orders) {
    if (!o.pending) continue;
    for (const l of o.lines) {
      if (l.done || l.amount != null) continue;
      const areas = l.parts.map((p) =>
        p.lineId.startsWith('legacy-podloga-')
          ? 'Podłoga'
          : p.lineId.startsWith('legacy-sciany-')
            ? 'Ściany'
            : undefined
      );
      const area = areas[0] && areas.every((k) => k === areas[0]) ? areas[0] : undefined;
      const name = area ? area + ' · ' + l.name.replace(/^Wykończenie: /, '') : l.name;
      const rooms =
        cart.rooms.length > 1 ? Array.from(new Set(l.parts.map((p) => p.roomName))).join(', ') + ' · ' : '';
      rows.push(
        rooms +
          name +
          ' · ' +
          quantityText(l.quantity) +
          ' ' +
          unitFor(l.quantity, l.unit) +
          (area ? ' z zapasem' : '')
      );
    }
    if (mode === 'delivery' && o.delivery.grosze == null) {
      if (!o.store) rows.push('Wybierz sklep dla pozostałych pozycji.');
      else {
        const who = [stores[o.store], o.seller].filter(Boolean).join(' · ');
        rows.push(
          who +
            ' · ' +
            (o.delivery.reason === 'stationary'
              ? 'tylko odbiór'
              : o.delivery.reason === 'stock'
                ? 'sprawdź dostępność'
                : o.verifySeller
                  ? 'sprawdź sprzedawcę i dostawę'
                  : 'sprawdź dostawę')
        );
      }
    }
  }
  return rows;
}

export function BudgetBalance({
  cart,
  mode,
  limit,
  id,
}: {
  cart: RoomOrders;
  mode: BudgetMode;
  limit?: number;
  id: string;
}) {
  const [open, toggle] = useState(false);
  const b = limit && basketBudget(cart, limit, mode);
  if (!b) return null;
  const extras =
    b.missing && (b.unknown || b.needsAddress)
      ? 'brakujące ceny i dostawy'
      : b.missing
        ? 'pozycje bez ceny'
        : 'dostawę';
  const label =
    b.status === 'over'
      ? (b.complete ? 'Ponad budżet o ' : 'Już brakuje ') + money(b.left)
      : b.status === 'partial'
        ? 'Na ' + extras + ' zostaje ' + money(b.left)
        : b.left === 0
          ? 'Dokładnie w budżecie'
          : 'W budżecie · zostaje ' + money(b.left);
  const testID = 'basket-balance-' + id;
  return (
    <View style={s.box} testID={testID}>
      <Txt
        w="semibold"
        accessibilityLiveRegion="polite"
        style={[s.text, b.status === 'over' ? s.over : b.status === 'fits' ? s.fits : s.warn]}
      >
        {label}
      </Txt>
      {b.needsAddress ? (
        <Txt style={s.small}>Uzupełnij miejsce dostawy, żeby sprawdzić pełny koszt.</Txt>
      ) : mode === 'products' ? (
        <Txt style={s.small}>Limit bez dostawy</Txt>
      ) : !b.complete && b.fees > 0 ? (
        <Txt style={s.small}>Wliczono wycenione dostawy · {money(b.fees)}</Txt>
      ) : null}
      {(b.missing > 0 || b.unknown > 0) && (
        <>
          <TouchableOpacity
            style={s.toggle}
            testID={testID + '-toggle'}
            accessibilityRole="button"
            accessibilityState={{ expanded: open }}
            onPress={() => toggle(!open)}
          >
            <Txt w="semibold" style={s.link}>
              {open ? 'Ukryj braki' : 'Co trzeba sprawdzić?'}
            </Txt>
          </TouchableOpacity>
          {open && (
            <View testID={testID + '-gaps'} style={{ gap: 5 }}>
              {unresolved(cart, mode).map((text, index) => (
                <Txt key={index} style={s.small}>
                  {text}
                </Txt>
              ))}
            </View>
          )}
        </>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  input: {
    flexGrow: 1,
    flexBasis: 120,
    minHeight: 44,
    color: C.text,
    fontSize: 16,
    borderWidth: 1,
    borderRadius: 10,
    borderColor: C.border,
    backgroundColor: C.surface,
    padding: 10,
  },
  box: { borderLeftWidth: 3, borderColor: C.border, paddingLeft: 10, marginVertical: 3, gap: 3 },
  text: { fontSize: 14, lineHeight: 20, color: C.text },
  small: { fontSize: 13, lineHeight: 18, color: C.textSecondary },
  warn: { color: '#854D0E', fontSize: 14, lineHeight: 20 },
  over: { color: '#9F2521' },
  fits: { color: '#166534' },
  toggle: { minHeight: 40, justifyContent: 'center' },
  link: { color: C.primaryDark, fontSize: 14, lineHeight: 20 },
});
