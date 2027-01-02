import React, { useState, useMemo } from 'react';
import {
  Modal,
  View,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Linking,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import { Action, Picture, PriceChange } from './ShopSearch';
import { TapOrderItems } from './TapOrderItems';
import { storeCondition, productCondition } from '@/features/room-designer/cartons';
import { priceModels, quoteModel } from '@/features/room-designer/fixture-delivery';
import { tapReference } from '@/features/room-designer/reviewed-bath-taps';
import { previewTapOrder } from '@/features/room-designer/tap-order-preview';
import { asMoney } from '@/features/room-designer/room-orders';
import { DeliveryOptions, useDestination } from './DeliveryDestination';
import type { RoomDesign, PlacedItem } from '@/types/room-designer';
import type { EditorAction } from '@/features/room-designer/reducer';
import {
  bathTap,
  bathTapId,
  bathTapInfo,
  canFitTap,
  findBathTaps,
  mountLabel,
  tapTargets,
  tapCm,
  type BathTap,
  type TapMount,
} from '@/features/room-designer/bath-tap-products';
import {
  tapFit,
  proposedAxis,
  mixerTargetIssue,
  rimM,
  tapMounts,
  mixerMeasurements,
  type TapChoice,
} from '@/features/room-designer/bath-tap-fit';
import { formatPln, formatPlDate } from '@/features/room-designer/room-cost';
import { stores, type Store } from '@/features/room-designer/store-finishes';
export type BathTapRequest = { key?: string; id?: string };
type Props = {
  design: RoomDesign;
  request: BathTapRequest;
  close: () => void;
  save: (a: EditorAction) => void;
};
const cm = (v: number) => String(Math.round(v * 100) / 100).replace('.', ',');
const allowed = (item: PlacedItem, t?: BathTap) => canFitTap(item) && (!t || t.target === item.kind);
const measurementFields = {
  heightMm: 'Wysokość całkowita',
  reachMm: 'Zasięg wylewki',
  spoutMm: 'Wysokość pod wylewką',
} as const;
type Axis = keyof typeof measurementFields;
const measurementText = (c?: TapChoice) => ({
  heightMm: c?.heightMm ? cm(c.heightMm / 10) : '',
  reachMm: c?.reachMm ? cm(c.reachMm / 10) : '',
  spoutMm: c?.spoutMm ? cm(c.spoutMm / 10) : '',
});
const toMm = (s: string) =>
  !s.trim()
    ? undefined
    : /^\d{1,3}([,.]\d)?$/.test(s.trim())
      ? Math.round(Number(s.replace(',', '.')) * 10)
      : NaN;
const targets = Object.keys(stores) as Store[];
export function BathTapPicker({ design, request, close, save }: Props) {
  const i = useSafeAreaInsets();
  const requested = bathTap(request.key);
  const fixtures = design.items.filter(canFitTap).filter((x) => allowed(x, requested));
  const initial =
    fixtures.find((x) => x.id === request.id) ??
    fixtures.find((x) => requested && !mixerTargetIssue(x, requested)) ??
    fixtures[0];
  const [selected, select] = useState(initial?.id);
  const item = fixtures.find((x) => x.id === selected);
  const [query, search] = useState('');
  const [store, setStore] = useState<Store>();
  const [priced, filter] = useState(false);
  const delivery = useDestination();
  const { destination } = delivery;
  const [count, show] = useState(8);
  const [key, setKey] = useState(request.key ?? initial?.bathTap?.key);
  const tap = bathTap(key);
  const original = initial?.bathTap?.key === key ? initial?.bathTap : undefined;
  const [mount, setMount] = useState<TapMount | undefined>(original?.mount ?? tap?.mount);
  const [fields, edit] = useState(measurementText(original));
  const [unit, setUnit] = useState('');
  const [showExtra, expand] = useState(false);
  const ownPrice = !unit.trim()
    ? undefined
    : /^\d{1,6}([,.]\d{1,2})?$/.test(unit.trim())
      ? Number(unit.replace(',', '.'))
      : NaN;
  const priceError = ownPrice != null && (!Number.isFinite(ownPrice) || ownPrice <= 0);
  const extras = tap
    ? (Object.keys(measurementFields) as Axis[]).filter(
        (f) =>
          !tap[f] && (f === 'heightMm' || (tap.target !== 'shower' && (f !== 'spoutMm' || mount !== 'wall')))
      )
    : [];
  const [offset, setOffset] = useState<TapChoice['offset']>(original?.offset ?? 0);
  const [axis, setAxis] = useState(cm(original?.wallCm ?? (initial ? proposedAxis(initial) : 0)));
  const owned = (t: BathTap) => design.ownedItemIds?.includes(bathTapId(t));
  const price = (t: BathTap) =>
    design.priceOverrides?.[bathTapId(t)] ??
    design.goods?.find((g) => g.id === bathTapId(t))?.price ??
    t.value;
  const onList = design.goods?.some((g) => g.id === key && g.unit === 'szt.' && g.quantity >= 1);
  const {
    sorted: results,
    quotes,
    complete,
  } = useMemo(() => {
    const cards =
      !item || tap
        ? []
        : findBathTaps(item.kind, query, store)
            .filter((t) => !priced || price(t) != null)
            .sort((a, b) => a.name.localeCompare(b.name, 'pl'));
    return priceModels(design, cards, destination, 'sku');
  }, [design, item, query, store, priced, tap, destination]);
  const choice =
    key && mount
      ? {
          key,
          mount,
          offset,
          heightMm: toMm(fields.heightMm),
          reachMm: toMm(fields.reachMm),
          spoutMm: mount === 'wall' ? undefined : toMm(fields.spoutMm),
          wallCm:
            mount === 'wall' && /^\d{1,4}([.,]\d{1,2})?$/.test(axis.trim())
              ? Number(axis.replace(',', '.'))
              : undefined,
        }
      : undefined;
  const fit = item && tap && choice ? tapFit(design, item, tap, choice) : undefined;
  const stop = item && tap ? mixerTargetIssue(item, tap) : undefined;
  const configure = (x: PlacedItem, p?: BathTap) => {
    const id = p && bathTapId(p);
    const saved = x.bathTap?.key === id ? x.bathTap : undefined;
    setKey(id);
    setUnit('');
    edit(measurementText(saved));
    expand(false);
    select(x.id);
    setMount(saved?.mount ?? p?.mount);
    setAxis(cm(saved?.wallCm ?? proposedAxis(x)));
    setOffset(saved?.offset ?? 0);
  };
  const selectedPrice = tap && !priceError ? (ownPrice ?? price(tap)) : undefined;
  const selectedQuote =
    tap && selectedPrice != null && !owned(tap) ? quoteModel(tap, selectedPrice, destination) : undefined;
  const order =
    destination && item && choice && fit && !fit.problem && !priceError
      ? previewTapOrder(design, item.id, choice, ownPrice, destination)
      : undefined;
  const summary = (p: BathTap) => {
    const value = tap ? selectedPrice : price(p);
    const q = tap ? selectedQuote : quotes.get(p.sourceUrl);
    const condition =
      !owned(p) && (destination || p.store === 'merkurymarket')
        ? storeCondition(p.sourceUrl, destination?.now)
        : productCondition(p.sourceUrl);
    const restriction = productCondition(p.sourceUrl);
    const ref = !owned(p) && value == null && tapReference(p.sourceUrl, destination?.now);
    return (
      <View style={s.product}>
        <Picture uri={p.image} title={p.name} id={'mixer-photo-' + p.sku} />
        <View style={s.copy}>
          <Txt w="semibold" style={s.name}>
            {p.name}
          </Txt>
          <Txt style={s.small}>{stores[p.store]}</Txt>
          {!!condition && (
            <Txt testID={'mixer-condition-' + p.sku} style={restriction ? s.warning : s.small}>
              {condition}
            </Txt>
          )}
          <Txt w="bold" style={s.name}>
            {owned(p)
              ? 'Mam już'
              : value != null
                ? formatPln(value)
                : tap && priceError
                  ? 'Sprawdź cenę'
                  : ref
                    ? 'Brak ceny za sztukę'
                    : 'Brak ceny'}
          </Txt>
          {ref && (
            <Txt style={s.small} testID={'mixer-reference-' + p.sku}>
              {ref.state === 'package' ? 'Za opakowanie' : 'Oferta bez podanej jednostki'} ·{' '}
              {formatPln(ref.referencePLN)} ({formatPlDate(ref.fetchedAt)})
            </Txt>
          )}
          {!owned(p) && value != null && (
            <Txt style={s.small}>
              {value === p.value ? 'Cena z ' + formatPlDate(p.fetchedAt) : 'Twoja cena'}
            </Txt>
          )}
          {!owned(p) && value != null && value === p.value && <PriceChange tapUrl={p.sourceUrl} />}
          {destination && !owned(p) && value != null && (
            <View testID={'mixer-delivery-' + p.sku} style={{ gap: 3 }}>
              {q?.deliveredTotal != null ? (
                <>
                  <Txt style={s.small}>
                    {tap ? destination.postcode + ' · ' : ''}
                    {q.parcels?.[0]?.fee.reason === 'courier'
                      ? 'Kurier'
                      : q.parcels?.[0]?.fee.reason === 'bulky'
                        ? 'Kurier wielkogabarytowy'
                        : 'Dostawa'}{' '}
                    · {formatPln(q.shipping!)}
                  </Txt>
                  <Txt w="bold" style={[s.name, { color: C.primaryDark }]}>
                    {order ? '1 szt. z dostawą' : 'Z dostawą'} · {formatPln(q.deliveredTotal)}
                  </Txt>
                </>
              ) : (
                !restriction && <Txt style={s.small}>Koszt dostawy do potwierdzenia</Txt>
              )}
            </View>
          )}
        </View>
      </View>
    );
  };
  return (
    <Modal transparent animationType="fade" onRequestClose={close}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[s.back, { paddingTop: i.top + 10, paddingBottom: i.bottom + 10 }]}
      >
        <View style={s.sheet}>
          <View style={s.header}>
            <View style={s.copy}>
              <Txt w="bold" style={s.title}>
                {tap ? 'Ustaw baterię' : 'Dobierz baterię'}
              </Txt>
              {item && (
                <Txt style={s.small}>
                  {tapTargets[item.kind]} · {cm(item.widthM * 100)} × {cm(item.depthM * 100)} cm
                </Txt>
              )}
            </View>
            <TouchableOpacity
              accessibilityLabel="Zamknij"
              testID="mixer-close"
              accessibilityRole="button"
              onPress={close}
              style={s.close}
            >
              <Feather name="x" size={21} color={C.text} />
            </TouchableOpacity>
          </View>
          <ScrollView
            key={String(key) + selected}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={s.list}
          >
            {fixtures.length > 1 && (
              <View style={s.row}>
                {fixtures.map((x, j) => (
                  <Action
                    id={'mixer-fixture-' + j}
                    key={x.id}
                    active={x === item}
                    label={
                      tapTargets[x.kind] +
                      (fixtures.filter((o) => o.kind === x.kind).length > 1
                        ? ' ' + (1 + fixtures.slice(0, j).filter((o) => o.kind === x.kind).length)
                        : '')
                    }
                    press={() => {
                      configure(x, requested ?? bathTap(x.bathTap?.key));
                      search('');
                      setStore(undefined);
                      filter(false);
                      show(8);
                    }}
                  />
                ))}
              </View>
            )}
            {!item ? (
              <Txt style={s.name}>
                Najpierw ustaw na planie{' '}
                {requested
                  ? { washbasin: 'umywalkę', bathtub: 'wannę', shower: 'prysznic' }[requested.target]
                  : 'umywalkę, wannę lub prysznic'}
                . Baterię możesz zachować na liście zakupów.
              </Txt>
            ) : (
              <>
                {!!item.model && <Txt style={s.small}>{item.model.name}</Txt>}
                {tap ? (
                  <>
                    {summary(tap)}
                    <Txt style={s.small}>{bathTapInfo(tap)}</Txt>
                    <View style={s.row}>
                      <Action label="Karta produktu ↗" press={() => void Linking.openURL(tap.sourceUrl)} />
                      <Action
                        label="Inna bateria"
                        id="mixer-more"
                        press={() => {
                          configure(item);
                          search('');
                          setStore(undefined);
                          show(8);
                        }}
                      />
                    </View>
                    {stop ? (
                      <Txt style={s.warning}>{stop}</Txt>
                    ) : (
                      <>
                        {!tap.mount && (
                          <>
                            <Txt w="semibold" style={s.name}>
                              Jak zamontujesz baterię?
                            </Txt>
                            <Txt style={s.small}>
                              Sprawdź montaż w instrukcji produktu i wybierz sposób do podglądu.
                            </Txt>
                            <View style={s.row}>
                              {tapMounts(tap).map((m) => (
                                <Action
                                  key={m}
                                  id={'mixer-mount-' + m}
                                  label={mountLabel(m)}
                                  active={mount === m}
                                  press={() => setMount(m)}
                                />
                              ))}
                            </View>
                          </>
                        )}
                        {mount === 'wall' && (
                          <>
                            <Txt w="semibold" style={s.name}>
                              Oś baterii nad podłogą (cm)
                            </Txt>
                            <TextInput
                              testID="mixer-axis"
                              accessibilityLabel="Oś baterii nad podłogą w centymetrach"
                              keyboardType="decimal-pad"
                              maxLength={7}
                              style={s.input}
                              value={axis}
                              onChangeText={setAxis}
                            />
                            <Txt style={s.small}>
                              Wartość początkowa służy do podglądu. Wpisz wymiar z projektu instalacji.
                            </Txt>
                          </>
                        )}
                        <Txt w="semibold" style={s.name}>
                          Położenie od strony użytkownika
                        </Txt>
                        <View style={s.row}>
                          {([-1, 0, 1] as const).map((n) => (
                            <Action
                              key={n}
                              label={['Lewa', 'Środek', 'Prawa'][n + 1]}
                              id={'mixer-side-' + n}
                              active={offset === n}
                              press={() => setOffset(n)}
                            />
                          ))}
                        </View>
                        {(extras.length > 0 || !owned(tap)) && (
                          <>
                            <Action
                              label={
                                showExtra
                                  ? 'Ukryj własne dane'
                                  : extras.length
                                    ? 'Własne wymiary i cena'
                                    : 'Wpisz własną cenę'
                              }
                              id="mixer-inputs"
                              active={showExtra}
                              press={() => expand(!showExtra)}
                            />
                            {showExtra && (
                              <View style={[s.box, { gap: 9 }]}>
                                <Txt style={s.small}>
                                  Pola opcjonalne. Wymiary z rysunku produktu zapisz w cm z dokładnością do 1
                                  mm.
                                </Txt>
                                {extras.map((f) => (
                                  <View key={f} style={{ gap: 4 }}>
                                    <Txt w="semibold" style={s.name}>
                                      {measurementFields[f]} (cm)
                                    </Txt>
                                    <TextInput
                                      testID={'mixer-' + f}
                                      style={[s.input, { backgroundColor: '#FFF' }]}
                                      accessibilityLabel={measurementFields[f] + ' w cm'}
                                      keyboardType="decimal-pad"
                                      maxLength={6}
                                      value={fields[f]}
                                      onChangeText={(v) => edit((old) => ({ ...old, [f]: v }))}
                                    />
                                  </View>
                                ))}
                                {!owned(tap) && (
                                  <>
                                    <Txt w="semibold" style={s.name}>
                                      Cena za sztukę (zł)
                                    </Txt>
                                    <TextInput
                                      testID="mixer-own-price"
                                      style={[s.input, { backgroundColor: '#FFF' }]}
                                      accessibilityLabel="Cena baterii za sztukę w złotych"
                                      placeholder={price(tap) != null ? cm(price(tap)!) : 'Brak ceny'}
                                      placeholderTextColor={C.textMuted}
                                      keyboardType="decimal-pad"
                                      maxLength={10}
                                      value={unit}
                                      onChangeText={setUnit}
                                    />
                                    <Txt style={s.small}>
                                      Cena dotyczy wszystkich sztuk tego modelu w pokoju.
                                    </Txt>
                                  </>
                                )}
                              </View>
                            )}
                          </>
                        )}
                        {priceError && (
                          <Txt testID="mixer-price-error" style={s.warning}>
                            Wpisz dodatnią kwotę z dokładnością do grosza.
                          </Txt>
                        )}
                        {fit?.problem ? (
                          <Txt style={s.warning} testID="mixer-problem">
                            {fit.problem}
                          </Txt>
                        ) : (
                          fit && (
                            <View testID="mixer-summary" style={[s.box, { backgroundColor: '#EAF7F1' }]}>
                              <Txt w="semibold" style={[s.name, { color: '#13573B' }]}>
                                {item.kind === 'shower'
                                  ? 'Poziom natrysku'
                                  : item.kind === 'bathtub'
                                    ? 'Góra wanny'
                                    : 'Góra umywalki'}{' '}
                                · {tapCm(rimM(item) * 1000)}
                              </Txt>
                              {mount === 'wall' && choice?.wallCm != null && (
                                <Txt style={s.small}>
                                  Oś wyżej o {tapCm((choice.wallCm - rimM(item) * 100) * 10)}
                                </Txt>
                              )}
                              {mount === 'deck' && tap.spoutMm != null && (
                                <Txt style={s.small}>
                                  Pod wylewką · {tapCm(tap.spoutMm)} od podstawy baterii
                                </Txt>
                              )}
                              {choice && !!mixerMeasurements(tap, choice) && (
                                <Txt style={s.small}>Własne wymiary · {mixerMeasurements(tap, choice)}</Txt>
                              )}
                              <Txt style={s.name}>
                                {owned(tap)
                                  ? 'Bateria już kupiona'
                                  : ownPrice && !priceError
                                    ? 'Twoja cena · ' + formatPln(ownPrice)
                                    : price(tap) != null
                                      ? 'Bateria · ' + formatPln(price(tap)!)
                                      : 'Koszt częściowy. Możesz wpisać własną cenę.'}
                              </Txt>
                              {!order && selectedQuote?.deliveredTotal != null && destination && (
                                <Txt
                                  testID="mixer-summary-delivered"
                                  w="semibold"
                                  style={[s.name, { color: '#13573B' }]}
                                >
                                  Z dostawą do {destination.postcode} ·{' '}
                                  {formatPln(selectedQuote.deliveredTotal).replace(' ', '\u00a0')}
                                </Txt>
                              )}
                              {onList && item.bathTap?.key !== key && (
                                <Txt style={s.small}>Przeniesiemy jedną sztukę z zakupów na plan.</Txt>
                              )}
                            </View>
                          )
                        )}
                        {order && (
                          <View testID="mixer-order" style={[s.box, { backgroundColor: C.primaryBg }]}>
                            <Txt style={s.name} w="semibold">
                              Zakupy do pokoju w tym sklepie
                            </Txt>
                            <Txt style={s.small}>{order.shop}</Txt>
                            <Txt style={s.small}>
                              {order.missing ? 'Produkty z ceną' : 'Produkty'} · {asMoney(order.subtotal)}
                              {order.shipping != null
                                ? ' · dostawa ' + asMoney(order.shipping).replace(' ', '\u00a0')
                                : ''}
                            </Txt>
                            {order.total != null ? (
                              <Txt style={[s.name, { color: C.primaryDark }]} w="bold">
                                Razem z dostawą · {asMoney(order.total).replace(' ', '\u00a0')}
                              </Txt>
                            ) : (
                              <Txt style={s.small}>
                                {order.missing
                                  ? 'Uzupełnij brakujące ceny w zakupach.'
                                  : 'Koszt dostawy całego zamówienia do potwierdzenia.'}
                              </Txt>
                            )}
                            {!!order.saving && (
                              <Txt
                                style={[s.small, { color: '#13573B' }]}
                                w="semibold"
                                testID="mixer-courier-saving"
                              >
                                O {asMoney(order.saving).replace(' ', '\u00a0')} mniej niż przy osobnej
                                wysyłce każdej sztuki.
                              </Txt>
                            )}
                            {order.carton && (
                              <Txt style={s.small}>
                                {order.carton.pieces} szt. ·{' '}
                                {String(order.carton.grams / 1000).replace('.', ',')} kg. Potwierdź wspólną
                                wysyłkę w sklepie.
                              </Txt>
                            )}
                            <TapOrderItems lines={order.lines} />
                          </View>
                        )}
                        {!!fit?.warnings.length && <Txt style={s.warning}>{fit.warnings.join(' ')}</Txt>}
                        <Txt style={s.small}>
                          Położenie na planie jest poglądowe. Przed zakupem sprawdź otwory, przyłącza i
                          rysunek techniczny.
                        </Txt>
                      </>
                    )}
                  </>
                ) : (
                  <>
                    <TextInput
                      testID="find-mixer"
                      accessibilityLabel="Szukaj baterii"
                      style={s.input}
                      placeholder="Kolor, model lub kod produktu"
                      placeholderTextColor={C.textMuted}
                      value={query}
                      onChangeText={(v) => {
                        search(v);
                        show(8);
                      }}
                    />
                    <View style={s.row}>
                      <Action
                        label="Wszystkie"
                        active={!store}
                        press={() => {
                          setStore(undefined);
                          show(8);
                        }}
                      />
                      {targets
                        .filter((v) => findBathTaps(item.kind, '', v).length > 0)
                        .map((v) => (
                          <Action
                            key={v}
                            label={stores[v]}
                            id={'mixer-store-' + v}
                            active={store === v}
                            press={() => {
                              setStore(v);
                              show(8);
                            }}
                          />
                        ))}
                    </View>
                    <DeliveryOptions form={delivery} prefix="mixer" />
                    <View style={[s.row, { alignItems: 'center', justifyContent: 'space-between' }]}>
                      <Txt w="semibold" style={s.name}>
                        Wyniki · {results.length}
                      </Txt>
                      <Action
                        label="Tylko z ceną"
                        active={priced}
                        press={() => {
                          filter(!priced);
                          show(8);
                        }}
                      />
                    </View>
                    {results.length !== 1 && (
                      <Txt style={s.small}>
                        {results.length
                          ? destination
                            ? complete
                              ? 'Najpierw ceny za 1 szt. z dostawą (' +
                                complete +
                                '). Pozostałe według ceny produktu.'
                              : 'Brak pełnych wycen dostawy. Kolejność według ceny produktu.'
                            : 'Od najtańszej za sztukę, bez dostawy i montażu.'
                          : 'Brak wyników. Zmień filtr sklepu lub wpisz krótszą nazwę.'}
                      </Txt>
                    )}
                    {results.slice(0, count).map((t) => (
                      <View style={s.card} key={bathTapId(t)}>
                        {summary(t)}
                        <Txt style={s.small}>{bathTapInfo(t)}</Txt>
                        <Action
                          id={'choose-mixer-' + t.sku}
                          label="Sprawdź wymiary"
                          press={() => configure(item, t)}
                        />
                      </View>
                    ))}
                    {results.length > count && <Action label="Pokaż więcej" press={() => show(count + 8)} />}
                  </>
                )}
              </>
            )}
          </ScrollView>
          {item && ((fit && !fit.problem && !priceError) || (item.bathTap?.key === key && key)) && (
            <View style={s.footer}>
              {fit && !fit.problem && !priceError && choice && (
                <Action
                  active
                  label="Zastosuj w projekcie"
                  id="mixer-apply"
                  press={() => save({ type: 'fitBathTap', id: item.id, choice, price: ownPrice })}
                />
              )}
              {item.bathTap && item.bathTap.key === key && (
                <Action
                  label="Odłącz baterię"
                  id="mixer-remove"
                  press={() => save({ type: 'fitBathTap', id: item.id })}
                />
              )}
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
const s = StyleSheet.create({
  back: {
    flex: 1,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(15,23,42,.53)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheet: {
    maxWidth: 550,
    width: '100%',
    maxHeight: '100%',
    backgroundColor: '#FFF',
    borderRadius: 18,
    overflow: 'hidden',
  },
  footer: { padding: 12, borderTopWidth: 1, borderTopColor: C.border, gap: 8 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  close: { height: 44, width: 44, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 16, gap: 12 },
  title: { fontSize: 19, lineHeight: 24, color: C.text },
  name: { fontSize: 14, lineHeight: 20, color: C.text },
  small: { fontSize: 13, lineHeight: 18, color: C.textSecondary },
  warning: {
    fontSize: 13,
    lineHeight: 18,
    color: '#92400E',
    backgroundColor: '#FFF6EB',
    padding: 10,
    borderRadius: 10,
  },
  product: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  row: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  copy: { flex: 1, gap: 3, minWidth: 0 },
  card: { gap: 10, padding: 12, borderWidth: 1, borderColor: C.border, borderRadius: 12 },
  box: { gap: 4, padding: 12, borderRadius: 12, backgroundColor: '#F1F5F9' },
  input: {
    paddingHorizontal: 12,
    minHeight: 44,
    color: C.text,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    fontSize: 15,
  },
});
