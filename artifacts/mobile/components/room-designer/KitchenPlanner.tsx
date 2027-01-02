import React, { useState, useMemo, useRef } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Linking,
  Modal,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { G, Rect, Line, Text as Label } from 'react-native-svg';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import type { RoomDesign } from '@/types/room-designer';
import type { EditorAction } from '@/features/room-designer/reducer';
import {
  kitchenRows,
  kitchenPreview,
  rowSpaces,
  startKitchenRow,
  type KitchenPreview,
} from '@/features/room-designer/kitchen-rows';
import {
  modulesFor,
  remainingWidth,
  reuseRowParts,
  suggestRows,
  seriesName,
  type KitchenDraft,
  type RowChoice,
} from '@/features/room-designer/kitchen-modules';
import { kitchenElevation } from '@/features/room-designer/kitchen-elevation';
import { cmText, mountSegments } from '@/features/room-designer/wall-mount';
import { formatPln } from '@/features/room-designer/room-cost';
import { stores, type Store } from '@/features/room-designer/store-finishes';
import { Action, Picture, PriceChange } from './ShopSearch';
import { worktopNotes } from '@/features/room-designer/worktops';
import { WorktopPicker } from './WorktopPicker';
import { HandlePicker } from './HandlePicker';
import { handleNeeds } from '@/features/room-designer/handle-products';
import { DeliveryOptions, useDestination } from './DeliveryDestination';
import {
  cabinetRetail,
  cabinetKit,
  missingHandles,
  type CabinetKit,
} from '@/features/room-designer/retail-cabinets';
import { cabinetOffers } from '@/features/room-designer/reviewed-cabinets';
import { storeCondition } from '@/features/room-designer/cartons';
import { kitchenDelivery, priceCabinets } from '@/features/room-designer/kitchen-delivery';

type Props = { design: RoomDesign; dispatch: (a: EditorAction) => void; done: () => void };
const money = (n: number) => formatPln(n / 100);
const green = '#166534',
  danger = '#B91C1C';
const levelName = (level: KitchenDraft['level']) => (level === 'upper' ? 'Górne' : 'Dolne');
const dims = (a: { widthCm: number; depthCm: number; heightCm: number }) =>
  [a.widthCm, a.depthCm, a.heightCm].map((x) => String(x).replace('.', ',')).join(' × ') + ' cm';
const canUse = (p: ReturnType<typeof kitchenPreview>) =>
  p.valid && p.units.length > 0 && p.conflicts.length === 0;
type Tab = 'suggest' | 'add' | 'order' | 'wall';
function Arrow({
  name,
  label,
  press,
  id,
}: {
  name: 'arrow-left' | 'arrow-right' | 'trash-2' | 'x' | 'chevron-left';
  label: string;
  press: () => void;
  id: string;
}) {
  return (
    <TouchableOpacity
      style={s.icon}
      accessibilityRole="button"
      accessibilityLabel={label}
      testID={id}
      onPress={press}
    >
      <Feather name={name} size={19} color={name === 'trash-2' ? danger : C.text} />
    </TouchableOpacity>
  );
}
function Elevation({ p }: { p: KitchenPreview }) {
  const g = kitchenElevation(p);
  const { height } = useWindowDimensions();
  const line = g.height + 6;
  return (
    <View style={s.graph} accessibilityLabel="Widok zabudowy od frontu">
      <Svg
        width="100%"
        height={height < 700 ? 155 : 193}
        viewBox={'-5 -3 ' + (g.width + 10) + ' ' + (line + 22)}
      >
        <Rect
          x={0}
          y={0}
          width={g.wallWidth}
          height={g.height}
          rx={4}
          fill="#F8FAFC"
          stroke="#94A3B8"
          strokeWidth={2}
        />
        {g.back.map((b, i) => (
          <G key={i}>
            <Rect
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              fill={b.kind === 'window' ? '#BFDBFE' : b.kind === 'door' ? '#E7D7C8' : '#CBD5E1'}
              stroke="#94A3B8"
              strokeWidth={1}
            />
            {b.kind === 'window' && (
              <Line
                x1={b.x + b.w / 2}
                x2={b.x + b.w / 2}
                y1={b.y}
                y2={b.y + b.h}
                stroke="white"
                strokeWidth={3}
              />
            )}
          </G>
        ))}
        <Line x1={g.x} x2={g.x + g.span} y1={line} y2={line} stroke={C.primary} strokeWidth={5} />
        {g.units.map((b, i) => {
          const x = b.x + b.w / 2,
            y = b.y + b.h / 2;
          return (
            <G key={i}>
              <Rect
                x={b.x}
                y={b.y}
                width={b.w}
                height={b.h}
                fill={b.conflict ? '#FECACA' : b.color}
                stroke={b.conflict ? danger : '#475569'}
                strokeWidth={2.2}
              />
              <Line
                x1={b.x + b.w * 0.28}
                x2={b.x + b.w * 0.72}
                y1={b.y + b.h * 0.13}
                y2={b.y + b.h * 0.13}
                stroke="#64748B"
                strokeWidth={3}
              />
              {b.w >= 19 && b.h >= 30 && (
                <>
                  <Rect
                    x={x - Math.min(15, b.w / 2)}
                    y={y - 14}
                    width={Math.min(30, b.w)}
                    height={30}
                    rx={6}
                    fill={b.conflict ? danger : C.secondary}
                  />
                  <Label x={x} y={y + 8} fontSize={20} textAnchor="middle" fill="#ffffff">
                    {b.label}
                  </Label>
                </>
              )}
            </G>
          );
        })}
      </Svg>
    </View>
  );
}
function Field({
  label,
  value,
  set,
  id,
}: {
  label: string;
  value: string;
  set: (v: string) => void;
  id: string;
}) {
  return (
    <View style={{ gap: 3, flexGrow: 1, flexBasis: 119 }}>
      <Txt style={s.small}>{label}</Txt>
      <TextInput
        testID={id}
        accessibilityLabel={label}
        keyboardType="decimal-pad"
        style={s.input}
        value={value}
        onChangeText={set}
      />
    </View>
  );
}
export function KitchenPlanner({ design, dispatch, done }: Props) {
  const [open, show] = useState(false);
  const [draft, setDraft] = useState<KitchenDraft>();
  const [picker, choose] = useState<'handles' | 'tops'>();
  const [added, setAdded] = useState('');
  const topNotes = useMemo(() => (open ? worktopNotes(design) : []), [open, design]);
  const needs = useMemo(() => (open ? handleNeeds(design) : undefined), [open, design]);
  const insets = useSafeAreaInsets();
  const close = () => {
    setDraft(undefined);
    choose(undefined);
    setAdded('');
    show(false);
  };
  const rows = useMemo(() => (open ? kitchenRows(design) : []), [open, design]);
  const walls = mountSegments(design);
  return (
    <>
      <TouchableOpacity
        onPress={() => show(true)}
        accessibilityRole="button"
        testID="kitchen-plan"
        style={s.launch}
      >
        <Feather name="columns" size={20} color={C.primary} />
        <View style={s.flex}>
          <Txt style={s.name} w="semibold">
            Zabudowa kuchenna
          </Txt>
          <Txt style={s.small}>Dobierz szafki do szerokości ściany</Txt>
        </View>
        <Feather name="chevron-right" size={17} color={C.textSecondary} />
      </TouchableOpacity>
      {open && (
        <Modal
          transparent
          visible
          onRequestClose={() => (picker ? choose(undefined) : draft ? setDraft(undefined) : close())}
          animationType="fade"
        >
          <KeyboardAvoidingView
            style={[s.backdrop, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 8 }]}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <View style={s.modal} accessibilityViewIsModal>
              <View style={[s.row, { paddingHorizontal: 6 }]}>
                {(!!draft || !!picker) && (
                  <Arrow
                    name="chevron-left"
                    id="row-back"
                    label="Wróć do rzędów"
                    press={() => (picker ? choose(undefined) : setDraft(undefined))}
                  />
                )}
                <Txt w="bold" style={[s.header, s.flex, { paddingLeft: draft || picker ? 0 : 10 }]}>
                  {picker === 'tops'
                    ? 'Blaty kuchenne'
                    : picker
                      ? 'Uchwyty i gałki'
                      : draft
                        ? levelName(draft.level) + ' szafki'
                        : 'Zabudowa kuchenna'}
                </Txt>
                <Arrow name="x" id="row-close" label="Zamknij kreator" press={close} />
              </View>
              {picker === 'tops' ? (
                <WorktopPicker
                  design={design}
                  apply={({ good }, replaceId) => {
                    dispatch({ type: 'selectWorktop', id: good.id, replaceId });
                    setAdded(good.name + ' · na liście ' + good.quantity + ' ' + good.unit);
                    choose(undefined);
                  }}
                />
              ) : picker ? (
                <HandlePicker
                  design={design}
                  add={(good) => {
                    dispatch({ type: 'setGood', good });
                    setAdded(good.name + ' · na liście ' + good.quantity + ' ' + good.unit);
                    choose(undefined);
                  }}
                />
              ) : draft ? (
                <Builder
                  design={design}
                  initial={draft}
                  apply={(value) => {
                    dispatch({ type: 'installRow', draft: value });
                    close();
                    done();
                  }}
                />
              ) : (
                <ScrollView style={s.body} contentContainerStyle={s.list}>
                  {rows.length > 0 && (
                    <Txt w="semibold" style={s.name}>
                      Na planie
                    </Txt>
                  )}
                  {rows.map((r, i) => {
                    const wall = walls.find((w) => w.id === r.segment)!;
                    return (
                      <TouchableOpacity
                        key={i}
                        style={[s.card, s.row]}
                        testID={'row-edit-' + i}
                        accessibilityRole="button"
                        onPress={() => setDraft(r)}
                      >
                        <Feather name="edit-3" size={18} color={C.primary} />
                        <View style={s.flex}>
                          <Txt w="semibold" style={s.name}>
                            {r.parts.length ? 'Edytuj rząd' : 'Zastąp zabudowę szafkami'}
                          </Txt>
                          <Txt style={s.small}>
                            {wall.name} · {r.span} cm ·{' '}
                            {r.parts.length
                              ? levelName(r.level) + ' (' + r.parts.length + ')'
                              : 'element poglądowy'}
                          </Txt>
                        </View>
                        <Feather name="chevron-right" size={17} color={C.textSecondary} />
                      </TouchableOpacity>
                    );
                  })}
                  <View style={s.card}>
                    {!!added && (
                      <Txt
                        testID="handles-added"
                        accessibilityLiveRegion="polite"
                        w="semibold"
                        style={s.name}
                      >
                        {added}
                      </Txt>
                    )}
                    {!!topNotes.length && (
                      <Txt testID="top-summary" style={s.small}>
                        {topNotes[1] ?? topNotes[0]}
                      </Txt>
                    )}
                    <Action
                      id="open-tops"
                      label={topNotes.length ? 'Sprawdź lub zmień blat' : 'Dobierz blat do szafek'}
                      press={() => choose('tops')}
                    />
                    {!!needs?.fronts && (
                      <Txt style={s.small}>
                        Fronty Delinia iD bez uchwytów · {needs.fronts}. Na liście masz {needs.listed} szt.
                      </Txt>
                    )}
                    <Action
                      id="open-handles"
                      label="Dobierz uchwyty i gałki"
                      press={() => choose('handles')}
                    />
                  </View>
                  <Txt w="semibold" style={s.name}>
                    Zacznij nowy rząd
                  </Txt>
                  {(['lower', 'upper'] as const).map((level) => (
                    <TouchableOpacity
                      key={level}
                      style={[s.card, s.row]}
                      testID={'row-new-' + level}
                      accessibilityRole="button"
                      onPress={() => setDraft(startKitchenRow(design, level))}
                    >
                      <Feather name="plus-circle" size={20} color={C.primary} />
                      <View style={s.flex}>
                        <Txt w="semibold" style={s.name}>
                          {level === 'upper' ? 'Szafki górne' : 'Szafki dolne i słupki'}
                        </Txt>
                        <Txt style={s.small}>
                          {level === 'upper'
                            ? 'Określ wysokość nad podłogą'
                            : 'Zacznij od wolnego odcinka ściany'}
                        </Txt>
                      </View>
                    </TouchableOpacity>
                  ))}
                  <Txt style={s.small}>
                    Zobaczysz propozycje z cenami. Możesz też wybrać każdy model osobno. Po zapisaniu każda
                    szafka trafi na plan i do kosztorysu.
                  </Txt>
                  <Txt style={s.small}>
                    Sprawdź, co zawiera zestaw. Zlew, sprzęt i montaż mogą wymagać osobnej wyceny.
                  </Txt>
                </ScrollView>
              )}
            </View>
          </KeyboardAvoidingView>
        </Modal>
      )}
    </>
  );
}
function CabinetQuote({
  id,
  quote,
  single = false,
}: {
  id: string;
  quote: ReturnType<typeof kitchenDelivery>;
  single?: boolean;
}) {
  return (
    <View style={{ gap: 3 }} testID={id}>
      {quote ? (
        <>
          <Txt style={s.small}>
            Dostawa · {quote.postcode} · {money(quote.delivery)}
          </Txt>
          {!!quote.label && !(single && quote.delivery === 0) && <Txt style={s.small}>{quote.label}</Txt>}
          <Txt w="bold" style={[s.name, { color: C.primaryDark }]}>
            {single ? 'Szafka z dostawą' : 'Szafki z dostawą'} · {money(quote.total)}
          </Txt>
          {quote.jointTotal != null && (
            <Txt style={s.small}>
              Jedno zamówienie z dostawą · {money(quote.jointTotal)}. Osobno o{' '}
              {money(quote.jointTotal - quote.total)} taniej.
            </Txt>
          )}
        </>
      ) : (
        <Txt style={s.small}>Koszt dostawy do potwierdzenia</Txt>
      )}
    </View>
  );
}

function KitDetails({ kit, id }: { kit?: CabinetKit; id: string }) {
  const [open, expand] = useState(false);
  if (!kit) return null;
  return (
    <View style={{ gap: 6 }}>
      {!!kit.frontsWithoutHandles && (
        <Txt w="semibold" style={s.name}>
          {missingHandles(kit.frontsWithoutHandles)}
        </Txt>
      )}
      <TouchableOpacity
        testID={id + '-toggle'}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => expand(!open)}
        style={[
          s.row,
          { minHeight: 40, paddingHorizontal: 9, borderRadius: 10, backgroundColor: C.primaryBg },
        ]}
      >
        <Txt w="semibold" style={[s.link, { flex: 1 }]}>
          {open ? 'Ukryj skład' : 'Co jest w cenie?'} · {kit.parts.length} poz.
        </Txt>
        <Feather name={open ? 'chevron-up' : 'chevron-down'} size={17} color={C.primaryDark} />
      </TouchableOpacity>
      {open && (
        <View testID={id + '-list'} style={{ gap: 8 }}>
          <Txt style={s.small}>Delinia iD · liczba szafek {kit.cabinets}. Te części są już w cenie.</Txt>
          {kit.parts.map((p) => (
            <View key={p.article} style={{ gap: 2 }}>
              <Txt style={s.name}>{p.name}</Txt>
              <Txt style={s.small} w="semibold">
                {p.quantity} szt. · nr {p.article}
              </Txt>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

function CabinetFacts({
  url,
  manual = false,
  detailsId,
}: {
  url: string;
  manual?: boolean;
  detailsId?: string;
}) {
  const c = cabinetOffers.get(url);
  const retail = cabinetRetail(url);
  if (!c && !retail) return null;
  const note = storeCondition(url);
  const codes = retail?.codes;
  return (
    <>
      {c && (
        <Txt style={s.small}>
          Kod sklepu {c.article}
          {note ? ' · ' + note : ''}
        </Txt>
      )}
      {retail && (
        <>
          {codes ? (
            <Txt style={s.small}>EAN · {codes.join(' · ')}</Txt>
          ) : (
            <Txt style={s.small}>
              {retail.store === 'castorama' ? 'EAN' : 'Nr produktu'} · {retail.sku}
            </Txt>
          )}
          {retail.softClose && <Txt style={s.small}>Cichy domyk</Txt>}
          {!!note && (
            <Txt style={s.small}>{detailsId && codes ? 'Cena zależy od wybranego sklepu' : note}</Txt>
          )}
          {detailsId && <KitDetails id={detailsId} kit={cabinetKit([{ url, quantity: 1 }])} />}
        </>
      )}
      {!manual && <PriceChange cabinetUrl={url} />}
    </>
  );
}

function UnitPrice({
  index,
  part,
  manual,
  base,
  onChange,
}: {
  index: number;
  part: RowChoice;
  manual?: number;
  base?: number;
  onChange: (price: string) => void;
}) {
  const value = part.unitPrice ?? manual?.toFixed(2).replace('.', ',') ?? '';
  if (base != null && part.unitPrice === undefined && manual == null) {
    return (
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={'Zmień cenę szafki ' + (index + 1)}
        testID={'row-edit-price-' + index}
        style={{ minHeight: 40, justifyContent: 'center' }}
        onPress={() => onChange('')}
      >
        <Txt w="semibold" style={s.link}>
          Wpisz własną cenę
        </Txt>
      </TouchableOpacity>
    );
  }
  return (
    <View style={{ gap: 4 }}>
      <View style={s.wrap}>
        <Txt style={[s.name, { flex: 1, minWidth: 106 }]}>Twoja cena (zł/szt.)</Txt>
        <TextInput
          testID={'row-unit-' + index}
          accessibilityLabel={'Cena szafki ' + (index + 1) + ' w złotych za sztukę'}
          keyboardType="decimal-pad"
          style={[s.input, { width: 111 }]}
          value={value}
          placeholder={base == null ? 'Opcjonalnie' : base.toFixed(2).replace('.', ',')}
          placeholderTextColor={C.textMuted}
          onChangeText={onChange}
        />
      </View>
      {!!value && (
        <TouchableOpacity
          testID={'row-reset-price-' + index}
          accessibilityRole="button"
          onPress={() => onChange('')}
          style={{ minHeight: 40, justifyContent: 'center' }}
        >
          <Txt style={s.link}>{base == null ? 'Usuń wpisaną cenę' : 'Przywróć ' + formatPln(base)}</Txt>
        </TouchableOpacity>
      )}
    </View>
  );
}
function Builder({
  design,
  initial,
  apply,
}: {
  design: RoomDesign;
  initial: KitchenDraft;
  apply: (value: KitchenDraft) => void;
}) {
  const [draft, setDraft] = useState(initial);
  const [mode, setMode] = useState<Tab>(initial.parts.length ? 'order' : 'suggest');
  const [shop, setShop] = useState<Store>();
  const [query, search] = useState('');
  const [page, show] = useState(8);
  const [swap, replace] = useState<number>();
  const delivery = useDestination();
  const { destination } = delivery;
  const scroller = useRef<ScrollView>(null);
  const plan = useMemo(() => kitchenPreview(design, draft), [design, draft]);
  const segments = useMemo(() => mountSegments(design), [design]);
  const gaps = useMemo(
    () => rowSpaces(design, { level: draft.level, bottom: draft.bottom, edit: draft.edit }),
    [design, draft.level, draft.bottom, draft.edit]
  );
  const cards = useMemo(() => modulesFor(draft.level, query, shop), [draft.level, query, shop]);
  const priced = useMemo(
    () => priceCabinets(cards, mode === 'add' ? destination : undefined),
    [cards, mode, destination]
  );
  const chosen = plan.valid && !plan.conflicts.length ? kitchenDelivery(plan.units, destination) : undefined;
  const kit = useMemo(
    () =>
      plan.valid
        ? cabinetKit(plan.units.filter((u) => !u.owned).map((u) => ({ url: u.card.sourceUrl, quantity: 1 })))
        : undefined,
    [plan]
  );
  const list = useMemo(() => modulesFor(draft.level), [draft.level]);
  const [limit, filter] = useState(true);
  const room = plan.valid
    ? remainingWidth(plan.span, plan.width, swap == null ? 0 : plan.units[swap]?.item.widthM)
    : 0;
  const options = useMemo(() => {
    if (!plan.valid || mode !== 'suggest') return [];
    return suggestRows(cards, plan.span)
      .flatMap((o) => {
        const parts = reuseRowParts(
          initial,
          o.cards.map((c) => ({ url: c.sourceUrl }))
        );
        const preview = kitchenPreview(design, { ...draft, parts });
        return preview.valid && canUse(preview)
          ? [
              {
                ...o,
                parts,
                cents: preview.cost,
                quote: kitchenDelivery(preview.units, destination),
                adjusted: preview.units.some((u) => u.owned || u.manual != null),
              },
            ]
          : [];
      })
      .sort(
        (a, b) =>
          b.width - a.width ||
          (a.quote?.total ?? Infinity) - (b.quote?.total ?? Infinity) ||
          a.cents - b.cents
      );
  }, [plan, mode, cards, design, draft, initial, destination]);
  const available = limit ? priced.sorted.filter((c) => c.widthCm <= room * 100 + 0.0001) : priced.sorted;
  const tabs: [Tab, string][] = [
    ['suggest', 'Zestawy'],
    ['add', 'Szafki'],
    ['order', 'Rząd (' + draft.parts.length + ')'],
  ];
  const tab = (v: Tab, index?: number) => {
    show(8);
    replace(index);
    setMode(v);
    scroller.current?.scrollTo({ y: 0, animated: false });
  };
  const edit = (change: Partial<KitchenDraft>) => setDraft({ ...draft, ...change });
  const changePart = (n: number, step: number) => {
    const parts = [...draft.parts];
    const [target] = parts.splice(n, 1);
    if (step) parts.splice(n + step, 0, target);
    edit({ parts });
  };
  const switchParts = (parts: RowChoice[]) => {
    edit({ parts: reuseRowParts(initial, parts) });
    tab('order');
  };
  const toggleWall = () => tab(mode === 'wall' ? (draft.parts.length ? 'order' : 'suggest') : 'wall');
  const ready = canUse(plan);
  const first = plan.valid ? plan.units.findIndex((u) => u.problem) : -1;
  const errors = plan.valid
    ? first >= 0
      ? 'Szafka ' + (first + 1) + ' · ' + plan.units[first].problem
      : undefined
    : plan.message;
  const wall = segments.find((w) => w.id === draft.segment);
  const selectedCount = draft.parts.length;
  const { height } = useWindowDimensions();
  const compact = height < 710;
  const transfer = plan.valid ? plan.units.filter((u) => u.fromList).length : 0;
  const sinkRemoved =
    plan.valid &&
    design.items.some((i) => i.fittedSink && initial.edit.includes(i.id) && !plan.kept.has(i.id));
  const removed = plan.valid ? initial.parts.filter((p) => p.id && !plan.kept.has(p.id)).length : 0;
  return (
    <>
      <View style={s.top}>
        <TouchableOpacity
          testID="row-location"
          style={[s.row, { minHeight: 36 }]}
          onPress={toggleWall}
          accessibilityRole="button"
        >
          <Feather name="sliders" size={16} color={C.primary} />
          <Txt w="semibold" style={[s.link, s.flex]}>
            {wall?.name} · {draft.span} cm{draft.level === 'upper' ? ' · dół ' + draft.bottom + ' cm' : ''}
          </Txt>
          <Txt w="semibold" style={s.link}>
            {mode === 'wall' ? 'Wróć' : 'Zmień'}
          </Txt>
        </TouchableOpacity>
        {mode !== 'wall' && (
          <View style={s.row}>
            {tabs.map(([id, label]) => (
              <TouchableOpacity
                key={id}
                accessibilityRole="tab"
                accessibilityState={{ selected: mode === id }}
                style={[s.tab, mode === id && s.active]}
                onPress={() => tab(id)}
                testID={'row-tab-' + id}
              >
                <Txt
                  w="semibold"
                  style={[s.small, { color: mode === id ? C.white : C.text, textAlign: 'center' }]}
                >
                  {label}
                </Txt>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
      <ScrollView
        ref={scroller}
        style={s.body}
        contentContainerStyle={s.list}
        keyboardShouldPersistTaps="handled"
      >
        {mode === 'wall' && (
          <>
            <Txt w="semibold" style={s.name}>
              Wybierz ścianę
            </Txt>
            <View style={s.wrap}>
              {segments.map((w) => (
                <Action
                  key={w.id}
                  id={'row-wall-' + w.id}
                  active={w.id === draft.segment}
                  label={w.name + ' · ' + cmText(w.length) + ' cm'}
                  press={() => edit({ segment: w.id, left: '0', span: cmText(w.length) })}
                />
              ))}
            </View>
            <Txt style={s.small}>
              Odległości mierzymy od lewej strony, patrząc na ścianę z wnętrza pokoju.
            </Txt>
            <View style={s.wrap}>
              <Field label="Od lewej (cm)" id="row-left" value={draft.left} set={(left) => edit({ left })} />
              <Field label="Długość (cm)" id="row-span" value={draft.span} set={(span) => edit({ span })} />
              {draft.level === 'upper' && (
                <Field
                  label="Dół szafek nad podłogą (cm)"
                  id="row-bottom"
                  value={draft.bottom}
                  set={(bottom) => edit({ bottom })}
                />
              )}
            </View>
            {plan.valid && <Elevation p={plan} />}
            {kit && (
              <View style={s.card}>
                <KitDetails kit={kit} id="row-kit" />
              </View>
            )}
            <Txt w="semibold" style={s.name}>
              Wolne odcinki
            </Txt>
            <Txt style={s.small}>
              Wstępnie dla głębokości{' '}
              {draft.level === 'upper' ? '35 cm i wysokości 72 cm' : '60 cm i wysokości 85 cm'}. Każdą szafkę
              sprawdzimy według jej wymiarów.
            </Txt>
            {gaps.map((g, n) => (
              <Action
                key={n}
                id={'row-gap-' + n}
                label={g.segment.name + ' · od ' + cmText(g.left) + ' cm · ' + cmText(g.span) + ' cm'}
                press={() => edit({ segment: g.segment.id, left: cmText(g.left), span: cmText(g.span) })}
                active={
                  draft.segment === g.segment.id &&
                  draft.left === cmText(g.left) &&
                  draft.span === cmText(g.span)
                }
              />
            ))}
            {!gaps.length && (
              <Txt style={s.small}>
                Nie znaleziono odcinka dla tych wymiarów. Możesz wskazać zakres ręcznie.
              </Txt>
            )}
          </>
        )}
        {mode === 'order' && (
          <>
            {plan.valid && <Elevation p={plan} />}
            {kit && (
              <View style={s.card}>
                <KitDetails kit={kit} id="row-kit" />
              </View>
            )}
            <DeliveryOptions form={delivery} prefix="row" />
            {destination && plan.valid && !plan.conflicts.length && plan.units.some((u) => !u.owned) && (
              <View style={s.card}>
                <CabinetQuote id="row-total-delivered" quote={chosen} />
                <Txt style={s.small}>
                  Tylko szafki tego rzędu. Wspólny koszt z innymi produktami sprawdzisz w zakupach.
                </Txt>
              </View>
            )}
            <Txt style={s.small}>
              Widok od frontu · od lewej do prawej. Pomarańczowa linia wyznacza wybrany odcinek. Kolory są
              poglądowe.
            </Txt>
            {plan.valid && plan.mixedHeight && (
              <Txt style={s.warning}>Różne wysokości szafek dolnych. Sprawdź poziom blatu.</Txt>
            )}
            {plan.valid && plan.warning && (
              <Txt style={s.warning}>
                Przed szafkami może być za mało miejsca. Sprawdź przejście na planie.
              </Txt>
            )}
            {transfer > 0 && (
              <Txt style={s.small}>
                Z listy zakupów przeniesiemy na plan {transfer} szt. Koszt uwzględnimy raz.
              </Txt>
            )}
            {plan.valid &&
              plan.units.map(({ card: c, price, owned, problem, manual, item }, i) => (
                <View key={i} style={[s.card, !!problem && { borderColor: danger }]}>
                  <View style={s.row}>
                    <Picture uri={c.image} title={c.name} id={'row-item-' + i} />
                    <View style={s.flex}>
                      <Txt w="semibold" style={s.name}>
                        {i + 1}. {c.name}
                      </Txt>
                      <Txt style={s.small}>{dims(c)}</Txt>
                    </View>
                  </View>
                  <View style={s.wrap}>
                    <Txt w="bold" style={s.name}>
                      {owned ? 'Mam już' : price == null ? 'Brak ceny' : formatPln(price)}
                    </Txt>
                    <TouchableOpacity
                      accessibilityRole="link"
                      onPress={() => void Linking.openURL(c.sourceUrl)}
                    >
                      <Txt w="semibold" style={s.link}>
                        {stores[c.store]} ↗
                      </Txt>
                    </TouchableOpacity>
                  </View>
                  {!owned && price != null && (
                    <Txt style={s.small}>
                      {manual != null
                        ? 'Twoja cena'
                        : item.model?.fetchedAt
                          ? 'Cena z dnia ' + item.model.fetchedAt.split('-').reverse().join('.')
                          : 'Cena zapisana w projekcie'}
                    </Txt>
                  )}
                  {problem && (
                    <Txt w="semibold" style={s.warning}>
                      {problem}
                    </Txt>
                  )}
                  {!owned && (
                    <>
                      <CabinetFacts url={c.sourceUrl} manual={manual != null || price !== c.value} />
                      <UnitPrice
                        index={i}
                        part={draft.parts[i]}
                        base={item.model?.price}
                        manual={manual}
                        onChange={(unitPrice) => {
                          const parts = [...draft.parts];
                          parts[i] = { ...parts[i], unitPrice };
                          edit({ parts });
                        }}
                      />
                    </>
                  )}
                  <View style={s.wrap}>
                    {i > 0 && (
                      <Arrow
                        name="arrow-left"
                        label="Przesuń w lewo"
                        id={'row-left-' + i}
                        press={() => changePart(i, -1)}
                      />
                    )}
                    {i < selectedCount - 1 && (
                      <Arrow
                        name="arrow-right"
                        label="Przesuń w prawo"
                        id={'row-right-' + i}
                        press={() => changePart(i, 1)}
                      />
                    )}
                    <Action
                      label="Zamień"
                      id={'row-swap-' + i}
                      press={() => {
                        search('');
                        setShop(undefined);
                        tab('add', i);
                      }}
                    />
                    <Arrow
                      name="trash-2"
                      label="Usuń szafkę"
                      id={'row-delete-' + i}
                      press={() => changePart(i, 0)}
                    />
                  </View>
                </View>
              ))}
            {plan.valid && plan.free > 0.049 && (
              <Action id="row-append" label="+ Dodaj szafkę" press={() => tab('add')} />
            )}
            {!!draft.edit.length && !initial.parts.length && (
              <Txt style={s.small}>Zastąpisz element poglądowy. Blat i AGD dobierz osobno.</Txt>
            )}
            {sinkRemoved && (
              <Txt style={s.warning}>
                Usunięcie szafki usunie też przypisany zlew z projektu i kosztorysu.
              </Txt>
            )}
            {removed > 0 && (
              <Txt style={s.warning}>
                Po zapisaniu z pierwotnego rzędu zniknie {removed} szt. Zmianę można cofnąć.
              </Txt>
            )}
            <Txt style={s.small}>
              Wymiary w kolejności szerokość, głębokość, wysokość. Sprawdź wyposażenie i aktualne ceny na
              kartach produktów.
            </Txt>
          </>
        )}
        {(mode === 'add' || mode === 'suggest') && (
          <>
            {mode === 'suggest' ? (
              <Txt style={s.small}>
                Najpierw najlepiej wypełnione odcinki, potem{' '}
                {destination ? 'najniższy koszt z dostawą wśród wycenionych propozycji' : 'najniższa cena'}.
                Szafki pod zlew i AGD wybierz osobno.
              </Txt>
            ) : (
              <Txt w="semibold" style={s.name}>
                {swap == null ? 'Dodaj na końcu' : 'Zamień szafkę nr ' + (swap + 1)} · {cmText(room)} cm
              </Txt>
            )}
            <TextInput
              testID="row-search"
              style={s.input}
              value={query}
              onChangeText={(text) => {
                search(text);
                show(8);
              }}
              placeholder="Seria, kod części, EAN lub kolor"
              placeholderTextColor={C.textMuted}
              accessibilityLabel="Wyszukaj szafki"
            />
            <View style={s.wrap}>
              <Action
                id="row-all"
                label="Wszystkie"
                active={!shop}
                press={() => {
                  setShop(undefined);
                  show(8);
                }}
              />
              {[...new Set(list.map((c) => c.store))].map((t) => (
                <Action
                  key={t}
                  id={'row-shop-' + t}
                  label={stores[t]}
                  active={shop === t}
                  press={() => {
                    setShop(t);
                    show(8);
                  }}
                />
              ))}
            </View>
            <DeliveryOptions form={delivery} prefix="row" />
            {mode === 'suggest' ? (
              <>
                {options.slice(0, page).map((o, i) => {
                  const first = o.cards[0];
                  const parts = o.parts;
                  return (
                    <View style={s.card} key={i}>
                      <View style={s.row}>
                        <Picture uri={first.image} title={first.name} id={'row-proposal-pic-' + i} />
                        <View style={s.flex}>
                          <Txt w="bold" style={s.name}>
                            {o.series} · {first.colour}
                          </Txt>
                          <Txt style={s.small}>
                            {stores[first.store]} · {first.fetchedAt.split('-').reverse().join('.')}
                          </Txt>
                          <Txt w="bold" style={s.header}>
                            {money(o.cents)}
                          </Txt>
                          {o.adjusted && <Txt style={s.small}>Po uwzględnieniu Twoich cen i zakupów</Txt>}
                        </View>
                      </View>
                      <Txt style={s.small}>
                        {o.cards.map((c) => cmText(c.widthCm / 100)).join(' + ')} cm · gł.{' '}
                        {cmText(first.depthCm / 100)} cm · wys. {cmText(first.heightCm / 100)} cm
                      </Txt>
                      <Txt w="semibold" style={[s.small, { color: green }]}>
                        {cmText(o.width)} cm
                        {plan.valid && plan.span - o.width > 0.00001
                          ? ' · wolne ' + cmText(plan.span - o.width) + ' cm'
                          : ' · cały odcinek'}
                      </Txt>
                      <KitDetails
                        id={'proposal-kit-' + i}
                        kit={cabinetKit(parts.map((p) => ({ url: p.url, quantity: 1 })))}
                      />
                      {destination && <CabinetQuote id={'row-delivery-' + i} quote={o.quote} />}
                      <Action
                        id={'row-suggest-' + i}
                        label="Przejrzyj zestaw"
                        press={() => switchParts(parts)}
                      />
                    </View>
                  );
                })}
                {!options.length && (
                  <View style={s.card}>
                    <Txt style={s.name}>
                      {cards.length && cards.every((c) => c.value == null)
                        ? 'Szafki bez ceny'
                        : 'Brak pasującego zestawu'}
                    </Txt>
                    <Txt style={s.small}>
                      {cards.length && cards.every((c) => c.value == null)
                        ? 'Wybierz szafki pojedynczo. W zakładce Rząd możesz wpisać ceny ze swojego sklepu.'
                        : 'Sprawdź położenie okna, drzwi i mebli albo zmień filtr. Szafki specjalne wybierasz pojedynczo.'}
                    </Txt>
                    <Action label="Wybierz pojedyncze szafki" press={() => tab('add')} />
                    <Action label="Zmień odcinek" press={toggleWall} />
                  </View>
                )}
              </>
            ) : (
              <>
                <View style={s.wrap}>
                  <Action
                    id="row-limit"
                    active={limit}
                    label="Tylko do wolnej szerokości"
                    press={() => filter(!limit)}
                  />
                  <Txt style={s.small}>Wyniki · {available.length}</Txt>
                </View>
                {!available.length && (
                  <Txt style={s.small}>Brak pasujących modeli. Zmień filtr lub odcinek ściany.</Txt>
                )}
                {available.slice(0, page).map((c) => (
                  <View style={s.card} key={c.sourceUrl}>
                    <View style={s.row}>
                      <Picture uri={c.image} title={c.name} id={'row-choice-' + c.sku} />
                      <View style={s.flex}>
                        <Txt w="semibold" style={s.name}>
                          {c.name}
                        </Txt>
                        <Txt style={s.small}>{dims(c)}</Txt>
                        <Txt style={s.small}>
                          {stores[c.store]} · {c.fetchedAt.split('-').reverse().join('.')}
                        </Txt>
                      </View>
                    </View>
                    <View style={s.wrap}>
                      <Txt w="bold" style={s.name}>
                        {c.value != null ? formatPln(c.value) : 'Brak ceny'}
                      </Txt>
                      <TouchableOpacity
                        accessibilityRole="link"
                        onPress={() => void Linking.openURL(c.sourceUrl)}
                      >
                        <Txt style={s.link}>Produkt ↗</Txt>
                      </TouchableOpacity>
                    </View>
                    <CabinetFacts url={c.sourceUrl} detailsId={'choice-kit-' + c.sku} />
                    {destination && (
                      <CabinetQuote
                        id={'cabinet-delivery-' + c.sku}
                        quote={priced.quotes.get(c.sourceUrl)}
                        single
                      />
                    )}
                    <Action
                      id={'row-pick-' + c.sku}
                      label={swap == null ? 'Dodaj do rzędu' : 'Wstaw zamiast wybranej'}
                      press={() => {
                        const parts = [...draft.parts];
                        parts.splice(swap ?? parts.length, swap == null ? 0 : 1, { url: c.sourceUrl });
                        switchParts(parts);
                      }}
                    />
                  </View>
                ))}
              </>
            )}
            {page < (mode === 'suggest' ? options : available).length && (
              <Action label="Pokaż więcej" press={() => show(page + 12)} />
            )}
          </>
        )}
      </ScrollView>
      <View style={[s.bottom, compact && { paddingVertical: 7 }]}>
        {errors ? (
          <Txt w="semibold" testID="row-problem" style={s.warning}>
            {errors}
          </Txt>
        ) : (
          plan.valid && (
            <View style={s.wrap}>
              <Txt testID="row-use" style={s.small}>
                {cmText(plan.width)} / {cmText(plan.span)} cm · wolne {cmText(plan.free)} cm
              </Txt>
              {selectedCount > 0 && (
                <Txt w="bold" testID="row-price" style={s.name}>
                  {plan.missing && plan.missing === plan.units.length
                    ? 'Brak ceny · ' + plan.missing
                    : money(plan.cost) +
                      (plan.missing ? ' + brak cen · ' + plan.missing : '') +
                      (destination ? ' bez dostawy' : '')}
                </Txt>
              )}
            </View>
          )
        )}
        {mode === 'order' || mode === 'wall' || selectedCount > 0 ? (
          <TouchableOpacity
            testID="row-save"
            accessibilityRole="button"
            disabled={mode === 'order' ? !ready : mode === 'wall' && !plan.valid}
            style={[
              s.apply,
              (mode === 'order' ? !ready : mode === 'wall' && !plan.valid) && {
                backgroundColor: C.textMuted,
              },
            ]}
            onPress={() => (mode === 'order' ? apply(draft) : mode === 'wall' ? toggleWall() : tab('order'))}
          >
            <Txt w="semibold" style={s.white}>
              {mode === 'wall'
                ? 'Użyj odcinka'
                : mode !== 'order'
                  ? 'Pokaż wybrane szafki'
                  : !ready
                    ? errors?.includes('Wpisz cenę')
                      ? 'Popraw cenę'
                      : 'Sprawdź układ'
                    : initial.edit.length
                      ? initial.parts.length
                        ? 'Zapisz zmiany'
                        : 'Zastąp zabudowę'
                      : 'Wstaw na plan'}
            </Txt>
          </TouchableOpacity>
        ) : (
          <Txt style={s.small}>
            {destination ? 'Cena z dostawą nie obejmuje montażu.' : 'Ceny szafek bez transportu i montażu.'}
          </Txt>
        )}
      </View>
    </>
  );
}
const s = StyleSheet.create({
  flex: { flex: 1, minWidth: 0, gap: 3 },
  icon: {
    height: 43,
    width: 43,
    backgroundColor: C.background,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  wrap: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 7 },
  input: {
    minHeight: 45,
    backgroundColor: C.surface,
    borderRadius: 10,
    paddingHorizontal: 10,
    fontSize: 15,
    color: C.text,
    borderWidth: 1,
    borderColor: C.border,
  },
  header: { fontSize: 18, lineHeight: 24, color: C.text },
  small: { fontSize: 13, lineHeight: 18, color: C.textSecondary },
  name: { fontSize: 14, lineHeight: 20, color: C.text },
  warning: { fontSize: 13, lineHeight: 18, color: danger },
  link: { fontSize: 14, lineHeight: 20, color: C.primaryDark, paddingVertical: 4 },
  graph: { padding: 8, borderRadius: 12, backgroundColor: C.surface },
  launch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    backgroundColor: C.primaryBg,
    borderWidth: 1,
    borderColor: C.primaryLight,
    borderRadius: 12,
  },
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    backgroundColor: 'rgba(15,23,42,.56)',
  },
  modal: {
    width: '100%',
    maxWidth: 558,
    flexShrink: 1,
    maxHeight: '100%',
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: C.surface,
    paddingTop: 6,
  },
  body: { flexShrink: 1, backgroundColor: C.background },
  list: { padding: 14, gap: 10 },
  top: { paddingHorizontal: 12, paddingBottom: 8, gap: 4 },
  tab: {
    backgroundColor: C.surfaceAlt,
    minHeight: 38,
    borderRadius: 10,
    flex: 1,
    paddingHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  active: { backgroundColor: C.primary },
  card: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    gap: 8,
  },
  bottom: { padding: 12, borderTopWidth: 1, borderTopColor: C.border, gap: 5 },
  apply: {
    minHeight: 46,
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: C.primary,
    padding: 12,
  },
  white: { fontSize: 15, textAlign: 'center', color: C.white },
});
