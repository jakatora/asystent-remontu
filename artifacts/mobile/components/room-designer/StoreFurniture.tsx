import React, { useMemo, useState } from 'react';
import { View, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';
import { catalogForRoom } from '@/features/room-designer/catalog';
import { createPlacedItem } from '@/features/room-designer/factory';
import { isInstallationKind } from '@/features/room-designer/placement';
import {
  browseFixtures,
  candidateForCard,
  candidateForGood,
  completeCard,
  fixtureLabel,
  matchingCard,
  type Candidate,
} from '@/features/room-designer/store-furniture';
import { looksLikeLink, parseProductLink } from '@/features/room-designer/product-link';
import { asShopGood } from '@/features/room-designer/local-shop';
import { formatPlDate, formatPln } from '@/features/room-designer/room-cost';
import { stores, type Store } from '@/features/room-designer/store-finishes';
import type { RoomDesign, RoomGood } from '@/types/room-designer';
import type { EditorAction } from '@/features/room-designer/reducer';
import { Action, Picture, ShopSearch } from './ShopSearch';
import { FixturePicker } from './FixturePicker';

const small = { fontSize: 13, lineHeight: 18, color: Colors.textSecondary };
const row = { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8, flexWrap: 'wrap' as const };
const cm = (n: number | null) => (n == null ? '–' : String(n).replace('.', ','));
type BrowseProps = {
  design: RoomDesign;
  query: string;
  onChoose: (next: Candidate) => void;
  onQuery: (next: string) => void;
};
export function StoreFurniture({ design, query, onChoose, onQuery }: BrowseProps) {
  const [store, setStore] = useState<Store>();
  const [priced, setPriced] = useState(false);
  const [filters, setFilters] = useState(false);
  const [limit, setLimit] = useState(8);
  const list = useMemo(
    () => browseFixtures(design.roomType, query, store, undefined, priced),
    [query, store, priced, design.roomType]
  );
  const pick = (g: RoomGood) => {
    const next = candidateForGood(g);
    if (next) onChoose(next);
  };
  if (looksLikeLink(query)) {
    const hit = parseProductLink(query);
    if (!hit)
      return <Txt style={small}>Wklej adres produktu z Castoramy, Leroy Merlin, Merkury Market lub Bricomarché.</Txt>;
    const card = matchingCard(hit.url);
    const good = asShopGood(hit);
    return (
      <View style={{ gap: 10 }}>
        <Txt w="semibold" style={{ fontSize: 15, color: Colors.text }}>
          {card?.name ?? good.name}
        </Txt>
        <Txt style={small}>
          {stores[hit.store]} · {card ? 'Karta z katalogu' : 'Sprawdź nazwę i wymiary w sklepie'}
        </Txt>
        <Action
          id="plan-link"
          active
          label="Wybierz model"
          press={() => (card ? onChoose(candidateForCard(card)) : pick(good))}
        />
        <Action label="Wyczyść link" press={() => onQuery('')} />
      </View>
    );
  }
  const shortcuts =
    design.roomType === 'kuchnia'
      ? ['Szafka dolna', 'Szafka górna', 'Słupek', 'Zlewozmywak', 'Stół']
      : design.roomType === 'lazienka'
        ? ['Kabina', 'Wanna', 'Umywalka', 'Lustro', 'Grzejnik']
        : design.roomType === 'sypialnia'
          ? ['Łóżko', 'Szafa', 'Szafka nocna']
          : ['Sofa', 'Fotel', 'Stolik', 'Szafa', 'Biurko'];
  return (
    <View style={{ gap: 10 }}>
      {!query.trim() && (
        <View style={row}>
          {shortcuts.map((q) => (
            <Action
              key={q}
              label={q}
              press={() => {
                setLimit(8);
                onQuery(q);
              }}
            />
          ))}
        </View>
      )}
      <View style={row}>
        <Action
          id="model-filter"
          label={(store ? stores[store] : 'Sklepy') + (filters ? ' ▴' : ' ▾')}
          active={filters || !!store}
          press={() => setFilters(!filters)}
        />
        <Action
          id="model-price-sort"
          active={priced}
          label="Od najtańszych"
          press={() => {
            setLimit(8);
            setPriced(!priced);
          }}
        />
        {!!query && (
          <Action
            label="Wyczyść"
            press={() => {
              onQuery('');
              setLimit(8);
            }}
          />
        )}
      </View>
      {filters && (
        <View style={row}>
          <Action
            label="Wszystkie"
            active={!store}
            press={() => {
              setStore(undefined);
              setLimit(8);
              setFilters(false);
            }}
          />
          {(Object.keys(stores) as Store[]).map((id) => (
            <Action
              key={id}
              label={stores[id]}
              active={id === store}
              press={() => {
                setStore(id);
                setLimit(8);
                setFilters(false);
              }}
            />
          ))}
        </View>
      )}
      <Txt style={small}>
        {priced ? 'Z ceną za sztukę' : 'Katalog modeli'} · {list.length}
        {priced ? ' · bez dostawy' : ''}
      </Txt>
      {list.slice(0, limit).map((card) => (
        <TouchableOpacity
          accessibilityRole="button"
          testID={'plan-model-' + card.store + '-' + card.sku}
          key={card.sourceUrl}
          onPress={() => onChoose(candidateForCard(card))}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            padding: 10,
            borderWidth: 1,
            borderRadius: 14,
            backgroundColor: Colors.surface,
            borderColor: Colors.border,
          }}
        >
          <Picture uri={card.image} />
          <View style={{ flex: 1, gap: 3 }}>
            <Txt style={{ color: Colors.primary, fontSize: 12 }} w="semibold">
              {fixtureLabel(card)}
            </Txt>
            <Txt w="semibold" style={{ fontSize: 14, color: Colors.text }}>
              {card.name}
            </Txt>
            <Txt style={{ ...small, fontSize: 12 }}>
              {stores[card.store]} · {formatPlDate(card.fetchedAt)}
            </Txt>
            <Txt style={small}>{[card.widthCm, card.depthCm, card.heightCm].map(cm).join(' × ')} cm</Txt>
            <Txt w="semibold" style={{ color: Colors.text, fontSize: 14 }}>
              {card.value != null ? formatPln(card.value) : 'Brak ceny'}
            </Txt>
            <Txt w="semibold" style={{ color: Colors.primary, fontSize: 13 }}>
              {completeCard(card) ? 'Ustaw w pokoju' : 'Uzupełnij wymiary'} →
            </Txt>
          </View>
        </TouchableOpacity>
      ))}
      {limit < list.length && <Action label="Więcej modeli" press={() => setLimit(limit + 10)} />}
      {!list.length && (
        <Txt style={small}>
          {priced
            ? 'Wyłącz sortowanie cenowe, aby zobaczyć również produkty bez ceny.'
            : 'Wpisz inną nazwę, numer produktu lub wklej link.'}
        </Txt>
      )}
      {!priced && query.trim().length >= 3 && (
        <ShopSearch
          key={query + store}
          query={query.trim()}
          store={store}
          design={design}
          target="floor"
          onGood={pick}
          chooseModel={pick}
          skipFixtures
        />
      )}
    </View>
  );
}

export function InsertFurniture({
  design,
  selection,
  onClose,
  onApply,
}: {
  design: RoomDesign;
  selection: Candidate;
  onClose: () => void;
  onApply: (action: EditorAction) => void;
}) {
  const [kind, pick] = useState(selection.kind);
  const item = useMemo(
    () =>
      kind
        ? createPlacedItem(kind, design.lengthM / 2, design.widthM / 2, {
            name: selection.card ? fixtureLabel(selection.card) : undefined,
          })
        : undefined,
    [kind, selection, design.lengthM, design.widthM]
  );
  if (!item)
    return (
      <Modal transparent visible onRequestClose={onClose}>
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            padding: 12,
            backgroundColor: 'rgba(15,23,42,0.44)',
          }}
        >
          <View
            style={{
              backgroundColor: Colors.surface,
              borderRadius: 16,
              maxWidth: 530,
              maxHeight: '85%',
              width: '100%',
              padding: 14,
              gap: 10,
            }}
          >
            <View style={row}>
              <Txt w="semibold" style={{ flex: 1, color: Colors.text, fontSize: 17 }}>
                Wybierz typ na planie
              </Txt>
              <Action label="Zamknij" press={onClose} />
            </View>
            <Txt style={small}>{selection.model.name}</Txt>
            <ScrollView contentContainerStyle={{ gap: 8 }}>
              {catalogForRoom(design.roomType)
                .filter((entry) => entry.kind !== 'partition' && !isInstallationKind(entry.kind))
                .map((entry) => (
                  <TouchableOpacity
                    key={entry.kind}
                    accessibilityRole="button"
                    onPress={() => pick(entry.kind)}
                    style={{ ...row, paddingVertical: 10 }}
                  >
                    <Feather name="plus-circle" color={Colors.primary} size={19} />
                    <Txt style={{ color: Colors.text, fontSize: 15 }}>{entry.namePl}</Txt>
                  </TouchableOpacity>
                ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  return (
    <FixturePicker
      item={item}
      design={design}
      onClose={onClose}
      dispatch={onApply}
      draft={selection}
      changeKind={selection.card ? undefined : () => pick(undefined)}
    />
  );
}
