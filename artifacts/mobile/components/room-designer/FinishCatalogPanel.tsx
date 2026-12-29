import React, { useEffect, useMemo, useState } from 'react';
import { Linking, ScrollView, TextInput, TouchableOpacity, View } from 'react-native';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';
import { SHOP_DISPLAY_NAMES } from '@/types/domain';
import {
  filterFinishCatalog,
  getFinishProduct,
  interleaveByColor,
  quantityForFinish,
  type ColorFamily,
  type FinishCategory,
  type FinishProduct,
  type FinishSurface,
} from '@/features/room-designer/finish-catalog';
import { computeRoomAreas } from '@/features/room-designer/geometry';
import { layoutTiles, tiledWallAreaM2 } from '@/features/room-designer/tile-layout';
import { formatPlDate, formatPln, formatPlNumber } from '@/features/room-designer/room-cost';
import type { RoomDesign, WallId } from '@/types/room-designer';

const CATEGORIES: Array<{ id: FinishCategory | 'wszystkie'; label: string; targets: Array<'floor' | 'wall'> }> = [
  { id: 'wszystkie', label: 'Wszystkie', targets: ['floor', 'wall'] },
  { id: 'plytki-podlogowe', label: 'Płytki podłogowe', targets: ['floor', 'wall'] },
  { id: 'plytki-scienne', label: 'Płytki ścienne', targets: ['wall'] },
  { id: 'podlogi', label: 'Podłogi', targets: ['floor'] },
  { id: 'farby', label: 'Farby', targets: ['wall'] },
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
];

export function FinishCatalogPanel({
  design,
  target,
  accentWall,
  compact,
  onPick,
  onAddShopping,
}: {
  design: RoomDesign;
  target: 'floor' | 'wall';
  accentWall: WallId | 'all';
  compact?: boolean;
  onPick: (product: FinishProduct) => void;
  onAddShopping: (product: FinishProduct) => void;
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<FinishCategory | 'wszystkie'>('wszystkie');
  const [colorFamily, setColorFamily] = useState<ColorFamily | 'wszystkie'>('wszystkie');
  const [surface, setSurface] = useState<FinishSurface | 'wszystkie'>('wszystkie');
  const [format, setFormat] = useState('wszystkie');
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(
    target === 'floor' ? design.floorMaterialId ?? null : design.wallMaterialId ?? null
  );
  useEffect(() => {
    setSelectedId(target === 'floor' ? design.floorMaterialId ?? null : design.wallMaterialId ?? null);
  }, [target, design.floorMaterialId, design.wallMaterialId]);

  useEffect(() => {
    setExpanded(false);
  }, [target, query, category, colorFamily, surface, format, maxPrice]);

  const formats = useMemo(
    () => ['wszystkie', ...Array.from(new Set(filterFinishCatalog({ appliesTo: target }).map((item) => item.formatLabel)))],
    [target]
  );
  const items = interleaveByColor(filterFinishCatalog({
    query,
    category,
    colorFamily,
    surface,
    format,
    maxPricePerM2: maxPrice,
    appliesTo: target,
  }));
  const previewCount = compact ? 4 : 6;
  const visibleItems = expanded ? items : items.slice(0, previewCount);
  const selected = getFinishProduct(selectedId ?? undefined);
  const areas = computeRoomAreas(design);
  const area = target === 'floor' ? areas.floorM2 : selected?.wallFinish === 'tiles' ? tiledWallAreaM2(design, areas.netWallM2) : areas.netWallM2;
  const qty = selected ? quantityForFinish(selected, area, design.priceOverrides?.[selected.id]) : null;
  const activeFilters =
    (category !== 'wszystkie' ? 1 : 0) +
    (colorFamily !== 'wszystkie' ? 1 : 0) +
    (surface !== 'wszystkie' ? 1 : 0) +
    (format !== 'wszystkie' ? 1 : 0) +
    (maxPrice != null ? 1 : 0);
  const showFilters = filtersOpen;
  const clearFilters = () => {
    setQuery('');
    setCategory('wszystkie');
    setColorFamily('wszystkie');
    setSurface('wszystkie');
    setFormat('wszystkie');
    setMaxPrice(undefined);
  };

  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Szukaj materiału"
          placeholderTextColor={Colors.textMuted}
          style={{ flex: 1, borderWidth: 1, borderColor: Colors.border, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8, color: Colors.text, backgroundColor: Colors.surface }}
        />
        <TouchableOpacity
            onPress={() => setFiltersOpen((value) => !value)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: filtersOpen || activeFilters > 0 ? Colors.primary : Colors.border, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8, backgroundColor: Colors.surface }}
          >
            <Txt w="semibold" style={{ fontSize: 12, color: Colors.text }}>Filtry</Txt>
            {activeFilters > 0 && (
              <View style={{ minWidth: 18, height: 18, borderRadius: 9, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}>
                <Txt w="semibold" style={{ fontSize: 10, color: '#fff' }}>{activeFilters}</Txt>
              </View>
            )}
          </TouchableOpacity>
      </View>
      {showFilters && (
        <View style={{ gap: 8 }}>
          <FilterGroup label="Rodzaj">
            {CATEGORIES.filter((entry) => entry.targets.includes(target)).map((entry) => (
              <Chip key={entry.id} label={entry.label} active={category === entry.id} onPress={() => setCategory(entry.id)} />
            ))}
          </FilterGroup>
          <FilterGroup label="Kolor">
            {COLORS.map((entry) => (
              <Chip key={entry.id} label={entry.label} active={colorFamily === entry.id} onPress={() => setColorFamily(entry.id)} />
            ))}
          </FilterGroup>
          <FilterGroup label="Powierzchnia">
            {SURFACES.map((entry) => (
              <Chip key={entry.id} label={entry.label} active={surface === entry.id} onPress={() => setSurface(entry.id)} />
            ))}
          </FilterGroup>
          <FilterGroup label="Format">
            {formats.map((entry) => (
              <Chip key={entry} label={entry === 'wszystkie' ? 'Każdy format' : entry} active={format === entry} onPress={() => setFormat(entry)} />
            ))}
          </FilterGroup>
          <FilterGroup label="Cena">
            <Chip label="Dowolna cena" active={maxPrice == null} onPress={() => setMaxPrice(undefined)} />
            <Chip label="Do 60 zł/m²" active={maxPrice === 60} onPress={() => setMaxPrice(60)} />
            <Chip label="Do 90 zł/m²" active={maxPrice === 90} onPress={() => setMaxPrice(90)} />
          </FilterGroup>
        </View>
      )}
      <Txt style={{ fontSize: 12, color: Colors.textSecondary }}>Znaleziono {items.length}</Txt>
      {items.length === 0 ? (
        <View style={{ gap: 8, paddingVertical: 8 }}>
          <Txt style={{ fontSize: 13, color: Colors.text }}>Brak materiałów dla tych filtrów.</Txt>
          <TouchableOpacity onPress={clearFilters} style={{ alignSelf: 'flex-start', backgroundColor: Colors.primary, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 }}>
            <Txt w="semibold" style={{ fontSize: 12, color: '#fff' }}>Wyczyść filtry</Txt>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {visibleItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              onPress={() => {
                setSelectedId(item.id);
                onPick(item);
              }}
              style={{ width: compact ? '47%' : '31%', borderRadius: 12, borderWidth: 1, borderColor: selectedId === item.id ? Colors.primary : Colors.border, backgroundColor: Colors.surface, padding: 8 }}
            >
              <PatternThumb product={item} />
              <Txt w="semibold" style={{ fontSize: 11, color: Colors.text }} numberOfLines={2}>{item.namePl}</Txt>
              <Txt style={{ fontSize: 10, color: Colors.textMuted }}>{item.formatLabel} · {surfaceLabel(item.surface)}</Txt>
              <Txt style={{ fontSize: 11, color: Colors.text }}>
                {item.pricePerM2 != null ? `${formatPln(item.pricePerM2)}/m²` : 'Sprawdź cenę'}
              </Txt>
            </TouchableOpacity>
          ))}
        </View>
      )}
      {items.length > previewCount && (
        <TouchableOpacity onPress={() => setExpanded((value) => !value)}>
          <Txt style={{ fontSize: 12, color: Colors.primary }}>{expanded ? 'Zwiń listę' : `Zobacz wszystkie (${items.length})`}</Txt>
        </TouchableOpacity>
      )}
      {selected && qty && (
        <View style={{ borderWidth: 1, borderColor: Colors.border, borderRadius: 12, padding: 10, gap: 6, backgroundColor: Colors.surface }}>
          <Txt w="semibold" style={{ fontSize: 13, color: Colors.text }}>{selected.namePl}</Txt>
          <Txt style={{ fontSize: 12, color: Colors.textSecondary }}>
            {selected.formatLabel} · {lookLabel(selected.look)} · {surfaceLabel(selected.surface)} · {target === 'floor' ? 'podłoga' : accentWall === 'all' ? 'ściany' : 'wybrana ściana'}
          </Txt>
          <Txt style={{ fontSize: 12, color: Colors.text }}>
            {selected.priceKind === 'zweryfikowana' ? 'Cena z karty sklepu' : 'Cena orientacyjna'}: {selected.pricePerM2 != null ? `${formatPln(selected.pricePerM2)}/m²` : 'do sprawdzenia'}
          </Txt>
          <Txt style={{ fontSize: 12, color: Colors.text }}>
            Potrzeba {formatPlNumber(qty.withWasteM2)} m² z zapasem · {qty.packages} opak. · razem {qty.totalPLN != null ? formatPln(qty.totalPLN) : '—'}
          </Txt>
          <Txt style={{ fontSize: 11, color: Colors.textMuted }}>Cena sprawdzona {formatPlDate(selected.fetchedAt)}</Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {selected.shops.map((shop) => (
              <TouchableOpacity
                key={shop.shop}
                onPress={() => Linking.openURL(shop.url).catch(() => undefined)}
                style={{ borderWidth: 1, borderColor: Colors.primary, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8, backgroundColor: Colors.primaryBg }}
              >
                <Txt w="semibold" style={{ fontSize: 12, color: Colors.primaryDark }}>{SHOP_DISPLAY_NAMES[shop.shop]}</Txt>
                <Txt style={{ fontSize: 11, color: Colors.text }}>
                  {shop.pricePLN != null ? formatPln(shop.pricePLN) : 'sprawdź cenę'}
                </Txt>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity onPress={() => onAddShopping(selected)} style={{ alignSelf: 'flex-start', backgroundColor: Colors.primary, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 }}>
            <Txt w="semibold" style={{ fontSize: 12, color: '#fff' }}>Dodaj lub zaktualizuj na liście zakupów</Txt>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 4 }}>
      <Txt w="semibold" style={{ fontSize: 11, color: Colors.textSecondary }}>{label}</Txt>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {children}
      </ScrollView>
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
        if (next.w > 0 && next.h > 0 && (Math.abs(next.w - box.w) > 0.5 || Math.abs(next.h - box.h) > 0.5)) setBox(next);
      }}
      style={{ height: 56, borderRadius: 8, backgroundColor: hasTiles ? '#CBD5E1' : product.color, marginBottom: 6, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden' }}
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
  if (surface === 'struktura') return 'struktura';
  return 'mat';
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: active ? Colors.primary : Colors.surface, borderWidth: 1, borderColor: active ? Colors.primary : Colors.border }}
    >
      <Txt style={{ fontSize: 11, color: active ? '#fff' : Colors.text }}>{label}</Txt>
    </TouchableOpacity>
  );
}
