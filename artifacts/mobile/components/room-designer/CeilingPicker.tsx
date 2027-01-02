import { finishDescription } from '@/features/room-designer/finish-properties';
import React, { useMemo, useState } from 'react';
import {
  View,
  Modal,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { RoomDesign } from '@/types/room-designer';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import { Action, Picture } from './ShopSearch';
import { CeilingPreview } from './CeilingPreview';
import { ceilingChoices, paintOptions, type CeilingOption } from '@/features/room-designer/ceiling';
import { formatPln, formatPlDate, formatPlNumber as num } from '@/features/room-designer/room-cost';
import { computeRoomAreas } from '@/features/room-designer/geometry';
import { storeLabel, stores, storeFor, type Store } from '@/features/room-designer/store-finishes';
import { sellerFor, checkPaintSeller } from '@/features/room-designer/cartons';
import { parseProductLink } from '@/features/room-designer/product-link';

type Props = {
  design: RoomDesign;
  initialId?: string;
  close: () => void;
  save: (materialId?: string) => void;
};
const price = (v: number | null) => (v == null ? 'Brak ceny' : formatPln(v));
function Offer({ offer, choose, selected }: { offer: CeilingOption; choose: () => void; selected: boolean }) {
  const { product: p, qty, added, wall, increment } = offer;
  return (
    <TouchableOpacity
      onPress={choose}
      testID={'ceil-offer-' + p.id}
      accessibilityRole="button"
      style={[s.card, selected && { borderColor: C.primary, backgroundColor: C.primaryBg }]}
    >
      <View style={s.product}>
        <View style={[s.swatch, { backgroundColor: p.color }]} />
        <View style={s.copy}>
          <Txt w="semibold" style={[s.small, { color: C.primary }]}>
            {storeLabel(p.sourceUrl)}
            {finishDescription(p) ? ' · ' + finishDescription(p) : ''}
            {selected ? ' · Wybrano' : ''}
          </Txt>
          <Txt w="semibold" style={s.name}>
            {p.namePl}
          </Txt>
        </View>
        <Feather name="chevron-right" size={18} color={C.textMuted} />
      </View>
      <View style={s.totals}>
        <Txt style={s.small}>
          {wall ? 'Ze ścian · ' : ''}
          {added ? added + ' × ' + p.formatLabel : 'Pozostały zapas'}
          {qty.unitPricePLN != null && added > 0 ? ' · ' + price(qty.unitPricePLN) + '/pusz.' : ''}
        </Txt>
        <Txt w="bold" style={s.name}>
          {price(increment)}
        </Txt>
      </View>
    </TouchableOpacity>
  );
}

function Details({
  design,
  offer,
  all,
  choose,
}: {
  design: RoomDesign;
  offer: CeilingOption;
  all: CeilingOption[];
  choose: (id: string) => void;
}) {
  const { product: p, wall, area, qty, increment, prior, custom, added } = offer;
  const alternatives = paintOptions(p, all);
  const ref = parseProductLink(p.sourceUrl);
  const seller = sellerFor(p.sourceUrl);
  const multipleStores = alternatives.some((o) => storeFor(o.product.sourceUrl) !== ref?.store);
  return (
    <>
      <View style={s.product}>
        <Picture
          uri={p.image}
          title={p.namePl}
          id="ceiling-photo"
          fallback={<View style={[s.swatch, { backgroundColor: p.color }]} />}
        />
        <View style={s.copy}>
          <Txt w="semibold" style={s.name}>
            {p.namePl}
          </Txt>
          <Txt style={s.small}>
            {storeLabel(p.sourceUrl)}
            {finishDescription(p) ? ' · ' + finishDescription(p) : ''}
            {seller ? ' · ' + seller : checkPaintSeller(ref?.store, ref?.sku) ? ' · sprawdź sprzedawcę' : ''}
          </Txt>
          {!!ref && /^\d+$/.test(ref.sku) && <Txt style={s.small}>Nr {ref.sku}</Txt>}
        </View>
      </View>
      <View style={s.preview}>
        <CeilingPreview design={design} color={p.color} />
      </View>
      <Txt style={s.small}>Zestawienie kolorów z projektem. Odcienie na ekranie są przybliżone.</Txt>
      <View style={s.box} testID="ceiling-quantity">
        <Txt w="semibold" style={s.name}>
          Sufit {num(area)} m²{wall ? ' + ściany ' + num(wall) + ' m²' : ''}
        </Txt>
        <Txt style={s.small}>
          {p.coats} warstwy · do {p.coverageM2PerLiter} m²/l · {Math.round(p.wasteRatio * 100)}% zapasu
        </Txt>
        <Txt style={s.name}>
          Potrzeba {num(qty.liters!, 1)} l · {qty.packages} × {p.formatLabel}
        </Txt>
        <View style={s.totals}>
          <Txt style={s.small}>
            {qty.unitPricePLN != null ? price(qty.unitPricePLN) + '/pusz.' : 'Wpisz cenę w kosztach'}
          </Txt>
          <Txt w="bold" style={s.name}>
            {price(qty.totalPLN)}
          </Txt>
        </View>
        {wall > 0 && (
          <Txt w="semibold" style={[s.name, { color: C.primaryDark }]}>
            {added
              ? 'Dodatkowe puszki na sufit · ' + added + ' szt. · ' + price(increment)
              : 'Na sufit wystarczy farba ze ścian · 0 zł'}
          </Txt>
        )}
        {qty.unitPricePLN != null && (
          <Txt style={s.small}>
            {custom ? 'Twoja cena' : 'Cena z ' + formatPlDate(p.fetchedAt)} · bez dostawy
          </Txt>
        )}
      </View>
      {prior && (
        <Txt style={s.warning}>
          Farba jest już na liście zakupów. Po zapisaniu obmiar zastąpi wpisaną ręcznie ilość.
        </Txt>
      )}
      {alternatives.length > 1 && (
        <>
          <Txt w="semibold" style={s.name}>
            {multipleStores ? 'Porównaj sklepy i pojemności' : 'Ten sam kolor i seria'} · koszt sufitu
          </Txt>
          <View style={s.row}>
            {alternatives.map((o) => (
              <Action
                key={o.product.id}
                id={'ceil-pack-' + o.product.id}
                press={() => choose(o.product.id)}
                active={p.id === o.product.id}
                label={
                  (multipleStores ? storeLabel(o.product.sourceUrl) + ' · ' : '') +
                  (o.added ? o.added + ' × ' : 'Zapas · ') +
                  o.product.formatLabel +
                  ' · ' +
                  price(o.increment)
                }
              />
            ))}
          </View>
        </>
      )}
    </>
  );
}

export function CeilingPicker({ design, initialId, close, save }: Props) {
  const insets = useSafeAreaInsets();
  const [chosen, select] = useState(initialId ?? design.ceilingPaintId);
  const [store, setStore] = useState<Store>();
  const [query, search] = useState('');
  const [limit, more] = useState(12);
  const all = useMemo(() => ceilingChoices(design), [design]);
  const results = useMemo(
    () => (query.trim() || store ? ceilingChoices(design, query, store) : all),
    [design, all, store, query]
  );
  const offer = all.find((o) => o.product.id === chosen);
  const wallPaints = all.filter((o) => o.wall > 0);
  const choose = (id: string) => {
    Keyboard.dismiss();
    select(id);
  };
  const change = (q: string) => {
    search(q);
    more(12);
  };
  const list = () => select(undefined);
  const area = computeRoomAreas(design).ceilingM2;
  const shops = (Object.keys(stores) as Store[]).filter((shop) =>
    all.some((o) => storeFor(o.product.sourceUrl) === shop)
  );
  return (
    <Modal visible transparent onRequestClose={offer ? list : close} animationType="fade">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[s.back, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 8 }]}
      >
        <View style={s.sheet} testID="ceiling-sheet">
          <View style={s.header}>
            {offer && (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Lista farb"
                testID="ceiling-back"
                onPress={list}
                style={[s.close, { marginLeft: -10 }]}
              >
                <Feather name="arrow-left" size={22} color={C.text} />
              </TouchableOpacity>
            )}
            <View style={s.copy}>
              <Txt w="bold" style={s.title}>
                Farba na sufit
              </Txt>
              <Txt style={s.small}>
                {num(area)} m² · {design.roomType === 'lazienka' ? 'do łazienki' : 'z zapasem 10%'}
              </Txt>
            </View>
            <TouchableOpacity
              onPress={close}
              testID="ceiling-close"
              style={s.close}
              accessibilityLabel="Zamknij bez zmian"
              accessibilityRole="button"
            >
              <Feather name="x" size={23} color={C.text} />
            </TouchableOpacity>
          </View>
          {offer ? (
            <>
              <ScrollView key="detail" contentContainerStyle={s.list}>
                <Details design={design} offer={offer} all={all} choose={choose} />
                <Action label="Wybierz inną farbę" press={list} id="ceiling-change" />
                {design.ceilingPaintId && (
                  <Action label="Usuń malowanie sufitu" press={() => save()} id="ceiling-remove" />
                )}
              </ScrollView>
              <View style={s.footer}>
                <TouchableOpacity
                  onPress={() => save(offer.product.id)}
                  testID="ceiling-apply"
                  style={s.apply}
                  accessibilityRole="button"
                >
                  <Txt w="bold" style={s.cta}>
                    Zobacz na suficie w 3D
                  </Txt>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <View style={{ paddingHorizontal: 13, paddingTop: 10 }}>
                <View style={s.search}>
                  <Feather name="search" size={17} color={C.textMuted} />
                  <TextInput
                    value={query}
                    onChangeText={change}
                    maxLength={100}
                    testID="ceiling-search"
                    style={s.field}
                    placeholder="Biała farba, H0912, Dulux…"
                    placeholderTextColor={C.textSecondary}
                    accessibilityLabel="Szukaj farby po nazwie lub kodzie"
                    autoCorrect={false}
                    returnKeyType="search"
                  />
                  {!!query && (
                    <TouchableOpacity
                      accessibilityRole="button"
                      accessibilityLabel="Wyczyść"
                      testID="ceiling-clear"
                      style={s.close}
                      onPress={() => change('')}
                    >
                      <Feather name="x-circle" size={19} color={C.textMuted} />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
              <ScrollView
                key={String(store) + query}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={s.list}
              >
                {shops.length > 1 && (
                  <View style={s.row}>
                    {shops.map((shop) => (
                      <Action
                        key={shop}
                        label={stores[shop]}
                        active={shop === store}
                        id={'ceiling-store-' + shop}
                        press={() => {
                          setStore(shop === store ? undefined : shop);
                          more(12);
                        }}
                      />
                    ))}
                  </View>
                )}
                {!store && !query.trim() && wallPaints.length > 0 && (
                  <>
                    <Txt style={s.name} w="semibold">
                      Farby z Twoich ścian
                    </Txt>
                    {wallPaints.map((o) => (
                      <Action
                        key={o.product.id}
                        label={o.product.namePl}
                        press={() => choose(o.product.id)}
                        id={'ceil-wall-' + o.product.id}
                      />
                    ))}
                  </>
                )}
                {results.length ? (
                  <>
                    <Txt style={s.small}>
                      Wyniki ({results.length}) · od najniższego kosztu dodatkowych puszek, bez dostawy
                    </Txt>
                    {results.slice(0, limit).map((o) => (
                      <Offer
                        key={o.product.id}
                        offer={o}
                        selected={o.product.id === design.ceilingPaintId}
                        choose={() => choose(o.product.id)}
                      />
                    ))}
                    {limit < results.length && (
                      <Action press={() => more(limit + 12)} id="ceiling-more" label="Pokaż więcej farb" />
                    )}
                  </>
                ) : (
                  <>
                    <Txt style={s.name} w="semibold">
                      Brak pasujących farb
                    </Txt>
                    <Txt style={s.small}>
                      Sprawdź nazwę lub kod.{' '}
                      {design.roomType === 'lazienka'
                        ? 'Pokazujemy tylko farby odpowiednie na sufit w łazience.'
                        : 'Pokazujemy tylko farby z danymi do obmiaru sufitu.'}
                    </Txt>
                    <Action
                      id="ceiling-reset"
                      label="Pokaż wszystkie pasujące do pokoju"
                      press={() => {
                        change('');
                        setStore(undefined);
                      }}
                    />
                  </>
                )}
              </ScrollView>
            </>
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
    height: '100%',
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
  row: { flexDirection: 'row', gap: 7, alignItems: 'center', flexWrap: 'wrap' },
  copy: { flex: 1, gap: 3, minWidth: 0 },

  totals: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  swatch: { height: 46, width: 46, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(30,40,58,.15)' },
  box: { backgroundColor: C.primaryBg, padding: 12, borderRadius: 12, gap: 5 },
  preview: { width: '100%', aspectRatio: 320 / 133, borderRadius: 12, overflow: 'hidden' },
  card: { padding: 11, gap: 9, borderRadius: 13, borderWidth: 1, borderColor: C.border },
  search: {
    height: 46,
    flexDirection: 'row',
    borderRadius: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
    gap: 6,
    borderColor: C.border,
    borderWidth: 1,
  },
  field: { color: C.text, flex: 1, minWidth: 0, fontSize: 15, height: 44 },
  apply: {
    backgroundColor: C.primary,
    borderRadius: 12,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  cta: { color: '#fff', fontSize: 15, textAlign: 'center' },
});
