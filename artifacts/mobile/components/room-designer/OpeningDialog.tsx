import React, { useState, useMemo } from 'react';
import {
  Modal,
  KeyboardAvoidingView,
  Platform,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Linking,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Rect, Path, Line } from 'react-native-svg';
import { Feather } from '@expo/vector-icons';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';
import type { RoomDesign, RoomOpening, OpeningKind } from '@/types/room-designer';
import { type EditorAction } from '@/features/room-designer/reducer';
import { createOpening } from '@/features/room-designer/factory';
import { clampOpening, wallLength } from '@/features/room-designer/geometry';
import { WALL_IDS, WALL_LABELS_PL } from '@/features/room-designer/walls';
import { stores, type Store } from '@/features/room-designer/store-finishes';
import { formatPln } from '@/features/room-designer/room-cost';
import {
  openingKey,
  openingPrice,
  openingError,
  openingFit,
  openingProduct,
  findOpenings,
  hingesFor,
  productTone,
  sizeLabel,
  sizeCm,
  swingConflicts,
  passageConflicts,
  type OpeningProduct,
} from '@/features/room-designer/opening-products';
import { Action, Picture } from './ShopSearch';

const row = { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8 };
const wrap = { ...row, flexWrap: 'wrap' as const };
const body = { fontSize: 13, lineHeight: 18, color: Colors.textSecondary };
const title = { fontSize: 15, lineHeight: 20, color: Colors.text };
const input = {
  minHeight: 44,
  color: Colors.text,
  fontSize: 15,
  paddingHorizontal: 10,
  borderWidth: 1,
  borderRadius: 10,
  borderColor: Colors.border,
  backgroundColor: '#fff',
};
const card = { padding: 12, borderWidth: 1, borderColor: Colors.border, borderRadius: 14, gap: 8 };
const name = (o: RoomOpening) => (o.kind === 'door' ? 'Drzwi' : 'Okno') + ' · ' + WALL_LABELS_PL[o.wall];
const dimensions = (o: RoomOpening) => sizeLabel(o.widthM * 1000, o.heightM * 1000);
const warning = { ...body, color: '#92400E' };
const parse = (s: string) =>
  /^\d{1,4}([.,]\d)?$/.test(s.trim()) ? Math.round(Number(s.trim().replace(',', '.')) * 10) / 1000 : NaN;
const fields = (o: RoomOpening) => ({
  widthM: sizeCm(o.widthM * 1000),
  heightM: sizeCm(o.heightM * 1000),
  offsetM: sizeCm(o.offsetM * 1000),
  sillM: sizeCm(o.sillM * 1000),
});
export type OpeningDraft = { opening: RoomOpening; create: boolean; initial?: OpeningProduct };

function newSlot(design: RoomDesign, kind: OpeningKind) {
  const original = createOpening(kind, kind === 'door' ? 'south' : 'north', 0.15);
  for (const wall of [...new Set([original.wall, ...WALL_IDS])]) {
    const offsets = [
      0.15,
      ...design.openings.filter((o) => o.wall === wall).map((o) => o.offsetM + o.widthM + 0.1),
    ];
    for (const offsetM of offsets) {
      const opening = clampOpening(design, { ...original, wall, offsetM });
      if (!openingError(design, opening)) return { opening, create: true };
    }
  }
  return { opening: clampOpening(design, original), create: true };
}

export function pickOpening(design: RoomDesign, key: string): OpeningDraft | undefined {
  const initial = openingProduct(key);
  if (!initial) return;
  const existing =
    design.openings.find((o) => o.kind === initial.kind && !o.shopKey) ??
    design.openings.find((o) => o.kind === initial.kind);
  return { ...(existing ? { opening: existing, create: false } : newSlot(design, initial.kind)), initial };
}

export function OpeningList({
  design,
  selected,
  edit,
}: {
  design: RoomDesign;
  selected?: string;
  edit: (d: OpeningDraft) => void;
}) {
  return (
    <View style={{ gap: 10 }}>
      <Txt w="bold" style={{ ...title, fontSize: 17 }}>
        Drzwi i okna
      </Txt>
      <Txt style={body}>Wybierz otwór, żeby podać wymiary lub dobrać model ze sklepu.</Txt>
      {design.openings.map((o, i) => {
        const model = openingProduct(o.shopKey, o.kind);
        const fit = openingFit(o, model);
        const blocked = !!swingConflicts(design, o).length;
        const obstruction = !blocked && passageConflicts(design, o).length > 0;
        const bad = openingError(design, o);
        return (
          <TouchableOpacity
            key={o.id}
            testID={'opening-' + o.kind + '-' + i}
            accessibilityRole="button"
            onPress={() => edit({ opening: o, create: false })}
            style={{ ...card, borderColor: o.id === selected ? Colors.primary : Colors.border }}
          >
            <View style={row}>
              <Feather name={o.kind === 'door' ? 'log-in' : 'grid'} size={21} color={Colors.primary} />
              <View style={{ flex: 1, gap: 3 }}>
                <Txt w="semibold" style={title}>
                  {name(o)}
                </Txt>
                <Txt style={body}>
                  {dimensions(o)} · {sizeCm(o.offsetM * 1000)} cm od rogu
                </Txt>
              </View>
              <Feather name="chevron-right" size={20} color={Colors.textSecondary} />
            </View>
            {model && (
              <Txt w="semibold" style={body}>
                {model.name} · {stores[model.store]}
              </Txt>
            )}
            {bad && <Txt style={warning}>{bad}</Txt>}
            {fit?.problem && <Txt style={warning}>{fit.note}</Txt>}
            {obstruction && <Txt style={warning}>Mebel przy wejściu. Sprawdź przejście.</Txt>}
            {blocked && <Txt style={warning}>Meble w zasięgu drzwi. Zmień ustawienie na planie.</Txt>}
          </TouchableOpacity>
        );
      })}
      <View style={wrap}>
        <Action label="+ Drzwi" id="new-door" press={() => edit(newSlot(design, 'door'))} />
        <Action label="+ Okno" id="new-window" press={() => edit(newSlot(design, 'window'))} />
      </View>
    </View>
  );
}

function Sheet({ design, o }: { design: RoomDesign; o: RoomOpening }) {
  const w = wallLength(design, o.wall),
    h = design.heightM;
  const model = openingProduct(o.shopKey, o.kind);
  const color = productTone(model) ?? (o.kind === 'door' ? '#B88654' : '#5A92B4');
  const viewW = w * 100,
    viewH = h * 100;
  const left = o.offsetM * 100,
    top = (h - o.heightM - o.sillM) * 100;
  const width = o.widthM * 100,
    height = o.heightM * 100;
  const window = o.kind === 'window';
  const reversed = o.wall === 'south' || o.wall === 'west';
  const handleOnRightFromInside = o.swing === 'out' ? o.hinges === 'right' : o.hinges !== 'right';
  const knobRight = reversed ? !handleOnRightFromInside : handleOnRightFromInside;
  const tip = o.wall === 'north' || o.wall === 'south' ? 'od lewej' : 'od góry planu';
  return (
    <View
      testID="opening-elevation"
      style={{ gap: 6, backgroundColor: '#F3F6F9', borderRadius: 14, padding: 10 }}
    >
      <Txt w="semibold" style={{ ...body, textAlign: 'center' }}>
        {WALL_LABELS_PL[o.wall]} · {sizeLabel(viewW * 10, viewH * 10)}
      </Txt>
      <Svg
        viewBox={[-3, -3, viewW + 6, viewH + 6].join(' ')}
        width="100%"
        height={Math.min(168, Math.max(92, (260 * viewH) / viewW))}
      >
        <Rect width={viewW} height={viewH} stroke="#64748B" fill="white" strokeWidth={1.6} />
        {design.openings
          .filter((a) => a.wall === o.wall && a.id !== o.id)
          .map((a) => (
            <Rect
              key={a.id}
              x={a.offsetM * 100}
              y={(h - a.heightM - a.sillM) * 100}
              width={a.widthM * 100}
              height={a.heightM * 100}
              fill="#CBD5E1"
              stroke="#64748B"
            />
          ))}
        <Rect
          x={left}
          y={top}
          width={width}
          height={height}
          fill={color}
          stroke="#475569"
          strokeWidth={1.4}
        />
        {(window || model?.glass) && (
          <Rect
            x={left + 5}
            y={top + 5}
            width={width - 10}
            height={window ? height - 10 : height * 0.45}
            fill="#C5E5F8"
            stroke="#69869A"
            strokeWidth={1.5}
          />
        )}
        {window ? (
          <Path
            d={'M' + (left + width / 2) + ' ' + (top + 5) + 'v' + (height - 10)}
            stroke="#69869A"
            strokeWidth={1.5}
          />
        ) : (
          <Line
            x1={left + width * (knobRight ? 0.93 : 0.07)}
            x2={left + width * (knobRight ? 0.78 : 0.22)}
            y1={top + height * 0.51}
            y2={top + height * 0.51}
            stroke="#1E293B"
            strokeWidth={3.5}
          />
        )}
        <Rect
          x={left}
          y={top}
          width={width}
          height={height}
          stroke={Colors.primary}
          strokeWidth={2.2}
          fill="none"
        />
      </Svg>
      <Txt style={{ ...body, textAlign: 'center' }}>
        Otwór {dimensions(o)} · {sizeCm(o.offsetM * 1000)} cm {tip}
      </Txt>
    </View>
  );
}

function Product({
  p,
  design,
  selected,
  choose,
  opening,
}: {
  p: OpeningProduct;
  design: RoomDesign;
  selected?: boolean;
  choose?: () => void;
  opening?: RoomOpening;
}) {
  const key = openingKey(p);
  const price = openingPrice(design, p);
  const fit = opening && openingFit(opening, p);
  const edited = price !== p.value;
  return (
    <View style={{ ...card, borderColor: selected ? Colors.primary : Colors.border }}>
      <View style={{ ...row, alignItems: 'flex-start' }}>
        <Picture uri={p.image} title={p.name} id={'opening-photo-' + key} />
        <View style={{ flex: 1, gap: 3 }}>
          <Txt w="semibold" style={title}>
            {p.name}
          </Txt>
          <Txt style={body}>
            {stores[p.store]} · {p.fetchedAt.split('-').reverse().join('.')}
          </Txt>
          <Txt style={{ ...body, color: Colors.text }}>Produkt {sizeLabel(p.widthMm, p.heightMm)}</Txt>
          {(p.direction || p.detail) && (
            <Txt style={body}>{[p.direction, p.detail].filter(Boolean).join(' · ')}</Txt>
          )}
          <Txt w="bold" style={title}>
            {price == null ? 'Brak ceny' : formatPln(price) + ' / szt.'}
            {edited ? ' · Twoja cena' : ''}
          </Txt>
        </View>
      </View>
      {p.openingWidth && p.openingHeight ? (
        <Txt style={body}>Min. otwór montażowy {sizeLabel(p.openingWidth, p.openingHeight)}</Txt>
      ) : null}
      {fit?.problem && (
        <Txt style={warning} testID={'too-large-' + key}>
          {fit.note}
        </Txt>
      )}
      <View style={wrap}>
        {choose && <Action active id={'pick-' + key} press={choose} label="Wybierz model" />}
        <Action label="Karta sklepu" press={() => void Linking.openURL(p.sourceUrl).catch(() => {})} />
      </View>
    </View>
  );
}

function Picker({
  design,
  kind,
  opening,
  choose,
  selected,
}: {
  design: RoomDesign;
  kind: OpeningKind;
  opening?: RoomOpening;
  choose: (p: OpeningProduct) => void;
  selected?: string;
}) {
  const [query, search] = useState('');
  const [store, setStore] = useState<Store>();
  const [hand, setHand] = useState<RoomOpening['hinges']>();
  const [shown, show] = useState(12);
  const [priced, sort] = useState(false);
  const [dimensionsOnly, limit] = useState(false);
  const [onlyPriced, priceFilter] = useState(false);
  const list = useMemo(() => {
    const items = findOpenings(kind, query, store, hand).filter(
      (p) =>
        (!onlyPriced || openingPrice(design, p) != null) &&
        (!dimensionsOnly || !opening || !openingFit(opening, p)?.problem)
    );
    const price = (p: OpeningProduct) => openingPrice(design, p) ?? Infinity;
    return priced ? items.sort((a, b) => price(a) - price(b)) : items;
  }, [kind, query, store, hand, priced, design, opening, onlyPriced, dimensionsOnly]);
  return (
    <>
      <TextInput
        testID="joinery-query"
        accessibilityLabel="Szukaj modelu"
        placeholder={kind === 'door' ? 'Np. białe drzwi 80 lewe' : 'Nazwa okna, numer lub link'}
        placeholderTextColor={Colors.textMuted}
        autoCapitalize="none"
        style={input}
        value={query}
        onChangeText={(v) => {
          search(v);
          show(12);
        }}
      />
      <View style={wrap}>
        <Action
          label="Wszystkie"
          id="joinery-all"
          active={!store}
          press={() => {
            setStore(undefined);
            show(12);
          }}
        />
        {(Object.keys(stores) as Store[])
          .filter((s) => findOpenings(kind, '', s).length)
          .map((s) => (
            <Action
              key={s}
              id={'joinery-' + s}
              label={stores[s]}
              active={store === s}
              press={() => {
                setStore(s === store ? undefined : s);
                show(12);
              }}
            />
          ))}
      </View>
      <View style={wrap}>
        {kind === 'door' &&
          (['left', 'right'] as const).map((h) => (
            <Action
              key={h}
              id={'joinery-' + h}
              active={h === hand}
              label={h === 'left' ? 'Lewe' : 'Prawe'}
              press={() => {
                setHand(h === hand ? undefined : h);
                show(12);
              }}
            />
          ))}
        {opening && (
          <Action
            id="joinery-limit"
            label="Nie większe niż otwór"
            active={dimensionsOnly}
            press={() => {
              limit(!dimensionsOnly);
              show(12);
            }}
          />
        )}
        <Action
          id="joinery-priced"
          label="Tylko z ceną"
          active={onlyPriced}
          press={() => {
            priceFilter(!onlyPriced);
            show(12);
          }}
        />
        <Action id="joinery-sort" label="Od najtańszych" active={priced} press={() => sort(!priced)} />
      </View>
      {dimensionsOnly && opening && (
        <Txt style={body}>
          Porównujemy minimalny otwór podany przez sklep lub sam wymiar produktu. Sprawdź luz montażowy.
        </Txt>
      )}
      <Txt w="semibold" testID="model-count" style={body}>
        Modele · {list.length} · ceny bez dostawy
      </Txt>
      {!list.length && (
        <Action
          label="Wyczyść filtry"
          press={() => {
            setStore(undefined);
            setHand(undefined);
            search('');
            limit(false);
            priceFilter(false);
            show(12);
          }}
        />
      )}
      {list.slice(0, shown).map((p) => (
        <Product
          key={openingKey(p)}
          p={p}
          design={design}
          opening={opening}
          selected={selected === openingKey(p)}
          choose={() => choose(p)}
        />
      ))}
      {list.length > shown && (
        <Action id="joinery-more" label="Pokaż kolejne" press={() => show(shown + 12)} />
      )}
    </>
  );
}
export function OpeningDialog({
  design,
  draft,
  dispatch,
  close,
}: {
  design: RoomDesign;
  draft: OpeningDraft;
  dispatch: (action: EditorAction) => void;
  close: () => void;
}) {
  const safe = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const pad = width < 370 ? 12 : 16;
  const [slot, setSlot] = useState(draft);
  const [p, select] = useState(draft.initial ?? openingProduct(draft.opening.shopKey, draft.opening.kind));
  const [values, set] = useState(fields(slot.opening));
  const [picker, show] = useState(false);
  const [remove, askRemove] = useState(false);
  const [wall, move] = useState(slot.opening.wall);
  const [swing, flip] = useState(slot.opening.swing ?? 'in');
  const [hinges, hinge] = useState(slot.opening.hinges ?? 'left');
  const { kind } = slot.opening;
  const door = kind === 'door';
  const scroll = React.useRef<ScrollView>(null);
  const top = () => scroll.current?.scrollTo({ y: 0, animated: false });
  const next: RoomOpening = {
    ...slot.opening,
    wall,
    widthM: parse(values.widthM),
    heightM: parse(values.heightM),
    sillM: parse(values.sillM),
    offsetM: parse(values.offsetM),
    swing: door ? swing : undefined,
    hinges: door ? (hingesFor(p) ?? hinges) : undefined,
    shopKey: p ? openingKey(p) : undefined,
  };
  const error = openingError(design, next);
  const fit = !error ? openingFit(next, p) : undefined;
  const cannotSave = !!error || !!fit?.problem;
  const conflict = !error && swingConflicts(design, next)[0];
  const obstruction = !error && !conflict && passageConflicts(design, next)[0];
  const choose = (model: OpeningProduct) => {
    select(model);
    show(false);
    askRemove(false);
    top();
  };
  const save = () => {
    if (cannotSave) return;
    dispatch({ type: 'planOpening', opening: next, create: slot.create });
    close();
  };
  const changeSlot = (d: OpeningDraft) => {
    setSlot(d);
    move(d.opening.wall);
    set(fields(d.opening));
    flip(d.opening.swing ?? 'in');
    hinge(d.opening.hinges ?? 'left');
    top();
  };
  const choices = design.openings.filter((o) => o.kind === kind);
  const formField = (key: keyof typeof values, label: string) => (
    <View style={{ gap: 4, width: '48%' }}>
      <Txt w="semibold" style={body}>
        {label}
      </Txt>
      <TextInput
        testID={'opening-' + key}
        value={values[key]}
        onChangeText={(v) => set({ ...values, [key]: v })}
        style={input}
        keyboardType="decimal-pad"
        maxLength={7}
        accessibilityLabel={label + ' w centymetrach'}
      />
    </View>
  );
  const cancel = () => {
    if (picker) {
      show(false);
      top();
    } else close();
  };
  return (
    <Modal onRequestClose={cancel} animationType="fade" transparent visible>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{
          flex: 1,
          paddingTop: Math.max(safe.top, 14),
          paddingBottom: Math.max(safe.bottom, 14),
          backgroundColor: 'rgba(15,23,42,0.54)',
          alignItems: 'center',
          paddingHorizontal: 8,
        }}
      >
        <View
          testID="opening-dialog"
          style={{
            width: '100%',
            maxWidth: 650,
            flex: 1,
            borderRadius: 18,
            overflow: 'hidden',
            backgroundColor: '#fff',
          }}
        >
          <View
            style={{
              ...row,
              paddingHorizontal: pad,
              paddingVertical: 8,
              borderBottomWidth: 1,
              borderColor: Colors.border,
            }}
          >
            <View style={{ flex: 1, gap: 2 }}>
              <Txt w="bold" style={{ ...title, fontSize: 18, lineHeight: 24 }}>
                {picker ? (door ? 'Drzwi ze sklepów' : 'Okna ze sklepów') : name(next)}
              </Txt>
              <Txt style={body}>
                {picker
                  ? error
                    ? 'Popraw wymiary, żeby porównać modele'
                    : 'Otwór ' + dimensions(next)
                  : 'Wymiary otworu w ścianie · cm'}
              </Txt>
            </View>
            <TouchableOpacity
              testID="opening-cancel"
              accessibilityRole="button"
              onPress={cancel}
              accessibilityLabel={picker ? 'Wróć do wymiarów' : 'Anuluj zmiany'}
              style={{ padding: 11 }}
            >
              <Feather name={picker ? 'arrow-left' : 'x'} size={22} color={Colors.text} />
            </TouchableOpacity>
          </View>
          <ScrollView
            testID="opening-scroll"
            ref={scroll}
            keyboardShouldPersistTaps="handled"
            style={{ flex: 1 }}
            contentContainerStyle={{ padding: pad, gap: 12 }}
          >
            {picker ? (
              <Picker
                design={design}
                kind={kind}
                opening={error ? undefined : next}
                choose={choose}
                selected={next.shopKey}
              />
            ) : (
              <>
                {draft.initial && !!choices.length && (
                  <>
                    <Txt w="semibold" style={title}>
                      Który otwór na planie?
                    </Txt>
                    <View style={wrap}>
                      {choices.map((o, i) => (
                        <Action
                          key={o.id}
                          label={i + 1 + ' · ' + WALL_LABELS_PL[o.wall]}
                          active={o.id === next.id}
                          press={() => changeSlot({ opening: o, create: false })}
                        />
                      ))}
                      <Action
                        label="Nowy"
                        id="opening-new-target"
                        active={slot.create}
                        press={() => changeSlot(newSlot(design, kind))}
                      />
                    </View>
                  </>
                )}
                <View style={wrap}>
                  {WALL_IDS.map((w) => (
                    <Action
                      key={w}
                      label={WALL_LABELS_PL[w]}
                      id={'opening-side-' + w}
                      active={wall === w}
                      press={() => move(w)}
                    />
                  ))}
                </View>
                {!error && <Sheet o={next} design={design} />}
                <View style={wrap}>
                  <Action
                    id="open-joinery"
                    active
                    label={p ? 'Zmień model' : door ? 'Dobierz drzwi ze sklepu' : 'Dobierz okno ze sklepu'}
                    press={() => {
                      show(true);
                      top();
                    }}
                  />
                  {p && <Action id="opening-clear" label="Bez modelu" press={() => select(undefined)} />}
                </View>
                {p && (
                  <>
                    <Product p={p} design={design} selected />
                    {fit && (
                      <Txt testID="opening-fit" w="semibold" style={fit.problem ? warning : body}>
                        {fit.note}
                      </Txt>
                    )}
                    {p.openingWidth && p.openingHeight ? (
                      <Action
                        id="opening-minimum"
                        label="Wpisz minimalny otwór"
                        press={() => {
                          set({
                            ...values,
                            widthM: sizeCm(p.openingWidth!),
                            heightM: sizeCm(p.openingHeight!),
                          });
                          top();
                        }}
                      />
                    ) : null}
                    {!!design.goods?.find((g) => g.id === next.shopKey) &&
                      slot.opening.shopKey !== next.shopKey && (
                        <Txt style={body}>Jedną sztukę z listy zakupów przypiszemy do otworu.</Txt>
                      )}
                    {slot.opening.shopKey && slot.opening.shopKey !== next.shopKey && (
                      <Txt style={warning}>Zapis zastąpi wcześniej wybrany model w tym otworze.</Txt>
                    )}
                  </>
                )}
                <View style={{ ...wrap, justifyContent: 'space-between' }}>
                  {formField('widthM', 'Szerokość')}
                  {formField('heightM', 'Wysokość')}
                  {formField('offsetM', wall === 'north' || wall === 'south' ? 'Od lewej' : 'Od góry planu')}
                  {!door && formField('sillM', 'Parapet od podłogi')}
                </View>
                {door && (
                  <>
                    <Txt w="semibold" style={title}>
                      Otwieranie drzwi
                    </Txt>
                    <View style={wrap}>
                      <Action
                        label="Do środka"
                        id="swing-in"
                        active={swing === 'in'}
                        press={() => flip('in')}
                      />
                      <Action
                        label="Na zewnątrz"
                        id="swing-out"
                        active={swing === 'out'}
                        press={() => flip('out')}
                      />
                    </View>
                    {hingesFor(p) ? (
                      <Txt style={body}>
                        {next.hinges === 'left' ? 'Lewe' : 'Prawe'} · zgodnie z wariantem sklepu
                      </Txt>
                    ) : (
                      <View style={wrap}>
                        <Action
                          label="Lewe"
                          id="hinge-left"
                          active={hinges === 'left'}
                          press={() => hinge('left')}
                        />
                        <Action
                          label="Prawe"
                          id="hinge-right"
                          active={hinges === 'right'}
                          press={() => hinge('right')}
                        />
                      </View>
                    )}
                    <Txt style={body}>
                      Stronę zawiasów określ, patrząc od strony, na którą otwierają się drzwi. Zasięg na
                      planie 2D jest orientacyjny.
                    </Txt>
                    {obstruction && (
                      <Txt w="semibold" style={warning} testID="passage-conflict">
                        {obstruction.name} zajmuje część przejścia. Sprawdź pas 50 cm przed drzwiami.
                      </Txt>
                    )}
                    {conflict && (
                      <Txt w="semibold" style={warning} testID="swing-conflict">
                        {conflict.name} w zasięgu skrzydła. Sprawdź czerwony łuk w widoku 2D.
                      </Txt>
                    )}
                  </>
                )}
                <Txt style={body}>
                  Obmiar odejmuje otwór od powierzchni ścian. Model i kolor są poglądowe. Przed zakupem
                  sprawdź wymiar montażowy oraz zawartość zestawu.
                </Txt>
                {!slot.create && !draft.initial && (
                  <View style={wrap}>
                    {remove ? (
                      <>
                        <Action
                          id="opening-remove-yes"
                          label="Potwierdź usunięcie"
                          press={() => {
                            dispatch({ type: 'removeOpening', id: next.id });
                            close();
                          }}
                        />
                        <Action label="Anuluj" press={() => askRemove(false)} />
                      </>
                    ) : (
                      <Action id="opening-remove" label="Usuń otwór" press={() => askRemove(true)} />
                    )}
                  </View>
                )}
              </>
            )}
          </ScrollView>
          {!picker && (
            <View
              style={{
                paddingHorizontal: pad,
                paddingVertical: 10,
                borderTopWidth: 1,
                borderColor: Colors.border,
                gap: 6,
              }}
            >
              {error ? (
                <Txt testID="opening-error" style={{ ...body, color: '#991B1B' }}>
                  {error}
                </Txt>
              ) : fit?.problem ? (
                <Txt style={warning}>Za mały otwór. Zmień model lub sprawdź wymiary.</Txt>
              ) : null}
              <TouchableOpacity
                testID="opening-save"
                accessibilityRole="button"
                disabled={cannotSave}
                accessibilityState={{ disabled: cannotSave }}
                style={{
                  padding: 13,
                  alignItems: 'center',
                  borderRadius: 12,
                  backgroundColor: cannotSave ? '#64748B' : Colors.primary,
                }}
                onPress={save}
              >
                <Txt w="bold" style={{ ...title, color: '#fff' }}>
                  {slot.create ? 'Dodaj do planu' : 'Zastosuj na planie'}
                </Txt>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
