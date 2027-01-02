import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { billedArea, tileCondition } from '@/features/room-designer/tile-delivery';
import { Txt } from '@/components/ui/Txt';
import { Colors as C } from '@/constants/colors';
import type { RoomDesign } from '@/types/room-designer';
import {
  fillEstimate,
  gapProducts,
  mountingPreview,
  clinkerPreview,
  gypsumPreview,
  gapSurface,
  parseGapPrice,
  wallOptionForQuery,
  type GapChoice,
  type WallOption,
} from '@/features/room-designer/estimate-gaps';
import {
  formatPlDate,
  formatPln,
  formatPlNumber,
  unitFor,
  type CostLine,
} from '@/features/room-designer/room-cost';
import type { EditorAction } from '@/features/room-designer/reducer';
import { buildOrders } from '@/features/room-designer/room-orders';
import { linerioGlueId } from '@/features/room-designer/linerio-glue';
import { usageLabel } from '@/features/room-designer/surface-measure';
import { useBasketHistory } from './BasketComparison';
import { FinishPhoto } from './FinishPhoto';
import { GROUT } from '@/features/room-designer/tile-layout';
import { ClinkerBudget, GypsumBudget } from './GypsumBudget';
import { isClinkerSupply, isSteguSupply } from '@/features/room-designer/wall-supplies';
import { isDecorativeTile, saleUnit } from '@/features/room-designer/finish-catalog';
import { sortFinishDelivery } from '@/features/room-designer/finish-delivery';
import { storeLabel, stores, type Store } from '@/features/room-designer/store-finishes';
import { panelCondition } from '@/features/room-designer/panel-availability';
import { productCondition } from '@/features/room-designer/cartons';
import { isWithdrawn } from '@/features/room-designer/withdrawn-products';
import { Action, Picture } from './ShopSearch';
import { DeliveryOptions, useDestination, type DestinationForm } from './DeliveryDestination';
import { FinishShippingLine, SampleBudget } from './FinishShipment';
import { TilePriceChange } from './TilePriceChange';

type Props = {
  design: RoomDesign;
  initialLine?: string;
  dispatch: (action: EditorAction) => void;
  close: () => void;
};
type Surface = NonNullable<ReturnType<typeof gapSurface>>;
type Select = (choice: GapChoice) => void;
const cash = (n: number) => formatPln(n).replace(' ', '\u00a0');
const count = (line: CostLine) =>
  formatPlNumber(line.quantity, Number.isInteger(line.quantity) ? 0 : 2) +
  ' ' +
  unitFor(line.quantity, line.unit);
const title = (l: CostLine, s?: Surface) =>
  s ? s.scope + ' · ' + l.name.replace(/^Wykończenie: /, '') : l.name;
const area = (s: Surface) => formatPlNumber(Math.round(s.area * 100) / 100) + ' m²';

function Button({
  label,
  press,
  id,
  hint,
  secondary,
}: {
  label: string;
  press: () => void;
  id: string;
  hint?: string;
  secondary?: boolean;
}) {
  return (
    <TouchableOpacity
      testID={id}
      accessibilityRole="button"
      accessibilityLabel={hint ?? label}
      onPress={press}
      style={[s.button, secondary && s.secondary]}
    >
      <Txt w="semibold" style={[s.white, secondary && { color: C.primaryDark }]}>
        {label}
      </Txt>
    </TouchableOpacity>
  );
}

function PreviewDelivery({ design, form }: { design: RoomDesign; form: DestinationForm }) {
  const { history, retry } = useBasketHistory(design.projectId);
  const [edit, show] = useState(false);
  const address = form.destination;
  const cart = useMemo(
    () =>
      address && history
        ? buildOrders(
            [design],
            {
              postcode: address.postcode,
              area: address.area,
              pickup: false,
              shareTools: false,
              prices: history.prices,
            },
            history.items,
            history.checked,
            address.now
          )
        : undefined,
    [address, design, history]
  );
  return (
    <>
      <View style={s.wrap}>
        <Action
          id="estimate-set-address"
          label={address ? 'Zmień dostawę · ' + address.postcode : 'Policz dostawę do pokoju'}
          active={form.active}
          press={() => {
            if (!form.active) {
              form.enable(true);
              show(!form.postcode);
            } else show(!edit);
          }}
        />
      </View>
      {form.active && (!address || edit) && <DeliveryOptions form={form} prefix="estimate-preview" />}
      {address && history === null && (
        <>
          <Txt style={s.warning}>Nie udało się odczytać zakupów. Dostawa wymaga ponownego sprawdzenia.</Txt>
          <Action label="Spróbuj ponownie" press={retry} />
        </>
      )}
      {address && history === undefined && <Txt style={s.small}>Sprawdzam zakupy…</Txt>}
      {cart &&
        (cart.remaining ? (
          <>
            <SampleBudget order={{ cart }} prefix="estimate" />
            <Txt style={s.small}>
              Pomijamy odhaczone pozycje i robociznę. Uwzględniamy ceny z listy zakupów.
            </Txt>
          </>
        ) : (
          <Txt style={s.small}>Wszystkie pozycje są już kupione.</Txt>
        ))}
    </>
  );
}
export function EstimateGaps({ design, initialLine, dispatch, close }: Props) {
  const [base] = useState(design);
  const form = useDestination();
  const [choices, setChoices] = useState<GapChoice[]>([]);
  const [active, open] = useState(initialLine);
  const [error, warn] = useState(false);
  const start = useMemo(() => fillEstimate(base, [])!, [base]);
  const plan = useMemo(() => (choices.length ? fillEstimate(base, choices) : start), [base, choices, start]);
  if (!plan || design !== base)
    return (
      <View style={s.list}>
        <Txt style={s.name}>Projekt się zmienił. Zamknij okno i otwórz wycenę ponownie.</Txt>
      </View>
    );
  const { cost, changes } = plan;
  const glue = cost.lines.find((l) => l.id === linerioGlueId);
  const missing = cost.lines.filter((l) => l.missing);
  const selected = missing.find((l) => l.id === active);
  function go(id?: string) {
    warn(false);
    open(id);
  }
  function add(choice: GapChoice) {
    const next = [...choices, choice];
    if (!fillEstimate(base, next)) {
      warn(true);
      return;
    }
    setChoices(next);
    go();
  }
  if (selected)
    return (
      <Picker
        form={form}
        key={selected.id}
        line={selected}
        design={plan.design}
        add={add}
        back={() => go()}
        error={error}
      />
    );
  return (
    <ScrollView style={s.body} contentContainerStyle={s.list} keyboardShouldPersistTaps="handled">
      <View style={s.summary} testID="estimate-summary" accessibilityLiveRegion="polite">
        <Txt w="semibold" style={s.small}>
          {missing.length
            ? 'Suma częściowa · bez ceny ' + missing.length + ' poz.'
            : 'Wszystkie pozycje mają cenę'}
        </Txt>
        <Txt w="bold" style={s.total}>
          {cash(cost.totalPLN)}
        </Txt>
        {!!choices.length && <Txt style={s.text}>Przed zmianami · {cash(start.cost.totalPLN)}</Txt>}
        {plan.related.map(({ key, name, delta }) => (
          <Txt key={key} style={s.text}>
            {name} · {delta > 0 ? '+' : ''}
            {cash(delta)}
          </Txt>
        ))}
        <Txt style={s.small}>
          Ceny orientacyjne bez dostawy.{' '}
          {glue ||
          cost.lines.some(
            (l) => isClinkerSupply(l.id) || isSteguSupply(l.id) || l.id.startsWith('wall-mount-')
          )
            ? 'Robociznę przy okładzinach dekoracyjnych wyceń osobno.'
            : 'Uwzględniamy też materiały montażowe.'}
        </Txt>
      </View>
      {missing.map((line) => {
        const surface = gapSurface(plan.design, line);
        const retired = isWithdrawn(line.url);
        return (
          <TouchableOpacity
            key={line.id}
            testID={'gap-' + line.id}
            accessibilityRole="button"
            disabled={retired}
            style={[s.box, s.row]}
            onPress={() => go(line.id)}
          >
            <View style={s.flex}>
              <Txt w="semibold" style={s.name}>
                {title(line, surface)}
              </Txt>
              <Txt style={s.small}>{surface ? area(surface) + ' przed zapasem' : count(line)}</Txt>
              <Txt w="semibold" style={s.link}>
                {retired
                  ? 'Oferta wycofana. Zmień produkt w projekcie.'
                  : surface && !surface.blocked
                    ? 'Dobierz produkt lub wpisz cenę'
                    : 'Wpisz własną cenę'}
              </Txt>
            </View>
            {!retired && <Feather name="chevron-right" size={18} color={C.primaryDark} />}
          </TouchableOpacity>
        );
      })}
      {!!choices.length && (
        <>
          <View style={s.wrap}>
            <Txt w="bold" style={[s.name, { flexGrow: 1 }]}>
              Twój wybór
            </Txt>
            <Action id="estimate-undo" label="Cofnij wybór" press={() => setChoices(choices.slice(0, -1))} />
          </View>
          {changes.map(({ line, product, source, scope: part }) => (
            <View key={line.editableKey} style={s.box} testID={'estimate-change-' + source.id}>
              <View style={s.row}>
                {product ? (
                  <FinishPhoto product={product} />
                ) : line.image ? (
                  <Picture uri={line.image} title={line.name} />
                ) : null}
                <View style={s.flex}>
                  <Txt style={s.small}>{part ?? 'Własna cena'}</Txt>
                  <Txt w="semibold" style={s.name}>
                    {product
                      ? line.name
                      : title(source, gapSurface(plan.design, source) ?? gapSurface(base, source))}
                  </Txt>
                </View>
              </View>
              {product && (
                <Txt style={s.small}>
                  {storeLabel(product.sourceUrl)} ·{' '}
                  {plan.design.priceOverrides?.[product.id] != null
                    ? 'Własna cena'
                    : formatPlDate(product.fetchedAt)}
                </Txt>
              )}
              <Txt style={s.text}>
                {count(line)}{line.tileCharge ? ' · ' + billedArea(line.tileCharge) : ' × ' + cash(line.unitPricePLN)}
              </Txt>
              <Txt w="bold" style={s.name}>
                {cash(line.totalPLN)}
              </Txt>
              {product?.wallFinish === 'slats' && <Txt style={s.small}>{line.note}</Txt>}
              {!!(productCondition(line.url) || panelCondition(line.url) || tileCondition(line.url)) && <Txt style={s.warning}>{productCondition(line.url) || panelCondition(line.url) || tileCondition(line.url)}</Txt>}
            </View>
          ))}
          {glue && (
            <View style={s.box} testID="estimate-glue">
              <View style={s.row}>
                {glue.image && <Picture uri={glue.image} title={glue.name} />}
                <View style={s.flex}>
                  <Txt w="semibold" style={s.name}>
                    {glue.name}
                  </Txt>
                  <Txt style={s.text}>
                    {count(glue)}
                    {glue.owned ? ' · Mam już' : ' × ' + cash(glue.unitPricePLN)}
                  </Txt>
                  {!glue.owned && (
                    <Txt w="bold" style={s.name}>
                      W kosztorysie · {cash(glue.totalPLN)}
                    </Txt>
                  )}
                </View>
              </View>
              <Txt style={s.small}>{glue.note}</Txt>
            </View>
          )}
          <ClinkerBudget lines={cost.lines} prefix="estimate" />
          <GypsumBudget lines={cost.lines} prefix="estimate" />
          <PreviewDelivery design={plan.design} form={form} />
          <Txt style={s.small}>
            {changes.some((c) => c.product) ? 'Wybrane produkty zmienią wygląd projektu. ' : ''}Zamknięcie
            okna odrzuci wybór.
          </Txt>
          <Button
            label="Zastosuj w pokoju"
            id="estimate-apply"
            press={() => {
              dispatch({ type: 'fillEstimate', base, choices });
              close();
            }}
          />
          <Txt style={s.small}>Pełną listę znajdziesz w „Zakupach z pokoi”.</Txt>
        </>
      )}
    </ScrollView>
  );
}

function Picker({
  form,
  design,
  line,
  add,
  back,
  error,
}: {
  design: RoomDesign;
  line: CostLine;
  add: Select;
  back: () => void;
  form: DestinationForm;
  error: boolean;
}) {
  const surface = useMemo(() => gapSurface(design, line), [design, line]);
  const [manual, write] = useState(false);
  const catalog = surface && !surface.blocked;
  return (
    <ScrollView
      style={s.body}
      contentContainerStyle={s.list}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    >
      <View style={s.wrap}>
        <Action id="estimate-back" label="Wróć" press={back} />
        {catalog && (
          <Action
            id="estimate-mode"
            label={manual ? 'Wybierz z katalogu' : 'Wpisz własną cenę'}
            press={() => write(!manual)}
          />
        )}
      </View>
      <Txt w="bold" style={s.name}>
        {surface?.canChange && !manual ? surface.scope : title(line, surface)}
        {surface ? ' · ' + area(surface) : ''}
      </Txt>
      {error && (
        <Txt accessibilityRole="alert" style={s.warning}>
          Ten wybór zmienia wcześniejszy obmiar. Wróć i cofnij ostatni wybór.
        </Txt>
      )}
      {!!surface?.blocked && <Txt style={s.warning}>{surface.blocked}</Txt>}
      {catalog && !manual ? (
        <Catalog form={form} design={design} line={line} surface={surface} add={add} />
      ) : (
        <Rate design={design} line={line} add={add} />
      )}
    </ScrollView>
  );
}

function Rate({ design, line, add }: { design: RoomDesign; line: CostLine; add: Select }) {
  const [input, edit] = useState('');
  const pricePLN = parseGapPrice(input);
  const choice = pricePLN != null ? { lineId: line.id, pricePLN } : undefined;
  const preview = choice && fillEstimate(design, [choice])?.changes[0];
  return (
    <View style={s.box}>
      <Txt style={s.text}>
        Ilość · {count(line)}
        {line.id.startsWith('legacy-') ? ' z zapasem 10%' : ''}
      </Txt>
      <Txt w="semibold" style={s.name}>
        Twoja cena ({line.priceUnit})
      </Txt>
      {line.id.startsWith('wall-mount-') && (
        <Txt style={s.small}>{line.note} Jeśli masz już potrzebne materiały, wpisz 0.</Txt>
      )}
      <TextInput
        testID="estimate-price"
        value={input}
        onChangeText={edit}
        keyboardType="decimal-pad"
        placeholder="0,00"
        placeholderTextColor={C.textSecondary}
        style={s.input}
        accessibilityLabel={'Cena w ' + line.priceUnit}
      />
      {input.trim() !== '' && !choice && (
        <Txt style={s.warning}>
          Wpisz kwotę od 0 do 99 999 999,99 zł z maksymalnie dwoma miejscami po przecinku.
        </Txt>
      )}
      {choice && !preview && (
        <Txt style={s.warning}>Tej ceny nie można zastosować. Sprawdź produkt w projekcie.</Txt>
      )}
      {choice && preview && (
        <>
          {pricePLN === 0 && <Txt style={s.warning}>Potwierdzasz, że ta pozycja nic nie kosztuje.</Txt>}
          <Txt w="bold" style={s.name}>
            Razem · {cash(preview.line.totalPLN)}
          </Txt>
          <Button id="estimate-add-price" label="Dodaj do wyceny" press={() => add(choice)} />
        </>
      )}
      <Txt style={s.small}>Własna cena nie zmieni wyglądu projektu ani nie przypisze sklepu.</Txt>
    </View>
  );
}

function Catalog({
  form,
  design,
  line,
  surface,
  add,
}: {
  design: RoomDesign;
  line: CostLine;
  surface: Surface;
  add: Select;
  form: DestinationForm;
}) {
  const [query, search] = useState('');
  const [store, chooseStore] = useState<Store>();
  const [showFilters, toggle] = useState(false);
  const [limit, more] = useState(5);
  const finish = surface.target.finish;
  const isFloor = surface.side === 'floor';
  const [wall, setWall] = useState<WallOption>();
  const effective = surface.canChange ? (wall ?? (finish as WallOption)) : undefined;
  const [floor, change] = useState<'tiles' | 'oak-panels' | 'all'>();
  const filter =
    isFloor && design.roomType === 'lazienka'
      ? 'tiles'
      : (floor ?? (!query.trim() && (finish === 'tiles' || finish === 'oak-panels') ? finish : 'all'));
  const rows = useMemo(
    () => gapProducts(design, surface, query, store, filter === 'all' ? undefined : filter, effective),
    [design, surface, query, store, filter, effective]
  );
  const address = form.destination;
  const shipping = useMemo(() => (address ? sortFinishDelivery(rows, address) : undefined), [rows, address]);
  const list = shipping?.listing ?? rows;
  return (
    <>
      <TextInput
        testID="estimate-search"
        value={query}
        onChangeText={(q) => {
          if (surface.canChange) {
            const option = wallOptionForQuery(q, store);
            if (option) setWall(option);
          }
          search(q);
          more(5);
        }}
        placeholder={
          effective === 'slats' || (!effective && finish === 'slats')
            ? 'Np. czarne lamele'
            : effective === 'gypsum'
              ? 'Np. kamień gipsowy'
              : effective === 'brick'
                ? 'Np. cegiełka'
                : isFloor && filter === 'oak-panels'
                  ? 'Np. panele dąb'
                  : isFloor || finish === 'tiles'
                    ? 'Np. czarna płytka'
                    : finish === 'paint'
                      ? 'Np. biała farba'
                      : 'Nazwa produktu'
        }
        placeholderTextColor={C.textSecondary}
        style={s.input}
        accessibilityLabel="Szukaj produktu"
        autoCorrect={false}
      />
      {surface.canChange && (
        <View style={s.wrap}>
          {(['paint', 'slats', 'brick', 'gypsum'] as const).map((f) => (
            <Action
              key={f}
              id={'estimate-wall-' + f}
              label={
                f === 'paint' ? 'Farby' : f === 'slats' ? 'Lamele' : f === 'gypsum' ? 'Gipsowe' : 'Cegiełki'
              }
              active={effective === f}
              press={() => {
                setWall(f);
                search('');
                more(5);
              }}
            />
          ))}
        </View>
      )}
      {(effective === 'slats' || (!effective && finish === 'slats')) && (
        <Txt style={s.small}>
          Porównujesz ceny paneli. Dla wybranych modeli doliczymy klej. Pozostałe mocowania wycenisz osobno.
        </Txt>
      )}
      {(effective === 'brick' || effective === 'gypsum') && (
        <Txt style={s.small}>
          {effective === 'gypsum'
            ? 'Porównujesz ceny płytek. Dla gipsowych Stegu szacujemy też materiały do montażu na suchej ścianie.'
            : 'Porównujesz ceny płytek. Do klinkieru możesz doliczyć klej, grunt i fugę.'}
        </Txt>
      )}
      {isFloor && design.roomType !== 'lazienka' && (
        <View style={s.wrap}>
          {(['all', 'tiles', 'oak-panels'] as const).map((f) => (
            <Action
              key={f}
              id={'estimate-type-' + f}
              label={f === 'tiles' ? 'Płytki' : f === 'all' ? 'Wszystkie' : 'Panele'}
              active={filter === f}
              press={() => {
                change(f);
                more(5);
              }}
            />
          ))}
        </View>
      )}
      <View style={s.wrap}>
        <Action
          id="estimate-filter"
          label={store ? stores[store] : 'Sklepy'}
          active={showFilters || !!store}
          press={() => toggle(!showFilters)}
        />
        {!form.active && <Action id="estimate-ship" label="Z dostawą" press={() => form.enable(true)} />}
      </View>
      {showFilters && (
        <View style={s.wrap}>
          <Action
            id="estimate-store-all"
            label="Wszystkie"
            active={!store}
            press={() => {
              chooseStore(undefined);
              toggle(false);
              more(5);
            }}
          />
          {(Object.keys(stores) as Store[]).map((k) => (
            <Action
              key={k}
              id={'estimate-store-' + k}
              label={stores[k]}
              active={store === k}
              press={() => {
                chooseStore(k);
                toggle(false);
                more(5);
              }}
            />
          ))}
        </View>
      )}
      {form.active && <DeliveryOptions form={form} prefix="estimate" />}
      {!list.length ? (
        <Txt style={s.text}>
          Brak pasujących produktów z ceną. Zmień wyszukiwanie, wybierz inny sklep lub wpisz własną cenę.
        </Txt>
      ) : (
        <>
          <Txt style={s.small} testID="estimate-results">
            Oferty · {list.length} ·{' '}
            {shipping?.complete
              ? 'z dostawą od najtańszej (' + shipping.complete + ')'
              : shipping
                ? 'brak pełnych wycen dostawy, od najniższego kosztu materiału'
                : 'od najniższego kosztu materiału'}
          </Txt>
          {list.slice(0, limit).map(({ product: p, qty, manual, shared, additionalPLN }, i) => {
            const fee = shipping?.fees.get(p.id);
            const note = productCondition(p.sourceUrl) || panelCondition(p.sourceUrl) || tileCondition(p.sourceUrl);
            const mount = mountingPreview(design, surface, p);
            const kit = gypsumPreview(design, surface, p);
            const ready = clinkerPreview(design, surface, p);
            const sample = !ready && clinkerPreview(design, surface, p, 8);
            const mounting = kit || ready || sample;
            const rate = design.priceOverrides?.['wall-mount-' + p.id];
            return (
              <View style={s.box} key={p.id} testID={'estimate-row-' + i}>
                <View style={s.row}>
                  <FinishPhoto product={p} id={'estimate-photo-' + i} />
                  <View style={s.flex}>
                    <Txt w="semibold" style={s.name}>
                      {p.namePl}
                    </Txt>
                    <Txt style={s.small}>
                      {storeLabel(p.sourceUrl)} · {manual ? 'Własna cena' : formatPlDate(p.fetchedAt)}
                    </Txt>
                  </View>
                </View>
                <Txt
                  style={qty.slats && (qty.slats.insertMm || qty.slats.fullRows > 1) ? s.warning : s.small}
                >
                  {usageLabel(qty)}
                </Txt>
                <Txt style={s.text}>
                  {qty.packages} {saleUnit(p)}{qty.tileCharge ? '' : ' × ' + cash(qty.unitPricePLN!)}
                </Txt>
                <Txt w="bold" style={s.name}>
                  {shared ? 'Łącznie' : 'Materiał'} · {cash(qty.totalPLN!)}
                </Txt>
                {mount && (
                  <View style={s.summary} testID={'estimate-mount-' + i}>
                    <Txt style={s.small}>Klej VOX · Bricomarché · {count(mount.line)} na pokój</Txt>
                    <Txt style={s.text}>
                      {mount.line.owned
                        ? 'Mam już'
                        : mount.delta === 0
                          ? 'Klej już w kosztorysie'
                          : 'Dopłata za klej · ' + cash(mount.delta)}
                    </Txt>
                    {!shared && surface.canChange && (
                      <Txt w="semibold" style={s.text}>
                        {mount.delta === mount.line.totalPLN && !mount.line.owned
                          ? 'Panele z klejem'
                          : 'Zmiana kosztu'}{' '}
                        · {cash(qty.totalPLN! + mount.delta)}
                      </Txt>
                    )}
                    {fee && <Txt style={s.small}>Dostawę kleju sprawdzisz w podsumowaniu.</Txt>}
                  </View>
                )}
                {mounting && (
                  <View style={s.summary} testID={(kit ? 'estimate-gypsum-' : 'estimate-clinker-') + i}>
                    <Txt style={s.small}>
                      {kit
                        ? p.formatNote
                        : (sample ? 'Przykład · fuga 8 × 5 mm' : 'Fuga z planu docinek') +
                          ' · ' +
                          GROUT[design.wallTileGrid?.grout ?? 'grey'].label}
                    </Txt>
                    <Txt style={s.text}>
                      {kit ? 'Klej, grunt i impregnat' : 'Klej, grunt i fuga'} ·{' '}
                      {mounting.delta === 0
                        ? 'już uwzględnione'
                        : (mounting.delta > 0 ? '+' : '') + cash(mounting.delta)}
                    </Txt>
                    {!shared && surface.canChange && (
                      <Txt w="semibold" style={s.text}>
                        {mounting.lines.every((l) => !l.owned) &&
                        Math.round(mounting.delta * 100) ===
                          mounting.lines.reduce((sum, l) => sum + Math.round(l.totalPLN * 100), 0)
                          ? 'Płytki z materiałami'
                          : 'Zmiana kosztu'}{' '}
                        · {cash(qty.totalPLN! + mounting.delta)}
                      </Txt>
                    )}
                    {!kit && (
                      <Txt style={s.small}>
                        Bez dostawy i robocizny. Dopasuj spoinę do płytki w planie docinek.
                      </Txt>
                    )}
                    {sample && (
                      <Button
                        id={'estimate-clinker-pick-' + i}
                        label="Wybierz z fugą 8 mm"
                        hint={'Wybierz ' + p.namePl + ' z klejem, gruntem i fugą 8 na 5 mm'}
                        press={() => add({ lineId: line.id, materialId: p.id, clinkerJoint: 8 })}
                      />
                    )}
                  </View>
                )}
                {!kit && !mount && !ready && (qty.slats || isDecorativeTile(p)) && (
                  <Txt style={s.small} testID={'estimate-manual-mount-' + i}>
                    {rate == null
                      ? sample
                        ? 'Same płytki · montaż do wyceny w zł/m²'
                        : 'Mocowanie · do wyceny w zł/m²'
                      : 'Mocowanie · Twoja stawka ' + cash(rate) + '/m²'}
                  </Txt>
                )}
                {shared && (
                  <Txt style={s.small}>
                    Wspólne opakowania z inną powierzchnią. Dopłata · {cash(additionalPLN)}
                  </Txt>
                )}
                {!manual && (
                  <TilePriceChange
                    url={p.sourceUrl}
                    price={qty.unitPricePLN!}
                    unit={saleUnit(p)}
                    packages={qty.packages}
                  />
                )}
                {!!note && (!fee || !['stock', 'stationary'].includes(fee.delivery.reason ?? '')) && (
                  <Txt style={s.warning}>{note}</Txt>
                )}
                {fee && <FinishShippingLine id={'estimate-shipping-' + i} fee={fee} separate note={note} />}
                {isFloor && p.floorFinish !== finish && (
                  <Txt style={s.warning}>
                    Zmiana podłogi na {p.floorFinish === 'tiles' ? 'płytki' : 'panele'}.
                  </Txt>
                )}
                <Button
                  id={'estimate-pick-' + i}
                  secondary={!!sample}
                  label={sample ? 'Tylko płytki' : 'Wybierz'}
                  hint={
                    (sample ? 'Wybierz tylko płytki ' : 'Wybierz ') +
                    p.namePl +
                    ' za ' +
                    cash(qty.totalPLN!) +
                    (mount?.delta ? ' i dolicz klej za ' + cash(mount.delta) : '') +
                    ((kit ?? ready)?.delta ? ' i materiały montażowe za ' + cash((kit ?? ready)!.delta) : '')
                  }
                  press={() => add({ lineId: line.id, materialId: p.id })}
                />
              </View>
            );
          })}
          {limit < list.length && (
            <Action label="Pokaż więcej" id="estimate-more" press={() => more(limit + 8)} />
          )}
        </>
      )}
    </>
  );
}

const s = StyleSheet.create({
  body: { flexShrink: 1, backgroundColor: C.background },
  list: { padding: 12, gap: 10 },
  summary: { padding: 12, borderRadius: 12, backgroundColor: C.primaryBg, gap: 4 },
  box: {
    padding: 12,
    borderWidth: 1,
    borderRadius: 12,
    borderColor: C.border,
    backgroundColor: C.surface,
    gap: 6,
  },
  total: { fontSize: 24, lineHeight: 31, color: C.primaryDark },
  small: { fontSize: 13, lineHeight: 18, color: C.textSecondary },
  text: { fontSize: 14, lineHeight: 20, color: C.text },
  name: { fontSize: 15, lineHeight: 21, color: C.text },
  flex: { flex: 1, minWidth: 0, gap: 3 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  wrap: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  link: { color: C.primaryDark, fontSize: 13, lineHeight: 19 },
  warning: { color: '#92400E', fontSize: 13, lineHeight: 18 },
  input: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    color: C.text,
    minHeight: 46,
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  button: {
    backgroundColor: C.primaryDark,
    borderRadius: 10,
    paddingHorizontal: 10,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondary: { backgroundColor: C.surface, borderColor: C.primaryDark, borderWidth: 1 },
  white: { color: C.white, fontSize: 15, lineHeight: 21, textAlign: 'center' },
});
