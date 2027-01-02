import React from 'react';
import { View } from 'react-native';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';
import type { PlacedItem, RoomDesign } from '@/types/room-designer';
import type { FixtureCard, PartialFixtureCard } from '@/features/room-designer/fixture-products';
import { applianceOffer } from '@/features/room-designer/appliance-budget';
import { applianceShippingNote } from '@/features/room-designer/appliance-delivery';
import { storeCondition } from '@/features/room-designer/cartons';
import { applianceSpec, otherAppliance } from '@/features/room-designer/appliance-catalog';
import { quoteModel, type ModelQuote } from '@/features/room-designer/fixture-delivery';
import { formatPlDate, formatPln } from '@/features/room-designer/room-cost';
import { stores } from '@/features/room-designer/store-finishes';
import { singleApplianceChange } from '@/features/room-designer/changed-orders';
import { DeliveryDifference } from './DeliveryDifference';
import { Action } from './ShopSearch';

const small = { fontSize: 13, lineHeight: 18, color: Colors.textSecondary };

export function ApplianceInfo({
  card,
  room,
  item,
  price,
  current,
  canSwitch,
  onChoose,
}: {
  card: PartialFixtureCard;
  room: RoomDesign;
  item: PlacedItem;
  price?: number | null;
  current?: ModelQuote;
  canSwitch: boolean;
  onChoose: (other: FixtureCard) => void;
}) {
  const spec = applianceSpec(card);
  if (!spec) return null;
  const other = otherAppliance(card);
  const offer = other && applianceOffer(room, item, other);
  const alternate =
    other && current?.destination && offer?.price != null && !offer.owned && !offer.manual
      ? quoteModel(other, offer.price, current.destination)
      : undefined;
  const shipping = canSwitch && alternate ? singleApplianceChange(card, current, alternate) : undefined;
  const difference =
    offer?.price != null && price != null
      ? (Math.round(offer.price * 100) - Math.round(price * 100)) / 100
      : undefined;
  return (
    <>
      {card.fridge?.reversible === true && <Txt style={small}>Można zmienić stronę otwierania drzwi.</Txt>}
      {card.fridge?.reversible === false && (
        <Txt style={small}>Według sklepu nie można zmienić strony otwierania drzwi.</Txt>
      )}
      {card.stove ? (
        <Txt style={small}>
          {card.stove.hob === 'gas'
            ? 'Płyta gazowa. '
            : card.stove.hob === 'induction'
              ? 'Płyta indukcyjna. '
              : ''}
          Sprawdź wymagane przyłącza i odstępy w instrukcji. Zostaw miejsce na otwarcie piekarnika.
        </Txt>
      ) : card.fridge ? (
        <Txt style={small}>
          Sprawdź w instrukcji odstępy na wentylację. Zostaw miejsce na otwarcie drzwi i wysunięcie szuflad.
        </Txt>
      ) : (
        <>
          {card.washer?.fullDepth && card.depthCm != null && (
            <Txt style={small}>
              Głębokość z wystającymi elementami według producenta to {String(card.depthCm).replace('.', ',')}{' '}
              cm.
            </Txt>
          )}
          {card.washer?.openDepthCm && (
            <Txt style={small}>
              Z otwartymi drzwiczkami zaplanuj {String(card.washer.openDepthCm).replace('.', ',')} cm od tyłu
              pralki.
            </Txt>
          )}
          <Txt style={small}>Sprawdź, ile miejsca potrzebujesz na węże i otwarcie drzwiczek.</Txt>
        </>
      )}
      {other && offer && offer.price != null && (
        <View
          testID={card.kind + '-alternative'}
          style={{ padding: 10, gap: 5, borderRadius: 10, backgroundColor: Colors.surface }}
        >
          <Txt w="semibold" style={{ ...small, color: Colors.text }}>
            Ten sam model · {spec.sameModel}
          </Txt>
          <Txt style={small}>
            {[stores[other.store], applianceSpec(other)?.seller].filter(Boolean).join(' · ')} ·{' '}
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
          {alternate?.deliveredTotal != null ? (
            <Txt w="semibold" style={{ ...small, color: Colors.text }}>
              Z dostawą · {formatPln(alternate.deliveredTotal)} za 1 szt.
            </Txt>
          ) : (
            !offer.owned && (
              <Txt style={small}>
                {applianceShippingNote(other, offer.manual ? null : offer.price) ||
                  storeCondition(other.sourceUrl) ||
                  'Koszt dostawy do potwierdzenia w sklepie.'}
              </Txt>
            )
          )}
          {shipping && <DeliveryDifference id={card.kind + '-compare-delivery'} change={shipping} single />}
          {canSwitch && (
            <Action
              id={card.kind + '-switch'}
              label={'Wybierz · ' + stores[other.store]}
              press={() => onChoose(other)}
            />
          )}
        </View>
      )}
    </>
  );
}
