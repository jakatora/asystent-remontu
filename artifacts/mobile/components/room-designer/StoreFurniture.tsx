import { storeCondition } from '@/features/room-designer/cartons';
import { applianceSpec } from '@/features/room-designer/appliance-catalog';
import { applianceDescription } from '@/features/room-designer/appliance-products';
import {heatDescription} from '@/features/room-designer/radiators';
import { priceModels } from '@/features/room-designer/fixture-delivery';
import {DeliverySummary,DeliveryOptions,PriceChange,type DestinationForm} from './DeliveryDestination';
import {bedDescription,bedFor,bedQuotes,compareQuotes} from '@/features/room-designer/bed-products';
import React, { useMemo, useState } from 'react';
import { View, TouchableOpacity, Modal, ScrollView, TextInput } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';
import { lightLabel } from '@/features/room-designer/lamp-data';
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
  sizeLimits,
  type Candidate,
} from '@/features/room-designer/store-furniture';
import { looksLikeLink, parseProductLink } from '@/features/room-designer/product-link';
import { asShopGood, isWithdrawn } from '@/features/room-designer/local-shop';
import { formatPlDate, formatPln } from '@/features/room-designer/room-cost';
import { stores, type Store } from '@/features/room-designer/store-finishes';
import type { RoomDesign, RoomGood } from '@/types/room-designer';
import type { EditorAction } from '@/features/room-designer/reducer';
import type { ProductFacts } from '@/features/room-designer/product-facts';
import { Action, Picture, ShopSearch } from './ShopSearch';
import { FixturePicker } from './FixturePicker';

const small = { fontSize: 13, lineHeight: 18, color: Colors.textSecondary };
const row = {
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  gap: 8,
  flexWrap: 'wrap' as const,
};
const cm = (n: number | null) => (n == null ? '–' : String(n).replace('.', ','));
type BrowseProps = {
  form:DestinationForm;
  design: RoomDesign;
  query: string;
  onChoose: (next: Candidate) => void;
  onQuery: (next: string) => void;
};
export function StoreFurniture({ form, design, query, onChoose, onQuery }: BrowseProps) {
  const [store, setStore] = useState<Store>();
  const [priced, setPriced] = useState(false);
  const [filters, setFilters] = useState(false);
  const [dimensions, setDimensions] = useState(false);
  const [bounds, setBounds] = useState(['', '', '']);
  const limits = useMemo(() => sizeLimits(bounds), [bounds]);
  const [limit, setLimit] = useState(8);
  const [sortSets,setSortSets]=useState(false);
  const cards = useMemo(
    () => browseFixtures(design.roomType, query, store, undefined, priced).filter(limits.allows),
    [query, store, priced, design.roomType, limits]
  );
  const showSets=cards.some(c=>c.kind==='bed')&&(!!query.trim()||design.roomType==='sypialnia');
  const sets=sortSets&&showSets;
  const quotes=useMemo(()=>sets?bedQuotes(design,cards.filter(c=>c.kind==='bed'),form.destination):undefined,[sets,cards,design,form.destination]);
  const models = useMemo(
    () => priced && !sets ? priceModels(design, cards, form.destination) : undefined,
    [priced, sets, design, cards, form.destination]
  );
  const list=useMemo(()=>quotes?cards.filter(c=>quotes.has(c.sourceUrl)).sort((a,b)=>
    compareQuotes(quotes.get(a.sourceUrl)!,quotes.get(b.sourceUrl)!)):models?.sorted ?? cards,[cards,quotes,models]);
  const pick = (g: RoomGood, facts?: ProductFacts) => {
    const next = candidateForGood(g);
    if (next) onChoose({ ...next, facts });
  };
  if (looksLikeLink(query)) {
    const hit = parseProductLink(query);
    if (!hit)
      return (
        <Txt style={small}>
          Wklej adres produktu z Castoramy, Leroy Merlin, Merkury Market lub Bricomarché.
        </Txt>
      );
    if (isWithdrawn(hit.url))
      return (
        <View style={{ gap: 8 }}>
          <Txt style={small}>Sklep oznaczył ten produkt jako wycofany. Wybierz inny model.</Txt>
          <Action label="Wyczyść link" press={() => onQuery('')} />
        </View>
      );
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
        ? ['Kabina', 'Wanna', 'Szafka z umywalką', 'Umywalka', 'Lustro', 'Grzejnik']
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
          label="Ceny i dostawa"
          press={() => {
            setLimit(8);
            setSortSets(false);
            setPriced(!priced);
          }}
        />
        {showSets&&<Action id="bed-sets" label="Najtańsze zestawy łóżek" active={sets}
          press={()=>{setLimit(8);setPriced(false);setSortSets(!sets);}}/>}
        {!!query && (
          <Action
            label="Wyczyść"
            press={() => {
              setSortSets(false);
              onQuery('');
              setLimit(8);
            }}
          />
        )}
      </View>
      <View style={row}>
        <Action
          id="limit-size"
          active={dimensions || limits.enabled}
          label={'Maks. wymiary' + (dimensions ? ' ▴' : ' ▾')}
          press={() => setDimensions(!dimensions)}
        />
        {limits.enabled && (
          <Action
            id="reset-size"
            label="Usuń limit"
            press={() => {
              setBounds(['', '', '']);
              setLimit(8);
            }}
          />
        )}
      </View>
      {dimensions && (
        <View style={{ gap: 6 }}>
          <Txt style={small}>Ile masz miejsca? Wypełnij wybrane pola w cm.</Txt>
          <View style={row}>
            {['Szer.', 'Gł.', 'Wys.'].map((label, i) => (
              <View key={label} style={{ flex: 1, minWidth: 62, gap: 4 }}>
                <Txt style={small}>{label}</Txt>
                <TextInput
                  testID={'max-size-' + i}
                  accessibilityLabel={
                    ['Maksymalna szerokość', 'Maksymalna głębokość', 'Maksymalna wysokość'][i] + ' w cm'
                  }
                  keyboardType="decimal-pad"
                  maxLength={8}
                  placeholder={['120', '60', '180'][i]}
                  placeholderTextColor={Colors.textMuted}
                  value={bounds[i]}
                  onChangeText={(text) => {
                    setBounds((prev) => prev.map((b, k) => (k === i ? text : b)));
                    setLimit(8);
                  }}
                  style={{
                    minHeight: 44,
                    fontSize: 15,
                    borderWidth: 1,
                    borderRadius: 10,
                    borderColor: Colors.border,
                    color: Colors.text,
                    backgroundColor: Colors.surface,
                    paddingHorizontal: 9,
                  }}
                />
              </View>
            ))}
          </View>
        </View>
      )}
      {limits.enabled && (
        <Txt
          testID="size-summary"
          style={{ ...small, color: limits.valid ? Colors.textSecondary : '#9B2C1B' }}
        >
          {limits.valid
            ? 'Limit · ' +
              bounds
                .map((n, i) => (n.trim() ? ['szer. ', 'gł. ', 'wys. '][i] + n.trim() + ' cm' : ''))
                .filter(Boolean)
                .join(' · ') +
              '. Pokazujemy modele z podanymi wymiarami w wybranych polach.'
            : 'Szerokość od 5 cm, głębokość od 0,1 cm i wysokość od 1 cm. Maksymalnie 2000 cm.'}
        </Txt>
      )}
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
        {sets?'Łóżko, materac i stelaż':priced ? 'Od najtańszych' : 'Katalog modeli'} · {list.length}
        {priced && !form.destination ? ' · bez dostawy' : ''}
      </Txt>
      {(priced || sets) && <DeliveryOptions form={form}/>}
      {models && form.destination && list.length > 0 && (
        <Txt style={small} testID="model-delivery-count">
          {models.complete === 0
            ? 'Brak wyceny dostawy. Pokazujemy ceny samych produktów.'
            : models.complete === list.length
              ? 'Wycena obejmuje dostawę jednej sztuki.'
              : 'Dostawa dla jednej sztuki · ' + models.complete + ' z ' + list.length + ' modeli. Pozostałe są na końcu.'}
        </Txt>
      )}
      {sets&&<>
        {list.length>1&&<Txt style={small}>{form.destination?
          'Z wyceną dostawy · '+[...quotes!.values()].filter(q=>q.deliveredTotal!=null).length+' z '+list.length+'. Zestawy bez stawki są na końcu.':
          'Od najniższej sumy bez dostawy.'} Filtr sklepu dotyczy łóżka. Części mogą pochodzić od innych sprzedawców.</Txt>}
      </>}
      {list.slice(0, limit).map((card) => {
        const quote=quotes?.get(card.sourceUrl);
        const model = models?.quotes.get(card.sourceUrl);
        const price = model?.price ?? card.value;
        return (
        <TouchableOpacity
          accessibilityRole="button"
          testID={'plan-model-' + card.store + '-' + card.sku}
          key={card.sourceUrl}
          onPress={() => onChoose({...candidateForCard(card),bedQuote:quote,destination:model?.destination})}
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
              {[stores[card.store], applianceSpec(card)?.seller, formatPlDate(card.fetchedAt)].filter(Boolean).join(' · ')}
            </Txt>
            <Txt style={small}>
              {card.kind==='bed'?'Rama · ':''}
              {card.kind==='rug' ? (card.widthCm && card.depthCm ? cm(card.widthCm)+' × '+cm(card.depthCm)+' cm'+(card.rug?.suggested?' · z nazwy':'') : 'Sprawdź rozmiar') : card.basinDimensions
                ? 'Misa ' + [card.widthCm, card.depthCm].map(cm).join(' × ') + ' cm · sprawdź zestaw'
                : [card.widthCm, card.depthCm, card.heightCm].map(cm).join(' × ') +
                  (card.maxHeightCm ? '–' + cm(card.maxHeightCm) : '') + ' cm'}
              {card.minHeight && !card.maxHeightCm ? ' · wys. min.' : ''}
            </Txt>
            {card.kind==='bed' && !!bedFor(card.sourceUrl) && <Txt style={small}>{bedDescription(bedFor(card.sourceUrl))}</Txt>}
            {applianceSpec(card) && <Txt style={small}>{applianceDescription(card.sourceUrl)}</Txt>}
            {card.heat&&!!heatDescription(card.heat)&&<Txt style={small}>{heatDescription(card.heat)}</Txt>}
            {!!lightLabel(card.light)&&<Txt style={small}>{lightLabel(card.light)}</Txt>}
            {card.table && <Txt style={small}>Po rozłożeniu · {cm(card.table.openCm)} cm</Txt>}
            <Txt w="semibold" style={{ color: Colors.text, fontSize: 14 }} testID={'model-total-'+card.sku}>
              {model?.owned ? 'Już masz ten produkt' :
                model?.deliveredTotal != null ? 'Z dostawą · '+formatPln(model.deliveredTotal) :
                quote?.deliveredTotal!=null?'Z dostawą · '+formatPln(quote.deliveredTotal):quote?(form.destination?'Bez dostawy · ':'Zestaw · ')+formatPln(quote.total):price != null ? (model?.destination ? 'Bez dostawy · ' : model?.ownPrice ? 'Twoja cena · ' : '')+formatPln(price) : 'Brak ceny'}
            </Txt>
            {model?.destination && !model.owned && (
              model.shipping == null ? <DeliverySummary quote={model}/> :
              <Txt style={small}>{model.ownPrice?'Twoja cena':'Produkt'} {formatPln(model.price).replace(' ', '\u00a0')} + dostawa {formatPln(model.shipping).replace(' ', '\u00a0')}</Txt>
            )}
            {card.stove?.fromPLN != null && model?.destination && !model.owned && model.shipping == null && (
              <Txt style={small}>{storeCondition(card.sourceUrl, form.destination?.now)}</Txt>
            )}
            {card.kind==='bed'&&<PriceChange bed={bedFor(card.sourceUrl)}/>}
            <DeliverySummary quote={quote}/>
            {quote&&<Txt testID={'kit-'+card.sku} style={small}>{quote.parts.length?
              'Łóżko '+formatPln(quote.frame)+' + części '+formatPln(quote.extras)+' · '+quote.stores.join(', '):'Obie części w cenie'}</Txt>}
            <Txt w="semibold" style={{ color: Colors.primary, fontSize: 13 }}>
              {quote?'Ustaw zestaw':card.kind==='rug' ? 'Przymierz w pokoju' : completeCard(card) ? 'Ustaw w pokoju' : 'Uzupełnij wymiary'} →
            </Txt>
          </View>
        </TouchableOpacity>
      );})}
      {limit < list.length && <Action label="Więcej modeli" press={() => setLimit(limit + 10)} />}
      {!list.length && (
        <Txt style={small}>
          {sets?'Brak pełnych zestawów. Wyłącz porównanie albo zmień rozmiar.':limits.enabled
            ? 'Brak pasujących modeli. Zmień limit lub usuń go, by przeszukać także oferty bez wymiarów.'
            : priced
              ? 'Wyłącz sortowanie cenowe, aby zobaczyć również produkty bez ceny.'
              : 'Wpisz inną nazwę, numer produktu lub wklej link.'}
        </Txt>
      )}
      {!sets && !priced && !limits.enabled && query.trim().length >= 3 && (
        <ShopSearch
          key={query + store}
          query={query.trim()}
          store={store}
          design={design}
          target="floor"
          onGood={(good) => pick(good)}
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
