import { storeArticle } from '@/features/room-designer/catalog-references';
import { checkPackCodes } from '@/features/room-designer/pack-labels';
import {bedModels,manualBedroom,partByKey,type BedModel,type BedPart} from '@/features/room-designer/bed-products';
import {paperSize} from '@/features/room-designer/paper-size';
import {canPlaceMural} from '@/features/room-designer/mural-layout';
import {isMuralName} from '@/features/room-designer/paper-size';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Modal,
  Platform,
  ScrollView,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Txt } from '@/components/ui/Txt';
import { TilePriceChange } from './TilePriceChange';
import { Colors } from '@/constants/colors';
import { tileHint, coverageFromSize, priceForArea } from '@/features/room-designer/tile-hints';
import { billedArea, goodTileCharge, tileCondition } from '@/features/room-designer/tile-delivery';
import { panelCondition } from '@/features/room-designer/panel-availability';
import { cartonFor, cartonIssue, cartonNotice, marketInfo, tileDetails } from '@/features/room-designer/cartons';
import { purchaseSurface, type MeasureRequest } from '@/features/room-designer/plan-purchase';
import type { RoomDesign, RoomGood, RoomTile } from '@/types/room-designer';
import { packedResults, searchShops, type Page } from '@/features/room-designer/products';
import { estimateSupplies } from '@/features/room-designer/supplies';
import { packPicture, supplyOffer } from '@/features/room-designer/supply-range';
import { browseHit, searchLocalGoods, unclassified, localSearchReady, prepareLocalSearch } from '@/features/room-designer/shop-browser';
import { refreshCatalogProduct, pricingApiBaseUrl } from '@/features/pricing/pricingApi';
import { storeLabel, type Store } from '@/features/room-designer/store-finishes';
import { isTileTitle, productTerms } from '@/features/room-designer/search';
import {
  asShopGood,
  barcode,
  roomComparison,
  cheaperPurchase,
  isWithdrawn,
  measuredGood,
  supplementalHits,
} from '@/features/room-designer/local-shop';
import {
  buildSurface,
  fits,
  kindFor,
  titles,
  type SurfaceKind,
} from '@/features/room-designer/surface-input';
import { matchingCard } from '@/features/room-designer/store-furniture';
import { FINISH_CATALOG, getFinishProduct } from '@/features/room-designer/finish-catalog';
import { samePack } from '@/features/room-designer/surface-measure';
import {
  parseCatalogRefreshIdentity,
  type CatalogRefreshOffer,
} from '../../../../lib/pricing-service/src/catalog-refresh';
import {
  canLookup,
  comparablePrice,
  fetchProductFacts,
  fulfilment,
  type ProductFacts,
} from '@/features/room-designer/product-facts';
import { formatPln, formatPlDate } from '@/features/room-designer/room-cost';
import { tapOffers, tapReference } from '@/features/room-designer/reviewed-bath-taps';
import { sinkOffers } from '@/features/room-designer/reviewed-sinks';
import { cabinetRetail } from '@/features/room-designer/retail-cabinets';
import { cabinetOffers } from '@/features/room-designer/reviewed-cabinets';
import { kitchenTap } from '@/features/room-designer/tap-products';

export const endpoint =
  process.env.EXPO_PUBLIC_DESIGNER_URL ||
  (__DEV__ && Platform.OS === 'web'
    ? '/api/designer/products'
    : pricingApiBaseUrl
      ? pricingApiBaseUrl + '/designer/products'
      : '');
const direct = new Set(FINISH_CATALOG.map((p) => p.sourceUrl));
const small = { fontSize: 13, color: Colors.textSecondary };
const row = {
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  gap: 8,
  flexWrap: 'wrap' as const,
};
export function Action({
  label,
  press,
  active = false,
  id,
  hint,
}: {
  label: string;
  hint?: string;
  press: () => void;
  active?: boolean;
  id?: string;
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      testID={id}
      accessibilityLabel={hint ?? label}
      accessibilityState={{ selected: active }}
      onPress={press}
      style={{
        paddingHorizontal: 11,
        minHeight: 38,
        justifyContent: 'center',
        borderRadius: 10,
        backgroundColor: active ? Colors.primary : Colors.primaryBg,
      }}
    >
      <Txt w="semibold" style={{ fontSize: 13, color: active ? '#fff' : Colors.primary }}>
        {label}
      </Txt>
    </TouchableOpacity>
  );
}

function FullPhoto({ uri, title, close }: { uri: string; title: string; close: () => void }) {
  const { height, width } = useWindowDimensions();
  const [status, setStatus] = useState<'loading' | 'ok' | 'error'>('loading');
  return (
    <Modal transparent visible onRequestClose={close} animationType="fade">
      <View
        style={{
          flex: 1,
          paddingHorizontal: 12,
          paddingVertical: 30,
          backgroundColor: 'rgba(15,23,42,0.64)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          accessibilityViewIsModal
          testID="photo-dialog"
          style={{
            width: '100%',
            maxWidth: 650,
            maxHeight: '100%',
            borderRadius: 18,
            backgroundColor: Colors.surface,
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              ...row,
              justifyContent: 'space-between',
              padding: 12,
              borderBottomWidth: 1,
              borderColor: Colors.border,
            }}
          >
            <Txt w="semibold" style={{ fontSize: 16, color: Colors.text }}>
              Zdjęcie produktu
            </Txt>
            <Action label="Zamknij" id="photo-close" press={close} />
          </View>
          <ScrollView contentContainerStyle={{ padding: 14, gap: 12 }}>
            <View
              style={{
                height: Math.min(height * 0.55, width - 56, 580),
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              {status === 'loading' && (
                <ActivityIndicator color={Colors.primary} accessibilityLabel="Pobieranie zdjęcia" />
              )}
              {status === 'error' ? (
                <Txt style={small}>Nie udało się pobrać zdjęcia. Sprawdź połączenie z internetem.</Txt>
              ) : (
                <Image
                  source={{ uri }}
                  testID="photo-full"
                  accessibilityLabel={title}
                  resizeMode="contain"
                  onLoad={() => setStatus('ok')}
                  onError={() => setStatus('error')}
                  style={{ position: 'absolute', width: '100%', height: '100%', borderRadius: 10 }}
                />
              )}
            </View>
            <Txt w="semibold" style={{ fontSize: 15, lineHeight: 21, color: Colors.text }}>
              {title}
            </Txt>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export function Picture({
  uri,
  fallback,
  title,
  id,
}: {
  uri?: string;
  fallback?: React.ReactNode;
  title?: string;
  id?: string;
}) {
  const [failed, setFailed] = useState<string>();
  const [loaded, setLoaded] = useState<string>();
  const [opened, setOpened] = useState<string>();
  if (!uri || uri === failed)
    return <>{fallback ?? <Feather name="package" size={30} color={Colors.textMuted} />}</>;
  const picture = (
    <View
      style={{
        width: 68,
        height: 68,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderRadius: 8,
      }}
    >
      {loaded !== uri && (
        <ActivityIndicator size="small" color={Colors.primary} accessibilityLabel="Ładowanie zdjęcia" />
      )}
      <Image
        source={{ uri }}
        resizeMode="contain"
        style={{ position: 'absolute', width: 68, height: 68, borderRadius: 8 }}
        onLoad={() => setLoaded(uri)}
        onError={() => setFailed(uri)}
      />
    </View>
  );
  if (!title) return picture;
  return (
    <>
      <TouchableOpacity
        testID={id && 'photo-' + id}
        accessibilityLabel={'Powiększ zdjęcie · ' + title}
        accessibilityRole="button"
        onPress={() => setOpened(uri)}
        style={{ alignItems: 'center', gap: 4 }}
      >
        {picture}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
          <Feather name="zoom-in" size={13} color={Colors.primary} />
          <Txt w="semibold" style={{ fontSize: 11, color: Colors.primary }}>
            Zdjęcie
          </Txt>
        </View>
      </TouchableOpacity>
      {opened === uri && <FullPhoto uri={uri} title={title} close={() => setOpened(undefined)} />}
    </>
  );
}

const pl = (n: number | undefined) => (n == null ? '' : String(n).replace('.', ','));
export function SurfaceFields({
  good,
  fixedKind = false,
  renderDraft,
  initialPrice,
  initialPack,
  facts,
  onTile,
  target,
  previous,
  inUse,
}: {
  good: RoomGood;
  fixedKind?: boolean;
  renderDraft?: (fields:React.ReactNode, draft:ReturnType<typeof buildSurface>)=>React.ReactElement;
  initialPrice?: number;
  initialPack?: number;
  facts?: ProductFacts;
  onTile?: (tile: RoomTile) => void;
  target: 'floor' | 'wall';
  previous?: RoomTile;
  inUse: boolean;
}) {
  const partial = cartonFor(good.id);
  const suggested = partial ? 'tile' : kindFor(good.name, target) ?? 'tile';
  const [kind, pick] = useState<SurfaceKind>(previous?.kind ?? suggested);
  const [values, set] = useState<string[]>(() => {
    if (facts?.tile && facts.dimensions)
      return [pl(facts.dimensions.widthCm!), pl(facts.dimensions.lengthCm!), pl(facts.tile.packM2)];
    if (previous) {
      if (previous.kind === 'paint')
        return [previous.canLiters, previous.coverageM2PerLiter, previous.coats].map(pl);
      if (previous.kind === 'wallpaper')
        return [previous.widthCm, previous.heightCm / 100, previous.repeatCm, previous.shiftCm].map(pl);
      return [previous.widthCm, previous.heightCm, previous.packageM2].map(pl);
    }
    if(partial?.format) return [pl(partial.format[0]),pl(partial.format[1]),pl(initialPack ?? partial.pack)];
    return kind === 'wallpaper' ? ['', '', '', ''] : ['', '', pl(initialPack)];
  });
  const fresh = facts && comparablePrice(facts, partial?.unit ?? good.unit,partial?.pack ?? good.packM2,partial?.unitsPerCarton);
  const [price, setPrice] = useState(pl(initialPrice ?? fresh ?? (facts?.tile ? facts.packagePLN : previous?.packagePricePLN ?? partial?.value)));
  const [color, setColor] = useState(
    previous?.color ?? (productTerms(good.name).includes('czarn') ? '#202124' : '#BBB5AE')
  );
  const [error, setError] = useState('');
  const [basis, setBasis] = useState<'unit'|'area'>('unit');
  const byPiece = kind === 'tile' && !!(partial?.soldByPiece || previous?.soldByPiece);
  const [derived,setDerived] = useState(false);
  const approx = kind==='tile' && !partial?.conflicting && !partial?.irregular && !partial?.pack && partial?.format &&
    (partial.soldByPiece || partial.unitsPerCarton) ? coverageFromSize(good.name,values,partial.unitsPerCarton) : undefined;
  const rollHint=kind==='wallpaper'&&!values[0]&&!values[1]?paperSize(good.name,'roll'):undefined;
  const hint = kind === 'tile' && !facts?.tile && !previous && !partial?.format &&
      !values[0] && !values[1] ? tileHint(good.name) : undefined;
  const byArea = kind === 'tile' && basis === 'area';
  const converted = byArea ? priceForArea(price,values[2]) : undefined;
  const labels =
    kind === 'paint'
      ? ['Puszka (l)', 'Wydajność (m²/l)', 'Warstwy']
      : kind === 'wallpaper'
        ? ['Szer. (cm)', 'Rolka (m)', 'Raport (cm)', 'Przesunięcie (cm)']
        : ['Szer. (cm)', 'Dł. (cm)', byPiece ? 'Sztuka (m²)' : 'Paczka (m²)'];
  const unit = byPiece ? 'sztukę' : kind === 'wallpaper' ? 'rolkę' : kind === 'paint' ? 'puszkę' : 'paczkę';
  const makeDraft = () => {
    if(byArea && price.trim() && converted==null)
      return {error:'Sprawdź metraż i cenę za m². Wpisz cenę z najwyżej dwoma miejscami po przecinku.'};
    const result = buildSurface(good, kind, values, byArea ? pl(converted) : price, color, byPiece);
    if ('error' in result) return result;
    const t = result.product;
    if (partial?.pack && price.trim() && Math.abs(t.packageM2-partial.pack)>.0001 && t.packagePricePLN===partial.value)
      return {error:'Cena sklepu dotyczy '+pl(partial.pack)+' m². Sprawdź cenę dla innego opakowania.'};
    if (kind === 'tile' && facts?.tile && facts.tile.packM2 === t.packageM2 &&
      facts.dimensions?.widthCm === t.widthCm && facts.dimensions?.lengthCm === t.heightCm &&
      t.packagePricePLN === facts.packagePLN)
      return { product: { ...t, checkedOn: facts.checkedAt.slice(0, 10) } };
    return result;
  };
  const fields = (
    <View style={{ gap: 9 }}>
      <Txt w="semibold" style={{ fontSize: 14, color: Colors.text }}>
        Parametry do obmiaru
      </Txt>
      {!inUse && !partial && !facts?.tile && !fixedKind && (
        <View style={row}>
          {(Object.keys(titles) as SurfaceKind[])
            .filter((t) => fits(t, target))
            .map((t) => (
              <Action
                key={t}
                active={kind === t}
                label={titles[t]}
                press={() => {
                  if (t === kind) return;
                  pick(t);
                  setBasis('unit');
                  set(t === 'wallpaper' ? ['', '', '', ''] : ['', '', '']);
                  setPrice('');
                  setError('');
                }}
              />
            ))}
        </View>
      )}
      <Txt style={small}>
        {partial ? cartonNotice(partial) : 'Podaj parametry z opakowania. Sprawdź przeznaczenie produktu. Kolor na planie jest poglądowy.'}
      </Txt>
      {hint && <View style={{gap:6,alignItems:'flex-start'}}>
        <Txt style={small}>
          W nazwie produktu · {pl(hint.width)} × {pl(hint.height)}{hint.assumeCm?' bez jednostki':' cm'}{hint.pack && !byPiece && !values[2] ? ' · '+pl(hint.pack)+' m² / opak.' : ''}. Sprawdź z etykietą.
        </Txt>
        <Action id="tile-hint" label={hint.assumeCm?'Przyjmij w cm':'Wstaw z nazwy'} press={()=>{
          set([pl(hint.width),pl(hint.height),values[2] || (byPiece ? '' : pl(hint.pack))]);
          setError('');
        }} />
      </View>}
      {rollHint&&<View style={{gap:6,alignItems:'flex-start'}}>
        <Txt style={small}>Z nazwy rolki · {pl(rollHint.widthCm)} cm × {pl(rollHint.heightCm/100)} m. Porównaj z etykietą.</Txt>
        <Action id="roll-hint" label="Wstaw wymiary rolki" press={()=>{
          set([pl(rollHint.widthCm),pl(rollHint.heightCm/100),values[2],values[3]]);
          setError('');
        }}/>
      </View>}
      {kind === 'wallpaper' && (
        <Txt style={small}>
          Raport to odstęp między powtórzeniami wzoru. Przy dowolnym pasowaniu wpisz 0 w obu polach wzoru.
        </Txt>
      )}
      <View style={{ ...row, alignItems: 'flex-end' }}>
        {labels.map((label, i) => (
          <View key={label} style={{ flex: 1, minWidth: kind === 'wallpaper' ? 113 : 82, gap: 4 }}>
            <Txt style={{ ...small, fontSize: 12 }}>{label}</Txt>
            <TextInput
              testID={'tile-value-' + i}
              accessibilityLabel={label}
              value={values[i]}
              keyboardType="decimal-pad"
              maxLength={i===2 && kind==='tile'?12:8}
              style={{
                minHeight: 42,
                padding: 8,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: Colors.border,
                color: Colors.text,
              }}
              onChangeText={(v) => {
                setError('');
                set(values.map((old, j) => (j === i ? v : derived && i < 2 && j===2 ? '' : old)));
                setDerived(false);
              }}
            />
          </View>
        ))}
      </View>
      {approx!=null && (!values[2] || derived) && (
        <View style={{gap:6,backgroundColor:'#F0F6FF',padding:10,borderRadius:10,alignItems:'flex-start'}}>
          <Txt w="semibold" style={{fontSize:14,color:Colors.text}}>
            {byPiece?'1 sztuka':partial?.unitsPerCarton+' szt. w paczce'} ≈ {pl(approx)} m²
          </Txt>
          <Txt style={small}>Szacunek dla prostokąta. Sprawdź powierzchnię krycia na etykiecie.</Txt>
          <Action id="tile-coverage" label={derived?'Wpisz własny metraż':'Przyjmij z wymiarów'}
            press={()=>{
              set([values[0],values[1],derived?'':pl(approx)]);
              setDerived(!derived);
              setError('');
            }} />
        </View>
      )}
      {kind === 'tile' && <View style={row}>
        {(['unit','area'] as const).map(b=><Action key={b} id={'tile-price-'+b}
          label={b==='area'?'Za m²':'Za '+unit} active={b===basis} press={()=>{
            if(b===basis)return;
            setBasis(b);
            setPrice('');
            setError('');
          }}/>)}
      </View>}
      <Txt style={small}>Cena za {byArea?'m²':unit} (zł, opcjonalnie)</Txt>
      <TextInput
        testID="measure-price"
        accessibilityLabel={'Cena za ' + (byArea?'m²':unit)}
        value={price}
        keyboardType="decimal-pad"
        maxLength={10}
        placeholder="Brak ceny"
        placeholderTextColor={Colors.textMuted}
        style={{
          minHeight: 42,
          padding: 8,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: Colors.border,
          color: Colors.text,
        }}
        onChangeText={(v) => {
          setPrice(v);
          setError('');
        }}
      />
      {converted!=null && <Txt w="medium" style={small} testID="tile-price-converted">
        {values[2]} m² × {price} zł = {formatPln(converted)} za {unit}
      </Txt>}
      <View style={row}>
        {['#202124', '#575B60', '#BBB5AE', '#F1EEEA', '#DBBF9B', '#936042', '#486A5D', '#4F657E'].map((c) => (
          <TouchableOpacity
            key={c}
            accessibilityLabel={'Kolor ' + c}
            onPress={() => setColor(c)}
            style={{
              backgroundColor: c,
              width: 30,
              height: 30,
              borderRadius: 15,
              borderWidth: color === c ? 3 : 1,
              borderColor: color === c ? Colors.primary : Colors.border,
            }}
          />
        ))}
      </View>
      {!!error && (
        <Txt accessibilityRole="alert" style={{ ...small, color: '#A61B1B' }}>
          {error}
        </Txt>
      )}
    </View>
  );
  if (renderDraft) return renderDraft(fields, makeDraft());
  return <View style={{gap:9}}>
    {fields}
    <Action active label={target === 'floor' ? 'Zastosuj na podłodze' : 'Zastosuj na ścianie'}
      press={() => {
        const result = makeDraft();
        if ('error' in result) setError(result.error);
        else onTile?.(result.product);
      }}
    />
  </View>;
}

interface Props {
  onMeasureSaved?: (request:MeasureRequest)=>void;
  onMural?:(good:RoomGood)=>void;
  actions?: (good: RoomGood, checked?: ProductFacts) => React.ReactNode;
  toolSearch?: boolean;
  skipFixtures?: boolean;
  searchKind?: SurfaceKind;
  design: RoomDesign;
  onGood: (good: RoomGood, replaceId?: string) => void;
  onTile?: (tile: RoomTile) => void;
  chooseModel?: (good: RoomGood, facts?: ProductFacts) => void;
  target: 'floor' | 'wall';
}
function toolIdentity(good: RoomGood) {
  if (good.kind !== 'tool' || !good.id.startsWith('tool:[')) return;
  try {
    const [identifier, category, packageSize, unit] = JSON.parse(good.id.slice(5));
    if (packageSize !== 1 || !['szt', 'szt.'].includes(unit)) return;
    return parseCatalogRefreshIdentity({
      ...(/^\d{13}$/.test(identifier) ? { ean: identifier } : { productId: identifier }),
      category,
      packageSize,
      unit,
    });
  } catch {
    return;
  }
}

export function PriceChange({ bed, tapUrl, sinkUrl, cabinetUrl }: { bed?: BedModel | BedPart; tapUrl?: string; sinkUrl?: string; cabinetUrl?: string }) {
  const observed = tapUrl ? tapOffers.get(tapUrl) : sinkUrl ? sinkOffers.get(sinkUrl) : cabinetUrl ? cabinetOffers.get(cabinetUrl) ?? cabinetRetail(cabinetUrl) : undefined;
  const offer = observed ?? bed;
  if (!offer?.priorValue || !offer.value || offer.priorValue === offer.value) return null;
  const delta = Math.round(offer.value*100) - Math.round(offer.priorValue*100);
  return (
    <Txt testID={'price-delta-' + offer.sku} style={{ ...small, color: Colors.text }} w="semibold">
      {delta > 0 ? 'Podrożało o ' : 'Staniało o '}
      {formatPln(Math.abs(delta)/100)}
      {'\n'}Wcześniej {formatPln(offer.priorValue)}
      {observed?.priorAt ? ' (' + formatPlDate(observed.priorAt) + ')' : ''}
    </Txt>
  );
}
export function GoodsCard({
  good,
  design,
  onGood,
  onTile,
  target,
  chooseModel,
  actions,
  onMural,
  onMeasureSaved,
}: Props & { good: RoomGood }) {
  const [edit, setEdit] = useState(false);
  const market = marketInfo(good.id);
  const tileMeta = tileDetails(good.id);
  const spec = tileMeta && [tileMeta.brand,tileMeta.series,tileMeta.thickness && 'gr. '+pl(tileMeta.thickness)+' mm'].filter(Boolean).join(' · ');
  const identity = toolIdentity(good);
  const [details, setDetails] = useState<ProductFacts>();
  const previous = design.tiles?.find((t) => t.id === 'tile:' + good.id);
  const restricted=cartonIssue(good.id,design.roomType,onTile?target:undefined) ||
    (details?.conflicting ? 'Rozbieżne dane w sklepie. Przed obmiarem potwierdź metraż paczki.' : undefined);
  const canMeasure = !restricted &&
    (!previous || fits(previous.kind ?? 'tile', target)) &&
    (!details?.tile || details.tile.appliesTo === 'both' || details.tile.appliesTo === target);
  const [offer, setOffer] = useState<CatalogRefreshOffer>();
  const [refresh, setRefresh] = useState('');
  const saved = design.goods?.find((g) => g.id === good.id);
  const number = saved?.quantity ?? 0;
  const [amount, setAmount] = useState<string>();
  const [purchaseKind,setPurchaseKind]=useState<RoomGood['kind']>();
  const validAmount = amount && /^[1-9][0-9]{0,3}$/.test(amount) ? Number(amount) : undefined;
  const fromShop: RoomGood | undefined =
    details && !details.conflicting && (details.piecePLN || details.packagePLN)
      ? {
          ...good,
          price: details.piecePLN ?? details.packagePLN,
          packM2: details.tile?.packM2 ?? details.carton?.packM2 ?? (details.carton?.pieces ? good.packM2 : undefined),
          unit: details.packagePLN != null ? 'opak.' : 'szt.',
          store: 'Merkury Market · ' + formatPlDate(details.checkedAt.slice(0, 10)),
        }
      : offer
        ? {
            ...good,
            price: offer.priceGrosze / 100,
            url: offer.sourceUrl,
            store: offer.store + ' · ' + new Date(offer.checkedAt).toLocaleDateString('pl-PL'),
          }
        : undefined;
  const shown = saved ?? fromShop ?? good;
  const price = design.priceOverrides?.[good.id] ?? shown.price;
  const tapRef = price == null && shown.url ? tapReference(shown.url) : undefined;
  const sink = good.url ? sinkOffers.get(good.url) : undefined;
  const panelNote = panelCondition(shown.url) ?? tileCondition(shown.url);
  const calculation = (n: number, unitPrice: number) => {
    const charge = goodTileCharge(shown, design.priceOverrides?.[good.id], n);
    return charge
      ? n + ' opak. · ' + billedArea(charge) + ' = ' + formatPln(charge.amount / 100).replace(' ', '\u00a0')
      : n + ' × ' + formatPln(unitPrice) + ' = ' + formatPln(n * unitPrice);
  };
  const article = storeArticle(shown.url) ?? (shown.url === good.url ? market?.article ?? kitchenTap(good.id)?.article ?? sink?.article : undefined);
  const twoCodes = checkPackCodes(shown.url);
  const code = barcode(shown.url);
  const match = roomComparison(design, shown);
  const alternative =
    match && match.delta < 0 && !chooseModel && amount == null ? cheaperPurchase(design, shown) : undefined;
  const busy = refresh === 'Sprawdzam cenę…';
  const loadCard = async () => {
    if (busy || !good.url) return;
    setRefresh('Sprawdzam cenę…');
    try {
      const result = await fetchProductFacts(endpoint, good.url);
      const base = saved ?? good;
      const old = base.price;
      const updated = result.piecePLN ?? result.packagePLN;
      const comparable = comparablePrice(result,base.unit,base.packM2,market?.unitsPerCarton);
      if (updated!=null && comparable==null && (market || base.packM2!=null || saved)) {
        setDetails(result.conflicting?result:undefined);
        setRefresh(result.conflicting?'Sklep podaje sprzeczne dane o paczce.':'Zmieniła się jednostka lub zawartość paczki. Zachowano poprzednią cenę.');
        return;
      }
      setDetails(result);
      const diff = old!=null && comparable!=null ? Math.round((comparable-old)*100) : 0;
      const message =
        updated == null
          ? 'Nie udało się potwierdzić ceny za sztukę lub opakowanie.'
          : comparable!=null && old!=null && !diff ? 'Cena bez zmian · '+formatPln(comparable)+' / '+base.unit
          : saved || diff
            ? 'Sklep podaje ' +
              formatPln(updated) +
              (result.piecePLN ? ' / szt.' : ' / opak.') +
              (diff ? (diff > 0 ? ' · drożej o ' : ' · taniej o ') + formatPln(Math.abs(diff) / 100) : '')
            : '';
      setRefresh(message);
      if (result.tile && onTile && !number) setEdit(true);
    } catch (e) {
      setRefresh(
        e instanceof Error && e.message === 'busy'
          ? 'Spróbuj ponownie za chwilę.'
          : 'Dane sklepu są teraz niedostępne.'
      );
    }
  };
  const check = async () => {
    if (!identity || busy) return;
    setRefresh('Sprawdzam cenę…');
    setOffer(undefined);
    try {
      const result = await refreshCatalogProduct(identity);
      const best = result.offers
        ?.filter((o) => result.refresh.confirmedOfferIds.includes(o.offerId))
        .sort((a, b) => a.priceGrosze - b.priceGrosze)[0];
      setOffer(best);
      setRefresh(best ? '' : 'Brak potwierdzonej oferty.');
    } catch {
      setRefresh('Nie udało się potwierdzić ceny. Spróbuj później.');
    }
  };
  const inUse = measuredGood(good, design) || (!!good.url && !!(packPicture(good.url)||supplyOffer(good.url)) &&
    estimateSupplies(design).some(s=>s.sourceUrl===good.url));
  const applied = inUse && design.priceOverrides ? getFinishProduct('finish:' + shown.id) : undefined;
  const roomPrice = applied && samePack(shown, applied) ? design.priceOverrides?.[applied.id] : undefined;
  if (good.url && isWithdrawn(good.url))
    return <Txt style={small}>Sklep oznaczył ten produkt jako wycofany. Wybierz inną ofertę.</Txt>;
  return (
    <View
      testID={'shop-card-' + good.id}
      style={{ gap: 8, padding: 12, borderWidth: 1, borderColor: Colors.border, borderRadius: 12 }}
    >
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <Picture uri={good.image} title={good.name} id={good.id} />
        <View style={{ flex: 1, gap: 4 }}>
          <Txt w="semibold" style={{ color: Colors.text, fontSize: 14 }}>
            {good.name}
          </Txt>
          <Txt style={small}>
            {shown.store ?? (good.kind === 'tool' ? 'Narzędzie' : 'Materiał')} ·{' '}
            {price != null ? formatPln(price).replace(' ', '\u00a0') + '\u00a0/\u00a0' + shown.unit
              : tapRef ? 'Brak ceny za sztukę' : 'Brak ceny'}
          </Txt>
          {roomPrice != null && roomPrice !== price && (
            <Txt w="semibold" style={small} testID={'room-price-' + good.id}>
              W projekcie · {formatPln(roomPrice)} / {shown.unit}
            </Txt>
          )}
          {tapRef && (
            <Txt style={small} testID={'shop-reference-' + tapRef.sku}>
              {tapRef.state === 'partner' ? 'Oferta · ' + tapRef.seller : 'Za opakowanie'} ·{' '}
              {formatPln(tapRef.referencePLN)} ({formatPlDate(tapRef.fetchedAt)})
            </Txt>
          )}
          {!refresh && !saved && !fromShop && design.priceOverrides?.[good.id] == null && (
            <TilePriceChange url={shown.url} price={price} unit={shown.unit} packages={shown.quantity} />
          )}
          {!refresh && <PriceChange bed={bedModels.get(good.id)??partByKey(good.id)}
            sinkUrl={sink && price === sink.value && shown.unit === sink.unit ? good.url : undefined}
            cabinetUrl={good.url && price === (cabinetOffers.get(good.url) ?? cabinetRetail(good.url))?.value && shown.unit === 'szt.' ? good.url : undefined}
            tapUrl={good.url && shown.unit === 'szt.' && price === tapOffers.get(good.url)?.value ? good.url : undefined}/>}
          {manualBedroom.has(good.id)&&<Txt style={small}>Sprawdź wymiary w sklepie. Brakuje danych do automatycznego doboru.</Txt>}
          {code && <Txt selectable style={small}>EAN {code}</Txt>}
          {twoCodes && <Txt selectable style={{ ...small, color: '#854D0E' }}>{twoCodes}</Txt>}
          {!!restricted && <Txt style={{...small,color:'#92400E'}} testID="carton-restriction">{restricted}</Txt>}
          {!!spec && <Txt testID="tile-spec" style={small}>{spec}</Txt>}
          {cartonFor(good.id)?.referenceOnly && <Txt style={{...small,color:'#92400E'}} testID="tile-reference">Parametry z wcześniejszej karty. Sprawdź etykietę i aktualną cenę.</Txt>}
          {article && <Txt selectable style={small}>Kod sklepu {article}</Txt>}
          {!!panelNote && <Txt style={small} testID={'panel-info-' + good.id}>{panelNote}</Txt>}
          {!!market?.unitsPerCarton && !!market.perPiecePLN && <Txt testID="carton-pieces" w="semibold" style={{fontSize:13,lineHeight:19,color:Colors.text}}>
            Tylko paczki · {market.unitsPerCarton} szt. × {formatPln(details?.carton?.priceEach ?? market.perPiecePLN)}
          </Txt>}
          {cartonFor(good.id)?.pack!=null && <Txt style={small}>{pl(cartonFor(good.id)?.pack)} m² w kartonie</Txt>}
          {shown.kind==='tool' && <Txt style={small}>Narzędzie</Txt>}
        </View>
      </View>
      {match && (
        <View
          testID={'same-offer-' + good.id}
          style={{ backgroundColor: Colors.successBg, padding: 9, borderRadius: 9, gap: 5 }}
        >
          <Txt w="semibold" style={{ fontSize: 13, lineHeight: 19, color: '#146039' }}>
            {match.delta === 0
              ? 'Taka sama cena'
              : (match.delta > 0 ? storeLabel(shown.url) : match.store) +
                ' · taniej o ' +
                formatPln(Math.abs(match.delta) * match.count) +
                ' za ' +
                match.count +
                ' ' +
                shown.unit}
          </Txt>
          <Txt style={small}>
            {match.store} · {formatPln(match.amount).replace(' ', '\u00a0') + '\u00a0/\u00a0' + match.unit}
            {match.content && '\nW obu sklepach po ' + match.content + ' w opakowaniu.'}
            {'\n'}Ten sam EAN · ceny bez dostawy
          </Txt>
          {alternative && (
            <View style={row}>
              <Action
                id={'cheaper-' + good.id}
                label={(number ? 'Zmień sklep · ' : 'Do zakupów · ') + match.store}
                press={() => onGood(alternative, number ? good.id : undefined)}
              />
            </View>
          )}
          {!chooseModel &&
            !alternative &&
            match.delta < 0 &&
            design.goods?.some((g) => g.url === match.url) && (
              <Txt style={small}>Tańsza oferta jest już w zakupach.</Txt>
            )}
        </View>
      )}
      {refresh && <Txt style={small}>{refresh}</Txt>}
      {!!fulfilment(details) && <Txt style={small}>{fulfilment(details)}</Txt>}
      {offer && (
        <Txt style={small}>
          {offer.store} · {formatPln(offer.priceGrosze / 100)}
          {offer.deltaGrosze
            ? ' · ' +
              (offer.deltaGrosze < 0 ? 'taniej o ' : 'drożej o ') +
              formatPln(Math.abs(offer.deltaGrosze) / 100)
            : ''}
        </Txt>
      )}
      {!chooseModel && number > 0 && (
        <View style={row}>
          <Action
            label={number === 1 ? 'Usuń' : '−'}
            hint={number === 1 ? 'Usuń z zakupów' : 'Zmniejsz ilość'}
            press={() => {
              setAmount(undefined);
              onGood({ ...shown, quantity: number - 1 });
            }}
          />
          {!inUse && (
            <Action
              id={'edit-quantity-' + good.id}
              label={'Ilość · ' + number + ' ' + shown.unit}
              active={amount != null}
              press={() => {
                setAmount(amount == null ? String(number) : undefined);
                setPurchaseKind(undefined);
              }}
            />
          )}
          {!inUse && number < 9999 && (
            <Action
              active
              id={'add-good-' + good.id}
              label="+"
              hint="Zwiększ ilość"
              press={() => {
                setAmount(undefined);
                onGood({ ...shown, quantity: number + 1 });
              }}
            />
          )}
        </View>
      )}
      <View style={row}>
        {!busy && canLookup(good.url) && (
          <Action id={'facts-' + good.id} label="Sprawdź dane" press={() => void loadCard()} />
        )}
        {identity && !busy && <Action label="Sprawdź cenę" press={() => void check()} />}
        {fromShop &&
          number > 0 &&
          fromShop.unit === shown.unit &&
          design.priceOverrides?.[good.id] == null &&
          (saved?.price !== fromShop.price || saved?.store !== fromShop.store) && (
            <Action active label="Użyj ceny" press={() => onGood({ ...fromShop, kind:shown.kind,quantity: number })} />
          )}
        {!restricted && onMural && canPlaceMural(shown) && <Action label="Przymierz na ścianie" id={'use-'+shown.id} press={()=>onMural(shown)}/>}
        {!restricted && actions?.(shown, details)}
        {chooseModel && (
          <Action
            id={'pick-online-' + good.id}
            active
            label="Wybierz model"
            press={() => chooseModel(shown, details)}
          />
        )}
        {!chooseModel && !inUse && !number && (
          <Action
            active
            id={'add-good-' + good.id}
            label="Do zakupów"
            press={() => {
              setAmount(undefined);
              onGood({ ...shown, quantity: number + 1 });
            }}
          />
        )}
        {inUse && (
          <Txt w="semibold" style={small}>
            W obmiarze
          </Txt>
        )}
        {onTile && !canMeasure && !restricted && (
          <Txt style={small}>Ten produkt jest przeznaczony na inną powierzchnię.</Txt>
        )}
        {onTile && canMeasure && !!number && onMeasureSaved && purchaseSurface(design, {id:good.id, facts:details})?.targets.includes(target) && (
          <Action id={'measure-saved-' + good.id} label="Oblicz ilość" press={()=>onMeasureSaved({id:good.id,target,facts:details})} />
        )}
        {onTile && canMeasure && !number && (
          <Action label={edit ? 'Anuluj' : 'Ustaw wymiary'} press={() => setEdit(!edit)} />
        )}
        {shown.url && <Action label="Sklep ↗" press={() => void Linking.openURL(shown.url!)} />}
      </View>
      {amount != null && number > 0 && !chooseModel && !inUse && (
        <View style={{ gap: 8, backgroundColor: Colors.surfaceAlt, borderRadius: 10, padding: 10 }}>
          <Txt w="semibold" style={{ fontSize: 14, color: Colors.text }}>
            Ilość w tym pokoju ({shown.unit})
          </Txt>
          <TextInput
            testID={'quantity-' + good.id}
            value={amount}
            onChangeText={setAmount}
            keyboardType="number-pad"
            accessibilityLabel="Ilość w tym pokoju"
            selectTextOnFocus
            style={{
              minHeight: 44,
              fontSize: 16,
              paddingHorizontal: 10,
              paddingVertical: 8,
              borderRadius: 8,
              borderColor: Colors.border,
              borderWidth: 1,
              color: Colors.text,
              backgroundColor: Colors.surface,
            }}
          />
          {unclassified(shown) && <>
            <View style={row}>
              <Action id={'as-material-'+good.id} label="Materiał" active={(purchaseKind??shown.kind)==='material'} press={()=>setPurchaseKind('material')}/>
              <Action id={'as-tool-'+good.id} label="Narzędzie" active={(purchaseKind??shown.kind)==='tool'} press={()=>setPurchaseKind('tool')}/>
            </View>
            <Txt style={small}>Narzędzia możesz współdzielić między pokojami.</Txt>
          </>}
          {validAmount ? (
            <Txt style={small}>
              {price == null
                ? 'Brak ceny w katalogu'
                : calculation(validAmount, price)}
            </Txt>
          ) : (
            <Txt accessibilityLiveRegion="polite" style={{ ...small, color: '#991B1B', lineHeight: 19 }}>
              Wpisz liczbę całkowitą od 1 do 9999.
            </Txt>
          )}
          <View style={row}>
            {validAmount && (
              <Action
                active
                id={'save-quantity-' + good.id}
                label="Zapisz ilość"
                press={() => {
                  onGood({ ...shown, kind:purchaseKind??shown.kind,quantity: validAmount });
                  setAmount(undefined);
                }}
              />
            )}
            <Action label="Anuluj" press={() => setAmount(undefined)} />
          </View>
        </View>
      )}
      {amount == null && number > 0 && !chooseModel && price != null && (
        <Txt w="semibold" style={small} testID={'purchase-calculation-' + good.id}>
          W zakupach · {calculation(number, price)}
        </Txt>
      )}
      {edit && canMeasure && onTile && !number && (
        <SurfaceFields
          previous={previous}
          inUse={inUse}
          key={details?.checkedAt ?? 'manual'}
          good={good}
          facts={details}
          target={target}
          onTile={(tile) => {
            onTile(tile);
            setEdit(false);
          }}
        />
      )}
    </View>
  );
}

export function ShopSearch({ query, store, modelIds, ...props }: Props & {
  query: string; store?: Store; modelIds?: ReadonlySet<string>;
}) {
  const [page, setPage] = useState<Page>();
  const [after, setAfter] = useState(0);
  const [status, setStatus] = useState<'load' | 'ok'>('load');
  const [retry, setRetry] = useState(0);
  const [offline, setOffline] = useState(!endpoint);
  const [loaded, setLoaded] = useState<RoomGood[]>([]);
  const [localLimit, setLocalLimit] = useState(12);
  const products = !!props.actions || !!props.toolSearch;
  const shouldPrepare = products || !!props.onTile || query.length >= 3;
  const needsProducts = products || (!!props.onTile && query.length < 3);
  const [productsReady, setProductsReady] = useState(() => localSearchReady(true));
  const [supplementalReady, setSupplementalReady] = useState(() => localSearchReady(false));
  useEffect(() => {
    if (!shouldPrepare) return;
    if (needsProducts && !productsReady) return prepareLocalSearch(true, () => setProductsReady(true));
    if (!supplementalReady) return prepareLocalSearch(false, () => setSupplementalReady(true));
  }, [needsProducts, productsReady, supplementalReady, shouldPrepare]);
  const matches = React.useMemo(
    () => productsReady && products && query.length >= 3 ? searchLocalGoods(query, store, props.toolSearch) : [],
    [query, store, products, props.toolSearch, productsReady]
  );
  const additional = React.useMemo(
    () => supplementalReady && query.length >= 3 ? supplementalHits(query, store) : [],
    [query, store, supplementalReady]
  );
  useEffect(() => {
    if (query.length < 3) return;
    if (offline) {
      setPage(packedResults(query, store, after));
      setStatus('ok');
      return;
    }
    const controller = new AbortController();
    let live = true;
    setStatus('load');
    const timer = setTimeout(() => {
      searchShops(endpoint, query, controller.signal, store, after)
        .then((next) => {
          if (!live) return;
          setPage(next);
          setStatus('ok');
        })
        .catch(() => {
          if (live) {
            setLoaded([]);
            setAfter(0);
            setOffline(true);
          }
        });
    }, 320);
    const timeout = setTimeout(() => controller.abort(), 9000);
    return () => {
      live = false;
      clearTimeout(timer);
      clearTimeout(timeout);
      controller.abort();
    };
  }, [query, store, after, retry, offline]);
  if (query.length < 3) return null;
  if ((products && !productsReady) || (!supplementalReady && !matches.length))
    return <Txt style={small} testID="preparing-search">Szukam w katalogach sklepów…</Txt>;
  const pending = status === 'load' || !page || !supplementalReady;
  const tilesOnly = isTileTitle(query);
  const relevant = (rows: Page['items']) =>
    rows
      .filter((hit) => !isWithdrawn(hit.url))
      .filter((hit) => !props.searchKind || (props.onMural&&props.searchKind==='wallpaper'&&isMuralName(hit.name)) || kindFor(hit.name, props.target) === props.searchKind)
      .filter((hit) => !props.skipFixtures || !matchingCard(hit.url))
      // A fixture with dimensions is already selectable above these results.
      .filter((hit) => !modelIds?.has('store:' + hit.store + ':' + hit.sku))
      .filter((hit) => !props.chooseModel || !isTileTitle(hit.name))
      .filter((hit) => !tilesOnly || isTileTitle(hit.name))
      .filter((hit) => !props.onTile || !direct.has(hit.url))
      .map((hit) => (props.actions || props.toolSearch ? browseHit(hit) : asShopGood(hit)))
      .filter((g) => !props.toolSearch || g.kind === 'tool');
  const supplemental = relevant(additional);
  const local =
    props.actions || props.toolSearch
      ? Array.from(
          new Map(
            [...matches, ...supplemental].map((g) => [g.id, g])
          ).values()
        )
      : supplemental;
  const items = pending ? [] : relevant(page.items);
  const shifted = local.slice(0, localLimit);
  // Keep the first local hits in place when a slow remote page arrives during a tap.
  const shown = Array.from(
    new Map(
      [...loaded, ...shifted.slice(0, 2), ...items.slice(0, 2), ...shifted.slice(2), ...items.slice(2)].map(
        (g) => [g.id, g] as const
      )
    ).values()
  );
  if (modelIds?.size && !shown.length && !pending && !page?.after && !offline) return null;
  if (pending && !shown.length) return <Txt style={small}>Szukam w katalogach sklepów…</Txt>;
  return (
    <View style={{ gap: 10 }}>
      <Txt w="semibold" style={{ fontSize: 15, color: Colors.text }}>
        Produkty ze sklepów
      </Txt>
      {offline && (
        <View style={row}>
          <Txt style={small}>
            {props.chooseModel
              ? 'Katalog online niedostępny. Możesz wkleić link do produktu.'
              : 'Katalog online niedostępny. Szukam w zapisanych kartach produktów.'}
          </Txt>
          {!!endpoint && (
            <Action
              label="Połącz ponownie"
              press={() => {
                setLoaded([]);
                setAfter(0);
                setOffline(false);
                setRetry(retry + 1);
              }}
            />
          )}
        </View>
      )}
      {(!modelIds?.size || shown.length > 0) && (
        <Txt style={small}>Wyniki według nazwy lub kodu. Sprawdź dostępność i parametry w sklepie.</Txt>
      )}
      {!modelIds?.size && !pending && !shown.length && !page?.after && (
        <Txt style={small}>Brak kolejnych wyników. Spróbuj krótszej nazwy.</Txt>
      )}
      {shown.map((good) => (
        <GoodsCard
          key={good.id}
          {...props}
          good={good}
          onTile={kindFor(good.name, props.target) ? props.onTile : undefined}
        />
      ))}
      {pending && <Txt style={small}>Szukam kolejnych produktów w sklepach…</Txt>}
      <View style={row}>
        {local.length > localLimit && (
          <Action
            label={'Więcej zapisanych kart (' + (local.length - localLimit) + ')'}
            press={() => setLocalLimit(localLimit + 12)}
          />
        )}
        {(after > 0 || localLimit > 12) && (
          <Action
            label="Początek listy"
            press={() => {
              setLoaded([]);
              setLocalLimit(12);
              setAfter(0);
            }}
          />
        )}
        {!pending && !!page?.after && (
          <Action
            label="Pokaż więcej"
            press={() => {
              setLoaded(shown);
              setAfter(page.after!);
            }}
          />
        )}
      </View>
    </View>
  );
}
