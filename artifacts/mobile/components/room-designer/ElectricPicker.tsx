import React, { useMemo, useState } from 'react';
import {
  View,
  TextInput,
  ScrollView,
  Modal,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import type { PlacedItem, RoomDesign, RoomGood } from '@/types/room-designer';
import { createPlacedItem } from '@/features/room-designer/factory';
import { deviceFor, isDevice, type DeviceKind } from '@/features/room-designer/electric-kind';
import { deviceChoices, deviceOffer } from '@/features/room-designer/electric-products';
import {
  initialMount,
  mountLayout,
  mountSegments,
  type MountDraft,
} from '@/features/room-designer/wall-mount';
import { parseDecimal } from '@/features/room-designer/products';
import { formatPln } from '@/features/room-designer/room-cost';
import type { EditorAction } from '@/features/room-designer/reducer';
import { WallMountPanel } from './WallMountPanel';
import { Action, Picture } from './ShopSearch';

export type ElectricRequest = { point?: PlacedItem; good?: RoomGood };
type Props = {
  design: RoomDesign;
  request: ElectricRequest;
  close: () => void;
  save: (a: EditorAction) => void;
};
const row = {
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  flexWrap: 'wrap' as const,
  gap: 8,
};
const label = { fontSize: 15, lineHeight: 20, color: Colors.text };
const small = { fontSize: 13, lineHeight: 18, color: Colors.textSecondary };
const input = {
  backgroundColor: Colors.surface,
  color: Colors.text,
  fontSize: 16,
  paddingHorizontal: 12,
  minHeight: 44,
  borderColor: Colors.border,
  borderWidth: 1,
  borderRadius: 10,
};

export function ElectricPicker({ design, request, close, save }: Props) {
  const [kind, setKind] = useState<DeviceKind>(() =>
    request.good
      ? (deviceFor(request.good) ?? 'outlet')
      : request.point && isDevice(request.point.kind)
        ? request.point.kind
        : 'outlet'
  );
  const [query, setQuery] = useState('');
  const [good, pick] = useState(request.good);
  const [manual, setManual] = useState('');
  const [limit, setLimit] = useState(8);
  const [point, setPoint] = useState(request.point);
  const [draft, setDraft] = useState<MountDraft>();
  const created = useMemo(
    () => createPlacedItem(kind, design.lengthM / 2, design.widthM / 2),
    [kind, design.lengthM, design.widthM]
  );
  const item = point ?? created;
  const mount = draft ?? initialMount(design, item);
  const layout = good && mountLayout(design, item, mount);
  const stock = useMemo(() => deviceChoices(design, kind, query), [design, kind, query]);
  const offer = good && deviceOffer(design, good, point);
  const price = offer?.model.price ?? parseDecimal(manual, 0, 999999);
  const valid = !!offer && layout && !layout.error && (!manual.trim() || price != null);
  const points = design.items.filter((x) => x.kind === kind);
  const segments = mountSegments(design);
  function apply() {
    if (!offer || !valid) return;
    save({
      type: 'bindModel',
      id: item.id,
      draft: point ? undefined : item,
      mount,
      model: { ...offer.model, price },
      widthM: item.widthM,
      depthM: item.depthM,
      heightM: item.heightM,
    });
  }
  function changePoint(p?: PlacedItem) {
    setPoint(p);
    setDraft(undefined);
    setManual('');
  }
  function product(g: RoomGood, chosen = false) {
    const info = deviceOffer(design, g, point);
    if (!info) return null;
    const { model } = info;
    return (
      <View
        key={g.id}
        style={{ padding: 11, borderWidth: 1, borderColor: Colors.border, borderRadius: 14, gap: 9 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Picture uri={g.image} title={g.name} id={'device-' + g.id} />
          <View style={{ flex: 1, gap: 3 }}>
            <Txt w="semibold" style={label}>
              {g.name}
            </Txt>
            <Txt style={small}>
              {[g.store?.split(' · ')[0], model.fetchedAt?.split('-').reverse().join('.')]
                .filter(Boolean)
                .join(' · ')}
            </Txt>
          </View>
        </View>
        <View style={{ ...row, justifyContent: 'space-between' }}>
          <Txt w="bold" style={label}>
            {model.price == null ? 'Brak ceny' : formatPln(model.price) + ' / szt.'}
          </Txt>
          <Action
            id={(chosen ? 'change-' : 'choose-') + g.id}
            active={!chosen}
            label={chosen ? 'Zmień' : 'Wybierz'}
            hint={chosen ? 'Zmień produkt' : 'Wybierz ' + g.name}
            press={() => {
              pick(chosen ? undefined : g);
              setManual('');
              setDraft(undefined);
            }}
          />
        </View>
        {model.price != null && !model.fetchedAt && <Txt style={small}>Cena z projektu</Txt>}
        {(info.move || info.owned) && (
          <Txt testID={chosen ? 'device-transfer' : undefined} style={{ ...small, color: Colors.text }}>
            {info.owned
              ? 'Mam już · bez kosztu zakupu'
              : chosen
                ? 'Przeniesiemy 1 szt. z listy zakupów na plan. Koszt policzymy tylko raz.'
                : 'Na liście zakupów'}
          </Txt>
        )}
      </View>
    );
  }
  return (
    <Modal visible transparent onRequestClose={close}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 9,
          paddingVertical: 30,
          backgroundColor: 'rgba(15,23,42,0.54)',
        }}
      >
        <View
          style={{
            backgroundColor: Colors.surface,
            borderRadius: 19,
            paddingHorizontal: 14,
            paddingBottom: 13,
            paddingTop: 6,
            width: '100%',
            maxWidth: 540,
            maxHeight: '100%',
            gap: 6,
          }}
        >
          <View style={{ ...row, flexWrap: 'nowrap' }}>
            <Txt w="bold" style={{ ...label, flex: 1, fontSize: 18, lineHeight: 23 }}>
              {good ? 'Umieść na ścianie' : request.point ? request.point.name : 'Gniazdka i włączniki'}
            </Txt>
            <TouchableOpacity
              testID="device-close"
              accessibilityRole="button"
              accessibilityLabel="Zamknij"
              onPress={close}
              style={{ padding: 11 }}
            >
              <Feather name="x" size={21} color={Colors.text} />
            </TouchableOpacity>
          </View>
          <ScrollView
            key={good?.id ?? kind}
            keyboardShouldPersistTaps="handled"
            style={{ flexShrink: 1 }}
            contentContainerStyle={{ gap: 10, paddingBottom: 6 }}
          >
            {!good ? (
              <>
                {!request.point && (
                  <View style={row}>
                    {(['outlet', 'light-switch'] as const).map((k) => (
                      <Action
                        key={k}
                        id={'device-' + k}
                        label={k === 'outlet' ? 'Gniazdka' : 'Włączniki'}
                        active={k === kind}
                        press={() => {
                          setKind(k);
                          changePoint();
                          setQuery('');
                          setLimit(8);
                        }}
                      />
                    ))}
                  </View>
                )}
                <TextInput
                  testID="device-search"
                  accessibilityLabel="Szukaj osprzętu"
                  placeholderTextColor={Colors.textSecondary}
                  placeholder={kind === 'outlet' ? 'Np. czarne podwójne' : 'Np. schodowy Simon'}
                  value={query}
                  onChangeText={(v) => {
                    setQuery(v);
                    setLimit(8);
                  }}
                  style={input}
                />
                <Txt style={small}>
                  {stock.length ? 'Wyniki w aplikacji · ' + stock.length : 'Brak dopasowań. Zmień hasło.'}
                  {'\n'}Więcej modeli znajdziesz w sekcji Materiały → Produkty.
                </Txt>
                {stock.slice(0, limit).map((g) => product(g))}
                {stock.length > limit && (
                  <Action id="device-more" label="Pokaż więcej" press={() => setLimit((n) => n + 8)} />
                )}
                {request.point?.model && (
                  <Action
                    id="device-unbind"
                    label="Zostaw punkt bez produktu"
                    press={() => save({ type: 'unbindModel', id: request.point!.id })}
                  />
                )}
              </>
            ) : (
              <>
                {product(good, true)}
                {offer?.model.price == null && (
                  <>
                    <Txt style={small}>Twoja cena za sztukę w zł (opcjonalnie)</Txt>
                    <TextInput
                      testID="device-price"
                      accessibilityLabel="Cena za sztukę w zł"
                      keyboardType="decimal-pad"
                      maxLength={10}
                      value={manual}
                      onChangeText={setManual}
                      style={input}
                    />
                    {manual.trim() && price == null ? (
                      <Txt style={{ ...small, color: '#A61B1B' }}>Wpisz poprawną kwotę.</Txt>
                    ) : null}
                  </>
                )}
                {!request.point && points.length > 0 && (
                  <>
                    <Txt w="semibold" style={label}>
                      Nowy punkt czy zmiana na planie?
                    </Txt>
                    <View style={row}>
                      <Action
                        id="device-new"
                        active={!point}
                        label="Nowy punkt"
                        press={() => changePoint()}
                      />
                      {points.map((p, i) => {
                        const d = initialMount(design, p);
                        return (
                          <Action
                            key={p.id}
                            id={'device-existing-' + i}
                            label={
                              (segments.find((s) => s.id === d.segment)?.name ?? 'Ściana') +
                              ' · ' +
                              d.left +
                              ' / ' +
                              d.bottom +
                              ' cm'
                            }
                            active={p === point}
                            press={() => changePoint(p)}
                          />
                        );
                      })}
                    </View>
                  </>
                )}
                {point?.model && point.model.url !== good.url && (
                  <Txt style={small}>Zastąpisz produkt „{point.model.name}”.</Txt>
                )}
                <WallMountPanel design={design} item={item} draft={mount} onChange={setDraft} required />
                <Txt style={small}>
                  Symbol wskazuje położenie, bez rzeczywistych wymiarów produktu. Rozmieszczenie i dobór
                  osprzętu potwierdź z elektrykiem.
                </Txt>
              </>
            )}
          </ScrollView>
          {good && (
            <TouchableOpacity
              accessibilityRole="button"
              disabled={!valid}
              accessibilityState={{ disabled: !valid }}
              testID="device-apply"
              onPress={apply}
              style={{
                backgroundColor: valid ? Colors.primary : Colors.surfaceAlt,
                minHeight: 46,
                justifyContent: 'center',
                alignItems: 'center',
                borderRadius: 12,
              }}
            >
              <Txt w="bold" style={{ ...label, color: valid ? '#fff' : Colors.textSecondary }}>
                {manual.trim() && price == null
                  ? 'Popraw cenę'
                  : !layout
                    ? 'Sprawdź odległości'
                    : layout.error
                      ? 'Zmień położenie punktu'
                      : point
                        ? 'Zapisz zmianę'
                        : 'Dodaj punkt'}
              </Txt>
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
