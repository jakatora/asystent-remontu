import React from 'react';
import { View } from 'react-native';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';
import type { PlacedItem, RoomDesign } from '@/types/room-designer';
import type { FixtureCard, PartialFixtureCard } from '@/features/room-designer/fixture-products';
import { applianceOffer } from '@/features/room-designer/appliance-budget';
import { fridgeShippingNote } from '@/features/room-designer/fridge-delivery';
import { storeCondition } from '@/features/room-designer/cartons';
import { otherFridge } from '@/features/room-designer/appliance-products';
import { formatPlDate, formatPln } from '@/features/room-designer/room-cost';
import { stores } from '@/features/room-designer/store-finishes';
import { Action } from './ShopSearch';

const small = { fontSize: 13, lineHeight: 18, color: Colors.textSecondary };

export function FridgeInfo({
  card,
  room,
  item,
  price,
  canSwitch,
  onChoose,
}: {
  card: PartialFixtureCard;
  room: RoomDesign;
  item: PlacedItem;
  price?: number | null;
  canSwitch: boolean;
  onChoose: (other: FixtureCard) => void;
}) {
  const spec = card.fridge;
  if (!spec) return null;
  const other = otherFridge(card);
  const offer = other && applianceOffer(room, item, other);
  const difference =
    offer?.price != null && price != null
      ? (Math.round(offer.price * 100) - Math.round(price * 100)) / 100
      : undefined;
  return (
    <>
      {spec.reversible === true && <Txt style={small}>Można zmienić stronę otwierania drzwi.</Txt>}
      {spec.reversible === false && (
        <Txt style={small}>Według sklepu nie można zmienić strony otwierania drzwi.</Txt>
      )}
      <Txt style={small}>
        Sprawdź w instrukcji odstępy na wentylację. Zostaw miejsce na otwarcie drzwi i wysunięcie szuflad.
      </Txt>
      {other && offer && offer.price != null && (
        <View
          testID="fridge-alternative"
          style={{ padding: 10, gap: 5, borderRadius: 10, backgroundColor: Colors.surface }}
        >
          <Txt w="semibold" style={{ ...small, color: Colors.text }}>
            Ten sam model · {spec.sameModel}
          </Txt>
          <Txt style={small}>
            {[stores[other.store], other.fridge.seller].filter(Boolean).join(' · ')} ·{' '}
            {offer.owned ? 'Masz już ten model' : formatPln(offer.price)}
            {!offer.owned && !offer.manual && !offer.saved ? ' · ' + formatPlDate(other.fetchedAt) : ''}
          </Txt>
          {!offer.owned && offer.manual && <Txt style={small}>Twoja cena</Txt>}
          {!offer.owned && difference != null && (
            <Txt style={small}>
              {difference === 0
                ? 'Ta sama cena'
                : formatPln(Math.abs(difference)) + (difference < 0 ? ' taniej' : ' drożej')}{' '}
              przed doliczeniem dostawy.
            </Txt>
          )}
          {!offer.owned && (
            <Txt style={small}>
              {fridgeShippingNote(other, offer.manual ? null : offer.price) ||
                storeCondition(other.sourceUrl) ||
                'Koszt dostawy do potwierdzenia w sklepie.'}
            </Txt>
          )}
          {canSwitch && (
            <Action
              id="fridge-switch"
              label={'Wybierz · ' + stores[other.store]}
              press={() => onChoose(other)}
            />
          )}
        </View>
      )}
    </>
  );
}
