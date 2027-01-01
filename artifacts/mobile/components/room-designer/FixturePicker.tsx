import React, { useState } from 'react';
import { KeyboardAvoidingView, Linking, Modal, Platform, ScrollView, TextInput, View } from 'react-native';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';
import {
  alreadyOnList,
  furnitureMatches,
  identifiedFixture,
  type FixtureCard,
} from '@/features/room-designer/fixture-products';
import { looksLikeLink, parseProductLink } from '@/features/room-designer/product-link';
import { linkedHit, asShopGood, observedPrice } from '@/features/room-designer/local-shop';
import { parseDecimal } from '@/features/room-designer/products';
import { formatPlDate, formatPln } from '@/features/room-designer/room-cost';
import { stores, storeLabel, type Store } from '@/features/room-designer/store-finishes';
import type { EditorAction } from '@/features/room-designer/reducer';
import type { FixtureModel, PlacedItem, RoomDesign, RoomGood } from '@/types/room-designer';
import {
  canLookup,
  fetchProductFacts,
  modelFields,
  type ProductFacts,
} from '@/features/room-designer/product-facts';
import {
  canReplace,
  placePurchasedModel,
  wantsWall,
  type FurnitureWall,
} from '@/features/room-designer/fixture-placement';
import { completeCard, sizeHint, type Candidate } from '@/features/room-designer/store-furniture';
import { WALL_IDS, WALL_LABELS_PL } from '@/features/room-designer/walls';
import { Action, Picture, ShopSearch, endpoint } from './ShopSearch';

interface Props {
  item: PlacedItem;
  draft?: Candidate;
  changeKind?: () => void;
  design: RoomDesign;
  onClose: () => void;
  dispatch: (action: EditorAction) => void;
}

const small = { fontSize: 13, lineHeight: 18, color: Colors.textSecondary };
const row = { flexDirection: 'row' as const, gap: 8, alignItems: 'center' as const };
const input = {
  borderRadius: 10,
  paddingHorizontal: 10,
  minHeight: 44,
  color: Colors.text,
  borderWidth: 1,
  borderColor: Colors.border,
};
const pl = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',');
function modelFor(card: FixtureCard): FixtureModel {
  return {
    name: card.name,
    url: card.sourceUrl,
    price: card.value,
    fetchedAt: card.fetchedAt,
    image: card.image,
  };
}

export function FixturePicker({ item, design, onClose, dispatch, draft, changeKind }: Props) {
  const [query, setQuery] = useState('');
  const [store, setStore] = useState<Store>();
  const [selection, select] = useState<FixtureModel | undefined>(draft?.model);
  const [wall, setWall] = useState<FurnitureWall | undefined>(draft && wantsWall(item) ? 'auto' : undefined);
  const [replaceId, setReplaceId] = useState<string>();
  const options = draft ? design.items.filter((old) => canReplace(old, item)) : [];
  const replacement = options.find((old) => old.id === replaceId);
  const [shownCount, setShownCount] = useState(12);
  const [fields, setFields] = useState<string[]>(() => {
    if (!draft) return [];
    const card = draft.card;
    const listed = alreadyOnList(design, draft.model.url);
    const price = listed
      ? (design.priceOverrides?.[listed.id] ?? listed.price ?? draft.model.price)
      : draft.model.price;
    return [card?.widthCm, card?.depthCm, card?.heightCm, price].map((n) => (n == null ? '' : pl(n)));
  });
  const [error, setError] = useState('');
  const [checked, setChecked] = useState<ProductFacts>();
  const [busy, setBusy] = useState(false);
  const [fromStore, setFromStore] = useState(!!draft?.card && completeCard(draft.card));
  const hint = selection && !fromStore && !draft?.card && !item.model ? sizeHint(selection.name) : undefined;
  const before = parseDecimal(fields[3] ?? '', 0, 99999999);
  const diff =
    before != null && checked?.piecePLN != null
      ? Math.round(100 * checked.piecePLN) - Math.round(100 * before)
      : undefined;
  const ready = selection ? [] : furnitureMatches(item.kind, query, store);
  const linkMode = looksLikeLink(query);
  const parsed = linkMode ? parseProductLink(query) : undefined;
  const link = parsed && (linkedHit(parsed) ?? parsed);
  const transferring = selection && selection.url !== item.model?.url && alreadyOnList(design, selection.url);
  function choose(model: FixtureModel) {
    const found = identifiedFixture(item.kind, model.url);
    const saved = item.model?.url === model.url;
    const source = saved ? item.model! : found ? modelFor(found) : model;
    const list = alreadyOnList(design, source.url);
    const price = saved
      ? (design.priceOverrides?.[item.id] ?? source.price)
      : list
        ? (design.priceOverrides?.[list.id] ?? list.price ?? source.price)
        : source.price;
    const dims =
      !saved && found
        ? [found.widthCm, found.depthCm, found.heightCm]
        : [item.widthM * 100, item.depthM * 100, item.heightM * 100];
    setFields([...dims.map(pl), price == null ? '' : pl(price)]);
    setChecked(undefined);
    setFromStore(!!found && !saved);
    select(source);
    setError('');
  }
  function chooseGood(good: RoomGood) {
    if (!good.url) return;
    const offer = observedPrice(good.url);
    const unitPrice = offer?.unit === 'szt.' ? offer : undefined;
    choose({
      name: good.name,
      url: good.url,
      image: good.image,
      price: unitPrice?.value,
      fetchedAt: unitPrice?.fetchedAt,
    });
  }
  async function checkStore() {
    if (!selection || busy) return;
    setBusy(true);
    setError('');
    try {
      const result = await fetchProductFacts(endpoint, selection.url);
      if (result.piecePLN == null) throw Error('unit');
      setChecked(result);
    } catch (e) {
      setError(
        e instanceof Error && e.message === 'busy'
          ? 'Sklep jest zajęty. Spróbuj za chwilę.'
          : 'Nie udało się potwierdzić ceny za sztukę. Sprawdź ją w sklepie.'
      );
    } finally {
      setBusy(false);
    }
  }
  function applyFacts(facts: ProductFacts) {
    const dims = modelFields(item.kind, facts);
    setFields([...(dims ? dims.map(pl) : fields.slice(0, 3)), pl(facts.piecePLN!)]);
    setFromStore(!!dims);
    select({
      ...selection!,
      name: facts.name,
      price: facts.piecePLN,
      fetchedAt: facts.checkedAt.slice(0, 10),
    });
    setChecked(undefined);
  }
  function confirm() {
    if (!selection) return;
    const [width, depth, height] = fields.slice(0, 3).map((n) => parseDecimal(n, 5, 2000));
    const price = fields[3].trim() ? parseDecimal(fields[3], 0, 99999999) : undefined;
    if (!width || !depth || !height) return setError('Wymiary muszą mieć od 5 do 2000 cm.');
    if (height > design.heightM * 100 + 1e-6) return setError('Model jest wyższy od pomieszczenia.');
    if (fields[3].trim() && (price == null || !/^\d+(?:[,.]\d{1,2})?$/.test(fields[3].trim())))
      return setError('Sprawdź cenę za sztukę.');
    const placed = placePurchasedModel(
      design,
      { ...item, widthM: width / 100, depthM: depth / 100, heightM: height / 100 },
      wall,
      replaceId
    );
    if (!placed)
      return setError(
        !replaceId && options.length
          ? 'Brak wolnego miejsca. Wybierz element do zastąpienia lub zmień układ.'
          : wall
            ? 'Brak wolnego miejsca przy tej ścianie. Zmień ścianę lub przesuń pozostałe elementy.'
            : 'Ten model nie mieści się w pomieszczeniu. Sprawdź wymiary lub wybierz inny model.'
      );
    dispatch({
      type: 'bindModel',
      draft: draft ? item : undefined,
      replaceId,
      wall,
      id: item.id,
      widthM: width / 100,
      depthM: depth / 100,
      heightM: height / 100,
      model: { ...selection, price, fetchedAt: price === selection.price ? selection.fetchedAt : undefined },
    });
    onClose();
  }
  return (
    <Modal transparent visible onRequestClose={onClose} animationType="fade">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{
          flex: 1,
          backgroundColor: 'rgba(15,23,42,0.44)',
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 10,
          paddingVertical: 32,
        }}
      >
        <View
          style={{
            width: '100%',
            maxWidth: 550,
            maxHeight: '100%',
            borderRadius: 18,
            backgroundColor: Colors.surface,
            overflow: 'hidden',
          }}
        >
          <View style={{ ...row, padding: 14, borderBottomWidth: 1, borderColor: Colors.border }}>
            <Txt w="semibold" style={{ flex: 1, fontSize: 17, color: Colors.text }}>
              {item.name} · {selection ? 'Wymiary' : 'Wybierz model'}
            </Txt>
            <Action label="Zamknij" press={onClose} />
          </View>
          <ScrollView
            key={selection?.url ?? 'search'}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ padding: 14, gap: 12 }}
          >
            {selection ? (
              <>
                <View style={row}>
                  <Picture uri={selection.image} />
                  <View style={{ flex: 1, gap: 4 }}>
                    <Txt w="semibold" style={{ color: Colors.text, fontSize: 15 }}>
                      {selection.name}
                    </Txt>
                    <Txt style={small}>
                      {storeLabel(selection.url)}
                      {selection.fetchedAt ? ' · ' + formatPlDate(selection.fetchedAt) : ''}
                    </Txt>
                  </View>
                </View>
                <Txt style={small}>
                  {fromStore
                    ? 'Wymiary z karty sklepu. Na planie zobaczysz uproszczony model.'
                    : draft?.card
                      ? 'Uzupełnij brakujące wymiary. Na planie zobaczysz uproszczony model.'
                      : draft
                        ? 'Sprawdź na karcie produktu wymiary i dopasuj rodzaj elementu.'
                        : 'Poniżej są wymiary z planu. Sprawdź je na karcie produktu i wprowadź właściwe wartości.'}
                </Txt>
                <View style={{ ...row, flexWrap: 'wrap' }}>
                  {changeKind && <Action label="Zmień typ" press={changeKind} />}
                  {canLookup(selection.url) && !checked && (
                    <Action
                      id="read-model"
                      label={busy ? 'Sprawdzam…' : 'Sprawdź dane'}
                      press={() => void checkStore()}
                    />
                  )}
                  <Action label="Karta produktu ↗" press={() => void Linking.openURL(selection.url)} />
                </View>
                {checked && checked.piecePLN != null && (
                  <View style={{ gap: 6, padding: 10, backgroundColor: Colors.primaryBg, borderRadius: 10 }}>
                    <Txt w="semibold" style={{ color: Colors.text }}>
                      Merkury Market · {formatPln(checked.piecePLN)}
                    </Txt>
                    {diff != null && (
                      <Txt w="semibold" style={{ fontSize: 14, color: Colors.text }}>
                        {diff === 0
                          ? 'Cena bez zmian'
                          : (diff > 0 ? 'Drożej o ' : 'Taniej o ') +
                            formatPln(Math.abs(diff) / 100) +
                            ' względem wpisanej ceny'}
                      </Txt>
                    )}
                    <Txt style={small}>
                      {modelFields(item.kind, checked)?.map(pl).join(' × ')}
                      {modelFields(item.kind, checked) ? ' cm · ' : ''}
                      {formatPlDate(checked.checkedAt.slice(0, 10))}
                    </Txt>
                    <Action
                      id="accept-model"
                      label={modelFields(item.kind, checked) ? 'Użyj wymiarów i ceny' : 'Użyj ceny'}
                      press={() => applyFacts(checked)}
                    />
                  </View>
                )}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                  {hint && (
                    <View style={{ gap: 6, flexBasis: '100%' }}>
                      <Txt style={small}>
                        W nazwie podano {hint.map(pl).join(' × ')} cm. Sprawdź kolejność i wybierz, co
                        oznaczają te liczby.
                      </Txt>
                      <View style={{ ...row, flexWrap: 'wrap' }}>
                        <Action
                          id="hint-wdh"
                          label="Szer. × gł. × wys."
                          press={() => setFields([...hint.map(pl), fields[3]])}
                        />
                        <Action
                          id="hint-whd"
                          label="Szer. × wys. × gł."
                          press={() => setFields([pl(hint[0]), pl(hint[2]), pl(hint[1]), fields[3]])}
                        />
                      </View>
                    </View>
                  )}
                  {['Szer. (cm)', 'Gł. (cm)', 'Wys. (cm)', 'Cena za sztukę (zł)'].map((label, i) => (
                    <View key={label} style={{ flexGrow: 1, flexBasis: i === 3 ? '100%' : 74, gap: 4 }}>
                      <Txt style={small}>{label}</Txt>
                      <TextInput
                        testID={'model-field-' + i}
                        accessibilityLabel={label}
                        style={input}
                        value={fields[i]}
                        maxLength={11}
                        placeholder={i === 3 ? 'Brak ceny' : undefined}
                        placeholderTextColor={Colors.textMuted}
                        keyboardType="decimal-pad"
                        onChangeText={(v) => {
                          setError('');
                          setFields(fields.map((n, j) => (i === j ? v : n)));
                        }}
                      />
                    </View>
                  ))}
                </View>
                {options.length > 0 && (
                  <View style={{ gap: 6 }}>
                    <Txt w="semibold" style={{ fontSize: 14, color: Colors.text }}>
                      Na planie
                    </Txt>
                    <View style={{ ...row, flexWrap: 'wrap' }}>
                      <Action
                        label="Dodaj osobno"
                        active={!replaceId}
                        press={() => {
                          setReplaceId(undefined);
                          setError('');
                        }}
                      />
                      {options.map((old, index) => {
                        const name =
                          old.kind === 'bathtub'
                            ? 'Zastąp wannę'
                            : old.kind === 'shower'
                              ? 'Zastąp prysznic'
                              : 'Zastąp · ' + old.name;
                        return (
                          <Action
                            key={old.id}
                            id={'replace-' + old.kind + '-' + index}
                            label={name + (options.length > 1 ? ' · ' + (index + 1) : '')}
                            active={replaceId === old.id}
                            press={() => {
                              setReplaceId(old.id);
                              setError('');
                            }}
                          />
                        );
                      })}
                    </View>
                    {replacement && (
                      <Txt style={small}>
                        {replacement.model?.name ?? replacement.name} · {pl(replacement.widthM * 100)} ×{' '}
                        {pl(replacement.depthM * 100)} cm
                        {'\n'}Po zatwierdzeniu ten element zniknie z planu i kosztorysu. Zmianę można cofnąć.
                      </Txt>
                    )}
                  </View>
                )}
                {wantsWall(item) && (
                  <View style={{ gap: 6 }}>
                    <Txt w="semibold" style={{ fontSize: 14, color: Colors.text }}>
                      Ustawienie przy ścianie
                    </Txt>
                    <View style={{ ...row, flexWrap: 'wrap' }}>
                      {!draft && (
                        <Action
                          label="Blisko obecnego miejsca"
                          active={!wall}
                          press={() => {
                            setWall(undefined);
                            setError('');
                          }}
                        />
                      )}
                      <Action
                        id="attach-auto"
                        label="Automatycznie"
                        active={wall === 'auto'}
                        press={() => {
                          setWall('auto');
                          setError('');
                        }}
                      />
                      {WALL_IDS.map((w) => (
                        <Action
                          key={w}
                          id={'attach-' + w}
                          label={WALL_LABELS_PL[w]}
                          active={wall === w}
                          press={() => {
                            setWall(w);
                            setError('');
                          }}
                        />
                      ))}
                    </View>
                    {!!wall && (
                      <Txt style={small}>
                        {item.kind === 'shower' || item.kind === 'bathtub'
                          ? 'Uwzględniamy położenie drzwi, okien i innych elementów. Sprawdź dostęp do przyłączy.'
                          : 'Szukamy miejsca z dostępem do frontów. Uwzględniamy wysokość okien i innych szafek.'}
                      </Txt>
                    )}
                  </View>
                )}
                {transferring && (
                  <Txt style={small}>Jedna sztuka z listy zakupów zostanie przypisana do tego elementu.</Txt>
                )}
                {!busy && (
                  <Action
                    label="Wróć do modeli"
                    press={() => {
                      setWall(undefined);
                      if (draft) onClose();
                      else select(undefined);
                    }}
                  />
                )}
              </>
            ) : (
              <>
                {item.model && (
                  <View style={{ gap: 8, backgroundColor: Colors.primaryBg, padding: 10, borderRadius: 12 }}>
                    <Txt w="semibold" style={{ color: Colors.text }}>
                      {item.model.name}
                    </Txt>
                    <View style={{ ...row, flexWrap: 'wrap' }}>
                      <Action label="Edytuj model" press={() => choose(item.model!)} />
                      <Action
                        label="Odłącz"
                        press={() => {
                          dispatch({ type: 'unbindModel', id: item.id });
                          onClose();
                        }}
                      />
                    </View>
                  </View>
                )}
                <TextInput
                  style={input}
                  testID="find-model"
                  placeholder="Nazwa modelu lub link do sklepu"
                  accessibilityLabel="Znajdź model"
                  placeholderTextColor={Colors.textMuted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={query}
                  onChangeText={setQuery}
                  maxLength={1200}
                />
                {linkMode ? (
                  link ? (
                    <View style={{ gap: 8 }}>
                      <Txt style={small}>Sprawdź, czy podany produkt pasuje do wybranego elementu.</Txt>
                      <Txt w="medium" style={{ color: Colors.text }}>
                        {link.name}
                      </Txt>
                      <Action
                        id="choose-linked-model"
                        label="Wybierz model"
                        active
                        press={() => chooseGood(asShopGood(link))}
                      />
                    </View>
                  ) : (
                    <Txt style={small}>Wklej bezpośredni link do produktu z jednej z czterech sieci.</Txt>
                  )
                ) : (
                  <>
                    <View style={{ ...row, flexWrap: 'wrap' }}>
                      <Action label="Wszystkie" active={!store} press={() => setStore(undefined)} />
                      {(Object.keys(stores) as Store[]).map((id) => (
                        <Action
                          key={id}
                          label={stores[id]}
                          active={id === store}
                          press={() => setStore(id)}
                        />
                      ))}
                    </View>
                    <Txt style={small}>
                      {ready.length
                        ? 'Z wymiarami · ' + ready.length
                        : 'Wpisz nazwę produktu lub wklej link do karty sklepu.'}
                    </Txt>
                    {ready.slice(0, shownCount).map((f) => (
                      <View
                        key={f.sourceUrl}
                        style={{
                          padding: 12,
                          borderWidth: 1,
                          borderRadius: 14,
                          borderColor: Colors.border,
                          gap: 9,
                        }}
                      >
                        <View style={row}>
                          <Picture uri={f.image} />
                          <View style={{ flex: 1, gap: 4 }}>
                            <Txt w="semibold" style={{ fontSize: 14, color: Colors.text }}>
                              {f.name}
                            </Txt>
                            <Txt style={small}>
                              {stores[f.store]} · {formatPlDate(f.fetchedAt)}
                            </Txt>
                            <Txt style={small}>
                              {[f.widthCm, f.depthCm, f.heightCm].map(pl).join(' × ')} cm
                            </Txt>
                            <Txt w="semibold" style={{ color: Colors.text }}>
                              {f.value == null ? 'Brak ceny' : formatPln(f.value)}
                            </Txt>
                          </View>
                        </View>
                        <Action
                          id={'model-' + f.sku}
                          label="Wybierz model"
                          active
                          press={() => choose(modelFor(f))}
                        />
                      </View>
                    ))}
                    {ready.length > shownCount && (
                      <Action label="Więcej modeli" press={() => setShownCount(shownCount + 12)} />
                    )}
                    {query.trim().length >= 3 && (
                      <ShopSearch
                        key={query + store}
                        query={query.trim()}
                        store={store}
                        design={design}
                        target="floor"
                        onGood={chooseGood}
                        chooseModel={chooseGood}
                      />
                    )}
                  </>
                )}
              </>
            )}
          </ScrollView>
          {selection && (
            <View style={{ borderTopWidth: 1, borderColor: Colors.border, padding: 12, gap: 8 }}>
              {!!error && (
                <Txt accessibilityRole="alert" style={{ color: '#A61B1B', fontSize: 13 }}>
                  {error}
                </Txt>
              )}
              <Action
                active
                label={replacement ? 'Zastąp na planie' : 'Zastosuj na planie'}
                id="fixture-apply"
                press={confirm}
              />
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
