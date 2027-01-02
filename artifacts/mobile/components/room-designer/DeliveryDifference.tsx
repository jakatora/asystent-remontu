import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Txt } from '@/components/ui/Txt';
import { Colors as C } from '@/constants/colors';
import type { DeliveryChange } from '@/features/room-designer/changed-orders';
import { asMoney } from '@/features/room-designer/room-orders';
import { formatPlDate } from '@/features/room-designer/room-cost';

const money = (value: number) => asMoney(Math.abs(value)).replace(' ', '\u00a0');

function advice({ before, after, difference: d }: DeliveryChange) {
  const current = before.pending.length;
  const next = after.pending.length;
  if (!current && !next) {
    return d === 0
      ? 'Zmienione zamówienia z dostawą kosztują tyle samo.'
      : 'Po doliczeniu dostaw zmienione zamówienia kosztują o ' + money(d) + (d > 0 ? ' mniej.' : ' więcej.');
  }
  if (current && next) {
    return d > 0
      ? 'Zmiana się opłaci, jeśli suma niewycenionych dostaw wzrośnie o mniej niż ' + money(d) + '.'
      : d < 0
        ? 'Zmiana się opłaci, jeśli suma niewycenionych dostaw spadnie o ponad ' + money(d) + '.'
        : 'Zdecyduje niższy koszt niewycenionych dostaw.';
  }
  const who = current ? before.pending : after.pending;
  const which = who.length === 1 ? 'dostawa (' + who[0] + ')' : 'suma niewycenionych dostaw';
  if (current) {
    if (d <= 0) return 'Zmiana się opłaci, jeśli obecna ' + which + ' przekroczy ' + money(d) + '.';
    return 'Po zmianie zapłacisz o ' + money(d) + ' mniej jeszcze przed doliczeniem obecnej dostawy.';
  }
  if (d > 0) return 'Zmiana się opłaci, jeśli nowa ' + which + ' wyniesie mniej niż ' + money(d) + '.';
  return d < 0
    ? 'Nawet przy bezpłatnej wysyłce po zmianie zapłacisz o ' + money(d) + ' więcej.'
    : 'Nawet bezpłatna wysyłka po zmianie tylko zrówna koszty.';
}

function SideSummary({ label, side }: { label: string; side: DeliveryChange['before'] }) {
  return (
    <View style={{ gap: 2 }}>
      <Txt w="semibold" style={s.text}>
        {label} · {side.sellers.join(', ')}
      </Txt>
      <Txt style={s.text}>
        Produkty {money(side.products)}
        {side.pending.length === 0 || side.shipping > 0
          ? ' + ' + (side.pending.length ? 'wyceniona dostawa ' : 'dostawa ') + money(side.shipping)
          : ''}
        {!side.pending.length ? ' = ' + money(side.products + side.shipping) : ''}
      </Txt>
      {!!side.pending.length && (
        <Txt style={s.small}>Dostawa do potwierdzenia · {side.pending.join(', ')}</Txt>
      )}
    </View>
  );
}

export function DeliveryDifference({
  change,
  id,
  headline,
  single = false,
}: {
  change: DeliveryChange;
  id: string;
  headline?: React.ReactNode;
  single?: boolean;
}) {
  const [open, toggle] = useState(false);
  const { before, after, example } = change;
  const illustrated = before.pending.length ? before : after;
  return (
    <View style={s.box} testID={id}>
      {headline ?? (
        <Txt style={s.text} w="semibold">
          {advice(change)}
        </Txt>
      )}
      {example && (
        <Txt style={s.text}>
          Przy wysyłce za {money(example.amount)}{' '}
          {example.difference
            ? 'po zmianie zapłacisz o ' +
              money(example.difference) +
              (example.difference > 0 ? ' mniej.' : ' więcej.')
            : 'obie opcje kosztują tyle samo.'}{' '}
          To przykład. Potwierdź koszt w sklepie.
        </Txt>
      )}
      {!single && (
        <>
          <TouchableOpacity
            testID={id + '-toggle'}
            accessibilityRole="button"
            accessibilityState={{ expanded: open }}
            onPress={() => toggle(!open)}
            style={s.button}
          >
            <Txt w="semibold" style={s.link}>
              {open ? 'Ukryj obliczenia' : 'Jak to liczymy?'}
            </Txt>
          </TouchableOpacity>
          {open && (
            <View testID={id + '-details'} style={s.details}>
              {!!change.unchanged && (
                <Txt style={s.small}>Tylko zmienione zamówienia. Pozostałe zakupy są takie same.</Txt>
              )}
              <SideSummary label="Teraz" side={before} />
              <SideSummary label="Po zmianie" side={after} />
              {example && (
                <Txt style={s.small}>
                  Przykład · {money(illustrated.products + illustrated.shipping)} + {money(example.amount)} ={' '}
                  {money(illustrated.products + illustrated.shipping + example.amount)}. Wysyłka od{' '}
                  {money(example.amount)} wg karty z {formatPlDate(example.date)}. Kwota przykładowa pozostaje
                  poza sumą koszyka.
                </Txt>
              )}
            </View>
          )}
        </>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  box: {
    backgroundColor: C.primaryBg,
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 6,
    borderRadius: 10,
    gap: 5,
  },
  text: { fontSize: 13, lineHeight: 18, color: C.text },
  small: { fontSize: 13, lineHeight: 18, color: C.textSecondary },
  button: { minHeight: 40, justifyContent: 'center' },
  link: { fontSize: 14, color: C.primaryDark },
  details: { borderTopColor: C.border, borderTopWidth: 1, paddingTop: 7, paddingBottom: 5, gap: 7 },
});
