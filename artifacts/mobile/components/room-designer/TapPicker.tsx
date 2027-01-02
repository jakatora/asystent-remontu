import React, { useState } from 'react';
import { Linking, View, TextInput, StyleSheet } from 'react-native';
import type { RoomDesign } from '@/types/room-designer';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import { Action, Picture, PriceChange } from './ShopSearch';
import { TapOrderItems } from './TapOrderItems';
import { DeliveryOptions, type DestinationForm } from './DeliveryDestination';
import { sinkKey, sinkNumber } from '@/features/room-designer/sink-products';
import { tapDims, type TapCard } from '@/features/room-designer/tap-products';
import { tapPrice, selectKitchenTaps, parseTapPrice } from '@/features/room-designer/kitchen-tap-selection';
import { quoteModel, type ModelQuote } from '@/features/room-designer/fixture-delivery';
import { storeCondition, productCondition } from '@/features/room-designer/cartons';
import { tapReference } from '@/features/room-designer/reviewed-bath-taps';
import type { previewKitchenTapOrder } from '@/features/room-designer/tap-order-preview';
import type { tapClearance } from '@/features/room-designer/tap-fit';
import { stores, type Store } from '@/features/room-designer/store-finishes';
import { formatPln } from '@/features/room-designer/room-cost';

function Details({
  design,
  tap,
  manual,
  quote,
  ownPrice,
}: {
  design: RoomDesign;
  tap: TapCard;
  manual?: number;
  quote?: ModelQuote;
  ownPrice?: number;
}) {
  const value = ownPrice ?? tapPrice(design, tap);
  const id = sinkKey(tap);
  const owned = design.ownedItemIds?.includes(id);
  const own = ownPrice != null || design.priceOverrides?.[id] != null || value !== tap.value;
  const ref = !owned && value == null && tapReference(tap.sourceUrl);
  const restriction = productCondition(tap.sourceUrl);
  const condition = !owned && storeCondition(tap.sourceUrl, quote?.destination?.now);
  const mode = quote?.parcels?.[0]?.fee.reason;
  return (
    <>
      <View style={s.line}>
        <Picture uri={tap.image} title={tap.name} id={'tap-photo-' + tap.sku} />
        <View style={{ flex: 1, gap: 3 }}>
          <Txt w="semibold" style={s.main}>
            {tap.name}
          </Txt>
          <Txt style={s.small}>
            {stores[tap.store]}
            {tap.article ? ' · ' + tap.article : ''}
          </Txt>
          <Txt w="semibold" style={s.main}>
            {owned
              ? 'Mam już'
              : Number.isNaN(value)
                ? 'Sprawdź cenę'
                : value != null
                  ? formatPln(value) + (own ? ' · Twoja cena' : '')
                  : ref
                    ? 'Oferta · ' + formatPln(ref.referencePLN)
                    : tap.store === 'bricomarche'
                      ? 'Sprawdź cenę w swoim sklepie'
                      : 'Brak ceny'}
          </Txt>
          {!!ref && (
            <Txt testID={'tap-ref-' + tap.sku} style={s.small}>
              Potwierdź cenę za sztukę
            </Txt>
          )}
          {!owned && !own && (value != null || ref) && (
            <Txt style={s.small}>Cena z {tap.fetchedAt.split('-').reverse().join('.')}</Txt>
          )}
          {!owned && !own && value != null && <PriceChange tapUrl={tap.sourceUrl} />}
          {!!condition && <Txt style={s.small}>{condition}</Txt>}
        </View>
      </View>
      {quote?.destination && !owned && (
        <View testID={'tap-delivery-' + tap.sku} style={{ gap: 3 }}>
          {quote.deliveredTotal != null ? (
            <>
              <Txt style={s.small}>
                {mode === 'courier' ? 'Kurier' : mode === 'bulky' ? 'Kurier wielkogabarytowy' : 'Dostawa'}
                {' · '}
                {quote.destination.postcode} · {formatPln(quote.shipping!)}
              </Txt>
              <Txt w="bold" style={[s.main, { color: C.primaryDark }]}>
                Bateria z dostawą · {formatPln(quote.deliveredTotal)}
              </Txt>
            </>
          ) : (
            !restriction && <Txt style={s.small}>Koszt dostawy do potwierdzenia</Txt>
          )}
        </View>
      )}
      <Txt style={s.small}>
        {tapDims(tap, manual)}
        {tap.spout ? ' · ' + tap.spout.toLowerCase() : ''}
      </Txt>
    </>
  );
}
export function TapPicker({
  design,
  choose,
  selected,
  delivery,
  fits,
}: {
  design: RoomDesign;
  choose: (id: string) => void;
  selected?: string;
  delivery: DestinationForm;
  fits: (tap: TapCard) => boolean;
}) {
  const [query, search] = useState('');
  const [store, setStore] = useState<Store>();
  const [max, setMax] = useState('');
  const [priced, onlyPriced] = useState(false);
  const [limit, show] = useState(10);
  const maximum = /^\d{1,2}([,.]\d)?$/.test(max.trim()) ? Number(max.trim().replace(',', '.')) * 10 : 0;
  const [fitOnly, setFitOnly] = useState(false);
  const { destination } = delivery;
  const {
    sorted: options,
    quotes,
    complete,
  } = selectKitchenTaps(design, {
    query,
    store,
    maxMm: max.trim() ? maximum : undefined,
    priced,
    fits: fitOnly ? fits : undefined,
    destination,
  });
  return (
    <>
      <TextInput
        testID="tap-search"
        style={s.input}
        accessibilityLabel="Szukaj baterii kuchennej"
        placeholder="Np. czarna bateria, seria lub kod"
        placeholderTextColor={C.textSecondary}
        value={query}
        onChangeText={(v) => {
          search(v);
          show(10);
        }}
      />
      <View style={s.wrap}>
        {([undefined, 'merkurymarket', 'castorama', 'leroymerlin', 'bricomarche'] as const).map((shop) => (
          <Action
            key={shop ?? 'all'}
            id={'tap-store-' + (shop ?? 'all')}
            active={shop === store}
            label={shop ? stores[shop] : 'Wszystkie'}
            press={() => {
              setStore(shop);
              show(10);
            }}
          />
        ))}
      </View>
      <View style={[s.line, { alignItems: 'center' }]}>
        <Txt style={[s.small, { flex: 1 }]}>Maks. wysokość (cm)</Txt>
        <TextInput
          style={[s.input, { width: 91 }]}
          testID="tap-max"
          accessibilityLabel="Maksymalna wysokość baterii w centymetrach"
          placeholder="Dowolna"
          placeholderTextColor={C.textSecondary}
          keyboardType="decimal-pad"
          value={max}
          onChangeText={(v) => {
            setMax(v);
            show(10);
          }}
        />
      </View>
      <View style={s.wrap}>
        <Action
          id="tap-priced"
          active={priced}
          label="Tylko z ceną"
          press={() => {
            onlyPriced(!priced);
            show(10);
          }}
        />
        <Action
          id="tap-fit"
          label="Pasuje wysokością"
          active={fitOnly}
          press={() => {
            setFitOnly(!fitOnly);
            show(10);
          }}
        />
      </View>
      {max.trim() && !maximum ? <Txt style={s.warn}>Podaj wysokość w cm, np. 42,5.</Txt> : null}
      <DeliveryOptions form={delivery} prefix="tap" />
      <Txt testID="tap-count" w="semibold" style={s.main}>
        {destination
          ? 'Z wyceną dostawy · ' + complete + ' z ' + options.length
          : 'Wyniki · ' + options.length}
      </Txt>
      <Txt style={s.small}>
        {destination
          ? complete
            ? 'Najpierw najniższe ceny z dostawą jednej baterii.'
            : 'Brak pełnych wycen dostawy. Pokazujemy ceny baterii.'
          : 'Najpierw modele o znanej wysokości, od najniższej ceny.'}
        {fitOnly ? ' Sprawdź jeszcze otwieranie okna i sposób montażu.' : ''}
      </Txt>
      {!options.length && (
        <View style={s.card}>
          <Txt style={s.main}>Brak baterii dla tych filtrów.</Txt>
          <Action
            label="Wyczyść filtry"
            id="tap-reset"
            press={() => {
              setMax('');
              search('');
              setStore(undefined);
              onlyPriced(false);
              setFitOnly(false);
              show(10);
            }}
          />
        </View>
      )}
      {options.slice(0, limit).map((tap) => (
        <View key={sinkKey(tap)} style={s.card}>
          <Details design={design} tap={tap} quote={quotes.get(tap.sourceUrl)} />
          <View style={s.wrap}>
            <Action
              id={'tap-pick-' + tap.sku}
              label={selected === sinkKey(tap) ? 'Wybrana' : 'Wybierz'}
              active
              press={() => choose(sinkKey(tap))}
            />
            <Action label="Sklep ↗" press={() => void Linking.openURL(tap.sourceUrl)} />
          </View>
        </View>
      ))}
      {options.length > limit && (
        <Action id="tap-more" label="Pokaż kolejne" press={() => show(limit + 10)} />
      )}
    </>
  );
}

export function KitchenOrder({
  order,
  postcode,
  prefix,
}: {
  order: NonNullable<ReturnType<typeof previewKitchenTapOrder>>;
  postcode: string;
  prefix: 'tap' | 'sink';
}) {
  return (
    <View
      testID={prefix + '-order'}
      style={{ backgroundColor: C.primaryBg, borderRadius: 10, gap: 4, padding: 10 }}
    >
      <Txt style={s.main} w="semibold">
        Zakupy do pomieszczenia · {order.shop}
      </Txt>
      <Txt style={s.small}>
        {order.missing ? 'Produkty z ceną' : 'Produkty'} · {formatPln(order.subtotal / 100)}
      </Txt>
      {order.total != null && order.shipping != null ? (
        <>
          <Txt style={s.small}>
            Dostawa do {postcode} · {formatPln(order.shipping / 100)}
          </Txt>
          <Txt style={[s.main, { color: C.primaryDark }]} w="bold">
            Razem z dostawą · {formatPln(order.total / 100)}
          </Txt>
        </>
      ) : (
        <Txt style={s.small}>
          {order.missing
            ? 'Uzupełnij brakujące ceny w zakupach.'
            : 'Dostawa całego zamówienia do potwierdzenia.'}
        </Txt>
      )}
      {!!order.saving && (
        <Txt style={s.small}>Wspólna paczka obniża koszt o {formatPln(order.saving / 100)}.</Txt>
      )}
      {order.split && (
        <Txt style={s.small}>
          Wysyłka zlewu · {formatPln(order.split.sink / 100)}. Pozostałe produkty ·{' '}
          {formatPln(order.split.rest / 100)}.
        </Txt>
      )}
      {!order.split && order.mixerFee != null && order.shipping != null && (
        <Txt style={s.small}>
          Pozostałe produkty · {formatPln((order.shipping - order.mixerFee) / 100)}. Bateria ·{' '}
          {formatPln(order.mixerFee / 100)}.
        </Txt>
      )}
      {order.comparedCheckout != null && order.shipping != null && (
        <Txt style={s.main} w="semibold">
          Oszczędzasz {formatPln((order.comparedCheckout - order.shipping) / 100)} względem jednego
          zamówienia.
        </Txt>
      )}
      <TapOrderItems lines={order.lines} prefix={prefix} />
    </View>
  );
}

type SummaryProps = {
  design: RoomDesign;
  result: ReturnType<typeof tapClearance>;
  height: string;
  edit: (v: string) => void;
  included: boolean;
  browse: () => void;
  remove: () => void;
  fromList: boolean;
  destination: DestinationForm['destination'];
  order: ReturnType<typeof previewKitchenTapOrder>;
  unit: string;
  setUnit: (value: string) => void;
};
export function TapSummary({
  design,
  result,
  height,
  edit,
  included,
  browse,
  remove,
  fromList,
  order,
  destination,
  unit,
  setUnit,
}: SummaryProps) {
  const tap = result?.card;
  const owned = tap && design.ownedItemIds?.includes(sinkKey(tap));
  const ownPrice = !owned && !included ? parseTapPrice(unit) : undefined;
  const value = tap && (ownPrice ?? tapPrice(design, tap));
  const quote =
    tap && !owned && !included && value != null && Number.isFinite(value)
      ? quoteModel(tap, value, destination)
      : undefined;
  return (
    <View style={s.card} testID="tap-section">
      <Txt w="semibold" style={s.main}>
        Bateria kuchenna
      </Txt>
      {included && (
        <Txt testID="tap-included" style={s.small}>
          {tap
            ? 'Bateria jest w cenie zestawu. Masz też wybraną osobną baterię.'
            : 'Bateria w cenie zestawu. Nie doliczamy drugiej.'}
        </Txt>
      )}
      {tap && result && (
        <>
          <Details
            design={design}
            tap={tap}
            manual={result.height}
            quote={order ? undefined : quote}
            ownPrice={ownPrice}
          />
          {!included && !owned && (
            <View style={[s.line, { alignItems: 'center' }]}>
              <Txt style={[s.small, { flex: 1 }]}>Twoja cena (zł/szt.){'\n'}Opcjonalnie</Txt>
              <TextInput
                testID="tap-unit"
                accessibilityLabel="Twoja cena baterii w złotych za sztukę"
                keyboardType="decimal-pad"
                style={[s.input, { width: 106 }]}
                value={unit}
                placeholder={tapPrice(design, tap)?.toFixed(2).replace('.', ',') ?? 'Brak ceny'}
                placeholderTextColor={C.textSecondary}
                onChangeText={setUnit}
              />
            </View>
          )}
          {order && destination && (
            <KitchenOrder order={order} postcode={destination.postcode} prefix="tap" />
          )}
          {!tap.heightMm && !included && (
            <>
              <Txt style={s.small}>Podaj wysokość całkowitą z karty produktu (cm)</Txt>
              <TextInput
                style={s.input}
                testID="tap-height"
                accessibilityLabel="Wysokość baterii w centymetrach"
                keyboardType="decimal-pad"
                value={height}
                onChangeText={edit}
              />
            </>
          )}
          {!!result.clearance && !included && (
            <Txt testID="tap-space" w="semibold" style={s.main}>
              {result.clearance}
            </Txt>
          )}
          {result.height != null && !included && (
            <Txt style={s.small}>
              Na planie jest {sinkNumber(result.available / 10)} cm nad zlewem. Przyjęto blat 2,5 cm i rant
              0,8 cm. Kształt i miejsce otworu są poglądowe.
            </Txt>
          )}
          {!!result.warning && !included && <Txt style={s.warn}>{result.warning}</Txt>}
          {fromList && !included && <Txt style={s.small}>Przeniesiemy jedną baterię z zakupów na plan.</Txt>}
        </>
      )}
      <View style={s.wrap}>
        {!included && (
          <Action
            id="tap-open"
            active={!tap}
            label={tap ? 'Zmień baterię' : 'Dobierz baterię'}
            press={browse}
          />
        )}
        {tap && (
          <Action id="tap-remove" label={included ? 'Zostaw tylko zestaw' : 'Usuń baterię'} press={remove} />
        )}
        {tap && <Action label="Sklep ↗" press={() => void Linking.openURL(tap.sourceUrl)} />}
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  card: {
    borderRadius: 13,
    borderWidth: 1,
    borderColor: C.border,
    padding: 11,
    gap: 9,
    backgroundColor: C.surface,
  },
  line: { flexDirection: 'row', gap: 10 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 7 },
  input: {
    minHeight: 44,
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 9,
    fontSize: 16,
    color: C.text,
  },
  small: { fontSize: 13, lineHeight: 18, color: C.textSecondary },
  main: { fontSize: 14, lineHeight: 19, color: C.text },
  warn: { fontSize: 13, lineHeight: 18, color: C.primary },
});
