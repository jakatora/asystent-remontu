import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Txt } from '@/components/ui/Txt';
import { Colors as C } from '@/constants/colors';
import { formatPlDate, formatPln } from '@/features/room-designer/room-cost';
import type { RoomTileKit } from '@/features/room-designer/tile-kit-ranking';

const money = (n: number) => formatPln(n / 100).replace(' ', '\u00a0');
const bags = (pack: RoomTileKit['pack']) =>
  pack.choices.map(({ quantity, offer }) => quantity + ' × ' + offer.size + ' kg').join(' + ');

type OfferProps = {
  kit: RoomTileKit;
  id: string;
  lowest?: number;
  hasAddress: boolean;
};

export function TileSetAmount({ kit, id, lowest, hasAddress }: OfferProps) {
  const fee = kit.fee;
  const date = fee.checkoutAt ?? fee.tileKit?.splitAt;
  return (
    <View style={s.totals} testID={id}>
      <Txt style={s.price} w="bold">
        {kit.total == null
          ? 'Zestaw bez dostawy'
          : fee.tileKit?.split
            ? 'Dwa zamówienia z dostawą'
            : 'Zestaw z dostawą'}{' '}
        · {money(kit.total ?? kit.subtotal)}
      </Txt>
      {kit.total != null && lowest != null && (
        <Txt style={kit.total === lowest ? s.best : s.hint} w="semibold">
          {kit.total === lowest
            ? 'Najtaniej wśród wycenionych zestawów'
            : money(kit.total - lowest) + ' więcej od najtańszego zestawu'}
        </Txt>
      )}
      <Txt style={s.item}>
        Płytki · {kit.packs} opak. · {money(kit.tiles)}
      </Txt>
      <Txt style={s.item}>
        Klej Atlas Plus · {bags(kit.pack)} · {money(kit.pack.cost)}
      </Txt>
      {kit.total != null ? (
        <>
          <Txt style={s.item}>
            {fee.grosze === 0 ? 'Dostawa bez opłaty' : 'Dostawa · ' + money(fee.grosze!)}
            {fee.reason === 'area' ? ' · transport lokalny' : ''}
          </Txt>
          {date && <Txt style={s.hint}>Przelew tradycyjny · {formatPlDate(date)}</Txt>}
          {fee.tileKit?.split && fee.comparedCheckout == null && (
            <Txt style={s.hint}>Wspólna wysyłka do potwierdzenia.</Txt>
          )}
        </>
      ) : hasAddress ? (
        <Txt style={s.notice}>Koszt dostawy do potwierdzenia.</Txt>
      ) : null}
    </View>
  );
}

const copy = { fontSize: 13, lineHeight: 18, color: C.text };
const s = StyleSheet.create({
  totals: { gap: 3 },
  price: { ...copy, fontSize: 16, lineHeight: 22 },
  item: copy,
  hint: { ...copy, color: C.textSecondary },
  best: { ...copy, color: '#166534' },
  notice: { ...copy, color: '#854D0E' },
});
