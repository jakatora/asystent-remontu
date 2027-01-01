import React, { useMemo, useState } from 'react';
import {
  Linking,
  Modal,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import { Action, Picture } from './ShopSearch';
import type { RoomDesign } from '@/types/room-designer';
import type { EditorAction } from '@/features/room-designer/reducer';
import {
  availableTrays,
  baseId,
  baseMatches,
  bathFor,
  bathInfo,
  cabinHeight,
  trayFit,
  trayProduct,
  traySize,
  trayInfo,
  showerAxisIssue,
  liftInput,
  type ShowerTray,
} from '@/features/room-designer/shower-trays';
import { fixtureMissing } from '@/features/room-designer/fixture-products';
import { formatPln, formatPlDate, itemUnitPrice } from '@/features/room-designer/room-cost';
import { stores } from '@/features/room-designer/store-finishes';
export type TrayRequest = { id?: string; key?: string };
const cm = (v: number) => String(Math.round(v * 100) / 100).replace('.', ',');
type Props = { design: RoomDesign; request: TrayRequest; close: () => void; save: (a: EditorAction) => void };

export function TrayPicker({ design, request, close, save }: Props) {
  const insets = useSafeAreaInsets();
  const showers = design.items.filter((t) => t.kind === 'shower');
  const initial =
    showers.find((i) => i.id === request.id) ??
    showers.find((i) => request.key && availableTrays(i).some((t) => baseId(t) === request.key)) ??
    showers[0];
  const [selected, select] = useState(initial?.id);
  const item = showers.find((i) => i.id === selected);
  const [key, setKey] = useState(request.key ?? initial?.showerBase?.key);
  const [lift, setLift] = useState(liftInput(trayProduct(key), initial));
  const [query, search] = useState('');
  const [count, show] = useState(8);
  const [store, setStore] = useState<ShowerTray['store']>();
  const base = trayProduct(key);
  const spec = item && bathFor(item);
  const choices = useMemo(() => (item ? availableTrays(item) : []), [item]);
  const matches = choices.filter(
    (t) => (!store || t.store === store) && (!query.trim() || baseMatches(t, query))
  );
  const level = /^\d{1,2}([,.]\d{1,2})?$/.test(lift.trim()) ? Number(lift.replace(',', '.')) : NaN;
  const preview = item && base ? trayFit(design, item, base, level) : undefined;
  const owned = (id: string) => design.ownedItemIds?.includes(id);
  const price = (t: ShowerTray) =>
    design.priceOverrides?.[baseId(t)] ?? design.goods?.find((g) => g.id === baseId(t))?.price ?? t.value;
  const pickedPrice = base && price(base);
  const cabinPrice =
    item &&
    (owned(item.id)
      ? 0
      : fixtureMissing(item, design)
        ? undefined
        : itemUnitPrice(item, design.priceOverrides, design));
  const prior = design.goods?.find((g) => g.id === key && g.unit === 'szt.' && g.quantity >= 1);
  const choose = (t?: ShowerTray) => {
    if (!t) {
      search('');
      setStore(undefined);
      show(8);
    }
    setKey(t && baseId(t));
    setLift(liftInput(t, item));
  };
  const summary = (t: ShowerTray) => (
    <View style={s.product}>
      <Picture id={'tray-photo-' + t.sku} uri={t.image} title={t.name} />
      <View style={s.copy}>
        <Txt w="semibold" style={s.name}>
          {t.name}
        </Txt>
        <Txt style={s.small}>
          {stores[t.store]} · {traySize(t)}
        </Txt>
        <Txt w="semibold" style={s.name}>
          {owned(baseId(t)) ? 'Mam już' : price(t) != null ? formatPln(price(t)!) : 'Brak ceny'}
        </Txt>
        {price(t) != null && !owned(baseId(t)) && (
          <Txt style={s.small}>
            {price(t) !== t.value ? 'Twoja cena' : 'Cena z ' + formatPlDate(t.fetchedAt)}
          </Txt>
        )}
      </View>
    </View>
  );
  return (
    <Modal transparent animationType="fade" onRequestClose={close}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[s.back, { paddingTop: insets.top + 10, paddingBottom: insets.bottom + 10 }]}
      >
        <View style={s.sheet}>
          <View style={s.header}>
            <View style={s.copy}>
              <Txt w="bold" style={s.title}>
                Brodzik do kabiny
              </Txt>
              {item && (
                <Txt style={s.small}>
                  {cm(item.widthM * 100)} × {cm(item.depthM * 100)} cm · kabina {cm(cabinHeight(item) * 100)}{' '}
                  cm
                </Txt>
              )}
            </View>
            <TouchableOpacity
              accessibilityLabel="Zamknij"
              accessibilityRole="button"
              onPress={close}
              style={s.close}
            >
              <Feather name="x" size={21} color={C.text} />
            </TouchableOpacity>
          </View>
          <ScrollView
            key={String(key) + selected}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={s.list}
          >
            {showers.length > 1 && (
              <View style={s.row}>
                {showers.map((s, i) => (
                  <Action
                    key={s.id}
                    active={selected === s.id}
                    label={'Kabina ' + (i + 1) + ' · ' + cm(s.widthM * 100) + '×' + cm(s.depthM * 100)}
                    press={() => {
                      select(s.id);
                      setKey(request.key ?? s.showerBase?.key);
                      setLift(liftInput(trayProduct(request.key ?? s.showerBase?.key), s));
                      search('');
                      setStore(undefined);
                      show(8);
                    }}
                  />
                ))}
              </View>
            )}
            {!item ? (
              <Txt style={s.name}>Najpierw ustaw prysznic w pokoju. Wybierz Meble, a następnie Prysznic.</Txt>
            ) : (
              <>
                {!!item.model && (
                  <View style={s.box}>
                    <Txt w="semibold" style={s.name}>
                      {item.model.name}
                    </Txt>
                    {!!bathInfo(spec) && <Txt style={s.small}>{bathInfo(spec)}</Txt>}
                  </View>
                )}
                {base && preview ? (
                  <>
                    {summary(base)}
                    <Txt style={s.small}>{trayInfo(base)}</Txt>
                    <View style={s.row}>
                      <Action label="Karta produktu ↗" press={() => void Linking.openURL(base.sourceUrl)} />
                      <Action label="Inny brodzik" id="tray-alternatives" press={() => choose()} />
                    </View>
                    <Txt w="semibold" style={s.name}>
                      Wysokość nad podłogą (cm)
                    </Txt>
                    <TextInput
                      testID="tray-lift"
                      accessibilityLabel="Wysokość brodzika nad podłogą w cm"
                      style={s.input}
                      value={lift}
                      keyboardType="decimal-pad"
                      maxLength={6}
                      onChangeText={setLift}
                    />
                    {base.titleHeightCm ? (
                      <Txt style={s.warning} testID="tray-discrepancy">
                        W nazwie produktu jest {cm(base.titleHeightCm)} cm, a w tabeli {cm(base.heightCm)} cm.
                        Sprawdź rysunek techniczny i wpisz, ile brodzik wystaje nad podłogę.
                      </Txt>
                    ) : (
                      <Txt style={s.small}>
                        Cały brodzik ma {cm(base.heightCm)} cm. Przy montażu wpuszczanym sprawdź w instrukcji,
                        jaka część wystaje ponad podłogę.
                      </Txt>
                    )}
                    {preview.problem ? (
                      base.titleHeightCm && !lift.trim() ? null : (
                        <Txt testID="tray-warning" style={s.warning}>
                          {preview.problem}
                        </Txt>
                      )
                    ) : (
                      <View style={[s.box, { backgroundColor: '#EAF7F1' }]} testID="tray-summary">
                        <Txt w="semibold" style={[s.name, { color: '#13573B' }]}>
                          Wysokość razem · {cm(preview.changed.heightM * 100)} cm
                        </Txt>
                        <Txt style={s.name}>
                          Do sufitu zostaje {cm((design.heightM - preview.changed.heightM) * 100)} cm
                        </Txt>
                        <Txt w="semibold" style={s.name}>
                          {cabinPrice != null && (pickedPrice != null || owned(baseId(base)))
                            ? (owned(item.id) || owned(baseId(base))
                                ? 'Do kupienia · '
                                : !item.model
                                  ? 'Zestaw orientacyjnie · '
                                  : 'Kabina i brodzik · ') +
                              formatPln(cabinPrice + (owned(baseId(base)) ? 0 : pickedPrice!))
                            : 'Brak pełnej ceny zestawu'}
                        </Txt>
                        {!!prior && item.showerBase?.key !== key && (
                          <Txt style={s.small}>Przeniesiemy jedną sztukę z zakupów na plan.</Txt>
                        )}
                      </View>
                    )}
                    <Txt style={s.small}>
                      Porównujemy rozmiar i kształt. Przed zakupem sprawdź rysunki obu produktów, miejsce na
                      syfon i zgodność profili z rantem{base.shape === 'round' ? ' oraz promień łuku' : ''}.
                    </Txt>
                    {!preview.problem && (
                      <Action
                        label="Zastosuj w projekcie"
                        id="tray-apply"
                        active
                        press={() =>
                          save({ type: 'fitTray', id: item.id, choice: preview.changed.showerBase })
                        }
                      />
                    )}
                  </>
                ) : spec?.trayIncluded ? (
                  <Txt style={s.name}>Brodzik jest w zestawie. Nie doliczamy drugiego.</Txt>
                ) : spec?.walkIn ? (
                  <Txt style={s.name}>
                    Ścianka walk-in wymaga indywidualnego porównania z rysunkiem odpływu. Wybrany brodzik
                    możesz dodać w Produktach.
                  </Txt>
                ) : (
                  <>
                    {spec?.trayIncluded == null && (
                      <Txt style={s.warning}>Sprawdź, czy kabina zawiera już brodzik.</Txt>
                    )}
                    <Txt w="semibold" style={s.name}>
                      Ten sam rozmiar i kształt · {choices.length}
                    </Txt>
                    <Txt style={s.small}>
                      Najpierw pokazujemy najtańsze brodziki z ceną katalogową. Potwierdź dopasowanie w
                      instrukcji montażu.
                    </Txt>
                    <TextInput
                      style={s.input}
                      accessibilityLabel="Wyszukaj brodzik"
                      testID="find-tray"
                      placeholder="Nazwa, kolor lub numer produktu"
                      placeholderTextColor={C.textMuted}
                      value={query}
                      onChangeText={(v) => {
                        search(v);
                        show(8);
                      }}
                    />
                    <View style={s.row}>
                      <Action
                        label="Wszystkie"
                        active={!store}
                        press={() => {
                          setStore(undefined);
                          show(8);
                        }}
                      />
                      {(['castorama', 'bricomarche', 'merkurymarket'] as const).map((v) => (
                        <Action
                          key={v}
                          id={'tray-store-' + v}
                          label={stores[v]}
                          active={v === store}
                          press={() => {
                            setStore(v);
                            show(8);
                          }}
                        />
                      ))}
                    </View>
                    {!matches.length && (
                      <Txt style={s.small}>
                        {choices.length
                          ? 'Brak wyników. Zmień sklep lub wyszukiwaną nazwę.'
                          : 'Nie ma brodzika o tych parametrach w katalogu. Sprawdź wymiary kabiny albo wyszukaj produkt ręcznie w Materiałach.'}
                      </Txt>
                    )}
                    {matches.slice(0, count).map((t) => (
                      <View key={baseId(t)} style={s.card}>
                        {summary(t)}
                        <Txt style={s.small}>{trayInfo(t)}</Txt>
                        <Action label="Sprawdź zestaw" id={'choose-tray-' + t.sku} press={() => choose(t)} />
                      </View>
                    ))}
                    {matches.length > count && <Action label="Pokaż więcej" press={() => show(count + 8)} />}
                  </>
                )}
                {!!item.showerBase &&
                  (showerAxisIssue(item, 0) ? (
                    <Txt style={s.warning}>
                      Przed odłączeniem brodzika obniż oś baterii poniżej {cm(cabinHeight(item) * 100)} cm.
                    </Txt>
                  ) : (
                    <Action
                      label="Odłącz brodzik"
                      id="tray-remove"
                      press={() => save({ type: 'fitTray', id: item.id })}
                    />
                  ))}
              </>
            )}
          </ScrollView>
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
    maxWidth: 550,
    width: '100%',
    maxHeight: '100%',
    backgroundColor: '#FFF',
    borderRadius: 18,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  close: { height: 44, width: 44, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 16, gap: 12 },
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
