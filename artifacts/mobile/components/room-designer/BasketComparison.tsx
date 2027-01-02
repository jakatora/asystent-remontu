import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Linking, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Txt } from '@/components/ui/Txt';
import { stores } from '@/features/room-designer/store-finishes';
import { Colors as C } from '@/constants/colors';
import { shoppingRepo } from '@/db/repositories/shopping.repo';
import type { RoomDesign } from '@/types/room-designer';
import {
  compareRoomOrders,
  type BasketHistory,
  type BasketQuote,
} from '@/features/room-designer/basket-comparison';
import type { EditorAction } from '@/features/room-designer/reducer';
import { asMoney, quantityText, unitFor, type ShopOrder } from '@/features/room-designer/room-orders';
import { DeliveryOptions, useDestination, type DestinationForm } from './DeliveryDestination';
import { stagedIndex, prepareIndexes } from '@/features/room-designer/staged-index';
import { BudgetBalance, LimitField } from './BasketBudget';
import { spendingLimit } from '@/features/room-designer/basket-budget';
import { DeliveryDifference } from './DeliveryDifference';
import { BasketScope, useBasketScope, ShareChoice } from './BasketScope';

const withUnits = (s: string) =>
  s
    .replace(/(\d) (kg|ml|l|pusz\.|opak\.|szt\.)(?!\w)/g, '$1\u00a0$2')
    .replace(/(\d) × (?=\d)/g, '$1\u00a0×\u00a0');
const money = (n: number) => asMoney(n).replace(' ', '\u00a0');
const delta = (n: number) => money(Math.abs(n)) + (n < 0 ? ' więcej' : ' mniej');

type Props = { design: RoomDesign; dispatch: (a: EditorAction) => void; close: () => void };

export function useBasketHistory(project: RoomDesign['projectId'], others: readonly RoomDesign[] = []) {
  const scope = JSON.stringify(
    [...new Set([project, ...others.map((d) => d.projectId)].filter(Boolean))].sort()
  );
  const [record, set] = useState<{ scope: string; history: BasketHistory | null }>();
  const [retry, again] = useState(0);
  useEffect(() => {
    let active = true;
    set(undefined);
    const ids = JSON.parse(scope) as string[];
    Promise.all([
      AsyncStorage.getItem('designer-orders-v1'),
      Promise.all(ids.map((id) => shoppingRepo.findByProject(id))),
    ])
      .then(([raw, items]) => {
        if (!active) return;
        const saved = raw ? JSON.parse(raw) : { checked: [] };
        if (!Array.isArray(saved?.checked) || !saved.checked.every((s: unknown) => typeof s === 'string'))
          throw Error('preferences');
        set({ scope, history: { items: items.flat(), checked: saved.checked, prices: saved.prices ?? {} } });
      })
      .catch(() => {
        if (active) set({ scope, history: null });
      });
    return () => {
      active = false;
    };
  }, [scope, retry]);
  return { history: record?.scope === scope ? record.history : undefined, retry: () => again(retry + 1) };
}

export function BasketComparison({
  renderPrices,
  ...props
}: Props & { renderPrices?: (back: () => void) => React.ReactNode }) {
  const scope = useBasketScope(props.design);
  const { history, retry } = useBasketHistory(props.design.projectId, scope.others);
  const form = useDestination();
  const [editing, edit] = useState(false);
  const scopeKey = JSON.stringify([props.design.id, ...scope.others.map((d) => d.id).sort()]);
  const [budget, setBudget] = useState<{ key: string; text?: string }>();
  if (editing && renderPrices) {
    const back = () => edit(false);
    return (
      <>
        <TouchableOpacity
          testID="basket-return"
          accessibilityRole="button"
          style={[s.button, { paddingHorizontal: 14 }]}
          onPress={back}
        >
          <Txt w="semibold" style={s.link}>
            Wróć bez zmian
          </Txt>
        </TouchableOpacity>
        {renderPrices(back)}
      </>
    );
  }
  return (
    <ScrollView style={s.scroll} contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
      <BasketScope scope={scope} />
      {history === undefined ? (
        <ActivityIndicator color={C.primary} style={{ padding: 30 }} />
      ) : history === null ? (
        <View style={s.body}>
          <Txt style={s.name}>Nie udało się sprawdzić zapisanych zakupów.</Txt>
          <TouchableOpacity accessibilityRole="button" onPress={retry} style={s.apply}>
            <Txt w="semibold" style={s.white}>
              Spróbuj ponownie
            </Txt>
          </TouchableOpacity>
        </View>
      ) : (
        <Results
          {...props}
          editPrices={renderPrices ? () => edit(true) : undefined}
          budget={budget?.key === scopeKey ? budget.text : undefined}
          setBudget={(text) => setBudget({ key: scopeKey, text })}
          history={history}
          form={form}
          others={scope.others}
          shareTools={scope.shared && scope.others.length > 0}
        />
      )}
    </ScrollView>
  );
}

function Results({
  design,
  dispatch,
  close,
  history,
  form,
  others,
  shareTools,
  budget,
  setBudget,
  editPrices,
}: Props & {
  editPrices?: () => void;
  budget?: string;
  setBudget: (text?: string) => void;
  history: BasketHistory;
  form: DestinationForm;
  others: RoomDesign[];
  shareTools: boolean;
}) {
  const address = form.destination;
  const settings = useMemo(
    () => ({
      pickup: !address,
      postcode: address?.postcode ?? '',
      area: address?.area,
      shareTools,
      prices: history.prices,
    }),
    [address, shareTools, history]
  );
  const stage = useMemo(
    () => stagedIndex(() => compareRoomOrders(design, others, settings, address?.now ?? Date.now(), history)),
    [design, others, settings, address, history]
  );
  const [last, show] = useState<{ stage: typeof stage; result: ReturnType<typeof stage.read> }>();
  const multi = others.length > 0;
  useEffect(() => {
    if (!multi) return;
    return prepareIndexes([stage], () => show({ stage, result: stage.read() }));
  }, [stage, multi]);
  const [detailKeys, expand] = useState<string[]>([]);
  function details(offer: BasketQuote, id: string) {
    return (
      <OrderDetails
        offer={offer}
        shipping={!!address}
        id={id}
        open={detailKeys.includes(offer.key)}
        toggle={(open) =>
          expand((keys) => (open ? [...keys, offer.key] : keys.filter((k) => k !== offer.key)))
        }
      />
    );
  }
  const result = !multi ? stage.read() : last?.stage === stage ? last.result : undefined;
  const delivery = <DeliveryOptions form={form} prefix="basket" />;
  if (!result)
    return (
      <>
        {delivery}
        <View style={s.card}>
          <Txt style={s.name} accessibilityLiveRegion="polite">
            Porównuję produkty i dostawy…
          </Txt>
          <ActivityIndicator color={C.primary} />
        </View>
      </>
    );
  const { base, products, shops, delivered, partial, known, count, limited } = result;
  const current = base.cart;
  const cap = spendingLimit(budget);
  const balance = (offer: BasketQuote, id: string) =>
    cap ? (
      <BudgetBalance
        id={id}
        cart={offer.cart}
        mode={address ? 'delivery' : form.active ? 'destination' : 'products'}
        limit={cap}
      />
    ) : null;
  if (!current.remaining)
    return (
      <View style={s.body} testID="basket-complete">
        <Txt w="semibold" style={s.name}>
          {multi
            ? 'Wszystkie zakupy z wybranych pokoi są odhaczone lub już je masz.'
            : 'Wszystkie zakupy w tym pokoju są odhaczone lub już je masz.'}
        </Txt>
        <Txt style={s.small}>
          Aby zmienić status produktu, otwórz „Zakupy z pokoi i dostawa” lub zakupy remontu.
        </Txt>
      </View>
    );
  const candidates: { label: string; offer: BasketQuote }[] = [];
  function suggest(label: string, offer: BasketQuote) {
    if (!offer.key || candidates.some((c) => c.offer.key === offer.key)) return;
    candidates.push({ label, offer });
  }
  if (delivered)
    suggest(
      known === 1 ? 'Jedyny wariant z wycenioną dostawą' : 'Najniższa suma z wycenioną dostawą',
      delivered
    );
  if (partial && partial.key !== products.key) {
    suggest(
      partial.deliveryChange?.before.pending.length
        ? 'Sprawdź, czy warto zmienić sklep'
        : 'Taniej po doliczeniu dostawy',
      partial
    );
  }
  suggest('Najmniej za produkty', products);
  if (shops.count < products.count) suggest('Mniej sklepów', shops);
  const limit = shops.cart.total - products.cart.total;
  const unresolved = !!address && known < count;
  const retired = current.orders.some((o) => o.withdrawn);
  // When the two hints describe the same switch at the same threshold,
  // keep one explanation beside the affected products and calculation.
  const change = products.deliveryChange;
  const inlineSplit =
    shops === base &&
    change?.difference === limit &&
    !!change.before.pending.length &&
    !!change.after.pending.length;
  const splitHint =
    unresolved &&
    (shops.cart.final == null || products.cart.final == null) &&
    shops.count < products.count &&
    limit > 0 &&
    !retired ? (
      <Txt style={inlineSplit ? s.name : s.hint} testID="basket-limit">
        {inlineSplit
          ? 'Podział na więcej sklepów opłaca się, jeśli '
          : 'Podział na więcej sklepów obniża cenę produktów o ' + money(limit) + '. Opłaca się, jeśli '}
        łączny koszt wszystkich dostaw wzrośnie o mniej niż {money(limit)}.
      </Txt>
    ) : null;
  return (
    <>
      {delivery}
      {!retired && <LimitField text={budget} set={setBudget} multi={multi} />}
      <View testID="basket-baseline" style={s.card}>
        <Txt w="semibold" style={s.name}>
          {current.missing ? 'Suma częściowa' : 'Twój koszyk'} · {money(current.total)}
        </Txt>
        <Txt style={s.small}>
          {multi ? 'Produkty ze wszystkich wybranych pokoi' : 'Produkty do kupienia w tym pomieszczeniu'}, bez
          robocizny. Porównane warianty · {count}
        </Txt>
        {limited && (
          <Txt style={s.warn} testID="basket-limited">
            Porównano część możliwych kombinacji. Inny podział zakupów może kosztować mniej.
          </Txt>
        )}
        {multi && current.saving > 0 && (
          <Txt style={s.name} testID="basket-pooling">
            Wspólny zakup · {money(current.saving)} mniej niż osobno
          </Txt>
        )}
        {multi && (
          <Txt style={s.small}>Odhaczenia i własne ceny z listy dotyczą wybranych pokoi i ilości.</Txt>
        )}
        {multi && current.completed > 0 && (
          <Txt style={s.small}>Już odhaczone · {current.completed} poz. poza sumą</Txt>
        )}
        {!!current.missing && <Txt style={s.warn}>Bez ceny · {current.missing} poz. poza sumą</Txt>}
        {retired && <Txt style={s.warn}>Wybierz zamiennik wycofanego produktu w projekcie.</Txt>}
        {!!address && delivered === base && count > 1 && (
          <Txt style={s.name} w="semibold">
            {known === 1
              ? 'Jedyny wariant z wycenioną dostawą'
              : 'Najniższa suma wśród koszyków z wycenioną dostawą'}
          </Txt>
        )}
        {!!address && current.final != null && (
          <Txt w="semibold" style={s.name}>
            Z dostawą · {money(current.final)}
          </Txt>
        )}
        {!!address && known > 0 && (
          <Txt style={s.small}>
            Pełna wycena z dostawą · {known} z {count}
          </Txt>
        )}
        {!!address && current.final == null && known > 0 && (
          <Txt style={s.warn}>Obecny koszyk nie ma pełnej wyceny.</Txt>
        )}
        {unresolved && (
          <Txt style={s.warn} testID="basket-partial">
            {known
              ? 'Nie można jeszcze porównać wszystkich kwot z dostawą.'
              : 'Brakuje pełnej wyceny z dostawą. Kwoty za produkty pokazujemy osobno.'}
          </Txt>
        )}
        {balance(base, 'base')}
        {!!current.missing && !multi && editPrices && (
          <TouchableOpacity
            accessibilityRole="button"
            testID="basket-fill"
            style={s.button}
            onPress={editPrices}
          >
            <Txt w="semibold" style={s.link}>
              Uzupełnij brakujące ceny
            </Txt>
          </TouchableOpacity>
        )}
        {details(base, 'base')}
        {multi && !retired && <ShareChoice cart={current} settings={settings} id="base" />}
      </View>
      {!inlineSplit && splitHint}
      {candidates.map(({ label, offer }, i) => {
        const full = offer.cart.final != null && current.final != null && !!address;
        const saving = full ? current.final! - offer.cart.final! : current.total - offer.cart.total;
        return (
          <View style={[s.card, i === 0 && s.best]} key={offer.key} testID={'basket-option-' + i}>
            <Txt style={s.name} w="semibold">
              {label}
            </Txt>
            <Txt
              w="bold"
              style={[
                s.saving,
                saving > 0 &&
                  !(
                    offer.deliveryChange?.after.pending.length || (offer.deliveryChange?.difference ?? 0) < 0
                  ) && { color: '#166534' },
              ]}
              testID={'basket-saving-' + i}
            >
              {saving === 0
                ? full
                  ? 'Tyle samo z dostawą'
                  : 'Tyle samo za produkty'
                : delta(saving) + (full ? ' z dostawą' : ' za produkty')}
            </Txt>
            <Txt style={s.name}>
              {offer.cart.missing ? 'Produkty z ceną' : 'Produkty'} · {money(offer.cart.total)}
            </Txt>
            {!!address && (
              <Txt w="semibold" style={offer.cart.final == null ? s.warn : s.name}>
                {offer.cart.final == null
                  ? 'Suma z dostawą do potwierdzenia'
                  : 'Z dostawą · ' + money(offer.cart.final)}
              </Txt>
            )}
            {balance(offer, String(i))}
            <BasketChanges offer={offer} id={i} multi={multi} />
            {offer.deliveryChange && (
              <DeliveryDifference
                change={offer.deliveryChange}
                id={'basket-delivery-change-' + i}
                headline={inlineSplit && offer.key === products.key ? splitHint : undefined}
              />
            )}
            {details(offer, String(i))}
            {multi && !retired && (
              <ShareChoice cart={offer.cart} settings={settings} id={String(i)} emphasize />
            )}
            {!multi && !retired && (
              <TouchableOpacity
                accessibilityRole="button"
                testID={'basket-apply-' + i}
                style={s.apply}
                accessibilityLabel={'Zastosuj wariant. ' + label}
                onPress={() => {
                  dispatch({ type: 'chooseBasket', base: design, key: offer.key });
                  close();
                }}
              >
                <Txt w="semibold" style={s.white}>
                  Zastosuj w pokoju
                </Txt>
              </TouchableOpacity>
            )}
          </View>
        );
      })}
      {!candidates.length && !retired && (
        <Txt testID="basket-kept" style={s.hint} w="semibold">
          {limited
            ? 'W sprawdzonych wariantach nie znaleźliśmy korzystniejszej opcji.'
            : count === 1
              ? 'Brak innych wariantów bez zmiany zapisanych zakupów.'
              : current.missing
                ? 'Wśród znanych cen produktów ten koszyk ma najniższą sumę.'
                : 'Twój koszyk ma najniższą cenę produktów w tym porównaniu.'}
        </Txt>
      )}
      <Txt style={s.small}>
        Porównujemy te same produkty i opakowania dobrane według ceny bez dostawy. Dla dodatkowych zakupów
        sprawdzamy także zgodność kodu EAN i jednostki sprzedaży. Ceny są orientacyjne. Przed zakupem sprawdź
        dostępność.
      </Txt>
      <Txt style={s.small}>
        {multi
          ? 'Możesz zabrać listę do sklepu. Wybór pomieszczeń i porównanie nie zmieniają zapisanych projektów.'
          : 'Zmianę możesz cofnąć jednym krokiem. Wspólne zakupy kilku pokoi mogą dać inną sumę.'}
      </Txt>
      {!multi && !!design.projectId && (
        <Txt style={s.small}>Po zmianie zaktualizuj zakupy remontu w kosztorysie.</Txt>
      )}
    </>
  );
}

function BasketChanges({ offer, id, multi }: { offer: BasketQuote; id: number; multi: boolean }) {
  const [expanded, show] = useState(false);
  return (
    <>
      {multi && (
        <>
          <Txt style={s.small}>
            {offer.cart.orders
              .filter((o) => o.pending && o.store)
              .map((o) => o.seller || stores[o.store!])
              .join(' · ')}
          </Txt>
          <TouchableOpacity
            style={s.button}
            accessibilityRole="button"
            testID={'basket-changes-' + id}
            accessibilityState={{ expanded }}
            onPress={() => show(!expanded)}
          >
            <Txt w="semibold" style={s.link}>
              {expanded ? 'Ukryj zmiany' : 'Zmiany w pokojach'} · {offer.changes.length}
            </Txt>
          </TouchableOpacity>
          {expanded && (
            <Txt style={s.small}>
              Kwoty i ilości w pokojach przed połączeniem. W podziale na sklepy znajdziesz ostateczne ilości
              do kupienia.
            </Txt>
          )}
        </>
      )}
      {(!multi || expanded) &&
        offer.changes.map((change, n) => (
          <View key={n} style={s.line}>
            {change.room && (n === 0 || change.room !== offer.changes[n - 1].room) && (
              <Txt w="semibold" style={s.link}>
                {change.room}
              </Txt>
            )}
            <Txt w="semibold" style={s.name}>
              {withUnits(change.name)}
            </Txt>
            {change.code && <Txt style={s.small}>EAN {change.code}</Txt>}
            <Txt style={s.small}>Teraz · {withUnits(change.before)}</Txt>
            <Txt style={s.name}>Po zmianie · {withUnits(change.after)}</Txt>
            <Txt w="semibold" style={s.name}>
              {money(change.current)} → {money(change.proposed)}
            </Txt>
          </View>
        ))}
    </>
  );
}

function SmallerBags({ bags, id }: { bags: NonNullable<BasketQuote['bags']>; id: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <View
      testID={'basket-bags-' + id}
      style={{ padding: 10, backgroundColor: C.background, borderRadius: 10, gap: 4 }}
    >
      <Txt w="semibold" style={[s.name, { color: '#166534' }]}>
        {money(bags.saving)} mniej za klej z dostawą
      </Txt>
      <Txt style={s.name}>
        {withUnits(
          'W Merkury Market wybierz ' + bags.quantity + ' × 5 kg kleju Atlas Plus zamiast 1 × 20 kg.'
        )}
      </Txt>
      <Txt style={s.small}>
        {money(bags.amount)} za klej + {money(bags.delivery)} za dostawę. Razem {money(bags.total)}.
      </Txt>
      <Txt style={s.small}>
        Wycena z {bags.date.split('-').reverse().join('.')}. Zamień worki przy zakupie. Kosztorys nadal
        uwzględnia duży worek.
      </Txt>
      <TouchableOpacity
        accessibilityRole="link"
        style={s.button}
        onPress={() => void Linking.openURL(bags.url).catch(() => setFailed(true))}
      >
        <Txt w="semibold" style={s.link}>
          Zobacz worek 5 kg w sklepie
        </Txt>
      </TouchableOpacity>
      {failed && <Txt style={s.warn}>Nie udało się otworzyć sklepu. Wyszukaj produkt 1646000.</Txt>}
    </View>
  );
}

function OrderDetails({
  offer,
  shipping,
  id,
  open,
  toggle,
}: {
  offer: BasketQuote;
  shipping: boolean;
  id: string;
  open: boolean;
  toggle: (next: boolean) => void;
}) {
  return (
    <View style={{ gap: 6 }}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        testID={'basket-stores-' + id}
        onPress={() => toggle(!open)}
        style={s.button}
      >
        <Txt w="semibold" style={s.link}>
          {open ? 'Ukryj podział' : 'Pokaż podział'} · {offer.count}{' '}
          {offer.count === 1 ? 'sklep' : offer.count >= 2 && offer.count <= 4 ? 'sklepy' : 'sklepów'}
        </Txt>
      </TouchableOpacity>
      {!!offer.bags && (id === 'base' || open) && <SmallerBags bags={offer.bags} id={id} />}
      {open && (
        <View testID={'basket-details-' + id} style={{ gap: 7 }}>
          {offer.cart.orders
            .filter((o) => o.pending)
            .map((o, i) => (
              <View key={i} style={s.line}>
                <Txt w="semibold" style={s.name}>
                  {o.label}
                </Txt>
                <Txt style={s.small}>
                  {o.missing ? 'Produkty z ceną' : 'Produkty'} · {money(o.subtotal)}
                </Txt>
                {!!o.missing && <Txt style={s.warn}>Bez ceny · {o.missing} poz.</Txt>}
                {shipping && (
                  <Txt style={o.delivery.grosze == null ? s.warn : s.small}>
                    {o.delivery.grosze == null
                      ? 'Dostawa do potwierdzenia'
                      : 'Dostawa · ' + money(o.delivery.grosze)}
                  </Txt>
                )}
                <PriceRows order={o} id={id + '-' + i} multi={offer.cart.rooms.length > 1} />
              </View>
            ))}
        </View>
      )}
    </View>
  );
}

function PriceRows({ order, id, multi }: { order: ShopOrder; id: string; multi: boolean }) {
  const [open, toggle] = useState(false);
  return (
    <View style={{ gap: 5 }}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        testID={'basket-prices-' + id}
        onPress={() => toggle(!open)}
        style={s.button}
      >
        <Txt w="semibold" style={s.link}>
          {open ? 'Ukryj produkty' : 'Produkty i ceny'} · {order.pending} poz.
        </Txt>
      </TouchableOpacity>
      {open && (
        <View
          testID={'basket-lines-' + id}
          style={{ gap: 10, padding: 10, borderRadius: 10, backgroundColor: C.background }}
        >
          {order.lines
            .filter((l) => !l.done)
            .map((line) => (
              <View key={line.key} style={{ gap: 2 }}>
                <Txt style={s.name}>{withUnits(line.name)}</Txt>
                <Txt style={s.small}>
                  {quantityText(line.quantity)} {unitFor(line.quantity, line.unit)}
                  {line.quantity !== 1 && line.price != null ? ' × ' + money(line.price) : ''}
                  {line.amount == null ? ' · brak ceny' : ' · ' + money(line.amount)}
                </Txt>
                {multi && (
                  <Txt style={s.small}>
                    {line.sharedTool ? 'Wspólne narzędzie · ' : ''}
                    {[...new Set(line.parts.map((p) => p.roomName))].join(' · ')}
                  </Txt>
                )}
                {(line.entered || line.parts.some((p) => p.projectEdit)) && (
                  <Txt style={s.small}>Uwzględniono wpis z zakupów</Txt>
                )}
              </View>
            ))}
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  scroll: { flexShrink: 1, backgroundColor: C.background },
  body: { padding: 12, gap: 10 },
  card: {
    padding: 13,
    gap: 5,
    borderWidth: 1,
    borderRadius: 14,
    backgroundColor: C.surface,
    borderColor: C.border,
  },
  best: { borderColor: C.primary },
  line: { borderTopColor: C.border, borderTopWidth: 1, paddingTop: 8, gap: 3, marginTop: 4 },
  saving: { fontSize: 18, lineHeight: 24, color: C.text },
  hint: {
    backgroundColor: C.primaryBg,
    padding: 12,
    borderRadius: 12,
    fontSize: 14,
    lineHeight: 20,
    color: C.primaryDark,
  },
  name: { fontSize: 14, lineHeight: 20, color: C.text },
  small: { fontSize: 13, lineHeight: 18, color: C.textSecondary },
  warn: { fontSize: 13, lineHeight: 18, color: '#854D0E' },
  link: { fontSize: 14, lineHeight: 20, color: C.primaryDark },
  button: { minHeight: 44, justifyContent: 'center' },
  apply: {
    padding: 12,
    borderRadius: 12,
    minHeight: 46,
    justifyContent: 'center',
    backgroundColor: C.primary,
  },
  white: { fontSize: 15, color: C.white, textAlign: 'center' },
});
