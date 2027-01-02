import { finishDescription } from '@/features/room-designer/finish-properties';
import React, { useState } from 'react';
import { View, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import Svg, { Rect, Path } from 'react-native-svg';
import { Feather } from '@expo/vector-icons';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import type { RoomDesign, WallId, WallTileZone } from '@/types/room-designer';
import { filterFinishCatalog, saleUnit } from '@/features/room-designer/finish-catalog';
import { formatPlNumber, formatPln, formatPlDate } from '@/features/room-designer/room-cost';
import { storeLabel, asFinish } from '@/features/room-designer/store-finishes';
import { quantityOnSurfaces, finishAreas } from '@/features/room-designer/surface-measure';
import {
  tiledSides,
  zoneSettings,
  zoneArea,
  zoneTotals,
  zoneFits,
  zonePaint,
} from '@/features/room-designer/wall-zones';
import { shapedWallLength } from '@/features/room-designer/room-shape';
import { wallDrawing } from '@/features/room-designer/wall-drawing';
import { matchesTerms, productTerms, searchTerms } from '@/features/room-designer/search';
import { parseDecimal } from '@/features/room-designer/products';
import type { EditorAction } from '@/features/room-designer/reducer';
import { Picture, Action } from './ShopSearch';

type Wall = WallId | 'all';
type Props = { design: RoomDesign; wall: Wall; dispatch: (a: EditorAction) => void };
const cm = (meters: number) => String(Math.round(meters * 1000) / 10).replace('.', ',');
const area = (value: number) => formatPlNumber(value) + ' m²';
const keyFor = (z: WallTileZone) => [z.bottomM, z.topM, z.startM, z.endM].join('/');
const rangeText = (z: WallTileZone, h: number) =>
  z.bottomM === 0 && (z.topM ?? h) >= h && z.startM == null
    ? 'Cała ściana'
    : cm(z.bottomM) + '–' + cm(z.topM ?? h) + ' cm' + (z.startM != null ? ' · fragment' : '');
function Input({ id, label, value, set }: { id: string; label: string; value: string; set: (v: string) => void }) {
  return (
    <View style={{ flex: 1, minWidth: 90, gap: 5 }}>
      <Txt style={s.small}>{label}</Txt>
      <TextInput
        testID={'zone-' + id}
        accessibilityLabel={label}
        value={value}
        style={s.field}
        keyboardType="decimal-pad"
        maxLength={8}
        onChangeText={set}
      />
    </View>
  );
}

export function Elevation({ d, side, z, grid=true }: { d: RoomDesign; side: WallId; z: WallTileZone; grid?: boolean }) {
  const drawing = wallDrawing(d, side, z);
  return (
    <View style={{ gap: 5 }}>
      <Svg width="100%" height={128} viewBox={drawing.viewBox}>
        {drawing.shapes.map((r, i) => (
          <Rect key={'area' + i} {...r} />
        ))}
        {grid && !!drawing.grid && (
          <Path d={drawing.grid} stroke={drawing.grout} opacity={0.55} strokeWidth={1} fill="none" />
        )}
        {drawing.holes.map((r, i) => (
          <Rect key={'opening' + i} {...r} />
        ))}
      </Svg>
      <Txt style={[s.small, { textAlign: 'center' }]}>{drawing.caption}</Txt>
    </View>
  );
}

function CustomRange({
  design: d,
  wall,
  sides,
  zone,
  onSet,
}: {
  design: RoomDesign;
  wall: Wall;
  sides: WallId[];
  zone: WallTileZone;
  onSet: (z: WallTileZone) => void;
}) {
  const side = sides[0],
    w = shapedWallLength(d, side);
  const [from, setFrom] = useState(cm(zone.bottomM));
  const [to, setTo] = useState(cm(zone.topM ?? d.heightM));
  const [partial, select] = useState(wall !== 'all' && zone.startM != null);
  const [left, setLeft] = useState(cm(zone.startM ?? 0));
  const [right, setRight] = useState(cm(zone.endM ?? w));
  const read = (raw: string) => {
    const n = parseDecimal(raw, 0, 10000);
    return n == null ? NaN : n / 100;
  };
  const proposed: WallTileZone = {
    bottomM: read(from),
    topM: read(to),
    paintId: zone.paintId,
    ...(partial ? { startM: read(left), endM: read(right) } : {}),
  };
  const heightOK = proposed.bottomM < proposed.topM! && proposed.topM! <= d.heightM + 1e-8;
  const valid = sides.every((s) => zoneFits(d, s, proposed));
  const sums = valid ? zoneTotals(d, sides, proposed) : undefined;
  const error = !heightOK
    ? 'Wpisz rosnące wysokości od 0 do ' + cm(d.heightM) + ' cm.'
    : !valid
      ? 'Wpisz początek i koniec od 0 do ' + cm(w) + ' cm.'
      : !sums || sums.tiles <= 1e-8
        ? 'W tym zakresie jest tylko otwór. Zmień zakres płytek.'
        : '';
  return (
    <View style={{ gap: 9 }}>
      <Txt w="semibold" style={s.label}>
        Wysokość od podłogi
      </Txt>
      <View style={s.row}>
        <Input id="bottom" label="Dół (cm)" value={from} set={setFrom} />
        <Input id="top" label="Góra (cm)" value={to} set={setTo} />
      </View>
      {wall !== 'all' && (
        <>
          <View style={s.row}>
            <Action id="zone-width" label="Cała szerokość" active={!partial} press={() => select(false)} />
            <Action id="zone-span" label="Fragment" active={partial} press={() => select(true)} />
          </View>
          {partial && (
            <>
              <Txt style={s.small}>
                Na najdłuższym odcinku ściany. Mierz{' '}
                {wall === 'north' || wall === 'south' ? 'od lewej strony planu' : 'od góry planu'} do {cm(w)} cm.
              </Txt>
              <View style={s.row}>
                <Input id="left" label="Początek (cm)" value={left} set={setLeft} />
                <Input id="right" label="Koniec (cm)" value={right} set={setRight} />
              </View>
            </>
          )}
        </>
      )}
      {!!error ? (
        <Txt testID="zone-error" accessibilityLiveRegion="polite" style={s.error}>
          {error}
        </Txt>
      ) : (
        <>
          {wall !== 'all' && <Elevation d={d} side={side} z={proposed} />}
          <Txt style={s.small}>
            Po zmianie · płytki {area(sums!.tiles)} · farba {area(sums!.paint)}
          </Txt>
          <Action active id="zone-apply" label="Zastosuj zakres" press={() => onSet(proposed)} />
        </>
      )}
    </View>
  );
}
function PaintPicker({
  design,
  sideList,
  selected,
  onPick,
}: {
  design: RoomDesign;
  sideList: WallId[];
  selected?: string;
  onPick: (id?: string) => void;
}) {
  const [query, search] = useState('');
  const [limit, show] = useState(5);
  const local = (design.tiles ?? []).flatMap((t) => {
    const p = asFinish(t);
    return p?.wallFinish === 'paint' && matchesTerms(productTerms(t.name), searchTerms(query)) ? [p] : [];
  });
  const paints = [
    ...local,
    ...filterFinishCatalog({ category: 'farby', appliesTo: 'wall', roomType: design.roomType, query }),
  ];
  const m2 = zoneTotals(design, sideList).paint;
  const usage = finishAreas(design);
  const choices = paints.map((p) => {
    const existing = usage.find((group) => group.product?.id === p.id);
    // Compare total cans in the room. Include sides painted with the same product once.
    const extra = sideList.reduce((n, w) => n + (existing?.sides.includes(w) ? 0 : zoneArea(design, w).paint), 0);
    const qty = quantityOnSurfaces(design, p, (existing?.wall ?? 0) + (existing?.ceiling ?? 0) + extra, sideList);
    return { p, qty };
  });
  return (
    <View style={{ gap: 9 }}>
      <Txt w="semibold" style={s.label}>
        Farba na {area(m2)}
      </Txt>
      <TextInput
        testID="zone-paint-query"
        placeholder="Nazwa, kolor lub sklep"
        placeholderTextColor={C.textMuted}
        accessibilityLabel="Wyszukaj farbę do reszty ściany"
        autoCorrect={false}
        style={s.field}
        value={query}
        onChangeText={(v) => {
          search(v);
          show(5);
        }}
      />
      <Txt style={s.small}>Całe puszki w pokoju, z zapasem. Ta sama farba na kilku ścianach jest liczona razem.</Txt>
      {!choices.length && <Txt style={s.small}>Nie znaleziono farby. Spróbuj krótszej nazwy.</Txt>}
      {choices.slice(0, limit).map(({ p, qty }) => (
        <TouchableOpacity
          key={p.id}
          accessibilityRole="button"
          accessibilityState={{ selected: p.id === selected }}
          testID={'zone-paint-' + p.id}
          onPress={() => onPick(p.id)}
          style={[s.choice, p.id === selected && { borderColor: C.primary, backgroundColor: C.primaryBg }]}
        >
          <Picture uri={p.image} fallback={<View style={[s.color, { backgroundColor: p.color }]} />} />
          <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
            <Txt w="semibold" style={s.label}>
              {p.namePl}
            </Txt>
            <Txt style={s.small}>
              {storeLabel(p.sourceUrl) ?? 'Własna farba'}
              {finishDescription(p) ? ' · ' + finishDescription(p) : ''}
              {design.priceOverrides?.[p.id] != null
                ? ' · Twoja cena'
                : p.fetchedAt
                  ? ' · ' + formatPlDate(p.fetchedAt)
                  : ''}
            </Txt>
            <Txt w="semibold" style={{ color: C.primaryDark, fontSize: 13 }}>
              {qty.packages} {saleUnit(p)} · {qty.totalPLN == null ? 'Brak ceny' : formatPln(qty.totalPLN)}
            </Txt>
          </View>
        </TouchableOpacity>
      ))}
      {limit < choices.length && <Action label="Pokaż więcej farb" press={() => show(limit + 5)} />}
      <Action label="Pozostaw bez wybranej farby" press={() => onPick()} />
    </View>
  );
}

export function WallZonePanel({ design: d, wall, dispatch }: Props) {
  const [page, setPage] = useState<'closed' | 'range' | 'custom' | 'paint'>('closed');
  const sides = tiledSides(d, wall);
  if (!sides.length) return null;
  const z = zoneSettings(d, sides[0]);
  const mixed = sides.some((w) => keyFor(zoneSettings(d, w)) !== keyFor(z));
  const clipped = sides.some((w) => !zoneFits(d, w, zoneSettings(d, w)));
  const sum = zoneTotals(d, sides);
  const remain = sides.filter((w) => zoneArea(d, w).paint > 1e-8);
  const paints = remain.map((w) => zonePaint(d, zoneSettings(d, w).paintId));
  const paint = paints[0];
  const mixedPaint = paints.some((p) => p?.id !== paint?.id);
  const selected = paint && !mixedPaint ? finishAreas(d).find((g) => g.product?.id === paint.id) : undefined;
  const qty = paint && selected ? quantityOnSurfaces(d, paint, selected.wall + (selected.ceiling ?? 0), selected.sides) : undefined;
  const opened = page !== 'closed';
  const set = (zone: WallTileZone) => {
    dispatch({ type: 'setWallZone', wall, zone });
    setPage('range');
  };
  const presets = [
    { label: 'Do sufitu', id: 'full', zone: { bottomM: 0 } },
    { label: 'Do 120 cm', id: 'low', zone: { bottomM: 0, topM: 1.2 } },
    { label: 'Do 180 cm', id: 'tall', zone: { bottomM: 0, topM: 1.8 } },
    { label: 'Nad blatem 90–150 cm', id: 'counter', zone: { bottomM: 0.9, topM: 1.5 } },
  ];
  return (
    <View style={[s.panel, opened && { borderColor: C.primaryLight }]}>
      <TouchableOpacity
        testID="zone-toggle"
        accessibilityRole="button"
        accessibilityState={{ expanded: opened }}
        onPress={() => setPage(opened ? 'closed' : 'range')}
        style={{ flexDirection: 'row', gap: 10, alignItems: 'center', minHeight: 45 }}
      >
        <Feather name="layers" size={18} color={C.primary} />
        <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
          <Txt w="semibold" style={s.label}>
            Zasięg płytek
          </Txt>
          <Txt style={s.small}>
            {mixed ? 'Różne zakresy' : rangeText(z, d.heightM)} · {area(sum.tiles)}
          </Txt>
        </View>
        <Feather name={opened ? 'chevron-up' : 'chevron-down'} size={18} color={C.primary} />
      </TouchableOpacity>
      {clipped && <Txt style={s.error}>Po zmianie wymiarów przycięto zakres do ściany. Sprawdź ustawienia.</Txt>}
      {!opened && remain.length > 0 && (
        <Txt style={s.small}>
          Farba · {area(sum.paint)} ·{' '}
          {paints.some((p) => !p) ? 'uzupełnij wybór' : mixedPaint ? 'kilka farb' : paint?.namePl}
        </Txt>
      )}
      {opened && (
        <>
          {wall === 'all' && (
            <Txt style={s.small}>
              Zmiany dotyczą ścian z płytkami ({sides.length}). Wybierz stronę, aby ustawić szerokość i zobaczyć
              rysunek.
            </Txt>
          )}
          {page === 'custom' ? (
            <CustomRange key={keyFor(z)} design={d} wall={wall} sides={sides} zone={z} onSet={set} />
          ) : page === 'paint' && remain.length ? (
            <PaintPicker
              design={d}
              sideList={remain}
              selected={mixedPaint ? undefined : paint?.id}
              onPick={(materialId) => {
                dispatch({ type: 'setZonePaint', wall, materialId });
                setPage('range');
              }}
            />
          ) : (
            <>
              <View style={s.row}>
                {presets
                  .filter(
                    (item) =>
                      sides.every((w) => zoneFits(d, w, item.zone)) && zoneTotals(d, sides, item.zone).tiles > 1e-8
                  )
                  .map((item) => (
                    <Action
                      key={item.id}
                      id={'zone-' + item.id}
                      label={item.label}
                      active={!mixed && keyFor(z) === keyFor(item.zone)}
                      press={() => set(item.zone)}
                    />
                  ))}
                <Action id="zone-custom" label="Własny zakres" press={() => setPage('custom')} />
              </View>
              {wall !== 'all' && <Elevation d={d} side={wall} z={z} />}
              <View style={s.stats} testID="zone-summary">
                <Txt w="semibold" style={s.label}>
                  Płytki · {area(sum.tiles)}
                </Txt>
                <Txt w="semibold" style={s.label}>
                  Farba · {area(sum.paint)}
                </Txt>
                <Txt style={s.small}>Po odjęciu okien i drzwi, bez zapasu.</Txt>
              </View>
              {remain.length > 0 && (
                <>
                  {mixedPaint ? (
                    <Txt style={s.small}>Różne farby na wybranych ścianach.</Txt>
                  ) : paint && qty ? (
                    <View style={{ gap: 5 }}>
                      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                        <View style={[s.color, { backgroundColor: paint.color }]} />
                        <Txt w="semibold" style={[s.label, { flex: 1 }]}>
                          {paint.namePl}
                        </Txt>
                      </View>
                      <Txt testID="zone-paint-total" style={s.small}>
                        W pokoju · {qty.packages} {saleUnit(paint)} ·{' '}
                        {qty.totalPLN == null ? 'Brak ceny' : formatPln(qty.totalPLN)}
                      </Txt>
                    </View>
                  ) : (
                    <Txt style={s.small}>Pozostała część ściany czeka na wybór farby lub własną cenę w zakupach.</Txt>
                  )}
                  <Action
                    id="zone-choose"
                    label={paint ? 'Zmień farbę' : 'Dobierz farbę'}
                    active={!paint}
                    press={() => setPage('paint')}
                  />
                </>
              )}
            </>
          )}
          {(page === 'custom' || page === 'paint') && (
            <Action label="Wróć bez zmian" press={() => setPage('range')} />
          )}
        </>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  panel: {
    gap: 10,
    borderWidth: 1,
    borderRadius: 14,
    backgroundColor: C.white,
    borderColor: C.border,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  stats: { padding: 10, borderRadius: 10, gap: 4, backgroundColor: C.surfaceAlt },
  label: { fontSize: 14, lineHeight: 19, color: C.text },
  small: { fontSize: 13, lineHeight: 18, color: C.textSecondary },
  error: {
    fontSize: 13,
    lineHeight: 18,
    color: C.primaryDark,
    backgroundColor: C.warningBg,
    padding: 8,
    borderRadius: 8,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, alignItems: 'center' },
  field: {
    minHeight: 44,
    color: C.text,
    fontSize: 15,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    backgroundColor: C.background,
  },
  color: { width: 24, height: 24, borderRadius: 6, borderColor: C.border, borderWidth: 1 },
  choice: {
    flexDirection: 'row',
    gap: 9,
    alignItems: 'center',
    padding: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
  },
});
