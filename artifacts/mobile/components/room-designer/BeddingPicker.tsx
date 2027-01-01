import { DeliverySummary, DeliveryOptions, PriceChange, type DestinationForm } from './DeliveryDestination';
import React, { useState } from 'react';
import {
  View,
  Modal,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { RoomDesign } from '@/types/room-designer';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import { Action, Picture } from './ShopSearch';
import {
  bedFor,
  extraKey,
  updateBedding,
  bedSides,
  bedSizeFits,
  partByKey,
  partKey,
  partLabel,
  partOffers,
  fillBedding,
  priceSet,
  bestKit,
  compatible,
  bedPartPrice,
  sleepDimensions,
  readBedding,
  type BedPart,
  type BedSide,
  type Bedding,
} from '@/features/room-designer/bed-products';
import { storeLabel, stores, type Store } from '@/features/room-designer/store-finishes';
import { fixtureMissing } from '@/features/room-designer/fixture-products';
import { formatPln, formatPlDate, formatPlNumber, itemUnitPrice } from '@/features/room-designer/room-cost';
import type { PlacedItem } from '@/types/room-designer';

const num = (n: number) =>
  formatPlNumber(n, 2)
    .replace(/,00$/, '')
    .replace(/(,\d)0$/, '$1');
export type BeddingRequest = { id?: string; key?: string };
type Props = {
  form: DestinationForm;
  design: RoomDesign;
  request: BeddingRequest;
  close: () => void;
  findBed: (query: string) => void;
  save: (id: string, b: Bedding) => void;
};
const sizeOf = (item: PlacedItem) => bedFor(item.model?.url)?.sleep ?? item.bedding;
const matching = (item: PlacedItem, p: BedPart) => {
  const size = sizeOf(item);
  return size && compatible(size, p) && bedFor(item.model?.url)?.sleep[p.kind] !== true;
};
function Part({ p, design }: { p: BedPart; design: RoomDesign }) {
  const key = partKey(p);
  const edited =
    design.priceOverrides?.[key] != null ||
    design.goods?.some((g) => g.id === key && g.price != null && g.price !== p.value);
  return (
    <View style={s.product}>
      <Picture uri={p.image} title={p.name} id={'sleep-photo-' + p.sku} />
      <View style={s.copy}>
        <Txt w="semibold" style={s.name}>
          {p.name}
        </Txt>
        <Txt style={s.small}>{[stores[p.store], p.seller].filter(Boolean).join(' · ')}</Txt>
        <Txt style={s.small}>
          {[num(p.widthCm) + ' × ' + num(p.lengthCm) + ' cm', 'wys. ' + num(p.heightCm) + ' cm', p.firmness]
            .filter(Boolean)
            .join(' · ')}
        </Txt>
        <Txt w="bold" style={[s.name, { color: C.primaryDark }]}>
          {design.ownedItemIds?.includes(key) ? 'Mam już' : formatPln(bedPartPrice(design, p))}
        </Txt>
        <Txt style={s.small}>
          {edited ? 'Twoja cena' : formatPlDate(p.fetchedAt)} · nr {p.sku}
        </Txt>
        <PriceChange bed={p} />
      </View>
    </View>
  );
}
export function BeddingPicker(props: Props) {
  const { design, request } = props;
  const beds = design.items.filter((t) => t.kind === 'bed');
  const p = partByKey(request.key);
  const [id, select] = useState(request.id ?? (p && beds.find((t) => matching(t, p)))?.id ?? beds[0]?.id);
  const item = beds.find((t) => t.id === id);
  return <Edit key={id ?? 'empty'} {...props} item={item} beds={beds} select={select} incoming={p} />;
}
function Edit({
  form,
  design,
  close,
  save,
  findBed,
  beds,
  item,
  incoming,
  select,
}: Props & { beds: PlacedItem[]; item?: PlacedItem; incoming?: BedPart; select: (id: string) => void }) {
  const insets = useSafeAreaInsets();
  const bed = bedFor(item?.model?.url);
  const original = item && sizeOf(item);
  const [width, setWidth] = useState(String(original?.width ?? ''));
  const [length, setLength] = useState(String(original?.length ?? ''));
  const [choices, setChoices] = useState<Partial<Record<BedSide, string>>>(() => ({
    mattress: item?.bedding?.mattress,
    support: item?.bedding?.support,
    ...(incoming && item && matching(item, incoming) ? { [incoming.kind]: partKey(incoming) } : {}),
  }));
  const [side, browse] = useState<BedSide>();
  const [filter, search] = useState('');
  const [store, setStore] = useState<Store>();
  const [count, show] = useState(8);
  const draft = {
    width: Number(width),
    length: Number(length),
    mattress: choices.mattress,
    support: choices.support,
  };
  const valid = item && bedSizeFits(item, draft) && !!readBedding(item, draft);
  const manual = (k: BedSide) =>
    item && bed && bed.sleep[k] === false && !choices[k]
      ? design.priceOverrides?.[extraKey(item, bed, k)]
      : undefined;
  const incompatible = valid && item && !updateBedding(design, item.id, draft);
  const set = (key: BedSide, value?: string) => {
    setChoices({ ...choices, [key]: value });
    browse(undefined);
    Keyboard.dismiss();
  };
  const pending = bedSides.filter((key) => !choices[key] && bed?.sleep[key] !== true);
  const owned = item && design.ownedItemIds?.includes(item.id);
  const missing = item && !owned && fixtureMissing(item, design);
  const frame = item && !owned ? itemUnitPrice(item, design.priceOverrides, design) : 0;
  const parts = bedSides.map((key) => partByKey(choices[key])).filter((p): p is BedPart => !!p);
  const total =
    parts.reduce((sum, p) => sum + bedPartPrice(design, p), frame) +
    pending.reduce((v, k) => v + (manual(k) ?? 0), 0);
  const optimize = valid && bed && form.destination && !missing && !pending.some((k) => manual(k) != null);
  const suggested =
    optimize && pending.length ? bestKit(design, bed, frame, !!owned, draft, form.destination) : undefined;
  const auto = suggested?.choice ?? (bed && valid ? fillBedding(design, bed, draft) : { ...draft });
  for (const k of bedSides) if (manual(k) != null) delete auto[k];
  const priced =
    optimize && !pending.length ? priceSet(design, bed, frame, !!owned, draft, form.destination) : undefined;
  const all = side ? partOffers(design, draft, side) : [];
  const offers = side ? partOffers(design, draft, side, filter, store) : [];
  const back = () => {
    if (side) browse(undefined);
    else close();
  };
  const allowIncoming =
    incoming && valid && compatible(draft, incoming) && bed?.sleep[incoming.kind] !== true;
  const open = (target: BedSide) => {
    search('');
    setStore(undefined);
    show(8);
    browse(target);
    Keyboard.dismiss();
  };
  const searchBeds = () => findBed('łóżko' + (incoming ? ' ' + incoming.width + 'x' + incoming.length : ''));
  return (
    <Modal visible transparent onRequestClose={back} animationType="fade">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[s.back, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 8 }]}
      >
        <View style={s.sheet}>
          <View style={s.header}>
            <Txt style={[s.title, s.copy]} w="bold">
              {side ? partLabel(side) + ' ' + sleepDimensions(draft) : 'Materac i stelaż'}
            </Txt>
            <TouchableOpacity
              style={s.close}
              accessibilityRole="button"
              accessibilityLabel={side ? 'Wróć do zestawu' : 'Zamknij zestaw'}
              testID="bed-back"
              onPress={back}
            >
              <Feather name={side ? 'arrow-left' : 'x'} size={23} color={C.text} />
            </TouchableOpacity>
          </View>
          {side ? (
            <ScrollView key={side} keyboardShouldPersistTaps="handled" contentContainerStyle={s.list}>
              <View style={s.search}>
                <Feather name="search" size={18} color={C.textSecondary} />
                <TextInput
                  testID="bed-filter"
                  accessibilityLabel="Szukaj w tym rozmiarze"
                  value={filter}
                  onChangeText={(v) => {
                    search(v);
                    show(8);
                  }}
                  style={s.field}
                  placeholder={side === 'mattress' ? 'Nazwa, twardość, numer' : 'Nazwa lub numer produktu'}
                  placeholderTextColor={C.textSecondary}
                />
              </View>
              {all.length > 0 && (
                <View style={s.row}>
                  <Action
                    id="bed-all"
                    active={!store}
                    label="Wszystkie"
                    press={() => {
                      setStore(undefined);
                      show(8);
                    }}
                  />
                  {[...new Set(all.map((p) => p.store))].map((k) => (
                    <Action
                      key={k}
                      id={'bed-store-' + k}
                      label={stores[k]}
                      active={k === store}
                      press={() => {
                        setStore(k);
                        show(8);
                      }}
                    />
                  ))}
                </View>
              )}
              {offers.length > 0 ? (
                <Txt style={s.small}>Wyniki ({offers.length}) · od najniższej ceny bez dostawy</Txt>
              ) : (
                <Txt style={s.warning}>
                  {!all.length
                    ? 'Brak sprawdzonych produktów w tym rozmiarze. Możesz osobno dodać produkt do zakupów.'
                    : 'Brak wyników. Zmień filtr lub wybierz inny sklep.'}
                </Txt>
              )}
              {offers.slice(0, count).map((p) => (
                <View style={s.card} key={partKey(p)}>
                  <Part p={p} design={design} />
                  <Action
                    id={'bed-pick-' + p.sku}
                    label={choices[side] === partKey(p) ? 'Wybrano · wróć' : 'Wybierz'}
                    press={() => set(side, partKey(p))}
                    active={choices[side] === partKey(p)}
                  />
                </View>
              ))}
              {offers.length > count && <Action label="Pokaż więcej" press={() => show(count + 8)} />}
            </ScrollView>
          ) : !item ? (
            <View style={s.list}>
              {incoming && <Part p={incoming} design={design} />}
              <Txt style={s.name}>
                Najpierw wstaw na plan łóżko. Potem zaznacz je i wybierz „Materac i stelaż”.
              </Txt>
              <Action label="Znajdź łóżko" press={searchBeds} />
            </View>
          ) : (
            <>
              <ScrollView key="summary" contentContainerStyle={s.list} keyboardShouldPersistTaps="handled">
                {beds.length > 1 && (
                  <View style={s.row}>
                    {beds.map((t, i) => (
                      <Action
                        key={t.id}
                        label={
                          'Łóżko ' + (i + 1) + (incoming && matching(t, incoming) ? ' · pasuje rozmiar' : '')
                        }
                        press={() => select(t.id)}
                        active={t.id === item.id}
                      />
                    ))}
                  </View>
                )}
                <View style={s.box}>
                  <Txt w="semibold" style={s.name}>
                    {item.model?.name ?? item.name}
                  </Txt>
                  <Txt style={s.small}>
                    Rama {num(item.widthM * 100)} × {num(item.depthM * 100)} cm ·{' '}
                    {owned ? 'mam już' : missing ? 'brak ceny' : formatPln(frame)}
                  </Txt>
                  {!owned && !missing && (
                    <Txt style={s.small}>
                      {[
                        storeLabel(item.model?.url),
                        bed?.seller,
                        design.priceOverrides?.[item.id] != null ||
                        (!item.model && design.priceOverrides?.['kind:bed'] != null)
                          ? 'Twoja cena'
                          : item.model?.fetchedAt
                            ? formatPlDate(item.model.fetchedAt)
                            : item.model
                              ? 'Cena własna'
                              : 'Cena orientacyjna',
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </Txt>
                  )}
                  {bed ? (
                    <Txt style={[s.name, { color: C.primaryDark }]} w="bold">
                      Miejsce na materac {sleepDimensions(bed.sleep)}
                    </Txt>
                  ) : (
                    <>
                      <Txt style={s.name} w="semibold">
                        Wewnętrzny wymiar ramy w cm
                      </Txt>
                      <View style={s.product}>
                        {[width, length].map((v, i) => (
                          <View key={i} style={[s.search, s.copy]}>
                            <TextInput
                              testID={i ? 'bed-length' : 'bed-width'}
                              accessibilityLabel={i ? 'Długość materaca' : 'Szerokość materaca'}
                              placeholder={i ? 'Długość' : 'Szerokość'}
                              placeholderTextColor={C.textSecondary}
                              style={s.field}
                              keyboardType="number-pad"
                              maxLength={3}
                              value={v}
                              onChangeText={(n) => {
                                if (/^\d*$/.test(n)) {
                                  (i ? setLength : setWidth)(n);
                                  setChoices({});
                                }
                              }}
                            />
                          </View>
                        ))}
                      </View>
                      {!valid && (
                        <Txt style={s.warning}>
                          Wpisz szerokość 60–220 cm i długość 150–240 cm. Wymiary muszą zmieścić się w ramie.
                        </Txt>
                      )}
                    </>
                  )}
                </View>
                {incoming && choices[incoming.kind] !== partKey(incoming) && (
                  <View style={s.card}>
                    <Part p={incoming} design={design} />
                    {allowIncoming ? (
                      <Action label="Przypisz do łóżka" press={() => set(incoming.kind, partKey(incoming))} />
                    ) : (
                      <>
                        <Txt style={s.warning}>
                          {bed?.sleep[incoming.kind]
                            ? 'Ta część jest już w cenie łóżka.'
                            : valid
                              ? 'Ten produkt ma inny rozmiar.'
                              : 'Sprawdź wymiar miejsca do spania.'}
                        </Txt>
                        <Action label="Znajdź łóżko w tym rozmiarze" press={searchBeds} />
                      </>
                    )}
                  </View>
                )}
                {valid &&
                  bedSides.map((k) => {
                    const included = bed?.sleep[k] === true,
                      own = choices[k] === 'owned',
                      p = partByKey(choices[k]);
                    const status =
                      manual(k) != null
                        ? 'Twoja cena ' + formatPln(manual(k)!)
                        : included
                          ? 'w cenie łóżka'
                          : own
                            ? 'mam już'
                            : p
                              ? 'wybrano'
                              : bed?.sleep[k] === false
                                ? 'kup osobno'
                                : 'sprawdź zestaw';
                    return (
                      <View key={k} style={s.card} testID={'bed-summary-' + k}>
                        <Txt style={s.name} w="semibold">
                          {partLabel(k)} · {status}
                        </Txt>
                        {p && <Part p={p} design={design} />}
                        {p &&
                          item.bedding?.[k] !== partKey(p) &&
                          design.goods?.some((g) => g.id === partKey(p)) && (
                            <Txt style={s.small}>Przeniesiemy 1 szt. z zakupów do łóżka.</Txt>
                          )}
                        {!included && (
                          <View style={s.row}>
                            <Action
                              id={'bed-open-' + k}
                              label={p ? 'Zmień' : 'Wybierz'}
                              active={!p && !own}
                              press={() => open(k)}
                            />
                            {!own && (
                              <Action id={'bed-owned-' + k} label="Mam już" press={() => set(k, 'owned')} />
                            )}
                            {(p || own) && (
                              <Action id={'bed-clear-' + k} label="Odłącz" press={() => set(k)} />
                            )}
                          </View>
                        )}
                      </View>
                    );
                  })}
                {bed && (
                  <>
                    <PriceChange bed={bed} />
                    <DeliveryOptions form={form} />
                  </>
                )}
                {suggested && <DeliverySummary quote={suggested} details />}
                {priced && <DeliverySummary quote={priced} details />}
                {valid && pending.some((k) => auto[k]) && (
                  <Action
                    id="bed-cheapest"
                    label={
                      suggested?.deliveredTotal != null
                        ? 'Dobierz części z dostawą'
                        : 'Dobierz najtańsze brakujące części'
                    }
                    press={() => setChoices({ mattress: auto.mattress, support: auto.support })}
                  />
                )}
                {valid && (
                  <Txt style={s.small}>
                    Dobór według rozmiaru. Przed zakupem sprawdź zawartość zestawu, mocowanie i nośność
                    stelaża oraz wysokość materaca.
                  </Txt>
                )}
              </ScrollView>
              <View style={s.footer}>
                {incompatible && (
                  <Txt style={s.warning}>
                    Najpierw popraw ilość w zakupach. Ten produkt można przypisać tylko w pełnych sztukach.
                  </Txt>
                )}
                <View style={s.totals}>
                  <Txt style={s.small}>
                    {priced?.deliveredTotal != null
                      ? 'Zestaw z dostawą'
                      : (pending.length || missing ? 'Suma częściowa' : 'Zestaw') + ' · bez dostawy'}
                  </Txt>
                  <Txt testID="bed-total" style={s.title} w="bold">
                    {formatPln(priced?.deliveredTotal ?? total)}
                  </Txt>
                </View>
                <TouchableOpacity
                  style={[s.apply, (!valid || incompatible) && { opacity: 0.5 }]}
                  testID="bed-save"
                  accessibilityRole="button"
                  disabled={!valid || incompatible}
                  onPress={() => save(item.id, draft)}
                >
                  <Txt w="bold" style={s.cta}>
                    Zapisz zestaw
                  </Txt>
                </TouchableOpacity>
              </View>
            </>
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
    maxWidth: 585,
    width: '100%',
    height: '100%',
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
  list: { padding: 13, gap: 11 },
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
  row: { flexDirection: 'row', gap: 7, alignItems: 'center', flexWrap: 'wrap' },
  copy: { flex: 1, gap: 3, minWidth: 0 },

  totals: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  box: { backgroundColor: C.primaryBg, padding: 12, borderRadius: 12, gap: 5 },
  card: { padding: 11, gap: 9, borderRadius: 13, borderWidth: 1, borderColor: C.border },
  search: {
    height: 46,
    flexDirection: 'row',
    borderRadius: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
    gap: 6,
    borderColor: C.border,
    borderWidth: 1,
  },
  field: { color: C.text, flex: 1, minWidth: 0, fontSize: 15, height: 44 },
  apply: {
    backgroundColor: C.primary,
    borderRadius: 12,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  cta: { color: '#fff', fontSize: 15, textAlign: 'center' },
});
