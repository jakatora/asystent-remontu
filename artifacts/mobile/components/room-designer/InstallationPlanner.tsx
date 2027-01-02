import React, { useState } from 'react';
import { useRoomDesigner } from '@/context/RoomDesignerContext';
import {
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Txt } from '@/components/ui/Txt';
import { Colors as C } from '@/constants/colors';
import type { RoomDesign, SupplyFamily, SupplyPlan } from '@/types/room-designer';
import type { EditorAction } from '@/features/room-designer/reducer';
import { stores } from '@/features/room-designer/store-finishes';
import { formatPln, keepUnits, type CostLine } from '@/features/room-designer/room-cost';
import { adhesiveNeed, decimal, atlasPage, cl51Page } from '@/features/room-designer/adhesive';
import { productName, type SupplyLine } from '@/features/room-designer/supplies';
import { families, supplySets, supplyOffer, type PackSet } from '@/features/room-designer/supply-range';
import { parseDecimal } from '@/features/room-designer/products';
import { toolKit } from '@/features/room-designer/tool-kit';
import { Picture, Action } from './ShopSearch';
import { EstimateGaps } from './EstimateGaps';
import { PaintKitView } from './PaintKitView';
import { isPaintItem, wholeRoom } from '@/features/room-designer/paint-kit';
import { BasketComparison } from './BasketComparison';
import { TileKitQuote } from './TileKitQuote';
import { changeGroups } from '@/features/room-designer/basket-options';

export type PlannerTab = SupplyFamily | 'tools' | 'basket' | 'estimate';
type Common = { design: RoomDesign; dispatch: (a: EditorAction) => void };
type Props = Common & {
  lines: readonly CostLine[];
  tab?: PlannerTab;
  initialLine?: string;
  choose: (tab?: PlannerTab) => void;
};
const labels = { adhesive: 'Klej', waterproofing: 'Folia', silicone: 'Silikon' };
const cash = (n: number) => formatPln(n / 100);
const green = '#166534';
const title = (p: PackSet) =>
  p.choices
    .map(
      ({ quantity, offer }) =>
        quantity + ' × ' + (offer.family === 'silicone' ? '280 ml' : offer.size + ' kg')
    )
    .join(' + ');

export function InstallationPlanner({ design, lines, dispatch, tab, initialLine, choose }: Props) {
  const insets = useSafeAreaInsets();
  const available = families.flatMap((f) => {
    const line = lines.find((l) => l.supply?.family === f)?.supply;
    if (!line?.demand) return [];
    const { active, choices } = supplySets(design, f, line.demand);
    const extra = design.goods?.some((g) => supplyOffer(g.url)?.family === f);
    return [{ f, line, saving: extra || line.owned ? 0 : Math.max(0, active.cost - choices[0].cost) }];
  });
  const best = [...available].sort((a, b) => b.saving - a.saving)[0];
  const { designs } = useRoomDesigner();
  const otherRoom = designs.some(
    (d) => (d.variantGroupId || d.id) !== (design.variantGroupId || design.id) && d.id !== design.id
  );
  const compare = otherRoom || changeGroups(design, lines).length > 0;
  const current = available.find((o) => o.f === tab);
  const close = () => choose();
  return (
    <>
      {lines.some((line) => line.missing) && (
        <TouchableOpacity
          testID="plan-estimate"
          accessibilityRole="button"
          onPress={() => choose('estimate')}
          style={[s.launch, { backgroundColor: '#FFF7ED', borderColor: '#FED7AA' }]}
        >
          <Feather name="tag" size={20} color="#9A3412" />
          <View style={s.flex}>
            <Txt w="semibold" style={s.name}>
              Uzupełnij wycenę
            </Txt>
            <Txt style={s.small}>Dobierz produkty lub wpisz własne ceny</Txt>
          </View>
          <Feather name="chevron-right" size={18} color={C.textSecondary} />
        </TouchableOpacity>
      )}
      {(compare || lines.some((l) => !l.owned && l.category !== 'robocizna' && l.quantity > 0)) && (
        <TouchableOpacity
          testID="plan-basket"
          accessibilityRole="button"
          onPress={() => choose('basket')}
          style={s.launch}
        >
          <Feather name="shopping-cart" size={20} color={C.primary} />
          <View style={s.flex}>
            <Txt w="semibold" style={s.name}>
              {compare ? 'Porównaj koszyki' : 'Sprawdź koszt zakupów'}
            </Txt>
            <Txt style={s.small}>
              {otherRoom
                ? 'Porównaj ceny i dostawę dla kilku pokoi'
                : 'Ceny, dostawa i budżet na ten pokój'}
            </Txt>
          </View>
          <Feather name="chevron-right" size={18} color={C.textSecondary} />
        </TouchableOpacity>
      )}
      {!!best && (
        <TouchableOpacity
          testID="plan-packs"
          accessibilityRole="button"
          onPress={() => choose(best.f)}
          style={s.launch}
        >
          <Feather name="package" size={20} color={C.primary} />
          <View style={s.flex}>
            <Txt w="semibold" style={s.name}>
              Dobierz opakowania
            </Txt>
            <Txt style={[s.small, best.saving > 0 && { color: green }]}>
              {best.saving > 0
                ? labels[best.f] + ' taniej o ' + cash(best.saving) + ' bez dostawy'
                : available.map((x) => labels[x.f]).join(' · ')}
            </Txt>
          </View>
          <Feather name="chevron-right" size={18} color={C.textSecondary} />
        </TouchableOpacity>
      )}
      <TouchableOpacity
        testID="plan-tools"
        accessibilityRole="button"
        onPress={() => choose('tools')}
        style={s.launch}
      >
        <Feather name="tool" size={19} color={C.primary} />
        <Txt w="semibold" style={[s.name, s.flex]}>
          Narzędzia do pracy
        </Txt>
        <Feather name="chevron-right" size={18} color={C.textSecondary} />
      </TouchableOpacity>
      {(current || tab === 'tools' || tab === 'basket' || tab === 'estimate') && (
        <Modal visible transparent animationType="fade" onRequestClose={close}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.overlay}>
            <View
              style={[s.modal, { marginTop: insets.top + 10, marginBottom: insets.bottom + 10 }]}
              accessibilityViewIsModal
            >
              <View style={[s.row, { paddingHorizontal: 14 }]}>
                <Txt w="bold" accessibilityRole="header" style={[s.heading, s.flex]}>
                  {tab === 'estimate'
                    ? 'Uzupełnij wycenę'
                    : current
                      ? 'Dobór opakowań'
                      : tab === 'basket'
                        ? 'Porównaj koszyki'
                        : 'Narzędzia do pracy'}
                </Txt>
                <TouchableOpacity
                  accessibilityLabel="Zamknij"
                  accessibilityRole="button"
                  testID="close-planner"
                  style={s.close}
                  onPress={close}
                >
                  <Feather name="x" color={C.text} size={22} />
                </TouchableOpacity>
              </View>
              {current ? (
                <>
                  <View style={[s.wrap, { paddingHorizontal: 14, paddingBottom: 8 }]}>
                    {available.map(({ f }) => (
                      <Action
                        key={f}
                        label={labels[f]}
                        id={'packs-' + f}
                        active={f === tab}
                        press={() => choose(f)}
                      />
                    ))}
                  </View>
                  <Packs
                    key={current.f}
                    design={design}
                    dispatch={dispatch}
                    f={current.f}
                    line={current.line}
                    close={close}
                  />
                </>
              ) : tab === 'estimate' ? (
                <EstimateGaps design={design} initialLine={initialLine} dispatch={dispatch} close={close} />
              ) : tab === 'basket' ? (
                <BasketComparison
                  design={design}
                  dispatch={dispatch}
                  close={close}
                  renderPrices={lines.some((l) => l.missing)
                    ? (back) => <EstimateGaps design={design} dispatch={dispatch} close={back} />
                    : undefined}
                />
              ) : (
                <Tools design={design} dispatch={dispatch} />
              )}
            </View>
          </KeyboardAvoidingView>
        </Modal>
      )}
    </>
  );
}

function Packs({
  design,
  dispatch,
  f,
  line,
  close,
}: Common & { f: SupplyFamily; line: SupplyLine; close: () => void }) {
  const saved = design.supplyPlans?.[f];
  const [rate, setRate] = useState(saved?.kgPerM2 != null ? decimal(saved.kgPerM2, 6) : '');
  const [shop, setShop] = useState<SupplyPlan['shop']>(saved?.shop);
  const [owned, setOwned] = useState(!!saved?.owned);
  const [details, expand] = useState(saved?.kgPerM2 != null);
  const kgPerM2 = parseDecimal(rate, 0.1, 100);
  const invalid = !!rate.trim() && kgPerM2 == null;
  const glue = f === 'adhesive' ? adhesiveNeed({ ...design, supplyPlans: undefined }, kgPerM2) : undefined;
  const demand = glue?.kg ?? line.demand!;
  const { standard, choices } = supplySets(design, f, demand);
  const selected = choices.find((x) => x.store === shop) ?? standard;
  const market = glue && !owned ? choices.find((x) => x.store === 'merkurymarket') : undefined;
  const starting = saved?.owned ? 0 : supplySets(design, f, line.demand!).active.cost;
  const manual = design.goods?.filter((g) => supplyOffer(g.url)?.family === f) ?? [];
  const total = owned ? 0 : selected.cost;
  const source = f === 'adhesive' ? atlasPage : f === 'waterproofing' ? cl51Page : undefined;
  const [confirmed, confirm] = useState(false);
  const needsConsent = !!manual.length && !confirmed;
  const apply = () => {
    if (invalid || needsConsent) return;
    dispatch({
      type: 'chooseSupply',
      family: f,
      plan: { shop, owned, kgPerM2 },
      replaceManual: !!manual.length,
    });
    close();
  };
  const size = f === 'silicone' ? decimal(demand * 280, 0) + ' ml' : decimal(demand) + ' kg';
  const info = glue?.note ?? line.note.replace(/^.+? · (?:\d{2}\.\d{2}\.\d{4}|cena własna)\. /, '');
  return (
    <>
      <ScrollView key={f} style={s.body} contentContainerStyle={s.list} keyboardShouldPersistTaps="handled">
        <View style={s.summary}>
          <Txt w="semibold" style={s.name}>
            {productName[f]}
          </Txt>
          <Txt testID="pack-demand" w="bold" style={s.heading}>
            {invalid ? 'Sprawdź zużycie' : 'Potrzeba ok. ' + size}
          </Txt>
          <Txt style={s.small}>
            {saved?.owned
              ? 'Masz już ten materiał'
              : manual.length
                ? 'W kosztorysie są też ręcznie dodane opakowania.'
                : 'W kosztorysie · ' + cash(starting)}
          </Txt>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityState={{ expanded: details }}
            testID="pack-details"
            onPress={() => expand(!details)}
            style={s.row}
          >
            <Txt w="semibold" style={[s.link, s.flex]}>
              {details ? 'Ukryj obliczenia' : glue ? 'Obliczenia i zużycie' : 'Jak to policzono?'}
            </Txt>
            <Feather name={details ? 'chevron-up' : 'chevron-down'} size={18} color={C.primary} />
          </TouchableOpacity>
          {!!glue?.parts.some((p) => p.fallback) && !details && (
            <Txt style={s.small}>Brak formatu w tabeli. Przyjęto ok. 25 kg na 7 m².</Txt>
          )}
          {details && (
            <>
              {glue && (
                <>
                  <Txt style={s.small}>
                    Własne zużycie kleju (kg/m²) dla wszystkich płytek. Puste pole przywraca dobór według
                    formatu.
                  </Txt>
                  <TextInput
                    testID="pack-rate"
                    accessibilityLabel="Własne zużycie kleju w kg na metr kwadratowy"
                    placeholder="Według formatu"
                    placeholderTextColor={C.textMuted}
                    style={s.input}
                    value={rate}
                    keyboardType="decimal-pad"
                    onChangeText={setRate}
                  />
                </>
              )}
              <Txt style={s.small}>{invalid ? 'Podaj wartość od 0,1 do 100 kg/m².' : info}</Txt>
              {source && (
                <TouchableOpacity accessibilityRole="link" onPress={() => void Linking.openURL(source)}>
                  <Txt w="semibold" style={s.link}>
                    Dane producenta ↗
                  </Txt>
                </TouchableOpacity>
              )}
            </>
          )}
        </View>
        {!invalid && (
          <>
            {market && !manual.length && (
              <TileKitQuote
                design={design}
                pack={market}
                bags={title}
                choices={choices}
                kgPerM2={kgPerM2}
                shop={shop}
                select={setShop}
              />
            )}
            <Txt w="semibold" style={s.name}>
              Koszt potrzebnej ilości
            </Txt>
            <Txt style={s.small}>
              Ceny z kart produktów bez dostawy. W wybranym sklepie przeliczymy rozmiary opakowań po każdej
              zmianie obmiaru.
            </Txt>
            {choices.map((p, i) => {
              const active = !owned && p.store === shop;
              return (
                <View key={p.store} style={[s.box, active && s.chosen]}>
                  <TouchableOpacity
                    accessibilityRole="radio"
                    accessibilityState={{ checked: active }}
                    testID={'pack-shop-' + p.store}
                    onPress={() => {
                      setOwned(false);
                      setShop(p.store);
                    }}
                    style={s.stack}
                  >
                    <View style={s.row}>
                      <Feather
                        name={active ? 'check-circle' : 'circle'}
                        size={20}
                        color={active ? C.primary : C.textMuted}
                      />
                      <Txt w="semibold" style={[s.name, s.flex]}>
                        {stores[p.store]}
                      </Txt>
                    </View>
                    <View style={s.wrap}>
                      <Txt w="bold" style={s.heading}>
                        {cash(p.cost)}
                      </Txt>
                      {i === 0 && choices.length > 1 && p.cost < choices[1].cost && (
                        <Txt w="semibold" style={[s.small, { color: green }]}>
                          Najtaniej bez dostawy
                        </Txt>
                      )}
                    </View>
                    <Txt w="semibold" style={s.name}>
                      {title(p)}
                    </Txt>
                    {f !== 'silicone' && (
                      <Txt style={s.small}>Zostanie ok. {decimal(Math.max(0, p.capacity - demand))} kg</Txt>
                    )}
                  </TouchableOpacity>
                  {p.choices.map(({ offer }) => (
                    <View key={offer.sku} style={s.row}>
                      <Picture uri={offer.image} title={offer.name} id={'offer-' + offer.sku} />
                      <TouchableOpacity
                        accessibilityRole="link"
                        accessibilityLabel={offer.name}
                        style={s.flex}
                        onPress={() => void Linking.openURL(offer.sourceUrl)}
                      >
                        <Txt style={s.small}>
                          {formatPln(offer.value)} / {f === 'silicone' ? '280 ml' : offer.size + ' kg'}
                        </Txt>
                        <Txt style={s.small}>
                          {offer.manual ? 'Cena własna' : offer.fetchedAt.split('-').reverse().join('.')}
                        </Txt>
                        <Txt w="semibold" style={s.link}>
                          Produkt ↗
                        </Txt>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              );
            })}
            <TouchableOpacity
              testID="pack-default"
              accessibilityRole="radio"
              accessibilityState={{ checked: !owned && !shop }}
              onPress={() => {
                setShop(undefined);
                setOwned(false);
              }}
              style={[s.box, !shop && !owned && s.chosen]}
            >
              <Txt w="semibold" style={s.name}>
                Stały rozmiar · {cash(standard.cost)}
              </Txt>
              <Txt style={s.small}>
                {stores[standard.store]} · {title(standard)}
              </Txt>
            </TouchableOpacity>
            <Action
              id="pack-owned"
              label="Mam już całą ilość"
              press={() => setOwned(!owned)}
              active={owned}
            />
            {!!manual.length && (
              <View style={s.summary}>
                <Txt w="semibold" style={s.name}>
                  Ręcznie dodane opakowania
                </Txt>
                {manual.map((g) => (
                  <Txt key={g.id} style={s.small}>
                    {g.quantity} × {g.name}
                  </Txt>
                ))}
                <Txt style={s.small}>Zastąpimy te pozycje wybraną ilością. Zmianę można cofnąć.</Txt>
                <Action
                  id="pack-replace"
                  active={confirmed}
                  label={confirmed ? 'Zastąpienie potwierdzone' : 'Zastąp te pozycje'}
                  press={() => confirm(!confirmed)}
                />
              </View>
            )}
          </>
        )}
      </ScrollView>
      <View style={s.bottom}>
        <Txt style={s.small} testID="pack-summary">
          {invalid
            ? 'Popraw zużycie'
            : needsConsent
              ? 'Potwierdź zamianę na dole listy'
              : owned
                ? 'Mam już · 0 zł'
                : (shop ? stores[shop] : stores[standard.store] + ' · stały rozmiar') +
                  ' · ' +
                  title(selected)}
        </Txt>
        {!manual.length && !invalid && starting > total && !owned && (
          <Txt style={[s.small, { color: green }]} w="semibold">
            Mniej o {cash(starting - total)} przed dostawą
          </Txt>
        )}
        <TouchableOpacity
          disabled={invalid || needsConsent}
          accessibilityRole="button"
          style={[s.apply, (invalid || needsConsent) && { backgroundColor: C.textMuted }]}
          onPress={apply}
          testID="pack-apply"
        >
          <Txt w="semibold" style={s.white}>
            {owned
              ? 'Oznacz jako posiadane'
              : (glue ? 'Zastosuj klej' : 'Zastosuj') + (invalid ? '' : ' · ' + cash(total))}
          </Txt>
        </TouchableOpacity>
      </View>
    </>
  );
}

function Tools({ design, dispatch }: Common) {
  const groups = toolKit(design);
  const [open, show] = useState<string | undefined>(groups[0]?.id);
  const [painting,setPainting]=useState(false);
  const [added,showAdded]=useState<string>();
  const [scope,setScope]=useState(wholeRoom);
  if(painting) return <PaintKitView design={design} dispatch={dispatch} scope={scope} setScope={setScope}
    back={(label)=>{setPainting(false);showAdded(label)}} />;
  const suggested = new Set(groups.flatMap(g=>g.products.map(p=>p.id)));
  const selected = (design.goods??[]).filter(p=>(suggested.has(p.id)||isPaintItem(p.id))&&!design.ownedItemIds?.includes(p.id));
  const cost = selected.reduce(
    (sum, p) =>
      sum +
      (design.priceOverrides?.[p.id] ?? p.price ?? 0) * p.quantity,
    0
  );
  return (
    <>
      <View style={[s.row, { paddingHorizontal: 14, paddingBottom: 8 }]}>
        <Txt w="semibold" style={[s.name, { color: green }]} testID="kit-total">
          Wybrano {selected.length} · {formatPln(cost)}{design.ceilingPaintId || design.wallMaterialId && design.wallFinish==='paint' ? ' bez farby' : ''}
          {selected.some(p=>p.price==null&&design.priceOverrides?.[p.id]==null)?' · suma częściowa':''}
        </Txt>
      </View>
      <ScrollView style={s.body} contentContainerStyle={s.list}>
        <Txt style={s.small}>
          Wybierz, co przyda się w tym pomieszczeniu. Zmiany od razu trafiają do kosztorysu.
        </Txt>
        {added && <Txt testID="painting-added" accessibilityLiveRegion="polite" style={[s.small,{color:green}]}>{added}</Txt>}
        <TouchableOpacity testID="painting-open" style={[s.box,s.row]} accessibilityRole="button"
          onPress={()=>setPainting(true)}>
          <Feather name="droplet" size={20} color={C.primary} />
          <View style={s.flex}>
            <Txt w="semibold" style={s.name}>Zestaw do malowania</Txt>
            <Txt style={s.small}>Dobierz farbę, wałek, taśmę i folię</Txt>
          </View>
          <Feather name="chevron-right" size={18} color={C.primary} />
        </TouchableOpacity>
        {groups.map((g) => (
          <View key={g.id} style={s.box}>
            <TouchableOpacity
              testID={'kit-' + g.id}
              style={[s.row, { minHeight: 40 }]}
              accessibilityRole="button"
              accessibilityState={{ expanded: open === g.id }}
              onPress={() => show(open === g.id ? undefined : g.id)}
            >
              <Txt w="semibold" style={[s.name, s.flex]}>
                {g.title}
              </Txt>
              <Txt style={s.small}>{g.products.length}</Txt>
              <Feather name={open === g.id ? 'chevron-up' : 'chevron-down'} size={18} color={C.primary} />
            </TouchableOpacity>
            {open === g.id && (
              <>
                <Txt style={s.small}>{g.help}</Txt>
                {g.products.map((p, i) => {
                  const id = 'kit-' + g.id + '-' + i;
                  const good = design.goods?.find((o) => o.id === p.id);
                  const owned = design.ownedItemIds?.includes(p.id);
                  return (
                    <View style={s.product} key={p.id}>
                      <View style={s.row}>
                        <Picture uri={p.image} title={p.name} id={id + '-photo'} />
                        <View style={s.flex}>
                          <Txt style={s.name}>{keepUnits(p.name)}</Txt>
                          <Txt style={s.small}>{p.store}</Txt>
                        </View>
                      </View>
                      <View style={s.wrap}>
                        <Txt w="bold" style={s.name}>
                          {formatPln(design.priceOverrides?.[p.id] ?? good?.price ?? p.price!)} / {p.unit}
                        </Txt>
                        {p.url && (
                          <TouchableOpacity
                            accessibilityRole="link"
                            onPress={() => void Linking.openURL(p.url!)}
                          >
                            <Txt w="semibold" style={s.link}>
                              Produkt ↗
                            </Txt>
                          </TouchableOpacity>
                        )}
                      </View>
                      {good && !owned && (
                        <Txt w="semibold" style={[s.small, { color: green }]}>
                          W zakupach · {good.quantity} {p.unit}
                        </Txt>
                      )}
                      <View style={s.wrap}>
                        {!owned && (
                          <Action
                            label={good ? 'Usuń 1' : 'Dodaj'}
                            id={id + '-add'}
                            active={!good}
                            press={() =>
                              dispatch({
                                type: 'setGood',
                                good: { ...(good ?? p), quantity: good ? good.quantity - 1 : 1 },
                              })
                            }
                          />
                        )}
                        <Action
                          label={owned ? 'Mam już ✓' : 'Mam już'}
                          id={id + '-owned'}
                          active={owned}
                          press={() => dispatch({ type: 'toggleItemOwned', id: p.id })}
                        />
                      </View>
                    </View>
                  );
                })}
              </>
            )}
          </View>
        ))}
        <Txt style={s.small}>
          To propozycje do tego projektu. Inne modele znajdziesz w wyszukiwarce produktów. Ceny bez dostawy.
        </Txt>
      </ScrollView>
    </>
  );
}
const s = StyleSheet.create({
  overlay: {
    flex: 1,
    paddingHorizontal: 8,
    backgroundColor: 'rgba(15,23,42,.57)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modal: {
    width: '100%',
    maxWidth: 540,
    maxHeight: '100%',
    flexShrink: 1,
    backgroundColor: C.surface,
    borderRadius: 18,
    overflow: 'hidden',
    paddingTop: 6,
  },
  close: { height: 44, width: 44, alignItems: 'center', justifyContent: 'center' },
  body: { flexShrink: 1, backgroundColor: C.background },
  list: { padding: 14, gap: 10 },
  summary: { padding: 12, borderRadius: 12, backgroundColor: C.surfaceAlt, gap: 6 },
  box: {
    borderWidth: 1,
    borderRadius: 12,
    borderColor: C.border,
    padding: 12,
    backgroundColor: C.surface,
    gap: 7,
  },
  chosen: { backgroundColor: C.primaryBg, borderColor: C.primary },
  name: { fontSize: 14, lineHeight: 20, color: C.text },
  heading: { fontSize: 18, lineHeight: 24, color: C.text },
  link: { fontSize: 13, lineHeight: 20, color: C.primaryDark, paddingVertical: 4 },
  white: { fontSize: 15, color: C.white, textAlign: 'center' },
  small: { fontSize: 13, lineHeight: 18, color: C.textSecondary },
  flex: { flex: 1, minWidth: 0, gap: 2 },
  stack: { gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  wrap: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  product: { paddingTop: 10, gap: 6, borderTopWidth: 1, borderTopColor: C.border },
  launch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: C.background,
    borderRadius: 12,
    minHeight: 48,
  },
  input: {
    minHeight: 46,
    backgroundColor: C.white,
    borderRadius: 10,
    paddingHorizontal: 10,
    fontSize: 16,
    color: C.text,
    borderWidth: 1,
    borderColor: C.border,
  },
  bottom: { padding: 12, gap: 6, borderTopWidth: 1, borderTopColor: C.border },
  apply: {
    backgroundColor: C.primary,
    borderRadius: 12,
    padding: 12,
    minHeight: 46,
    justifyContent: 'center',
  },
});
