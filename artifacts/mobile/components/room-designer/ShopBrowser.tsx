import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';
import { stores, type Store } from '@/features/room-designer/store-finishes';
import {
  additionalTiles,
  browseHit,
  departments,
  localDepartment,
  type Department,
} from '@/features/room-designer/shop-browser';
import { browseStorePage, type Page } from '@/features/room-designer/products';
import { isWithdrawn } from '@/features/room-designer/local-shop';
import { Action, GoodsCard, endpoint } from './ShopSearch';

type Cards = Omit<React.ComponentProps<typeof GoodsCard>, 'good'>;
const row = { flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' } as const;
const small = { fontSize: 13, lineHeight: 18, color: Colors.textSecondary };
const label = { fontSize: 15, color: Colors.text };
const size = 6;

function StorePages({ store, cards, toTop }: { store: Store; cards: Cards; toTop: () => void }) {
  const [history, setHistory] = useState([0]);
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState<Page | 'error'>();
  const after = history[history.length - 1];
  useEffect(() => {
    let current = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    browseStorePage(endpoint, store, after, controller.signal)
      .then((p) => {
        if (current) setResult(p);
      })
      .catch(() => {
        if (current) setResult('error');
      })
      .finally(() => clearTimeout(timeout));
    return () => {
      current = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [store, after, retry]);
  const go = (stack: number[]) => {
    setResult(undefined);
    setHistory(stack);
    toTop();
  };
  if (!result) return <Txt style={small}>Pobieram produkty z {stores[store]}…</Txt>;
  const back = history.length > 1 && (
    <Action id="index-back" label="Wstecz" press={() => go(history.slice(0, -1))} />
  );
  if (result === 'error')
    return (
      <View style={{ gap: 8 }}>
        <Txt style={small}>
          Nie udało się pobrać strony. Kategorie zapisane w aplikacji działają także bez internetu.
        </Txt>
        <View style={row}>
          {back}
          <Action
            id="index-retry"
            label="Spróbuj ponownie"
            press={() => {
              setResult(undefined);
              setRetry((r) => r + 1);
            }}
          />
        </View>
      </View>
    );
  const next = result.after;
  const count = result.sources.find((s) => s.store === store)!.products;
  const items = result.items.filter((h) => !isWithdrawn(h.url));
  const controls = (bottom: boolean) => (
    <View style={row}>
      {bottom ? history.length > 1 && <Action label="Wstecz" press={() => go(history.slice(0, -1))} /> : back}
      <Txt style={small}>Strona {history.length}</Txt>
      {next != null && (
        <Action
          id={bottom ? 'index-more' : 'index-next'}
          label="Następna"
          press={() => go([...history, next])}
        />
      )}
    </View>
  );
  return (
    <View testID="index-results" style={{ gap: 10 }}>
      <Txt w="semibold" style={label}>
        {stores[store]} · liczba kart w indeksie {count.toLocaleString('pl-PL')}
      </Txt>
      <Txt style={small}>Indeks obejmuje część oferty. Sprawdź dostępność i aktualną cenę przed zakupem.</Txt>
      {controls(false)}
      {!items.length && <Txt style={small}>Brak dostępnych kart na tej stronie.</Txt>}
      {items.map((hit) => (
        <GoodsCard key={hit.cursor} {...cards} good={browseHit(hit)} />
      ))}
      {items.length > 2 && controls(true)}
    </View>
  );
}

function Categories({
  store,
  tools,
  cards,
  toTop,
}: {
  store?: Store;
  tools: boolean;
  cards: Cards;
  toTop: (offset: number) => void;
}) {
  const y = React.useRef({ list: 0, controls: 0 });
  const [group, setGroup] = useState<Department | undefined>(tools ? 'tools' : undefined);
  const [priced, setPriced] = useState(false);
  const [extended, setExtended] = useState(false);
  const [offset, setOffset] = useState(0);
  const available = useMemo(
    () => localDepartment(store, cards.design.roomType, priced),
    [store, cards.design.roomType, priced]
  );
  const counts = useMemo(() => {
    const counts = new Map<Department, number>();
    for (const entry of available) counts.set(entry.group, (counts.get(entry.group) ?? 0) + 1);
    return counts;
  }, [available]);
  const extra = useMemo(
    () => (group === 'tiles' && !priced ? additionalTiles(store) : []),
    [group, store, priced]
  );
  const rows = extended ? extra : group ? available.filter((r) => r.group === group) : available;
  const pick = (choice?: Department) => {
    setGroup(choice);
    setOffset(0);
    setExtended(false);
  };
  const page = (pos: number) => {
    setOffset(pos);
    toTop(y.current.list + y.current.controls);
  };
  const nav = (bottom: boolean) => (
    <View style={row}>
      {offset > 0 && <Action label="Wstecz" press={() => page(offset - size)} />}
      <Txt style={small}>
        {offset + 1}–{Math.min(offset + size, rows.length)} z {rows.length}
      </Txt>
      {offset + size < rows.length && (
        <Action
          id={bottom ? 'local-more' : 'local-next'}
          label="Następne"
          press={() => page(offset + size)}
        />
      )}
    </View>
  );
  return (
    <View
      testID="shop-local"
      style={{ gap: 10 }}
      onLayout={(e) => {
        y.current.list = e.nativeEvent.layout.y;
      }}
    >
      {!tools && (
        <View style={row}>
          <Action label={'Wszystkie · ' + available.length} active={!group} press={() => pick()} />
          {(Object.keys(departments) as Department[])
            .filter((key) => counts.has(key) || group === key)
            .map((key) => (
              <Action
                key={key}
                id={'department-' + key}
                active={key === group}
                label={departments[key] + ' · ' + (counts.get(key) ?? 0)}
                press={() => pick(key)}
              />
            ))}
        </View>
      )}
      {!!extra.length && (
        <View style={row}>
          <Action
            id="browse-more-tiles"
            label={extended ? 'Wróć do kategorii' : 'Więcej płytek · ' + extra.length}
            active={extended}
            press={() => {
              setExtended(!extended);
              setOffset(0);
            }}
          />
          {extended && (
            <Txt style={small}>
              Dodatkowe wyniki według nazwy. Sprawdź przeznaczenie, format i metraż paczki przed użyciem.
            </Txt>
          )}
        </View>
      )}
      <View
        style={row}
        onLayout={(e) => {
          y.current.controls = e.nativeEvent.layout.y;
        }}
      >
        {!extended && (
          <Action
            id="priced-only"
            label={priced ? '✓ Tylko z ceną' : 'Tylko z ceną'}
            active={priced}
            press={() => {
              setPriced(!priced);
              setOffset(0);
            }}
          />
        )}
        {rows.length > 0 && nav(false)}
      </View>
      {!rows.length && (
        <Txt style={small}>
          {priced ? 'Brak zapisanych cen. Wyłącz filtr cen.' : 'Brak kart w tej kategorii.'}
        </Txt>
      )}
      {rows.slice(offset, offset + size).map((r) => (
        <GoodsCard key={r.good.id} {...cards} good={r.good} />
      ))}
      {rows.length > size && nav(true)}
    </View>
  );
}

export function ShopBrowser({
  store,
  tools,
  toTop,
  ...cards
}: Cards & { store?: Store; tools: boolean; toTop: (offset: number) => void }) {
  const [mode, setMode] = useState<'closed' | 'local' | 'online'>(store ? 'local' : 'closed');
  return (
    <View style={{ gap: 10 }}>
      <View style={row}>
        <Action
          id="browse-categories"
          label={tools ? 'Narzędzia ze sklepów' : store ? 'Kategorie' : 'Przeglądaj kategorie'}
          active={mode === 'local'}
          press={() => setMode(mode === 'local' ? 'closed' : 'local')}
        />
        {store && !!endpoint && (
          <Action
            id="browse-index"
            label="Indeks online"
            active={mode === 'online'}
            press={() => setMode('online')}
          />
        )}
      </View>
      {mode === 'local' && (
        <>
          <Txt style={small}>
            {store ? stores[store] + ' · ' : ''}Karty zapisane w aplikacji. Zdjęcia wymagają internetu.
          </Txt>
          <Categories store={store} cards={cards} tools={tools} toTop={toTop} />
        </>
      )}
      {mode === 'online' && store && <StorePages store={store} cards={cards} toTop={() => toTop(0)} />}
    </View>
  );
}
