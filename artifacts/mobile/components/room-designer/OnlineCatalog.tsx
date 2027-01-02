import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, TextInput, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import { browseHit, departments, localCodeOffers } from '@/features/room-designer/shop-browser';
import { isWithdrawn } from '@/features/room-designer/local-shop';
import { stores, type Store } from '@/features/room-designer/store-finishes';
import { shopQuery } from '@/features/room-designer/products';
import {
  catalogStores,
  countDate,
  discoverProducts,
  topicTokens,
  productNumber,
  groupsFor,
  initialCursors,
  topicCount,
  topicsFor,
  type Results,
  type StoreCursors,
} from '@/features/room-designer/online-browse';
import type { OnlineDepartment, Topic } from '@/features/room-designer/online-kinds';
import { Action, GoodsCard, endpoint } from './ShopSearch';

type Cards = Omit<React.ComponentProps<typeof GoodsCard>, 'good'>;
const icons: Record<OnlineDepartment, React.ComponentProps<typeof Feather>['name']> = {
  tiles: 'grid',
  bath: 'droplet',
  kitchen: 'coffee',
  floors: 'layers',
  walls: 'sidebar',
  paint: 'edit-3',
  furniture: 'box',
  lighting: 'sun',
  tools: 'tool',
  supplies: 'package',
  systems: 'zap',
  decor: 'image',
  joinery: 'log-in',
};
const row = {
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  flexWrap: 'wrap' as const,
  gap: 7,
};
const small = { fontSize: 13, lineHeight: 18, color: Colors.textSecondary };
const title = { fontSize: 16, lineHeight: 22, color: Colors.text };
const fmt = (n: number) => n.toLocaleString('pl-PL');
const topicId = (t: Topic) => t.words.replaceAll(' ', '-');

function Filter({
  value,
  placeholder,
  change,
}: {
  value: string;
  placeholder: string;
  change: (v: string) => void;
}) {
  return (
    <View
      style={{
        ...row,
        flexWrap: 'nowrap',
        borderWidth: 1,
        borderColor: Colors.border,
        backgroundColor: Colors.white,
        borderRadius: 12,
        paddingHorizontal: 12,
      }}
    >
      <Feather name="search" color={Colors.textSecondary} size={16} />
      <TextInput
        testID="online-filter"
        accessibilityLabel={placeholder}
        placeholder={placeholder}
        autoCorrect={false}
        autoCapitalize="none"
        maxLength={70}
        value={value}
        onChangeText={change}
        returnKeyType="search"
        placeholderTextColor={Colors.textSecondary}
        style={{ flex: 1, minWidth: 0, minHeight: 44, color: Colors.text, fontSize: 15 }}
      />
      {!!value && (
        <TouchableOpacity
          accessibilityLabel="Wyczyść wyszukiwanie"
          accessibilityRole="button"
          onPress={() => change('')}
          style={{ padding: 10 }}
        >
          <Feather name="x" size={18} color={Colors.primary} />
        </TouchableOpacity>
      )}
    </View>
  );
}

function ResultList({
  topic,
  query,
  shop,
  cards,
  top,
  saved,
}: {
  topic?: Topic;
  query: string;
  shop?: Store;
  cards: Cards;
  top: () => void;
  saved: () => void;
}) {
  const [pages, setPages] = useState<StoreCursors[]>(() => [initialCursors(shop)]);
  const [retry, reload] = useState(0);
  const [data, show] = useState<Results>();
  let invalid = false;
  try {
    topicTokens(topic, query);
  } catch {
    invalid = true;
  }
  const after = pages[pages.length - 1];
  useEffect(() => {
    if (invalid) return;
    let active = true;
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 11000);
    const timer = setTimeout(
      () => {
        discoverProducts(endpoint, topic, query, after, ctrl.signal)
          .then((p) => {
            if (active) show(p);
          })
          .catch(() => {
            if (active)
              show({
                failed: catalogStores.filter((s) => after[s] != null),
                next: after,
                items: [],
                current: false,
              });
          })
          .finally(() => clearTimeout(timeout));
      },
      query ? 350 : 0
    );
    return () => {
      active = false;
      ctrl.abort();
      clearTimeout(timer);
      clearTimeout(timeout);
    };
  }, [topic, query, after, retry, invalid]);
  const turn = (p: StoreCursors[]) => {
    show(undefined);
    setPages(p);
    top();
  };
  if (invalid)
    return (
      <Txt accessibilityLiveRegion="polite" style={small}>
        Skróć zapytanie. Wpisz np. kolor i rozmiar lub numer produktu.
      </Txt>
    );
  if (!data)
    return (
      <View style={row}>
        <ActivityIndicator color={Colors.primary} />
        <Txt accessibilityLiveRegion="polite" style={small}>
          Szukam w katalogu…
        </Txt>
      </View>
    );
  const { failed, items, next } = data;
  const number = productNumber(query);
  // New labels can reach the app before the next server index. Only fill
  // gaps for completed or failed shops, never for a shop with more pages.
  const offline =
    number && pages.length === 1
      ? localCodeOffers(
          number,
          catalogStores.filter((s) => after[s] != null && (failed.includes(s) || next[s] == null))
        ).filter(
          (good) =>
            !items.some((item) => item.url === good.url || 'store:' + item.store + ':' + item.sku === good.id)
        )
      : [];
  const cardsOnPage = items.filter((h) => !isWithdrawn(h.url)).map((h) => browseHit(h));
  // Preserve the per-shop cursors. Only reorder the cards already present on this page.
  const rank = (g: (typeof cardsOnPage)[number]) => Number(g.price != null) * 2 + Number(!!g.image);
  cardsOnPage.sort((a, b) => rank(b) - rank(a));
  const hasMore = !!Object.keys(next).length && (items.length > 0 || !failed.length);
  const nav = (bottom = false) => (
    <View style={row}>
      {pages.length > 1 && (
        <Action
          label="Wstecz"
          id={bottom ? 'online-prev-bottom' : 'online-prev'}
          press={() => turn(pages.slice(0, -1))}
        />
      )}
      <Txt style={small} testID={bottom ? undefined : 'online-page'}>
        Strona {pages.length}
      </Txt>
      {hasMore && (
        <Action
          label="Następna"
          id={bottom ? 'online-more' : 'online-next'}
          press={() => turn([...pages, next])}
        />
      )}
    </View>
  );
  return (
    <View style={{ gap: 10 }} testID="online-results">
      {failed.length > 0 && (
        <View style={{ gap: 6, backgroundColor: Colors.warningBg, borderRadius: 10, padding: 10 }}>
          <Txt style={{ ...small, color: '#854D0E' }} testID="online-partial">
            {failed.map((s) => stores[s]).join(', ')} · nie udało się pobrać wyników.
          </Txt>
          <View style={row}>
            <Action
              label="Ponów"
              id="online-retry"
              press={() => {
                show(undefined);
                reload(retry + 1);
              }}
            />
            <Action label="Zapisane karty" id="online-offline" press={saved} />
          </View>
        </View>
      )}
      {!cardsOnPage.length && !failed.length && !offline.length && (
        <Txt style={small} testID="online-not-found" accessibilityLiveRegion="polite">
          {number
            ? shop
              ? 'Brak tego numeru w wybranym sklepie. Sprawdź cyfry lub wybierz inny sklep.'
              : 'Nie znaleźliśmy tego numeru. Sprawdź cyfry lub wyszukaj produkt po nazwie.'
            : 'Brak pasujących kart na tej stronie. Zmień filtr lub wybierz inny rodzaj.'}
        </Txt>
      )}
      {cardsOnPage.length > 0 && (
        <Txt style={small}>
          {topic && !query && !failed.length && data.current
            ? 'Wyniki w indeksie · ' + fmt(topicCount(topic, shop)) + '. '
            : ''}
          {productNumber(query)
            ? 'Sprawdź model i dostępność.'
            : 'Lista może zawierać akcesoria. Sprawdź wymiary i dostępność.'}
        </Txt>
      )}
      {(pages.length > 1 || hasMore) && nav()}
      {cardsOnPage.map((g) => (
        <GoodsCard key={g.id} {...cards} good={g} />
      ))}
      {offline.length > 0 && (
        <View style={{ gap: 8 }} testID="online-saved-offers">
          <Txt w="semibold" style={small}>
            Z pamięci aplikacji · przed zakupem sprawdź cenę i dostępność.
          </Txt>
          {offline.map((g) => (
            <GoodsCard key={g.id} {...cards} good={g} />
          ))}
        </View>
      )}
      {cardsOnPage.length > 2 && (pages.length > 1 || hasMore) && nav(true)}
    </View>
  );
}

export function OnlineCatalog({
  store,
  tools,
  cards,
  toTop,
  saved,
}: {
  store?: Store;
  tools: boolean;
  cards: Cards;
  toTop: (y: number) => void;
  saved: () => void;
}) {
  const y = useRef(0);
  const [group, pickGroup] = useState<OnlineDepartment | undefined>(tools ? 'tools' : undefined);
  const [topic, pick] = useState<Topic>();
  const [filter, search] = useState('');
  const [refinement, refine] = useState('');
  const [chosen, setShop] = useState<Store>();
  const top = () => toTop(y.current);
  const choose = (t?: Topic) => {
    pick(t);
    refine('');
    setShop(undefined);
    top();
  };
  const select = (g?: OnlineDepartment) => {
    pickGroup(g);
    search('');
    choose();
  };
  const groups = group ? [group] : groupsFor(cards.design.roomType);
  const topics = groups.flatMap((g) => topicsFor(g, filter));
  const listed = !!group || !!filter.trim();
  // Keep the search field mounted as the user types the sixth digit.
  const query = topic ? refinement : filter;
  const byCode = productNumber(query);
  const updateQuery = (text: string) => {
    if (topic) refine(text);
    else {
      search(text);
      if (!productNumber(text)) setShop(undefined);
    }
  };
  const named = shopQuery(query).store;
  const shop = store ?? chosen ?? named;
  const conflict = named && shop !== named;
  return (
    <View
      style={{ gap: 10 }}
      testID="online-catalog"
      onLayout={(e) => {
        y.current = e.nativeEvent.layout.y;
      }}
    >
      <View style={row}>
        {topic ? (
          <Action label="‹ Rodzaje" id="online-types" press={() => choose()} />
        ) : group && !tools ? (
          <Action label="‹ Działy" id="online-groups" press={() => select()} />
        ) : null}
        <Txt w="bold" style={{ ...title, flexShrink: 1 }}>
          {byCode ? 'Wszystkie działy' : (topic?.label ?? (group ? departments[group] : 'Wybierz dział'))}
        </Txt>
      </View>
      <Filter
        value={query}
        change={updateQuery}
        placeholder={topic ? 'Kolor, marka lub numer produktu' : 'Rodzaj, kod sklepu lub EAN'}
      />
      {topic || byCode ? (
        <>
          {!store && (
            <View style={row}>
              <Action
                id="online-all"
                label="Wszystkie"
                active={!shop}
                press={() => {
                  setShop(undefined);
                  if (named) updateQuery(byCode ?? '');
                }}
              />
              {catalogStores.map((s) => (
                <Action
                  key={s}
                  id={'online-shop-' + s}
                  active={s === shop}
                  label={stores[s]}
                  press={() => setShop(chosen === s ? undefined : s)}
                />
              ))}
            </View>
          )}
          {store && <Txt style={small}>{stores[store]}</Txt>}
          {byCode && !conflict && (
            <Txt style={small} testID="online-by-code">
              {topic
                ? 'Wyczyść numer, aby wrócić do kategorii „' + topic.label + '”.'
                : 'Wyczyść numer, aby wrócić do wyboru kategorii.'}
            </Txt>
          )}
          {conflict ? (
            <Txt style={small}>Wybierz ten sam sklep w filtrze i w nazwie.</Txt>
          ) : (
            <ResultList
              key={[topic?.words, shop, query.trim()].join('|')}
              topic={topic}
              query={query.trim()}
              shop={shop}
              cards={cards}
              top={top}
              saved={saved}
            />
          )}
        </>
      ) : (
        <>
          {!listed ? (
            <View style={{ ...row, alignItems: 'stretch' }}>
              {groups.map((g) => (
                <TouchableOpacity
                  key={g}
                  accessibilityRole="button"
                  testID={'online-group-' + g}
                  onPress={() => select(g)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 7,
                    padding: 10,
                    minHeight: 52,
                    borderWidth: 1,
                    borderColor: Colors.border,
                    borderRadius: 12,
                    backgroundColor: Colors.surface,
                    flexBasis: '48%',
                    flexGrow: 1,
                  }}
                >
                  <Feather name={icons[g]} size={18} color={Colors.primary} />
                  <Txt w="semibold" style={{ ...small, color: Colors.text, flexShrink: 1, fontSize: 14 }}>
                    {departments[g]}
                  </Txt>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <>
              <Txt style={small}>
                Wyniki według nazwy · {store ? stores[store] : '4 sklepy'} · stan indeksu {countDate}
              </Txt>
              {!topics.length && (
                <Txt style={small}>Brak takiego rodzaju. Wpisz nazwę produktu w głównej wyszukiwarce.</Txt>
              )}
              {topics.map((t) => (
                <TouchableOpacity
                  key={t.words}
                  accessibilityRole="button"
                  testID={'online-kind-' + topicId(t)}
                  onPress={() => choose(t)}
                  style={{
                    ...row,
                    flexWrap: 'nowrap',
                    minHeight: 46,
                    paddingHorizontal: 6,
                    borderBottomWidth: 1,
                    borderBottomColor: Colors.border,
                  }}
                >
                  <Txt w="semibold" style={{ ...title, fontSize: 15, flex: 1 }}>
                    {t.label}
                  </Txt>
                  <Txt style={small}>{fmt(topicCount(t, store))}</Txt>
                  <Feather name="chevron-right" size={18} color={Colors.primary} />
                </TouchableOpacity>
              ))}
            </>
          )}
        </>
      )}
    </View>
  );
}
