import React, { useState } from 'react';
import { Linking, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import {
  paintKey,
  paintOffers,
  isPaintItem,
  paintInput,
  type PaintScope,
  type PaintOffer,
} from '@/features/room-designer/paint-kit';
import { asMoney, quantityText } from '@/features/room-designer/room-orders';
import { formatPlDate, formatPln, keepUnits } from '@/features/room-designer/room-cost';
import { stores, type Store } from '@/features/room-designer/store-finishes';
import type { RoomDesign } from '@/types/room-designer';
import type { EditorAction } from '@/features/room-designer/reducer';
import { Action, Picture } from './ShopSearch';
import { DeliveryOptions, useDestination } from './DeliveryDestination';

const money = (c: number) => asMoney(c).replace(' ', '\u00a0');
const metres = (m: number) => quantityText(m) + ' m';
const sheets = (n: number) => n + (n === 1 ? ' arkusz 4 × 5 m' : ' ark. po 4 × 5 m');
function included({ card: c }: PaintOffer['chosen'][number]) {
  return [
    c.roller &&
      'wałek' + (typeof c.roller === 'number' ? ' ' + c.roller + ' cm' : '') + ' z uchwytem i kuwetą',
    c.brush && 'pędzel',
    c.tape && 'taśma ' + metres(c.tape),
    c.sheets && 'folia ' + sheets(c.sheets),
  ]
    .filter(Boolean)
    .join(', ');
}
function heading(offer: PaintOffer, shipping: boolean) {
  if (offer.missing) return 'Uzupełnij ceny · ' + offer.missing;
  if (offer.total != null) return money(offer.total) + ' z dostawą';
  return money(offer.products) + (shipping ? ' + dostawa' : '');
}
type Props = {
  scope: PaintScope;
  setScope: (s: PaintScope) => void;
  design: RoomDesign;
  dispatch: (a: EditorAction) => void;
  back: (label?: string) => void;
};
export function PaintKitView({ design, dispatch, back, scope, setScope }: Props) {
  const [showMeasure, explain] = useState(false);
  const [selected, select] = useState<Store | null>(null);
  const [prices, setPrices] = useState<Record<string, string>>({});
  const form = useDestination();
  const { offers, grid, need, have, frames, perimeter, tapeCm } = paintOffers(
    design,
    scope,
    prices,
    form.destination
  );
  const best = offers.find((o) => o.total != null);
  const list = design.goods?.filter((g) => isPaintItem(g.id)) ?? [];
  function toggle(key: keyof PaintScope, label: string) {
    return (
      <TouchableOpacity
        testID={'painting-' + key}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: scope[key] }}
        onPress={() => {
          setScope({ ...scope, [key]: !scope[key] });
          select(null);
        }}
        style={s.toggle}
      >
        <Feather name={scope[key] ? 'check-square' : 'square'} size={19} color={C.primary} />
        <Txt style={[s.text, s.flex]}>{label}</Txt>
      </TouchableOpacity>
    );
  }
  return (
    <>
      <TouchableOpacity
        testID="painting-back"
        accessibilityRole="button"
        onPress={() => back()}
        style={[s.row, { minHeight: 42, paddingHorizontal: 14 }]}
      >
        <Feather name="arrow-left" size={17} color={C.primaryDark} />
        <Txt style={s.link} w="semibold">
          Wszystkie narzędzia
        </Txt>
      </TouchableOpacity>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.list}>
        <Txt style={s.title} w="bold">
          Zestaw do malowania
        </Txt>
        <View style={s.wrap}>
          <Action
            id="painting-room"
            active={!scope.ceilingOnly}
            label="Cały pokój"
            press={() => setScope({ ...scope, ceilingOnly: false })}
          />
          <Action
            id="painting-top"
            active={scope.ceilingOnly}
            label="Tylko sufit"
            press={() => setScope({ ...scope, ceilingOnly: true })}
          />
        </View>
        <View style={s.box} testID="painting-scope">
          {toggle('tools', 'Wałek, kuweta i pędzel')}
          {toggle('sheets', 'Folia na podłogę · ' + sheets(grid.count))}
          {toggle('tape', 'Taśma · ' + metres(tapeCm / 100))}
          {toggle('primer', 'Osobny pędzel do gruntowania')}
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityState={{ expanded: showMeasure }}
            testID="painting-how"
            style={s.toggle}
            onPress={() => explain(!showMeasure)}
          >
            <Txt style={[s.flex, s.link]} w="semibold">
              {showMeasure ? 'Ukryj obliczenia' : 'Jak to liczymy?'}
            </Txt>
            <Feather color={C.primaryDark} name={showMeasure ? 'chevron-up' : 'chevron-down'} size={17} />
          </TouchableOpacity>
          {showMeasure && (
            <View style={s.note} testID="painting-math">
              <Txt style={s.small}>
                Taśma przy suficie · {metres(perimeter)}
                {!scope.ceilingOnly
                  ? '\nPodłoga z progami · ' + metres(perimeter) + '\nRamy okien i drzwi · ' + metres(frames)
                  : ''}
              </Txt>
              <Txt style={s.text} w="semibold">
                Z zapasem 10% · {metres(tapeCm / 100)}
              </Txt>
              <Txt style={s.small}>
                Folia · {grid.nx} × {grid.ny} ark. po {grid.x / 100} × {grid.y / 100} m. Przy łączeniu
                zostawiamy 10 cm zakładki. Liczymy prostokąt wokół całego pokoju, bez odzysku odcinków. Meble
                zabezpiecz osobno.
              </Txt>
            </View>
          )}
        </View>
        {!!(have.tape || have.sheets || have.brush || have.roller || have.primer) && (
          <Txt style={s.small} testID="painting-stock">
            Na liście lub już masz ·{' '}
            {[
              have.roller && 'wałek z kuwetą',
              have.brush && 'pędzel',
              have.primer && 'ławkowiec do gruntowania',
              have.sheets && 'folia ' + sheets(have.sheets),
              have.tape && 'taśma ' + metres(have.tape),
            ]
              .filter(Boolean)
              .join(', ')}
            .
          </Txt>
        )}
        {offers.length > 0 ? (
          <>
            <DeliveryOptions form={form} prefix="painting" />
            {need.primer && (
              <Txt style={s.small}>
                Pędzle do gruntowania z potwierdzonym zastosowaniem mamy w Castoramie i Merkury Market.
              </Txt>
            )}
            <Txt style={s.text} w="semibold">
              {best ? 'Najpierw zestawy z wycenioną dostawą' : 'Porównaj zestawy według ceny produktów'}
            </Txt>
            <Txt style={s.small}>
              Porównujemy brakujące akcesoria, bez farby. Zestawy różnią się zawartością. Sprawdź zgodność z
              farbą i podłożem.
            </Txt>
            {form.active && form.destination && (
              <Txt testID="painting-coverage" style={s.small}>
                Wycena z dostawą · {offers.filter((o) => o.total != null).length} z {offers.length}. Dotyczy
                zakupu samych akcesoriów. Wspólna wysyłka może kosztować inaczej.
              </Txt>
            )}
            {offers.map((o) => {
              const open = selected === o.shop;
              const test = 'paint-' + o.shop;
              const limit =
                best?.total != null && o.total == null && !o.missing ? best.total - o.products : undefined;
              return (
                <View style={[s.box, open && s.highlight]} key={o.shop}>
                  <View style={s.row}>
                    {!open && (
                      <Picture
                        uri={o.chosen[0].card.image}
                        title={o.chosen[0].card.name}
                        id={test + '-thumb'}
                      />
                    )}
                    <TouchableOpacity
                      accessibilityRole="button"
                      accessibilityState={{ expanded: open }}
                      testID={test}
                      onPress={() => select(open ? null : o.shop)}
                      style={[s.row, s.flex, { minHeight: 52 }]}
                    >
                      <View style={s.flex}>
                        <Txt style={s.text} w="semibold">
                          {stores[o.shop]}
                        </Txt>
                        <Txt w="bold" style={[s.price, !!o.missing && s.warn]}>
                          {heading(o, form.active)}
                        </Txt>
                      </View>
                      <Feather name={open ? 'chevron-up' : 'chevron-down'} size={20} color={C.primary} />
                    </TouchableOpacity>
                  </View>
                  {limit != null && limit > 0 && (
                    <Txt style={s.small} testID={test + '-threshold'}>
                      Taniej niż w {stores[best!.shop]}, jeśli dostawa wyniesie mniej niż {money(limit)}.
                    </Txt>
                  )}
                  {open && (
                    <View style={{ gap: 9 }} testID={test + '-detail'}>
                      {o.chosen.map((line, i) => {
                        const { good: g, card: p, amount } = line;
                        const key = test + '-' + i;
                        const price = amount != null ? Math.round(amount / g.quantity) : undefined;
                        const input =
                          p.value == null && g.price == null && design.priceOverrides?.[g.id] == null;
                        return (
                          <View key={g.id} style={s.product} testID={key}>
                            <View style={s.row}>
                              <Picture uri={g.image} title={g.name} id={key + '-photo'} />
                              <View style={s.flex}>
                                <Txt w="semibold" style={s.text}>
                                  {keepUnits(g.name)}
                                </Txt>
                                <Txt style={s.small}>
                                  {line.manual != null
                                    ? 'Cena własna'
                                    : p.value != null
                                      ? formatPlDate(p.fetchedAt)
                                      : 'Sprawdź cenę w sklepie'}
                                </Txt>
                              </View>
                            </View>
                            {(p.roller || p.sheets) && (
                              <Txt style={s.small}>
                                {p.roller ? 'W komplecie · ' : 'Opakowanie · '}
                                {included(line)}
                              </Txt>
                            )}
                            {input && (
                              <>
                                <TextInput
                                  style={s.input}
                                  accessibilityLabel={'Cena za ' + p.unit + ' · ' + g.name}
                                  testID={key + '-input'}
                                  keyboardType="decimal-pad"
                                  maxLength={14}
                                  placeholderTextColor={C.textSecondary}
                                  placeholder={'Cena za ' + p.unit + ' w zł'}
                                  value={prices[p.sku] ?? ''}
                                  onChangeText={(text) => setPrices((old) => ({ ...old, [p.sku]: text }))}
                                />
                                {!!prices[p.sku] && !paintInput(prices[p.sku]) && (
                                  <Txt style={s.warn}>Wpisz cenę, np. 12,99 zł.</Txt>
                                )}
                              </>
                            )}
                            <View style={s.wrap}>
                              <Txt style={s.text} w="semibold">
                                {g.quantity} {g.unit}
                                {amount != null && price != null
                                  ? ' × ' + money(price) + (g.quantity > 1 ? ' = ' + money(amount) : '')
                                  : ''}
                              </Txt>
                              <TouchableOpacity
                                accessibilityRole="link"
                                style={s.toggle}
                                onPress={() => void Linking.openURL(p.sourceUrl)}
                              >
                                <Txt style={s.link} w="semibold">
                                  Produkt ↗
                                </Txt>
                              </TouchableOpacity>
                            </View>
                          </View>
                        );
                      })}
                      {o.total != null && (
                        <View style={s.note} testID={test + '-fee'}>
                          <Txt style={s.text}>
                            Produkty {money(o.products)} + dostawa {money(o.total - o.products)}
                          </Txt>
                          {o.delivery?.checkoutAt && (
                            <Txt style={s.small}>
                              Kurier · przelew tradycyjny · koszyk z {formatPlDate(o.delivery.checkoutAt)}
                            </Txt>
                          )}
                        </View>
                      )}
                      {form.active && o.total == null && <Txt style={s.warn}>Dostawa do potwierdzenia</Txt>}
                      {!o.missing ? (
                        <>
                          <Txt style={s.small}>
                            Do kosztorysu trafią produkty. Dostawę przeliczymy dla całego zamówienia.
                          </Txt>
                          <Action
                            id={test + '-apply'}
                            active
                            label={'Dodaj do zakupów · ' + money(o.products)}
                            press={() => {
                              dispatch({
                                type: 'addPaintKit',
                                base: design,
                                pick: {
                                  scope,
                                  shop: o.shop,
                                  prices,
                                  where: form.destination,
                                  key: paintKey(o),
                                },
                              });
                              back(
                                'Dodano akcesoria · ' +
                                  stores[o.shop] +
                                  ' · ' +
                                  money(o.products) +
                                  ' bez dostawy'
                              );
                            }}
                          />
                        </>
                      ) : (
                        <Txt style={s.small}>
                          Podaj wszystkie ceny, aby porównać zestaw i dodać go do zakupów.
                        </Txt>
                      )}
                    </View>
                  )}
                </View>
              );
            })}
          </>
        ) : (
          <Txt testID="painting-covered" style={s.text} w="semibold">
            {!scope.tools && !scope.tape && !scope.sheets && !scope.primer
              ? 'Zaznacz, czego potrzebujesz.'
              : need.roller || need.brush || need.tape || need.sheets || need.primer
                ? 'Nie ma pełnego zestawu dla tych ilości. Sprawdź produkty osobno.'
                : 'Masz już wszystko z zaznaczonej listy.'}
          </Txt>
        )}
        {!!list.length && (
          <View style={s.box} testID="painting-saved">
            <Txt style={s.text} w="semibold">
              W tym pokoju
            </Txt>
            {list.map((g, i) => {
              const price = design.priceOverrides?.[g.id] ?? g.price;
              return (
                <View key={g.id} style={s.product}>
                  <Txt style={s.text}>
                    {g.quantity} × {keepUnits(g.name)}
                  </Txt>
                  <Txt style={s.small}>
                    {g.store}
                    {design.ownedItemIds?.includes(g.id)
                      ? ' · Mam już'
                      : price != null
                        ? ' · ' + formatPln(g.quantity * price)
                        : ' · brak ceny'}
                  </Txt>
                  <Action
                    label="Usuń 1"
                    id={'painting-remove-' + i}
                    press={() => dispatch({ type: 'setGood', good: { ...g, quantity: g.quantity - 1 } })}
                  />
                </View>
              );
            })}
          </View>
        )}
        <Txt style={s.small}>
          Zapisujemy wybrane ilości. Po zmianie wymiarów wróć tutaj, aby sprawdzić, czy czegoś brakuje.
        </Txt>
      </ScrollView>
    </>
  );
}
const s = StyleSheet.create({
  list: { padding: 14, paddingTop: 3, gap: 11, paddingBottom: 24 },
  flex: { flex: 1, minWidth: 0 },
  title: { fontSize: 18, lineHeight: 24, color: C.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 9 },
  text: { fontSize: 14, lineHeight: 20, color: C.text },
  small: { fontSize: 13, lineHeight: 18, color: C.textSecondary },
  price: { fontSize: 16, lineHeight: 23, color: C.text },
  link: { fontSize: 14, lineHeight: 19, color: C.primaryDark },
  warn: { fontSize: 14, lineHeight: 20, color: '#854D0E' },
  toggle: { flexDirection: 'row', alignItems: 'center', minHeight: 40, gap: 10 },
  box: {
    borderRadius: 13,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 12,
    paddingVertical: 7,
    gap: 3,
    backgroundColor: C.surface,
  },
  note: { borderRadius: 9, padding: 10, backgroundColor: C.primaryBg, gap: 3 },
  highlight: { borderColor: C.primary },
  product: { borderTopWidth: 1, borderColor: C.border, paddingTop: 9, gap: 5 },
  input: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 9,
    fontSize: 16,
    minHeight: 44,
    color: C.text,
    padding: 9,
  },
});
