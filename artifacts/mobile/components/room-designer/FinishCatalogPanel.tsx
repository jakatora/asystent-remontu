import { BathroomPanelGuide, ConfirmBathroomPanel } from './BathroomPanels';
import { allowsLinerio, isLinerioPanel, linerioLimit, linerioQuery, linerioWall } from '@/features/room-designer/linerio-placement';
import { partByKey } from '@/features/room-designer/bed-products';
import {tileSource} from '@/features/room-designer/tile-photo';
import type { PatternRequest } from './TilePatternPicker';
import {canPlaceMural} from '@/features/room-designer/mural-layout';
import React, { useEffect, useMemo, useState } from 'react';
import { Linking, TextInput, TouchableOpacity, View } from 'react-native';
import { Txt } from '@/components/ui/Txt';
import { clinkerCard, clinkerEligible } from '@/features/room-designer/clinker';
import { steguEligible } from '@/features/room-designer/wall-supplies';
import { billedArea, tileCondition } from '@/features/room-designer/tile-delivery';
import { LinerioTrims } from './LinerioTrims';
import { linerioEligible } from '@/features/room-designer/linerio-glue';
import { TilePriceChange } from './TilePriceChange';
import { Colors } from '@/constants/colors';
import { marketInfo, cartonContents } from '@/features/room-designer/cartons';
import { canLookup, fetchProductFacts, comparablePrice, type ProductFacts } from '@/features/room-designer/product-facts';
import { Action, GoodsCard, Picture, ShopSearch, SurfaceFields, endpoint } from './ShopSearch';
import { ShopBrowser } from './ShopBrowser';
import { CompareFinishes } from './CompareFinishes';
import { DeliveryOptions, useDestination } from './DeliveryDestination';
import { FinishShippingLine } from './FinishShipment';
import { TileSetAmount } from './TileSetAmount';
import { kitCandidates, rankTileKits } from '@/features/room-designer/tile-kit-ranking';
import { sortFinishDelivery } from '@/features/room-designer/finish-delivery';
import { PackAlternative } from './PackAlternative';
import { TileSubstitutes } from './TileSubstitutes';
import { TilePackPrice } from './TilePackPrice';
import { canPriceTilePack, surfaceRate, tilePriceReference } from '@/features/room-designer/tile-pack-price';
import { SAMPLE_LIMIT, sampleIds } from '@/features/room-designer/samples';
import { deviceFor } from '@/features/room-designer/electric-kind';
import { kitchenTap } from '@/features/room-designer/tap-products';
import { bathTap } from '@/features/room-designer/bath-tap-products';
import { trayProduct } from '@/features/room-designer/shower-trays';
import { bathManual } from '@/features/room-designer/local-shop';
import { sinkProduct } from '@/features/room-designer/sink-products';
import { openingProduct } from '@/features/room-designer/opening-products';
import { browseHit, productActions } from '@/features/room-designer/shop-browser';
import { candidateForCard, candidateForGood, type Candidate } from '@/features/room-designer/store-furniture';
import { cartonIssue } from '@/features/room-designer/cartons';
import { purchaseSurface, type MeasureRequest } from '@/features/room-designer/plan-purchase';
import { fits, kindFor } from '@/features/room-designer/surface-input';
import { measuredGood } from '@/features/room-designer/local-shop';
import { WALL_LABELS_PL } from '@/features/room-designer/walls';
import { panelCondition } from '@/features/room-designer/panel-availability';
import { stores, storeLabel, storeFor, type Store } from '@/features/room-designer/store-finishes';
import { looksLikeLink, parseProductLink } from '@/features/room-designer/product-link';
import {
  linkedHit,
  isWithdrawn,
  supplementalHits,
  barcode,
} from '@/features/room-designer/local-shop';
import { knownTile } from '@/features/room-designer/products';
import { isTileTitle, matchesTerms, productTerms, searchTerms } from '@/features/room-designer/search';
import { tileRequest, popularTileSizes, sizeLabel, tileSizeOf, withoutTileSize } from '@/features/room-designer/tile-query';
import { MATERIAL_PRICES } from '@/data/prices/materials';
import { getProductPhoto } from '@/data/products/photos';
import { ALL_JOBS } from '@/features/content/registry';
import { collectBasketTools } from '@/features/pricing/basketTools';
import {
  finishAreas,
  compareTileChange,
  type TileChange,
  quoteSelection,
  priceForFinish,
  previousPurchase,
  finishScope,
  samePack,
  quantityOnSurfaces,
  usageLabel,
} from '@/features/room-designer/surface-measure';
import {
  FINISH_CATALOG,
  filterFinishCatalog,
  getFinishProduct,
  resolveFloorMaterial,
  resolveWallMaterial,
  interleaveByColor,
  saleUnit,
  type ColorFamily,
  type FinishCategory,
  type FinishProduct,
  type FinishQuantity,
} from '@/features/room-designer/finish-catalog';
import {
  finishChoices, finishDescription, PATTERN_NAMES, SURFACE_NAMES, type PatternFilter, type SheenFilter,
} from '@/features/room-designer/finish-properties';
import { layoutTiles } from '@/features/room-designer/tile-layout';
import { formatPlDate, formatPln, formatPlNumber } from '@/features/room-designer/room-cost';
import type { RoomDesign, RoomGood, RoomTile, WallId } from '@/types/room-designer';

const CATEGORIES: Array<{
  id: FinishCategory | 'wszystkie';
  label: string;
  targets: Array<'floor' | 'wall'>;
}> = [
  { id: 'wszystkie', label: 'Wszystkie', targets: ['floor', 'wall'] },
  { id: 'plytki-podlogowe', label: 'Płytki podłogowe', targets: ['floor', 'wall'] },
  { id: 'plytki-scienne', label: 'Płytki ścienne', targets: ['wall'] },
  { id: 'podlogi', label: 'Podłogi', targets: ['floor'] },
  { id: 'farby', label: 'Farby', targets: ['wall'] },
  { id: 'tapety', label: 'Tapety', targets: ['wall'] },
  { id: 'panele-scienne', label: 'Panele ścienne', targets: ['wall'] },
];

const COLORS: Array<{ id: ColorFamily | 'wszystkie'; label: string }> = [
  { id: 'wszystkie', label: 'Każdy kolor' },
  { id: 'jasny', label: 'Jasny' },
  { id: 'bez', label: 'Beż' },
  { id: 'szary', label: 'Szary' },
  { id: 'ciemny', label: 'Ciemny' },
  { id: 'kolor', label: 'Kolorowy' },
];

export function FinishCatalogPanel({
  design,
  target,
  accentWall,
  compact,
  onPick,
  onSample,
  onModel,
  onOpening,
  onCeiling,
  onPattern,
  onMural,
  onDevice,
  onBedding,
  onBathTap,
  onTray,
  onSink,
  onMeasureSaved,
  toTop,
  extras,
  onGood,
  onPrice,
  onTile,
}: {
  design: RoomDesign;
  target: 'floor' | 'wall';
  accentWall: WallId | 'all';
  compact?: boolean;
  onSample: (id:string,replaceId?:string)=>void;
  onPick: (product: FinishProduct, surface?: 'floor' | 'wall', checked?: RoomGood) => void;
  onModel: (candidate: Candidate) => void;
  onOpening:(key:string)=>void;
  onCeiling:(materialId:string)=>void;
  onPattern:(v:PatternRequest)=>void;
  onMural:(good:RoomGood)=>void;
  onDevice:(good:RoomGood)=>void;
  onBedding:(key:string)=>void;
  onBathTap:(key:string)=>void;
  onTray:(key:string)=>void;
  onSink:(key:string)=>void;
  onMeasureSaved:(request:MeasureRequest)=>void;
  toTop: (y?: number) => void;
  extras: boolean;
  onGood: (good: RoomGood, replaceId?: string) => void;
  onPrice: (id: string, value: number | null) => void;
  onTile: (tile: RoomTile, surface?: 'floor' | 'wall') => void;
}) {
  const [store, setStore] = useState<Store>();
  const [topicFilters, setTopicFilters] = useState(false);
  const [dialog,setDialog]=useState<{id:string;full:boolean}>();
  const samples=sampleIds(design,target);
  const bath = !extras && target === 'wall' && design.roomType === 'lazienka';
  const bathroomWall = useMemo(() => bath ? {design,wall:accentWall} : undefined,[bath,design,accentWall]);
  const [checkPanel, setCheckPanel] = useState<{product:FinishProduct;wall:WallId}>();
  const chooseProduct = (product:FinishProduct, scroll=false) => {
    if (bath && isLinerioPanel(product)) {
      if (accentWall !== 'all' && allowsLinerio(design,accentWall,product)) {
        const ref = product.packagePricePLN == null ? parseProductLink(product.sourceUrl) : undefined;
        if (ref) {
          const panel = browseHit(ref);
          const request: MeasureRequest = {id:panel.id,panel,wall:accentWall,target:'wall'};
          if (purchaseSurface(design,request)) {
            onMeasureSaved(request);
            return;
          }
        }
        setCheckPanel({product,wall:accentWall});
      }
      return;
    }
    onPick(product);
    if(scroll)toTop();
  };
  const skipped = bath ? samples.filter(id=>{
    const p=getFinishProduct(id);
    return p?.dryOnly && !allowsLinerio(design,accentWall,p);
  }):[];
  const available = samples.filter(id=>!skipped.includes(id));
  const compare=(id:string)=>{
    const pinned=samples.includes(id);
    const full=!pinned&&samples.length>=SAMPLE_LIMIT;
    if(!pinned&&!full)onSample(id);
    setDialog({id,full});
  };
  const positions = React.useRef({ panel: 0, browser: 0 });
  const [tools, setTools] = useState(false);
  const local = useMemo<RoomGood[]>(
    () =>
      !extras
        ? []
        : tools
          ? collectBasketTools(ALL_JOBS.map((j) => ({ jobId: j.id, name: j.id }))).map((tool) => ({
              id: 'tool:' + tool.key,
              name: tool.name,
              image: tool.product?.imageUrl,
              quantity: 1,
              unit: 'szt.',
              kind: 'tool',
            }))
          : MATERIAL_PRICES.map((m) => ({
              id: 'mat:' + m.id,
              name: m.productLabel,
              kind: 'material',
              quantity: 1,
              unit: 'opak.',
              url: m.sourceUrl,
              price: m.pricePerPackage,
              store: m.storeName + ' · ' + formatPlDate(m.lastUpdated),
              image: getProductPhoto(m),
            })),
    [extras, tools]
  );
  const [typed, changeQuery] = useState('');
  const [shortcut, setShortcut] = useState('');
  const query = shortcut && !extras ? typed.trim() + ' ' + shortcut + ' cm' : typed;
  const [onlyExact, setOnlyExact] = useState(false);
  function setQuery(value: string) {
    changeQuery(value);
    setShortcut('');
    setOnlyExact(false);
  }
  const [category, setCategory] = useState<FinishCategory | 'wszystkie'>('wszystkie');
  const [colorFamily, setColorFamily] = useState<ColorFamily | 'wszystkie'>('wszystkie');
  const [surface, setSurface] = useState<SheenFilter>('wszystkie');
  const [look, setLook] = useState<PatternFilter>('wszystkie');
  const [format, setFormat] = useState('wszystkie');
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);
  const [editingPack, setEditingPack] = useState<{ product: FinishProduct; quantity: FinishQuantity; inRoom: boolean }>();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [limit, setLimit] = useState(0);
  const [moreFormats, setMoreFormats] = useState(false);
  const delivery = useDestination();
  const [cheapestFirst, setCheapestFirst] = useState(false);
  const [withGlue, setWithGlue] = useState(false);
  const [onlyCheaper, setOnlyCheaper] = useState(false);
  const selected = extras
    ? undefined
    : target === 'floor'
      ? resolveFloorMaterial(design)
      : accentWall === 'all' && Object.keys(design.wallOverrides ?? {}).length
        ? undefined
        : resolveWallMaterial(design, accentWall === 'all' ? undefined : accentWall);
  useEffect(() => {
    setLimit(0);
  }, [
    onlyExact,
    query,
    target,
    store,
    tools,
    category,
    colorFamily,
    format,
    surface,
    look,
    maxPrice,
    cheapestFirst,
    withGlue,
    onlyCheaper,
    accentWall,
  ]);
  useEffect(() => {
    setCategory('wszystkie');
    setSurface('wszystkie');
    setLook('wszystkie');
    setShortcut('');
    setOnlyExact(false);
    setFormat('wszystkie');
    setFiltersOpen(false);
    setMoreFormats(false);
    setTools(false);
  }, [target, extras]);
  const linkMode = looksLikeLink(query);
  const link = useMemo(() => (linkMode ? parseProductLink(query) : undefined), [query, linkMode]);
  const known = useMemo(() => link && (linkedHit(link) ?? knownTile(link)), [link]);
  const withdrawn = !!link && isWithdrawn(link.url);
  const alternatives = useMemo(() => {
    if (!withdrawn || !link || link.store !== 'castorama') return [];
    return supplementalHits(link.sku).filter(
      (hit) => hit.store !== link.store && barcode(hit.url) === link.sku
    );
  }, [withdrawn, link]);
  const direct =
    link &&
    FINISH_CATALOG.find((product) => {
      const source = product.sourceUrl && parseProductLink(product.sourceUrl);
      return source && source.sku === link.sku && source.store === link.store;
    });
  const excluded = direct?.dryOnly && design.roomType === 'lazienka' &&
    !(bath && allowsLinerio(design,accentWall,direct));
  const ready =
    direct && !excluded && !extras && (direct.appliesTo === 'both' || direct.appliesTo === target);
  const words = searchTerms(linkMode ? '' : query);
  const goods = local.filter(
    (g) =>
      (!store || storeFor(g.url) === store) &&
      matchesTerms(productTerms(g.name + ' ' + (g.store ?? '')), words)
  );

  const formats = useMemo(() => {
    const freq = new Map<string, number>();
    for (const p of filterFinishCatalog({ appliesTo: target, roomType: design.roomType, category, store, bathroomWall })) {
      freq.set(p.formatLabel, (freq.get(p.formatLabel) ?? 0) + 1);
    }
    const names = [...freq.keys()].sort((a, b) => freq.get(b)! - freq.get(a)!);
    return ['wszystkie', ...names];
  }, [target, store, category, design.roomType, bathroomWall]);
  const candidates = useMemo(
    () => ready && direct
      ? [direct]
      : extras || linkMode
        ? []
        : filterFinishCatalog({
            query,
            store,
            category,
            colorFamily,
            format,
            appliesTo: target,
            roomType: design.roomType,
            bathroomWall,
          }),
    [ready, direct, extras, linkMode, query, store, category, colorFamily, format, target, design.roomType, bathroomWall]
  );
  const withinPrice = useMemo(() => {
    if (maxPrice == null || linkMode) return candidates;
    return candidates.filter(item => {
      const rate = surfaceRate(item, priceForFinish(design, item));
      return rate != null && rate <= maxPrice;
    });
  }, [candidates, maxPrice, linkMode, design]);
  const tile = !extras && !linkMode ? tileRequest(query, design.roomType === 'lazienka') : undefined;
  const strict = !!tile?.size && onlyExact;
  const priceChange = useMemo(
    () => extras || linkMode ? undefined : compareTileChange(design, target, accentWall),
    [design, target, accentWall, extras, linkMode]
  );
  useEffect(() => setOnlyCheaper(false), [priceChange]);
  const filterSavings = onlyCheaper && !!priceChange;
  const { matches, finishes, patterns } = useMemo(
    () => finishChoices(
      withinPrice,
      linkMode ? 'wszystkie' : surface,
      linkMode ? 'wszystkie' : look,
      filtersOpen && (strict || filterSavings)
        ? p => (!strict || tileSizeOf(p) === tile?.size) && (!filterSavings || (priceChange?.(p)?.deltaPLN ?? 0) < 0)
        : undefined
    ),
    [withinPrice, linkMode, surface, look, filtersOpen, strict, tile?.size, filterSavings, priceChange]
  );
  const exact = useMemo(() => tile?.size ? matches.filter(p => tileSizeOf(p) === tile.size) : [], [matches, tile?.size]);
  const popular = tile && !tile.size && format === 'wszystkie' ? popularTileSizes(matches) : [];
  const items = useMemo(() => strict ? exact : words.length ? matches : interleaveByColor(matches), [strict, exact, words.length, matches]);
  const previewCount = compact ? 4 : 6;
  const { listing: standard, changes, hasCheaper } = useMemo(() => {
    const quotes = quoteSelection(design, target, accentWall, items, cheapestFirst && !filterSavings);
    const changes = new Map<string, TileChange>();
    const cheaper = [];
    if (priceChange) {
      for (const quote of quotes) {
        const change = priceChange(quote.product);
        if (!change) continue;
        changes.set(quote.product.id, change);
        if (change.deltaPLN < 0) cheaper.push(quote);
      }
    }
    const listing = filterSavings
      ? cheaper.sort((a, b) => changes.get(a.product.id)!.deltaPLN - changes.get(b.product.id)!.deltaPLN)
      : quotes;
    return { listing, changes, hasCheaper: cheaper.length > 0 };
  }, [design, target, accentWall, items, cheapestFirst, filterSavings, priceChange]);
  const ship = !extras && !linkMode && cheapestFirst && !filterSavings && delivery.active;
  const destination = ship ? delivery.destination : undefined;
  const canBundle = useMemo(() => !extras && !linkMode && !filterSavings &&
    kitCandidates(design, standard).length > 0, [design, standard, extras, linkMode, filterSavings]);
  const bundles = useMemo(() => ship && withGlue && canBundle
    ? rankTileKits(design, target, accentWall, standard, destination)
    : undefined, [ship, withGlue, canBundle, design, target, accentWall, standard, destination]);
  const ranked = useMemo(() => destination && !bundles ? sortFinishDelivery(standard, destination) : undefined, [standard, destination, bundles]);
  const listing = bundles?.listing ?? ranked?.listing ?? standard;
  const visibleItems = listing.slice(0, limit || previewCount);
  const measured = selected && finishAreas(design).find((g) => g.product?.id === selected.id);
  const qty =
    measured && selected
      ? quantityOnSurfaces(design, selected, measured.floor + measured.wall + (measured.ceiling ?? 0), measured.sides)
      : null;
  const activeFilters =
    (category !== 'wszystkie' ? 1 : 0) +
    (colorFamily !== 'wszystkie' ? 1 : 0) +
    (surface !== 'wszystkie' ? 1 : 0) +
    (look !== 'wszystkie' ? 1 : 0) +
    (format !== 'wszystkie' ? 1 : 0) +
    (maxPrice != null ? 1 : 0);
  const panelSearch = bath && (linerioQuery(query) || isLinerioPanel(direct || undefined) || category === 'panele-scienne');
  const panelBlocked = panelSearch && !!linerioWall(design,accentWall).block;
  const wetSearch = panelSearch && !linkMode && !items.length && /prysznic|kabin|wann[ayąęie]|natrysk/i.test(query);
  const searchKind =
    category === 'podlogi'
      ? 'floor-panel'
      : category === 'farby'
        ? 'paint'
        : category === 'tapety'
          ? 'wallpaper'
          : category === 'panele-scienne'
            ? 'wall-panel'
            : undefined;
  const showFilters = filtersOpen;
  const pickCategory = (id: FinishCategory | 'wszystkie') => {
    setCategory(id);
    setFormat('wszystkie');
    setSurface('wszystkie');
    setLook('wszystkie');
    setMoreFormats(false);
  };
  const quickCategories = !extras && !linkMode && !showFilters && !query && !store;
  const clearFilters = () => {
    setWithGlue(false);
    setOnlyCheaper(false);
    setCheapestFirst(false);
    setQuery('');
    setStore(undefined);
    setCategory('wszystkie');
    setColorFamily('wszystkie');
    setSurface('wszystkie');
    setLook('wszystkie');
    setFormat('wszystkie');
    setMaxPrice(undefined);
  };

  const actions =
    extras && !tools
      ? (good: RoomGood, checked?: ProductFacts) => {
          const manual=bathManual.get(good.id);
          if(manual)return <Txt testID={'bath-manual-'+manual.sku} style={{color:'#854D0E',fontSize:13,lineHeight:19,flexShrink:1}}>
            Kod {manual.article} · Tylko do zakupów. {manual.why==='title'?'Wymiary w nazwie i tabeli są różne.':manual.why==='kit conflict'?'Potwierdź zawartość zestawu.':'Potwierdź obrys i wymiary u producenta.'}
          </Txt>;
          if(canPlaceMural(good))return <Action id={'use-'+good.id} label="Przymierz na ścianie" press={()=>onMural(good)}/>;
          if(deviceFor(good))return <Action id={'use-'+good.id} label="Umieść na ścianie" press={()=>onDevice(good)}/>;
          if(partByKey(good.id))return <Action id={'use-'+good.id} label="Dobierz do łóżka" press={()=>onBedding(good.id)}/>;
          if(bathTap(good.id))return <Action id={'use-'+good.id} label="Dobierz do wyposażenia" press={()=>onBathTap(good.id)}/>;
          if(trayProduct(good.id))return <Action id={'use-'+good.id} label="Dobierz do kabiny" press={()=>onTray(good.id)}/>;
          if(kitchenTap(good.id))return <Action id={'use-'+good.id} label="Dobierz do zlewu" press={()=>onSink(good.id)}/>;
          if(sinkProduct(good.id))return <Action id={'use-'+good.id} label="Dobierz do szafki" press={()=>onSink(good.id)}/>;
          const modelOpening=openingProduct(good.id);
          if(modelOpening)return <Action id={'use-'+good.id} label={modelOpening.kind==='door'?'Wybierz drzwi na planie':'Wybierz okno na planie'} press={()=>onOpening(good.id)}/>;
          if (design.roomType === 'lazienka' && isLinerioPanel(getFinishProduct('finish:' + good.id))) {
            const request: MeasureRequest = { id: good.id, panel: good, wall: accentWall, target: 'wall', facts: checked };
            if (purchaseSurface(design, request)) {
              return <Action id={'panel-plan-' + good.id} label="Wybierz ścianę i oblicz" press={() => onMeasureSaved(request)} />;
            }
          }
          const item = productActions(good, design.roomType);
          if (item?.model) {
            const card = item.model;
            return (
              <Action
                id={'place-' + good.id}
                label="Wstaw na plan"
                press={() => {
                  const candidate = candidateForCard(card);
                  if (checked?.piecePLN)
                    candidate.model = {
                      ...candidate.model,
                      price: checked.piecePLN,
                      fetchedAt: checked.checkedAt.slice(0, 10),
                    };
                  onModel({...candidate,facts:checked});
                }}
              />
            );
          }
          const p = item?.finish;
          if (!p && design.goods?.some(g=>g.id===good.id) && purchaseSurface(design,{id:good.id,facts:checked})) {
            return <Action id={'measure-saved-'+good.id} label="Oblicz ilość"
              press={()=>onMeasureSaved({id:good.id,target,wall:accentWall,facts:checked})}/>;
          }
          if (!p) {
            if (
              !good.url ||
              good.kind === 'tool' ||
              !good.id.startsWith('store:') ||
              productActions(good, 'inne')?.finish
            )
              return null;
            if (kindFor(good.name, 'floor') || kindFor(good.name, 'wall')) {
              if (design.goods?.some((g) => g.id === good.id)) return null;
              return (
                <ManualFinish
                  good={good}
                  facts={checked}
                  design={design}
                  wall={accentWall}
                  apply={(tile, surface) => {
                    clearFilters();
                    onTile(tile, surface);
                    toTop();
                  }}
                />
              );
            }
            const model = candidateForGood(good);
            if (model?.kind)
              return <Action id={'place-' + good.id} label={canLookup(good.url)?'Sprawdź na planie':'Podaj wymiary'} press={() => onModel({...model,facts:checked})} />;
            return null;
          }
          if (good.packM2 != null && !samePack(good, p))
            return (
              <Txt style={{ fontSize: 13, color: Colors.textSecondary }}>
                Inna wielkość paczki. Sprawdź dane przed obmiarem.
              </Txt>
            );
          const apply = (surface: 'floor' | 'wall') => {
            clearFilters();
            onPick(p, surface, good.packM2 != null ? good : undefined);
            toTop();
          };
          return (
            <>
              {p.ceiling && <Action id={'ceiling-'+good.id} label="Na sufit" press={()=>onCeiling(p.id)} />}
              {p.appliesTo !== 'wall' && (
                <Action id={'floor-' + good.id} label="Na podłogę" press={() => apply('floor')} />
              )}
              {p.appliesTo !== 'floor' && (
                <Action
                  id={'wall-' + good.id}
                  label={
                    accentWall === 'all' ? 'Na wszystkie ściany' : 'Ściana · ' + WALL_LABELS_PL[accentWall]
                  }
                  press={() => apply('wall')}
                />
              )}
            </>
          );
        }
      : undefined;

  const basic = extras ? <>
          {!!goods.length && (
            <Txt style={{ fontSize: 13, color: Colors.textSecondary }}>
              Katalog podstawowy · {goods.length}
            </Txt>
          )}
          {goods.slice(0, limit || 6).map((good) => (
            <GoodsCard
              key={good.id}
              good={good}
              design={design}
              onGood={onGood}
              target={target}
              actions={actions}
            />
          ))}
          {goods.length > 6 && (
            <Action
              label={limit >= goods.length ? 'Zwiń listę' : 'Więcej produktów'}
              press={() => setLimit(limit >= goods.length ? 0 : (limit || 6) + 10)}
            />
          )}
    </> : null;

  return (
    <View
      style={{ gap: 8 }}
      onLayout={(e) => {
        positions.current.panel = e.nativeEvent.layout.y;
      }}
    >
      {extras && (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Chip label="Materiały" active={!tools} onPress={() => setTools(false)} />
          <Chip
            label="Narzędzia"
            active={tools}
            onPress={() => {
              setTools(true);
              setStore(undefined);
            }}
          />
        </View>
      )}
      {editingPack && (
        <TilePackPrice {...editingPack} resettable={design.priceOverrides?.[editingPack.product.id] != null}
          onPrice={onPrice} close={() => setEditingPack(undefined)} />
      )}
      {bath && checkPanel && checkPanel.wall === accentWall && (
        <ConfirmBathroomPanel design={design} wall={checkPanel.wall} product={checkPanel.product}
          close={()=>setCheckPanel(undefined)}
          accept={()=>{
            setCheckPanel(undefined);
            if(allowsLinerio(design,accentWall,checkPanel.product)){
              onPick(checkPanel.product);
              toTop();
            }
          }}/>
      )}
      {!!skipped.length && (
        <View style={{gap:4}}>
          <Txt testID="panel-samples-paused" style={{fontSize:13,lineHeight:18,color:Colors.textSecondary}}>
            Pominięte próbki lameli · {skipped.length}. Wybierz pojedynczą ścianę poza zasięgiem wody, aby je zobaczyć.
          </Txt>
          {skipped.map(id=><Action key={id} id={'remove-panel-'+id} label={'Usuń z porównania · '+getFinishProduct(id)?.namePl} press={()=>onSample(id)}/>)}
        </View>
      )}
      {!extras && (available.length>0 || dialog?.full) && (
        <View style={{gap:6}}>
          {available.length > 0 && (
            <Action
              id="open-samples"
              label={'Porównaj w pokoju · ' + available.length + (skipped.length ? '' : '/' + SAMPLE_LIMIT)}
              press={() => compare(available[0])}
            />
          )}
          {!!dialog && (
            <CompareFinishes design={design} target={target} wall={accentWall} delivery={delivery}
              initialId={dialog.id} pending={dialog.full ? FINISH_CATALOG.find(p=>p.id===dialog.id):undefined}
              replace={previous=>{
                onSample(dialog.id,previous);
                setDialog({...dialog,full:false});
              }}
              close={()=>setDialog(undefined)}
              remove={onSample}
              apply={product=>chooseProduct(product,true)}/>
          )}
        </View>
      )}
      {selected && qty && measured && (
        <View style={{ padding: 10, gap: 3, backgroundColor: Colors.primaryBg, borderRadius: 10 }}>
          <Txt w="semibold" style={{ color: Colors.primaryDark, fontSize: 13 }}>
            {selected.namePl}
          </Txt>
          {!!finishDescription(selected) && (
            <Txt testID="selected-finish-description" style={{ color: Colors.text, fontSize: 13, lineHeight: 18 }}>
              {finishDescription(selected)}
            </Txt>
          )}
          <Txt testID="selected-surface-quantity" style={{ color: Colors.text, fontSize: 13, lineHeight: 18 }}>
            {finishScope(measured)} · {formatPlNumber(qty.areaM2)} m² · {qty.packages} {saleUnit(selected)} ·{' '}
            {qty.totalPLN == null ? 'Brak ceny' : formatPln(qty.totalPLN).replace(' ', '\u00a0')}
          </Txt>
          {marketInfo(selected.sourceUrl)?.unitsPerCarton && (
            <Txt testID="selected-carton" w="medium" style={{ fontSize: 13, color: Colors.text }}>
              {cartonContents(selected.sourceUrl,qty.packages)}
            </Txt>
          )}
          {selected.packEan && !selected.otherEan && (
            <Txt testID="pack-code" selectable style={{ fontSize: 13, color: Colors.text }}>EAN {selected.packEan}</Txt>
          )}
          {selected.formatNote && (
            <Txt style={{ fontSize: 12, color: '#92400E', lineHeight: 17 }}>{selected.formatNote}</Txt>
          )}
          <Txt style={{ fontSize: 12, color: Colors.textSecondary }}>
            {selected.roll || qty.slats ? usageLabel(qty) : 'Zapas ' + Math.round(selected.wasteRatio * 100) + '%'}
            {qty.liters ? ' · ' + formatPlNumber(qty.liters) + ' l · warstwy: ' + selected.coats : ''} ·{' '}
            {storeLabel(selected.sourceUrl) ?? 'Własny wybór'}
            {design.priceOverrides?.[selected.id] != null
              ? ' · Twoja cena'
              : selected.fetchedAt && qty.totalPLN != null
                ? (selected.priceKind === 'orientacyjna' ? ' · Szacunek · ' : ' · ') + formatPlDate(selected.fetchedAt)
                : ''}
          </Txt>
          {bath && isLinerioPanel(selected) && (
            <Txt testID="selected-panel-rule" style={{fontSize:13,lineHeight:18,color:'#854D0E'}}>
              {linerioWall(design,accentWall).block ?? linerioLimit}
            </Txt>
          )}
          {!!panelCondition(selected.sourceUrl) && (
            <Txt testID="selected-panel-lead" style={{ fontSize: 13, lineHeight: 18, color: Colors.text }}>
              {panelCondition(selected.sourceUrl)}
            </Txt>
          )}
          {design.priceOverrides?.[selected.id] == null && (
            <TilePriceChange url={selected.sourceUrl} price={qty.unitPricePLN} unit={saleUnit(selected)} packages={qty.packages} />
          )}
          {canPriceTilePack(selected) && (
            <Action id="enter-pack-price"
              label={qty.unitPricePLN == null ? 'Wpisz cenę paczki' : 'Zmień cenę · ' + formatPln(qty.unitPricePLN) + ' / opak.'}
              press={() => setEditingPack({ product: selected, quantity: qty, inRoom: true })}/>
          )}
          {target === 'wall' && isLinerioPanel(selected) && (
            <LinerioTrims key={selected.id} design={design} product={selected} delivery={delivery} onGood={onGood} />
          )}
          {selected.packEan && !selected.otherEan && (
            <PackAlternative
              key={[target, accentWall, selected.id].join(':')}
              design={design}
              product={selected}
              delivery={delivery}
              target={target}
              wall={accentWall}
              onPick={(item) => chooseProduct(item, true)}
            />
          )}
          {tileSizeOf(selected) && (qty.totalPLN == null || isWithdrawn(selected.sourceUrl)) && (
            <TileSubstitutes
              key={[target, accentWall, selected.id].join(':')}
              design={design}
              product={selected}
              delivery={delivery}
              target={target}
              wall={accentWall}
              onPick={(item) => { onPick(item); toTop(); }}
            />
          )}
          {!isWithdrawn(selected.sourceUrl) && canLookup(selected.sourceUrl) &&
            (selected.wallFinish === 'tiles' || selected.floorFinish === 'tiles') && (
              <CheckPackage
                key={selected.id}
                product={selected}
                current={qty.unitPricePLN}
                onPrice={onPrice}
              />
            )}
        </View>
      )}
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <TextInput
          value={typed}
          onChangeText={setQuery}
          testID="find-product"
          maxLength={1200}
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel="Wyszukaj produkt"
          placeholder={
            extras
              ? tools
                ? 'Pędzel, kod EAN lub link'
                : 'Nazwa, kod lub link'
              : target === 'wall'
                ? 'Farba, tapeta, płytki lub link'
                : 'Czarna płytka, panele lub link'
          }
          placeholderTextColor={Colors.textMuted}
          style={{
            minWidth: 0,
            minHeight: 44,
            flex: 1,
            borderWidth: 1,
            borderColor: Colors.border,
            borderRadius: 10,
            paddingHorizontal: 10,
            paddingVertical: 8,
            color: Colors.text,
            backgroundColor: Colors.surface,
          }}
        />
        {!!query && <Action label="×" press={() => setQuery('')} />}
        {!extras && !linkMode && (
          <TouchableOpacity
            testID="finish-filters"
            accessibilityRole="button"
            accessibilityState={{ expanded: filtersOpen }}
            onPress={() => setFiltersOpen((value) => !value)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              borderWidth: 1,
              borderColor: filtersOpen || activeFilters > 0 ? Colors.primary : Colors.border,
              borderRadius: 10,
              paddingHorizontal: 10,
              paddingVertical: 8,
              backgroundColor: Colors.surface,
            }}
          >
            <Txt w="semibold" style={{ fontSize: 12, color: Colors.text }}>
              Filtry
            </Txt>
            {activeFilters > 0 && (
              <View
                style={{
                  minWidth: 18,
                  height: 18,
                  borderRadius: 9,
                  backgroundColor: Colors.primary,
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingHorizontal: 4,
                }}
              >
                <Txt w="semibold" style={{ fontSize: 10, color: '#fff' }}>
                  {activeFilters}
                </Txt>
              </View>
            )}
          </TouchableOpacity>
        )}
      </View>
      {panelSearch && (
        <BathroomPanelGuide design={design} wall={accentWall} chooseWall={()=>toTop()}/>
      )}
      {!extras && !linkMode && !showFilters && (surface !== 'wszystkie' || look !== 'wszystkie') && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {look !== 'wszystkie' && (
            <Chip id="clear-finish-look" label={PATTERN_NAMES[look] + '  ×'} active onPress={() => setLook('wszystkie')} />
          )}
          {surface !== 'wszystkie' && (
            <Chip id="clear-finish-surface" label={SURFACE_NAMES[surface] + '  ×'} active onPress={() => setSurface('wszystkie')} />
          )}
        </View>
      )}
      {tile && (tile.size || popular.length > 0) && (
        <View testID="tile-sizes" style={{ gap: 7 }}>
          {tile.size ? (
            <>
              <View style={{ flexDirection:'row', flexWrap:'wrap', alignItems:'center', gap:6 }}>
                <Txt w="semibold" style={{fontSize:14,color:Colors.text}}>
                  {sizeLabel(tile.size)} cm
                </Txt>
                <Action label="Usuń wymiar" id="remove-tile-size" press={() => setQuery(shortcut ? typed : withoutTileSize(typed))} />
              </View>
              {(exact.length !== matches.length || strict) && (
                <View style={{gap:6,alignItems:'flex-start'}}>
                  <Txt style={{fontSize:13,lineHeight:18,color:Colors.textSecondary}}>
                    {matches.length - exact.length > 0
                      ? 'Wymiar z nazwy może być zaokrąglony. Do obmiaru używamy wymiaru z karty.'
                      : 'Pokazujemy wyłącznie wyniki z wymiarami z karty produktu.'}
                  </Txt>
                  <Chip label={'Tylko dokładny wymiar · ' + exact.length} active={strict}
                    id="exact-tile-size" onPress={() => setOnlyExact(!strict)} />
                </View>
              )}
            </>
          ) : (
            <>
              <Txt w="medium" style={{fontSize:13,color:Colors.textSecondary}}>Popularne formaty w cm</Txt>
              <View style={{ flexDirection:'row', flexWrap:'wrap', gap:6 }}>
                {popular.map(key => (
                  <Chip key={key} id={'tile-size-'+key} label={sizeLabel(key)} active={false}
                    onPress={() => setShortcut(key)} />
                ))}
              </View>
            </>
          )}
        </View>
      )}
      {quickCategories && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {CATEGORIES.filter(
            (entry) =>
              entry.targets.includes(target) && (target !== 'wall' || entry.id !== 'plytki-podlogowe')
          ).map((entry) => (
            <Chip
              key={entry.id}
              active={category === entry.id}
              onPress={() => pickCategory(entry.id)}
              label={
                entry.id.startsWith('plytki')
                  ? 'Płytki'
                  : entry.id === 'podlogi' || entry.id === 'panele-scienne'
                    ? 'Panele'
                    : entry.label
              }
            />
          ))}
        </View>
      )}
      {!quickCategories && !linkMode && (!extras || !tools) && (!topicFilters || !!query.trim()) && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          <Chip label="Wszystkie" active={!store} onPress={() => setStore(undefined)} />
          {(Object.keys(stores) as Store[]).map((k) => (
            <Chip
              key={k}
              label={stores[k]}
              active={k === store}
              onPress={() => setStore(store === k ? undefined : k)}
            />
          ))}
        </View>
      )}
      {!linkMode && showFilters && !extras && (
        <View style={{ gap: 8 }}>
          <FilterGroup label="Rodzaj">
            {CATEGORIES.filter((entry) => entry.targets.includes(target)).map((entry) => (
              <Chip
                key={entry.id}
                label={entry.label}
                active={category === entry.id}
                onPress={() => pickCategory(entry.id)}
              />
            ))}
          </FilterGroup>
          <FilterGroup label="Kolor">
            {COLORS.map((entry) => (
              <Chip
                key={entry.id}
                label={entry.label}
                active={colorFamily === entry.id}
                onPress={() => setColorFamily(entry.id)}
              />
            ))}
          </FilterGroup>
          {!!patterns.length && (
            <FilterGroup label="Wzór">
              <Chip id="finish-look-all" label="Każdy wzór" active={look === 'wszystkie'} onPress={() => setLook('wszystkie')} />
              {patterns.map(({ id, label, count }) => (
                <Chip key={id} id={'finish-look-' + id} label={label + ' · ' + count} active={look === id}
                  onPress={() => setLook(look === id ? 'wszystkie' : id)} />
              ))}
            </FilterGroup>
          )}
          {!!finishes.length && (
            <FilterGroup label="Wykończenie">
              <Chip id="finish-surface-all" label="Dowolne" active={surface === 'wszystkie'} onPress={() => setSurface('wszystkie')} />
              {finishes.map(({ id, label, count }) => (
                <Chip key={id} id={'finish-surface-' + id} label={label + ' · ' + count} active={surface === id}
                  onPress={() => setSurface(surface === id ? 'wszystkie' : id)} />
              ))}
            </FilterGroup>
          )}
          <FilterGroup label="Format">
            {formats
              .filter((entry, i) => moreFormats || i < 9 || entry === format)
              .map((entry) => (
                <Chip
                  key={entry}
                  label={entry === 'wszystkie' ? 'Każdy format' : entry}
                  active={format === entry}
                  onPress={() => setFormat(entry)}
                />
              ))}
            {formats.length > 9 && (
              <Action
                label={moreFormats ? 'Zwiń formaty' : 'Więcej formatów'}
                press={() => setMoreFormats(!moreFormats)}
              />
            )}
          </FilterGroup>
          <FilterGroup label="Cena">
            <Chip label="Dowolna cena" active={maxPrice == null} onPress={() => setMaxPrice(undefined)} />
            <Chip label="Do 60 zł/m²" active={maxPrice === 60} onPress={() => setMaxPrice(60)} />
            <Chip label="Do 90 zł/m²" active={maxPrice === 90} onPress={() => setMaxPrice(90)} />
          </FilterGroup>
        </View>
      )}
      {withdrawn ? (
        <>
          <Txt style={{ color: Colors.textSecondary, fontSize: 13, lineHeight: 19 }}>
            Sklep oznaczył ten produkt jako wycofany.
            {alternatives.length ? ' Ten sam kod EAN znaleźliśmy w innym sklepie.' : ' Wybierz inną ofertę.'}
          </Txt>
          {alternatives.map((hit) => (
            <GoodsCard
              key={hit.url}
              actions={actions}
              good={browseHit(hit)}
              design={design}
              onGood={onGood}
              target={target}
            />
          ))}
        </>
      ) : linkMode && !ready ? (
        !link ? (
          <Txt style={{ color: Colors.textSecondary, fontSize: 13 }}>
            Wklej bezpośredni link do produktu z Castoramy, Leroy Merlin, Merkury Market lub Bricomarché.
          </Txt>
        ) : (
          <>
            <Txt style={{ color: Colors.textSecondary, fontSize: 13 }}>
              {excluded
                ? isLinerioPanel(direct || undefined)
                  ? panelBlocked ? 'Możesz też dodać sam produkt do zakupów.' : 'W łazience wybierz pojedynczą ścianę poza strefą wody.'
                  : 'Nie potwierdziliśmy przydatności tego produktu do łazienki. Możesz go dodać do zakupów.'
                : direct && !extras
                  ? 'Ten produkt ma inne przeznaczenie. Możesz go dodać do zakupów.'
                  : known || direct
                    ? 'Produkt znaleziony w katalogu. Sprawdź parametry na opakowaniu.'
                    : 'Nazwa pochodzi z linku. Sprawdź produkt i jego przeznaczenie w sklepie.'}
            </Txt>
            <GoodsCard
              key={link.url + target + tools}
              onMural={!extras&&target==='wall'?onMural:undefined}
              actions={actions}
              good={{
                ...browseHit(known ?? link),
                ...(direct
                  ? {
                      name: direct.namePl,
                      image: direct.image,
                      url: direct.sourceUrl,
                      price: direct.packagePricePLN,
                      unit: saleUnit(direct),
                    }
                  : {}),
              }}
              design={design}
              onGood={onGood}
              target={target}
              onMeasureSaved={r=>onMeasureSaved({...r,wall:accentWall})}
              onTile={
                extras ||
                direct ||
                canPlaceMural(browseHit(known ?? link)) ||
                (isTileTitle((known ?? link).name) && !kindFor((known ?? link).name, target))
                  ? undefined
                  : onTile
              }
            />
          </>
        )
      ) : extras ? (
        <>
          {query.trim() ? basic : (
            <View
              onLayout={(e) => {
                positions.current.browser = e.nativeEvent.layout.y;
              }}
            >
              <ShopBrowser
                key={store ?? (tools ? 'tools' : 'all')}
                store={store}
                tools={tools}
                basic={basic}
                showTopicFilters={setTopicFilters}
                design={design}
                onGood={onGood}
                target={target}
                actions={actions}
                toTop={(offset) => toTop(positions.current.panel + positions.current.browser + offset)}
              />
            </View>
          )}
        </>
      ) : (
        <>
          {(!panelBlocked || items.length > 0) && <Txt testID="ready-product-count" style={{ fontSize: 13, color: Colors.textSecondary }}>
            {filterSavings ? 'Tańsze płytki · '+listing.length : items.length
              ? 'Gotowe do użycia · ' +
                items.length +
                (category !== 'wszystkie' && !quickCategories
                  ? ' · ' + CATEGORIES.find((entry) => entry.id === category)?.label
                  : '')
              : wetSearch
                ? 'Lamele Linerio nie nadają się na ścianę bezpośrednio polewaną wodą.'
                : 'Brak gotowych materiałów. Zmień filtr lub wyszukaj produkt.'}
          </Txt>}
          {wetSearch && (
            <View style={{ alignItems: 'flex-start' }}>
              <Action id="panel-wall-tiles" label="Pokaż płytki ścienne" press={() => {
                clearFilters();
                pickCategory('plytki-scienne');
              }} />
            </View>
          )}
          {!panelBlocked && !items.length &&
            design.roomType === 'lazienka' &&
            (category === 'podlogi' ||
              category === 'panele-scienne' ||
              category === 'tapety' ||
              category === 'farby') && (
              <Txt style={{ fontSize: 13, color: Colors.textSecondary }}>
                W łazience pomijamy produkty bez potwierdzonego zastosowania w pomieszczeniach mokrych.
              </Txt>
            )}
          {(items.length > 0 || filterSavings) && (
            <View style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                <Chip label="Domyślnie" active={!filterSavings && !cheapestFirst}
                  onPress={() => {setWithGlue(false);setOnlyCheaper(false);setCheapestFirst(false);}} />
                <Chip label="Najniższy koszt" active={!filterSavings && cheapestFirst && !ship}
                  onPress={() => {setWithGlue(false);setOnlyCheaper(false);setCheapestFirst(true);delivery.enable(false);}} />
                <Chip label="Z dostawą" id="surface-ship" active={ship && !bundles}
                  onPress={() => {setWithGlue(false);setOnlyCheaper(false);setCheapestFirst(true);delivery.enable(true);}} />
                {canBundle && (
                  <Chip label="Płytki z klejem" id="surface-kits" active={!!bundles}
                    onPress={() => {setWithGlue(!bundles);setOnlyCheaper(false);setCheapestFirst(true);delivery.enable(true);}} />
                )}
                {(filterSavings || hasCheaper) && (
                  <Chip label="Tylko tańsze" id="cheaper-tiles" active={filterSavings}
                    onPress={()=>setOnlyCheaper(!filterSavings)} />
                )}
              </View>
              {ship && <DeliveryOptions form={delivery} prefix="surface" hideMode/>}
              {bundles ? (
                <View style={{gap:4}} testID="surface-kits-count" accessibilityLiveRegion="polite">
                  <Txt w="semibold" style={{color:Colors.text,fontSize:14,lineHeight:20}}>
                    {destination
                      ? 'Zestawy z dostawą · '+bundles.complete+' z '+listing.length
                      : 'Zestawy bez dostawy · '+listing.length}
                  </Txt>
                  <Txt style={{color:Colors.textSecondary,fontSize:13,lineHeight:18}}>
                    Płytki z Merkury Market i klej do całego pokoju. Wybierz płytki, żeby sprawdzić zestaw.
                  </Txt>
                  {(!listing.length || (destination && bundles.complete < listing.length)) && (
                    <Txt style={{color:'#854D0E',fontSize:13,lineHeight:18}}>
                      {!listing.length
                        ? 'Nie udało się wydzielić zestawu. Sprawdź pozostałe zakupy i własne ceny w tym sklepie.'
                        : !bundles.complete
                          ? 'Brak wyceny dostawy. Sortujemy według kosztu produktów.'
                          : 'Zestawy bez wyceny dostawy są na końcu.'}
                    </Txt>
                  )}
                </View>
              ) : <Txt style={{ color: Colors.textSecondary, fontSize: 12, lineHeight:17 }}>
                {filterSavings
                  ? listing.length ? 'Od największej oszczędności na płytkach w pokoju. Uwzględniamy wspólne paczki i zapas. Bez dostawy i montażu.'
                    : 'Brak tańszych płytek przy tych filtrach. Wybierz inny sposób sortowania.'
                  : (target === 'floor' ? 'Na podłogę' : accentWall === 'all' ? 'Na wszystkie ściany' : 'Na wybraną ścianę') +
                    (ranked ? ' z zapasem. Dostawę każdego materiału liczymy osobno.' : ' z zapasem, bez dostawy')}
              </Txt>}
              {ranked && <Txt testID="surface-delivery-count" style={{color:Colors.textSecondary,fontSize:13,lineHeight:18}}>
                {ranked.complete === 0
                  ? 'Brak pełnych wycen. Kolejność według ceny materiału bez dostawy.'
                  : 'Z wyceną dostawy · '+ranked.complete+' z '+listing.length+'. Od najniższej sumy.'+
                    (ranked.complete < listing.length ? ' Pozostałe oferty są na końcu.' : '')}
              </Txt>}
            </View>
          )}
          {visibleItems.map(({ product: item, qty: offer, manual }) => {
            const active = selected?.id === item.id;
            const fee = ranked?.fees.get(item.id);
            const kit = bundles?.offers.get(item.id);
            const pickKit = () => active ? toTop() : chooseProduct(item,true);
            const change = changes.get(item.id);
            const pack = offer.unitPricePLN;
            const tileNote = offer.tileCharge && tileCondition(item.sourceUrl);
            const rate = surfaceRate(item, manual ? pack : undefined);
            const reference = pack == null ? tilePriceReference(item) : undefined;
            const previous = previousPurchase(design, item);
            const realSize = tile?.size && tileSizeOf(item);
            return (
              <View
                key={item.id}
                style={{
                  padding: 10,
                  borderWidth: 1,
                  borderRadius: 14,
                  borderColor: active ? Colors.primary : Colors.border,
                  backgroundColor: active ? Colors.primaryBg : Colors.surface,
                  gap: 6,
                }}
              >
                {kit ? (
                  <>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                      <Picture uri={item.image} title={item.namePl} id={item.id} />
                      <TouchableOpacity testID={'finish-'+item.id} style={{flex:1,gap:3}}
                        accessibilityRole="button" accessibilityState={{selected:active}} onPress={pickKit}>
                        <Txt w="semibold" style={{fontSize:14,color:Colors.text}}>{item.namePl}</Txt>
                        <Txt style={{fontSize:13,lineHeight:18,color:Colors.textSecondary}}>
                          {formatPlNumber(offer.areaM2)} m² · {formatPln(kit.cartonsForProduct.charge.priceM2)}/m²
                        </Txt>
                        {kit.packs!==offer.packages && (
                          <Txt style={{fontSize:13,lineHeight:18,color:Colors.text}}>
                            W pokoju · {kit.cartonsForProduct.quantity} opak. tego wzoru
                          </Txt>
                        )}
                      </TouchableOpacity>
                    </View>
                    <TouchableOpacity testID={'kit-pick-'+item.id} accessibilityRole="button" onPress={pickKit}
                      style={{gap:5,padding:10,borderRadius:10,backgroundColor:Colors.primaryBg}}>
                      <TileSetAmount kit={kit} id={'kit-price-'+item.id}
                        hasAddress={!!destination} lowest={bundles && bundles.complete > 1 ? bundles.lowest : undefined}/>
                      <Txt w="semibold" style={{color:Colors.primaryDark,fontSize:13,lineHeight:18}}>
                        {active ? 'Zobacz zestaw' : kit.selected ? 'Wybierz płytki' : 'Wybierz płytki i sprawdź klej'}
                      </Txt>
                    </TouchableOpacity>
                    <Txt style={{fontSize:13,lineHeight:18,color:Colors.textSecondary}}>
                      {billedArea(kit.cartonsForProduct.charge)}{tileNote ? ' · '+tileNote : ''}
                    </Txt>
                    <TilePriceChange url={item.sourceUrl} price={pack} unit={saleUnit(item)}
                      packages={kit.cartonsForProduct.quantity}/>
                  </>
                ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Picture
                    uri={item.image}
                    title={item.namePl}
                    id={item.id}
                    fallback={
                      <View style={{ width: 68 }}>
                        <PatternThumb product={item} />
                        <Txt style={{ color: Colors.textMuted, fontSize: 11 }}>Podgląd</Txt>
                      </View>
                    }
                  />
                  <TouchableOpacity
                    testID={'finish-' + item.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => chooseProduct(item)}
                    style={{ flex: 1, gap: 3 }}
                  >
                    <Txt w="semibold" style={{ fontSize: 14, color: Colors.text }}>
                      {item.namePl}
                    </Txt>
                    <Txt style={{ fontSize: 12, color: Colors.textSecondary }}>
                      {storeLabel(item.sourceUrl) ?? 'Wzór'} ·{' '}
                      {item.roll || offer.slats
                        ? item.formatLabel
                        : item.canLiters
                          ? String(item.canLiters).replace('.', ',') +
                            ' l · ' +
                            String(item.coverageM2PerLiter).replace('.', ',') +
                            ' m²/l'
                          : String(item.packageM2).replace('.', ',') + ' m² / ' + saleUnit(item)}
                    </Txt>
                    {!!finishDescription(item) && (
                      <Txt testID={'appearance-' + item.id} style={{ fontSize: 13, lineHeight: 18, color: Colors.text }}>
                        {finishDescription(item)}
                      </Txt>
                    )}
                    <Txt style={{ fontSize: 13, color: Colors.text }}>
                      {pack != null ? formatPln(pack) + ' / ' + saleUnit(item)
                        : reference ? 'Potwierdź cenę paczki' : canPriceTilePack(item) ? 'Brak ceny paczki' : 'Brak ceny'}
                      {pack != null && rate != null && !item.canLiters && (!manual || !!tileSizeOf(item))
                        ? ' · ' + formatPln(rate) + '/m²'
                        : ''}
                    </Txt>
                    {!manual && !active && (
                      <TilePriceChange url={item.sourceUrl} price={pack} unit={saleUnit(item)} packages={offer.packages} />
                    )}
                    {reference && (
                      <Txt testID={'price-reference-' + item.id} style={{ color: '#854D0E', fontSize: 12, lineHeight: 17 }}>
                        {formatPln(reference.value)} / {reference.unit} · {formatPlDate(reference.fetchedAt)}
                      </Txt>
                    )}
                    {realSize && realSize !== tile?.size && (
                      <Txt testID={'actual-size-' + item.id} w="semibold" style={{ fontSize: 13, color: '#92400E', lineHeight: 18 }}>
                        Wymiar do obmiaru · {sizeLabel(realSize)} cm
                      </Txt>
                    )}
                    {item.formatNote && (
                      <Txt style={{ fontSize: 12, color: '#92400E', lineHeight: 17 }}>{item.formatNote}</Txt>
                    )}
                    {offer.packages > 0 && !(filterSavings && change?.shared) && (
                      <Txt w="semibold" style={{ fontSize: 13, color: Colors.text }}>
                        {item.ceiling && design.ceilingPaintId===item.id ? (accentWall==='all'?'Ściany · ':'Ta ściana · ') : ''}
                        {formatPlNumber(offer.areaM2)} m² · {offer.packages} {saleUnit(item)}
                        {offer.totalPLN != null ? ' · ' + formatPln(offer.totalPLN).replace(' ', '\u00a0') : ''}
                      </Txt>
                    )}
                    {offer.tileCharge && !(filterSavings && change?.shared) && (
                      <Txt testID={'tile-charge-' + item.id} style={{ color: Colors.textSecondary, fontSize: 13, lineHeight: 18 }}>
                        Zakup · {billedArea(offer.tileCharge)}
                        {tileNote ? ' · ' + tileNote : ''}
                      </Txt>
                    )}
                    {fee && offer.packages>0 && offer.totalPLN!=null && (
                      <FinishShippingLine fee={fee} note={item.formatNote} id={'surface-fee-'+item.id}/>
                    )}
                    {active && qty && !!measured?.ceiling && measured.wall>0 && (
                      <Txt testID={'ceiling-shared-'+item.id} w="semibold" style={{ fontSize: 13, lineHeight:18, color: Colors.primaryDark }}>
                        Razem z sufitem · {qty.packages} {saleUnit(item)}{qty.totalPLN == null ? '' : ' · '+formatPln(qty.totalPLN)}
                      </Txt>
                    )}
                    {!ship && change && !active && (filterSavings || change.deltaPLN!==0) && (
                      <View testID={'tile-delta-'+item.id} style={{padding:7,borderRadius:8,gap:3,
                        backgroundColor:change.deltaPLN<0?'#E7F6EF':'#F1F4F8'}}>
                        <Txt w="semibold" style={{fontSize:13,lineHeight:18,color:change.deltaPLN<0?'#13573B':Colors.text}}>
                          {formatPln(Math.abs(change.deltaPLN))} {change.deltaPLN<0?'mniej':'więcej'} za płytki w pokoju
                        </Txt>
                        {change.shared && <Txt style={{fontSize:12,lineHeight:17,color:Colors.textSecondary}}>
                          Po zmianie · {change.combinedPacks} {saleUnit(item)} za {formatPln(change.combinedCostPLN).replace(/ zł$/, '\u00a0zł')}
                        </Txt>}
                      </View>
                    )}
                    {clinkerCard(item) && (
                      <Txt style={{ fontSize: 13, lineHeight: 18, color: Colors.textSecondary }}>
                        {clinkerEligible(design,item) ? 'W kosztorysie osobno obliczamy klej, grunt i fugę.' :
                          design.priceOverrides?.['wall-mount-'+item.id]!=null ? 'Montaż według Twojej stawki.' :
                          'W planie docinek ustaw spoinę, aby wycenić klej, grunt i fugę.'}
                      </Txt>
                    )}
                    {steguEligible(design, item) && (
                      <Txt style={{ fontSize: 13, lineHeight: 18, color: Colors.textSecondary }}>
                        W kosztorysie osobno obliczamy klej, grunt i impregnat.
                      </Txt>
                    )}
                    {offer.slats && (
                      <Txt testID={'slats-' + item.id}
                        style={{ fontSize: 13, lineHeight: 18, color: offer.slats.insertMm || offer.slats.fullRows > 1 ? '#92400E' : Colors.textSecondary }}>
                        {usageLabel(offer)}
                        {linerioEligible(design, item) ? ' W kosztorysie osobno obliczamy klej VOX.' : ''}
                      </Txt>
                    )}
                    {offer.slats && !!panelCondition(item.sourceUrl) && (
                      <Txt testID={'lead-'+item.id} style={{ fontSize: 13, lineHeight: 18, color: Colors.textSecondary }}>
                        {panelCondition(item.sourceUrl)}
                      </Txt>
                    )}
                    {(offer.strips != null || offer.liters != null) && (
                      <Txt style={{ fontSize: 12, color: Colors.textSecondary }}>
                        {offer.strips != null
                          ? 'Pasy: ' + offer.strips + ' · z rolki: ' + offer.stripsPerRoll
                          : formatPlNumber(offer.liters!) + ' l z zapasem · warstwy: ' + item.coats}
                      </Txt>
                    )}
                    {pack != null && (
                      <Txt style={{ fontSize: 12, color: Colors.textSecondary }}>
                        {manual
                          ? 'Twoja cena'
                          : (item.priceKind === 'orientacyjna' ? 'Szacunek' : 'Cena z katalogu') +
                            (item.fetchedAt ? ' · ' + formatPlDate(item.fetchedAt) : '')}
                      </Txt>
                    )}
                    {previous && (
                      <Txt style={{ fontSize: 12, color: Colors.textSecondary }}>
                        Na liście masz {previous.quantity} {previous.unit} Po zastosowaniu obmiar zastąpi tę
                        ilość.
                      </Txt>
                    )}
                    <Txt w="semibold" style={{ color: Colors.primary, fontSize: 13 }}>
                      {bath && isLinerioPanel(item)
                        ? 'Sprawdź i zastosuj na ścianie'
                        : previous
                        ? 'Zastąp ilość obmiarem'
                        : active
                          ? '✓ Wybrano'
                          : target === 'floor'
                            ? 'Użyj na podłodze'
                            : 'Użyj na ścianie'}
                    </Txt>
                  </TouchableOpacity>
                </View>
                )}
                {canPriceTilePack(item) && (
                  <Action id={'edit-pack-' + item.id} label={pack == null ? 'Wpisz cenę paczki' : 'Zmień cenę paczki'}
                    hint={'Cena paczki · ' + item.namePl}
                    press={() => setEditingPack({ product: item, quantity: active && qty ? qty : offer, inRoom: active && !!qty })}/>
                )}
                {item.ceiling&&<Action id={'ceiling-'+item.id} label={item.id===design.ceilingPaintId?'Na suficie · zobacz obmiar':'Na sufit'} press={()=>onCeiling(item.id)}/>}
                {!!tileSource(item)&&<Action id={'try-photo-'+item.id} label="Przymierz wzór" press={()=>onPattern({product:item,target,wall:accentWall})}/>}
                <Action id={'compare-'+item.id}
                  label={samples.includes(item.id)?'W porównaniu · zobacz w 3D':'+ Porównaj w pokoju'}
                  press={()=>compare(item.id)}/>
                {active && (
                  <View style={{ gap: 4 }}>
                    <Txt style={{ fontSize: 12, color: Colors.textSecondary }}>
                      {item.canLiters || item.roll
                        ? ''
                        : item.formatLabel + ' · '}
                      {item.notesPl}
                    </Txt>
                    {!!item.sourceUrl && (
                      <Action
                        label="Sprawdź w sklepie ↗"
                        press={() => void Linking.openURL(item.sourceUrl)}
                      />
                    )}
                  </View>
                )}
              </View>
            );
          })}
          {listing.length > previewCount && (
            <Action
              label={
                limit >= listing.length
                  ? 'Zwiń listę'
                  : 'Więcej wykończeń (' + (listing.length - visibleItems.length) + ')'
              }
              press={() => setLimit(limit >= listing.length ? 0 : visibleItems.length + 10)}
            />
          )}
        </>
      )}
      {!linkMode && (filterSavings || activeFilters > 0 || store || query.length > 0) && (
        <TouchableOpacity onPress={clearFilters} style={{ paddingVertical: 8 }}>
          <Txt w="semibold" style={{ color: Colors.primary, fontSize: 13 }}>
            Wyczyść filtry
          </Txt>
        </TouchableOpacity>
      )}
      {!strict && !linkMode && !filterSavings && (extras || activeFilters === 0 || (activeFilters === 1 && searchKind)) && (
        <ShopSearch
          onMural={!extras&&target==='wall'?onMural:undefined}
          actions={actions}
          key={query + store + target + extras + tools + category}
          searchKind={extras ? undefined : searchKind}
          toolSearch={extras && tools}
          design={design}
          target={target}
          onGood={onGood}
          onMeasureSaved={r=>onMeasureSaved({...r,wall:accentWall})}
          onTile={extras ? undefined : onTile}
          query={tile?.query ?? query.trim()}
          store={store}
        />
      )}
    </View>
  );
}

function ManualFinish({
  good,
  facts,
  design,
  wall,
  apply,
}: {
  good: RoomGood;
  facts?: ProductFacts;
  design: RoomDesign;
  wall: WallId | 'all';
  apply: (tile: RoomTile, surface: 'floor' | 'wall') => void;
}) {
  const [picked, setPicked] = useState<'floor' | 'wall'>();
  const previous = design.tiles?.find((t) => t.id === 'tile:' + good.id);
  const inUse = measuredGood(good, design);
  const targets = (['floor', 'wall'] as const).filter((side) => {
    if (cartonIssue(good.id,design.roomType,side)) return false;
    if (facts?.tile && facts.tile.appliesTo !== 'both' && facts.tile.appliesTo !== side) return false;
    if (previous && !fits(previous.kind ?? 'tile', side)) return false;
    return !!kindFor(good.name, side);
  });
  if (!targets.length) return null;
  if (!picked)
    return <Action id={'measure-' + good.id} label="Ustaw parametry" press={() => setPicked(targets[0])} />;
  const target = targets.includes(picked) ? picked : targets[0];
  return (
    <View style={{ width: '100%', gap: 10 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {targets.map((side) => (
          <Action
            key={side}
            active={target === side}
            id={'manual-' + side}
            label={
              side === 'floor'
                ? 'Podłoga'
                : wall === 'all'
                  ? 'Wszystkie ściany'
                  : 'Ściana · ' + WALL_LABELS_PL[wall]
            }
            press={() => setPicked(side)}
          />
        ))}
        <Action label="Zwiń" press={() => setPicked(undefined)} />
      </View>
      <SurfaceFields
        fixedKind
        key={facts?.checkedAt ?? 'manual'}
        previous={previous}
        good={good}
        facts={facts}
        inUse={inUse}
        target={target}
        onTile={(tile) => apply(tile, target)}
      />
    </View>
  );
}

function CheckPackage({
  product,
  current,
  onPrice,
}: {
  product: FinishProduct;
  current: number | null;
  onPrice: (key: string, price: number) => void;
}) {
  const [message, setMessage] = useState('');
  const [value, setValue] = useState<number>();
  const [busy, setBusy] = useState(false);
  async function check() {
    if (busy) return;
    setBusy(true);
    setValue(undefined);
    try {
      const result = await fetchProductFacts(endpoint, product.sourceUrl);
      const fresh = comparablePrice(result, saleUnit(product),product.packageM2,marketInfo(product.sourceUrl)?.unitsPerCarton);
      if (fresh == null) {
        setMessage(result.conflicting ? 'Rozbieżne dane w sklepie. Zachowano cenę w projekcie.' :
          product.soldByPiece?'Nie można potwierdzić ceny za sztukę.':'Nie można potwierdzić ceny tej samej paczki.');
        return;
      }
      const diff = current == null ? null : Math.round((fresh - current) * 100);
      setValue(fresh);
      setMessage(
        formatPlDate(result.checkedAt.slice(0, 10)) +
          ' · ' +
          formatPln(fresh) +
          ' / ' + saleUnit(product) +
          (result.tile?.calculated ? ' · wyliczono z ceny za m²' : '') +
          (diff == null
            ? ''
            : diff === 0
              ? ' · bez zmian'
              : (diff > 0 ? ' · drożej o ' : ' · taniej o ') + formatPln(Math.abs(diff) / 100))
      );
    } catch (e) {
      setMessage(
        e instanceof Error && e.message === 'busy'
          ? 'Spróbuj ponownie za chwilę.'
          : 'Nie udało się potwierdzić ceny.'
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <View style={{ gap: 4 }}>
      {!!message && <Txt style={{ color: Colors.text, fontSize: 13 }}>{message}</Txt>}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        <Action
          id="update-tile"
          label={busy ? 'Sprawdzam…' : product.soldByPiece ? 'Sprawdź cenę sztuki' : 'Sprawdź cenę paczki'}
          press={() => void check()}
        />
        {value != null && value !== current && (
          <Action
            active
            label="Użyj ceny"
            press={() => {
              onPrice(product.id, value);
              setMessage('Zapisano cenę w projekcie.');
            }}
          />
        )}
      </View>
    </View>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 4 }}>
      <Txt w="semibold" style={{ fontSize: 11, color: Colors.textSecondary }}>
        {label}
      </Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{children}</View>
    </View>
  );
}

function PatternThumb({ product }: { product: FinishProduct }) {
  const [box, setBox] = useState({ w: 120, h: 56 });
  const hasTiles = product.tileWM > 0 && product.tileHM > 0;
  const long = Math.max(product.tileWM, product.tileHM);
  const short = Math.min(product.tileWM, product.tileHM);
  const plank = hasTiles && long / short >= 1.8;
  const tileW = plank ? long : product.tileWM;
  const tileH = plank ? short : product.tileHM;
  const grout = 1.5;
  const rowsTarget = plank ? 4 : product.tileWM === product.tileHM ? 3 : 3;
  const scale = hasTiles ? (box.h - grout) / Math.max(rowsTarget * tileH, 0.01) : 1;
  const tiles = hasTiles
    ? layoutTiles(box.w / scale, box.h / scale, tileW, tileH, plank ? '1/3' : 'brak')
    : [];
  return (
    <View
      onLayout={(event) => {
        const next = { w: event.nativeEvent.layout.width, h: event.nativeEvent.layout.height };
        if (next.w > 0 && next.h > 0 && (Math.abs(next.w - box.w) > 0.5 || Math.abs(next.h - box.h) > 0.5))
          setBox(next);
      }}
      style={{
        height: 56,
        borderRadius: 8,
        backgroundColor: hasTiles ? '#CBD5E1' : product.color,
        marginBottom: 6,
        borderWidth: 1,
        borderColor: Colors.border,
        overflow: 'hidden',
      }}
    >
      {tiles.map((tile, index) => (
        <View
          key={`${tile.x}-${tile.y}-${index}`}
          style={{
            position: 'absolute',
            left: tile.x * scale + grout / 2,
            top: tile.y * scale + grout / 2,
            width: Math.max(1, tile.w * scale - grout),
            height: Math.max(1, tile.h * scale - grout),
            backgroundColor: product.color,
            opacity: index % 2 === 0 ? 1 : 0.9,
          }}
        />
      ))}
    </View>
  );
}

function Chip({ label, active, onPress, id }: { label: string; active: boolean; onPress: () => void; id?: string }) {
  return (
    <TouchableOpacity
      testID={id}
      accessibilityRole="button"
      accessibilityState={{selected:active}}
      onPress={onPress}
      style={{
        paddingHorizontal: 12,
        paddingVertical: 9,
        borderRadius: 999,
        backgroundColor: active ? Colors.primary : Colors.surface,
        borderWidth: 1,
        borderColor: active ? Colors.primary : Colors.border,
      }}
    >
      <Txt style={{ fontSize: 13, color: active ? '#fff' : Colors.text }}>{label}</Txt>
    </TouchableOpacity>
  );
}
