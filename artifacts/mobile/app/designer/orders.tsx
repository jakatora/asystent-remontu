import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Linking,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRoomDesigner } from '@/context/RoomDesignerContext';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import { Picture } from '@/components/room-designer/ShopSearch';
import { shoppingRepo } from '@/db/repositories/shopping.repo';
import { storeCondition, cartonContents } from '@/features/room-designer/cartons';
import { DELIVERY_POSTCODE_KEY, parseSharedPostcode } from '@/features/pricing/deliveryPostcode';
import {
  asMoney,
  unitFor,
  buildOrders,
  changeRooms,
  pickRooms,
  quantityText,
  shoppingText,
  type OrderLine,
  type ShopOrder,
} from '@/features/room-designer/room-orders';
import {
  deliveryInfo,
  geoSource,
  geoLicense,
  postcodeAreas,
  localZone,
  zoneLabel,
  tariffChecked,
} from '@/features/room-designer/designer-delivery';
import { formatPlDate } from '@/features/room-designer/room-cost';
import type { ShoppingItem } from '@/types/domain';

const key = 'designer-orders-v1';
type Prefs = {
  prices: Record<string, number>;
  ids: string[];
  checked: string[];
  pickup: boolean;
  shareTools: boolean;
};
type Mode = 'pending' | 'all' | 'missing';
function preset(raw: string | null): Prefs {
  const v = raw ? JSON.parse(raw) : {};
  const valid = (a: unknown): a is string[] => Array.isArray(a) && a.every((s) => typeof s === 'string');
  if (!v || typeof v !== 'object' || (raw && (!valid(v.ids) || !valid(v.checked)))) throw Error('preferences');
  return {
    prices: v.prices && typeof v.prices === 'object' ? v.prices : {},
    ids: v.ids ?? [],
    checked: v.checked ?? [],
    pickup: v.pickup === true,
    shareTools: v.shareTools === true,
  };
}
const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  wrap: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  panel: {
    backgroundColor: C.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    padding: 15,
    gap: 12,
  },
  title: { fontSize: 17, color: C.text, lineHeight: 22 },
  small: { fontSize: 13, lineHeight: 19, color: C.textSecondary },
  label: { fontSize: 14, lineHeight: 20, color: C.text },
  action: { fontSize: 14, lineHeight: 20, color: C.primaryDark },
  chip: {
    borderRadius: 11,
    paddingHorizontal: 12,
    paddingVertical: 9,
    minHeight: 41,
    justifyContent: 'center',
    backgroundColor: C.surfaceAlt,
  },
  link: { minHeight: 36, justifyContent: 'center' },
  danger: { color: '#9F2618', fontSize: 13, lineHeight: 19 },
});
const green = '#166534';
function Choice({ label, active, press, id }: { label: string; active: boolean; press: () => void; id?: string }) {
  return (
    <TouchableOpacity
      testID={id}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={press}
      style={[s.chip, active && { backgroundColor: C.primary }]}
    >
      <Txt w="semibold" style={[s.label, active && { color: C.white }]}>
        {label}
      </Txt>
    </TouchableOpacity>
  );
}
function Link({ url, label }: { url: string; label: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <TouchableOpacity
      accessibilityRole="link"
      style={s.link}
      onPress={() => void Linking.openURL(url).catch(() => setFailed(true))}
    >
      <Txt w="semibold" style={s.action}>
        {label} ↗
      </Txt>
      {failed && (
        <Txt selectable style={s.small}>
          {url}
        </Txt>
      )}
    </TouchableOpacity>
  );
}
function feeText(order: ShopOrder) {
  const d = order.delivery;
  if (!order.pending) return 'Wszystko odhaczone';
  if (d.reason === 'stock') return 'Potwierdź dostępność i koszt dostawy w sklepie';
  if (d.reason === 'seller') return 'Potwierdź możliwość odbioru i koszt wysyłki dla każdej oferty.';
  if (d.reason === 'marketplace') return 'Tylko online · sprawdź koszt wysyłki u sprzedawcy';
  if (d.reason === 'stationary') return 'Ustal odbiór lub transport w sklepie';
  if (d.reason === 'pickup') return 'Odbiór własny';
  if (!order.store) return 'Wybierz sklep przed wyceną transportu';
  if (d.reason === 'missing') return 'Do wyceny dostawy potrzebna jest cena produktów';
  if (d.reason === 'expired') return 'Cennik wymaga odświeżenia';
  if (d.grosze != null) return 'Dostawa wg cennika · ' + asMoney(d.grosze);
  if (d.reason === 'choose') return 'Wybierz miejscowość dla podanego kodu';
  return 'Dostawa do potwierdzenia w sklepie';
}
type ChangePrice = (key: string, cents?: number) => void;
function MissingPrice({ line, save }: { line: OrderLine; save: ChangePrice }) {
  const [edit, show] = useState(false);
  const [value, setValue] = useState('');
  const number = Number(value.trim().replace(',', '.'));
  const valid = /^\d{1,8}(?:[.,]\d{1,2})?$/.test(value.trim()) && Number.isFinite(number);
  if (!edit)
    return (
      <TouchableOpacity
        accessibilityRole="button"
        style={s.link}
        testID={'price-for-' + line.parts[0].lineId}
        onPress={() => {
          setValue(line.price == null ? '' : (line.price / 100).toFixed(2).replace('.', ','));
          show(true);
        }}
      >
        <Txt w="semibold" style={s.action}>
          {line.entered ? 'Twoja cena na liście · Zmień' : 'Uzupełnij cenę'}
        </Txt>
      </TouchableOpacity>
    );
  return (
    <View style={{ gap: 7, backgroundColor: C.background, borderRadius: 10, padding: 12 }}>
      <Txt style={s.label}>Cena za 1 {line.unit} w zł</Txt>
      <TextInput
        testID="order-price"
        keyboardType="decimal-pad"
        maxLength={11}
        value={value}
        accessibilityLabel="Cena za jednostkę w zł"
        placeholder="0,00"
        placeholderTextColor={C.textMuted}
        onChangeText={setValue}
        style={{
          backgroundColor: C.white,
          color: C.text,
          borderColor: C.border,
          borderWidth: 1,
          fontSize: 16,
          padding: 10,
          borderRadius: 9,
          minHeight: 44,
        }}
      />
      <Txt style={s.small}>Cena dotyczy tej listy i ilości. Kosztorys pokoju pozostanie bez zmian.</Txt>
      {value !== '' && !valid && <Txt style={s.danger}>Podaj kwotę z maksymalnie dwoma miejscami po przecinku.</Txt>}
      <View style={s.wrap}>
        {valid && (
          <Choice
            active
            id="apply-order-price"
            label="Zapisz cenę"
            press={() => {
              save(line.key, Math.round(number * 100));
              show(false);
            }}
          />
        )}
        {line.entered && (
          <Choice
            active={false}
            label="Usuń cenę"
            press={() => {
              save(line.key);
              show(false);
            }}
          />
        )}
        <Choice active={false} label="Anuluj" press={() => show(false)} />
      </View>
    </View>
  );
}
function Product({ line, mark, save }: { line: OrderLine; mark: () => void; save: ChangePrice }) {
  const labels = [...new Set(line.parts.map((p) => p.roomName))];
  const reduced = line.separate > line.quantity + 1e-8;
  return (
    <View style={{ gap: 6, paddingTop: 14, borderTopWidth: 1, borderColor: C.border }}>
      <View style={[s.row, { alignItems: 'flex-start' }]}>
        {line.image && <Picture uri={line.image} />}
        <View style={{ flex: 1, gap: 3 }}>
          <Txt
            w="semibold"
            style={[s.label, line.done && { textDecorationLine: 'line-through', color: C.textSecondary }]}
          >
            {line.name}
          </Txt>
          <Txt style={s.small}>{labels.join(' · ')}</Txt>
          {line.unit==='opak.' && !!cartonContents(line.url,line.quantity) && <Txt style={s.small}>{cartonContents(line.url,line.quantity)}</Txt>}
          {!!storeCondition(line.url) && <Txt style={s.small}>{storeCondition(line.url)}.</Txt>}
          <Txt w="medium" style={s.label}>
            {quantityText(line.quantity)} {unitFor(line.quantity, line.unit)}
            {line.price != null && line.quantity !== 1 ? ' × ' + asMoney(line.price) : ''}
          </Txt>
          <Txt w="bold" style={line.amount != null ? s.title : s.danger}>
            {line.amount == null ? 'Brak ceny' : asMoney(line.amount)}
          </Txt>
        </View>
      </View>
      {line.pool && <Txt style={s.small}>Opakowania dobrane łącznie dla {line.parts.length} pomieszczeń</Txt>}
      {reduced && (
        <View style={{ backgroundColor: C.successBg, padding: 9, borderRadius: 9 }}>
          <Txt w="semibold" style={[s.small, { color: green }]}>
            {line.sharedTool ? 'Wspólne narzędzia' : 'Po połączeniu'} · {quantityText(line.separate)} →{' '}
            {quantityText(line.quantity)} {unitFor(line.quantity, line.unit)}
            {line.saving > 0 ? ' · mniej o ' + asMoney(line.saving) : ''}
          </Txt>
        </View>
      )}
      {!line.done && (line.amount == null || line.entered) && <MissingPrice line={line} save={save} />}
      {line.conflict && <Txt style={s.danger}>Różne ceny tego produktu. Sprawdź obie pozycje.</Txt>}
      {line.parts.some((p) => p.projectEdit) && <Txt style={s.small}>Uwzględniono zmianę z zakupów remontu.</Txt>}
      <View style={[s.wrap, { justifyContent: 'space-between' }]}>
        <TouchableOpacity
          accessibilityRole="checkbox"
          accessibilityLabel={'Kupione · ' + line.name}
          accessibilityState={{ checked: line.done }}
          aria-checked={line.done}
          testID={'mark-' + (line.sku ?? line.parts[0].lineId)}
          onPress={mark}
          style={[s.row, { minHeight: 42 }]}
        >
          <Feather name={line.done ? 'check-square' : 'square'} size={21} color={line.done ? green : C.primary} />
          <Txt w="medium" style={{ fontSize: 14, color: line.done ? green : C.primaryDark }}>
            {line.done ? 'Kupione' : 'Odhacz'}
          </Txt>
        </TouchableOpacity>
        {!!line.url && <Link url={line.url} label="Produkt" />}
      </View>
    </View>
  );
}
function Order({
  order,
  mode,
  mark,
  save,
}: {
  order: ShopOrder;
  mode: Mode;
  mark: (line: OrderLine) => void;
  save: ChangePrice;
}) {
  const [folded, toggle] = useState(false);
  const rows = order.lines.filter((l) => mode === 'all' || (!l.done && (mode === 'pending' || l.amount == null)));
  if (!rows.length) return null;
  const d = order.delivery;
  return (
    <View style={s.panel}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityState={{ expanded: !folded }}
        onPress={() => toggle(!folded)}
        style={s.row}
      >
        <View style={{ flex: 1, gap: 3 }}>
          <Txt w="bold" style={s.title}>
            {order.label}
          </Txt>
          <Txt style={s.small}>
            Do kupienia · {order.pending}
            {order.missing ? ' · bez ceny ' + order.missing : ''}
          </Txt>
          <Txt w="bold" style={s.title}>
            {order.missing ? 'Z ceną · ' : ''}
            {asMoney(order.subtotal)}
          </Txt>
        </View>
        <Feather name={folded ? 'chevron-down' : 'chevron-up'} size={19} color={C.primary} />
      </TouchableOpacity>
      {!folded && (
        <>
          <View style={{ gap: 4 }}>
            <Txt testID={order.verifySeller?'order-check-seller':undefined} w="medium" style={s.label}>
              {feeText(order)}
            </Txt>
            {d.reason === 'area' && (
              <Txt style={s.small}>
                {zoneLabel(d.area!)} · {formatPlDate(tariffChecked)}
                {d.threshold ? ' · bez opłaty powyżej ' + asMoney(d.threshold) : ''}
              </Txt>
            )}
            {order.pending > 0 && order.store && !order.seller && !order.verifySeller && d.reason !== 'pickup' && (
              <Link label="Warunki dostawy" url={deliveryInfo[order.store]} />
            )}
          </View>
          {rows.map((l) => (
            <Product key={l.key} line={l} save={save} mark={() => mark(l)} />
          ))}
        </>
      )}
    </View>
  );
}
export default function Orders() {
  const { room } = useLocalSearchParams<{ room?: string }>();
  const { designs, isLoading } = useRoomDesigner();
  const { width } = useWindowDimensions();
  const wide = width >= 860;
  const [prefs, setPrefs] = useState<Prefs>();
  const [postcode, setCode] = useState('');
  const [area, selectArea] = useState<string>();
  const [mode, setMode] = useState<Mode>('pending');
  const [reviews, setReviews] = useState<{ scope: string; items: ShoppingItem[] }>();
  const [loadingError, fail] = useState(false);
  const [savingError, warn] = useState(false);
  const [refresh, repeat] = useState(0);
  const [expanded, expand] = useState(false);
  const [notice, setNotice] = useState('');
  const [undo, setUndo] = useState<string>();
  const loaded = useRef(false);
  const sequence = useRef(Promise.resolve());
  useEffect(() => {
    if (isLoading || loaded.current) return;
    let current = true;
    Promise.all([AsyncStorage.getItem(key), AsyncStorage.getItem(DELIVERY_POSTCODE_KEY)])
      .then(([raw, zip]) => {
        if (!current) return;
        const saved = preset(raw);
        const ids = pickRooms(designs, [...saved.ids, ...(room ? [room] : [])]).map((d) => d.id);
        loaded.current = true;
        setPrefs({ ...saved, ids: ids.length || raw ? ids : designs.slice(0, 1).map((d) => d.id) });
        setCode(parseSharedPostcode(zip) ?? '');
        expand(designs.length <= 4 || !ids.length);
      })
      .catch(() => {
        if (current) fail(true);
      });
    return () => {
      current = false;
    };
  }, [isLoading, designs, room, refresh]);
  useEffect(() => {
    if (!prefs) return;
    let active = true;
    sequence.current = sequence.current
      .then(() => AsyncStorage.setItem(key, JSON.stringify(prefs)))
      .then(() => {
        if (active) warn(false);
      })
      .catch(() => {
        if (active) warn(true);
      });
    return () => {
      active = false;
    };
  }, [prefs]);
  const chosen = useMemo(() => pickRooms(designs, prefs?.ids ?? []), [designs, prefs?.ids]);
  const scope = JSON.stringify([...new Set(chosen.map((d) => d.projectId).filter(Boolean))].sort());
  useEffect(() => {
    let active = true;
    const ids = JSON.parse(scope) as string[];
    Promise.all(ids.map((id) => shoppingRepo.findByProject(id)))
      .then((items) => {
        if (active) setReviews({ scope, items: items.flat() });
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
    };
  }, [scope, refresh]);
  const settings = useMemo(
    () => ({
      postcode,
      area,
      prices: prefs?.prices,
      pickup: prefs?.pickup ?? false,
      shareTools: prefs?.shareTools ?? false,
    }),
    [postcode, area, prefs]
  );
  const [clock, setClock] = useState(Date.now);
  useEffect(() => {
    const tick = () => setClock(Date.now());
    const timer = setInterval(tick, 60000);
    const listener = AppState.addEventListener('change', tick);
    return () => {
      clearInterval(timer);
      listener.remove();
    };
  }, []);
  const result = useMemo(
    () => buildOrders(chosen, settings, reviews?.items, prefs?.checked, clock),
    [chosen, settings, reviews, prefs?.checked, clock]
  );
  const zones = postcodeAreas(postcode);
  const zone = localZone(postcode, area);
  const tools = result.lines.some((l) => l.sharedTool) || chosen.some((d) => d.goods?.some((g) => g.kind === 'tool'));
  if (loadingError)
    return (
      <View style={{ padding: 24, gap: 12 }}>
        <Txt style={s.danger}>
          Nie udało się odczytać zakupów. Wstrzymano podsumowanie, żeby nie policzyć kupionych produktów ponownie.
        </Txt>
        <Choice
          label="Spróbuj ponownie"
          active
          press={() => {
            fail(false);
            repeat((n) => n + 1);
          }}
        />
      </View>
    );
  if (!prefs || isLoading) return <ActivityIndicator color={C.primary} style={{ padding: 36 }} />;
  function update(data: Partial<Prefs>) {
    setNotice('');
    setUndo(undefined);
    setMode('pending');
    setPrefs((current) => (current ? { ...current, ...data } : current));
  }
  function mark(k: string) {
    setPrefs((current) =>
      current
        ? {
            ...current,
            checked: current.checked.includes(k) ? current.checked.filter((a) => a !== k) : [...current.checked, k],
          }
        : current
    );
    setNotice('');
    setUndo(undo === k ? undefined : k);
  }
  const savePrice: ChangePrice = (k, amount) => {
    setPrefs((current) => {
      if (!current) return current;
      const prices = { ...current.prices };
      if (amount == null) delete prices[k];
      else prices[k] = amount;
      return { ...current, prices };
    });
    setNotice('');
    setUndo(undefined);
    setMode('pending');
  };
  async function share() {
    try {
      const message = shoppingText(result, settings);
      if (Platform.OS === 'web') {
        await navigator.clipboard.writeText(message);
        setNotice('Skopiowano pozostałe zakupy z linkami do produktów.');
      } else await Share.share({ message, title: 'Zakupy z pokoi' });
    } catch {
      setNotice('Nie udało się udostępnić listy. Spróbuj ponownie.');
    }
  }
  const roomSelection = (
    <View style={s.panel}>
      <TouchableOpacity
        style={s.row}
        testID="select-rooms"
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => expand(!expanded)}
      >
        <Feather name="layers" size={19} color={C.primary} />
        <Txt w="semibold" style={[s.title, { flex: 1 }]}>
          Wybrane pokoje · {chosen.length}
        </Txt>
        <Feather name={expanded ? 'chevron-up' : 'chevron-down'} size={19} color={C.primary} />
      </TouchableOpacity>
      {expanded ? (
        <View style={{ gap: 7 }}>
          {designs.some((d) => d.variantGroupId) && (
            <Txt style={s.small}>Z jednego pokoju wybierz jeden wariant. Nowy wybór zastąpi poprzedni.</Txt>
          )}
          {designs.map((d) => {
            const active = chosen.some((x) => x.id === d.id);
            return (
              <TouchableOpacity
                key={d.id}
                testID={'select-room-' + d.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: active }}
                aria-checked={active}
                onPress={() => update({ ids: changeRooms(designs, prefs.ids, d.id) })}
                style={[
                  s.row,
                  {
                    backgroundColor: active ? C.primaryBg : C.background,
                    borderRadius: 10,
                    padding: 10,
                    minHeight: 44,
                  },
                ]}
              >
                <Feather
                  name={active ? 'check-square' : 'square'}
                  size={19}
                  color={active ? C.primary : C.textSecondary}
                />
                <View style={{ flex: 1 }}>
                  <Txt w="medium" style={s.label}>
                    {d.name}
                  </Txt>
                  <Txt style={s.small}>
                    {quantityText(d.lengthM)} × {quantityText(d.widthM)} m
                  </Txt>
                </View>
              </TouchableOpacity>
            );
          })}
          {designs.length > 1 && (
            <View style={s.wrap}>
              <Choice
                label="Zaznacz wszystkie"
                id="select-all-rooms"
                active={false}
                press={() => {
                  const all = pickRooms(designs, [...designs.map((d) => d.id).reverse(), ...prefs.ids]);
                  update({ ids: all.map((d) => d.id) });
                }}
              />
              <Choice label="Wyczyść" active={false} press={() => update({ ids: [] })} />
            </View>
          )}
        </View>
      ) : (
        <Txt style={s.small}>{chosen.map((d) => d.name).join(' · ') || 'Wybierz pomieszczenia'}</Txt>
      )}
      {tools && chosen.length > 1 && (
        <TouchableOpacity
          accessibilityRole="checkbox"
          accessibilityState={{ checked: prefs.shareTools }}
          aria-checked={prefs.shareTools}
          style={[s.row, { minHeight: 40 }]}
          onPress={() => update({ shareTools: !prefs.shareTools })}
        >
          <Feather name={prefs.shareTools ? 'check-square' : 'square'} color={C.primary} size={19} />
          <Txt style={[s.label, { flex: 1 }]}>Użyję tych samych narzędzi w kolejnych pokojach</Txt>
        </TouchableOpacity>
      )}
    </View>
  );
  const location = (
    <View style={s.panel}>
      <View style={s.wrap}>
        <Choice
          label="Z dostawą"
          id="order-shipping"
          active={!prefs.pickup}
          press={() => update({ pickup: false })}
        />
        <Choice
          label="Odbiór własny"
          id="order-pickup"
          active={prefs.pickup}
          press={() => update({ pickup: true })}
        />
      </View>
      {prefs.pickup ? (
        <Txt style={s.small}>{result.unknown ? 'Część ofert może wymagać wysyłki. Sprawdź odbiór i koszt u sprzedawcy.' : 'Bez dojazdu. Dostępność odbioru sprawdź w sklepie.'}</Txt>
      ) : (
        <>
          <View style={s.row}>
            <TextInput
              testID="orders-zip"
              accessibilityLabel="Kod pocztowy dostawy"
              placeholder="00-000"
              placeholderTextColor={C.textMuted}
              value={postcode}
              keyboardType="number-pad"
              maxLength={6}
              onChangeText={(value) => {
                const digits = value.replace(/\D/g, '').slice(0, 5);
                setCode(digits.slice(0, 2) + (digits.length > 2 ? '-' + digits.slice(2) : ''));
                selectArea(undefined);
                setNotice('');
              }}
              style={{
                backgroundColor: C.background,
                borderRadius: 10,
                width: 100,
                padding: 10,
                borderWidth: 1,
                borderColor: C.border,
                color: C.text,
                fontSize: 17,
                minHeight: 46,
              }}
            />
            <Txt style={[s.label, { flex: 1 }]}>
              {zone
                ? zoneLabel(zone)
                : postcode.length < 6
                  ? 'Kod pocztowy dostawy'
                  : zones.length
                    ? 'Wybierz miejsce dostawy'
                    : 'Nie rozpoznano kodu'}
            </Txt>
          </View>
          {zones.length > 1 && (
            <View style={s.wrap}>
              {zones.map((z) => (
                <Choice
                  key={z}
                  id={'area-' + z}
                  active={z === zone}
                  label={zoneLabel(z, true)}
                  press={() => {
                    selectArea(z);
                    setNotice('');
                  }}
                />
              ))}
            </View>
          )}
          <Txt style={s.small}>
            Szacunek według cennika Merkury Market dla wybranych stref. Pozostałe dostawy sprawdź w sklepach.
          </Txt>
        </>
      )}
    </View>
  );
  const summary = (
    <View style={[s.panel, { gap: 9 }]}>
      <Txt w="semibold" style={[s.label, { color: C.primaryDark }]}>
        {!result.remaining
          ? 'Brak pozostałych zakupów'
          : result.final == null
            ? 'Suma częściowa'
            : prefs.pickup
              ? 'Produkty do odbioru'
              : 'Szacunek z dostawą'}
      </Txt>
      <Txt testID="orders-total" w="bold" style={{ fontSize: 27, color: C.text }}>
        {asMoney(result.total + result.shipping)}
      </Txt>
      <Txt style={s.small}>
        Produkty {asMoney(result.total)}
        {prefs.pickup
          ? ''
          : ' · policzona dostawa ' + (result.shipping || !result.unknown ? asMoney(result.shipping) : '—')}
      </Txt>
      {result.saving > 0 && (
        <Txt testID="combined-saving" w="semibold" style={[s.label, { color: green }]}>
          Razem o {asMoney(result.saving)} mniej niż osobno
        </Txt>
      )}
      {result.final == null && (
        <View style={{ gap: 3, backgroundColor: C.warningBg, padding: 10, borderRadius: 10 }}>
          {!!result.missing && <Txt style={s.label}>Pozycje bez ceny · {result.missing}</Txt>}
          {!!result.unknown && <Txt style={s.label}>Grupy bez wyceny dostawy · {result.unknown}</Txt>}
          <Txt style={s.small}>Brakujących kwot nie wliczono do sumy.</Txt>
        </View>
      )}
      <Txt style={s.small}>Bez robocizny. Sumujemy ilości z zapasem dla każdego pokoju. Przy automatycznym doborze w tym samym sklepie możemy zmienić rozmiary opakowań.</Txt>
      {!!result.covered && <Txt style={s.small}>Pominięto posiadane i kupione pozycje · {result.covered}</Txt>}
      {!!result.changed && <Txt style={s.small}>Korekty z zakupów remontu · {result.changed}</Txt>}
      {!!result.remaining && (
        <Choice
          id="orders-share"
          active
          label={Platform.OS === 'web' ? 'Kopiuj listę zakupów' : 'Udostępnij listę zakupów'}
          press={() => void share()}
        />
      )}
      {!!notice && (
        <Txt accessibilityLiveRegion="polite" style={s.small}>
          {notice}
        </Txt>
      )}
    </View>
  );
  const ready = scope === reviews?.scope;
  const display = chosen.length > 0 && ready;
  return (
    <>
      <Stack.Screen
        options={{
          headerLeft: () => (
            <TouchableOpacity
              accessibilityLabel="Wróć z zakupów"
              testID="back-orders"
              accessibilityRole="button"
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/designer'))}
              style={{ padding: 10, marginRight: 8 }}
            >
              <Feather name="arrow-left" size={21} color={C.text} />
            </TouchableOpacity>
          ),
        }}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        style={{ flex: 1, backgroundColor: C.background }}
        contentContainerStyle={{
          width: '100%',
          maxWidth: 1040,
          alignSelf: 'center',
          paddingHorizontal: width < 360 ? 10 : 17,
          paddingTop: 14,
          paddingBottom: 80,
          gap: 12,
        }}
      >
        {savingError && (
          <Txt accessibilityRole="alert" style={s.danger}>
            Nie udało się zapisać zaznaczeń na urządzeniu.
          </Txt>
        )}
        <View
          style={{ gap: 14, flexDirection: wide ? 'row' : 'column', alignItems: wide ? 'flex-start' : 'stretch' }}
        >
          <View style={[{ gap: 12 }, wide && { width: 350 }]}>
            {roomSelection}
            {!!chosen.length && location}
            {display && summary}
          </View>
          <View style={[{ gap: 12 }, wide && { flex: 1 }]}>
            {!chosen.length ? (
              <View style={s.panel}>
                <Txt style={s.label}>Zaznacz pokoje, żeby przygotować listę zakupów.</Txt>
                <Choice active label="Projektuj nowy pokój" press={() => router.push('/designer/new')} />
              </View>
            ) : !ready ? (
              <ActivityIndicator color={C.primary} />
            ) : (
              <>
                <View style={s.wrap}>
                  <Choice
                    active={mode === 'pending'}
                    id="orders-pending"
                    label={'Do kupienia ' + result.remaining}
                    press={() => setMode('pending')}
                  />
                  <Choice
                    active={mode === 'all'}
                    id="orders-all"
                    label={'Wszystkie ' + result.lines.length}
                    press={() => setMode('all')}
                  />
                  {!!result.missing && (
                    <Choice
                      active={mode === 'missing'}
                      label={'Bez ceny ' + result.missing}
                      press={() => setMode('missing')}
                    />
                  )}
                </View>
                {!!result.completed && (
                  <Txt style={s.small}>
                    Odhaczone · {result.completed}. Zaznaczenie dotyczy tej listy i ilości. Nie zmienia projektu
                    remontu.
                  </Txt>
                )}
                {!!undo && (
                  <TouchableOpacity
                    accessibilityRole="button"
                    testID="orders-undo"
                    style={s.link}
                    onPress={() => mark(undo)}
                  >
                    <Txt w="semibold" style={s.action}>
                      Cofnij ostatnie zaznaczenie
                    </Txt>
                  </TouchableOpacity>
                )}
                {mode === 'missing' && !result.missing && (
                  <Txt style={s.small}>Wszystkie pozostałe pozycje mają cenę.</Txt>
                )}
                {mode === 'pending' && !result.remaining && (
                  <Txt style={s.label}>Nic więcej do kupienia w wybranych pokojach.</Txt>
                )}
                {result.orders.map((order) => (
                  <Order
                    key={order.label}
                    order={order}
                    mode={mode}
                    save={savePrice}
                    mark={(line) => mark(line.key)}
                  />
                ))}
              </>
            )}
          </View>
        </View>
        {!prefs.pickup && !!chosen.length && (
          <View style={{ padding: 4 }}>
            <Txt style={s.small}>
              Kod sprawdzamy na urządzeniu. Dane kodów pocztowych przypisano do stref dostawy. Stan na 01.01.2027.
            </Txt>
            <View style={s.wrap}>
              <Link label="GeoNames" url={geoSource} />
              <Link label="CC BY 4.0" url={geoLicense} />
            </View>
          </View>
        )}
      </ScrollView>
    </>
  );
}
