import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import { formatPln } from '@/features/room-designer/room-cost';
import type { HandleComparison } from '@/features/room-designer/handle-comparison';
import { deliveryLabel } from '@/features/room-designer/cabinet-delivery';

const money = (n: number) => formatPln(n / 100).replace(' ', '\u00a0');
export function OrderCost({
  prefix,
  replacing = false,
  offer,
  sku,
  postcode,
  inRoom,
}: {
  prefix: 'handle' | 'top';
  replacing?: boolean;
  offer: HandleComparison;
  sku: string;
  postcode: string;
  inRoom: boolean;
}) {
  const { shipping, products, missing, delivered, change, baseline, existing } = offer;
  const [detail, toggle] = useState(false);
  const label = deliveryLabel(shipping);
  return (
    <View style={s.quote} testID={prefix + '-quote-' + sku}>
      {!!existing && (
        <Txt w="semibold" style={s.name}>
          {replacing ? 'Koszyk z wybranym blatem' : 'Koszyk sklepu po dodaniu'}
        </Txt>
      )}
      {inRoom && !existing && !replacing && <Txt style={s.text}>Nowe zamówienie w tym sklepie</Txt>}
      <Txt style={s.text}>
        {missing ? 'Produkty z ceną' : 'Produkty'} · {money(products)}
      </Txt>
      {missing > 0 && <Txt style={s.text}>Bez ceny · {missing} poz.</Txt>}
      {shipping.grosze == null ? (
        <Txt style={s.text}>
          {shipping.reason === 'expired'
            ? 'Stawka dostawy wymaga aktualizacji.'
            : 'Koszt dostawy do potwierdzenia.'}
        </Txt>
      ) : (
        <>
          <Txt style={s.text}>
            Dostawa · {postcode} · {money(shipping.grosze)}
          </Txt>
          {!!label && <Txt style={s.text}>{label}</Txt>}
          {shipping.worktopFee != null && (
            <Txt style={s.text}>
              Wysyłka blatów · {money(shipping.worktopFee)}. Pozostałe produkty ·{' '}
              {money(shipping.grosze - shipping.worktopFee)}.
            </Txt>
          )}
          {shipping.handleFee != null && (
            <Txt style={s.text}>
              Wysyłka uchwytów i gałek · {money(shipping.handleFee)}. Pozostałe produkty ·{' '}
              {money(shipping.grosze - shipping.handleFee)}.
            </Txt>
          )}
          {shipping.comparedCheckout != null && shipping.comparedCheckout > shipping.grosze && (
            <Txt style={s.text}>
              Osobno o {money(shipping.comparedCheckout - shipping.grosze)} taniej niż w jednym zamówieniu.
            </Txt>
          )}
        </>
      )}
      {delivered != null && (
        <Txt w="bold" style={s.total}>
          Razem z dostawą · {money(delivered)}
        </Txt>
      )}
      {!replacing && !!existing && change != null && baseline != null && (
        <>
          <Txt style={s.text}>Przed dodaniem · {money(baseline)} z dostawą</Txt>
          <Txt w="semibold" style={s.name}>
            {change < 0
              ? 'Koszyk tańszy o ' + money(-change)
              : change === 0
                ? 'Bez dopłaty'
                : 'Dopłacisz ' + money(change)}
          </Txt>
        </>
      )}
      {!replacing && !!existing && delivered != null && baseline == null && (
        <Txt style={s.text}>Bez poprzedniej wyceny nie wyliczymy różnicy.</Txt>
      )}
      {!!existing && (
        <>
          <TouchableOpacity
            testID={prefix + '-details-' + sku}
            accessibilityRole="button"
            accessibilityState={{ expanded: detail }}
            onPress={() => toggle(!detail)}
          >
            <Txt w="semibold" style={s.link}>
              {detail
                ? 'Ukryj dotychczasowe zakupy'
                : (replacing ? 'Pozostałe produkty · ' : 'Pokaż obecną listę · ') +
                  existing.pending +
                  ' poz.'}
            </Txt>
          </TouchableOpacity>
          {detail && (
            <View testID={prefix + '-lines-' + sku} style={{ gap: 6 }}>
              {existing.lines
                .filter((l) => !l.done)
                .map((l) => (
                  <Txt key={l.key} style={s.text}>
                    {l.quantity} {l.unit} · {l.name} · {l.amount == null ? 'brak ceny' : money(l.amount)}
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
  quote: { paddingVertical: 8, gap: 5, borderTopWidth: 1, borderTopColor: C.border },
  total: { color: C.primaryDark, fontSize: 15, lineHeight: 21 },
  name: { color: C.text, fontSize: 15, lineHeight: 20 },
  text: { color: C.textSecondary, fontSize: 13, lineHeight: 18 },
  link: { color: C.primaryDark, fontSize: 14, paddingVertical: 8 },
});
