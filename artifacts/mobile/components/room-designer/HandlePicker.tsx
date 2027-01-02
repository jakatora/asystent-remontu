import React, { useMemo, useState } from 'react';
import { View, TextInput, ScrollView, StyleSheet, Linking, TouchableOpacity } from 'react-native';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import type { RoomDesign, RoomGood } from '@/types/room-designer';
import { handleChoices, handleNeeds, type HandleCard } from '@/features/room-designer/handle-products';
import { stores } from '@/features/room-designer/store-finishes';
import { formatPln } from '@/features/room-designer/room-cost';
import { Action, Picture } from './ShopSearch';
import { DeliveryOptions, useDestination } from './DeliveryDestination';
import {
  compareHandles,
  priorHandleOrders,
  type HandleComparison,
} from '@/features/room-designer/handle-comparison';
import { deliveryLabel } from '@/features/room-designer/cabinet-delivery';

const money = (n: number) => formatPln(n / 100).replace(' ', '\u00a0');
function HandleCost({
  offer,
  sku,
  postcode,
  inRoom,
}: {
  offer: HandleComparison;
  sku: string;
  postcode: string;
  inRoom: boolean;
}) {
  const { shipping, products, missing, delivered, change, baseline, existing } = offer;
  const [detail, toggle] = useState(false);
  const label = deliveryLabel(shipping);
  return (
    <View style={s.quote} testID={'handle-quote-' + sku}>
      {!!existing && (
        <Txt w="semibold" style={s.name}>
          Koszyk sklepu po dodaniu
        </Txt>
      )}
      {inRoom && !existing && <Txt style={s.text}>Nowe zamówienie w tym sklepie</Txt>}
      <Txt style={s.text}>
        {missing ? 'Produkty z ceną' : 'Produkty'} · {money(products)}
      </Txt>
      {missing > 0 && <Txt style={s.text}>Bez ceny · {missing} poz.</Txt>}
      {shipping.grosze == null ? (
        <Txt style={s.text}>
          {shipping.reason === 'expired'
            ? 'Stawka dostawy wymaga aktualizacji.'
            : 'Koszt dostawy do potwierdzenia.'}
        </Txt>
      ) : (
        <>
          <Txt style={s.text}>
            Dostawa · {postcode} · {money(shipping.grosze)}
          </Txt>
          {!!label && <Txt style={s.text}>{label}</Txt>}
          {shipping.handleFee != null && (
            <Txt style={s.text}>
              Wysyłka uchwytów i gałek · {money(shipping.handleFee)}. Pozostałe produkty ·{' '}
              {money(shipping.grosze - shipping.handleFee)}.
            </Txt>
          )}
          {shipping.comparedCheckout != null && shipping.comparedCheckout > shipping.grosze && (
            <Txt style={s.text}>
              Osobno o {money(shipping.comparedCheckout - shipping.grosze)} taniej niż w jednym zamówieniu.
            </Txt>
          )}
        </>
      )}
      {delivered != null && (
        <Txt w="bold" style={s.total}>
          Razem z dostawą · {money(delivered)}
        </Txt>
      )}
      {!!existing && change != null && baseline != null && (
        <>
          <Txt style={s.text}>Przed dodaniem · {money(baseline)} z dostawą</Txt>
          <Txt w="semibold" style={s.name}>
            {change < 0
              ? 'Koszyk tańszy o ' + money(-change)
              : change === 0
                ? 'Bez dopłaty'
                : 'Dopłacisz ' + money(change)}
          </Txt>
        </>
      )}
      {!!existing && delivered != null && baseline == null && (
        <Txt style={s.text}>Bez poprzedniej wyceny nie wyliczymy różnicy.</Txt>
      )}
      {!!existing && (
        <>
          <TouchableOpacity
            testID={'handle-details-' + sku}
            accessibilityRole="button"
            accessibilityState={{ expanded: detail }}
            onPress={() => toggle(!detail)}
          >
            <Txt w="semibold" style={s.link}>
              {detail ? 'Ukryj dotychczasowe zakupy' : 'Pokaż obecną listę · ' + existing.pending + ' poz.'}
            </Txt>
          </TouchableOpacity>
          {detail && (
            <View testID={'handle-lines-' + sku} style={{ gap: 6 }}>
              {existing.lines
                .filter((l) => !l.done)
                .map((l) => (
                  <Txt key={l.key} style={s.text}>
                    {l.quantity} {l.unit} · {l.name} · {l.amount == null ? 'brak ceny' : money(l.amount)}
                  </Txt>
                ))}
            </View>
          )}
        </>
      )}
    </View>
  );
}

export function HandlePicker({ design, add }: { design: RoomDesign; add: (g: RoomGood) => void }) {
  const needs = useMemo(() => handleNeeds(design), [design]);
  const [count, setCount] = useState(needs.missing ? String(needs.missing) : '');
  const [search, query] = useState('');
  const [pitch, spacing] = useState('');
  const [shop, filter] = useState<HandleCard['store']>();
  const [limit, show] = useState(8);
  const number = /^[1-9]\d{0,3}$/.test(count) ? Number(count) : 0;
  const validPitch = !pitch || /^[1-9]\d{0,2}$/.test(pitch);
  const delivery = useDestination();
  const { destination } = delivery;
  const [includeRoom, setRoom] = useState(false);
  const prior = useMemo(() => priorHandleOrders(design, destination), [design, destination]);
  const inRoom = includeRoom && prior.size > 0;
  const choices = useMemo(
    () =>
      validPitch && number
        ? handleChoices(design, search, number, pitch ? Number(pitch) : undefined, shop)
        : [],
    [design, search, number, pitch, validPitch, shop]
  );
  const list = useMemo(
    () => compareHandles(choices, destination, inRoom ? prior : undefined),
    [choices, destination, inRoom, prior]
  );
  const priced = destination ? list.filter((c) => c.quote?.change != null).length : 0;
  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.list}>
      <View style={s.card}>
        <Txt w="bold" style={s.name} testID="handle-need">
          {needs.fronts ? 'Fronty Delinia iD bez uchwytów · ' + needs.fronts : 'Ile uchwytów potrzebujesz?'}
        </Txt>
        <Txt style={s.text}>
          {needs.fronts && !needs.missing
            ? 'Masz już na liście po uchwycie na każdy front. Aby zobaczyć oferty, wpisz liczbę dodatkowych sztuk.'
            : needs.fronts
              ? 'Przyjmujemy po jednym uchwycie na front. Zmień liczbę, jeśli potrzeba więcej lub mniej.'
              : 'Wpisz liczbę uchwytów lub gałek do dodania.'}
        </Txt>
        {!!needs.listed && <Txt style={s.name}>Już na liście · {needs.listed} szt.</Txt>}
        <View style={s.wrap}>
          <View style={s.col}>
            <Txt style={s.text}>Do dodania (szt.)</Txt>
            <TextInput
              testID="handle-count"
              accessibilityLabel="Liczba uchwytów do dodania"
              keyboardType="number-pad"
              value={count}
              onChangeText={(v) => {
                setCount(v);
                show(8);
              }}
              placeholder="np. 6"
              placeholderTextColor={C.textMuted}
              style={s.input}
            />
          </View>
          <View style={s.col}>
            <Txt style={s.text}>Rozstaw (mm)</Txt>
            <TextInput
              testID="handle-spacing"
              accessibilityLabel="Rozstaw otworów w milimetrach"
              keyboardType="number-pad"
              value={pitch}
              onChangeText={(v) => {
                spacing(v);
                show(8);
              }}
              placeholder="Dowolny"
              placeholderTextColor={C.textMuted}
              style={s.input}
            />
          </View>
        </View>
        {(!validPitch || (!number && !!count)) && (
          <Txt style={s.name}>
            {!validPitch ? 'Podaj rozstaw od 1 do 999 mm.' : 'Podaj liczbę od 1 do 9999.'}
          </Txt>
        )}
        <Txt style={s.text}>
          Zmierz odległość między środkami otworów. Filtr uwzględnia tylko potwierdzony rozstaw.
        </Txt>
      </View>
      <TextInput
        testID="handle-search"
        accessibilityLabel="Szukaj uchwytu lub gałki"
        placeholder="Np. czarny uchwyt, gałka, kod"
        placeholderTextColor={C.textMuted}
        value={search}
        onChangeText={(v) => {
          query(v);
          show(8);
        }}
        style={s.input}
      />
      <View style={s.wrap}>
        {([undefined, 'merkurymarket', 'leroymerlin', 'castorama', 'bricomarche'] as const).map((x) => (
          <Action
            id={'handle-shop-' + (x ?? 'all')}
            key={x ?? 'all'}
            active={x === shop}
            press={() => {
              filter(x);
              show(8);
            }}
            label={x ? stores[x] : 'Wszystkie'}
          />
        ))}
      </View>
      <DeliveryOptions form={delivery} prefix="handle" />
      {prior.size > 0 && (
        <View style={s.card}>
          <Txt w="semibold" style={s.name}>
            Co porównać?
          </Txt>
          <View style={s.wrap}>
            <Action
              id="handle-alone"
              label="Tylko dodawane"
              active={!inRoom}
              press={() => {
                setRoom(false);
                show(8);
              }}
            />
            <Action
              id="handle-room"
              label="Z listą pokoju"
              active={inRoom}
              press={() => {
                setRoom(true);
                show(8);
              }}
            />
          </View>
          <Txt style={s.text}>
            {inRoom
              ? 'Porównujemy zmianę kosztu z dostawą w sklepie, do którego dokładasz produkt. Pozostałe sklepy bez zmian.'
              : 'Liczymy osobną dostawę dla dodawanej liczby sztuk. Masz już produkty na liście tego pokoju.'}
          </Txt>
        </View>
      )}
      {!!number && validPitch && (
        <>
          <Txt testID="handle-results" style={s.text}>
            {list.length
              ? destination
                ? priced
                  ? list.length === 1
                    ? '1 oferta z dostawą.'
                    : (inRoom ? 'Porównano koszt zakupu' : 'Wyceniono z dostawą') +
                      ' · ' +
                      priced +
                      ' z ' +
                      list.length +
                      '. ' +
                      (inRoom ? 'Najpierw najniższa dopłata.' : 'Najpierw najniższa suma.')
                  : 'Oferty · ' + list.length + '. Brakuje danych do porównania z dostawą.'
                : list.length === 1
                  ? '1 oferta · cena bez dostawy.'
                  : 'Oferty · ' + list.length + '. Najpierw najtańsze dla ' + number + ' szt., bez dostawy.'
              : 'Brak pasujących ofert do dodania. Zmień sklep, rozstaw lub nazwę.'}
          </Txt>
          {list.slice(0, limit).map(({ c, add: n, spare, previous, price, good, total, quote }) => (
            <View key={good.id} style={s.card} testID={'handle-card-' + c.sku}>
              <View style={s.wrap}>
                <Picture uri={c.image} title={c.name} id={'handle-pic-' + c.sku} />
                <View style={s.col}>
                  <Txt w="semibold" style={s.name}>
                    {c.name}
                  </Txt>
                  <Txt style={s.text}>
                    {stores[c.store]} · {c.article ?? c.sku}
                  </Txt>
                  <Txt style={s.text}>
                    {!previous && price === c.value
                      ? c.fetchedAt.split('-').reverse().join('.')
                      : 'Cena z projektu'}
                  </Txt>
                </View>
              </View>
              {!!c.spacing && <Txt style={s.text}>Rozstaw otworów · {c.spacing.join(' lub ')} mm</Txt>}
              {!!c.frontMm && <Txt style={s.text}>Grubość frontu · {c.frontMm.join('–')} mm</Txt>}
              {c.store === 'bricomarche' && <Txt style={s.text}>Potwierdź cenę w wybranym sklepie.</Txt>}
              <Txt style={s.name}>
                {n} {c.unit} × {formatPln(price)}
              </Txt>
              {c.pieces > 1 && (
                <Txt style={s.text}>
                  Po {c.pieces} szt. w opakowaniu · razem {n * c.pieces} szt.
                  {spare ? ' · zostanie ' + spare + ' szt.' : ''}
                </Txt>
              )}
              {!!previous && (
                <Txt style={s.text}>
                  Na liście masz {previous} {c.unit} Po dodaniu będzie {good.quantity} {c.unit}
                </Txt>
              )}
              {quote && destination && (
                <HandleCost offer={quote} inRoom={inRoom} sku={c.sku} postcode={destination.postcode} />
              )}
              <TouchableOpacity accessibilityRole="link" onPress={() => void Linking.openURL(c.sourceUrl)}>
                <Txt w="semibold" style={s.link}>
                  Zobacz w sklepie ↗
                </Txt>
              </TouchableOpacity>
              <Action
                id={'handle-add-' + c.sku}
                label={'Dodaj do zakupów · ' + (destination ? n + ' ' + c.unit : formatPln(total / 100))}
                active
                press={() => add(good)}
              />
            </View>
          ))}
          {list.length > limit && <Action label="Pokaż więcej" press={() => show(limit + 10)} />}
        </>
      )}
    </ScrollView>
  );
}
const s = StyleSheet.create({
  quote: { paddingVertical: 8, gap: 5, borderTopWidth: 1, borderTopColor: C.border },
  total: { color: C.primaryDark, fontSize: 15, lineHeight: 21 },
  list: { padding: 12, gap: 10, backgroundColor: C.background },
  col: { flex: 1, minWidth: 98, gap: 5 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  card: {
    padding: 12,
    borderRadius: 14,
    backgroundColor: C.surface,
    borderColor: C.border,
    borderWidth: 1,
    gap: 7,
  },
  input: {
    backgroundColor: C.surface,
    minHeight: 46,
    paddingHorizontal: 9,
    fontSize: 15,
    color: C.text,
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 10,
  },
  name: { color: C.text, fontSize: 15, lineHeight: 20 },
  text: { color: C.textSecondary, fontSize: 13, lineHeight: 18 },
  link: { color: C.primaryDark, fontSize: 14, paddingVertical: 8 },
});
