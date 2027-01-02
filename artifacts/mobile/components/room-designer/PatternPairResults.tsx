import React, { useMemo, useRef, useState } from 'react';
import { ScrollView, TextInput, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import { getFinishProduct } from '@/features/room-designer/finish-catalog';
import { castAmount } from '@/features/room-designer/cast-delivery';
import { formatPln } from '@/features/room-designer/room-cost';
import { stores } from '@/features/room-designer/store-finishes';
import type { RoomPattern } from '@/features/room-designer/room-pattern';
import {
  searchPatternPairs,
  type PairRequest,
  type PairResult,
} from '@/features/room-designer/pattern-pairs';
import { Action } from './ShopSearch';
import { SearchPending, s, useTileSearch, type TileSheetProps } from './TileSheet';

export type PairFiltersState = Pick<PairRequest, 'floor' | 'wall' | 'skipped'>;
type Filters = PairFiltersState;
export function PairFilters({
  filters,
  change,
  back,
}: {
  filters: Filters;
  change: (next: Filters) => void;
  back: () => void;
}) {
  return (
    <>
      <View style={s.wrap}>
        <Action id="pair-back" label="Wróć do jednego wzoru" press={back} />
        <Action
          id="pair-swap"
          label="Zamień miejscami"
          press={() => change({ ...filters, floor: filters.wall, wall: filters.floor })}
        />
      </View>
      <Txt style={s.copy}>
        Dwa różne modele płytek i klej z jednego sklepu. Uwzględniamy otwory, zapas i pełne opakowania. Bez
        fugi i robocizny.
      </Txt>
      {!!filters.skipped?.size && (
        <View style={s.summary} testID="pair-skipped">
          <Txt style={s.copy} w="semibold">
            Pominięte w tym porównaniu · {filters.skipped.size}
          </Txt>
          {[...filters.skipped].map((id, index) => (
            <View style={s.row} key={id}>
              <Txt style={[s.flex, s.hint]}>{getFinishProduct(id)?.namePl}</Txt>
              <Action
                id={'pair-restore-' + index}
                label="Przywróć"
                press={() => {
                  const skipped = new Set(filters.skipped);
                  skipped.delete(id);
                  change({ ...filters, skipped });
                }}
              />
            </View>
          ))}
          {filters.skipped.size > 1 && (
            <Action
              id="pair-restore-all"
              label="Przywróć wszystkie"
              press={() => change({ ...filters, skipped: undefined })}
            />
          )}
        </View>
      )}
      {(['floor', 'wall'] as const).map((target) => {
        const label = target === 'floor' ? 'Podłoga' : 'Ściany';
        const set = (value: string) => change({ ...filters, [target]: value });
        return (
          <View key={target} style={{ gap: 4 }}>
            <Txt style={s.copy} w="semibold">
              {label}
            </Txt>
            <View style={s.row}>
              <TextInput
                testID={'pair-' + target}
                value={filters[target]}
                onChangeText={set}
                accessibilityLabel={label + ' · wzór, format lub numer'}
                maxLength={120}
                autoCorrect={false}
                placeholder="Dowolny wzór"
                placeholderTextColor={C.textSecondary}
                style={[s.flex, s.input]}
              />
              {!!filters[target] && (
                <TouchableOpacity
                  testID={'pair-clear-' + target}
                  accessibilityRole="button"
                  accessibilityLabel={'Wyczyść pole · ' + label}
                  style={s.close}
                  onPress={() => set('')}
                >
                  <Feather name="x-circle" size={20} color={C.textSecondary} />
                </TouchableOpacity>
              )}
            </View>
          </View>
        );
      })}
    </>
  );
}

const money = (v: number) => formatPln(v / 100);
const count = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const keyOf = (p: RoomPattern) => p.fixed!.product.id + '|' + p.product.id;
function shortlist(matches: readonly PairResult[]) {
  const valid = matches.filter((m) => !m.mismatch);
  const items = (k: 'goods' | 'projected' | 'confirmed' | 'example') =>
    valid.flatMap((m) => (m[k] ? [m[k]!] : []));
  const delivered = items('confirmed').sort((a, b) => a.total! - b.total!);
  const goods = items('goods').sort((a, b) => a.subtotal! - b.subtotal!);
  const estimates = items('projected').sort(
    (a, b) => a.fee!.cast!.rate!.highTotal - b.fee!.cast!.rate!.highTotal
  );
  const rows = [...new Set([...delivered, ...goods, ...estimates, ...items('example')])];
  const sum = (k: 'count' | 'priced' | 'delivered' | 'estimated') =>
    count(valid.reduce((v, m) => v + m[k], 0));
  return { rows, goods, delivered, estimates, sum };
}

type Props = Pick<TileSheetProps, 'design' | 'form'> & {
  filters: Filters;
  prices: PairRequest['prices'];
  scroll: React.RefObject<ScrollView | null>;
  show: (row: RoomPattern) => React.ReactNode;
  budget: (row: RoomPattern) => string | undefined;
};

export function PatternPairResults({ design, form, filters, prices, scroll, show, budget }: Props) {
  const query = useMemo(() => ({ ...filters, prices }), [filters, prices]);
  const results = useTileSearch(design, query, form.destination, searchPatternPairs);
  const [picked, pick] = useState<{ filters: Filters; id: string; location: string }>();
  const location = JSON.stringify([form.active, form.postcode, form.area]);
  const top = useRef(0);
  const detail = useRef(0);
  if (!results) return <SearchPending />;
  const { rows, goods, delivered, estimates, sum } = shortlist(results);
  const chosen =
    (picked?.filters === filters &&
      picked.location === location &&
      rows.find((r) => keyOf(r) === picked.id)) ||
    rows[0];
  const best = delivered[0]?.total;
  const leader = delivered[0] ?? goods[0];
  const advice = leader && budget(leader);
  const destination = !!form.destination;
  const mismatch = results.some((m) => m.mismatch);
  return (
    <>
      {mismatch && (
        <Txt style={s.notice}>Pominięto sklep, w którym suma różniła się od kosztu w zakupach.</Txt>
      )}
      {!chosen ? (
        <Txt testID="pair-empty" style={s.copy}>
          Brak dwóch różnych modeli w jednym sklepie.{' '}
          {filters.skipped?.size
            ? 'Przywróć pominięty model lub wyczyść jedno z pól.'
            : 'Wyczyść jedno z pól lub wybierz jeden wzór na obie powierzchnie.'}
        </Txt>
      ) : (
        <>
          <View
            testID="pair-summary"
            style={s.summary}
            accessibilityLiveRegion="polite"
            onLayout={(e) => {
              top.current = e.nativeEvent.layout.y;
            }}
          >
            <Txt w="semibold" style={s.copy}>
              Porównane pary · {sum('count')}
            </Txt>
            <Txt style={s.hint}>Z ceną produktów · {sum('priced')}</Txt>
            {destination && <Txt style={s.hint}>Z wyceną dostawy · {sum('delivered')}</Txt>}
            {destination && estimates.length > 0 && (
              <Txt style={s.hint}>Osobno z szacunkiem DPD · {sum('estimated')}</Txt>
            )}
            {destination && best == null && <Txt style={s.notice}>Brak potwierdzonej wyceny dostawy.</Txt>}
            {best != null && (
              <Txt style={s.copy} w="semibold">
                Najmniej z potwierdzoną dostawą · {stores[delivered[0].store]} · {money(best)}
              </Txt>
            )}
            {advice && best != null && (
              <Txt testID="pair-limit" style={s.copy} w="semibold">
                {advice}
              </Txt>
            )}
            {goods[0] && (
              <Txt style={s.copy}>
                Najtańsze produkty · {stores[goods[0].store]} · {money(goods[0].subtotal!)} bez dostawy
              </Txt>
            )}
            {advice && best == null && (
              <Txt testID="pair-limit" style={s.copy} w="semibold">
                {advice}
              </Txt>
            )}
          </View>
          <View style={{ gap: 6 }}>
            <Txt style={s.copy} w="semibold">
              {goods.length ? 'Najtańsze zestawy w sklepach' : 'Dopasowane zestawy'}
            </Txt>
            <Txt style={s.hint}>
              Wybierz ofertę, żeby zobaczyć obie płytki.
              {destination && ' Ranking z dostawą uwzględnia tylko potwierdzone kwoty.'}
            </Txt>
            {rows.map((row) => {
              const active = row === chosen;
              const info = results.find((m) => m.store === row.store)!;
              const deliveredOffer = delivered.includes(row);
              const rate = row.fee?.cast?.rate;
              const cost =
                row.subtotal == null
                  ? 'Przykład bez pełnej ceny'
                  : deliveredOffer
                    ? money(row.total!) + ' z dostawą'
                    : goods.includes(row)
                      ? money(row.subtotal) + ' bez dostawy'
                      : undefined;
              return (
                <TouchableOpacity
                  key={keyOf(row)}
                  testID={
                    'pair-pick-' +
                    row.store +
                    (deliveredOffer
                      ? '-delivery'
                      : goods.includes(row)
                        ? '-goods'
                        : rate
                          ? '-estimate'
                          : '-example')
                  }
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  style={[
                    s.box,
                    s.row,
                    { paddingVertical: 9 },
                    active && {
                      borderColor: C.primary,
                      backgroundColor: '#FFF7ED',
                    },
                  ]}
                  onPress={() => {
                    pick({ filters, id: keyOf(row), location });
                    scroll.current?.scrollTo({
                      y: detail.current,
                      animated: false,
                    });
                  }}
                >
                  <View style={[s.flex, { gap: 2 }]}>
                    <Txt style={s.copy} w="semibold">
                      {stores[row.store]}
                    </Txt>
                    {cost && <Txt style={s.copy}>{cost}</Txt>}
                    {(row.manual != null || row.fixed?.manual != null) && (
                      <Txt style={s.hint}>Z Twoją ceną</Txt>
                    )}
                    {info.priced < info.count && (
                      <Txt style={s.hint}>
                        Z ceną produktów · {count(info.priced)} z {count(info.count)}
                      </Txt>
                    )}
                    {rate && estimates.includes(row) && (
                      <Txt style={s.notice}>Z DPD ok. {castAmount(rate.lowTotal, rate.highTotal)}</Txt>
                    )}
                  </View>
                  <Feather
                    name={active ? 'check-circle' : 'chevron-right'}
                    color={active ? C.primary : C.textSecondary}
                    size={19}
                  />
                </TouchableOpacity>
              );
            })}
          </View>
          <View
            style={{ gap: 8 }}
            testID="pair-choice"
            onLayout={(e) => {
              detail.current = e.nativeEvent.layout.y;
            }}
          >
            <Txt style={s.copy} w="semibold">
              {stores[chosen.store]} · podłoga i ściany
            </Txt>
            {chosen.subtotal == null && (
              <Txt style={s.notice}>
                Brakuje lokalnych cen. To przykładowa para, której nie uwzględniamy w rankingu.
              </Txt>
            )}
            {chosen.total == null && chosen.subtotal != null && best != null && chosen.subtotal < best && (
              <Txt style={s.copy}>
                Ten zestaw będzie tańszy od najlepszej pełnej wyceny, jeśli dostawa wyniesie mniej niż{' '}
                {money(best - chosen.subtotal)}.
              </Txt>
            )}
            {show(chosen)}
            <View style={s.wrap}>
              <Action
                id="pair-list"
                label="Wróć do ofert"
                press={() => scroll.current?.scrollTo({ y: top.current, animated: false })}
              />
              <Action
                id="pair-top"
                label="Zmień wzory"
                press={() => scroll.current?.scrollTo({ y: 0, animated: false })}
              />
            </View>
          </View>
        </>
      )}
    </>
  );
}
