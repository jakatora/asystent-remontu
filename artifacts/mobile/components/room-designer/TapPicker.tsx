import React, { useState } from 'react';
import { Linking, View, TextInput, StyleSheet } from 'react-native';
import type { RoomDesign } from '@/types/room-designer';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import { Action, Picture } from './ShopSearch';
import { sinkKey, sinkNumber } from '@/features/room-designer/sink-products';
import { searchTaps, tapDims, type TapCard } from '@/features/room-designer/tap-products';
import type { tapClearance } from '@/features/room-designer/tap-fit';
import { stores, type Store } from '@/features/room-designer/store-finishes';
import { formatPln } from '@/features/room-designer/room-cost';

export function tapPrice(design: RoomDesign, p: TapCard) {
  const id = sinkKey(p);
  return design.ownedItemIds?.includes(id)
    ? 0
    : (design.priceOverrides?.[id] ?? design.goods?.find((g) => g.id === id)?.price ?? p.value);
}
function Details({ design, tap, manual }: { design: RoomDesign; tap: TapCard; manual?: number }) {
  const value = tapPrice(design, tap);
  const id = sinkKey(tap);
  return (
    <>
      <View style={s.line}>
        <Picture uri={tap.image} title={tap.name} id={'tap-photo-' + tap.sku} />
        <View style={{ flex: 1, gap: 3 }}>
          <Txt w="semibold" style={s.main}>
            {tap.name}
          </Txt>
          <Txt style={s.small}>
            {stores[tap.store]} · {tap.fetchedAt.split('-').reverse().join('.')}
          </Txt>
          <Txt w="semibold" style={s.main}>
            {design.ownedItemIds?.includes(id)
              ? 'Mam już'
              : value == null
                ? 'Brak ceny'
                : formatPln(value) + (design.priceOverrides?.[id] != null ? ' · Twoja cena' : '')}
          </Txt>
        </View>
      </View>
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
}: {
  design: RoomDesign;
  choose: (id: string) => void;
  selected?: string;
}) {
  const [query, search] = useState('');
  const [store, setStore] = useState<Store>();
  const [max, setMax] = useState('');
  const [priced, onlyPriced] = useState(false);
  const [limit, show] = useState(10);
  const maximum = /^\d{1,2}([,.]\d)?$/.test(max.trim()) ? Number(max.trim().replace(',', '.')) * 10 : 0;
  const options = searchTaps(query, store)
    .filter(
      (p) =>
        (!priced || tapPrice(design, p) != null) && (!max.trim() || (!!p.heightMm && p.heightMm <= maximum))
    )
    .sort(
      (a, b) =>
        Number(!a.heightMm) - Number(!b.heightMm) ||
        (tapPrice(design, a) ?? Infinity) - (tapPrice(design, b) ?? Infinity) ||
        a.name.localeCompare(b.name, 'pl')
    );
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
        <Txt testID="tap-count" style={s.small}>
          Wyniki · {options.length}
        </Txt>
      </View>
      {max.trim() && !maximum ? <Txt style={s.warn}>Podaj wysokość w cm, np. 42,5.</Txt> : null}
      <Txt style={s.small}>
        Najpierw modele o znanej wysokości, od najniższej ceny. Sprawdź sposób montażu i średnicę otworu.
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
              show(10);
            }}
          />
        </View>
      )}
      {options.slice(0, limit).map((tap) => (
        <View key={sinkKey(tap)} style={s.card}>
          <Details design={design} tap={tap} />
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

type SummaryProps = {
  design: RoomDesign;
  result: ReturnType<typeof tapClearance>;
  height: string;
  edit: (v: string) => void;
  included: boolean;
  browse: () => void;
  remove: () => void;
  fromList: boolean;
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
}: SummaryProps) {
  const tap = result?.card;
  return (
    <View style={s.card} testID="tap-section">
      <Txt w="semibold" style={s.main}>
        Bateria kuchenna
      </Txt>
      {included && (
        <Txt testID="tap-included" style={s.small}>
          Bateria w cenie zestawu. Nie doliczamy drugiej.
        </Txt>
      )}
      {tap && result && (
        <>
          <Details design={design} tap={tap} manual={result.height} />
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
