import React from 'react';
import { View, StyleSheet } from 'react-native';
import type { RoomDesign } from '@/types/room-designer';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import { formatPlDate, formatPln } from '@/features/room-designer/room-cost';
import type { PackSet } from '@/features/room-designer/supply-range';
import { kitNote } from '@/features/room-designer/tile-adhesive';
import { stores } from '@/features/room-designer/store-finishes';
import { compareKitGlue, previewTileKit } from '@/features/room-designer/tile-kit-preview';
import { DeliveryOptions, useDestination } from './DeliveryDestination';
import { Action } from './ShopSearch';

type Props = {
  design: RoomDesign;
  pack: PackSet;
  bags: (set: PackSet) => string;
  choices: readonly PackSet[];
  kgPerM2?: number;
  shop?: PackSet['store'];
  select: (shop: PackSet['store']) => void;
};

const money = (n: number) => formatPln(n / 100).replace(' ', '\u00a0');

export function TileKitQuote({ design, pack, bags, kgPerM2, shop, select, choices }: Props) {
  const [expanded, expand] = React.useState(false);
  const form = useDestination();
  const offer = previewTileKit(design, pack, kgPerM2, form.destination);
  if (!offer) return null;
  const others = compareKitGlue(offer, pack, choices, design);
  const { fee, total } = offer;
  const kit = fee.tileKit;
  const note = kit && kitNote(kit);
  const date = fee.checkoutAt ?? kit?.splitAt;
  return (
    <View style={s.box} testID="tile-kit">
      <Txt w="semibold" style={s.heading}>
        Płytki i klej · Merkury Market
      </Txt>
      <DeliveryOptions form={form} prefix="tile-kit" />
      <View style={s.stack} testID="tile-kit-amount" accessibilityLiveRegion="polite">
        <Txt w="bold" style={s.total}>
          {total != null ? (kit?.split ? 'Dwa zamówienia' : 'Z dostawą') : 'Bez dostawy'} ·{' '}
          {money(total ?? offer.subtotal)}
        </Txt>
        <Txt style={s.item}>
          Płytki · {offer.packs} opak. · {money(offer.tiles)}
        </Txt>
        <Txt style={s.item}>
          Klej · {bags(pack)} · {money(pack.cost)}
        </Txt>
        {kit && total != null ? (
          <>
            <Txt style={s.item}>
              {fee.grosze === 0 ? 'Dostawa bez opłaty' : 'Dostawa · ' + money(fee.grosze!)}
              {fee.reason === 'area' ? ' · transport lokalny' : ''}
            </Txt>
            {date && <Txt style={s.small}>Przelew tradycyjny · {formatPlDate(date)}</Txt>}
            {note && (
              <Txt w="semibold" style={kit.saving ? s.gain : s.item}>
                {note}
              </Txt>
            )}
            {kit.split && fee.comparedCheckout == null && (
              <Txt style={s.small}>Wspólna wysyłka do potwierdzenia.</Txt>
            )}
          </>
        ) : (
          form.destination && <Txt style={s.warning}>Potwierdź koszt dostawy tego zestawu w sklepie.</Txt>
        )}
      </View>
      <Txt style={s.small}>Pozostałe produkty i odhaczone zakupy uwzględnimy w koszyku.</Txt>
      {shop === pack.store ? (
        <Txt w="semibold" style={s.selected} testID="tile-kit-chosen">
          Wybrano klej z tego zestawu
        </Txt>
      ) : (
        <Action id="tile-kit-select" label="Wybierz klej do zestawu" press={() => select(pack.store)} />
      )}
      {others.length > 0 && (
        <>
          <Action
            id="tile-kit-compare"
            label={expanded ? 'Ukryj porównanie' : 'Klej z innego sklepu?'}
            active={expanded}
            press={() => expand(!expanded)}
          />
          {expanded && (
            <View style={s.stack}>
              <Txt w="semibold" style={s.item}>
                Zestaw z dostawą · {money(total!)}
              </Txt>
              <Txt style={s.item}>Same płytki z dostawą · {money(others[0].deliveredTiles)}</Txt>
              {others.map(({ other, minimum, difference }) => (
                <View key={other.store} style={s.alternative} testID={'tile-kit-other-' + other.store}>
                  <Txt w="semibold" style={s.item}>
                    {stores[other.store]} · {money(other.cost)}
                  </Txt>
                  <Txt style={s.small}>{bags(other)}</Txt>
                  <Txt style={s.item}>Razem bez dostawy kleju · {money(minimum)}</Txt>
                  <Txt style={s.item}>
                    {difference > 0
                      ? 'Zapłacisz mniej, jeśli dostawa kleju kosztuje poniżej ' + money(difference) + '.'
                      : difference === 0
                        ? 'Przy bezpłatnej dostawie kleju ceny są równe.'
                        : 'Zestaw w Merkury Market jest tańszy o ' +
                          money(-difference) +
                          ' nawet przy bezpłatnej dostawie kleju.'}
                  </Txt>
                  {shop === other.store ? (
                    <Txt w="semibold" style={s.selected}>
                      Wybrano klej z tego sklepu
                    </Txt>
                  ) : (
                    <Action
                      id={'tile-kit-pick-' + other.store}
                      label={'Wybierz · ' + stores[other.store]}
                      press={() => select(other.store)}
                    />
                  )}
                </View>
              ))}
            </View>
          )}
        </>
      )}
    </View>
  );
}

const text = { fontSize: 13, lineHeight: 19, color: C.text };
const s = StyleSheet.create({
  box: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    padding: 12,
    backgroundColor: C.surface,
    gap: 9,
  },
  heading: { fontSize: 15, lineHeight: 21, color: C.text },
  total: { fontSize: 18, lineHeight: 24, color: C.text },
  stack: { gap: 4 },
  alternative: { gap: 4, paddingVertical: 8, borderTopColor: C.border, borderTopWidth: 1 },
  item: text,
  small: { ...text, color: C.textSecondary },
  selected: { ...text, color: C.primaryDark },
  gain: { ...text, color: '#166534' },
  warning: { ...text, color: '#854D0E' },
});
