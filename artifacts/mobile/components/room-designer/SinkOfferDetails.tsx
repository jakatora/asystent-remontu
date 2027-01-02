import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import { formatPln } from '@/features/room-designer/room-cost';
import { storeCondition } from '@/features/room-designer/cartons';
import { sinkOffers } from '@/features/room-designer/reviewed-sinks';
import type { SinkCard } from '@/features/room-designer/sink-products';
import type { ModelQuote } from '@/features/room-designer/fixture-delivery';
import { PriceChange } from './ShopSearch';

export function SinkOfferDetails({
  card,
  quote,
  observed,
}: {
  card: SinkCard;
  quote?: ModelQuote;
  observed: boolean;
}) {
  const offer = sinkOffers.get(card.sourceUrl);
  const condition = storeCondition(card.sourceUrl, quote?.destination?.now);
  const mode = quote?.parcels?.[0].fee.reason;
  return (
    <>
      {observed && <PriceChange sinkUrl={card.sourceUrl} />}
      {!!offer?.article && <Txt style={s.small}>Kod sklepu {offer.article}</Txt>}
      {!!condition && <Txt style={s.small}>{condition}</Txt>}
      {quote?.destination && (
        <View testID={'sink-delivery-' + card.sku} style={{ gap: 3 }}>
          {quote.deliveredTotal != null && quote.shipping != null ? (
            <>
              <Txt style={s.small}>
                {mode === 'courier' ? 'Kurier' : mode === 'bulky' ? 'Kurier wielkogabarytowy' : 'Dostawa'}
                {' · '}
                {quote.destination.postcode} · {formatPln(quote.shipping)}
              </Txt>
              <Txt style={s.total} w="bold">
                {card.tap ? 'Zestaw z dostawą' : 'Zlew z dostawą'} · {formatPln(quote.deliveredTotal)}
              </Txt>
            </>
          ) : (
            <Txt style={s.small}>Koszt dostawy do potwierdzenia</Txt>
          )}
        </View>
      )}
    </>
  );
}
const s = StyleSheet.create({
  small: { fontSize: 13, lineHeight: 18, color: C.textSecondary },
  total: { fontSize: 15, lineHeight: 21, color: C.primaryDark },
});
