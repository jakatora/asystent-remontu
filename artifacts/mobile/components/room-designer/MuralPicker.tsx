import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Linking,
  Image,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import { Action, Picture, endpoint } from './ShopSearch';
import type { RoomDesign, RoomGood, WallMural, WallId } from '@/types/room-designer';
import { muralCards } from '@/features/room-designer/mural-catalog';
import {
  canPlaceMural,
  mainImage,
  muralLayout,
  muralChange,
  type MuralRect,
} from '@/features/room-designer/mural-layout';
import { paperSize } from '@/features/room-designer/paper-size';
import { shapedWallLength } from '@/features/room-designer/room-shape';
import { WALL_IDS, WALL_LABELS_PL, resolveWallSurface } from '@/features/room-designer/walls';
import { resolveWallMaterial } from '@/features/room-designer/finish-catalog';
import { parseDecimal, searchShops, shopQuery } from '@/features/room-designer/products';
import { productTerms, matchesTerms } from '@/features/room-designer/search';
import { isWithdrawn, asShopGood } from '@/features/room-designer/local-shop';
import type { EditorAction } from '@/features/room-designer/reducer';
import { formatPln, formatPlNumber } from '@/features/room-designer/room-cost';

export type MuralRequest = { wall: WallId | 'all'; good?: RoomGood; edit?: WallId };
type Props = {
  design: RoomDesign;
  request: MuralRequest;
  close: () => void;
  save: (a: Extract<EditorAction, { type: 'mural' }>) => void;
};
const cm = (n?: number) => (n == null ? '' : String(Math.round(n * 100) / 100).replace('.', ','));
const area = (n: number) => (n > 0.00001 && n < 0.005 ? '< 0,01 m²' : formatPlNumber(n) + ' m²');
const key = (g: RoomGood) => g.id.split(':').pop()!;
const chosenPrice = (design: RoomDesign, g: RoomGood) => design.priceOverrides?.[g.id] ?? g.price;
const positions = ['start', 'center', 'end'] as const;
const tints = ['#5C8071', '#9A7259', '#B0A4BF', '#648BA1', '#C18C92', '#333A44'];
function Badge({ good, design }: { good: RoomGood; design: RoomDesign }) {
  const c = muralCards.get(good.id),
    amount = chosenPrice(design, good);
  return (
    <View style={s.product}>
      <Picture uri={good.image} title={good.name} id={'mural-photo-' + key(good)} />
      <View style={s.copy}>
        <Txt w="semibold" style={s.name}>
          {good.name}
        </Txt>
        <Txt style={s.small}>{good.store}</Txt>
        <Txt w="bold" style={{ ...s.name, color: C.primary }}>
          {amount != null ? formatPln(amount) + ' / ' + (c ? 'komplet' : 'szt.') : 'Brak ceny'}
        </Txt>
      </View>
    </View>
  );
}

function Catalog({
  design,
  wall,
  choose,
  query,
  change,
}: {
  design: RoomDesign;
  wall: WallId;
  choose: (g: RoomGood) => void;
  query: string;
  change: (s: string) => void;
}) {
  const [fit, fitOnly] = useState(false),
    [cheap, sort] = useState(false),
    [limit, show] = useState(8);
  const [remote, setRemote] = useState<{ items: RoomGood[]; next: number | null; error?: boolean }>({
    items: [],
    next: null,
  });
  const [busy, loading] = useState(false),
    [after, cursor] = useState(0),
    [attempt, retry] = useState(0),
    [online, goOnline] = useState(false);
  const words = query
    .trim()
    .replace(/(\d)\s+na\s+(?=\d)/gi, '$1x')
    .replace(/\bfototapet(?:a|y|ę)?(?=\s|$)/gi, '')
    .trim();
  const request = 'fototapeta ' + words;
  const local = useMemo(() => {
    const { tokens, store } = shopQuery(words);
    if (store && store !== 'leroymerlin') return [];
    return Array.from(muralCards.values())
      .filter(
        (c) =>
          matchesTerms(
            productTerms(c.name + ' ' + c.sku + ' ' + c.seller + ' ' + c.widthCm + 'x' + c.heightCm),
            tokens
          ) && !isWithdrawn(c.sourceUrl)
      )
      .map((c) => asShopGood({ ...c, url: c.sourceUrl }));
  }, [words]);
  useEffect(() => {
    if (!online && words.length < 2) {
      loading(false);
      return;
    }
    const ac = new AbortController();
    loading(true);
    const id = setTimeout(() => {
      const timer = setTimeout(() => ac.abort(), 12000);
      searchShops(endpoint, request, ac.signal, undefined, after)
        .then((page) => {
          if (ac.signal.aborted) return;
          const next = page.items
            .filter((h) => !isWithdrawn(h.url))
            .map((h) => asShopGood(h))
            .filter(canPlaceMural);
          setRemote((prev) => ({ items: [...(after ? prev.items : []), ...next], next: page.after }));
        })
        .catch(() => {
          if (active) setRemote((prev) => ({ ...prev, error: true }));
        })
        .finally(() => {
          clearTimeout(timer);
          if (active) loading(false);
        });
    }, 360);
    let active = true;
    return () => {
      active = false;
      clearTimeout(id);
      ac.abort();
    };
  }, [request, after, attempt, online]);
  const width = shapedWallLength(design, wall);
  const rows = Array.from(new Map([...local, ...remote.items].map((g) => [g.id, g])).values()).filter((g) => {
    const c = muralCards.get(g.id);
    return !fit || (!!c && c.widthCm <= width * 100 + 0.01 && c.heightCm <= design.heightM * 100 + 0.01);
  });
  if (cheap) rows.sort((a, b) => (chosenPrice(design, a) ?? Infinity) - (chosenPrice(design, b) ?? Infinity));
  return (
    <>
      <TextInput
        testID="mural-search"
        accessibilityLabel="Wzór lub numer fototapety"
        value={query}
        placeholderTextColor={C.textSecondary}
        placeholder="Np. las, marmur, 350 × 250"
        maxLength={105}
        style={s.input}
        onChangeText={(v) => {
          change(v);
          show(8);
          cursor(0);
          setRemote({ items: [], next: null });
          goOnline(false);
        }}
      />
      <View style={s.row}>
        <Action label="Mieści się na ścianie" active={fit} id="mural-fit" press={() => fitOnly(!fit)} />
        <Action label="Od najtańszych" active={cheap} id="mural-sort" press={() => sort(!cheap)} />
      </View>
      <Txt style={s.small}>
        {rows.length} wczytanych · {cm(width * 100)} × {cm(design.heightM * 100)} cm
        {fit ? ' · potwierdzone rozmiary bez przycinania brzegów' : ''}
        {busy ? ' · szukam w sklepach…' : ''}
      </Txt>
      {remote.error ? (
        <View style={s.box}>
          <Txt style={s.small}>Brak połączenia z katalogiem online. Zapisane karty nadal działają.</Txt>
          <Action label="Spróbuj ponownie" press={() => retry(attempt + 1)} />
        </View>
      ) : null}
      {!busy && !rows.length && (
        <Txt style={s.small}>Brak pasujących wzorów. Skróć nazwę lub wyłącz filtr wymiarów.</Txt>
      )}
      {rows.slice(0, limit).map((g) => {
        const c = muralCards.get(g.id);
        return (
          <View key={g.id} style={s.card}>
            <Badge good={g} design={design} />
            <View style={{ ...s.row, alignItems: 'center', justifyContent: 'space-between' }}>
              <Txt style={s.small}>
                {c ? cm(c.widthCm) + ' × ' + cm(c.heightCm) + ' cm' : 'Sprawdź wymiary'}
              </Txt>
              <Action id={'mural-choose-' + key(g)} label="Przymierz" press={() => choose(g)} />
            </View>
          </View>
        );
      })}
      {rows.length > limit && <Action label="Pokaż więcej wzorów" press={() => show(limit + 10)} />}
      {!busy && !online && words.length < 2 && (
        <Action label="Szukaj też w sklepach" press={() => goOnline(true)} />
      )}
      {!busy && !!remote.next && (
        <Action
          id="mural-next"
          label="Pobierz kolejne ze sklepów"
          press={() => {
            cursor(remote.next!);
            show(limit + 20);
          }}
        />
      )}
    </>
  );
}

function Elevation({ design, wall, m }: { design: RoomDesign; wall: WallId; m: WallMural }) {
  const [failed, fail] = useState(false);
  const l = muralLayout(design, wall, m);
  const box = (r: MuralRect) => ({
    position: 'absolute' as const,
    left: `${(100 * r.left) / l.width}%` as const,
    top: `${(100 * (l.height - r.top)) / l.height}%` as const,
    width: `${(100 * (r.right - r.left)) / l.width}%` as const,
    height: `${(100 * (r.top - r.bottom)) / l.height}%` as const,
  });
  return (
    <View style={{ gap: 7 }} testID="mural-preview">
      <Txt style={s.small}>
        {WALL_LABELS_PL[wall]} · {cm(l.width * 100)} × {cm(l.height * 100)} cm · widok od środka
      </Txt>
      <View
        style={{
          alignSelf: 'center',
          width: '100%',
          maxWidth: Math.min(530, (250 * l.width) / l.height),
          aspectRatio: l.width / l.height,
          overflow: 'hidden',
          backgroundColor: '#F7F1E8',
          borderWidth: 1,
          borderColor: '#9C968F',
        }}
      >
        <View style={{ ...box(l.picture), backgroundColor: m.color, overflow: 'hidden' }}>
          {m.usePhoto && !failed && (
            <Image
              testID="mural-image"
              source={{ uri: m.good.image }}
              resizeMode="stretch"
              style={StyleSheet.absoluteFill}
              onError={() => fail(true)}
            />
          )}
        </View>
        {l.openings.map((o, i) => (
          <View
            key={i}
            style={{
              ...box(o),
              borderWidth: 2,
              borderColor: '#364765',
              backgroundColor: o.kind === 'door' ? '#FBF3DB' : '#C4E8FF',
              justifyContent: 'center',
              alignItems: 'center',
              overflow: 'hidden',
            }}
          >
            {(o.right - o.left) / l.width > 0.22 && (o.top - o.bottom) / l.height > 0.18 && (
              <Txt style={{ fontSize: 11, color: '#293D5B' }}>{o.kind === 'door' ? 'Drzwi' : 'Okno'}</Txt>
            )}
          </View>
        ))}
      </View>
      {failed && m.usePhoto && <Txt style={s.warning}>Zdjęcie niedostępne. Pokazuję kolor zastępczy.</Txt>}
      <View style={s.box}>
        <Txt w="semibold" style={s.name}>
          Na ścianie {area(l.covered)} · wolne {area(l.gap)}
        </Txt>
        <Txt style={s.small}>
          Do odcięcia przy krawędzi {area(l.cut)} · przy otworach {area(l.holes)}
        </Txt>
      </View>
    </View>
  );
}
function Fit({
  design,
  request,
  wall,
  good,
  save,
  back,
  wallTabs,
}: Omit<Props, 'close'> & { wall: WallId; good: RoomGood; back: () => void; wallTabs: React.ReactNode }) {
  const c = muralCards.get(good.id),
    existing = request.edit ? design.murals?.[request.edit] : undefined,
    old = existing?.good.id === good.id ? existing : undefined;
  const hint = c ? undefined : paperSize(good.name, 'mural');
  const [width, x] = useState(cm(old?.widthCm ?? c?.widthCm ?? hint?.widthCm)),
    [height, y] = useState(cm(old?.heightCm ?? c?.heightCm ?? hint?.heightCm));
  const [confirmed, confirm] = useState(!!old),
    [okCut, accept] = useState('');
  const [horizontal, setX] = useState<WallMural['horizontal']>(old?.horizontal ?? 'center'),
    [vertical, setY] = useState<WallMural['vertical']>(old?.vertical ?? 'center');
  const [color, tint] = useState(old?.color ?? tints[0]),
    [photo, showPhoto] = useState(old?.usePhoto ?? (!!c?.pattern && c.image === good.image));
  const [subtract, setSubtract] = useState(old?.subtractPaint ?? false);
  const [replace, allowReplace] = useState<WallId>();
  const [manual, price] = useState('');
  const prior = design.goods?.find((g) => g.id === good.id);
  const cost = manual.trim() ? parseDecimal(manual, 0.01, 999999.99) : undefined;
  const amount = cost ?? chosenPrice(design, good) ?? prior?.price;
  const widthCm = c?.widthCm ?? parseDecimal(width, 15, 2000),
    heightCm = c?.heightCm ?? parseDecimal(height, 15, 1000);
  const m: WallMural | undefined =
    widthCm && heightCm
      ? {
          good: { ...good, quantity: 1, price: good.price ?? prior?.price },
          widthCm,
          heightCm,
          panels: c?.panels,
          horizontal,
          vertical,
          color,
          usePhoto: photo,
          subtractPaint: subtract,
        }
      : undefined;
  const l = m && muralLayout(design, wall, m);
  const under = resolveWallMaterial(design, wall)?.wallFinish ?? resolveWallSurface(design, wall).finish;
  const cutsKey = [wall, widthCm, heightCm, horizontal, vertical].join('/');
  const needsCut = l && l.cut + l.holes > 0.00001;
  const replacing = design.murals?.[wall] && request.edit !== wall;
  const moving = request.edit && request.edit !== wall;
  const error = !m
    ? 'Rozmiar w cm · szerokość 15–2000, wysokość 15–1000.'
    : !c && !confirmed
      ? 'Potwierdź wymiar całego wzoru i jednostkę sprzedaży.'
      : moving && replacing
        ? 'Ta ściana ma już wzór. Wybierz wolną ścianę.'
        : replacing && !moving && replace !== wall
          ? 'Potwierdź zamianę wzoru na tej ścianie.'
          : !l?.covered
            ? 'Wzór mieści się w otworze. Zmień położenie.'
            : manual.trim() && (!cost || !/^\d+([.,]\d{1,2})?$/.test(manual.trim()))
              ? 'Sprawdź cenę za komplet.'
              : needsCut && cutsKey !== okCut
                ? 'Sprawdź i zaakceptuj docinki.'
                : !muralChange(design, wall, m, cost, request.edit)
                  ? 'Sprawdź jednostkę i liczbę sztuk na liście zakupów.'
                  : '';
  function apply() {
    if (!error && m) save({ type: 'mural', wall, mural: m, price: cost, from: request.edit });
  }
  const owned = design.ownedItemIds?.includes(good.id);
  return (
    <>
      <ScrollView contentContainerStyle={s.list} keyboardShouldPersistTaps="handled">
        <View style={s.row}>
          <Action id="mural-back" label="Inny wzór" press={back} />
          {good.url && <Action label="Sklep ↗" press={() => void Linking.openURL(good.url!)} />}
        </View>
        <Badge good={good} design={design} />
        {c ? (
          <Txt style={s.small}>
            1 komplet · {cm(c.widthCm)} × {cm(c.heightCm)} cm{c.panels ? ' · liczba pasów ' + c.panels : ''}
          </Txt>
        ) : (
          <>
            <Txt style={s.small}>
              {hint
                ? 'Wymiary z nazwy' + (hint.assumed ? ' bez jednostki. Przyjęto cm.' : '.')
                : 'Podaj wymiary gotowego obrazu.'}{' '}
              Sprawdź kolejność boków i cenę całego zestawu u sprzedawcy.
            </Txt>
            <View style={s.row}>
              {['Szer. (cm)', 'Wys. (cm)'].map((label, i) => (
                <View key={label} style={{ flex: 1, minWidth: 95, gap: 4 }}>
                  <Txt style={s.small}>{label}</Txt>
                  <TextInput
                    style={s.input}
                    accessibilityLabel={label}
                    keyboardType="decimal-pad"
                    maxLength={8}
                    testID={'mural-size-' + i}
                    value={i ? height : width}
                    onChangeText={(v) => {
                      confirm(false);
                      (i ? y : x)(v);
                    }}
                  />
                </View>
              ))}
            </View>
            <View style={s.row}>
              <Action
                label="Zamień boki"
                id="mural-reverse"
                press={() => {
                  x(height);
                  y(width);
                  confirm(false);
                }}
              />
              <Action
                label="Potwierdzam rozmiar i 1 komplet"
                id="mural-confirm"
                active={confirmed}
                press={() => confirm(!confirmed)}
              />
            </View>
          </>
        )}
        {c?.checkPanels && (
          <Txt style={s.warning}>
            Opis i tabela podają inną liczbę pasów. Przed zakupem sprawdź zawartość kompletu.
          </Txt>
        )}
        {wallTabs}
        {l && m && <Elevation key={good.id} design={design} wall={wall} m={m} />}
        <View style={s.row}>
          {positions.map((id, i) => (
            <Action
              key={id}
              id={'mural-x-' + id}
              label={['Z lewej', 'Środek', 'Z prawej'][i]}
              active={id === horizontal}
              press={() => setX(id)}
            />
          ))}
        </View>
        <View style={s.row}>
          {positions.map((id, i) => (
            <Action
              key={id}
              id={'mural-y-' + id}
              label={['Dół', 'Połowa', 'Góra'][i]}
              active={id === vertical}
              press={() => setY(id)}
            />
          ))}
        </View>
        {needsCut && (
          <View style={s.box}>
            <Txt style={s.name}>
              Utracisz {cm(((l.cut + l.holes) / (l.w * l.h)) * 100)}% wzoru. Sprawdź położenie ważnych detali.
            </Txt>
            <Action
              id="mural-cut"
              active={okCut === cutsKey}
              label={okCut === cutsKey ? 'Docinki zaakceptowane' : 'Akceptuję docinki'}
              press={() => accept(okCut === cutsKey ? '' : cutsKey)}
            />
          </View>
        )}
        {mainImage(good.image) && (
          <View style={{ gap: 5 }}>
            <Action
              id="mural-texture"
              active={photo}
              label={photo ? 'Pokaż jednolity kolor' : 'Użyj zdjęcia jako wzoru'}
              press={() => showPhoto(!photo)}
            />
            <Txt style={s.small}>
              {c?.pattern
                ? 'Podgląd z galerii produktu. Odcień i kadr mogą się różnić od wydruku.'
                : 'Zdjęcie sklepu może pokazywać aranżację lub fragment wzoru. Podgląd dopasuje je do wymiaru obrazu.'}{' '}
              Bez zdjęcia widać wybrany kolor.
            </Txt>
          </View>
        )}
        {!photo && (
          <View style={s.row}>
            {tints.map((t, i) => (
              <TouchableOpacity
                key={t}
                testID={'mural-tint-' + i}
                accessibilityRole="button"
                accessibilityLabel={['Zielony', 'Brązowy', 'Liliowy', 'Niebieski', 'Różowy', 'Grafitowy'][i]}
                accessibilityState={{ selected: color === t }}
                onPress={() => tint(t)}
                style={{
                  width: 37,
                  height: 37,
                  padding: 3,
                  borderWidth: 2,
                  borderRadius: 20,
                  borderColor: t === color ? C.primary : 'transparent',
                }}
              >
                <View style={{ backgroundColor: t, flex: 1, borderRadius: 20 }} />
              </TouchableOpacity>
            ))}
          </View>
        )}
        {under === 'paint' ? (
          <Action
            label={subtract ? 'Malowanie tylko poza wzorem' : 'Odlicz wzór od malowania'}
            active={subtract}
            id="mural-subtract"
            press={() => setSubtract(!subtract)}
          />
        ) : null}
        <Txt style={s.small}>
          {subtract && under === 'paint'
            ? 'Odliczenie dotyczy tylko ścian w całości przeznaczonych do malowania.'
            : 'Wykończenie pod wzorem pozostaje w kosztorysie.'}{' '}
          Obmiar nie obejmuje kleju ani zapasu montażowego.
        </Txt>
        {design.roomType === 'lazienka' && (
          <Txt style={s.warning}>Sprawdź u producenta, czy wzór nadaje się do pomieszczeń wilgotnych.</Txt>
        )}
        {replacing && !moving && (
          <Action
            id="mural-replace"
            label={replace === wall ? 'Zamiana zaakceptowana' : 'Zastąp poprzedni wzór'}
            active={replace === wall}
            press={() => allowReplace(replace === wall ? undefined : wall)}
          />
        )}
        {replacing && !moving && (
          <Txt style={s.warning}>Nowy komplet zastąpi poprzedni na tej ścianie i w kosztorysie.</Txt>
        )}
        {prior && old?.good.id !== good.id && design.murals?.[wall]?.good.id !== good.id && (
          <Txt style={s.small}>Użyję 1 szt. z listy zakupów.</Txt>
        )}
        {!owned && (
          <>
            <Txt style={s.small}>
              Twoja cena za komplet w zł (opcjonalna) · dla tego produktu w całym pokoju
            </Txt>
            <TextInput
              testID="mural-price"
              accessibilityLabel="Cena za komplet"
              maxLength={9}
              style={s.input}
              keyboardType="decimal-pad"
              placeholderTextColor={C.textSecondary}
              value={manual}
              placeholder={cm(chosenPrice(design, good)) || 'Brak ceny'}
              onChangeText={price}
            />
          </>
        )}
        {request.edit && (
          <Action
            id="mural-remove"
            label="Usuń ze ściany i z kosztorysu"
            press={() => save({ type: 'mural', wall: request.edit! })}
          />
        )}
      </ScrollView>
      <View style={s.footer}>
        {!!error && (
          <Txt style={s.small} testID="mural-error">
            {error}
          </Txt>
        )}
        <TouchableOpacity
          testID="mural-apply"
          accessibilityRole="button"
          disabled={!!error}
          accessibilityState={{ disabled: !!error }}
          onPress={apply}
          style={{
            backgroundColor: error ? '#E2E8F0' : C.primary,
            borderRadius: 12,
            padding: 13,
            alignItems: 'center',
          }}
        >
          <Txt w="semibold" style={{ fontSize: 15, color: error ? '#475569' : '#fff' }}>
            {moving
              ? 'Przenieś'
              : replacing
                ? 'Zastąp wzór'
                : request.edit
                  ? 'Zapisz zmiany'
                  : 'Nałóż na ścianę'}{' '}
            · {owned ? 'mam już' : amount != null ? formatPln(amount) : 'bez ceny'}
          </Txt>
        </TouchableOpacity>
      </View>
    </>
  );
}

export function MuralPicker(props: Props) {
  const { request, design, close } = props;
  const [wall, select] = useState<WallId>(
    request.wall === 'all' ? (WALL_IDS.find((w) => !design.murals?.[w]) ?? 'north') : request.wall
  );
  const [good, pick] = useState(
    request.good ?? (request.edit ? design.murals?.[request.edit]?.good : undefined)
  );
  const [query, change] = useState('');
  const i = useSafeAreaInsets();
  const wallTabs = (
    <View style={{ gap: 6 }}>
      <Txt w="semibold" style={s.name}>
        Ściana{design.shape && design.shape !== 'rect' ? ' · najdłuższy odcinek' : ''}
      </Txt>
      <View style={s.row}>
        {WALL_IDS.map((w) => (
          <Action
            key={w}
            id={'mural-wall-' + w}
            label={WALL_LABELS_PL[w] + (design.murals?.[w] ? ' •' : '')}
            active={wall === w}
            press={() => select(w)}
          />
        ))}
      </View>
    </View>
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
                {good ? 'Przymierz wzór' : 'Fototapety'}
              </Txt>
              <Txt style={s.small}>
                {design.name} · {WALL_LABELS_PL[wall]}
              </Txt>
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Zamknij"
              testID="mural-close"
              onPress={close}
              style={s.close}
            >
              <Feather name="x" size={22} color={C.text} />
            </TouchableOpacity>
          </View>
          {good ? (
            <Fit {...props} wallTabs={wallTabs} good={good} wall={wall} back={() => pick(undefined)} />
          ) : (
            <ScrollView contentContainerStyle={s.list} keyboardShouldPersistTaps="handled">
              {wallTabs}
              <Catalog design={design} wall={wall} choose={pick} query={query} change={change} />
            </ScrollView>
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
