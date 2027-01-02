import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Linking, ScrollView, TextInput, TouchableOpacity, View } from 'react-native';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import { castAmount } from '@/features/room-designer/cast-delivery';
import { PairFilters, PatternPairResults, type PairFiltersState } from './PatternPairResults';
import { TilePriceChange } from './TilePriceChange';
import { CastDeliveryHint } from './CastDeliveryHint';
import { billedArea } from '@/features/room-designer/tile-delivery';
import { decimal } from '@/features/room-designer/adhesive';
import { formatPlDate, formatPln } from '@/features/room-designer/room-cost';
import { stores, type Store } from '@/features/room-designer/store-finishes';
import {
  patternSearch,
  patternDifference,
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
type Anchor = Pick<RoomPattern, 'product' | 'store' | 'manual'> & {
  pricePLN?: number;
};
const byStore = (p: Pick<RoomPattern, 'store'>) => stores[p.store];
const bags = (p: RoomPattern) =>
  p.pack.choices.map(({ quantity, offer }) => quantity + ' × ' + offer.size + ' kg').join(' + ');

export function PatternPrice({
  row: p,
  address,
  index,
  limit,
}: {
  row: RoomPattern;
  address: boolean;
  index?: number;
  limit?: number;
}) {
  const date = p.fee?.checkoutAt ?? p.fee?.tileKit?.splitAt;
  return (
    <View style={{ gap: 4 }}>
      <Txt w="bold" style={s.copy}>
        {byStore(p)} ·{' '}
        {p.total != null
          ? money(p.total) + ' z dostawą'
          : p.subtotal != null
            ? money(p.subtotal) + ' bez dostawy'
            : p.fixed
              ? p.fixed.cost != null
                ? 'Brak ceny płytek na ściany'
                : p.tiles != null
                  ? 'Brak ceny płytek na podłogę'
                  : 'Brak cen obu wzorów'
              : 'Brak ceny płytek'}
      </Txt>
      {p.fixed && (
        <Txt style={s.hint}>
          Podłoga · {p.fixed.packages} opak. · {p.fixed.cost != null ? money(p.fixed.cost) : 'cena w sklepie'}
          {p.fixed.manual != null
            ? ' · cena własna ' + money(Math.round(p.fixed.manual * 100)) + '/opak.'
            : ''}
        </Txt>
      )}
      {p.fixed && p.fixed.manual == null && (
        <TilePriceChange
          url={p.fixed.product.sourceUrl}
          price={p.fixed.product.packagePricePLN}
          unit="opak."
          packages={p.fixed.packages}
        />
      )}
      <Txt style={s.hint}>
        {p.fixed ? 'Ściany' : 'Płytki'} · {p.packages} opak.
        {p.tiles != null ? ' · ' + money(p.tiles) : ' · cena w sklepie'}
      </Txt>
      {p.manual == null && (
        <TilePriceChange
          url={p.product.sourceUrl}
          price={p.product.packagePricePLN}
          unit="opak."
          packages={p.packages}
        />
      )}
      <Txt style={s.hint}>
        Klej Atlas Plus · {bags(p)} · {money(p.pack.cost)}
      </Txt>
      {p.manual != null && (
        <Txt style={s.hint}>
          {p.fixed ? 'Ściany · ' : ''}Własna cena · {formatPln(p.manual)} za opakowanie
        </Txt>
      )}
      {address && p.fee?.cast && p.total == null ? (
        <CastDeliveryHint estimate={p.fee.cast} id={'pattern-cast-' + (index ?? 'chosen')} limit={limit} />
      ) : (
        address && (
          <Txt style={p.total == null ? s.notice : s.hint}>
            {p.total == null
              ? 'Dostawa do potwierdzenia w sklepie'
              : (p.fee?.tileKit?.split ? 'Dwie dostawy' : 'Dostawa') +
                ' · ' +
                money(p.fee!.grosze!) +
                (p.fee?.reason === 'area' ? ' · transport lokalny' : '')}
          </Txt>
        )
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
    case 'both':
      return 'Po odjęciu kleju na oba wzory i dostawę zostaje łącznie ' + value + '.';
    case 'floor':
      return (
        'Po odjęciu ścian i kleju zostaje do ' +
        value +
        ' za opakowanie płytek na podłogę, przed doliczeniem dostawy.'
      );
    case 'carton':
      return (
        (row.fixed ? 'Po odjęciu podłogi i kleju zostaje do ' : 'Po odjęciu kleju zostaje do ') +
        value +
        ' na opakowanie płytek, przed doliczeniem dostawy.'
      );
    case 'insufficient':
      return 'Po odjęciu znanych kosztów brakuje środków na płytki.';
  }
}

function patternCount(n: number) {
  return (
    n +
    ' ' +
    (n === 1 ? 'wzór' : n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14) ? 'wzory' : 'wzorów')
  );
}

function PatternChange({
  row,
  reference,
  index,
}: {
  row: RoomPattern;
  reference: RoomPattern;
  index: number;
}) {
  const change = patternDifference(reference, row);
  if (!change) return null;
  const { delta, delivery } = change;
  return (
    <Txt testID={'pattern-delta-' + index} style={[s.copy, delta < 0 && green]} w="semibold">
      {delta === 0 ? 'Tyle samo' : money(Math.abs(delta)) + (delta < 0 ? ' mniej' : ' więcej')}
      {delivery ? ' z dostawą' : ' bez dostawy'}
      {delta === 0 ? ' jak przy jednym wzorze.' : ' niż przy jednym wzorze.'}
    </Txt>
  );
}

function TileBreakdown({ row, index, floor = false }: { row: RoomPattern; index: number; floor?: boolean }) {
  const part = floor ? row.fixed : row;
  if (!part) return null;
  const { product, packages, manual, charge } = part;
  const name = floor ? 'Podłoga' : row.fixed ? 'Ściany' : 'Płytki';
  const unit = manual ?? product.packagePricePLN;
  return (
    <View style={{ gap: 5 }} testID={'pattern-breakdown-' + (floor ? 'floor-' : '') + index}>
      <Txt w="semibold" style={s.copy}>
        {name} · {decimal(packages * product.packageM2, 4)} m² w {packages} opak.
      </Txt>
      {floor && <Txt style={s.copy}>{product.namePl}</Txt>}
      {charge ? (
        <Txt style={s.hint}>Sklep rozlicza metraż · {billedArea(charge)}</Txt>
      ) : (
        unit != null && (
          <Txt style={s.hint}>
            {packages} × {formatPln(unit)} za opakowanie
          </Txt>
        )
      )}
      {floor && manual == null && unit != null && <Txt style={s.hint}>{formatPlDate(product.fetchedAt)}</Txt>}
      <Action
        id={(floor ? 'pattern-floor-tile-' : 'pattern-tile-') + index}
        label={
          floor
            ? 'Płytki na podłogę w sklepie ↗'
            : row.fixed
              ? 'Płytki na ściany w sklepie ↗'
              : 'Płytki w sklepie ↗'
        }
        press={() => void Linking.openURL(product.sourceUrl)}
      />
    </View>
  );
}

function CartonInput({
  id,
  label,
  text,
  change,
  accept,
}: {
  id: string | number;
  label: string;
  text: string;
  change: (value: string) => void;
  accept: (price: number) => void;
}) {
  const price = enteredCartonPrice(text);
  return (
    <View style={{ gap: 6 }}>
      <Txt style={s.copy}>{label}</Txt>
      <TextInput
        testID={'pattern-price-' + id}
        accessibilityLabel={label.startsWith('Znasz') ? 'Cena za opakowanie w złotych' : label + ' w złotych'}
        placeholder="zł za opakowanie"
        placeholderTextColor={C.textSecondary}
        style={s.input}
        value={text}
        keyboardType="decimal-pad"
        maxLength={10}
        onChangeText={change}
      />
      {!!text.trim() && price == null && <Txt style={s.notice}>Wpisz kwotę większą od zera, np. 79,90.</Txt>}
      {price != null && (
        <Action id={'pattern-calc-' + id} label="Przelicz z tą ceną" active press={() => accept(price)} />
      )}
    </View>
  );
}

type ChoiceProps = {
  updateFloor?: (value?: number) => void;
  skip?: (id: string) => void;
  pendingFloor: boolean;
  pin: (row: RoomPattern) => void;
  reference?: RoomPattern;
  limit?: number;
  row: RoomPattern;
  index: number;
  address: boolean;
  apply: (row: RoomPattern) => void;
  updatePrice: (value?: number) => void;
};
function PatternOption({
  row,
  index,
  address,
  apply,
  updatePrice,
  limit,
  pin,
  reference,
  pendingFloor,
  updateFloor,
  skip,
}: ChoiceProps) {
  const advice = allowance(row, limit);
  const p = row.product;
  const [details, expand] = useState(false);
  const [confirm, review] = useState(false);
  const [text, change] = useState('');
  const fixed = updateFloor && row.fixed;
  const needsFloor = !!fixed && fixed.product.packagePricePLN == null && fixed.manual == null;
  const editable = needsFloor || (p.packagePricePLN == null && row.manual == null);
  return (
    <View testID={'pattern-card-' + index} style={s.box}>
      {fixed && (
        <View style={s.row}>
          <Picture id={'pattern-ground-' + index} title={fixed.product.namePl} uri={fixed.product.image} />
          <View style={[s.flex, { gap: 3 }]}>
            <Txt w="semibold" style={s.copy}>
              Podłoga · {fixed.product.namePl}
            </Txt>
            <Txt style={s.hint}>{decimal(fixed.product.packageM2, 4)} m² w opakowaniu</Txt>
            {fixed.manual == null && fixed.product.packagePricePLN != null && (
              <Txt style={s.hint}>
                {formatPln(fixed.product.packagePricePLN)}/opak. · {formatPlDate(fixed.product.fetchedAt)}
              </Txt>
            )}
          </View>
        </View>
      )}
      <View style={s.row}>
        <Picture id={'pattern-' + index} title={p.namePl} uri={p.image} />
        <View style={[s.flex, { gap: 3 }]}>
          <Txt w="semibold" style={s.copy}>
            {fixed ? 'Ściany · ' : ''}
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
      <PatternPrice row={row} address={address} index={index} limit={limit} />
      {fixed && row.estimated && (
        <Txt style={s.hint}>Ilość kleju jest orientacyjna. Sprawdź zużycie w szczegółach.</Txt>
      )}
      {reference && <PatternChange row={row} reference={reference} index={index} />}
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
        <CartonInput
          id={needsFloor ? 'ground' : index}
          label={
            needsFloor
              ? 'Cena za opakowanie płytek na podłogę'
              : row.fixed
                ? 'Cena za opakowanie płytek na ściany'
                : 'Znasz cenę za opakowanie?'
          }
          text={text}
          change={(v) => {
            review(false);
            change(v);
          }}
          accept={needsFloor ? updateFloor! : updatePrice}
        />
      )}
      {updateFloor && row.action.floor?.pricePLN != null && (
        <>
          <Txt style={s.hint}>Własne ceny zapiszą się tylko po zastosowaniu zestawu.</Txt>
          <Action
            id="pattern-clear-ground"
            label="Usuń cenę podłogi z porównania"
            press={() => updateFloor()}
          />
        </>
      )}
      {row.action.pricePLN != null && (
        <>
          {(!updateFloor || row.action.floor?.pricePLN == null) && (
            <Txt style={s.hint}>Ta cena zapisze się tylko po zastosowaniu zestawu.</Txt>
          )}
          <Action
            id={'pattern-revert-' + index}
            label={updateFloor ? 'Usuń cenę ścian z porównania' : 'Usuń cenę z porównania'}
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
          {row.fixed && <TileBreakdown row={row} index={index} floor />}
          <TileBreakdown row={row} index={index} />
          {fixed && skip && !confirm && !text.trim() && (
            <View style={s.summary}>
              <Txt style={s.copy} w="semibold">
                Brakuje opakowań w sklepie?
              </Txt>
              <Txt style={s.hint}>
                Pomiń model na obu powierzchniach. Przeliczymy pozostałe zestawy. Możesz go przywrócić w
                filtrach.
              </Txt>
              <Action
                id="pair-skip-floor"
                label="Pomiń model z podłogi"
                press={() => skip(fixed.product.id)}
              />
              <Action id="pair-skip-wall" label="Pomiń model ze ścian" press={() => skip(p.id)} />
            </View>
          )}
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
      {!row.fixed && !confirm && !text.trim() && (
        <Action id={'pattern-walls-' + index} label="Dobierz inne płytki na ściany" press={() => pin(row)} />
      )}
      {fixed && !confirm && !text.trim() && (
        <Action id="pair-keep-floor" label="Porównaj inne ściany do tej podłogi" press={() => pin(row)} />
      )}
      {pendingFloor ? (
        <Txt style={s.notice}>Przelicz lub wyczyść wpisaną cenę podłogi przed wyborem zestawu.</Txt>
      ) : confirm ? (
        <>
          <Txt style={s.notice}>
            {row.fixed
              ? 'Podłoga · ' +
                row.fixed.product.namePl +
                '. Zastosujesz drugi wzór na wszystkich ścianach i dobierzesz klej z tego samego sklepu. '
              : 'Zastosujesz wzór na podłodze i wszystkich ścianach wraz z klejem z tego sklepu. '}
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
          <Action
            id={'pattern-review-' + index}
            active
            label={row.fixed ? 'Wybierz ten zestaw' : 'Wybierz ten wzór'}
            press={() => review(true)}
          />
        )
      )}
    </View>
  );
}

export function RoomPatternPanel({
  design,
  form,
  dispatch,
  close,
  initialFloor,
  initialPair,
}: TileSheetProps & { initialFloor?: Anchor; initialPair?: boolean }) {
  const [query, change] = useState(initialFloor ? '' : 'czarna płytka');
  const [store, select] = useState<Store>();
  type Pair = PairFiltersState;
  const [pair, setPair] = useState<Pair | undefined>(
    initialPair ? { floor: query, wall: 'biała płytka' } : undefined
  );
  const [budget, setBudget] = useState<string>();
  const amount = budget ? enteredCartonPrice(budget) : undefined;
  const limit = amount ? Math.round(amount * 100) : undefined;
  const [start, page] = useState(0);
  const [focus, filter] = useState<'confirmed' | 'verify' | 'projected'>();
  const [prices, setPrices] = useState<Record<string, number | undefined>>({});
  const scroll = useRef<ScrollView>(null);
  const resultsTop = useRef(0);
  const size = 5;
  const [pinned, setPinned] = useState<
    { row: Anchor; query: string; store?: Store; from?: Pair } | undefined
  >(initialFloor ? { row: initialFloor, query: '' } : undefined);
  const [floorText, setFloorText] = useState('');
  function priceFloor(value?: number) {
    if (!pinned) return;
    const product = pinned.row.product;
    setPrices((old) => ({ ...old, [product.id]: value }));
    setPinned({
      ...pinned,
      row: { ...pinned.row, pricePLN: value, manual: value },
    });
    setFloorText('');
  }
  const anchor = useMemo(
    () => (pinned ? { materialId: pinned.row.product.id, pricePLN: pinned.row.pricePLN } : undefined),
    [pinned]
  );
  const reference = useMemo(
    () => pinned && previewPattern(design, pinned.row.product, form.destination, anchor?.pricePLN),
    [pinned, design, anchor, form.destination]
  );
  const find = useMemo<typeof patternSearch>(
    () => (anchor ? (room, text, address) => patternSearch(room, text, address, anchor) : patternSearch),
    [anchor]
  );
  const rows = useTileSearch(design, query, form.destination, find, !pair);
  function chooseFloor(row?: RoomPattern) {
    setFloorText('');
    setPinned(
      row
        ? {
            row: {
              product: row.fixed?.product ?? row.product,
              store: row.store,
              manual: row.fixed ? row.fixed.manual : row.manual,
              pricePLN: row.fixed ? row.action.floor?.pricePLN : row.action.pricePLN,
            },
            query,
            store,
            from: pair,
          }
        : undefined
    );
    setPair(row ? undefined : pinned?.from);
    change(row ? (pair?.wall ?? '') : (pinned?.query ?? ''));
    select(row ? undefined : pinned?.store);
    page(0);
    filter(undefined);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }
  const offers = useMemo(
    () =>
      rows
        ?.filter((row) => !pinned?.from?.skipped?.has(row.product.id))
        .map((row) => {
          const price = prices[row.product.id];
          return price == null
            ? row
            : (previewPattern(design, row.product, form.destination, price, anchor) ?? row);
        }),
    [rows, prices, design, form.destination, anchor, pinned?.from?.skipped]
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
  const estimates = summary?.projected;
  const bestEstimate = estimates?.[0]?.fee?.cast?.rate;
  const subset =
    focus === 'projected'
      ? bestEstimate
        ? 'projected'
        : undefined
      : counts && focus && counts[focus].length
        ? focus
        : undefined;
  const list =
    (subset === 'projected' ? estimates : counts && subset ? counts[subset] : summary?.listing) ?? [];
  const lowest = summary?.lowest,
    rival = summary?.contender;
  return (
    <TileSheet
      prefix="pattern"
      scroll={scroll}
      title={pair ? 'Dwa wzory' : pinned ? 'Dobierz ściany' : 'Jeden wzór'}
      close={close}
    >
      {pair ? (
        <PairFilters
          filters={pair}
          change={setPair}
          back={() => {
            setPair(undefined);
            scroll.current?.scrollTo({ y: 0, animated: false });
          }}
        />
      ) : (
        <>
          {!pinned && (
            <Action
              id="pattern-pairs"
              label="Porównaj dwa różne wzory"
              press={() => {
                setPair({ floor: query, wall: 'biała płytka' });
                scroll.current?.scrollTo({ y: 0, animated: false });
              }}
            />
          )}
          {pinned ? (
            <View testID="pattern-floor" style={s.box}>
              <View style={s.row}>
                <Picture id="fixed-floor" title={pinned.row.product.namePl} uri={pinned.row.product.image} />
                <View style={s.flex}>
                  <Txt w="semibold" style={s.copy}>
                    Podłoga · {byStore(pinned.row)}
                  </Txt>
                  <Txt style={s.copy}>{pinned.row.product.namePl}</Txt>
                  {pinned.row.manual != null && (
                    <Txt style={s.hint}>Cena własna · {formatPln(pinned.row.manual)}/opak.</Txt>
                  )}
                </View>
              </View>
              <Txt style={s.hint}>
                Każda kwota obejmuje tę podłogę, wszystkie ściany i klej z tego sklepu. Bez fugi i robocizny.
              </Txt>
              {pinned.row.product.appliesTo === 'floor' ? (
                <Txt style={s.hint}>
                  Ten model jest tylko na podłogę.
                  {pinned.row.product.packagePricePLN != null &&
                    pinned.row.manual == null &&
                    ' Cena za opakowanie · ' + formatPln(pinned.row.product.packagePricePLN)}
                </Txt>
              ) : reference?.subtotal != null ? (
                <Txt style={s.copy}>
                  Jeden wzór na obu powierzchniach · {money(reference.subtotal)} bez dostawy
                  {reference.total != null ? ', ' + money(reference.total) + ' z dostawą' : ''}
                </Txt>
              ) : null}
              {pinned.row.product.packagePricePLN == null && pinned.row.manual == null && (
                <CartonInput
                  id="floor"
                  label="Cena za opakowanie płytek na podłogę"
                  text={floorText}
                  change={setFloorText}
                  accept={priceFloor}
                />
              )}
              {pinned.row.pricePLN != null && (
                <>
                  <Txt style={s.hint}>Ta cena zapisze się tylko po zastosowaniu zestawu.</Txt>
                  <Action
                    id="pattern-revert-floor"
                    label="Usuń cenę podłogi z porównania"
                    press={() => priceFloor()}
                  />
                </>
              )}
              <Action
                id="pattern-unpin"
                label={
                  pinned.from
                    ? 'Wróć do dwóch wzorów'
                    : initialFloor
                      ? 'Porównaj jeden wzór'
                      : 'Wróć do jednego wzoru'
                }
                press={() => chooseFloor()}
              />
            </View>
          ) : (
            <Txt style={s.copy}>
              Te same płytki na podłogę i ściany oraz klej z tego samego sklepu. Uwzględniamy otwory, zapas i
              pełne opakowania. Bez fugi i robocizny.
            </Txt>
          )}
          <View style={s.row}>
            <TextInput
              testID="pattern-query"
              value={query}
              onChangeText={search}
              accessibilityLabel="Wzór, format lub numer"
              placeholder={pinned ? 'Szukaj płytek na ściany' : 'Wzór, format lub numer'}
              placeholderTextColor={C.textSecondary}
              maxLength={120}
              autoCorrect={false}
              style={[s.flex, s.input]}
            />
            {query.length > 0 && <Action id="pattern-clear" label="Wyczyść" press={() => search('')} />}
          </View>
        </>
      )}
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
          {!pair && counts && (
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
      {pair ? (
        <PatternPairResults
          filters={pair}
          prices={prices}
          budget={(row) => allowance(row, limit)}
          design={design}
          form={form}
          scroll={scroll}
          show={(row) => (
            <PatternOption
              key={[
                row.fixed!.product.id,
                row.product.id,
                row.fixed!.manual,
                row.manual,
                form.postcode,
                form.area,
                form.active,
              ].join('|')}
              index={0}
              row={row}
              address={!!form.destination}
              limit={limit}
              pin={chooseFloor}
              pendingFloor={false}
              skip={(id) => {
                const skipped = new Set(pair.skipped);
                skipped.add(id);
                setPair({ ...pair, skipped });
                scroll.current?.scrollTo({ y: 0, animated: false });
              }}
              updateFloor={(value) => setPrices((old) => ({ ...old, [row.fixed!.product.id]: value }))}
              updatePrice={(value) => setPrices((old) => ({ ...old, [row.product.id]: value }))}
              apply={(p) => {
                dispatch(p.action);
                close();
              }}
            />
          )}
        />
      ) : !summary || !storesList ? (
        <SearchPending />
      ) : !storesList.length ? (
        <Txt testID="pattern-empty" style={s.copy}>
          {pinned
            ? 'Brak innych pasujących płytek na ściany w tym sklepie. Wyczyść wyszukiwanie lub wróć do wyboru wzoru.'
            : 'Brak pasujących płytek w opakowaniach do obu powierzchni. Spróbuj np. „60 × 60”.'}
        </Txt>
      ) : (
        <>
          {!pinned && (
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
          )}
          <View testID="pattern-summary" accessibilityLiveRegion="polite" style={s.summary}>
            <Txt w="semibold" style={s.copy}>
              {pinned ? byStore(pinned.row) + ' · ściany' : store ? stores[store] : 'Wszystkie sklepy'} ·{' '}
              {summary.listing.length}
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
            {bestEstimate && summary.listing.length > 1 && (
              <View style={{ gap: 4 }} testID="pattern-cast-summary">
                <Txt style={s.copy} w="semibold">
                  Castorama z DPD · ok. {castAmount(bestEstimate.lowTotal, bestEstimate.highTotal)}
                </Txt>
                <Txt style={s.hint}>
                  Najniższy szacunek według masy. Sprawdź dostępność i koszt w sklepie.
                </Txt>
                <Action
                  id="pattern-projected"
                  active={subset === 'projected'}
                  label={
                    subset === 'projected'
                      ? 'Wróć do wszystkich wyników'
                      : 'Pokaż szacunki DPD · ' + summary.projected.length
                  }
                  press={() => {
                    filter(subset === 'projected' ? undefined : 'projected');
                    page(0);
                  }}
                />
              </View>
            )}
            {form.destination && !summary.complete && summary.priced > 0 && (
              <Txt style={s.hint}>
                {bestEstimate
                  ? 'Brak potwierdzonej wyceny transportu.'
                  : 'Brak wycen transportu. Porównujemy ceny produktów.'}
              </Txt>
            )}
            {form.destination && summary.complete > 0 && summary.complete < summary.priced && (
              <Txt style={s.hint}>Zestawy bez wyceny dostawy są za pełnymi wycenami.</Txt>
            )}
            {summary.listing.length > summary.priced && (
              <Txt style={s.notice}>Dla płytek bez ceny możesz podać cenę z lokalnego sklepu.</Txt>
            )}
          </View>
          {!pair && counts && (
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
              {subset && subset !== 'projected' && (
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
                  : subset === 'projected'
                    ? 'Szacunki DPD'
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
              reference={reference}
              pin={chooseFloor}
              pendingFloor={!!floorText.trim()}
              updatePrice={(value) => {
                const next = { ...prices, [row.product.id]: value };
                setPrices(next);
                select(pinned ? undefined : row.store);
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
