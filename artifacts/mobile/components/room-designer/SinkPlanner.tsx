import React, { useMemo, useRef, useState } from 'react';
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
import { TapPicker, TapSummary } from './TapPicker';
import { useDestination } from './DeliveryDestination';
import { parseTapPrice, tapPrice } from '@/features/room-designer/kitchen-tap-selection';
import { previewKitchenTapOrder } from '@/features/room-designer/tap-order-preview';
import { kitchenTap } from '@/features/room-designer/tap-products';
import { tapClearance } from '@/features/room-designer/tap-fit';
import { SinkSymbol } from './SinkSymbol';
import Svg, { Line, Rect, Text as Label } from 'react-native-svg';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import type { RoomDesign } from '@/types/room-designer';
import type { EditorAction } from '@/features/room-designer/reducer';
import { parseDecimal } from '@/features/room-designer/products';
import { formatPln } from '@/features/room-designer/room-cost';
import { stores, type Store } from '@/features/room-designer/store-finishes';
import {
  sinkKey,
  sinkProduct,
  sinkDims,
  sinkNumber,
  sinkExtras,
  searchSinks,
  type SinkCard,
} from '@/features/room-designer/sink-products';
import { sinkFit, sinkSupport, type FittedSink } from '@/features/room-designer/sink-layout';
import { sinkBases, newSinkBases, sinkRowOptions, type SinkBase } from '@/features/room-designer/sink-bases';
import { Action, Picture } from './ShopSearch';

export type SinkRequest = { id?: string; shopKey?: string; tapKey?: string };
type Props = { design: RoomDesign; request: SinkRequest; save: (a: EditorAction) => void; close: () => void };
type Side = FittedSink['side'];
const shopList: Store[] = ['merkurymarket', 'castorama', 'leroymerlin', 'bricomarche'];
const minimum = (c: SinkCard) =>
  c.minCm ? 'Szafka od ' + sinkNumber(c.minCm) + ' cm' : 'Minimum szafki do sprawdzenia';
const formatPrice = (v?: number, kit?: boolean) =>
  v == null ? 'Brak ceny' : formatPln(v) + (kit ? ' / kpl.' : '');
const depthFor = (base?: SinkBase) =>
  String(
    base?.item.fittedSink?.topDepthCm ?? Math.max(60, Math.ceil((base?.item.depthM ?? 0) * 100 - 1e-6))
  ).replace('.', ',');
function Diagram({
  card,
  tapKey,
  depth,
  base,
  side,
  valid,
}: {
  card: SinkCard;
  tapKey?: string;
  depth: number;
  base: SinkBase;
  side: Side;
  valid: boolean;
}) {
  const w = base.item.widthM * 100;
  const width = Math.max(w, card.widthCm);
  const height = Math.max(depth, card.depthCm);
  const scale = Math.min(300 / width, 140 / height);
  const W = width * scale,
    H = height * scale;
  const x = width > w ? (side === 'left' ? 0 : W - card.widthCm * scale) : (W - card.widthCm * scale) / 2;
  const sW = card.widthCm * scale;
  const marker = valid ? '#166534' : '#B91C1C';
  return (
    <View style={s.diagram}>
      <Svg width="100%" height={169} viewBox={'0 0 340 ' + (H + 46)}>
        <Rect
          x={(340 - W) / 2}
          y={7 + (H - depth * scale) / 2}
          width={W}
          height={depth * scale}
          fill="#E5D2B7"
          rx={4}
        />
        <SinkSymbol
          tapKey={tapKey}
          card={card}
          baseWidthM={base.item.widthM}
          side={side}
          x={x + (340 - W + sW) / 2}
          y={7 + H / 2}
          scale={scale * 100}
          stroke={marker}
          emphasis
        />
        <Line
          x1={(340 - W) / 2 + (side === 'left' ? W - w * scale : 0)}
          x2={(340 - W) / 2 + (side === 'left' ? W : w * scale)}
          y1={H + 13}
          y2={H + 13}
          stroke={marker}
          strokeWidth={3}
        />
        <Label x={170} y={H + 36} fontSize={15} textAnchor="middle" fill="#192534">
          Szafka {sinkNumber(w)} cm
        </Label>
      </Svg>
      <Txt style={s.small}>Widok z góry · linia oznacza szerokość szafki. Kształt komory poglądowy.</Txt>
    </View>
  );
}
export function SinkPlanner({ design, request, close, save }: Props) {
  const current = useMemo(() => sinkBases(design), [design]);
  const sets = useMemo(() => sinkRowOptions(design), [design]);
  const choices = useMemo(() => newSinkBases(design), [design]);
  const origin = current.find((c) => c.key === request.id) ?? (current.length === 1 ? current[0] : undefined);
  const [base, setBase] = useState(origin);
  const [pickBase, setPickBase] = useState(!origin);
  const [key, select] = useState(request.shopKey ?? origin?.item.fittedSink?.shopKey);
  const [tapKey, setTapKey] = useState(request.tapKey ?? origin?.item.fittedSink?.tapKey);
  const oldHeight = (b?: SinkBase) =>
    b?.item.fittedSink?.tapHeightMm ? sinkNumber(b.item.fittedSink.tapHeightMm / 10) : '';
  const [tapHeight, editHeight] = useState(
    request.tapKey && request.tapKey !== origin?.item.fittedSink?.tapKey ? '' : oldHeight(origin)
  );
  const [browsingTaps, showTaps] = useState(false);
  const [unit, setUnit] = useState('');
  const delivery = useDestination();
  const [side, setSide] = useState<Side>(origin?.item.fittedSink?.side ?? 'right');
  const [input, edit] = useState(depthFor(origin));
  const depth = parseDecimal(input, 25, 150) ?? 0;
  const [query, search] = useState('');
  const [store, setStore] = useState<Store>();
  const [priced, onlyPrice] = useState(false);
  const [limit, filter] = useState(true);
  const [page, show] = useState(12);
  const insets = useSafeAreaInsets();
  const ref = useRef<ScrollView>(null);
  const top = () => ref.current?.scrollTo({ y: 0, animated: false });
  const picked = sinkProduct(key);
  const room = useMemo(() => base?.room ?? design, [design, base]);
  const support = useMemo(() => base && sinkSupport(room, base.item), [room, base]);
  const fit = base && picked ? sinkFit(room, base.item, picked, depth, side, support) : undefined;
  const price = (c: SinkCard) =>
    design.priceOverrides?.[sinkKey(c)] ?? design.goods?.find((g) => g.id === sinkKey(c))?.price ?? c.value;
  const owned = (c: SinkCard) => design.ownedItemIds?.includes(sinkKey(c));
  const options = useMemo(() => {
    if (!base || picked || pickBase) return [];
    return searchSinks(query, store)
      .map((c) => {
        const a = sinkFit(room, base.item, c, depth, 'right', support);
        const b = a.extra && c.drainer && !a.valid ? sinkFit(room, base.item, c, depth, 'left', support) : a;
        const value = price(c);
        return { c, info: b, side: b === a ? ('right' as const) : ('left' as const), value };
      })
      .filter((v) => (!limit || v.info.valid) && (!priced || v.value != null))
      .sort(
        (a, b) =>
          Number(b.info.valid) - Number(a.info.valid) ||
          Number(!!b.c.minCm) - Number(!!a.c.minCm) ||
          (a.value ?? Infinity) - (b.value ?? Infinity) ||
          a.c.name.localeCompare(b.c.name, 'pl')
      );
  }, [room, base, picked, pickBase, query, store, limit, depth, support, priced, design]);
  // Only a new selection travels to a different cabinet. Fittings already on
  // the plan remain on their own base and must not be added a second time.
  const saved = base?.item.fittedSink;
  const pendingSink = picked && (key !== saved?.shopKey || key === request.shopKey);
  const pendingTap = tapKey && (tapKey !== saved?.tapKey || tapKey === request.tapKey);
  const chooseBase = (b: SinkBase) => {
    setPickBase(false);
    top();
    if (b.key === base?.key) return;
    setBase(b);
    edit(depthFor(b));
    setSide(b.item.fittedSink?.side ?? 'right');
    if (!pendingSink) {
      select(b.item.fittedSink?.shopKey);
      search('');
    }
    if (!pendingTap) {
      setTapKey(b.item.fittedSink?.tapKey);
      setUnit('');
    }
    if (!pendingTap || (tapKey === b.item.fittedSink?.tapKey && !tapHeight)) editHeight(oldHeight(b));
  };
  const changeCard = () => {
    select(undefined);
    top();
  };
  const back = () => {
    if (browsingTaps) {
      showTaps(false);
      top();
      return;
    }
    if (pickBase) {
      if (base) setPickBase(false);
      else close();
    } else if (picked) changeCard();
    else setPickBase(true);
    top();
  };
  const baseTile = (b: SinkBase) => (
    <View key={b.key} style={s.card}>
      <View style={s.row}>
        <Picture id={'sink-base-photo-' + b.key} uri={b.item.model?.image} title={b.item.name} />
        <View style={s.grow}>
          <Txt w="semibold" style={s.name}>
            {b.description ?? b.item.model?.name ?? b.item.name}
          </Txt>
          <Txt style={s.small}>
            Szer. {sinkNumber(b.item.widthM * 100)} cm · {b.location}
          </Txt>
          {b.create && (
            <Txt style={s.small}>
              {b.owned ? 'Mam już' : formatPrice(b.price)} ·{' '}
              {b.custom ? 'Twoja cena' : stores[b.store as Store]}
            </Txt>
          )}
          {b.item.fittedSink && <Txt style={s.small}>{sinkProduct(b.item.fittedSink.shopKey)?.name}</Txt>}
          {b.item.fittedSink?.tapKey && (
            <Txt style={s.small}>{kitchenTap(b.item.fittedSink.tapKey)?.name}</Txt>
          )}
        </View>
      </View>
      {b.depths && <Txt style={s.small}>Głębokość szafek · {b.depths} cm</Txt>}
      {!!b.warning && <Txt style={s.warn}>{b.warning}</Txt>}
      <Action
        id={'sink-base-' + b.key}
        label={
          b.description ? 'Wybierz cały rząd' : b.create ? 'Wybierz nową szafkę' : 'Wybierz szafkę z planu'
        }
        press={() => chooseBase(b)}
      />
    </View>
  );
  const data = (c: SinkCard) => (
    <>
      <View style={s.row}>
        <Picture id={'sink-pic-' + c.sku} uri={c.image} title={c.name} />
        <View style={s.grow}>
          <Txt w="semibold" style={s.name}>
            {c.name}
          </Txt>
          <Txt style={s.small}>
            {sinkDims(c)} · {minimum(c)}
          </Txt>
        </View>
      </View>
      <View style={s.wrap}>
        <Txt w="bold" style={s.price}>
          {owned(c) ? 'Mam już' : formatPrice(price(c), c.kit)}
        </Txt>
        <TouchableOpacity accessibilityRole="link" onPress={() => void Linking.openURL(c.sourceUrl)}>
          <Txt w="semibold" style={s.link}>
            {stores[c.store]} ↗
          </Txt>
        </TouchableOpacity>
      </View>
      {price(c) != null && !owned(c) && (
        <Txt style={s.small}>
          {design.priceOverrides?.[sinkKey(c)] != null || price(c) !== c.value
            ? 'Twoja cena'
            : 'Cena z dnia ' + c.fetchedAt.split('-').reverse().join('.')}
        </Txt>
      )}
      {!!sinkExtras(c) && <Txt style={s.small}>{sinkExtras(c)}</Txt>}
    </>
  );
  const topInput = (
    <View style={s.row}>
      <Txt style={[s.name, s.grow]}>Głębokość blatu (cm)</Txt>
      <TextInput
        testID="sink-depth"
        accessibilityLabel="Głębokość blatu w cm"
        value={input}
        onChangeText={edit}
        keyboardType="decimal-pad"
        style={[s.input, { width: 85 }]}
      />
    </View>
  );
  const item = base?.item;
  const tap = kitchenTap(tapKey);
  const tapHeightMm =
    tap && !tap.heightMm && /^\d{1,2}([,.]\d)?$/.test(tapHeight.trim())
      ? Math.round(Number(tapHeight.replace(',', '.')) * 10)
      : undefined;
  const tapDraft = tap ? { tapKey, ...(tapHeightMm ? { tapHeightMm } : {}) } : {};
  const tapResult =
    base && picked && tap ? tapClearance(room, base.item, picked, depth, side, tapDraft) : undefined;
  const ownPrice = tap && tapKey && !design.ownedItemIds?.includes(tapKey) ? parseTapPrice(unit) : undefined;
  const badPrice = Number.isNaN(ownPrice);
  const issue =
    fit?.problem ??
    tapResult?.problem ??
    (badPrice ? 'Podaj cenę większą od zera, np. 79,90 zł.' : undefined);
  const extra = tap ? (ownPrice ?? tapPrice(design, tap)) : 0;
  const order =
    !browsingTaps && !pickBase && !issue && tap && picked && item && delivery.destination
      ? previewKitchenTapOrder(
          room,
          item.id,
          { shopKey: sinkKey(picked), topDepthCm: depth, side, ...tapDraft },
          ownPrice,
          delivery.destination
        )
      : undefined;
  const subtotal =
    base &&
    picked &&
    (!base.create || base.price != null) &&
    (owned(picked) || price(picked) != null) &&
    extra != null
      ? (base.create ? (base.price ?? 0) : 0) + (owned(picked) ? 0 : (price(picked) ?? 0)) + extra
      : undefined;
  function chooseTap(id?: string) {
    if (id !== tapKey) {
      setUnit('');
      editHeight(id && id === item?.fittedSink?.tapKey ? oldHeight(base) : '');
    }
    setTapKey(id);
    showTaps(false);
    top();
  }
  const hasOld = !!item?.fittedSink;
  return (
    <Modal transparent visible onRequestClose={back} animationType="fade">
      <KeyboardAvoidingView
        style={[s.backdrop, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 8 }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={s.modal} accessibilityViewIsModal>
          <View style={[s.row, { paddingHorizontal: 6 }]}>
            {(!pickBase || base) && (
              <TouchableOpacity
                accessibilityRole="button"
                testID="sink-back"
                accessibilityLabel="Wstecz"
                style={s.icon}
                onPress={back}
              >
                <Feather name="chevron-left" size={20} color={C.text} />
              </TouchableOpacity>
            )}
            <Txt w="bold" style={[s.header, s.grow, { paddingLeft: pickBase && !base ? 8 : 0 }]}>
              {browsingTaps
                ? 'Wybierz baterię'
                : pickBase
                  ? 'Szafka pod zlew'
                  : picked
                    ? 'Zlew na blacie'
                    : 'Wybierz zlew'}
            </Txt>
            <TouchableOpacity
              testID="sink-close"
              accessibilityRole="button"
              accessibilityLabel="Zamknij wybór zlewu"
              style={s.icon}
              onPress={close}
            >
              <Feather name="x" size={20} color={C.text} />
            </TouchableOpacity>
          </View>
          {!browsingTaps && !pickBase && base && (
            <TouchableOpacity
              testID="sink-change-base"
              style={s.selected}
              onPress={() => {
                setPickBase(true);
                top();
              }}
            >
              <Txt w="semibold" style={[s.link, s.grow]}>
                {base.description ? 'Pod zlew' : base.create ? 'Nowa szafka' : 'Na planie'} ·{' '}
                {sinkNumber(base.item.widthM * 100)} cm · {base.location}
              </Txt>
              <Txt w="semibold" style={s.link}>
                Zmień
              </Txt>
            </TouchableOpacity>
          )}
          <ScrollView
            ref={ref}
            style={s.body}
            contentContainerStyle={s.list}
            keyboardShouldPersistTaps="handled"
          >
            {tap && (pickBase ? pendingTap : !picked) && (
              <View style={s.card}>
                <Txt style={s.small}>Do wybranej baterii dobierz szafkę i zlew</Txt>
                <Txt w="semibold" style={s.name}>
                  {tap.name}
                </Txt>
                <Action id="tap-clear" label="Pomiń baterię" press={() => chooseTap()} />
              </View>
            )}
            {browsingTaps ? (
              <TapPicker
                design={design}
                choose={chooseTap}
                selected={tapKey}
                delivery={delivery}
                fits={(t) => {
                  if (!base || !picked || !depth) return false;
                  const check = tapClearance(room, base.item, picked, depth, side, { tapKey: sinkKey(t) });
                  return !!check && !check.problem;
                }}
              />
            ) : pickBase || !base ? (
              <>
                {saved && (
                  <Txt style={s.small}>
                    Zamontowany zestaw zostanie w swojej szafce. Wybierz inną, aby edytować jej wyposażenie.
                  </Txt>
                )}
                {picked && pendingSink && (
                  <View style={s.card}>
                    <Txt style={s.small}>Wybrany zlew</Txt>
                    <Txt w="semibold" style={s.name}>
                      {picked.name}
                    </Txt>
                    <Txt style={s.small}>
                      {sinkDims(picked)} · {minimum(picked)}
                    </Txt>
                  </View>
                )}
                {!!current.length && (
                  <Txt w="bold" style={s.name}>
                    Na planie
                  </Txt>
                )}
                {current.map(baseTile)}
                {!!sets.length && (
                  <>
                    <Txt w="bold" style={s.name}>
                      Zastąp przykładową zabudowę
                    </Txt>
                    <Txt style={s.small}>
                      Szafka pod zlew i pasujące szafki obok. Cena za cały rząd bez zlewu, blatu i AGD.
                    </Txt>
                    {sets.map(baseTile)}
                  </>
                )}
                <Txt w="bold" style={s.name}>
                  Dodaj szafkę ze sklepu
                </Txt>
                <Txt style={s.small}>
                  Proponujemy miejsce przy wolnej ścianie. Po zapisie możesz przesunąć całość na planie. W
                  kreatorze zabudowy wyszukaj „pod zlew”, aby włączyć szafkę do rzędu.
                </Txt>
                {choices.map(baseTile)}
                {!choices.length && (
                  <Txt style={s.bad}>
                    Brak miejsca na nową szafkę. Zmień układ lub zamień jedną z dolnych szafek w zabudowie.
                  </Txt>
                )}
              </>
            ) : picked && fit ? (
              <>
                <TapSummary
                  design={design}
                  result={tapResult}
                  destination={delivery.destination}
                  order={order}
                  unit={unit}
                  setUnit={setUnit}
                  height={tapHeight}
                  edit={editHeight}
                  included={!!picked.tap}
                  fromList={
                    !!tapKey &&
                    tapKey !== item?.fittedSink?.tapKey &&
                    !!design.goods?.some((g) => g.id === tapKey)
                  }
                  browse={() => {
                    showTaps(true);
                    top();
                  }}
                  remove={() => chooseTap()}
                />
                <View style={s.card}>
                  {data(picked)}
                  {topInput}
                  {fit.extra > 0 && picked.drainer && (
                    <View style={s.wrap}>
                      {(['left', 'right'] as const).map((v) => (
                        <Action
                          key={v}
                          id={'sink-' + v}
                          active={side === v}
                          label={v === 'left' ? 'Ociekacz w lewo' : 'Ociekacz w prawo'}
                          press={() => setSide(v)}
                        />
                      ))}
                    </View>
                  )}
                  {!!depth && (
                    <Diagram
                      base={base}
                      tapKey={tapKey}
                      depth={depth}
                      side={side}
                      card={picked}
                      valid={!issue}
                    />
                  )}
                  <Txt w="semibold" style={s.name}>
                    {base.item.model?.name ?? base.item.name}
                  </Txt>
                  {base.description ? (
                    <>
                      <Txt w="semibold" style={s.name}>
                        {base.description} · {formatPrice(base.price)}
                      </Txt>
                      {base.parts?.map((name, i) => (
                        <Txt key={i} style={s.small}>
                          {i + 1}. {name}
                        </Txt>
                      ))}
                      <Txt style={s.warn}>
                        Zastąpisz przykładową zabudowę. Płytę grzewczą i blat zaplanuj osobno.
                      </Txt>
                    </>
                  ) : (
                    base.create && (
                      <Txt style={s.small}>
                        Dodatkowa szafka · {base.owned ? 'Mam już' : formatPrice(base.price)}
                      </Txt>
                    )
                  )}
                  {!!base.warning && <Txt style={s.warn}>{base.warning}</Txt>}
                  {fit.valid && (
                    <Txt w="semibold" style={s.name} testID="sink-worktop">
                      Blat nad rzędem · {fit.top}
                    </Txt>
                  )}
                  {fit.valid && (
                    <Txt w="semibold" style={s.good}>
                      Mieści się w podanym obrysie · zapas głębokości {sinkNumber(depth - picked.depthCm)} cm
                    </Txt>
                  )}
                  {!!fit.warning && <Txt style={s.warn}>{fit.warning}</Txt>}
                  <Txt style={s.small}>
                    Sprawdź szablon wycięcia, miejsce na syfon i baterię. Cena nie obejmuje blatu i montażu.
                  </Txt>
                  {design.goods?.some((g) => g.id === key) && key !== item?.fittedSink?.shopKey && (
                    <Txt style={s.good}>Przeniesiemy jedną sztukę z listy na plan.</Txt>
                  )}
                  {hasOld && key !== item?.fittedSink?.shopKey && (
                    <Txt style={s.warn}>Zmienisz zlew na tej szafce.</Txt>
                  )}
                  <Action id="sink-swap" label="Wybierz inny zlew" press={changeCard} />
                  {hasOld && (
                    <Action
                      id="sink-remove"
                      label="Usuń zlew i zostaw szafkę"
                      press={() => save({ type: 'fitSink', id: base.item.id })}
                    />
                  )}
                </View>
              </>
            ) : (
              <>
                {topInput}
                {!depth && <Txt style={s.bad}>Podaj głębokość od 25 do 150 cm.</Txt>}
                <TextInput
                  value={query}
                  testID="sink-search"
                  style={s.input}
                  accessibilityLabel="Szukaj zlewu"
                  placeholder="Np. czarny zlew, model lub kod"
                  placeholderTextColor={C.textMuted}
                  onChangeText={(v) => {
                    search(v);
                    show(12);
                  }}
                />
                <View style={s.wrap}>
                  <Action
                    label="Wszystkie"
                    active={!store}
                    press={() => {
                      setStore(undefined);
                      show(12);
                    }}
                  />
                  {shopList.map((k) => (
                    <Action
                      id={'sink-shop-' + k}
                      key={k}
                      label={stores[k]}
                      active={k === store}
                      press={() => {
                        setStore(store === k ? undefined : k);
                        show(12);
                      }}
                    />
                  ))}
                </View>
                <View style={s.wrap}>
                  <Action id="sink-fitting" label="W obrysie" active={limit} press={() => filter(!limit)} />
                  <Action
                    id="sink-with-price"
                    label="Z ceną"
                    active={priced}
                    press={() => onlyPrice(!priced)}
                  />
                </View>
                <Txt style={s.small} testID="sink-count">
                  Wyniki · {options.length}. Najpierw modele z podanym minimum szafki, od najtańszych.
                </Txt>
                {!options.length && (
                  <View style={s.card}>
                    <Txt style={s.name}>Brak modeli dla tych ustawień</Txt>
                    <Action
                      label="Pokaż również niedopasowane"
                      press={() => {
                        filter(false);
                        onlyPrice(false);
                        setStore(undefined);
                        search('');
                      }}
                    />
                  </View>
                )}
                {options.slice(0, page).map(({ c, info, side: which }) => (
                  <View key={sinkKey(c)} style={s.card}>
                    {data(c)}
                    {!!info.problem && <Txt style={s.bad}>{info.problem}</Txt>}
                    <Action
                      id={'sink-pick-' + c.sku}
                      label={info.valid ? 'Przymierz do szafki' : 'Sprawdź wymiary'}
                      press={() => {
                        select(sinkKey(c));
                        setSide(which);
                        top();
                      }}
                    />
                  </View>
                ))}
                {options.length > page && <Action label="Więcej zlewów" press={() => show(page + 12)} />}
              </>
            )}
          </ScrollView>
          {!browsingTaps && !pickBase && picked && base && fit && (
            <View style={s.footer}>
              {issue ? (
                <Txt testID="sink-issue" w="semibold" style={s.bad}>
                  {issue}
                </Txt>
              ) : (
                <Txt testID="sink-total" w="semibold" style={s.name}>
                  {base.description ? 'Rząd i zlew' : base.create ? 'Szafka i zlew' : 'Zlew'}
                  {tap ? ' + bateria' : ''} · {subtotal == null ? 'brak pełnej ceny' : formatPln(subtotal)}
                  {tap && delivery.destination && subtotal != null ? ' bez dostawy' : ''}
                </Txt>
              )}
              <TouchableOpacity
                accessibilityRole="button"
                testID="sink-save"
                disabled={!!issue}
                accessibilityState={{ disabled: !!issue }}
                style={[s.submit, !!issue && { backgroundColor: C.textMuted }]}
                onPress={() =>
                  save({
                    type: 'fitSink',
                    id: base.item.id,
                    create: base.create,
                    tapPrice: ownPrice,
                    spec: { shopKey: sinkKey(picked), topDepthCm: depth, side, ...tapDraft },
                  })
                }
              >
                <Txt w="bold" style={s.white}>
                  {issue
                    ? badPrice
                      ? 'Sprawdź cenę'
                      : 'Sprawdź wymiary'
                    : base.description
                      ? 'Zastąp zabudowę'
                      : base.create
                        ? 'Wstaw szafkę ze zlewem'
                        : hasOld
                          ? 'Zapisz zmiany'
                          : 'Wstaw zlew'}
                </Txt>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
const s = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    backgroundColor: 'rgba(15,23,42,.56)',
  },
  modal: {
    width: '100%',
    maxWidth: 552,
    maxHeight: '100%',
    flexShrink: 1,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: C.surface,
    paddingTop: 6,
  },
  grow: { flex: 1, minWidth: 0, gap: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  wrap: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 7 },
  icon: {
    height: 42,
    width: 42,
    backgroundColor: C.background,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: { fontSize: 18, lineHeight: 24, color: C.text },
  name: { fontSize: 14, lineHeight: 20, color: C.text },
  price: { fontSize: 16, lineHeight: 21, color: C.text },
  small: { fontSize: 13, lineHeight: 18, color: C.textSecondary },
  link: { fontSize: 14, lineHeight: 19, color: C.primary },
  selected: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  body: { flexShrink: 1, backgroundColor: C.background },
  list: { gap: 10, padding: 12 },
  card: {
    borderRadius: 13,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.surface,
    gap: 9,
    padding: 12,
  },
  input: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    minHeight: 44,
    color: C.text,
    fontSize: 15,
  },
  diagram: { alignItems: 'center', gap: 3 },
  good: { color: '#166534', fontSize: 14, lineHeight: 20 },
  bad: { color: '#B91C1C', fontSize: 14, lineHeight: 20 },
  warn: { color: '#92400E', fontSize: 14, lineHeight: 20 },
  footer: { padding: 12, borderTopWidth: 1, borderTopColor: C.border, gap: 8 },
  submit: {
    minHeight: 45,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: C.primary,
    borderRadius: 12,
    paddingHorizontal: 8,
  },
  white: { fontSize: 15, color: '#FFFFFF', textAlign: 'center' },
});
