import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Linking, ScrollView, TextInput, TouchableOpacity, View } from 'react-native';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import { decimal } from '@/features/room-designer/adhesive';
import { formatPlDate, formatPln } from '@/features/room-designer/room-cost';
import { stores, type Store } from '@/features/room-designer/store-finishes';
import {
  patternSearch,
  patternBudget,
  budgetSummary,
  previewPattern,
  comparePatterns,
  enteredCartonPrice,
  patternStores,
  type RoomPattern,
} from '@/features/room-designer/room-pattern';
import { Action, Picture } from './ShopSearch';
import { DeliveryOptions } from './DeliveryDestination';
import { TileSheet, type TileSheetProps, useTileSearch, SearchPending, s } from './TileSheet';

const money = (n: number) => formatPln(n / 100).replace(' ', '\u00a0');
const green = { color: '#166534' };
const byStore = (p: RoomPattern) => stores[p.store];
const bags = (p: RoomPattern) =>
  p.pack.choices.map(({ quantity, offer }) => quantity + ' × ' + offer.size + ' kg').join(' + ');

export function PatternPrice({ row: p, address }: { row: RoomPattern; address: boolean }) {
  const date = p.fee?.checkoutAt ?? p.fee?.tileKit?.splitAt;
  return (
    <View style={{ gap: 4 }}>
      <Txt w="bold" style={s.copy}>
        {byStore(p)} ·{' '}
        {p.total != null
          ? money(p.total) + ' z dostawą'
          : p.subtotal != null
            ? money(p.subtotal) + ' bez dostawy'
            : 'Brak ceny płytek'}
      </Txt>
      <Txt style={s.hint}>
        Płytki · {p.packages} opak.{p.tiles != null ? ' · ' + money(p.tiles) : ' · cena w sklepie'}
      </Txt>
      <Txt style={s.hint}>
        Klej Atlas Plus · {bags(p)} · {money(p.pack.cost)}
      </Txt>
      {p.manual != null && <Txt style={s.hint}>Własna cena · {formatPln(p.manual)} za opakowanie</Txt>}
      {address && (
        <Txt style={p.total == null ? s.notice : s.hint}>
          {p.total == null
            ? 'Dostawa do potwierdzenia w sklepie'
            : (p.fee?.tileKit?.split ? 'Dwie dostawy' : 'Dostawa') +
              ' · ' +
              money(p.fee!.grosze!) +
              (p.fee?.reason === 'area' ? ' · transport lokalny' : '')}
        </Txt>
      )}
      {p.total != null && date && <Txt style={s.hint}>Przelew tradycyjny · {formatPlDate(date)}</Txt>}
    </View>
  );
}

function allowance(row: RoomPattern, limit?: number) {
  const budget = limit && patternBudget(row, limit);
  if (!budget) return;
  const value = money(budget.value);
  switch (budget.kind) {
    case 'over':
      return 'Z dostawą o ' + value + ' ponad budżet.';
    case 'products':
      return 'Same produkty przekraczają budżet o ' + value + '.';
    case 'delivered':
      return budget.value === 0
        ? 'Z dostawą dokładnie w budżecie.'
        : 'Po dostawie zostanie ' + value + ' w budżecie.';
    case 'freight':
      return budget.value === 0
        ? 'Produkty wyczerpują budżet. Zmieścisz się tylko przy bezpłatnej dostawie.'
        : 'Na dostawę możesz przeznaczyć do ' + value + '.';
    case 'carton':
      return 'Po odjęciu kleju zostaje do ' + value + ' na opakowanie płytek, przed doliczeniem dostawy.';
    case 'insufficient':
      return 'Po odjęciu kleju brakuje środków na płytki.';
  }
}

function patternCount(n: number) {
  return (
    n +
    ' ' +
    (n === 1 ? 'wzór' : n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14) ? 'wzory' : 'wzorów')
  );
}

type ChoiceProps = {
  limit?: number;
  row: RoomPattern;
  index: number;
  address: boolean;
  apply: (row: RoomPattern) => void;
  updatePrice: (value?: number) => void;
};
function PatternOption({ row, index, address, apply, updatePrice, limit }: ChoiceProps) {
  const advice = allowance(row, limit);
  const p = row.product;
  const [details, expand] = useState(false);
  const [confirm, review] = useState(false);
  const [text, change] = useState('');
  const price = enteredCartonPrice(text);
  const editable = p.packagePricePLN == null && row.manual == null;
  const invalid = editable && text.trim() !== '' && price == null;
  return (
    <View testID={'pattern-card-' + index} style={s.box}>
      <View style={s.row}>
        <Picture id={'pattern-' + index} title={p.namePl} uri={p.image} />
        <View style={[s.flex, { gap: 3 }]}>
          <Txt w="semibold" style={s.copy}>
            {p.namePl}
          </Txt>
          <Txt style={s.hint}>{decimal(p.packageM2, 4)} m² w opakowaniu</Txt>
          {row.manual == null && p.packagePricePLN != null && (
            <Txt style={s.hint}>
              {formatPln(p.packagePricePLN)}/opak. · {formatPlDate(p.fetchedAt)}
            </Txt>
          )}
        </View>
      </View>
      <PatternPrice row={row} address={address} />
      {advice && (
        <Txt
          testID={'pattern-allowance-' + index}
          style={[s.copy, row.total != null && limit != null && row.total <= limit ? green : s.notice]}
          w="semibold"
        >
          {advice}
        </Txt>
      )}
      {editable && (
        <View style={{ gap: 6 }}>
          <Txt style={s.copy}>Znasz cenę za opakowanie?</Txt>
          <TextInput
            testID={'pattern-price-' + index}
            accessibilityLabel="Cena za opakowanie w złotych"
            placeholder="zł za opakowanie"
            placeholderTextColor={C.textSecondary}
            style={s.input}
            value={text}
            keyboardType="decimal-pad"
            maxLength={10}
            onChangeText={(value) => {
              review(false);
              change(value);
            }}
          />
          {invalid && <Txt style={s.notice}>Wpisz kwotę większą od zera, np. 79,90.</Txt>}
          {price != null && (
            <Action
              id={'pattern-calc-' + index}
              label="Przelicz z tą ceną"
              active
              press={() => updatePrice(price)}
            />
          )}
        </View>
      )}
      {row.action.pricePLN != null && (
        <>
          <Txt style={s.hint}>Ta cena zapisze się tylko po zastosowaniu zestawu.</Txt>
          <Action
            id={'pattern-revert-' + index}
            label="Usuń cenę z porównania"
            press={() => updatePrice(undefined)}
          />
        </>
      )}
      <Action
        id={'pattern-details-' + index}
        label={details ? 'Ukryj szczegóły' : 'Sprawdź płytki i klej'}
        press={() => expand(!details)}
      />
      {details && (
        <>
          <Action
            id={'pattern-tile-' + index}
            label="Płytki w sklepie ↗"
            press={() => void Linking.openURL(p.sourceUrl)}
          />
          <Txt style={s.copy}>Klej z zapasem 10% · ok. {decimal(row.kg)} kg</Txt>
          {row.estimated && (
            <Txt style={s.notice}>
              Format poza tabelą producenta. Przyjęto 25 kg na 7 m². Sprawdź zużycie przed zakupem.
            </Txt>
          )}
          {row.pack.choices.map(({ offer, quantity }) => (
            <View key={offer.sku} style={s.row}>
              <Picture id={'pattern-bag-' + index + '-' + offer.sku} title={offer.name} uri={offer.image} />
              <TouchableOpacity
                style={[s.flex, { gap: 3 }]}
                accessibilityRole="link"
                onPress={() => void Linking.openURL(offer.sourceUrl)}
              >
                <Txt w="semibold" style={[s.copy, { color: C.primary }]}>
                  {offer.name} ↗
                </Txt>
                <Txt style={s.hint}>
                  {quantity} × {formatPln(offer.value)} · {formatPlDate(offer.fetchedAt)}
                </Txt>
              </TouchableOpacity>
            </View>
          ))}
        </>
      )}
      {confirm ? (
        <>
          <Txt style={s.notice}>
            Zmienisz podłogę, wykończenie wszystkich ścian i sklep z klejem.{' '}
            {row.subtotal == null ? 'Kosztorys będzie niepełny. ' : ''}Możesz cofnąć całą zmianę.
          </Txt>
          <Action
            id={'pattern-apply-' + index}
            active
            label={row.subtotal == null ? 'Zastosuj bez ceny płytek' : 'Zastosuj w łazience'}
            press={() => apply(row)}
          />
          <Action id={'pattern-back-' + index} label="Wróć do porównania" press={() => review(false)} />
        </>
      ) : (
        (!editable || !text.trim()) && (
          <Action id={'pattern-review-' + index} active label="Wybierz ten wzór" press={() => review(true)} />
        )
      )}
    </View>
  );
}

export function RoomPatternPanel({ design, form, dispatch, close }: TileSheetProps) {
  const [query, change] = useState('czarna płytka');
  const [store, select] = useState<Store>();
  const [budget, setBudget] = useState<string>();
  const amount = budget ? enteredCartonPrice(budget) : undefined;
  const limit = amount ? Math.round(amount * 100) : undefined;
  const [start, page] = useState(0);
  const [focus, filter] = useState<'confirmed' | 'verify'>();
  const [prices, setPrices] = useState<Record<string, number | undefined>>({});
  const scroll = useRef<ScrollView>(null);
  const resultsTop = useRef(0);
  const size = 5;
  const rows = useTileSearch(design, query, form.destination, patternSearch);
  const offers = useMemo(
    () =>
      rows?.map((row) => {
        const price = prices[row.product.id];
        return price == null ? row : (previewPattern(design, row.product, form.destination, price) ?? row);
      }),
    [rows, prices, design, form.destination]
  );
  const summary = useMemo(() => offers && comparePatterns(offers, store), [offers, store]);
  const storesList = useMemo(
    () =>
      offers &&
      patternStores
        .map((chain) => ({ chain, ...comparePatterns(offers, chain) }))
        .filter((a) => a.listing.length)
        .sort((a, b) => (a.cheapest?.subtotal ?? Infinity) - (b.cheapest?.subtotal ?? Infinity)),
    [offers]
  );
  useEffect(() => {
    page(0);
    filter(undefined);
  }, [store, query, form.active, form.postcode, form.area, limit, prices]);
  function go(i: number) {
    page(Math.max(0, i));
    scroll.current?.scrollTo({ y: resultsTop.current, animated: false });
  }
  function search(text: string) {
    change(text);
    select(undefined);
  }
  const counts = summary && limit ? budgetSummary(summary.listing, limit) : undefined;
  const subset = counts && focus && counts[focus].length ? focus : undefined;
  const list = (counts && subset ? counts[subset] : summary?.listing) ?? [];
  const lowest = summary?.lowest,
    rival = summary?.contender;
  return (
    <TileSheet prefix="pattern" scroll={scroll} title="Jeden wzór" close={close}>
      <Txt style={s.copy}>
        Te same płytki na podłogę i ściany oraz klej z tego samego sklepu. Uwzględniamy otwory, zapas i pełne
        opakowania. Bez fugi i robocizny.
      </Txt>
      <View style={s.row}>
        <TextInput
          testID="pattern-query"
          value={query}
          onChangeText={search}
          accessibilityLabel="Wzór, format lub numer"
          placeholder="Wzór, format lub numer"
          placeholderTextColor={C.textSecondary}
          maxLength={120}
          autoCorrect={false}
          style={[s.flex, s.input]}
        />
        {query.length > 0 && <Action id="pattern-clear" label="Wyczyść" press={() => search('')} />}
      </View>
      <DeliveryOptions form={form} prefix="pattern" />
      {budget === undefined ? (
        <Action
          id="pattern-budget-open"
          label="Sprawdź, co zmieści się w budżecie"
          press={() => setBudget('')}
        />
      ) : (
        <View style={{ gap: 6 }}>
          <Txt style={s.copy} w="semibold">
            Budżet na płytki, klej i dostawę
          </Txt>
          <View style={s.row}>
            <TextInput
              testID="pattern-budget"
              accessibilityLabel="Budżet w złotych"
              placeholder="Kwota w zł"
              placeholderTextColor={C.textSecondary}
              value={budget}
              onChangeText={setBudget}
              keyboardType="decimal-pad"
              maxLength={10}
              style={[s.flex, s.input]}
            />
            <Action id="pattern-budget-close" label="Usuń limit" press={() => setBudget(undefined)} />
          </View>
          {!!budget.trim() && !limit && <Txt style={s.notice}>Wpisz kwotę większą od zera, np. 2500.</Txt>}
          {counts && (
            <View style={{ gap: 4 }} testID="pattern-budget-summary" accessibilityLiveRegion="polite">
              <Txt style={s.copy}>W budżecie z dostawą · {counts.confirmed.length}</Txt>
              <Txt style={s.hint}>
                Do sprawdzenia · {counts.verify.length} · Ponad budżet · {counts.over}
              </Txt>
              {!form.destination && (
                <Txt style={s.hint}>
                  Włącz dostawę i uzupełnij kod, żeby uwzględnić znane koszty transportu.
                </Txt>
              )}
            </View>
          )}
        </View>
      )}
      {!summary || !storesList ? (
        <SearchPending />
      ) : !storesList.length ? (
        <Txt testID="pattern-empty" style={s.copy}>
          Brak pasujących płytek w opakowaniach do obu powierzchni. Spróbuj np. „60 × 60”.
        </Txt>
      ) : (
        <>
          <View testID="pattern-stores" style={{ gap: 6 }}>
            <Txt w="semibold" style={s.copy}>
              Najniższe ceny produktów bez dostawy
            </Txt>
            {storesList.map(({ chain, cheapest, listing }) => (
              <TouchableOpacity
                key={chain}
                accessibilityRole="button"
                accessibilityState={{ selected: chain === store }}
                testID={'pattern-store-' + chain}
                style={{
                  padding: 10,
                  borderRadius: 10,
                  backgroundColor: chain === store ? C.primary : C.primaryBg,
                  minHeight: 44,
                  justifyContent: 'center',
                }}
                onPress={() => {
                  select(store === chain ? undefined : chain);
                  page(0);
                }}
              >
                <View style={[s.wrap, { justifyContent: 'space-between' }]}>
                  <Txt w="semibold" style={[s.copy, { color: chain === store ? '#fff' : C.primaryDark }]}>
                    {stores[chain]} · {patternCount(listing.length)}
                  </Txt>
                  <Txt style={[s.copy, { color: chain === store ? '#fff' : C.text }]}>
                    {cheapest
                      ? money(cheapest.subtotal!) + (cheapest.manual != null ? ' · własna cena' : '')
                      : 'Sprawdź cenę'}
                  </Txt>
                </View>
              </TouchableOpacity>
            ))}
            {store && <Action id="pattern-all" label="Wszystkie sklepy" press={() => select(undefined)} />}
          </View>
          <View testID="pattern-summary" accessibilityLiveRegion="polite" style={s.summary}>
            <Txt w="semibold" style={s.copy}>
              {store ? stores[store] : 'Wszystkie sklepy'} · {summary.listing.length}
            </Txt>
            <Txt style={s.hint}>
              Z ceną produktów · {summary.priced} z {summary.listing.length}
            </Txt>
            {form.destination && (
              <Txt style={s.hint}>
                Z wyceną dostawy · {summary.complete} z {summary.listing.length}
              </Txt>
            )}
            {lowest != null && (
              <Txt w="bold" style={[s.copy, green]}>
                Najmniej z potwierdzoną dostawą · {byStore(summary.listing[0])} · {money(lowest)}
              </Txt>
            )}
            {rival && lowest != null && (
              <>
                <Txt style={s.copy}>
                  {byStore(rival)} ma tańszy zestaw, jeśli dostawa kosztuje poniżej{' '}
                  {money(lowest - rival.subtotal!)}.
                </Txt>
                <Action
                  id="pattern-rival"
                  label="Pokaż tańsze produkty"
                  press={() => {
                    filter(undefined);
                    go(summary.listing.indexOf(rival));
                  }}
                />
              </>
            )}
            {form.destination && !summary.complete && summary.priced > 0 && (
              <Txt style={s.hint}>Brak wycen transportu. Porównujemy ceny produktów.</Txt>
            )}
            {form.destination && summary.complete > 0 && summary.complete < summary.priced && (
              <Txt style={s.hint}>Zestawy bez wyceny dostawy są za pełnymi wycenami.</Txt>
            )}
            {summary.listing.length > summary.priced && (
              <Txt style={s.notice}>Dla płytek bez ceny możesz podać cenę z lokalnego sklepu.</Txt>
            )}
          </View>
          {counts && (
            <View style={s.wrap}>
              {counts.confirmed.length > 0 && counts.confirmed.length < summary.listing.length && (
                <Action
                  id="pattern-confirmed"
                  active={subset === 'confirmed'}
                  label={'W budżecie z dostawą · ' + counts.confirmed.length}
                  press={() => {
                    filter(subset === 'confirmed' ? undefined : 'confirmed');
                    page(0);
                  }}
                />
              )}
              {counts.verify.length > 0 && counts.verify.length < summary.listing.length && (
                <Action
                  id="pattern-verify"
                  active={subset === 'verify'}
                  label={'Do sprawdzenia · ' + counts.verify.length}
                  press={() => {
                    filter(subset === 'verify' ? undefined : 'verify');
                    page(0);
                  }}
                />
              )}
              {subset && (
                <Action
                  id="pattern-full"
                  label="Pokaż wszystkie wzory"
                  press={() => {
                    filter(undefined);
                    page(0);
                  }}
                />
              )}
            </View>
          )}
          <View
            onLayout={(e) => {
              resultsTop.current = e.nativeEvent.layout.y;
            }}
            style={s.wrap}
          >
            <Txt w="semibold" style={s.copy} testID="pattern-range">
              {subset === 'confirmed'
                ? 'W budżecie z dostawą'
                : subset === 'verify'
                  ? 'Do sprawdzenia'
                  : 'Wyniki'}{' '}
              {start + 1}–{Math.min(start + size, list.length)} z {list.length}
            </Txt>
            {start > 0 && <Action id="pattern-first" label="Od początku" press={() => go(0)} />}
          </View>
          {list.slice(start, start + size).map((row, index) => (
            <PatternOption
              key={row.product.id + '|' + row.action.pricePLN}
              index={index}
              row={row}
              address={!!form.destination}
              limit={limit}
              updatePrice={(value) => {
                const next = { ...prices, [row.product.id]: value };
                setPrices(next);
                select(row.store);
                page(0);
                scroll.current?.scrollTo({ y: 0, animated: false });
              }}
              apply={(p) => {
                dispatch(p.action);
                close();
              }}
            />
          ))}
          <View style={s.wrap}>
            {start > 0 && <Action id="pattern-prev" label="Poprzednie" press={() => go(start - size)} />}
            {start + size < list.length && (
              <Action id="pattern-next" label="Następne wzory" press={() => go(start + size)} />
            )}
            <Action
              id="pattern-top"
              label="Wróć do filtrów"
              press={() => scroll.current?.scrollTo({ y: 0, animated: false })}
            />
          </View>
        </>
      )}
    </TileSheet>
  );
}
