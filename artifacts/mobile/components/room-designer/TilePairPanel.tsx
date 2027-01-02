import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { TileSheet, type TileSheetProps as Props, useTileSearch, SearchPending, s } from './TileSheet';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import { formatPln } from '@/features/room-designer/room-cost';
import { finishTileCharge } from '@/features/room-designer/tile-delivery';
import {
  pairTiles,
  filterTilePairs,
  rankPairs,
  tilePairSearch,
  type PairScope,
  type TilePair,
} from '@/features/room-designer/tile-pairs';
import { surfaceArea } from '@/features/room-designer/surface-measure';
import { Action, Picture } from './ShopSearch';
import { DeliveryOptions, type DestinationForm } from './DeliveryDestination';
import { TileSetAmount } from './TileSetAmount';
const money = (n: number) => formatPln(n / 100).replace(' ', '\u00a0');
const filters: Record<PairScope, string> = {
  all: 'Wszystkie',
  same: 'Jeden wzór',
  floor: 'Zachowaj podłogę',
  wall: 'Zachowaj ściany',
};
function Product({ pair, side, index }: { pair: TilePair; side: 'floor' | 'wall'; index: number }) {
  const product = pair[side];
  const sku = finishTileCharge(product, 1)!.sku;
  const line = pair.kit.cartons.find((c) => c.sku === sku)!;
  const label = pair.floor.id === pair.wall.id ? 'Podłoga i ściany' : side === 'floor' ? 'Podłoga' : 'Ściany';
  return (
    <View style={s.row} testID={'pair-' + index + '-' + side}>
      <Picture id={'pair-' + index + '-' + sku} title={product.namePl} uri={product.image} />
      <View style={s.flex}>
        <Txt style={s.hint}>{label}</Txt>
        <Txt style={s.copy} w="semibold">
          {product.namePl}
        </Txt>
        <Txt style={s.copy}>
          {line.quantity} opak. · {money(line.charge.amount)}
        </Txt>
      </View>
    </View>
  );
}

function Result({
  pair,
  index,
  best,
  form,
  choose,
}: {
  pair: TilePair;
  index: number;
  best?: number;
  form: DestinationForm;
  choose: () => void;
}) {
  const [confirm, open] = useState(false);
  const { kit, floor, wall } = pair;
  return (
    <View style={s.box} testID={'pair-choice-' + index}>
      <TileSetAmount kit={kit} id={'pair-price-' + index} lowest={best} hasAddress={!!form.destination} />
      <Product pair={pair} side="floor" index={index} />
      {floor.id !== wall.id && <Product pair={pair} side="wall" index={index} />}
      {confirm ? (
        <>
          <Txt style={s.notice} testID={'pair-notice-' + index}>
            Zastosujesz zestaw na podłodze i wszystkich ścianach. Zastąpisz osobne wzory ścian i wybór kleju.
            Cofniesz te zmiany jednym krokiem.
          </Txt>
          <Action id={'pair-apply-' + index} label="Zastosuj w łazience" active press={choose} />
          <Action id={'pair-back-' + index} label="Wróć do porównania" press={() => open(false)} />
        </>
      ) : (
        <Action id={'pair-review-' + index} label="Wybierz ten zestaw" press={() => open(true)} />
      )}
    </View>
  );
}

export function TilePairPanel({ design, dispatch, form, close }: Props) {
  const [scope, setScope] = useState<PairScope>('all');
  const [start, setStart] = useState(0);
  const [query, change] = useState('');
  const summaryTop = useRef(0);
  const size = 6;
  const scroll = useRef<ScrollView>(null);
  const pairs = useTileSearch(design, scope, form.destination, tilePairSearch);
  const result = useMemo(() => pairs && rankPairs(pairs), [pairs]);
  const answer = useMemo(
    () => (result && query.trim() ? rankPairs(filterTilePairs(result.listing, query)) : result),
    [result, query]
  );
  function go(to: number) {
    setStart(Math.max(0, to));
    scroll.current?.scrollTo({ y: summaryTop.current, animated: false });
  }
  const choices = pairTiles();
  const enabled = (key: PairScope) =>
    key === 'floor'
      ? choices.some((p) => p.id === design.floorMaterialId)
      : key === 'wall'
        ? !Object.keys(design.wallOverrides ?? {}).length &&
          !Object.keys(design.wallMaterialOverrides ?? {}).length &&
          choices.some((p) => p.id === design.wallMaterialId)
        : true;
  useEffect(() => setStart(0), [query, scope, form.postcode, form.area, form.active]);
  return (
    <TileSheet scroll={scroll} close={close} title="Podłoga i ściany" prefix="pair">
      <Txt style={s.copy}>
        Czarne płytki z Merkury Market i klej Atlas Plus. Uwzględniamy wymiary, otwory, zapas i zasięg płytek
        na ścianach ({String(Number(surfaceArea(design, 'all', true).toFixed(2))).replace('.', ',')} m²). Bez
        fugi, robocizny i innych zakupów.
      </Txt>
      <DeliveryOptions form={form} prefix="pairs" />
      <View style={s.wrap}>
        {(Object.keys(filters) as PairScope[]).filter(enabled).map((k) => (
          <Action
            key={k}
            id={'pairs-' + k}
            label={filters[k]}
            active={k === scope}
            press={() => setScope(k)}
          />
        ))}
      </View>
      <View style={s.row}>
        <TextInput
          testID="pair-query"
          value={query}
          onChangeText={change}
          maxLength={120}
          accessibilityLabel="Nazwa, numer lub format płytki"
          placeholder="Nazwa, numer lub format płytki"
          placeholderTextColor={C.textSecondary}
          autoCorrect={false}
          style={[s.flex, s.input]}
        />
        {query.length > 0 && <Action id="pair-clear" label="Wyczyść" press={() => change('')} />}
      </View>
      {answer ? (
        <>
          <View
            style={s.summary}
            onLayout={(e) => {
              summaryTop.current = e.nativeEvent.layout.y;
            }}
            testID="pair-summary"
            accessibilityLiveRegion="polite"
          >
            <Txt w="semibold" style={s.copy}>
              {form.destination
                ? 'Z wyceną dostawy · ' + answer.complete + ' z ' + answer.listing.length
                : 'Zestawy bez dostawy · ' + answer.listing.length}
            </Txt>
            {answer.best != null && (
              <Txt w="bold" style={s.head}>
                Od {money(answer.best)} z dostawą
              </Txt>
            )}
            {!answer.listing.length ? (
              <Txt style={s.notice}>
                {query.trim()
                  ? 'Brak wyników. Spróbuj np. „Vertigo” lub „60 × 60”.'
                  : 'Brak zestawów dla tego wyboru. Sprawdź własne ceny i produkty dodane ręcznie.'}
              </Txt>
            ) : answer.complete < answer.listing.length && form.destination ? (
              <Txt style={s.hint}>
                {!answer.complete
                  ? 'Koszt transportu wymaga potwierdzenia. Porównujemy ceny produktów.'
                  : answer.contenders
                    ? answer.contenders === 1
                      ? 'Jeden zestaw może być tańszy po ustaleniu dostawy. Sprawdź go poniżej.'
                      : 'Zestawy, które mogą być tańsze po ustaleniu dostawy · ' + answer.contenders
                    : 'Pozostałe zestawy już przed doliczeniem dostawy kosztują co najmniej tyle, co najtańszy z dostawą.'}
              </Txt>
            ) : null}
          </View>
          {answer.listing.length > size && (
            <View style={s.wrap}>
              <Txt w="semibold" style={s.copy} testID="pair-range">
                Zestawy {start + 1}–{Math.min(start + size, answer.listing.length)} z {answer.listing.length}
              </Txt>
              {start > 0 && <Action id="pair-first" label="Od początku" press={() => go(0)} />}
              {!!answer.contenders && start === 0 && (
                <Action
                  id="pair-unknown"
                  label="Porównaj bez wyceny dostawy"
                  press={() => go(answer.complete)}
                />
              )}
            </View>
          )}
          {answer.listing.slice(start, start + size).map((pair, i) => (
            <Result
              key={pair.floor.id + '|' + pair.wall.id}
              index={i}
              pair={pair}
              best={answer.complete > 1 ? answer.best : undefined}
              form={form}
              choose={() => {
                dispatch(pair.action);
                close();
              }}
            />
          ))}
          {answer.listing.length > size && (
            <View style={s.wrap}>
              {start > 0 && <Action id="pair-prev" label="Poprzednie" press={() => go(start - size)} />}
              {start + size < answer.listing.length && (
                <Action id="more-pairs" label="Następne zestawy" press={() => go(start + size)} />
              )}
            </View>
          )}
          {answer.listing.length > 0 && (
            <Action
              id="pairs-top"
              label="Wróć do filtrów"
              press={() => scroll.current?.scrollTo({ y: 0, animated: false })}
            />
          )}
        </>
      ) : (
        <SearchPending />
      )}
    </TileSheet>
  );
}
