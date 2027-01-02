import React, { useMemo, useState } from 'react';
import { View, TextInput, ScrollView, StyleSheet, Linking, TouchableOpacity } from 'react-native';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import type { RoomDesign } from '@/types/room-designer';
import {
  boardNote,
  canReplaceTop,
  measureCounters,
  selectedTops,
  topCaution,
  topChoices,
  worktopNotes,
} from '@/features/room-designer/worktops';
import { topSize, type Worktop } from '@/features/room-designer/worktop-index';
import { stores } from '@/features/room-designer/store-finishes';
import { formatPln } from '@/features/room-designer/room-cost';
import { compareWorktops } from '@/features/room-designer/worktop-comparison';
import { priorRoomOrders } from '@/features/room-designer/handle-comparison';
import { Action, Picture } from './ShopSearch';
import { DeliveryOptions, useDestination } from './DeliveryDestination';
import { OrderCost } from './OrderCost';

type Option = ReturnType<typeof topChoices>[number];
function Cuts({ item }: { item: Option }) {
  return (
    <View style={s.cuts} testID={'top-cuts-' + item.c.sku}>
      <Txt w="semibold" style={s.name}>
        Podział na odcinki
      </Txt>
      {item.boards.map((board, index) => (
        <View key={index} style={{ gap: 5 }}>
          <View style={s.bar} accessible={false}>
            {board.runs.map((r, j) => (
              <View
                key={r.number}
                style={{
                  flex: r.length,
                  backgroundColor: j % 2 === 0 ? C.primary : C.primaryDark,
                  borderRightWidth: 1,
                  borderRightColor: C.surface,
                }}
              />
            ))}
            {board.left > 0 && <View style={{ flex: board.left }} />}
          </View>
          <Txt style={s.text}>{boardNote(board, index)}</Txt>
          {board.runs.some((r) => r.depth < item.c.depth) && (
            <Txt style={s.text}>Do przycięcia także od tyłu. Zachowaj przednią krawędź.</Txt>
          )}
        </View>
      ))}
      <Txt style={s.text}>{topCaution}</Txt>
    </View>
  );
}
export function WorktopPicker({
  design,
  apply,
}: {
  design: RoomDesign;
  apply: (item: Option, replaceId?: string) => void;
}) {
  const [search, query] = useState('');
  const [thick, change] = useState('');
  const [shop, filter] = useState<Worktop['store']>();
  const [limit, show] = useState(6);
  const [detail, toggle] = useState('');
  const [confirm, review] = useState('');
  const [planOpen, setPlanOpen] = useState(false);
  const [whole, setWhole] = useState(true);
  const delivery = useDestination();
  const { destination } = delivery;
  const runs = useMemo(() => measureCounters(design), [design]);
  const saved = useMemo(() => selectedTops(design), [design]);
  const current = saved[0];
  const canEdit = canReplaceTop(design, saved);
  const previous = useMemo(() => worktopNotes(design), [design]);
  const prior = useMemo(
    () =>
      priorRoomOrders({ ...design, goods: design.goods?.filter((g) => g.id !== saved[0]?.id) }, destination),
    [design, saved, destination]
  );
  const inRoom = canEdit && whole && prior.size > 0;
  const options = useMemo(
    () => topChoices(design, search, shop, thick ? Number(thick) : undefined),
    [design, search, shop, thick]
  );
  const list = useMemo(
    () => compareWorktops(design, options, destination, inRoom ? prior : undefined),
    [design, options, destination, inRoom, prior]
  );
  const comparing = !!current && canEdit && inRoom && list.some((i) => i.difference != null);
  const priced = destination
    ? list.filter((i) => (comparing ? i.difference != null : i.quote?.change != null)).length
    : 0;
  const reset = () => {
    show(6);
    review('');
    toggle('');
  };
  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.list}>
      <View style={s.card} testID="top-measure">
        <Txt w="bold" style={s.name}>
          Blat nad dolnymi szafkami
        </Txt>
        {!runs.length ? (
          <Txt style={s.text}>
            Dodaj szafki dolne na planie, aby obliczyć długość blatu. Pomiń szafki z własnym blatem.
          </Txt>
        ) : (
          <>
            {runs.map((r) => (
              <Txt key={r.number} w="semibold" style={s.name}>
                Odcinek {r.number} · {topSize(r)}
                {r.sinks ? ' · zlew' : ''}
              </Txt>
            ))}
            <Txt style={s.text}>
              Każdy ciąg w jednym kawałku. Głębokość zależy od szafek i zlewu. Bez zlewu przyjmujemy co
              najmniej 60 cm.
            </Txt>
            <Txt style={s.text}>
              Sprawdź narożniki, występ poza front i czy szafki mają już blat. Wybór zmienia kosztorys. Widok
              3D pozostaje bez zmian.
            </Txt>
          </>
        )}
        {current && (
          <View style={{ gap: 4 }} testID="top-selected">
            <Txt w="semibold" style={s.name}>
              Na liście zakupów
            </Txt>
            {saved.map((g) => (
              <Txt key={g.id} style={s.text}>
                {g.quantity} szt. · {g.name}
              </Txt>
            ))}
            <Txt style={s.text}>{previous[1] ?? previous[0]}</Txt>
            {previous.length > 2 && (
              <>
                <Action
                  id="top-saved-plan"
                  label={planOpen ? 'Ukryj podział' : 'Sprawdź podział wybranego blatu'}
                  press={() => setPlanOpen(!planOpen)}
                />
                {planOpen && (
                  <View style={s.cuts} testID="top-saved-cuts">
                    {previous.slice(2).map((line, i) => (
                      <Txt key={i} style={s.text}>
                        {line}
                      </Txt>
                    ))}
                  </View>
                )}
              </>
            )}
            {!canEdit && (
              <Txt style={s.name}>Przed zamianą sprawdź osobne lub posiadane blaty w zakupach.</Txt>
            )}
          </View>
        )}
      </View>
      {!!runs.length && (
        <>
          <TextInput
            testID="top-search"
            accessibilityLabel="Szukaj blatu"
            placeholder="Np. czarny blat, dąb, kod"
            placeholderTextColor={C.textMuted}
            value={search}
            onChangeText={(v) => {
              query(v);
              reset();
            }}
            style={s.input}
          />
          <View style={s.wrap}>
            <Txt style={s.text}>Grubość w mm</Txt>
            <TextInput
              testID="top-thick"
              accessibilityLabel="Grubość blatu w milimetrach"
              placeholder="Dowolna"
              placeholderTextColor={C.textMuted}
              inputMode="numeric"
              keyboardType="number-pad"
              maxLength={3}
              value={thick}
              onChangeText={(v) => {
                change(v.replace(/\D/g, ''));
                reset();
              }}
              style={[s.input, { flex: 1, minWidth: 95 }]}
            />
          </View>
          <View style={s.wrap}>
            {([undefined, 'merkurymarket', 'leroymerlin', 'castorama', 'bricomarche'] as const).map((x) => (
              <Action
                id={'top-shop-' + (x ?? 'all')}
                key={x ?? 'all'}
                active={x === shop}
                press={() => {
                  filter(x);
                  reset();
                }}
                label={x ? stores[x] : 'Wszystkie'}
              />
            ))}
          </View>
          <DeliveryOptions form={delivery} prefix="top" />
          {canEdit && prior.size > 0 && (
            <View style={s.card}>
              <View style={s.wrap}>
                <Action
                  id="top-alone"
                  label="Tylko blaty"
                  active={!inRoom}
                  press={() => {
                    setWhole(false);
                    reset();
                  }}
                />
                <Action
                  id="top-room"
                  label="Z listą pokoju"
                  active={inRoom}
                  press={() => {
                    setWhole(true);
                    reset();
                  }}
                />
              </View>
              {inRoom && (
                <Txt style={s.text}>
                  {current
                    ? 'Przy zamianie uwzględniamy cenę poprzedniego blatu i zmianę kosztów dostawy.'
                    : 'Porównujemy dopłatę do zakupów w tym samym sklepie.'}
                </Txt>
              )}
            </View>
          )}
          <Txt style={s.text} testID="top-results">
            {!list.length
              ? 'Brak pasujących blatów. Sprawdź filtr i wymiary. Długi rząd może wymagać blatu na wymiar.'
              : 'Pasujące modele · ' +
                list.length +
                (destination
                  ? ' · z pełną wyceną ' +
                    priced +
                    '. ' +
                    (priced
                      ? inRoom
                        ? comparing
                          ? 'Od najniższego kosztu zmiany.'
                          : current
                            ? 'Według kosztu dodania do koszyka bez blatu.'
                            : 'Od najniższej dopłaty.'
                        : 'Od najniższej ceny z dostawą.'
                      : 'Sprawdź dostawę w sklepie.')
                  : ' · według ceny bez dostawy.')}
          </Txt>
          {list.slice(0, limit).map((item) => {
            const { good, c, quote, price, total, boards } = item;
            const same = current?.id === good.id && current.quantity === good.quantity;
            return (
              <View style={s.card} key={good.id} testID={'top-card-' + c.sku}>
                <View style={s.wrap}>
                  <Picture uri={c.image} title={c.name} id={'top-photo-' + c.sku} />
                  <View style={s.col}>
                    <Txt w="semibold" style={s.name}>
                      {c.name}
                    </Txt>
                    <Txt style={s.text}>
                      {stores[c.store]} · {c.article ?? c.sku}
                    </Txt>
                    <Txt style={s.text}>
                      {current?.id === good.id || price !== c.value
                        ? 'Cena z projektu'
                        : c.fetchedAt.split('-').reverse().join('.')}
                    </Txt>
                  </View>
                </View>
                <Txt w="semibold" style={s.name}>
                  {topSize(c)} · {c.thickness} mm
                </Txt>
                {c.store === 'bricomarche' && <Txt style={s.text}>Potwierdź cenę w wybranym sklepie.</Txt>}
                {c.onRequest && (
                  <Txt style={s.text}>
                    Na zamówienie{c.leadDays ? ' · do ' + c.leadDays + ' dni roboczych' : ''}
                  </Txt>
                )}
                <Txt w="bold" style={s.name}>
                  {boards.length} szt. × {formatPln(price)} = {formatPln(total / 100)}
                </Txt>
                <TouchableOpacity
                  testID={'top-plan-' + c.sku}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: detail === good.id }}
                  onPress={() => toggle(detail === good.id ? '' : good.id)}
                >
                  <Txt w="semibold" style={s.link}>
                    {detail === good.id ? 'Ukryj podział' : 'Pokaż podział i pozostałe fragmenty'}
                  </Txt>
                </TouchableOpacity>
                {detail === good.id && <Cuts item={item} />}
                {quote && destination && (
                  <OrderCost
                    prefix="top"
                    replacing={!!current}
                    offer={quote}
                    inRoom={inRoom}
                    sku={c.sku}
                    postcode={destination.postcode}
                  />
                )}
                {canEdit && current && !same && (
                  <Txt w="semibold" style={s.name} testID={'top-delta-' + c.sku}>
                    {item.difference == null
                      ? 'Brakuje danych do porównania kosztu zamiany.'
                      : (destination ? 'Po zmianie z dostawą' : 'Po zmianie bez dostawy') +
                        ' · ' +
                        (item.difference === 0
                          ? 'ta sama kwota'
                          : formatPln(Math.abs(item.difference) / 100) +
                            (item.difference > 0 ? ' więcej' : ' mniej'))}
                  </Txt>
                )}
                <TouchableOpacity accessibilityRole="link" onPress={() => void Linking.openURL(c.sourceUrl)}>
                  <Txt w="semibold" style={s.link}>
                    Zobacz w sklepie ↗
                  </Txt>
                </TouchableOpacity>
                {canEdit &&
                  (same ? (
                    <Txt w="semibold" style={s.name}>
                      Masz już ten blat na liście.
                    </Txt>
                  ) : current && confirm === good.id ? (
                    <View style={{ gap: 8 }}>
                      <Txt style={s.name}>
                        Zastąpić „{current.name}” ({current.quantity} szt.) wybranym blatem ({good.quantity}{' '}
                        szt.)?
                      </Txt>
                      <View style={s.wrap}>
                        <Action
                          id="top-confirm"
                          label="Potwierdź zmianę"
                          active
                          press={() => apply(item, current.id)}
                        />
                        <Action id="top-cancel" label="Anuluj" press={() => review('')} />
                      </View>
                    </View>
                  ) : (
                    <Action
                      active
                      id={'top-add-' + c.sku}
                      label={
                        current
                          ? current.id === good.id
                            ? 'Zaktualizuj ilość'
                            : 'Zamień blat'
                          : 'Dodaj do zakupów · ' + good.quantity + ' szt.'
                      }
                      press={() => (current ? review(good.id) : apply(item))}
                    />
                  ))}
              </View>
            );
          })}
          {list.length > limit && <Action label="Pokaż więcej" press={() => show(limit + 8)} />}
        </>
      )}
    </ScrollView>
  );
}
const s = StyleSheet.create({
  cuts: { padding: 10, borderRadius: 10, backgroundColor: C.background, gap: 9 },
  bar: { height: 14, borderRadius: 3, backgroundColor: C.border, flexDirection: 'row', overflow: 'hidden' },
  list: { padding: 12, gap: 10, backgroundColor: C.background },
  col: { flex: 1, minWidth: 98, gap: 5 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  card: {
    padding: 12,
    borderRadius: 14,
    backgroundColor: C.surface,
    borderColor: C.border,
    borderWidth: 1,
    gap: 7,
  },
  input: {
    backgroundColor: C.surface,
    minHeight: 46,
    paddingHorizontal: 9,
    fontSize: 15,
    color: C.text,
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 10,
  },
  name: { color: C.text, fontSize: 15, lineHeight: 20 },
  text: { color: C.textSecondary, fontSize: 13, lineHeight: 18 },
  link: { color: C.primaryDark, fontSize: 14, paddingVertical: 8 },
});
