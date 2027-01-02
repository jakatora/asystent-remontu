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
import type { WhiteCan, WhiteTarget } from '@/features/room-designer/white-kit';
import { purchaseFacts } from '@/features/room-designer/purchase-report';
import { searchTerms, productTerms } from '@/features/room-designer/search';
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
const targetTitle = (target: WhiteTarget) =>
  target.wall > 0 ? (target.ceiling > 0 ? 'ściany i sufit' : 'ściany') : 'sufit';
const areaText = (m: number) => quantityText(Math.round(m * 100) / 100) + ' m²';
const volumeText = (l: number) => quantityText(l) + ' l';

function CanPhoto({ product, id }: { product: WhiteCan['product']; id: string }) {
  if (product.image) return <Picture uri={product.image} title={product.namePl} id={id} />;
  return (
    <View
      style={[s.swatch, { backgroundColor: product.color }]}
      testID={id + '-swatch'}
      accessible
      accessibilityLabel="Poglądowa próbka bieli. Sklep nie udostępnia zdjęcia."
    >
      <Txt style={s.small} w="semibold">
        Biel
      </Txt>
    </View>
  );
}

function CanPicker({
  can,
  options,
  choose,
  id,
}: {
  can: WhiteCan;
  options: WhiteCan[];
  choose: (code: string) => void;
  id: string;
}) {
  const [open, show] = useState(false);
  const [query, search] = useState('');
  const [count, expand] = useState(4);
  const p = can.product;
  const terms = searchTerms(query);
  const matches = options.filter(({ product: c, sku }) => {
    const all = productTerms([c.namePl, c.searchKeywords, c.formatLabel, sku].join(' '));
    return terms.every((t) => all.some((a) => a.startsWith(t)));
  });
  const history = purchaseFacts({
    url: p.sourceUrl,
    unit: 'pusz.',
    quantity: can.count,
    observedPLN: can.unit / 100,
    finishId: p.id,
  });
  return (
    <View style={s.product} testID={id}>
      <View style={s.row}>
        <CanPhoto product={p} id={id + '-photo'} />
        <View style={s.flex}>
          <Txt w="semibold" style={s.text}>
            {keepUnits(p.namePl)}
          </Txt>
          <Txt style={s.small}>{history.date}</Txt>
          {!p.image && <Txt style={s.small}>Biel poglądowa. Sklep nie udostępnia zdjęcia.</Txt>}
        </View>
      </View>
      <Txt style={s.text} w="semibold">
        {can.count} × {volumeText(p.canLiters!)} po {money(can.unit)} · {money(can.amount)}
      </Txt>
      {!!history.history && (
        <Txt style={s.small} testID={id + '-history'}>
          {history.history}
        </Txt>
      )}
      <View style={s.note}>
        <Txt style={s.text} w="semibold">
          Potrzeba {volumeText(can.liters)} · kupujesz {volumeText(can.count * p.canLiters!)}
        </Txt>
        <Txt style={s.small}>
          {areaText(can.target.area)} × {p.coats} warstwy przy wydajności do{' '}
          {quantityText(p.coverageM2PerLiter!)} m²/l. Wliczamy 10% zapasu.
        </Txt>
        {p.notesPl.includes('trzecia warstwa') && (
          <Txt style={s.small}>Chłonne podłoże może wymagać trzeciej warstwy.</Txt>
        )}
      </View>
      <View style={s.wrap}>
        {options.length > 1 && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityState={{ expanded: open }}
            style={s.toggle}
            testID={id + '-switch'}
            onPress={() => {
              show(!open);
              search('');
              expand(4);
            }}
          >
            <Txt style={s.link} w="semibold">
              {open ? 'Zwiń listę' : 'Zmień farbę · ' + options.length}
            </Txt>
            <Feather name={open ? 'chevron-up' : 'chevron-down'} size={17} color={C.primaryDark} />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          accessibilityRole="link"
          style={s.toggle}
          onPress={() => void Linking.openURL(p.sourceUrl)}
        >
          <Txt w="semibold" style={s.link}>
            Produkt ↗
          </Txt>
        </TouchableOpacity>
      </View>
      {open && (
        <View style={{ gap: 9 }} testID={id + '-choices'}>
          {options.length > 4 && (
            <TextInput
              accessibilityLabel="Znajdź białą farbę"
              style={s.input}
              placeholder="Nazwa lub numer produktu"
              placeholderTextColor={C.textSecondary}
              value={query}
              testID={id + '-query'}
              onChangeText={(t) => {
                search(t);
                expand(4);
              }}
            />
          )}
          <Txt style={s.small}>
            {matches.length
              ? 'Ceny za wszystkie puszki, bez akcesoriów i dostawy.'
              : 'Brak pasujących farb w tym sklepie.'}
          </Txt>
          {matches.slice(0, count).map((row) => {
            const item = row.product,
              active = p.id === item.id;
            return (
              <View style={[s.box, active && s.highlight]} key={item.id}>
                <View style={s.row}>
                  <CanPhoto product={item} id={id + '-photo-' + row.sku} />
                  <View style={s.flex}>
                    <Txt style={s.text}>{keepUnits(item.namePl)}</Txt>
                    <Txt style={s.small}>
                      {row.count} × {volumeText(item.canLiters!)} · {formatPlDate(item.fetchedAt)}
                    </Txt>
                  </View>
                </View>
                <Action
                  id={id + '-pick-' + row.sku}
                  label={(active ? 'Wybrano' : 'Wybierz') + ' · ' + money(row.amount)}
                  active={active}
                  press={() => {
                    choose(item.id);
                    show(false);
                    search('');
                    expand(4);
                  }}
                />
              </View>
            );
          })}
          {matches.length > count && (
            <Action
              id={id + '-more'}
              label={'Pokaż więcej · pozostało ' + (matches.length - count)}
              press={() => expand(count + 6)}
            />
          )}
        </View>
      )}
    </View>
  );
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
  const [choices, setChoices] = useState<Partial<Record<Store, string>>>({});
  const form = useDestination();
  const { offers, grid, need, have, frames, perimeter, tapeCm, target } = paintOffers(
    design,
    scope,
    prices,
    form.destination,
    choices
  );
  function mode(ceilingOnly: boolean) {
    setScope({ ...scope, ceilingOnly, white: !!scope.white && (!design.ceilingPaintId || !ceilingOnly) });
    select(null);
    setChoices({});
  }
  const best = offers.find((o) => o.total != null);
  const list = design.goods?.filter((g) => isPaintItem(g.id)) ?? [];
  function toggle(key: keyof PaintScope, label: string) {
    return (
      <TouchableOpacity
        testID={'painting-' + key}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: !!scope[key] }}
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
            press={() => mode(false)}
          />
          <Action id="painting-top" active={scope.ceilingOnly} label="Tylko sufit" press={() => mode(true)} />
        </View>
        <View style={s.box} testID="painting-scope">
          {target.area > 0 ? (
            <>
              {toggle('white', 'Biała farba na ' + targetTitle(target) + ' · ' + areaText(target.area))}
              {scope.white && (
                <View style={s.note} testID="painting-white-area">
                  <Txt style={s.text} w="semibold">
                    {[
                      target.wall > 0 && 'Ściany ' + areaText(target.wall),
                      target.ceiling > 0 && 'Sufit ' + areaText(target.ceiling),
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </Txt>
                  <Txt style={s.small}>
                    {target.wall > 0 ? 'Odjęliśmy okna i drzwi. ' : ''}Farbę dodamy tylko tam, gdzie brakuje
                    produktu.{!target.wall && !scope.ceilingOnly ? ' Ściany zostaną bez zmian.' : ''}
                  </Txt>
                </View>
              )}
            </>
          ) : (
            <Txt style={s.small}>Aby zmienić wybrane wykończenie, przejdź do Materiałów.</Txt>
          )}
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
              {scope.white
                ? 'Na początek pokazujemy najtańszą białą farbę z porównywanych ofert każdego sklepu. Rozwiń ofertę, aby wybrać inną. Sprawdź odcień i zgodność z podłożem.'
                : 'Porównujemy brakujące akcesoria, bez farby. Zestawy różnią się zawartością. Sprawdź zgodność z farbą i podłożem.'}
            </Txt>
            {form.active && form.destination && (
              <Txt testID="painting-coverage" style={s.small}>
                Wycena z dostawą · {offers.filter((o) => o.total != null).length} z {offers.length}. Dotyczy
                tylko tego zestawu. Wspólna wysyłka może kosztować inaczej.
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
                    {!open &&
                      (o.paint ? (
                        <CanPhoto product={o.paint.product} id={test + '-thumb'} />
                      ) : (
                        <Picture
                          uri={o.chosen[0].card.image}
                          title={o.chosen[0].card.name}
                          id={test + '-thumb'}
                        />
                      ))}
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
                  {!open && o.paint && (
                    <Txt style={s.small}>
                      {o.paint.count} × {keepUnits(o.paint.product.namePl)}
                    </Txt>
                  )}
                  {limit != null && limit > 0 && (
                    <Txt style={s.small} testID={test + '-threshold'}>
                      Taniej niż w {stores[best!.shop]}, jeśli dostawa wyniesie mniej niż {money(limit)}.
                    </Txt>
                  )}
                  {open && (
                    <View style={{ gap: 9 }} testID={test + '-detail'}>
                      {o.paint && o.choices && (
                        <CanPicker
                          id={test + '-can'}
                          can={o.paint}
                          options={o.choices}
                          choose={(id) => setChoices({ ...choices, [o.shop]: id })}
                        />
                      )}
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
                          {o.delivery?.paintCityAt && (
                            <Txt style={s.small}>
                              Transport miejski · {o.delivery.area} · przelew tradycyjny · koszyk z{' '}
                              {formatPlDate(o.delivery.paintCityAt)}
                            </Txt>
                          )}
                          {o.delivery?.checkoutAt && (
                            <Txt style={s.small}>
                              Kurier · przelew tradycyjny · koszyk z {formatPlDate(o.delivery.checkoutAt)}
                            </Txt>
                          )}
                        </View>
                      )}
                      {form.active && o.total == null && (
                        <>
                          <Txt style={s.warn}>Dostawa do potwierdzenia</Txt>
                          {o.shop === 'merkurymarket' && o.paint && (
                            <Txt style={s.small}>
                              {o.paint.sku === '68948'
                                ? 'Dla Ultra Biel 1 l sklep w sprawdzonych koszykach proponował tylko odbiór osobisty.'
                                : 'Transport farby sprawdziliśmy dla wybranych miast i konkretnych ilości. Potwierdź dostępność w sklepie.'}
                            </Txt>
                          )}
                        </>
                      )}
                      {!o.missing ? (
                        <>
                          <Txt style={s.small}>
                            {o.paint
                              ? 'Białą farbę na ' +
                                targetTitle(o.paint.target) +
                                ' dodamy do kosztorysu powierzchni.'
                              : 'Do kosztorysu trafią produkty.'}{' '}
                            Dostawę przeliczymy dla całego zamówienia.
                          </Txt>
                          <Action
                            id={test + '-apply'}
                            active
                            label={(o.paint ? 'Zastosuj · ' : 'Dodaj do zakupów · ') + money(o.products)}
                            press={() => {
                              dispatch({
                                type: 'addPaintKit',
                                base: design,
                                pick: {
                                  scope,
                                  paintId: o.paint?.product.id,
                                  shop: o.shop,
                                  prices,
                                  where: form.destination,
                                  key: paintKey(o),
                                },
                              });
                              if (o.paint) setScope({ ...scope, white: false });
                              back(
                                (o.paint
                                  ? o.chosen.length
                                    ? 'Dodano farbę i akcesoria · '
                                    : 'Dodano farbę · '
                                  : 'Dodano akcesoria · ') +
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
            {!scope.tools && !scope.tape && !scope.sheets && !scope.primer && !scope.white
              ? 'Zaznacz, czego potrzebujesz.'
              : need.roller || need.brush || need.tape || need.sheets || need.primer || scope.white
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
          Po zmianie wymiarów farbę przeliczymy automatycznie. Wróć tutaj, aby sprawdzić ilości akcesoriów.
        </Txt>
      </ScrollView>
    </>
  );
}
const s = StyleSheet.create({
  list: { padding: 14, paddingTop: 3, gap: 11, paddingBottom: 24 },
  flex: { flex: 1, minWidth: 0 },
  title: { fontSize: 18, lineHeight: 24, color: C.text },
  swatch: {
    width: 52,
    minHeight: 52,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
