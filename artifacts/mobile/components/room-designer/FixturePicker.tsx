import { applianceShippingNote } from '@/features/room-designer/appliance-delivery';
import { applianceSpec, isApplianceKind } from '@/features/room-designer/appliance-catalog';
import { storeCondition } from '@/features/room-designer/cartons';
import { applianceOffer, applianceChange } from '@/features/room-designer/appliance-budget';
import { ApplianceInfo } from './ApplianceInfo';
import { applianceDescription, applianceFitsHere, appliancePlaceholder, stoveOptions, matchesStove, type StoveFilter, washerLoads, fridgeOptions, matchesFridge, type FridgeFilter } from '@/features/room-designer/appliance-products';
import {heatDescription, heatSizeValid, radiatorFor} from '@/features/room-designer/radiators';
import {DeliveryOptions, DeliverySummary, PriceChange, useDestination, type DestinationForm} from './DeliveryDestination';
import { quoteModel, rankModels, type ModelQuote } from '@/features/room-designer/fixture-delivery';
import {bedDescription,bedFor,priceSet,sleepDimensions,partKey,bedPartPrice} from '@/features/room-designer/bed-products';
import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Linking, Modal, Platform, ScrollView, TextInput, View } from 'react-native';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';
import {
  alreadyOnList,
  furnitureMatches,
  identifiedFixture,
  restoreModel,
  type PartialFixtureCard,
} from '@/features/room-designer/fixture-products';
import { looksLikeLink, parseProductLink } from '@/features/room-designer/product-link';
import { linkedHit, asShopGood, observedPrice, isWithdrawn } from '@/features/room-designer/local-shop';
import { parseDecimal, searchShops } from '@/features/room-designer/products';
import { formatPlDate, formatPln } from '@/features/room-designer/room-cost';
import { stores, storeLabel, type Store } from '@/features/room-designer/store-finishes';
import type { EditorAction } from '@/features/room-designer/reducer';
import type { FixtureModel, PlacedItem, RoomDesign, RoomGood } from '@/types/room-designer';
import {
  canLookup,
  confirmedTop,
  fillModelFields,
  fulfilment,
  observedModelFields,
  fetchProductFacts,
  modelFields,
  type ProductFacts,
} from '@/features/room-designer/product-facts';
import { canReplace, wantsWall, type FurnitureWall } from '@/features/room-designer/fixture-placement';
import { pairDimensions, pairOptions } from '@/features/room-designer/pair-dimensions';
import { completeCard, matchingCard, sizeHint, type Candidate } from '@/features/room-designer/store-furniture';
import { basinDetails } from '@/features/room-designer/basin';
import { WALL_IDS, WALL_LABELS_PL } from '@/features/room-designer/walls';
import { Action, Picture, ShopSearch, endpoint } from './ShopSearch';
import { ModelFitPreview } from './ModelFitPreview';
import { lightLabel } from '@/features/room-designer/lamp-data';
import {WallMountPanel} from './WallMountPanel';
import {canAdjustMount} from '@/features/room-designer/placement';
import {mountLayout,type MountDraft} from '@/features/room-designer/wall-mount';
import { stoveSpace } from '@/features/room-designer/stove-placement';
import { checkFit, dimensionFields } from '@/features/room-designer/model-fit';

import { bathInfo, cabinHeight } from '@/features/room-designer/shower-trays';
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
function modelFor(card: PartialFixtureCard): FixtureModel {
  return {
    name: card.name,
    url: card.sourceUrl,
    price: card.value,
    fetchedAt: card.fetchedAt,
    image: card.image,
    table: card.table,
  };
}

export function FixturePicker(props: Props) {
  if (!props.draft && isApplianceKind(props.item.kind))
    return <AppliancePicker {...props} />;
  return <Picker {...props} />;
}

function AppliancePicker(props: Props) {
  const form = useDestination();
  return <Picker {...props} form={form} />;
}

function Picker({ item, design, onClose, dispatch, draft, changeKind, form }: Props & { form?: DestinationForm }) {
  const destination = form?.destination ?? draft?.destination;
  const [query, setQuery] = useState('');
  const [store, setStore] = useState<Store>();
  const [selection, select] = useState<FixtureModel | undefined>(draft?.model);
  const cardInfo = selection && matchingCard(selection.url);
  const heater=cardInfo?.heat ? radiatorFor(selection?.url) : undefined;
  const quote=draft&&draft.model.url===selection?.url?draft.bedQuote:undefined;
  const manualBasin = item.kind === 'washbasin' && !cardInfo;
  const vanity = !!cardInfo?.vanity || (manualBasin && (selection?.basinType === 'standing' || selection?.basinType === 'hanging'));
  const heightChoice = cardInfo?.minHeight && completeCard(cardInfo) ? cardInfo : undefined;
  const [mount,setMount]=useState<MountDraft | undefined>(draft?.mount);
  const [replaceId, setReplaceId] = useState<string | undefined>(() =>
    draft ? appliancePlaceholder(design, item.kind, draft.model.url) : undefined);
  const [wall, setWall] = useState<FurnitureWall | undefined>(draft && !replaceId && wantsWall(item) ? 'auto' : undefined);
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
  const table =
    item.kind === 'dining-table' || item.kind === 'coffee-table'
      ? (selection?.table ?? cardInfo?.table)
      : undefined;
  const [mw,md,mh]=dimensionFields(item.kind,fields);
  const fullDepth = cardInfo?.washer?.fullDepth ? cardInfo.depthCm : undefined;
  const reducedDepth = fullDepth != null && md != null && md > 0 && md < fullDepth;
  const deviceSize = cardInfo && applianceSpec(cardInfo) && completeCard(cardInfo)
    ? [cardInfo.widthCm,cardInfo.depthCm,cardInfo.heightCm] : undefined;
  const smaller = deviceSize?.some((value,i)=>{
    const actual = parseDecimal(fields[i] ?? '',0,2000);
    return actual != null && actual>0 && actual<value;
  });
  const previewItem=React.useMemo(()=>({...item,model:selection,
    mountM:item.kind==='washbasin'&&(selection?.url!==item.model?.url || selection?.basinType!==item.model?.basinType)?undefined:item.mountM,
  }),[item,selection]);
  const space = React.useMemo(() =>
    draft && wall === 'auto' && !replaceId && previewItem.kind === 'stove' && mw && md && mh
      ? stoveSpace(design, { ...previewItem, widthM: mw / 100, depthM: md / 100, heightM: mh / 100 })
      : undefined, [draft, wall, replaceId, previewItem, mw, md, mh, design]);
  const [acceptedSpace, setAcceptedSpace] = useState<typeof space>();
  const moveCounter = !!space && acceptedSpace === space;
  const previewDesign = moveCounter ? space.room : design;
  const fit = React.useMemo(
    () => checkFit(previewDesign, previewItem, fields, wall, replaceId, table,mount),
    [previewDesign, previewItem, fields, wall, replaceId, table,mount]
  );
  const sized = mw&&md&&mh ? (fit.state==='placed'?fit.placed:
    {...previewItem,widthM:mw/100,depthM:md/100,heightM:mh/100}) : undefined;
  const mountedItem=sized&&canAdjustMount(sized)?sized:undefined;
  const basin=sized&&basinDetails(sized);
  const [checked, setChecked] = useState<ProductFacts>();
  const [applied, setApplied] = useState<ProductFacts>();
  const [notice, setNotice] = useState('');
  const edited = useRef(new Set<number>());
  const [busy, setBusy] = useState(false);
  const [fromStore, setFromStore] = useState(!!draft?.card && completeCard(draft.card));
  // A pasted product URL can have no photo even when the indexed listing does.
  useEffect(() => {
    if (!endpoint || !selection?.url || selection.image) return;
    const ref = parseProductLink(selection.url);
    if (!ref) return;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    searchShops(endpoint, ref.sku, controller.signal, ref.store)
      .then((page) => {
        const hit = page.items.find(
          (p) =>
            p.store === ref.store && p.sku === ref.sku && parseProductLink(p.url)?.sku === ref.sku && p.image
        );
        if (!hit || controller.signal.aborted) return;
        const image = restoreModel({ ...hit, url: ref.url })?.image;
        if (image)
          select((current) =>
            current?.url === selection.url && !current.image ? { ...current, image } : current
          );
      })
      .catch(() => undefined)
      .finally(() => clearTimeout(timeout));
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [selection?.url, selection?.image]);
  // Only fill a new draft. In particular, never replace typed fields (even
  // deliberately cleared ones) if a slow response arrives after the user edits.
  useEffect(() => {
    if (!draft || draft.card?.heat || !canLookup(draft.model.url) || (draft.card && !draft.facts)) return;
    let active = true;
    setBusy(true);
    async function read() {
      try {
        const facts = draft!.facts ?? (await fetchProductFacts(endpoint, draft!.model.url));
        if (!active) return;
        const complete = modelFields(item.kind, facts);
        const observed = observedModelFields(item.kind, facts);
        if (!facts.piecePLN && !observed?.some((n) => n != null)) throw Error('unit');
        setApplied(facts);
        setFields((previous) => fillModelFields(item.kind, facts, previous, edited.current));
        setFromStore(!!complete && ![0, 1, 2].some((i) => edited.current.has(i)));
        setNotice('');
        setSelectionFacts(facts);
      } catch {
        if (active)
          setNotice('Nie udało się pobrać danych. Możesz ponowić próbę lub wpisać wymiary z karty produktu.');
      } finally {
        if (active) setBusy(false);
      }
    }
    void read();
    return () => {
      active = false;
    };
  }, [draft, item.kind]);
  function setSelectionFacts(facts: ProductFacts) {
    select(
      (current) =>
        current && {
          ...current,
          name: facts.name,
          price: facts.piecePLN ?? current.price,
          fetchedAt: facts.piecePLN ? facts.checkedAt.slice(0, 10) : current.fetchedAt,
          table: confirmedTop(item.kind, facts) ?? current.table,
        }
    );
  }
  const hint = selection && !fromStore && !draft?.card && !item.model ? sizeHint(selection.name) : undefined;
  const pair = selection && !fromStore && !draft?.card && !item.model && !hint && !busy
    ? pairDimensions(item.kind, selection.name)
    : undefined;
  const optionsFromTitle = pair ? pairOptions(pair, fields) : [];
  const before = parseDecimal(fields[3] ?? '', 0, 99999999);
  const diff =
    before != null && checked?.piecePLN != null
      ? Math.round(100 * checked.piecePLN) - Math.round(100 * before)
      : undefined;
  const [loadKg, setLoadKg] = useState<number>();
  const [inPlace, setInPlace] = useState(false);
  const washing = item.kind === 'washer';
  const cooling = item.kind === 'fridge';
  const cooking = item.kind === 'stove';
  const appliance = isApplianceKind(item.kind);
  const oneDevice = appliance && options.length === 1 ? options[0] : undefined;
  const frontIssue = oneDevice && fit.state === 'placed' ? fit.warnings.find(w => w.reason === 'front') : undefined;
  const affected = frontIssue && (frontIssue.itemId === item.id ? item : design.items.find(i => i.id === frontIssue.itemId));
  const [stoveType, setStoveType] = useState<StoveFilter>();
  const [stoveWidth, setStoveWidth] = useState<number>();
  const [fridgeFilters, setFridgeFilters] = useState<FridgeFilter[]>([]);
  const filtering = appliance && (loadKg != null || inPlace || fridgeFilters.length > 0 || !!stoveType || !!stoveWidth);
  const offers = React.useMemo(() => {
    if (!appliance || selection) return;
    return new Map(furnitureMatches(item.kind, query, store).map((card) =>
      [card, applianceOffer(design, item, card)] as const
    ));
  }, [appliance, selection, query, store, design, item]);
  const filtered = React.useMemo(() => {
    if (selection) return [];
    if (!offers) return furnitureMatches(item.kind, query, store);
    return [...offers.keys()].filter((card) =>
      (!washing || !loadKg || card.washer?.kg === loadKg) &&
      (!cooking || matchesStove(card, stoveType, stoveWidth)) &&
      (!cooling || matchesFridge(card, fridgeFilters)) &&
      (!inPlace || applianceFitsHere(design, item, card))
    );
  }, [selection, offers, query, store, washing, cooling, cooking, stoveType, stoveWidth, fridgeFilters, loadKg, inPlace, design, item]);
  const ranked = React.useMemo(() => {
    if (!offers) return;
    const quotes = new Map<string, ModelQuote>();
    for (const card of filtered) {
      const offer = offers.get(card);
      if (offer?.price == null) continue;
      quotes.set(card.sourceUrl, quoteModel(card, offer.price, destination, offer.owned, offer.manual));
    }
    return rankModels(filtered, quotes);
  }, [filtered, offers, destination]);
  const ready = ranked?.sorted ?? filtered;
  const modelIds = React.useMemo(() => new Set(ready.map(f=>'store:'+f.store+':'+f.sku)),[ready]);
  const linkMode = looksLikeLink(query);
  const parsed = linkMode ? parseProductLink(query) : undefined;
  const link = parsed && (linkedHit(parsed) ?? parsed);
  const transferring = selection && selection.url !== item.model?.url && alreadyOnList(design, selection.url);
  function choose(model: FixtureModel, facts?: ProductFacts) {
    setMount(undefined);
    const found = identifiedFixture(item.kind, model.url);
    const partial = matchingCard(model.url);
    const saved = item.model?.url === model.url;
    const source = saved ? item.model! : found ? modelFor(found)
      : partial?.kind === item.kind && (partial.vanity || partial.bath || partial.heat) ? modelFor(partial) : model;
    const list = alreadyOnList(design, source.url);
    const price = saved
      ? (design.priceOverrides?.[item.id] ?? source.price)
      : list
        ? (design.priceOverrides?.[list.id] ?? list.price ?? source.price)
        : source.price;
    const dims =
      !saved && found
        ? [found.widthCm, found.depthCm, found.heightCm]
        : !saved && partial?.kind === item.kind && (partial.bath || partial.heat)
          ? [partial.widthCm, partial.depthCm, partial.heightCm]
          : !saved && partial?.basinDimensions && item.kind === 'washbasin'
            ? [partial.widthCm, partial.depthCm, null]
            : [item.widthM * 100, item.depthM * 100, cabinHeight(item) * 100];
    setFields([...dims.map(n=>n==null?'':pl(n)), price == null ? '' : pl(price)]);
    setChecked(partial?.heat ? undefined : facts);
    setApplied(undefined);
    edited.current.clear();
    setNotice('');
    setFromStore(!!found && !saved);
    select(source);
    setError('');
  }
  function chooseGood(good: RoomGood, facts?: ProductFacts) {
    if (!good.url) return;
    const offer = observedPrice(good.url);
    const unitPrice = offer?.unit === 'szt.' ? offer : undefined;
    choose(
      {
        name: good.name,
        url: good.url,
        image: good.image,
        price: unitPrice?.value,
        fetchedAt: unitPrice?.fetchedAt,
      },
      facts
    );
  }
  async function checkStore() {
    if (!selection || busy) return;
    setBusy(true);
    setError('');
    try {
      const result = await fetchProductFacts(endpoint, selection.url);
      if (result.piecePLN == null && !observedModelFields(item.kind, result)?.some((n) => n != null))
        throw Error('unit');
      setNotice('');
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
    if(heater)return;
    const dims = modelFields(item.kind, facts);
    setFields((previous) => fillModelFields(item.kind, facts, previous));
    setFromStore(!!dims);
    setApplied(facts);
    setSelectionFacts(facts);
    setError('');
    setChecked(undefined);
  }
  const barePrice=fields[3]?.trim()?parseDecimal(fields[3],0,99999999):undefined;
  const change = appliance && cardInfo && fit.state === 'placed'
    ? applianceChange(design, item, cardInfo, barePrice, replaceId) : undefined;
  const manualPrice = appliance && cardInfo && applianceOffer(design,item,cardInfo).manual;
  const modelQuote = destination && cardInfo &&
    (cardInfo.sourceUrl === draft?.model.url || (appliance && applianceSpec(cardInfo))) && barePrice != null
    ? quoteModel(cardInfo, barePrice, { ...destination, now: Date.now() },
        !!(change?.owned || (transferring && design.ownedItemIds?.includes(transferring.id))), manualPrice)
    : undefined;
  const quotedBed=quote&&bedFor(selection?.url);
  const updated=quotedBed&&barePrice!=null&&quote?.destination?priceSet(design,quotedBed,barePrice,!!(transferring&&design.ownedItemIds?.includes(transferring.id)),quote.choice,{...quote.destination,now:Date.now()}):undefined;
  const quoteTotal=quote&&barePrice!=null?quote.extras+(transferring&&design.ownedItemIds?.includes(transferring.id)?0:barePrice):undefined;
  function confirm() {
    if (!selection) return;
    const [width, depth, height] = dimensionFields(item.kind,fields);
    const price = fields[3].trim() ? parseDecimal(fields[3], 0, 99999999) : undefined;
    if (appliance && transferring && (transferring.unit !== 'szt.' || !Number.isInteger(transferring.quantity) || transferring.quantity < 1))
      return setError('Na liście zakupów wpisz liczbę urządzeń w pełnych sztukach.');
    if (heater && (!width || !depth || !height || !heatSizeValid(heater,item.kind,width,depth,height)))
      return setError('Wpisz odległość od ściany do przodu grzejnika od '+pl(heater.depthCm??1)+' do 100 cm.');
    if (!width || !depth || !height) {
      if (vanity && !height && !fields[2]?.trim()) return setError('Wpisz wysokość zestawu z umywalką.');
      if (item.kind === 'mirror') return setError('Wpisz szerokość i wysokość od 5 cm oraz głębokość od 0,1 cm.');
      if (item.kind === 'rug') return setError('Wpisz szerokość i głębokość od 5 cm oraz grubość od 0,1 cm.');
      if (item.kind === 'ceiling-lamp') return setError('Szerokość i głębokość od 5 cm, wysokość od 1 cm. Maksymalnie 2000 cm.');
      return setError('Wymiary muszą mieć od 5 do 2000 cm.');
    }
    const sleep=item.kind==='bed'?bedFor(selection.url)?.sleep??(item.model?.url===selection.url?item.bedding:undefined):undefined;
    if(sleep&&(width<sleep.width||depth<sleep.length))return setError('Rama nie może być mniejsza niż miejsce na materac '+sleepDimensions(sleep)+'.');
    if (manualBasin && !selection.basinType) return setError('Wybierz rodzaj umywalki, aby ustawić ją na planie.');
    if (fit.state === 'tall') return setError(item.showerBase && item.model?.url===selection.url
      ? 'Kabina z brodzikiem przekracza wysokość pokoju.' : 'Model jest wyższy od pomieszczenia.');
    if(quote&&price==null)return setError('Wpisz cenę łóżka, aby porównać zestaw.');
    if (fields[3].trim() && (price == null || !/^\d+(?:[,.]\d{1,2})?$/.test(fields[3].trim())))
      return setError('Sprawdź cenę za sztukę.');
    if(mount&&mountedItem&&fit.state!=='placed')
      return setError(mountLayout(design,mountedItem,mount,replaceId)?.error??'Sprawdź odległości od krawędzi i podłogi.');
    if (fit.state !== 'placed')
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
      bedding:quote?.choice,
      shiftCounterIn: moveCounter ? design : undefined,
      replaceId,
      wall,
      mount,
      id: item.id,
      widthM: width / 100,
      depthM: depth / 100,
      heightM: height / 100,
      model: { ...selection, price, fetchedAt: !manualPrice && price === selection.price ? selection.fetchedAt : undefined },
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
              {vanity ? 'Wymiary zestawu' : item.name + ' · ' + (selection ? 'Wymiary' : 'Wybierz model')}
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
                  <Picture uri={selection.image} title={selection.name} id="selected-model" />
                  <View style={{ flex: 1, gap: 4 }}>
                    <Txt w="semibold" style={{ color: Colors.text, fontSize: 15 }}>
                      {selection.name}
                    </Txt>
                    <Txt style={small}>
                      {[storeLabel(selection.url),applianceSpec(cardInfo)?.seller].filter(Boolean).join(' · ')}
                      {selection.fetchedAt ? ' · ' + formatPlDate(selection.fetchedAt) : ''}
                    </Txt>
                    {appliance && applianceSpec(cardInfo) && !change?.owned && barePrice != null && (
                      <Txt testID={item.kind + '-price'} w="semibold" style={{ fontSize: 15, color: Colors.text }}>
                        {!manualPrice && barePrice === cardInfo?.value ? '' : 'Twoja cena · '}{formatPln(barePrice)}
                      </Txt>
                    )}
                  </View>
                </View>
                {cardInfo && appliance && applianceSpec(cardInfo) && (
                  <View testID={item.kind + '-summary'} style={{ backgroundColor: Colors.primaryBg, borderRadius: 12, padding: 12, gap: 5 }}>
                    <Txt w="semibold" style={{ ...small, color: Colors.text }}>
                      {applianceDescription(cardInfo.sourceUrl)}{washing ? ' · załadunek od przodu' : ''}
                    </Txt>
                    {!checked && !applied && !change?.owned && !modelQuote?.owned && modelQuote?.shipping == null &&
                      <Txt style={small}>{applianceShippingNote(cardInfo, manualPrice ? null : barePrice) || storeCondition(cardInfo.sourceUrl) || 'Koszt dostawy do potwierdzenia w sklepie.'}</Txt>}
                    <ApplianceInfo card={cardInfo} room={design} item={item} price={change?.owned ? undefined : barePrice}
                      current={modelQuote} canSwitch={!busy && !applied && !edited.current.size} onChoose={(other) => choose(modelFor(other))} />
                  </View>
                )}
                {cardInfo?.bath?.walkIn && <Txt style={small}>To sama ścianka. W polu głębokości wpisz planowaną głębokość strefy natrysku. Sprawdź sposób montażu i odpływ.</Txt>}
                {!!bathInfo(cardInfo?.bath) && <Txt style={small}>{bathInfo(cardInfo?.bath)}</Txt>}
                {item.bathTap && item.model?.url!==selection.url && <Txt style={small}>Zmiana modelu odłączy wybraną baterię. Po zmianie dobierz armaturę do nowego produktu.</Txt>}
                {item.showerBase && <Txt style={small}>
                  {item.model?.url!==selection.url || (mw && mw/100!==item.widthM) || (md && md/100!==item.depthM)
                    ? 'Zmiana modelu lub podstawy kabiny usunie przypisanie brodzika.'
                    : 'Wpisz wysokość samej kabiny. Do zestawu doliczamy ' + pl(item.showerBase.liftCm) + ' cm brodzika nad podłogą.'}
                </Txt>}
                {heater && <View style={{gap:5}} testID="heat-dimensions">
                  {!!heatDescription(heater.heat)&&<Txt w="semibold" style={{...small,color:Colors.text}}>{heatDescription(heater.heat)}</Txt>}
                  <Txt style={small}>{heater.depthCm ? 'Korpus ma '+pl(heater.depthCm)+' cm głębokości. Na planie uwzględnij też odstęp za grzejnikiem.' : 'Brakuje wiarygodnej głębokości. Zmierz odległość od ściany do przedniej krawędzi grzejnika wraz z uchwytami.'}</Txt>
                  <Txt style={small}>Szerokość i wysokość pochodzą z karty sklepu. Podgląd 3D jest uproszczony.</Txt>
                </View>}
                {!heater && (!cardInfo?.basinDimensions || !!notice) && <Txt style={small}>
                  {notice ||
                    (fit.state === 'input'
                      ? cardInfo?.bath?.walkIn ? 'Uzupełnij brakujące wymiary w centymetrach.' : 'Sprawdź kartę produktu i uzupełnij trzy wymiary w centymetrach.'
                      : fromStore
                        ? cardInfo?.stove ? 'Wymiary producenta. Na planie zobaczysz uproszczony model.'
                          : fullDepth ? 'Na planie zobaczysz uproszczony model.' : 'Wymiary z karty sklepu. Na planie zobaczysz uproszczony model.'
                        : fullDepth ? 'Sprawdź wpisane wymiary przed ustawieniem na planie.' : draft
                          ? 'Sprawdź wpisane wymiary i typ mebla przed ustawieniem na planie.'
                          : 'Poniżej są wymiary z planu. Porównaj je z kartą produktu.')}
                </Txt>}
                {manualBasin && (
                  <View style={{gap:7}} testID="basin-choices">
                    <Txt w="semibold" style={{...small,color:Colors.text}}>Co zawiera produkt?</Txt>
                    <View style={{...row,flexWrap:'wrap'}}>
                      {([['counter','Misa nablatowa'],['bowl','Sama umywalka'],['hanging','Z szafką wiszącą'],['standing','Z szafką stojącą']] as const).map(([role,label]) =>
                        <Action key={role} id={'basin-choose-'+role} active={selection.basinType===role}
                          label={label} press={()=>{
                            select({...selection,basinType:role});
                            setMount(undefined);
                            setError('');
                          }} />
                      )}
                    </View>
                    {!selection.basinType && <Txt style={small}>Wybierz rodzaj produktu, żeby dopasować podgląd.</Txt>}
                  </View>
                )}
                {cardInfo?.basinDimensions && item.kind==='washbasin' && (
                  <Txt testID="basin-partial" w="semibold" style={small}>
                    Sklep podaje wymiary misy. Sprawdź szerokość i głębokość całego zestawu i wpisz jego wysokość bez opakowania.
                  </Txt>
                )}
                {item.kind==='bed'&&!!bedFor(selection.url)&&<Txt style={small}>{bedDescription(bedFor(selection.url))}</Txt>}
                {item.kind==='bed'&&<PriceChange bed={bedFor(selection.url)}/>}
                {modelQuote && !modelQuote.owned && (
                  <View testID="model-delivery-preview" style={{backgroundColor:Colors.primaryBg,borderRadius:12,padding:12,gap:5}}>
                    <DeliverySummary details={modelQuote.shipping != null} quote={modelQuote}/>
                    <Txt style={small}>Szacunek dla 1 szt. W zakupach połączymy produkty i ponownie obliczymy dostawę.</Txt>
                  </View>
                )}
                {quote&&<View testID="kit-preview" style={{backgroundColor:Colors.primaryBg,borderRadius:12,padding:12,gap:6}}>
                  <Txt w="bold" style={{fontSize:15,color:Colors.text}}>Zestaw do wstawienia</Txt>
                  {quote.parts.length===0&&<Txt style={small}>Materac i stelaż są już w cenie.</Txt>}
                  {quote.parts.map(p=><View key={p.sku} style={{gap:3}}>
                    <Txt style={small} w="semibold">{p.name}</Txt>
                    <Txt style={small}>{[stores[p.store],p.seller,formatPlDate(p.fetchedAt),formatPln(bedPartPrice(design,p))].filter(Boolean).join(' · ')}</Txt>
                    {design.goods?.some(g=>g.id===partKey(p))&&<Txt style={small}>Przeniesiemy 1 szt. z zakupów.</Txt>}
                  </View>)}
                  {updated&&<DeliverySummary details linesOnly quote={updated}/>}
                  {quote.parts.length>0&&<Txt style={small}>Dobór według rozmiaru. Sprawdź mocowanie, nośność i wysokość. Po wstawieniu możesz zmienić części.</Txt>}
                </View>}
                {!quote&&item.bedding&&item.model?.url!==selection.url&&<Txt style={small}>Zmiana modelu odłączy dotychczasowe części łóżka.</Txt>}
                {replacement?.bedding&&<Txt style={small}>Zastąpienie łóżka odłączy jego dotychczasowy zestaw.</Txt>}
                {!!lightLabel(cardInfo?.light) && <Txt testID="light-specifications" w="semibold" style={small}>{lightLabel(cardInfo?.light)}</Txt>}
                {item.kind==='mirror' && <Txt style={small}>Podaj głębokość całego lustra z ramą i półką. Dla tafli o grubości 4 mm wpisz 0,4 cm. Sprawdź też odstęp od ściany po zamocowaniu.</Txt>}
                {item.kind==='ceiling-lamp' && <View style={{backgroundColor:Colors.surfaceAlt,borderRadius:12,padding:10,gap:5}}>
                  {fit.state==='placed' && <Txt w="semibold" testID="lamp-clearance" style={{...small,color:Colors.text}}>
                    Dolna krawędź {pl((design.heightM-fit.placed.heightM)*100)} cm nad podłogą
                  </Txt>}
                  <Txt style={small}>Wpisz wysokość z zawieszeniem, mierzoną od sufitu. Sprawdź ją przed montażem. W trybie Wieczór możesz włączać lampy. Światło jest poglądowe.</Txt>
                </View>}
                {!!fulfilment(checked ?? applied) && (
                  <Txt testID="model-lead" w="semibold" style={small}>
                    {fulfilment(checked ?? applied)}
                  </Txt>
                )}
                <View style={{ ...row, flexWrap: 'wrap' }}>
                  {changeKind && <Action label="Zmień typ" press={changeKind} />}
                  {!heater && canLookup(selection.url) && !checked && (
                    <Action
                      id="read-model"
                      label={busy ? 'Sprawdzam…' : 'Sprawdź dane'}
                      press={() => void checkStore()}
                    />
                  )}
                  <Action label="Karta produktu ↗" press={() => void Linking.openURL(selection.url)} />
                </View>
                {checked && (
                  <View style={{ gap: 6, padding: 10, backgroundColor: Colors.primaryBg, borderRadius: 10 }}>
                    <Txt w="semibold" style={{ color: Colors.text }}>
                      Merkury Market ·{' '}
                      {checked.piecePLN ? formatPln(checked.piecePLN) : 'Brak ceny za sztukę'}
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
                      {observedModelFields(item.kind, checked)
                        ?.map((n) => (n == null ? '–' : pl(n)))
                        .join(' × ')}
                      {observedModelFields(item.kind, checked) ? ' cm · ' : ''}
                      {formatPlDate(checked.checkedAt.slice(0, 10))}
                    </Txt>
                    <Action
                      id="accept-model"
                      label={
                        !checked.piecePLN
                          ? 'Użyj wymiarów'
                          : observedModelFields(item.kind, checked)?.some((v) => v != null)
                            ? 'Użyj wymiarów i ceny'
                            : 'Użyj ceny'
                      }
                      press={() => applyFacts(checked)}
                    />
                  </View>
                )}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                  {hint && !busy && (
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
                  {pair && optionsFromTitle.length > 0 && (
                    <View style={{ gap: 6, flexBasis: '100%' }}>
                      <Txt style={small}>
                        W nazwie podano {pair.sizes.map(pl).join(' × ')} cm. Sprawdź kolejność na karcie
                        i wybierz, jak wpisać wymiary. Osobno sprawdź {pair.remaining}.
                      </Txt>
                      <View style={{ ...row, flexWrap: 'wrap' }}>
                        {optionsFromTitle.map(option => (
                          <Action
                            key={option.label}
                            id={option.reverse ? 'pair-reversed' : 'pair-direct'}
                            label={option.label}
                            press={() => {
                              edited.current.add(0);
                              edited.current.add(pair.axis);
                              setFields(prev => prev.map((v, i) => v.trim() ? v :
                                i === 0 ? pl(option.width) : i === pair.axis ? pl(option.second) : v));
                              setError('');
                            }}
                          />
                        ))}
                      </View>
                    </View>
                  )}
                  {heightChoice && (
                    <View style={{ ...row, flexBasis: '100%', flexWrap: 'wrap' }}>
                      <Txt style={{ ...small, flexBasis: '100%' }}>
                        Wysokość całego fotela ·{' '}
                        {heightChoice.maxHeightCm
                          ? pl(heightChoice.heightCm) + '–' + pl(heightChoice.maxHeightCm)
                          : 'minimum ' + pl(heightChoice.heightCm)}{' '}
                        cm
                      </Txt>
                      {[heightChoice.heightCm, heightChoice.maxHeightCm].map(
                        (h, i) =>
                          h != null && (
                            <Action
                              key={i}
                              id={'chair-height-' + i}
                              active={parseDecimal(fields[2], 5, 600) === h}
                              label={(i ? 'Najwyżej' : 'Najniżej') + ' · ' + pl(h) + ' cm'}
                              press={() => {
                                edited.current.add(2);
                                setFields((prev) => prev.map((value, k) => (k === 2 ? pl(h) : value)));
                                setError('');
                              }}
                            />
                          )
                      )}
                    </View>
                  )}
                  {table && (
                    <View style={{ ...row, flexBasis: '100%', flexWrap: 'wrap' }}>
                      {(
                        [
                          ['closed', table.closedCm],
                          ['open', table.openCm],
                        ] as const
                      ).map(([state, size]) => (
                        <Action
                          key={state}
                          id={'table-' + state}
                          label={(state === 'closed' ? 'Złożony · ' : 'Rozłożony · ') + pl(size) + ' cm'}
                          active={
                            parseDecimal(fields[0], 5, 600) === size &&
                            parseDecimal(fields[1], 5, 600) === table.depthCm &&
                            parseDecimal(fields[2], 5, 600) === table.heightCm
                          }
                          press={() => {
                            setFields([pl(size), pl(table.depthCm), pl(table.heightCm), fields[3]]);
                            setError('');
                            setFromStore(true);
                          }}
                        />
                      ))}
                    </View>
                  )}
                  {['Szer. (cm)', heater?'Od ściany (cm)':cardInfo?.bath?.walkIn?'Strefa (cm)':'Gł. (cm)', item.kind === 'rug' ? 'Grub. (cm)' : 'Wys. (cm)', quote?'Cena samego łóżka (zł)':vanity?'Cena zestawu (zł)':'Cena za sztukę (zł)'].map((label, i) => (
                    <View key={label} style={{ flexGrow: 1, flexBasis: i === 3 ? '100%' : heater&&i===1?98:74, gap: 4 }}>
                      <Txt style={small}>{label}</Txt>
                      <TextInput
                        testID={'model-field-' + i}
                        accessibilityLabel={label}
                        style={input}
                        editable={!heater||i===1||i===3}
                        value={fields[i]}
                        maxLength={11}
                        placeholder={i === 3 ? 'Brak ceny' : undefined}
                        placeholderTextColor={Colors.textMuted}
                        keyboardType="decimal-pad"
                        onChangeText={(v) => {
                          edited.current.add(i);
                          if (i < 3) setFromStore(false);
                          setError('');
                          setFields((previous) => previous.map((n, j) => (i === j ? v : n)));
                        }}
                      />
                    </View>
                  ))}
                </View>
                {reducedDepth && (
                  <View testID="washer-depth-warning" style={{ gap: 6 }}>
                    <Txt w="semibold" style={{ ...small, color: Colors.text }}>
                      Brakuje {pl(Math.round((fullDepth - md) * 100) / 100)} cm do pełnej głębokości pralki.
                    </Txt>
                    <Action id="washer-depth-restore" label={'Ustaw ' + pl(fullDepth) + ' cm'} press={() => {
                      edited.current.add(1);
                      setError('');
                      setFields((prev) => prev.map((v, i) => i === 1 ? pl(fullDepth) : v));
                    }} />
                  </View>
                )}
                {!reducedDepth && smaller && deviceSize && (
                  <View testID="appliance-size-warning" style={{gap:6}}>
                    <Txt w="semibold" style={{...small,color:Colors.text}}>
                      Podane wymiary są mniejsze niż wymiary urządzenia. Sprawdź, czy się zmieści.
                    </Txt>
                    <Action id="appliance-size-restore" label={'Przywróć ' + deviceSize.map(pl).join(' × ') + ' cm'} press={()=>{
                      setError('');
                      setFields(prev=>[...deviceSize.map(pl),prev[3]]);
                      setFromStore(true);
                    }} />
                  </View>
                )}
                {oneDevice?.model && replacement && <Txt style={small}>Zastąpisz na planie i w kosztorysie model {oneDevice.model.name}. Zmianę możesz cofnąć.</Txt>}
                {options.length > 0 && !oneDevice && (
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
                {basin&&(
                  <View testID="basin-summary" style={{gap:5,padding:12,borderRadius:12,backgroundColor:Colors.primaryBg}}>
                    <Txt w="semibold" style={{...small,color:Colors.text}}>{basin.title}</Txt>
                    {!mount&&<Txt w="semibold" style={{...small,color:Colors.primaryDark}}>{basin.line}</Txt>}
                    {mountedItem&&!mount&&<Txt style={small}>{mountedItem.mountM==null?'Wysokość montażu jest przykładowa. ':''}Zmień ją w „Ustaw dokładnie”.</Txt>}
                    <Txt style={small}>{basin.note}</Txt>
                  </View>
                )}
                {mountedItem&&<WallMountPanel design={design} item={mountedItem} draft={mount} replaceId={replaceId} onChange={v=>{setMount(v);setError('')}}/>}
                {wantsWall(item) && !mount && (
                  <View style={{ gap: 6 }}>
                    <Txt w="semibold" style={{ fontSize: 14, color: Colors.text }}>
                      Ustawienie przy ścianie
                    </Txt>
                    <View style={{ ...row, flexWrap: 'wrap' }}>
                      {(!draft || (oneDevice && replacement)) && (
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
                        {heater
                          ? md ? 'Sprawdź położenie przyłączy i odstęp od ściany. Wybierz „Ustaw dokładnie”, aby zmienić wysokość.' : 'Po wpisaniu głębokości sprawdzimy, czy grzejnik zmieści się przy wybranej ścianie.'
                          : item.kind === 'shower' || item.kind === 'bathtub'
                          ? 'Uwzględniamy położenie drzwi, okien i innych elementów. Sprawdź dostęp do przyłączy.'
                          : 'Szukamy miejsca z dostępem do frontów. Uwzględniamy wysokość okien i innych szafek.'}
                      </Txt>
                    )}
                  </View>
                )}
                {(!mount||fit.state==='placed')&&(!error || fit.state === 'placed') && <ModelFitPreview design={previewDesign} fit={fit} reducedDepth={smaller} />}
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
                  placeholder={washing ? 'Np. pralka slim 7 kg lub link' : cooling ? 'Np. czarna lodówka 344 l' : 'Nazwa modelu lub link do sklepu'}
                  accessibilityLabel="Znajdź model"
                  placeholderTextColor={Colors.textMuted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={query}
                  onChangeText={setQuery}
                  maxLength={1200}
                />
                {linkMode ? (
                  link && isWithdrawn(link.url) ? (
                    <Txt style={small}>Sklep oznaczył ten produkt jako wycofany. Wybierz inny model.</Txt>
                  ) : link ? (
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
                    {appliance && (
                      <View style={{ gap: 8 }} testID={item.kind + '-filters'}>
                        <Txt w="semibold" style={{ ...small, color: Colors.text }}>{washing ? 'Załadunek' : cooking ? 'Rodzaj kuchenki' : 'Wymiary i funkcje'}</Txt>
                        <View style={{ ...row, flexWrap: 'wrap' }}>
                          {cooling && fridgeOptions.map(({ id, title }) => (
                            <Action key={id} id={'fridge-' + id} label={title} active={fridgeFilters.includes(id)}
                              press={() => setFridgeFilters((previous) => previous.includes(id)
                                ? previous.filter((entry) => entry !== id) : [...previous, id])} />
                          ))}
                          {cooking && stoveOptions.map(({id,title}) => (
                            <Action key={id} id={'stove-type-' + id} label={title} active={stoveType === id}
                              press={() => setStoveType(stoveType === id ? undefined : id)} />
                          ))}
                          {washing && washerLoads.map((kg) => (
                            <Action key={kg} id={'washer-load-' + kg} label={kg + ' kg'} active={loadKg === kg}
                              press={() => setLoadKg(loadKg === kg ? undefined : kg)} />
                          ))}
                        </View>
                        <View style={{ ...row, flexWrap: 'wrap' }}>
                          {cooking && [50,60].map(width=>(
                            <Action key={width} id={'stove-width-' + width} label={'Szer. ' + width + ' cm'}
                              active={stoveWidth === width}
                              press={() => setStoveWidth(stoveWidth === width ? undefined : width)} />
                          ))}
                          <Action id={item.kind + '-here'} label="Tylko bez przesuwania" active={inPlace}
                            press={() => setInPlace(!inPlace)} />
                          {filtering && <Action id={item.kind + '-reset'} label="Wyczyść" press={() => {
                            setLoadKg(undefined);
                            setFridgeFilters([]);
                            setStoveType(undefined);
                            setStoveWidth(undefined);
                            setInPlace(false);
                          }} />}
                        </View>
                        {inPlace && <Txt style={small}>{washing ? 'Sprawdzamy obrys pralki w obecnym miejscu. Dolicz miejsce na węże i drzwiczki.'
                          : cooking ? 'Sprawdzamy wymiary kuchenki w obecnym miejscu. Uwzględnij też otwarcie piekarnika.'
                          : 'Sprawdzamy obrys lodówki w obecnym miejscu. Uwzględnij też wentylację i otwarcie drzwi.'}</Txt>}
                      </View>
                    )}
                    {form && <DeliveryOptions form={form} prefix="appliance" />}
                    <Txt testID="fixture-results" style={small}>
                      {ready.length
                        ? destination && ranked
                          ? ranked.complete
                            ? 'Z wyceną dostawy 1 szt. · ' + ranked.complete + ' z ' + ready.length +
                              (ranked.complete < ready.length ? '. Pozostałe na końcu.' : '')
                            : 'Dostawa do potwierdzenia. Ceny produktów · ' + ready.length
                          : (appliance ? 'Od najtańszej bez dostawy · ' : 'Z wymiarami · ') + ready.length
                        : cooling ? 'Brak pasujących lodówek. Zmień filtry, sklep lub wpisaną nazwę.'
                        : cooking ? 'Brak pasujących kuchenek. Zmień filtry, sklep lub wpisaną nazwę.'
                        : washing ? 'Brak pasujących pralek. Zmień filtry, sklep lub wpisaną nazwę.'
                        : 'Wpisz nazwę produktu lub wklej link do karty sklepu.'}
                    </Txt>
                    {ready.slice(0, shownCount).map((f) => {
                      const offer = offers?.get(f);
                      const amount = offer ? offer.price : f.value;
                      const priced = ranked?.quotes.get(f.sourceUrl);
                      return (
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
                                {[stores[f.store],applianceSpec(f)?.seller].filter(Boolean).join(' · ')}{offer?.saved ? ' · wybrany model' : ' · ' + formatPlDate(f.fetchedAt)}
                              </Txt>
                              <Txt style={small}>
                                {offer?.saved ? 'Na planie · ' + [item.widthM, item.depthM, item.heightM].map(n => pl(n * 100)).join(' × ')
                                  : [f.widthCm, f.depthCm, f.heightCm].map(pl).join(' × ')} cm
                                {f.minHeight ? ' · wys. min.' : ''}
                              </Txt>
                              {applianceSpec(f) && <Txt style={small}>{applianceDescription(f.sourceUrl)}</Txt>}
                              <Txt w="semibold" style={{ color: Colors.text }}>
                                {offer?.owned ? 'Masz już ten model' : amount == null ? 'Brak ceny'
                                  : priced?.deliveredTotal != null ? 'Z dostawą · ' + formatPln(priced.deliveredTotal)
                                  : (offer?.manual ? 'Twoja cena · ' : destination ? 'Bez dostawy · ' : '') + formatPln(amount)}
                              </Txt>
                              {!!destination && priced && !priced.owned && (
                                <Txt testID={'appliance-shipping-' + f.sku} style={small}>
                                  {priced.shipping != null ? 'Dostawa · ' + formatPln(priced.shipping)
                                    : /Wysyłka od|Możliwa bezpłatna/.test(storeCondition(f.sourceUrl, destination.now) ?? '')
                                      ? storeCondition(f.sourceUrl, destination.now) : 'Koszt dostawy do potwierdzenia'}
                                </Txt>
                              )}
                            </View>
                          </View>
                          <Action
                            id={'model-' + f.sku}
                            label="Wybierz model"
                            active
                            press={() => choose(modelFor(f))}
                          />
                        </View>
                      );
                    })}
                    {ready.length > shownCount && (
                      <Action label="Więcej modeli" press={() => setShownCount(shownCount + 12)} />
                    )}
                    {!filtering && query.trim().length >= 3 && (
                      <ShopSearch
                        key={query + store}
                        query={query.trim()}
                        store={store}
                        design={design}
                        target="floor"
                        onGood={(good) => chooseGood(good)}
                        chooseModel={chooseGood}
                        modelIds={modelIds}
                      />
                    )}
                  </>
                )}
              </>
            )}
          </ScrollView>
          {selection && (
            <View style={{ borderTopWidth: 1, borderColor: Colors.border, padding: 12, gap: 8 }}>
              {oneDevice && (
                <View style={{gap: 5}} testID="appliance-count">
                  <Txt style={{...small, color:Colors.text}}>
                    {item.kind === 'washer' ? 'Na planie jest już pralka' : item.kind === 'fridge'
                      ? 'Na planie jest już lodówka' : 'Na planie jest już kuchenka'}
                    {oneDevice.model ? '' : ' bez wybranego modelu'}.
                  </Txt>
                  <View style={{...row, flexWrap:'wrap'}}>
                    <Action label="Zastąp" id={'replace-' + item.kind + '-0'} active={!!replacement}
                      press={() => {
                        if (!replacement && wall === 'auto' && cardInfo && completeCard(cardInfo) && applianceFitsHere(design, oneDevice, cardInfo))
                          setWall(undefined);
                        setReplaceId(oneDevice.id);
                        setError('');
                      }} />
                    <Action label="Dodaj drugą" id="appliance-second" active={!replacement}
                      press={()=>{setReplaceId(undefined);if (!wall && wantsWall(item)) setWall('auto');setError('')}}/>
                  </View>
                  {affected && <Txt testID="appliance-access" accessibilityLiveRegion="polite" style={{...small, color:'#854D0E'}}>
                    {affected.name} · brakuje miejsca z przodu.
                  </Txt>}
                </View>
              )}
              {space && (
                <View style={{gap: 5}}>
                  <Txt style={{...small, color: Colors.text}} accessibilityLiveRegion="polite" testID="stove-access">
                    {moveCounter
                      ? 'Po przesunięciu jest miejsce przed szafkami. Obie zmiany cofniesz razem.'
                      : 'Kuchenka ogranicza dostęp do szafek.'}
                  </Txt>
                  <Action id="stove-space"
                    label={moveCounter ? 'Cofnij przesunięcie w podglądzie' :
                      'Przesuń zabudowę o ' + Math.abs(space.deltaCm) + ' cm w ' + (space.deltaCm < 0 ? 'lewo' : 'prawo')}
                    press={() => setAcceptedSpace(moveCounter ? undefined : space)} />
                </View>
              )}
              {change && <Txt testID={item.kind + '-change'} accessibilityLiveRegion="polite" w="semibold" style={{ ...small, color: Colors.text }}>
                {change.owned ? 'Masz już ten model. ' : ''}
                {change.delta === 0 ? 'Koszt pokoju bez zmian' : 'Koszt pokoju ' +
                  (change.delta > 0 ? 'wzrośnie' : 'spadnie') + ' o ' + formatPln(Math.abs(change.delta))} (bez dostawy)
              </Txt>}
              {updated?.deliveredTotal!=null?
                <Txt testID="kit-delivery-total" w="bold" style={{fontSize:15,color:Colors.primaryDark}}>Z dostawą · {formatPln(updated.deliveredTotal)}</Txt>:
                quoteTotal!=null&&<Txt testID="kit-total" w="semibold" style={{fontSize:14,color:Colors.text}}>Zestaw bez dostawy · {formatPln(quoteTotal)}</Txt>}
              {updated?.shipping==null&&updated&&<DeliverySummary quote={updated}/>}
              {updated?.shipping!=null&&<Txt style={small}>Produkty {formatPln(updated.total)} + dostawa {formatPln(updated.shipping)}</Txt>}
              {!!error && (
                <Txt accessibilityRole="alert" style={{ color: '#A61B1B', fontSize: 13 }}>
                  {error}
                </Txt>
              )}
              <Action
                active={fit.state === 'placed' && (!manualBasin || !!selection.basinType)}
                label={moveCounter ? 'Zastosuj obie zmiany' : smaller ? 'Zastosuj mniejszy obrys' : quote?(replacement?'Zastąp zestawem':'Wstaw cały zestaw'):replacement ? 'Zastąp na planie' : oneDevice ? 'Wstaw drugie urządzenie' : 'Zastosuj na planie'}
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
