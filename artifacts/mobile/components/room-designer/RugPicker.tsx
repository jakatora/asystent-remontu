import React, { useMemo, useState, useEffect } from 'react';
import {
  Modal,
  View,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Linking,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import { Action, Picture, endpoint } from './ShopSearch';
import { checkRugSeller } from '@/features/room-designer/rug-cards';
import { FloorPlanCanvas } from './FloorPlanCanvas';
import type { RoomDesign, PlacedItem, FixtureModel } from '@/types/room-designer';
import type { EditorAction } from '@/features/room-designer/reducer';
import { formatPln, formatPlDate } from '@/features/room-designer/room-cost';
import { stores, type Store } from '@/features/room-designer/store-finishes';
import {
  candidateForCard,
  browseFixtures,
  matchingCard,
  candidateForGood,
  type Candidate,
} from '@/features/room-designer/store-furniture';
import { alreadyOnList } from '@/features/room-designer/fixture-products';
import { createPlacedItem } from '@/features/room-designer/factory';
import { rugZones, locateRug, rugColour, fitsRug } from '@/features/room-designer/rug-layout';
import { rugShape, rugSizeHint, type RugShape } from '@/features/room-designer/rug-size';
import { parseProductLink } from '@/features/room-designer/product-link';
import { asShopGood, isWithdrawn } from '@/features/room-designer/local-shop';
import { searchShops, parseDecimal } from '@/features/room-designer/products';
export type RugRequest = { id?: string; selection?: Candidate };
type Props = { design: RoomDesign; request: RugRequest; close: () => void; save: (a: EditorAction) => void };
const cm = (v?: number | null) => (v == null ? '' : String(Math.round(v * 100) / 100).replace('.', ','));
const shapes = { rectangle: 'Prostokąt', round: 'Koło', oval: 'Owal' };
const allStores = Object.keys(stores) as Store[];
const qty = (c: Candidate) =>
  c.card?.widthCm && c.card.depthCm
    ? cm(c.card.widthCm) + ' × ' + cm(c.card.depthCm) + ' cm'
    : 'Sprawdź rozmiar';
const find = (m: FixtureModel): Candidate => ({ kind: 'rug', model: m, card: matchingCard(m.url) });
const shapeLabel = (shape?: RugShape) => (shape ? ' · ' + shapes[shape] : '');
const skip = () => {};
function Product({ entry, detail = false }: { entry: Candidate; detail?: boolean }) {
  const { model, card } = entry;
  const product = parseProductLink(model.url);
  return (
    <View style={s.product}>
      <Picture uri={model.image} title={model.name} id={'rug-photo-' + product?.sku} />
      <View style={s.copy}>
        <Txt style={s.small}>
          {product && stores[product.store]}
          {model.price != null && model.fetchedAt ? ' · ' + formatPlDate(model.fetchedAt) : ''}
        </Txt>
        <Txt w="semibold" style={s.name}>
          {model.name}
        </Txt>
        {!detail && card && (
          <Txt style={s.small}>
            {qty(entry)}
            {card.rug?.suggested ? ' z nazwy' : ''}
            {shapeLabel(card.rug?.shape)}
          </Txt>
        )}
        <Txt w="bold" style={{ color: C.primary, fontSize: 15 }}>
          {model.price != null ? formatPln(model.price) + ' / szt.' : 'Brak ceny'}
        </Txt>
      </View>
    </View>
  );
}
function Catalog({ design, choose }: { design: RoomDesign; choose: (item: Candidate) => void }) {
  const [query, search] = useState(''),
    [store, filter] = useState<Store>(),
    [fit, limit] = useState(false),
    [cheap, priceSort] = useState(false);
  const [online, mode] = useState(false),
    [after, page] = useState(0),
    [attempt, retry] = useState(0),
    [take, more] = useState(8);
  const [web, setWeb] = useState<{ items: Candidate[]; next: number | null; error?: boolean }>();
  const zones = useMemo(() => rugZones(design), [design]);
  const words = /\bdywan(y)?\b/i.test(query) ? query : 'dywan ' + query;
  const results = useMemo(
    () =>
      online
        ? []
        : browseFixtures(design.roomType, words, store, 'rug', cheap).filter(
            (c) => !fit || (!c.rug?.suggested && fitsRug(zones, c.widthCm, c.depthCm))
          ),
    [online, words, store, cheap, fit, design, zones]
  );
  useEffect(() => {
    if (!online || !endpoint) return;
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      searchShops(endpoint, words, ctrl.signal, store, after)
        .then((data) => {
          if (ctrl.signal.aborted) return;
          const items = data.items
            .filter(
              (h) =>
                /\bdywan\b/i.test(h.name) && !isWithdrawn(h.url) && !/^dywan sztuczna trawa/i.test(h.name)
            )
            .map((h) => candidateForGood(asShopGood(h)))
            .filter((r): r is Candidate => !!r && r.kind === 'rug');
          setWeb({ items, next: data.after });
        })
        .catch(() => {
          if (!ctrl.signal.aborted) setWeb({ items: [], next: null, error: true });
        });
    }, 340);
    return () => {
      ctrl.abort();
      clearTimeout(timer);
    };
  }, [online, store, words, after, attempt]);
  function reset() {
    retry((n) => n + 1);
    page(0);
    setWeb(undefined);
    more(8);
  }
  const items = online ? (web?.items ?? []) : results.slice(0, take).map(candidateForCard);
  return (
    <>
      <TextInput
        testID="rug-search"
        style={s.input}
        accessibilityLabel="Szukaj dywanu"
        placeholder="Np. beżowy 160 × 230"
        placeholderTextColor={C.textMuted}
        autoCorrect={false}
        value={query}
        onChangeText={(v) => {
          reset();
          search(v);
        }}
      />
      <View style={s.row}>
        <Action
          label="Karty w aplikacji"
          id="rug-local"
          active={!online}
          press={() => {
            mode(false);
            reset();
          }}
        />
        {!!endpoint && (
          <Action
            label="Szukaj online"
            id="rug-online"
            active={online}
            press={() => {
              mode(true);
              reset();
            }}
          />
        )}
      </View>
      <View style={s.row}>
        <Action
          label="Wszystkie"
          active={!store}
          press={() => {
            filter(undefined);
            reset();
          }}
        />
        {allStores.map((t) => (
          <Action
            key={t}
            id={'rug-store-' + t}
            label={stores[t]}
            active={store === t}
            press={() => {
              filter(t);
              reset();
            }}
          />
        ))}
      </View>
      {!online ? (
        <>
          <View style={s.row}>
            <Action
              id="rug-fit"
              label="Mieści się"
              active={fit}
              press={() => {
                limit(!fit);
                more(8);
              }}
            />
            <Action
              id="rug-cheapest"
              label="Z ceną od najtańszych"
              active={cheap}
              press={() => {
                priceSort(!cheap);
                more(8);
              }}
            />
          </View>
          <Txt style={s.small} testID="rug-results">
            Wyniki · {results.length}
            {fit ? ' · potwierdzony rozmiar, również po obrocie' : ''}
            {cheap ? ' · bez dostawy' : ''}
          </Txt>
          {!results.length && (
            <Txt style={s.warning}>Zmień rozmiar lub wyłącz filtry. Więcej dywanów znajdziesz online.</Txt>
          )}
        </>
      ) : (
        <Txt style={s.small} testID="rug-web-state">
          {!web
            ? 'Szukam w katalogu…'
            : web.error
              ? 'Nie udało się pobrać ofert. Wróć do kart w aplikacji.'
              : !items.length
                ? 'Brak dywanów na tej stronie.'
                : 'Katalog online · rozmiary z nazw wymagają potwierdzenia.'}
        </Txt>
      )}
      {online && web?.error && (
        <Action
          label="Spróbuj ponownie"
          id="rug-retry"
          press={() => {
            setWeb(undefined);
            retry((n) => n + 1);
          }}
        />
      )}
      {items.map((entry) => {
        const ref = parseProductLink(entry.model.url);
        return (
          <View key={entry.model.url} style={s.card}>
            <Product entry={entry} />
            <Action id={'rug-choose-' + ref?.sku} label="Przymierz w pokoju" press={() => choose(entry)} />
          </View>
        );
      })}
      {online ? (
        <View style={s.row}>
          {!!web?.next && (
            <Action
              id="rug-next"
              label="Następna strona"
              press={() => {
                setWeb(undefined);
                page(web.next!);
              }}
            />
          )}
          {after !== 0 && <Action label="Od początku" press={reset} />}
        </View>
      ) : (
        results.length > take && <Action label="Pokaż więcej" press={() => more(take + 10)} />
      )}
    </>
  );
}
function Fit({
  entry,
  replace,
  design,
  save,
  back,
}: {
  entry: Candidate;
  replace?: PlacedItem;
  design: RoomDesign;
  save: Props['save'];
  back: () => void;
}) {
  const { model, card } = entry;
  const same = !!replace && replace.model?.url === model.url;
  const current = same ? replace : undefined;
  const sku = parseProductLink(model.url);
  const hint = rugSizeHint(model.name, sku?.store === 'merkurymarket');
  const fixed = !!(card?.widthCm && card.depthCm && !card.rug?.suggested);
  const old = alreadyOnList(design, model.url);
  const [width, w] = useState(cm(current ? current.widthM * 100 : (card?.widthCm ?? hint?.widthCm)));
  const [depth, d] = useState(cm(current ? current.depthM * 100 : (card?.depthCm ?? hint?.depthCm)));
  const [thick, h] = useState(
    cm(
      current && !current.model?.rug?.visualHeight
        ? current.heightM * 1000
        : card?.heightCm
          ? card.heightCm * 10
          : null
    )
  );
  const suggestedShape = card?.rug?.shape ?? rugShape(model.name);
  const [shape, pick] = useState<RugShape>(current?.model?.rug?.shape ?? suggestedShape ?? 'rectangle');
  const [stripes, setStripes] = useState(!!current?.model?.rug?.stripes);
  const [confirmed, confirm] = useState(fixed || same);
  const userPrice = current
    ? design.priceOverrides?.[current.id]
    : old
      ? design.priceOverrides?.[old.id]
      : undefined;
  const [own, enter] = useState(cm(userPrice));
  const [anchor, setAnchor] = useState(replace?.id ?? '');
  const [turn, rotate] = useState(0);
  const draft = useMemo(
    () => createPlacedItem('rug', design.lengthM / 2, design.widthM / 2, { name: 'Dywan' }),
    [design]
  );
  const zones = useMemo(() => rugZones(design), [design]);
  const base = replace ?? draft;
  const widthCm = parseDecimal(width, 20, 1200),
    depthCm = shape === 'round' ? widthCm : parseDecimal(depth, 20, 1200);
  const height = parseDecimal(thick, 1, 100),
    unitPrice = parseDecimal(own, 0.01, 999999);
  const focus = design.items.find((t) => t.id === anchor);
  const rug = { shape, stripes: stripes || undefined, visualHeight: !height || undefined } as const;
  const candidate =
    widthCm && depthCm
      ? {
          ...base,
          widthM: widthCm / 100,
          depthM: depthCm / 100,
          heightM: (height ?? 10) / 1000,
          model: { ...model, rug },
          materials: current?.materials,
          color: current?.color ?? rugColour(card?.colour || model.name),
          x: focus?.x ?? design.lengthM / 2,
          y: focus?.y ?? design.widthM / 2,
          rotationDeg: ((focus?.rotationDeg ?? 0) + turn) % 360,
        }
      : undefined;
  const preview = candidate && locateRug(zones, candidate, !turn);
  const switched = preview && candidate && preview.rotationDeg !== candidate.rotationDeg;
  const shifted =
    preview && candidate && Math.hypot(preview.x - candidate.x, preview.y - candidate.y) > 0.005;
  const under = design.items.filter((t) =>
    ['coffee-table', 'dining-table', 'desk', 'bed', 'sofa', 'armchair'].includes(t.kind)
  );
  const owned = same ? design.ownedItemIds?.includes(base.id) : old && design.ownedItemIds?.includes(old.id);
  const cost = unitPrice ?? model.price ?? (!same ? old?.price : undefined);
  const invalidList =
    old && !same && (old.unit !== 'szt.' || !Number.isInteger(old.quantity) || old.quantity < 1);
  const error = invalidList
    ? 'Popraw liczbę sztuk w zakupach przed przeniesieniem.'
    : !candidate
      ? 'Wpisz wymiary od 20 do 1200 cm.'
      : !preview
        ? 'Dywan wychodzi poza pokój. Zmień ułożenie lub rozmiar.'
        : thick.trim() && !height
          ? 'Wpisz od 1 do 100 mm.'
          : height && card?.rug?.pileMm && height < card.rug.pileMm
            ? 'Grubość jest mniejsza niż wysokość runa.'
            : own.trim() && (!unitPrice || !/^[0-9]+([.,]\d{1,2})?$/.test(own.trim()))
              ? 'Sprawdź cenę za sztukę.'
              : undefined;
  const ready = !!preview && !error && confirmed;
  const place = () => {
    if (!preview || !ready || !preview.model) return;
    save({
      type: 'bindModel',
      id: base.id,
      draft: replace ? undefined : draft,
      model: preview.model,
      widthM: preview.widthM,
      depthM: preview.depthM,
      heightM: preview.heightM,
      rugPosition: { x: preview.x, y: preview.y, rotationDeg: preview.rotationDeg, unitPrice },
    });
  };
  function field(label: string, id: string, value: string, set: (v: string) => void, isSize = false) {
    return (
      <View style={{ flex: 1, minWidth: 95, gap: 5 }}>
        <Txt style={s.small}>{label}</Txt>
        <TextInput
          testID={'rug-' + id}
          value={value}
          onChangeText={(v) => {
            set(v);
            if (isSize) confirm(false);
          }}
          style={s.input}
          accessibilityLabel={label}
          keyboardType="decimal-pad"
          maxLength={10}
        />
      </View>
    );
  }
  return (
    <>
      <ScrollView key={model.url} contentContainerStyle={s.list} keyboardShouldPersistTaps="handled">
        <Product entry={entry} detail />
        {checkRugSeller(sku?.store, sku?.sku, model.name) && (
          <Txt style={s.warning}>
            Ofertę może realizować partner Leroy Merlin. Sprawdź sprzedawcę, odbiór i wysyłkę.
          </Txt>
        )}
        <View style={s.row}>
          <Action id="rug-back" label="Inny dywan" press={back} />
          {sku && (
            <Action
              label="Karta sklepu"
              press={() => {
                void Linking.openURL(sku.url).catch(() => {});
              }}
            />
          )}
        </View>
        {fixed ? (
          <Txt style={s.name} w="semibold">
            {qty(entry)}
            {shapeLabel(suggestedShape)} · rozmiar z karty
          </Txt>
        ) : (
          <>
            <Txt style={s.small}>
              {hint
                ? 'Wymiary z nazwy. Sprawdź je na karcie produktu.'
                : 'Wpisz rozmiar wybranego wariantu ze sklepu.'}
            </Txt>
            <View style={s.row}>
              {field(shape === 'round' ? 'Średnica (cm)' : 'Szerokość (cm)', 'width', width, w, true)}
              {shape !== 'round' && field('Długość (cm)', 'depth', depth, d, true)}
            </View>
            <Action
              id="rug-confirm"
              label={confirmed ? 'Rozmiar potwierdzony' : 'Potwierdzam rozmiar'}
              active={confirmed}
              press={() => confirm(!confirmed && !!candidate)}
            />
          </>
        )}
        {(!suggestedShape || !fixed) && (
          <View style={s.row}>
            {(Object.keys(shapes) as RugShape[])
              .filter((v) => v !== 'round' || !fixed || card?.widthCm === card?.depthCm)
              .map((k) => (
                <Action
                  key={k}
                  id={'rug-shape-' + k}
                  label={shapes[k]}
                  active={k === shape}
                  press={() => {
                    pick(k);
                    if (!fixed) confirm(false);
                  }}
                />
              ))}
          </View>
        )}
        <View style={s.row}>
          <Action
            id="rug-stripes"
            label={stripes ? 'Pasy włączone' : 'Pokaż pasy'}
            active={stripes}
            press={() => setStripes(!stripes)}
          />
        </View>
        {preview && (
          <>
            <View
              pointerEvents="none"
              style={{ height: 210, borderRadius: 12, overflow: 'hidden' }}
              testID="rug-preview"
            >
              <FloorPlanCanvas
                design={{ ...design, items: [...design.items.filter((t) => t.id !== base.id), preview] }}
                selectedItemId={base.id}
                onSelectItem={skip}
                onMoveItem={skip}
              />
            </View>
            <Txt style={s.small} testID="rug-dimensions">
              {cm(preview.widthM * 100)} × {cm(preview.depthM * 100)} cm · {shapes[shape]} ·{' '}
              {preview.rotationDeg}°{switched ? ' · obrócono, żeby zmieścić' : ''}
              {shifted ? ' · przesunięto przy ścianie' : ''}. Kolor, obrys i wzór są poglądowe.
            </Txt>
          </>
        )}
        <View style={s.row}>
          {(shape !== 'round' || stripes) && (
            <Action
              id="rug-turn"
              label="Obróć o 90°"
              press={() =>
                rotate(
                  ((preview?.rotationDeg ?? candidate?.rotationDeg ?? 0) - (focus?.rotationDeg ?? 0) + 450) %
                    360
                )
              }
            />
          )}
          <Action
            label="Środek pokoju"
            active={!anchor}
            press={() => {
              setAnchor('');
              rotate(0);
            }}
          />
          {!!replace && (
            <Action
              label="Obecne miejsce"
              active={anchor === replace.id}
              press={() => {
                setAnchor(replace.id);
                rotate(0);
              }}
            />
          )}
          {under.map((t, i) => (
            <Action
              key={t.id}
              id={'rug-under-' + t.kind + '-' + i}
              label={'Pod meblem · ' + t.name}
              active={anchor === t.id}
              press={() => {
                setAnchor(t.id);
                rotate(0);
              }}
            />
          ))}
        </View>
        <View style={s.box}>
          {card?.heightCm ? (
            <Txt style={s.name}>Grubość · {cm(card.heightCm * 10)} mm</Txt>
          ) : (
            field('Grubość całkowita (mm, opcjonalnie)', 'thickness', thick, h)
          )}
          {card?.rug?.pileMm != null && <Txt style={s.small}>Wysokość runa · {cm(card.rug.pileMm)} mm</Txt>}
          {card?.rug?.antiSlip != null && (
            <Txt style={s.small}>Spód antypoślizgowy · {card.rug.antiSlip ? 'tak' : 'nie'}</Txt>
          )}
          <Txt style={s.small}>
            {!height ? 'W podglądzie przyjęto 10 mm. ' : ''}Przy drzwiach sprawdź prześwit razem z podkładem.
          </Txt>
        </View>
        {field('Twoja cena za sztukę (zł, opcjonalnie)', 'price', own, enter)}
        {old && !same && <Txt style={s.small}>Przeniesiemy jedną sztukę z listy zakupów na plan.</Txt>}
        {replace && !same && (
          <Txt style={s.small}>Zastąpisz element „{replace.model?.name ?? replace.name}”.</Txt>
        )}
        {same && (
          <Action
            id="rug-unlink"
            label="Odłącz produkt od dywanu"
            press={() => save({ type: 'unbindModel', id: base.id })}
          />
        )}
      </ScrollView>
      <View style={s.footer}>
        {error ? (
          <Txt style={s.warning} testID="rug-error">
            {error}
          </Txt>
        ) : !confirmed ? (
          <Txt style={s.small}>Potwierdź rozmiar wyżej.</Txt>
        ) : null}
        <TouchableOpacity
          testID="rug-apply"
          accessibilityRole="button"
          disabled={!ready}
          accessibilityState={{ disabled: !ready }}
          style={{
            backgroundColor: ready ? C.primary : '#E2E8F0',
            alignItems: 'center',
            padding: 13,
            borderRadius: 12,
          }}
          onPress={place}
        >
          <Txt w="semibold" style={{ color: ready ? '#FFFFFF' : '#475569', fontSize: 15 }}>
            {same ? 'Zapisz zmiany' : replace ? 'Zamień dywan' : 'Wstaw na plan'} ·{' '}
            {owned ? 'mam już' : cost != null ? formatPln(cost) : 'bez ceny'}
          </Txt>
        </TouchableOpacity>
      </View>
    </>
  );
}
export function RugPicker({ design, request, close, save }: Props) {
  const i = useSafeAreaInsets();
  const existing = design.items.filter((t) => t.kind === 'rug');
  const [id, select] = useState<string | undefined>(request.id ?? existing[0]?.id);
  const replace = existing.find((t) => t.id === id);
  const [entry, choose] = useState<Candidate | undefined>(
    request.selection ?? (request.id && replace?.model ? find(replace.model) : undefined)
  );
  return (
    <Modal transparent animationType="fade" onRequestClose={close}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[s.back, { paddingTop: i.top + 10, paddingBottom: i.bottom + 10 }]}
      >
        <View style={s.sheet}>
          <View style={s.header}>
            <View style={s.copy}>
              <Txt w="bold" style={s.title}>
                {entry ? 'Przymierz dywan' : 'Dywany'}
              </Txt>
              <Txt style={s.small}>
                {design.name} · {cm(design.lengthM * 100)} × {cm(design.widthM * 100)} cm
              </Txt>
            </View>
            <TouchableOpacity
              testID="rug-close"
              accessibilityRole="button"
              accessibilityLabel="Zamknij"
              onPress={close}
              style={s.close}
            >
              <Feather name="x" size={22} color={C.text} />
            </TouchableOpacity>
          </View>
          {!!existing.length && (
            <View style={{ paddingHorizontal: 14, paddingTop: 10 }}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator
                contentContainerStyle={{ gap: 6, paddingBottom: 8 }}
              >
                {existing.map((t, i) => (
                  <Action
                    id={'rug-replace-' + i}
                    key={t.id}
                    label={'Zamień dywan' + (existing.length > 1 ? ' ' + (i + 1) : '')}
                    active={id === t.id}
                    press={() => select(t.id)}
                  />
                ))}
                <Action id="rug-add" label="Dodaj nowy" active={!replace} press={() => select(undefined)} />
              </ScrollView>
            </View>
          )}
          <ScrollView
            style={entry ? { display: 'none' } : undefined}
            contentContainerStyle={s.list}
            keyboardShouldPersistTaps="handled"
          >
            {replace?.model && (
              <View style={s.box}>
                <Txt style={s.small}>Na planie · {replace.model.name}</Txt>
                <Action label="Edytuj ułożenie" id="rug-edit" press={() => choose(find(replace.model!))} />
              </View>
            )}
            <Catalog design={design} choose={choose} />
          </ScrollView>
          {entry && (
            <Fit
              key={entry.model.url + (id ?? '')}
              entry={entry}
              design={design}
              replace={replace}
              save={save}
              back={() => choose(undefined)}
            />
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
    maxHeight: '100%',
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
  row: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  copy: { flex: 1, gap: 3, minWidth: 0 },
  card: { gap: 10, padding: 12, borderWidth: 1, borderColor: C.border, borderRadius: 12 },
  box: { gap: 4, padding: 12, borderRadius: 12, backgroundColor: '#F1F5F9' },
  input: {
    paddingHorizontal: 12,
    minHeight: 44,
    color: C.text,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    fontSize: 15,
  },
});
