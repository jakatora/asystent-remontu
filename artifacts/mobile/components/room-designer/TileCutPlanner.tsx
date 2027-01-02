import React, { useMemo, useState } from 'react';
import { Modal, ScrollView, TextInput, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';
import type { RoomDesign, WallId, TileDirection, TileOffset, TileGrid } from '@/types/room-designer';
import type { EditorAction } from '@/features/room-designer/reducer';
import { clinkerCard, clinkerEligible } from '@/features/room-designer/clinker';
import { fixedJointNote } from '@/features/room-designer/gypsum';
import { resolveFloorMaterial, resolveWallMaterial } from '@/features/room-designer/finish-catalog';
import { WALL_IDS, WALL_LABELS_PL } from '@/features/room-designer/walls';
import { DEFAULT_DEPTH_MM, groutKg, groutOffers, labelRate } from '@/features/room-designer/grout';
import { GROUT, INITIAL_GRID } from '@/features/room-designer/tile-layout';
import {
  cutPlan,
  cutDrawing,
  panelCaption,
  layoutLabel,
  palette,
  rectangleLabel,
  type CutSurface,
} from '@/features/room-designer/tile-cuts';
import { Action } from './ShopSearch';
import { SelectedTileSet } from './SelectedTileSet';

type Props = {
  design: RoomDesign;
  target: 'floor' | 'wall';
  wall: WallId | 'all';
  dispatch: (a: EditorAction) => void;
};
const row = { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8 };
const wrap = { ...row, flexWrap: 'wrap' as const };
const body = { fontSize: 13, lineHeight: 18, color: Colors.textSecondary };
const title = { fontSize: 15, lineHeight: 20, color: Colors.text };
const mmLabel = (n: number) => String(Math.round(n * 1000) / 10).replace('.', ',') + '\u00a0cm';

function SizeControl({
  depth = false,
  grid,
  edit,
}: {
  depth?: boolean;
  grid: TileGrid;
  edit: (c: Partial<TileGrid>) => void;
}) {
  const value = depth ? (grid.depthMm ?? DEFAULT_DEPTH_MM) : grid.jointMm;
  const unit = depth ? 0.5 : 1;
  const label = depth ? 'Głębokość' : 'Szerokość';
  const part = depth ? 'głębokość' : 'szerokość';
  return (
    <View style={{ ...wrap, justifyContent: 'space-between' }}>
      <Txt w="semibold" style={title}>
        {label}
      </Txt>
      <View style={row}>
        {[-1, 1].map((n) => {
          const next = value + n * unit;
          const disabled = next < (depth ? 0.5 : 0) || next > (depth ? 30 : 12);
          return (
            <React.Fragment key={n}>
              {n === 1 && (
                <Txt
                  testID={depth ? 'cut-depth' : 'cut-joint'}
                  w="bold"
                  style={{ ...title, textAlign: 'center', minWidth: 62 }}
                >
                  {String(value).replace('.', ',')} mm
                </Txt>
              )}
              <TouchableOpacity
                testID={(depth ? 'depth-' : 'cut-') + (n > 0 ? 'more' : 'less')}
                accessibilityRole="button"
                accessibilityLabel={(n > 0 ? 'Zwiększ ' : 'Zmniejsz ') + part + ' fugi'}
                disabled={disabled}
                style={{
                  padding: 11,
                  borderRadius: 10,
                  backgroundColor: Colors.primaryBg,
                  opacity: disabled ? 0.45 : 1,
                }}
                onPress={() => edit(depth ? { depthMm: next } : { jointMm: next })}
              >
                <Feather name={n > 0 ? 'plus' : 'minus'} size={20} color={Colors.primary} />
              </TouchableOpacity>
            </React.Fragment>
          );
        })}
      </View>
    </View>
  );
}

export function TileCutPlanner(props: Props) {
  const { design, target, wall } = props;
  const [visible, open] = useState(false);
  const floor = target === 'floor';
  const sides: CutSurface[] = floor
    ? resolveFloorMaterial(design)?.floorFinish === 'tiles'
      ? ['floor']
      : []
    : WALL_IDS.filter((w) => resolveWallMaterial(design, w)?.wallFinish === 'tiles');
  if (!sides.length || (!floor && wall !== 'all' && !sides.includes(wall))) {
    return <SelectedTileSet design={design} dispatch={props.dispatch} />;
  }
  const initial = !floor && wall !== 'all' ? wall : sides[0];
  const product = initial === 'floor' ? resolveFloorMaterial(design) : resolveWallMaterial(design, initial);
  const mosaic = product?.look === 'mozaika';
  return (
    <>
      {product && <SelectedTileSet product={product} design={design} dispatch={props.dispatch} />}
      <TouchableOpacity
        testID="open-cut-plan"
        accessibilityRole="button"
        onPress={() => open(true)}
        style={{ ...row, padding: 12, borderRadius: 14, backgroundColor: Colors.primaryBg, gap: 12 }}
      >
        <Feather name="grid" color={Colors.primary} size={22} />
        <View style={{ flex: 1, gap: 2 }}>
          <Txt w="bold" style={title}>
            Układ i docinki płytek
          </Txt>
          <Txt style={body}>
            {fixedJointNote(product) || (floor ? design.floorTileGrid : design.wallTileGrid)
              ? layoutLabel(design, initial)
              : mosaic
                ? 'Arkusze mozaiki · uzupełnij zużycie fugi'
                : 'Sprawdź szerokość docinek i ustaw fugę'}
          </Txt>
        </View>
        <Feather name="chevron-right" color={Colors.primary} size={20} />
      </TouchableOpacity>
      {visible && <Planner {...props} initial={initial} sides={sides} close={() => open(false)} />}
    </>
  );
}

function Planner({
  design,
  target,
  dispatch,
  initial,
  sides,
  close,
}: Props & {
  initial: CutSurface;
  sides: CutSurface[];
  close: () => void;
}) {
  const safe = useSafeAreaInsets();
  const scroll = React.useRef<ScrollView>(null);
  const { height, width } = useWindowDimensions();
  const floor = target === 'floor';
  const [side, select] = useState(initial);
  const [segment, choose] = useState(0);
  const [focus, highlight] = useState<string>();
  const [direction, turn] = useState<TileDirection>(
    (floor ? design.floorTileDirection : design.wallTileDirection) ?? 'wzdluz'
  );
  const [offset, shift] = useState<TileOffset>(
    (floor ? design.floorTileOffset : design.wallTileOffset) ?? 'brak'
  );
  const [grid, update] = useState<TileGrid>(
    (floor ? design.floorTileGrid : design.wallTileGrid) ?? INITIAL_GRID
  );
  const [plan, alternative] = useMemo(() => {
    const preview = (settings: TileGrid) =>
      cutPlan(
        {
          ...design,
          ...(floor
            ? { floorTileDirection: direction, floorTileOffset: offset, floorTileGrid: settings }
            : { wallTileDirection: direction, wallTileOffset: offset, wallTileGrid: settings }),
        },
        side
      );
    const current = preview(grid);
    // Compare the narrowest rectangular cut only. A window notch or a
    // missing area is not a valid alternative to a simple straight cut.
    const other = current?.skinny ? preview({ ...grid, centered: !grid.centered }) : undefined;
    return [current, other] as const;
  }, [design, side, floor, direction, offset, grid]);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const clinker = clinkerCard(plan?.product);
  const automatic = clinker && clinkerEligible({ ...design, wallTileGrid: grid }, plan?.product);
  const fixedJoint = fixedJointNote(plan?.product);
  const mosaicId = plan?.product.look === 'mozaika' ? plan.product.id : undefined;
  const raw = mosaicId
    ? (inputs[mosaicId] ?? String(grid.mosaicRates?.[mosaicId] ?? '').replace('.', ','))
    : '';
  const rate = labelRate(raw);
  const invalid = Object.values(inputs).some((v) => v.trim() && !labelRate(v));
  const panel = plan?.panels[segment];
  const drawing = useMemo(() => panel && cutDrawing(panel, focus), [panel, focus]);
  const edit = (changes: Partial<TileGrid>) => {
    highlight(undefined);
    update({ ...grid, ...changes });
  };
  const small = width < 375;
  const pad = small ? 12 : 18;
  const contentW = Math.min(width - 16, 680) - pad * 2;
  const save = () => {
    if (invalid) return;
    const rates = { ...grid.mosaicRates };
    for (const [id, value] of Object.entries(inputs)) {
      const n = labelRate(value);
      if (n) rates[id] = n;
      else delete rates[id];
    }
    const next = Object.keys(inputs).length
      ? { ...grid, mosaicRates: Object.keys(rates).length ? rates : undefined }
      : grid;
    dispatch({ type: 'setTileLayout', target, grid: next, direction, offset });
    close();
  };
  return (
    <Modal visible transparent animationType="fade" onRequestClose={close}>
      <View
        style={{
          flex: 1,
          paddingTop: Math.max(safe.top, 14),
          paddingBottom: Math.max(safe.bottom, 14),
          paddingHorizontal: 8,
          backgroundColor: 'rgba(15,23,42,0.54)',
          alignItems: 'center',
        }}
      >
        <View
          style={{
            flex: 1,
            maxWidth: 680,
            width: '100%',
            borderRadius: 20,
            backgroundColor: '#fff',
            overflow: 'hidden',
          }}
          testID="cut-editor"
        >
          <View
            style={{
              ...row,
              paddingHorizontal: pad,
              paddingVertical: 8,
              borderBottomWidth: 1,
              borderColor: '#E2E8F0',
            }}
          >
            <View style={{ flex: 1 }}>
              <Txt w="bold" style={{ ...title, fontSize: 18, lineHeight: 24 }}>
                {floor ? 'Podłoga' : 'Ściany'} · docinki
              </Txt>
              <Txt style={body} numberOfLines={2}>
                {plan?.product.namePl}
              </Txt>
            </View>
            <TouchableOpacity
              testID="cut-close"
              accessibilityRole="button"
              accessibilityLabel="Anuluj zmiany"
              onPress={close}
              style={{ padding: 11 }}
            >
              <Feather name="x" size={22} color={Colors.text} />
            </TouchableOpacity>
          </View>
          <ScrollView
            ref={scroll}
            testID="cut-scroll"
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets
            style={{ flex: 1 }}
            contentContainerStyle={{ padding: pad, gap: 12 }}
          >
            {sides.length > 1 && (
              <View style={wrap}>
                {sides.map(
                  (s) =>
                    s !== 'floor' && (
                      <Action
                        key={s}
                        id={'cut-side-' + s}
                        label={WALL_LABELS_PL[s]}
                        active={s === side}
                        press={() => {
                          select(s);
                          choose(0);
                          highlight(undefined);
                        }}
                      />
                    )
                )}
              </View>
            )}
            {!plan ? (
              <Txt style={body}>Brak powierzchni do rozrysowania. Sprawdź zakres płytek.</Txt>
            ) : (
              <>
                {!!mosaicId && (
                  <View style={{ padding: 12, borderRadius: 12, backgroundColor: '#F1F5F9', gap: 6 }}>
                    <Txt w="semibold" style={title}>
                      Fuga do mozaiki
                    </Txt>
                    <Txt style={body}>
                      Rysunek pokazuje arkusze. Wzór w 3D jest poglądowy. Uwzględnij też spoiny wewnątrz
                      arkusza.
                    </Txt>
                    <Txt style={body}>Zużycie z etykiety (kg/m²)</Txt>
                    <TextInput
                      testID="mosaic-rate"
                      value={raw}
                      onChangeText={(value) => setInputs({ ...inputs, [mosaicId]: value })}
                      accessibilityLabel="Zużycie fugi do mozaiki w kilogramach na metr kwadratowy"
                      keyboardType="decimal-pad"
                      maxLength={8}
                      placeholder="Sprawdź na opakowaniu"
                      placeholderTextColor={Colors.textMuted}
                      style={{
                        color: Colors.text,
                        padding: 10,
                        minHeight: 44,
                        borderRadius: 9,
                        borderColor: '#94A3B8',
                        borderWidth: 1,
                        backgroundColor: '#fff',
                      }}
                    />
                    <Txt
                      testID="mosaic-amount"
                      w="medium"
                      style={{ ...body, color: rate ? Colors.text : '#92400E' }}
                    >
                      {rate
                        ? String(Number(plan.net.toFixed(3))).replace('.', ',') +
                          ' m² × ' +
                          raw +
                          ' kg/m² ≈ ' +
                          (Math.ceil(plan.net * rate * 100 - 1e-8) / 100).toFixed(2).replace('.', ',') +
                          ' kg'
                        : raw.trim()
                          ? 'Podaj liczbę od 0,001 do 50 kg/m².'
                          : 'Bez tej wartości sprawdź koszt fugi w zakupach.'}
                    </Txt>
                    {!floor && (
                      <Txt style={body}>
                        Zużycie dotyczy tej mozaiki na wszystkich ścianach. Wynik powyżej dotyczy wybranej
                        ściany.
                      </Txt>
                    )}
                  </View>
                )}
                {plan.tooDense ? (
                  <Txt style={body}>
                    Ten format wymaga ponad 6000 pól siatki. Zestawienie zakupów nadal uwzględnia cały metraż.
                  </Txt>
                ) : (
                  panel &&
                  drawing && (
                    <>
                      {plan.panels.length > 1 && (
                        <View style={wrap}>
                          {plan.panels.map((_, i) => (
                            <Action
                              key={i}
                              label={'Odcinek ' + (i + 1)}
                              active={i === segment}
                              press={() => {
                                choose(i);
                                highlight(undefined);
                              }}
                            />
                          ))}
                        </View>
                      )}
                      <View
                        style={{ backgroundColor: '#F7F9FB', borderRadius: 14, padding: 10, gap: 8 }}
                        testID="cut-drawing"
                      >
                        <Txt w="semibold" style={{ ...body, textAlign: 'center', color: Colors.text }}>
                          {panelCaption(panel)}
                        </Txt>
                        <Svg
                          width="100%"
                          height={Math.max(
                            90,
                            Math.min(290, height * 0.27, ((contentW - 20) * panel.height) / panel.width)
                          )}
                          viewBox={drawing.viewBox}
                        >
                          {drawing.paths.map((p) => (
                            <Path
                              key={p.fill}
                              d={p.d}
                              fill={p.fill}
                              stroke="#475569"
                              strokeWidth={drawing.stroke}
                            />
                          ))}
                        </Svg>
                        {focus ? (
                          <TouchableOpacity
                            testID="cut-clear"
                            accessibilityRole="button"
                            onPress={() => highlight(undefined)}
                            style={{ alignItems: 'center', paddingVertical: 6 }}
                          >
                            <Txt w="bold" style={title}>
                              {focus}
                            </Txt>
                            <Txt w="semibold" style={{ ...body, color: Colors.primary }}>
                              Pokaż wszystkie pola
                            </Txt>
                          </TouchableOpacity>
                        ) : (
                          <>
                            <View style={{ ...wrap, justifyContent: 'center' }} testID="cut-counts">
                              {(['whole', 'cut', 'special'] as const).map((kind, i) => (
                                <View key={kind} style={{ ...row, gap: 5 }}>
                                  <View
                                    style={{
                                      width: 12,
                                      height: 12,
                                      borderRadius: 3,
                                      backgroundColor: palette[kind],
                                      borderWidth: 1,
                                      borderColor: '#64748B',
                                    }}
                                  />
                                  <Txt style={{ ...body, color: Colors.text }}>
                                    {['Pełne', 'Docinki', 'Nietypowe'][i]} <Txt w="bold">{plan[kind]}</Txt>
                                  </Txt>
                                </View>
                              ))}
                            </View>
                            {!!plan.special && (
                              <Txt style={body}>
                                Fioletowe pola wymagają dopasowania przy otworach lub narożnikach.
                              </Txt>
                            )}
                          </>
                        )}
                        {plan.panels.length > 1 && (
                          <Txt style={body}>Liczby obejmują wszystkie odcinki tej ściany.</Txt>
                        )}
                      </View>
                      {plan.thinnest != null && (
                        <Txt
                          w="semibold"
                          testID="cut-min"
                          style={{ ...body, color: plan.skinny ? '#92400E' : '#166534' }}
                        >
                          {'Najwęższa docinka prostokątna ma ' +
                            mmLabel(plan.thinnest) +
                            (plan.skinny ? ' · ' + plan.skinny + ' szt. poniżej 5 cm' : '')}
                        </Txt>
                      )}
                    </>
                  )
                )}
                <View style={wrap}>
                  {alternative?.thinnest &&
                    plan.thinnest &&
                    alternative.thinnest > plan.thinnest + 0.0009 &&
                    alternative.special <= plan.special && (
                      <Txt style={body} testID="cut-suggestion">
                        {grid.centered ? 'Od krawędzi' : 'Od środka'} najwęższa docinka miałaby{' '}
                        {mmLabel(alternative.thinnest)}.
                      </Txt>
                    )}
                  {[false, true].map((c) => (
                    <Action
                      key={String(c)}
                      label={c ? 'Od środka' : 'Od krawędzi'}
                      id={c ? 'cut-center' : 'cut-edge'}
                      active={grid.centered === c}
                      press={() => edit({ centered: c })}
                    />
                  ))}
                </View>
                <View style={wrap}>
                  {plan.width !== plan.height && (
                    <Action
                      label="Obróć o 90°"
                      id="cut-rotate"
                      press={() => {
                        turn(direction === 'wzdluz' ? 'wpoprzek' : 'wzdluz');
                        highlight(undefined);
                      }}
                    />
                  )}
                  <Txt w="semibold" style={title}>
                    {rectangleLabel(plan.width, plan.height)}
                  </Txt>
                </View>
                <View style={wrap}>
                  <Txt w="semibold" style={{ ...body, ...(width < 375 ? { width: '100%' as const } : {}) }}>
                    Przesunięcie rzędów
                  </Txt>
                  {(['brak', '1/2', '1/3'] as const).map((v, i) => (
                    <Action
                      key={v}
                      label={['Brak', 'O ½', 'O ⅓'][i]}
                      id={'cut-offset-' + i}
                      active={offset === v}
                      press={() => {
                        shift(v);
                        highlight(undefined);
                      }}
                    />
                  ))}
                </View>
                <View style={{ height: 1, backgroundColor: '#E2E8F0' }} />
                {fixedJoint ? (
                  <Txt style={body} testID="cut-fixed-joint">
                    {fixedJoint}
                  </Txt>
                ) : (
                  <>
                    <Txt w="bold" style={{ ...title, fontSize: 17 }}>
                      {mosaicId ? 'Fuga między arkuszami' : 'Fuga'}
                    </Txt>
                    {!!mosaicId && (
                      <Txt style={body}>
                        Odstęp zmienia układ arkuszy. Do obliczeń służy zużycie z etykiety.
                      </Txt>
                    )}
                    {clinker && (
                      <>
                        <Txt style={body}>
                          Klinkier · grubość płytki {String(clinker.thicknessMm).replace('.', ',')} mm.
                          Dobierz spoinę według zaleceń producenta. Ustawienie dotyczy wszystkich ścian z
                          fugą.
                        </Txt>
                        <Action
                          id="cut-clinker"
                          label="Przykład · 8 × 5 mm"
                          active={grid.jointMm === 8 && grid.depthMm === 5}
                          press={() => edit({ jointMm: 8, depthMm: 5 })}
                        />
                      </>
                    )}
                    <SizeControl grid={grid} edit={edit} />
                    {grid.jointMm || mosaicId ? (
                      <>
                        {!mosaicId && (
                          <>
                            <SizeControl depth grid={grid} edit={edit} />
                            <Txt style={body}>
                              Głębokość do wyceny jest przykładowa. Ustaw ją zgodnie z projektem.
                            </Txt>
                          </>
                        )}
                        <View style={wrap}>
                          {(Object.keys(GROUT) as TileGrid['grout'][]).map((g) => (
                            <TouchableOpacity
                              testID={'cut-grout-' + g}
                              key={g}
                              accessibilityRole="button"
                              accessibilityState={{ selected: g === grid.grout }}
                              onPress={() => edit({ grout: g })}
                              style={{
                                ...row,
                                borderRadius: 12,
                                width: width < 470 ? '48%' : undefined,
                                paddingHorizontal: 8,
                                paddingVertical: 11,
                                borderWidth: 1.5,
                                borderColor: g === grid.grout ? Colors.primary : '#CBD5E1',
                              }}
                            >
                              <View
                                style={{
                                  borderRadius: 10,
                                  width: 17,
                                  height: 17,
                                  backgroundColor: GROUT[g].color,
                                  borderWidth: 1,
                                  borderColor: '#94A3B8',
                                }}
                              />
                              <Txt w="semibold" style={{ ...body, flexShrink: 1, color: Colors.text }}>
                                {GROUT[g].label}
                              </Txt>
                            </TouchableOpacity>
                          ))}
                        </View>
                        <View
                          style={{ padding: 12, borderRadius: 12, backgroundColor: '#F1F5F9', gap: 4 }}
                          testID="cut-grout-product"
                        >
                          <Txt w="semibold" style={title}>
                            {clinker
                              ? automatic
                                ? 'Atlas · opakowania 2 i 5 kg'
                                : 'Montaż według stawki za m²'
                              : groutOffers[grid.grout].name}
                          </Txt>
                          <Txt style={body}>
                            {clinker ? (
                              automatic ? (
                                'Na tej ścianie ok. ' +
                                String(
                                  Math.ceil(groutKg(plan.net, plan.width, plan.height, grid) * 100) / 100
                                ).replace('.', ',') +
                                ' kg. Koszyk dobiera opakowania dla całej powierzchni klinkieru w tym kolorze. Sprawdź efekt na próbce.'
                              ) : (grid.depthMm ?? DEFAULT_DEPTH_MM) > clinker.thicknessMm ? (
                                'Sprawdź głębokość spoiny dla tej płytki. Przekracza zakres automatycznej wyceny.'
                              ) : (
                                'Sprawdź własną stawkę i produkty zapisane w kosztorysie.'
                              )
                            ) : mosaicId ? (
                              'Zakupy sumują wpisane zużycie według koloru i zaokrąglają do pełnych paczek.'
                            ) : (
                              <>
                                Na tej powierzchni ok.{' '}
                                {String(
                                  Math.ceil(groutKg(plan.net, plan.width, plan.height, grid) * 100) / 100
                                ).replace('.', ',')}{' '}
                                kg. Koszyk sumuje zużycie dla tego samego koloru przed zaokrągleniem do
                                paczek.
                              </>
                            )}
                          </Txt>
                        </View>
                      </>
                    ) : (
                      <Txt style={body}>
                        {clinker
                          ? 'Bez szerokości spoiny koszt materiałów montażowych wpisujesz w zł/m².'
                          : 'Przy 0 mm rysunek pomija szerokość spoin. Koszyk przyjmuje szacunkowe zużycie 0,4 kg/m².'}
                      </Txt>
                    )}
                  </>
                )}
                {plan.groups.length > 0 && (
                  <>
                    <Txt w="bold" style={title}>
                      Docinki prostokątne
                    </Txt>
                    <Txt style={body}>Wybierz wymiar, żeby zaznaczyć pasujące pola na rysunku.</Txt>
                    <View style={wrap}>
                      {plan.groups.map((g, i) => (
                        <Action
                          key={g.label}
                          label={g.label + ' · ' + g.count + ' szt.'}
                          id={'cut-size-' + i}
                          active={focus === g.label}
                          press={() => {
                            highlight(focus === g.label ? undefined : g.label);
                            if (focus !== g.label) {
                              choose(
                                plan.panels.findIndex((p) =>
                                  p.pieces.some((piece) => piece.group === g.label)
                                )
                              );
                              scroll.current?.scrollTo({ y: 0, animated: false });
                            }
                          }}
                        />
                      ))}
                    </View>
                  </>
                )}
                <Txt style={body}>
                  Wymiary są nominalne, bez luzu obwodowego i szerokości cięcia. Koszyk nadal liczy płytki
                  według metrażu z zapasem. Po zapisaniu schemat trafi do kosztorysu PDF.
                </Txt>
              </>
            )}
          </ScrollView>
          <View
            style={{
              paddingHorizontal: pad,
              paddingVertical: 10,
              borderTopWidth: 1,
              borderColor: '#E2E8F0',
              gap: 6,
            }}
          >
            {!floor && (
              <Txt style={body}>
                Układ dotyczy wszystkich ścian z płytkami. Fuga dotyczy tylko płytek wymagających spoinowania.
              </Txt>
            )}
            {invalid && (
              <Txt style={{ ...body, color: '#92400E' }}>Popraw zużycie fugi lub wyczyść pole.</Txt>
            )}
            <TouchableOpacity
              accessibilityRole="button"
              disabled={invalid}
              testID="cut-save"
              onPress={save}
              style={{
                backgroundColor: invalid ? '#64748B' : Colors.primary,
                padding: 13,
                alignItems: 'center',
                borderRadius: 12,
              }}
            >
              <Txt w="bold" style={{ ...title, color: '#fff' }}>
                Zastosuj układ
              </Txt>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
