import React, { useState } from 'react';
import { View } from 'react-native';
import { Txt } from '@/components/ui/Txt';
import { Colors as C } from '@/constants/colors';
import type { FinishShipment, compareSampleOrders } from '@/features/room-designer/finish-delivery';
import { formatPlDate, formatPln } from '@/features/room-designer/room-cost';
import { tileShippingNote } from '@/features/room-designer/tile-delivery';
import { CastDeliveryHint } from './CastDeliveryHint';
import { Action } from './ShopSearch';

const small = { fontSize: 13, lineHeight: 18, color: C.textSecondary };
const money = (value: number) => formatPln(value).replace(' ', '\u00a0');
export function FinishShippingLine({
  fee,
  id,
  separate = false,
  note,
}: {
  fee: FinishShipment;
  id: string;
  separate?: boolean;
  note?: string;
}) {
  const { delivery, from, total, seller } = fee;
  return (
    <View style={{ gap: 2 }} testID={id}>
      {seller && !note?.includes(seller) && <Txt style={small}>Sprzedaje {seller}</Txt>}
      {total != null ? (
        <>
          <Txt w="semibold" style={{ ...small, color: C.primaryDark }}>
            {separate ? 'Osobno z dostawą' : 'Z dostawą'} · {money(total / 100)}
          </Txt>
          <Txt style={small}>
            {delivery.grosze === 0 ? 'Dostawa bez opłaty' : 'W tym dostawa ' + money(delivery.grosze! / 100)}
          </Txt>
          {delivery.tile && delivery.checkoutAt && (
            <View testID={id + '-tiles'} style={{ gap: 3 }}>
              <Txt style={small}>
                {delivery.tile.split
                  ? 'Dwa zamówienia'
                  : delivery.checkoutMode === 'bulky'
                    ? 'Kurier wielkogabarytowy'
                    : 'Kurier'}{' '}
                · {delivery.tile.packs} opak. · {formatPlDate(delivery.checkoutAt)}
              </Txt>
              <Txt style={small}>Przy płatności przelewem tradycyjnym</Txt>
              {(delivery.tile.split || delivery.tile.spare) && (
                <Txt testID={id + '-option'} style={{ ...small, color: C.text }}>
                  {tileShippingNote(delivery.tile)}
                </Txt>
              )}
            </View>
          )}
          {delivery.panelOrders ? (
            <Txt style={small} testID={id + '-panel'}>
              Dwa zamówienia · {delivery.panelOrders.map((p) => p.quantity + ' szt.').join(' + ')}
              {delivery.comparedCheckout != null
                ? ' · o ' + money((delivery.comparedCheckout - delivery.grosze!) / 100) + ' taniej niż razem'
                : ''}
            </Txt>
          ) : (
            delivery.panelQuantity != null && (
              <Txt style={small} testID={id + '-panel'}>
                {delivery.checkoutAt
                  ? (delivery.checkoutMode === 'panel' ? 'Kurier do paneli' : 'Kurier wielkogabarytowy') +
                    ' · ' +
                    delivery.panelQuantity +
                    ' szt. · ' +
                    formatPlDate(delivery.checkoutAt)
                  : 'Transport lokalny · ' + delivery.area}
              </Txt>
            )
          )}
          {delivery.panelQuantity != null && (delivery.panelOrders || delivery.checkoutAt) && (
            <Txt style={small}>Przy płatności przelewem tradycyjnym</Txt>
          )}
        </>
      ) : delivery.cast ? (
        <CastDeliveryHint estimate={delivery.cast} separate={separate} id={id + '-cast'} />
      ) : from ? (
        <>
          <Txt w="semibold" style={{ ...small, color: C.text }}>
            {from.value > 0 ? 'Dostawa od ' + money(from.value) : 'Możliwa bezpłatna dostawa'}
          </Txt>
          <Txt style={small}>Potwierdź kwotę w sklepie · {formatPlDate(from.fetchedAt)}</Txt>
        </>
      ) : (
        <Txt style={small}>
          {delivery.reason === 'stationary'
            ? 'Tylko w sklepie stacjonarnym'
            : delivery.reason === 'stock'
              ? 'Sprawdź dostępność w sklepie'
              : delivery.reason === 'expired'
                ? 'Cennik dostawy wygasł'
                : 'Dostawa do potwierdzenia'}
        </Txt>
      )}
    </View>
  );
}

export function SampleBudget({
  order,
  prefix,
}: {
  order: Pick<ReturnType<typeof compareSampleOrders>[number], 'cart'>;
  prefix?: string;
}) {
  const { cart } = order;
  const [expanded, setExpanded] = useState(false);
  return (
    <View
      testID={prefix ? prefix + '-budget' : 'compare-budget'}
      style={{ padding: 12, borderRadius: 12, backgroundColor: '#F1F5F9', gap: 5 }}
    >
      <Txt w="semibold" style={small}>
        {cart.final != null ? 'Zakupy do pokoju z dostawą' : 'Zakupy do pokoju · suma częściowa'}
      </Txt>
      <Txt w="bold" style={{ fontSize: 21, lineHeight: 26, color: C.text }}>
        {money((cart.final ?? cart.total + cart.shipping) / 100)}
      </Txt>
      {(!prefix || expanded) && <Txt style={small}>Produkty z ceną · {money(cart.total / 100)}</Txt>}
      {(!prefix || expanded) && cart.orders.some((o) => o.pending > 0 && o.delivery.grosze != null) && (
        <Txt style={small}>Wycenione dostawy · {money(cart.shipping / 100)}</Txt>
      )}
      {cart.missing > 0 && <Txt style={small}>Pozycje bez ceny · {cart.missing}</Txt>}
      {cart.unknown > 0 && (
        <Txt style={{ ...small, color: '#854D0E' }}>Dostawy do potwierdzenia · {cart.unknown}</Txt>
      )}
      {cart.remaining > 0 && (
        <View style={{ alignItems: 'flex-start' }}>
          <Action
            id={(prefix ?? 'sample') + '-parcels'}
            active={expanded}
            label={
              prefix
                ? expanded
                  ? 'Ukryj szczegóły'
                  : 'Szczegóły koszyka'
                : expanded
                  ? 'Ukryj dostawy'
                  : 'Pokaż dostawy'
            }
            press={() => setExpanded(!expanded)}
          />
        </View>
      )}
      {expanded && (
        <View testID={(prefix ?? 'sample') + '-sellers'} style={{ gap: 6 }}>
          {cart.orders
            .filter((o) => o.pending > 0)
            .map((o, i) => (
              <View key={i}>
                <Txt w="semibold" style={{ ...small, color: C.text }}>
                  {o.label}
                </Txt>
                <Txt style={small}>
                  {!o.store
                    ? 'Wybierz sklep do wyceny dostawy'
                    : o.delivery.grosze == null
                      ? 'Dostawa do potwierdzenia'
                      : 'Dostawa · ' + money(o.delivery.grosze / 100)}
                </Txt>
                {o.lines
                  .filter((l) => !l.done && (l.amount == null || !o.store))
                  .map((l) => (
                    <Txt key={l.key} style={small}>
                      {l.name}
                      {l.amount == null ? ' · brak ceny' : ''}
                    </Txt>
                  ))}
              </View>
            ))}
        </View>
      )}
      {(!prefix || expanded) && (
        <Txt style={small}>Sprawdzamy wspólną dostawę u każdego sprzedawcy. Bez robocizny i wniesienia.</Txt>
      )}
    </View>
  );
}
