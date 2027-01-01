import React, { useEffect, useMemo, useState } from 'react';
import { Linking, TextInput, TouchableOpacity, View } from 'react-native';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';
import { canLookup, fetchProductFacts } from '@/features/room-designer/product-facts';
import { Action, GoodsCard, Picture, ShopSearch, endpoint } from './ShopSearch';
import { stores, storeLabel, storeFor, type Store } from '@/features/room-designer/store-finishes';
import { looksLikeLink, parseProductLink } from '@/features/room-designer/product-link';
import { linkedHit, asShopGood, isWithdrawn, supplementalHits, barcode } from '@/features/room-designer/local-shop';
import { knownTile } from '@/features/room-designer/products';
import { matchesTerms, productTerms, searchTerms } from '@/features/room-designer/search';
import { MATERIAL_PRICES } from '@/data/prices/materials';
import { getProductPhoto } from '@/data/products/photos';
import { ALL_JOBS } from '@/features/content/registry';
import { collectBasketTools } from '@/features/pricing/basketTools';
import {
  finishAreas,
  quoteSelection,
  previousPurchase,
  quantityOnSurfaces,
  usageLabel,
} from '@/features/room-designer/surface-measure';
import {
  FINISH_CATALOG,
  filterFinishCatalog,
  resolveFloorMaterial,
  resolveWallMaterial,
  interleaveByColor,
  saleUnit,
  type ColorFamily,
  type FinishCategory,
  type FinishProduct,
  type FinishSurface,
} from '@/features/room-designer/finish-catalog';
import { layoutTiles } from '@/features/room-designer/tile-layout';
import { formatPlDate, formatPln, formatPlNumber } from '@/features/room-designer/room-cost';
import type { RoomDesign, RoomGood, RoomTile, WallId } from '@/types/room-designer';

const CATEGORIES: Array<{ id: FinishCategory | 'wszystkie'; label: string; targets: Array<'floor' | 'wall'> }> = [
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

const SURFACES: Array<{ id: FinishSurface | 'wszystkie'; label: string }> = [
  { id: 'wszystkie', label: 'Każda powierzchnia' },
  { id: 'mat', label: 'Mat' },
  { id: 'polysk', label: 'Połysk' },
  { id: 'struktura', label: 'Struktura' },
  { id: 'satyna', label: 'Satyna i półpoler' },
];

export function FinishCatalogPanel({
  design,
  target,
  accentWall,
  compact,
  onPick,
  extras,
  onGood,
  onPrice,
  onTile,
}: {
  design: RoomDesign;
  target: 'floor' | 'wall';
  accentWall: WallId | 'all';
  compact?: boolean;
  onPick: (product: FinishProduct) => void;
  extras: boolean;
  onGood: (good: RoomGood) => void;
  onPrice: (id: string, value: number) => void;
  onTile: (tile: RoomTile) => void;
}) {
  const [store, setStore] = useState<Store>();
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
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<FinishCategory | 'wszystkie'>('wszystkie');
  const [colorFamily, setColorFamily] = useState<ColorFamily | 'wszystkie'>('wszystkie');
  const [surface, setSurface] = useState<FinishSurface | 'wszystkie'>('wszystkie');
  const [format, setFormat] = useState('wszystkie');
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [limit, setLimit] = useState(0);
  const [moreFormats, setMoreFormats] = useState(false);
  const [cheapestFirst, setCheapestFirst] = useState(false);
  const selected = extras
    ? undefined
    : target === 'floor'
      ? resolveFloorMaterial(design)
      : accentWall === 'all' && Object.keys(design.wallOverrides ?? {}).length
        ? undefined
        : resolveWallMaterial(design, accentWall === 'all' ? undefined : accentWall);
  useEffect(() => {
    setLimit(0);
  }, [query, target, store, tools, category, colorFamily, format, surface, maxPrice, cheapestFirst, accentWall]);
  useEffect(() => {
    setCategory('wszystkie');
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
    return supplementalHits(link.sku).filter((hit) => hit.store !== link.store && barcode(hit.url) === link.sku);
  }, [withdrawn, link]);
  const direct =
    link &&
    FINISH_CATALOG.find((product) => {
      const source = product.sourceUrl && parseProductLink(product.sourceUrl);
      return source && source.sku === link.sku && source.store === link.store;
    });
  const excluded = direct?.dryOnly && design.roomType === 'lazienka';
  const ready = direct && !excluded && !extras && (direct.appliesTo === 'both' || direct.appliesTo === target);
  const words = searchTerms(linkMode ? '' : query);
  const goods = local.filter(
    (g) => (!store || storeFor(g.url) === store) && matchesTerms(productTerms(g.name + ' ' + (g.store ?? '')), words)
  );

  const formats = useMemo(() => {
    const freq = new Map<string, number>();
    for (const p of filterFinishCatalog({ appliesTo: target, roomType: design.roomType, category, store })) {
      freq.set(p.formatLabel, (freq.get(p.formatLabel) ?? 0) + 1);
    }
    const names = [...freq.keys()].sort((a, b) => freq.get(b)! - freq.get(a)!);
    return ['wszystkie', ...names];
  }, [target, store, category, design.roomType]);
  const matches = ready
    ? [direct]
    : extras || linkMode
      ? []
      : filterFinishCatalog({
          query,
          store,
          category,
          colorFamily,
          surface,
          format,
          maxPricePerM2: maxPrice,
          appliesTo: target,
          roomType: design.roomType,
        });
  const items = words.length ? matches : interleaveByColor(matches);
  const previewCount = compact ? 4 : 6;
  const quotes = quoteSelection(design, target, accentWall, items, cheapestFirst);
  const visibleItems = quotes.slice(0, limit || previewCount);
  const measured = selected && finishAreas(design).find((g) => g.product?.id === selected.id);
  const qty =
    measured && selected
      ? quantityOnSurfaces(design, selected, measured.floor + measured.wall, measured.sides)
      : null;
  const activeFilters =
    (category !== 'wszystkie' ? 1 : 0) +
    (colorFamily !== 'wszystkie' ? 1 : 0) +
    (surface !== 'wszystkie' ? 1 : 0) +
    (format !== 'wszystkie' ? 1 : 0) +
    (maxPrice != null ? 1 : 0);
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
    setMoreFormats(false);
  };
  const quickCategories = !extras && !linkMode && !showFilters && !query && !store;
  const clearFilters = () => {
    setQuery('');
    setStore(undefined);
    setCategory('wszystkie');
    setColorFamily('wszystkie');
    setSurface('wszystkie');
    setFormat('wszystkie');
    setMaxPrice(undefined);
  };

  return (
    <View style={{ gap: 8 }}>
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
      {selected && qty && (
        <View style={{ padding: 10, gap: 3, backgroundColor: Colors.primaryBg, borderRadius: 10 }}>
          <Txt w="semibold" style={{ color: Colors.primaryDark, fontSize: 13 }}>
            {selected.namePl}
          </Txt>
          <Txt style={{ color: Colors.text, fontSize: 13 }}>
            W całym pokoju · {formatPlNumber(qty.areaM2)} m² · {qty.packages} {saleUnit(selected)} ·{' '}
            {qty.totalPLN == null ? 'Brak ceny' : formatPln(qty.totalPLN)}
          </Txt>
          <Txt style={{ fontSize: 12, color: Colors.textSecondary }}>
            {selected.roll ? usageLabel(qty) : 'Zapas ' + Math.round(selected.wasteRatio * 100) + '%'}
            {qty.liters ? ' · ' + formatPlNumber(qty.liters) + ' l · warstwy: ' + selected.coats : ''} ·{' '}
            {storeLabel(selected.sourceUrl) ?? 'Własny wybór'}
            {design.priceOverrides?.[selected.id] != null
              ? ' · Twoja cena'
              : selected.fetchedAt && qty.totalPLN != null
                ? ' · ' + formatPlDate(selected.fetchedAt)
                : ''}
          </Txt>
          {canLookup(selected.sourceUrl) && (selected.wallFinish === 'tiles' || selected.floorFinish === 'tiles') && (
            <CheckPackage key={selected.id} product={selected} current={qty.unitPricePLN} onPrice={onPrice} />
          )}
        </View>
      )}
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <TextInput
          value={query}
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
                : 'Fuga, kod EAN lub link'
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
      {quickCategories && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {CATEGORIES.filter(
            (entry) => entry.targets.includes(target) && (target !== 'wall' || entry.id !== 'plytki-podlogowe')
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
      {!quickCategories && !linkMode && (!extras || !tools) && (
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
          <FilterGroup label="Powierzchnia">
            {SURFACES.map((entry) => (
              <Chip
                key={entry.id}
                label={entry.label}
                active={surface === entry.id}
                onPress={() => setSurface(entry.id)}
              />
            ))}
          </FilterGroup>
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
              good={asShopGood(hit, extras && tools)}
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
                ? 'Nie potwierdziliśmy przydatności tego produktu do łazienki. Możesz go dodać do zakupów.'
                : direct && !extras
                  ? 'Ten produkt ma inne przeznaczenie. Możesz go dodać do zakupów.'
                  : known || direct
                    ? 'Produkt znaleziony w katalogu. Sprawdź parametry na opakowaniu.'
                    : 'Nazwa pochodzi z linku. Sprawdź produkt i jego przeznaczenie w sklepie.'}
            </Txt>
            <GoodsCard
              key={link.url + target + tools}
              good={{
                ...asShopGood(known ?? link),
                ...(direct
                  ? {
                      name: direct.namePl,
                      image: direct.image,
                      url: direct.sourceUrl,
                      price: direct.packagePricePLN,
                      unit: saleUnit(direct),
                    }
                  : {}),
                kind: extras && tools ? 'tool' : 'material',
              }}
              design={design}
              onGood={onGood}
              target={target}
              onTile={extras || direct ? undefined : onTile}
            />
          </>
        )
      ) : extras ? (
        <>
          {!!goods.length && (
            <Txt style={{ fontSize: 13, color: Colors.textSecondary }}>Katalog podstawowy · {goods.length}</Txt>
          )}
          {goods.slice(0, limit || 6).map((good) => (
            <GoodsCard key={good.id} good={good} design={design} onGood={onGood} target={target} />
          ))}
          {goods.length > 6 && (
            <Action
              label={limit >= goods.length ? 'Zwiń listę' : 'Więcej produktów'}
              press={() => setLimit(limit >= goods.length ? 0 : (limit || 6) + 10)}
            />
          )}
        </>
      ) : (
        <>
          <Txt style={{ fontSize: 13, color: Colors.textSecondary }}>
            {items.length
              ? 'Gotowe do użycia · ' +
                items.length +
                (category !== 'wszystkie' && !quickCategories
                  ? ' · ' + CATEGORIES.find((entry) => entry.id === category)?.label
                  : '')
              : 'Brak gotowych materiałów. Zmień filtr lub wyszukaj produkt.'}
          </Txt>
          {!items.length &&
            design.roomType === 'lazienka' &&
            (category === 'podlogi' ||
              category === 'panele-scienne' ||
              category === 'tapety' ||
              category === 'farby') && (
              <Txt style={{ fontSize: 13, color: Colors.textSecondary }}>
                W łazience pomijamy produkty bez potwierdzonego zastosowania w pomieszczeniach mokrych.
              </Txt>
            )}
          {items.length > 1 && (
            <View style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                <Chip label="Domyślnie" active={!cheapestFirst} onPress={() => setCheapestFirst(false)} />
                <Chip label="Najniższy koszt" active={cheapestFirst} onPress={() => setCheapestFirst(true)} />
              </View>
              <Txt style={{ color: Colors.textSecondary, fontSize: 12 }}>
                {target === 'floor'
                  ? 'Na podłogę'
                  : accentWall === 'all'
                    ? 'Na wszystkie ściany'
                    : 'Na wybraną ścianę'}{' '}
                z zapasem, bez dostawy
              </Txt>
            </View>
          )}
          {visibleItems.map(({ product: item, qty: offer, manual }) => {
            const active = selected?.id === item.id;
            const pack = offer.unitPricePLN;
            const previous = previousPurchase(design, item);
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
                <TouchableOpacity
                  testID={'finish-' + item.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => onPick(item)}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
                >
                  <Picture
                    uri={item.image}
                    fallback={
                      <View style={{ width: 68 }}>
                        <PatternThumb product={item} />
                        <Txt style={{ color: Colors.textMuted, fontSize: 11 }}>Podgląd</Txt>
                      </View>
                    }
                  />
                  <View style={{ flex: 1, gap: 3 }}>
                    <Txt w="semibold" style={{ fontSize: 14, color: Colors.text }}>
                      {item.namePl}
                    </Txt>
                    <Txt style={{ fontSize: 12, color: Colors.textSecondary }}>
                      {storeLabel(item.sourceUrl) ?? 'Wzór'} ·{' '}
                      {item.roll
                        ? item.formatLabel
                        : item.canLiters
                          ? String(item.canLiters).replace('.', ',') +
                            ' l · ' +
                            String(item.coverageM2PerLiter).replace('.', ',') +
                            ' m²/l'
                          : String(item.packageM2).replace('.', ',') + ' m² / ' + saleUnit(item)}
                      {item.surface !== 'inna' ? ' · ' + surfaceLabel(item.surface) : ''}
                    </Txt>
                    <Txt style={{ fontSize: 13, color: Colors.text }}>
                      {pack == null ? 'Brak ceny' : formatPln(pack) + ' / ' + saleUnit(item)}
                      {pack != null && !manual && item.pricePerM2 != null && !item.canLiters
                        ? ' · ' + formatPln(item.pricePerM2) + '/m²'
                        : ''}
                    </Txt>
                    {offer.packages > 0 && (
                      <Txt w="semibold" style={{ fontSize: 13, color: Colors.text }}>
                        {formatPlNumber(offer.areaM2)} m² · {offer.packages} {saleUnit(item)}
                        {offer.totalPLN != null ? ' · ' + formatPln(offer.totalPLN) : ''}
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
                        Na liście masz {previous.quantity} {previous.unit} Po zastosowaniu obmiar zastąpi tę ilość.
                      </Txt>
                    )}
                    <Txt w="semibold" style={{ color: Colors.primary, fontSize: 13 }}>
                      {previous
                        ? 'Zastąp ilość obmiarem'
                        : active
                          ? '✓ Wybrano'
                          : target === 'floor'
                            ? 'Użyj na podłodze'
                            : 'Użyj na ścianie'}
                    </Txt>
                  </View>
                </TouchableOpacity>
                {active && (
                  <View style={{ gap: 4 }}>
                    <Txt style={{ fontSize: 12, color: Colors.textSecondary }}>
                      {item.canLiters || item.roll ? '' : item.formatLabel + ' · ' + lookLabel(item.look) + ' · '}
                      {item.notesPl}
                    </Txt>
                    {!!item.sourceUrl && (
                      <Action label="Sprawdź w sklepie ↗" press={() => void Linking.openURL(item.sourceUrl)} />
                    )}
                  </View>
                )}
              </View>
            );
          })}
          {items.length > previewCount && (
            <Action
              label={
                limit >= items.length
                  ? 'Zwiń listę'
                  : 'Więcej wykończeń (' + (items.length - visibleItems.length) + ')'
              }
              press={() => setLimit(limit >= items.length ? 0 : visibleItems.length + 10)}
            />
          )}
        </>
      )}
      {!linkMode && (activeFilters > 0 || store || query.length > 0) && (
        <TouchableOpacity onPress={clearFilters} style={{ paddingVertical: 8 }}>
          <Txt w="semibold" style={{ color: Colors.primary, fontSize: 13 }}>
            Wyczyść filtry
          </Txt>
        </TouchableOpacity>
      )}
      {!linkMode && (extras || activeFilters === 0 || (activeFilters === 1 && searchKind)) && (
        <ShopSearch
          key={query + store + target + extras + tools + category}
          searchKind={extras ? undefined : searchKind}
          toolSearch={extras && tools}
          design={design}
          target={target}
          onGood={onGood}
          onTile={extras ? undefined : onTile}
          query={query.trim()}
          store={store}
        />
      )}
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
      if (!result.tile || !result.packagePLN || Math.abs(result.tile.packM2 - product.packageM2) > 0.0001) {
        setMessage('Nie można potwierdzić ceny tej samej paczki.');
        return;
      }
      const fresh = result.packagePLN;
      const diff = current == null ? null : Math.round((fresh - current) * 100);
      setValue(fresh);
      setMessage(
        formatPlDate(result.checkedAt.slice(0, 10)) +
          ' · ' +
          formatPln(fresh) +
          ' / opak.' +
          (result.tile.calculated ? ' · wyliczono z ceny za m²' : '') +
          (diff == null
            ? ''
            : diff === 0
              ? ' · bez zmian'
              : (diff > 0 ? ' · drożej o ' : ' · taniej o ') + formatPln(Math.abs(diff) / 100))
      );
    } catch (e) {
      setMessage(
        e instanceof Error && e.message === 'busy' ? 'Spróbuj ponownie za chwilę.' : 'Nie udało się potwierdzić ceny.'
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <View style={{ gap: 4 }}>
      {!!message && <Txt style={{ color: Colors.text, fontSize: 13 }}>{message}</Txt>}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        <Action id="update-tile" label={busy ? 'Sprawdzam…' : 'Sprawdź cenę paczki'} press={() => void check()} />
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
  const tiles = hasTiles ? layoutTiles(box.w / scale, box.h / scale, tileW, tileH, plank ? '1/3' : 'brak') : [];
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

function lookLabel(look: FinishProduct['look']): string {
  if (look === 'marmur') return 'efekt marmuru';
  if (look === 'beton') return 'efekt betonu';
  if (look === 'kamien') return 'efekt kamienia';
  if (look === 'drewno') return 'efekt drewna';
  if (look === 'cegielka') return 'cegiełka';
  if (look === 'mozaika') return 'mozaika';
  return 'gładka';
}

function surfaceLabel(surface: FinishProduct['surface']): string {
  if (surface === 'polysk') return 'połysk';
  if (surface === 'inna') return 'inne wykończenie';
  if (surface === 'satyna') return 'satyna / półpoler';
  if (surface === 'struktura') return 'struktura';
  return 'mat';
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity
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
