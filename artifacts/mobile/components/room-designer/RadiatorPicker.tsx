import React, { useState, useMemo } from 'react';
import {
  View,
  TouchableOpacity,
  Modal,
  KeyboardAvoidingView,
  TextInput,
  ScrollView,
  StyleSheet,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { RoomDesign } from '@/types/room-designer';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import { Action, Picture } from './ShopSearch';
import {
  windowSpaces,
  findRadiators,
  heatSize,
  type HeatFilter,
} from '@/features/room-designer/radiator-fit';
import { heatDescription } from '@/features/room-designer/radiators';
import { candidateForCard, type Candidate } from '@/features/room-designer/store-furniture';
import { cmText } from '@/features/room-designer/wall-mount';
import { stores, type Store } from '@/features/room-designer/store-finishes';
import { formatPln, formatPlDate } from '@/features/room-designer/room-cost';

const initial: HeatFilter = { q: '', bottom: '10', gap: '5', pitch: '', complete: false };
type Props = { visible: boolean; design: RoomDesign; close: () => void; choose: (c: Candidate) => void };
export function RadiatorPicker({ visible, design, close, choose }: Props) {
  const [filter, set] = useState(initial);
  const [more, setMore] = useState(false);
  const [limit, show] = useState(12);
  const windows = useMemo(() => windowSpaces(design), [design]);
  const results = useMemo(() => findRadiators(design, filter), [design, filter]);
  const pad = useSafeAreaInsets();
  const { space } = filter;
  function update(values: Partial<HeatFilter>) {
    set((old) => ({ ...old, ...values }));
    show(12);
  }
  function number(key: 'bottom' | 'gap' | 'pitch', label: string) {
    return (
      <View style={s.slot}>
        <Txt style={s.caption}>{label}</Txt>
        <TextInput
          testID={'heat-' + key}
          value={filter[key]}
          maxLength={7}
          accessibilityLabel={label}
          placeholder={key === 'pitch' ? 'Dowolny' : 'cm'}
          keyboardType="decimal-pad"
          placeholderTextColor={C.textSecondary}
          style={s.input}
          onChangeText={(v) => update({ [key]: v })}
        />
      </View>
    );
  }
  const rows = results?.rows ?? [];
  return (
    <Modal visible={visible} transparent onRequestClose={close} animationType="fade">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[s.back, { paddingTop: pad.top + 8, paddingBottom: pad.bottom + 8 }]}
      >
        <View style={s.sheet}>
          <View style={s.head}>
            <Txt w="bold" style={s.title}>
              Grzejniki
            </Txt>
            <TouchableOpacity
              testID="heat-close"
              accessibilityRole="button"
              accessibilityLabel="Zamknij grzejniki"
              style={s.close}
              onPress={close}
            >
              <Feather name="x" size={23} color={C.text} />
            </TouchableOpacity>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.list}>
            <View style={s.search}>
              <Feather name="search" color={C.textSecondary} size={19} />
              <TextInput
                testID="heat-search"
                style={s.field}
                placeholder="np. czarny grzejnik, 120 × 60"
                accessibilityLabel="Szukaj grzejnika"
                placeholderTextColor={C.textSecondary}
                value={filter.q}
                onChangeText={(q) => update({ q })}
                maxLength={120}
              />
              {!!filter.q && (
                <TouchableOpacity
                  testID="heat-clear"
                  accessibilityRole="button"
                  accessibilityLabel="Wyczyść wyszukiwanie"
                  style={s.close}
                  onPress={() => update({ q: '' })}
                >
                  <Feather name="x-circle" size={19} color={C.textSecondary} />
                </TouchableOpacity>
              )}
            </View>
            <View style={s.row}>
              <Action
                id="heat-all"
                label="Wszystkie"
                active={!filter.type}
                press={() => update({ type: undefined })}
              />
              <Action
                id="heat-other"
                label="Pokojowe"
                active={filter.type === 'other'}
                press={() => update({ type: 'other' })}
              />
              <Action
                id="heat-bath"
                label="Łazienkowe"
                active={filter.type === 'bath'}
                press={() => update({ type: 'bath' })}
              />
            </View>
            {!!windows.length && (
              <View style={s.row}>
                <Action
                  id="heat-any"
                  label="Dowolna ściana"
                  active={!space}
                  press={() => update({ space: undefined })}
                />
                {windows.map((w, i) => (
                  <Action
                    key={w.id}
                    id={'heat-window-' + i}
                    label={windows.length === 1 ? 'Pod oknem' : 'Pod oknem · ' + w.name}
                    active={space?.id === w.id}
                    press={() => update({ space: w })}
                  />
                ))}
              </View>
            )}
            {!!space && (
              <View style={s.box} testID="heat-window-info">
                <Txt w="semibold" style={s.name}>
                  {space.name} · szer. {cmText(space.width)} cm
                </Txt>
                <Txt style={s.caption}>
                  Parapet na wysokości {cmText(space.sill)} cm. Grzejnik ustawimy na środku pod oknem.
                </Txt>
                <View style={s.row}>
                  {number('bottom', 'Nad podłogą (cm)')}
                  {number('gap', 'Do parapetu (cm)')}
                </View>
                {results && (
                  <Txt w="bold" style={s.accent}>
                    {results.maxHeight > 0
                      ? 'Maks. szer. × wys. · ' +
                        cmText(space.width) +
                        ' × ' +
                        cmText(results.maxHeight / 100) +
                        ' cm'
                      : 'Brak miejsca przy tych odstępach'}
                  </Txt>
                )}
                <Txt style={s.caption}>
                  Odstępy są przykładowe. Sprawdź wymagania producenta i głębokość z uchwytami.
                </Txt>
              </View>
            )}
            <View style={s.row}>
              <Action
                id="heat-more"
                label={
                  more
                    ? 'Ukryj filtry'
                    : filter.store
                      ? stores[filter.store] + ' · filtry'
                      : 'Sklep i rozstaw'
                }
                active={more || !!filter.store || !!filter.pitch}
                press={() => setMore(!more)}
              />
              <Action
                id="heat-full"
                label="Z głębokością"
                active={filter.complete}
                press={() => update({ complete: !filter.complete })}
              />
            </View>
            {more && (
              <View style={s.card}>
                <View style={s.row}>
                  {(Object.keys(stores) as Store[]).map((store) => (
                    <Action
                      key={store}
                      id={'heat-store-' + store}
                      label={stores[store]}
                      active={filter.store === store}
                      press={() => update({ store: filter.store === store ? undefined : store })}
                    />
                  ))}
                </View>
                {number('pitch', 'Rozstaw z karty (mm)')}
                <Txt style={s.caption}>
                  Porównaj rodzaj i położenie przyłączy w dokumentacji. Moc na kartach może dotyczyć różnych
                  warunków pomiaru.
                </Txt>
              </View>
            )}
            <View style={[s.row, { justifyContent: 'space-between' }]}>
              <Txt w="semibold" style={s.name} testID="heat-count">
                Modele · {rows.length}
              </Txt>
              <Action
                id="heat-reset"
                label="Wyczyść filtry"
                press={() => {
                  set(initial);
                  setMore(false);
                  show(12);
                }}
              />
            </View>
            {!rows.length ? (
              <Txt style={s.name}>
                {!results
                  ? 'Sprawdź wpisane odstępy i rozstaw.'
                  : space
                    ? 'Brak modeli przy tych wymiarach i filtrach. Sprawdź przeszkody pod oknem lub wybierz dowolną ścianę.'
                    : 'Brak pasujących modeli. Zmień wyszukiwanie lub filtry.'}
              </Txt>
            ) : (
              <Txt style={s.caption}>
                Od najniższej ceny za sztukę, bez dostawy. Wymiary to szerokość × wysokość.
              </Txt>
            )}
            {rows.slice(0, limit).map(({ p, mount, above }) => {
              const note = heatDescription(p.heat);
              return (
                <View key={p.sourceUrl} style={s.card} testID={'heat-card-' + p.sku}>
                  <View style={s.split}>
                    <Picture uri={p.image} title={p.name} id={'heat-photo-' + p.sku} />
                    <View style={s.copy}>
                      <Txt style={s.caption}>
                        {stores[p.store]}
                        {p.seller ? ' · ' + p.seller : ''}
                      </Txt>
                      <Txt style={s.name} w="semibold">
                        {p.name}
                      </Txt>
                      <Txt style={s.accent} w="bold">
                        {formatPln(p.value)} / szt.
                      </Txt>
                    </View>
                  </View>
                  <Txt w="semibold" style={s.name}>
                    {heatSize(p)}
                    {p.depthCm ? ' · gł. ' + cmText(p.depthCm / 100) + ' cm' : ' · uzupełnij głębokość'}
                  </Txt>
                  {!!note && <Txt style={s.caption}>{note}</Txt>}
                  {above != null && (
                    <Txt style={s.caption}>
                      Do parapetu zostaje {above} cm{!p.depthCm ? ' · sprawdź po wpisaniu głębokości' : ''}
                    </Txt>
                  )}
                  <View style={[s.row, { justifyContent: 'space-between' }]}>
                    <Txt style={s.caption}>{formatPlDate(p.fetchedAt)}</Txt>
                    <Action
                      id={'heat-use-' + p.sku}
                      label={mount ? 'Ustaw pod oknem' : 'Ustaw na planie'}
                      active
                      press={() => choose({ ...candidateForCard(p), mount })}
                    />
                  </View>
                </View>
              );
            })}
            {rows.length > limit && (
              <Action id="heat-next" label="Pokaż więcej modeli" press={() => show((n) => n + 12)} />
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
    paddingHorizontal: 8,
    backgroundColor: 'rgba(15,23,42,.48)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheet: {
    flex: 1,
    maxHeight: 920,
    maxWidth: 610,
    width: '100%',
    backgroundColor: C.surface,
    borderRadius: 18,
    overflow: 'hidden',
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  title: { flex: 1, fontSize: 19, lineHeight: 25, color: C.text },
  close: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  list: { padding: 13, gap: 11, paddingBottom: 24 },
  card: { borderRadius: 13, borderWidth: 1, borderColor: C.border, gap: 8, padding: 11 },
  box: { backgroundColor: C.primaryBg, borderRadius: 12, padding: 11, gap: 7 },
  split: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  copy: { flex: 1, gap: 3, minWidth: 0 },
  caption: { color: C.textSecondary, fontSize: 13, lineHeight: 18 },
  name: { color: C.text, fontSize: 14, lineHeight: 20 },
  accent: { color: C.primaryDark, fontSize: 15, lineHeight: 21 },
  row: { flexDirection: 'row', gap: 7, alignItems: 'center', flexWrap: 'wrap' },
  field: { fontSize: 15, flex: 1, height: 46, minWidth: 0, color: C.text },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 11,
    borderWidth: 1,
    borderColor: C.border,
    paddingLeft: 11,
    gap: 8,
  },
  input: {
    backgroundColor: C.surface,
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 10,
    height: 44,
    fontSize: 15,
    color: C.text,
  },
  slot: { flex: 1, minWidth: 109, gap: 4 },
});
