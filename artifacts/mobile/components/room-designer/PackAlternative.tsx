import React, { useMemo, useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Txt } from '@/components/ui/Txt';
import { Colors as C } from '@/constants/colors';
import type { RoomDesign, WallId } from '@/types/room-designer';
import { saleUnit, type FinishProduct } from '@/features/room-designer/finish-catalog';
import { packAlternative } from '@/features/room-designer/pack-alternative';
import { formatPlDate, formatPln } from '@/features/room-designer/room-cost';
import { storeLabel } from '@/features/room-designer/store-finishes';
import { WALL_LABELS_PL } from '@/features/room-designer/walls';
import { DeliveryOptions, type DestinationForm } from './DeliveryDestination';
import { FinishShippingLine, SampleBudget } from './FinishShipment';
import { Action, Picture } from './ShopSearch';

type Props = {
  design: RoomDesign;
  delivery: DestinationForm;
  product: FinishProduct;
  target: 'floor' | 'wall';
  wall: WallId | 'all';
  onPick: (item: FinishProduct) => void;
};
const small = { fontSize: 13, lineHeight: 18, color: C.textSecondary };
const text = { ...small, color: C.text };
const money = (value: number) => formatPln(value).replace(' ', '\u00a0');

export function PackAlternative({ design, delivery, product, target, wall, onPick }: Props) {
  const [expanded, setExpanded] = useState(false);
  const destination = expanded ? delivery.destination : undefined;
  const offer = useMemo(
    () => packAlternative(design, product, target, wall, destination),
    [design, product, target, wall, destination]
  );
  if (!offer) return null;
  const { product: item, line, order, shippedDelta, estimated } = offer;
  const shop = storeLabel(item.sourceUrl);
  const delta = shippedDelta ?? offer.delta;
  const scope =
    target === 'floor' ? 'Podłoga' : wall === 'all' ? 'Wszystkie ściany' : 'Ściana ' + WALL_LABELS_PL[wall];
  const unit = saleUnit(item);
  const date = offer.manual
    ? 'Twoja cena'
    : (item.priceKind === 'orientacyjna' ? 'Szacunek z ' : 'Cena z ') + formatPlDate(item.fetchedAt);
  return (
    <View testID="pack-offer" style={{ backgroundColor: C.surface, borderRadius: 12, marginTop: 5 }}>
      <TouchableOpacity
        testID="other-pack"
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityHint="Porównaj cenę i koszt dostawy"
        onPress={() => setExpanded(!expanded)}
        style={{ flexDirection: 'row', alignItems: 'center', padding: 10, gap: 6 }}
      >
        <View style={{ flex: 1, gap: 3 }}>
          <Txt w="semibold" style={{ ...text, fontSize: 14 }}>
            Ten sam EAN · {shop}
          </Txt>
          <Txt style={text}>
            {line.quantity} {unit} × {money(line.unitPricePLN)} = {money(line.totalPLN)}
          </Txt>
          <Txt style={small}>{date}</Txt>
        </View>
        <Feather name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={C.primaryDark} />
      </TouchableOpacity>
      {expanded && (
        <View testID="pack-details" style={{ paddingHorizontal: 10, paddingBottom: 10, gap: 8 }}>
          <View style={{ flexDirection: 'row', gap: 9, alignItems: 'center' }}>
            <Picture
              id="other-pack"
              uri={item.image}
              title={item.namePl}
              fallback={
                <View style={{ width: 58, height: 58, borderRadius: 8, backgroundColor: item.color }} />
              }
            />
            <Txt style={{ ...text, flex: 1 }} w="semibold">
              {item.namePl}
            </Txt>
          </View>
          <Txt style={text}>
            {item.wallFinish === 'slats'
              ? '1 panel · ' + item.formatLabel + ' · EAN ' + item.packEan
              : item.canLiters
                ? item.formatLabel + ' w puszce'
                : item.piecesPerPack + ' szt. · ' + String(item.packageM2).replace('.', ',') + ' m² w paczce'}
          </Txt>
          <Txt style={small}>
            {scope} · Zmienisz tylko sklep.{' '}
            {item.wallFinish === 'slats'
              ? 'Liczymy wszystkie panele tej oferty w pokoju. Klej jest rozliczany osobno.'
              : 'Liczymy łącznie wszystkie opakowania tej oferty w pokoju.'}
          </Txt>
          <DeliveryOptions form={delivery} prefix="pack" />
          {order?.shipment && <FinishShippingLine fee={order.shipment} id="pack-shipment" separate />}
          {order && <SampleBudget order={order} prefix="pack" />}
          {delta != null && (
            <View testID="pack-difference" style={{ gap: 2 }}>
              <Txt style={small}>
                {shippedDelta != null ? 'Zakupy do pokoju z dostawą' : 'Materiały w pokoju bez dostawy'}
              </Txt>
              <Txt w="semibold" style={{ ...text, color: delta < 0 ? C.primaryDark : C.text }}>
                {estimated ? 'Szacunkowo · ' : ''}
                {delta === 0
                  ? 'Koszt bez zmian'
                  : money(Math.abs(delta)) + (delta < 0 ? ' mniej' : ' więcej')}
              </Txt>
            </View>
          )}
          <Action
            id="use-other-pack"
            active
            label={'Wybierz · ' + shop}
            hint={'Wybierz ' + shop + ' · ' + scope}
            press={() => onPick(item)}
          />
        </View>
      )}
    </View>
  );
}
