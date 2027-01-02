import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Image,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { fixedJointNote } from '@/features/room-designer/gypsum';
import Svg, { G, Path, Rect, ClipPath, Defs, Use, Image as PatternImage } from 'react-native-svg';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors as C } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import { Action } from './ShopSearch';
import type { RoomDesign, WallId, TilePhoto } from '@/types/room-designer';
import {
  tileSurface,
  tileSource,
  photoFor,
  checkedPhoto,
  crop,
  type TryTile,
  type TileSurface,
} from '@/features/room-designer/tile-photo';
import { createEditorState, currentDesign, reduceEditor } from '@/features/room-designer/reducer';
import { type FinishProduct, saleUnit } from '@/features/room-designer/finish-catalog';
import { cutPlan, cutDrawing, type CutPanel, rectangleLabel } from '@/features/room-designer/tile-cuts';
import { WALL_IDS, WALL_LABELS_PL } from '@/features/room-designer/walls';
import { GROUT, INITIAL_GRID, rowOffset } from '@/features/room-designer/tile-layout';
import { quoteSelection, previousPurchase } from '@/features/room-designer/surface-measure';
import { formatPln, formatPlNumber } from '@/features/room-designer/room-cost';
import { storeLabel } from '@/features/room-designer/store-finishes';

export type PatternRequest = { target: 'floor' | 'wall'; wall: WallId | 'all'; product: FinishProduct };
type Props = { design: RoomDesign; request: PatternRequest; close: () => void; save: (a: TryTile) => void };

function Layout({
  panel,
  surface,
  ratio,
  height,
}: {
  panel: CutPanel;
  surface?: TileSurface;
  ratio: number;
  height: number;
}) {
  const prefix = React.useId().replace(/[^a-zA-Z0-9]/g, '') + 'tile';
  const id = (name: string) => prefix + name;
  if (!surface || !ratio) {
    const drawing = cutDrawing(panel);
    return (
      <Svg width="100%" height={height} viewBox={drawing.viewBox}>
        {drawing.paths.map((path, i) => (
          <Path key={i} {...path} stroke="#fff" strokeWidth={drawing.stroke} />
        ))}
      </Svg>
    );
  }
  const { w, h, dx, dy, x, y, width, height: H, turn, grout, offset } = surface;
  const { cx, cy, u, v } = crop(surface, ratio);
  const Wimg = (1000 * (turn % 2 ? h : w)) / u,
    Himg = (1000 * (turn % 2 ? w : h)) / v;
  const cols = Math.ceil((width - x) / dx) + 1,
    rows = Math.ceil((H - y) / dy);
  return (
    <Svg width="100%" height={height} viewBox={'0 0 ' + width * 1000 + ' ' + H * 1000}>
      <Defs>
        <ClipPath id={id('area')}>
          {panel.mask.map((r, i) => (
            <Rect key={i} x={1000 * r.x} y={1000 * r.y} width={1000 * r.w} height={1000 * r.h} />
          ))}
        </ClipPath>
        <ClipPath id={id('face')}>
          <Rect width={w * 1000} height={h * 1000} />
        </ClipPath>
        <G id={id('unit')} clipPath={'url(#' + id('face') + ')'}>
          <G transform={'translate(' + w * 500 + ' ' + h * 500 + ') rotate(' + turn * 90 + ')'}>
            <PatternImage
              href={{ uri: surface.url }}
              x={-Wimg * cx}
              y={-Himg * cy}
              width={Wimg}
              height={Himg}
              preserveAspectRatio="none"
            />
          </G>
        </G>
        <G id={id('row')}>
          {Array.from({ length: cols }, (_, i) => (
            <Use key={i} href={'#' + id('unit')} x={i * dx * 1000} />
          ))}
        </G>
      </Defs>
      <G clipPath={'url(#' + id('area') + ')'}>
        <Rect width={1000 * width} height={1000 * H} fill={grout} />
        {Array.from({ length: rows }, (_, j) => (
          <Use
            key={j}
            href={'#' + id('row')}
            x={(x - dx * rowOffset(j, offset)) * 1000}
            y={(y + dy * j) * 1000}
          />
        ))}
      </G>
    </Svg>
  );
}

export function TilePatternPicker({ design, request: { product: p, target, wall }, close, save }: Props) {
  const floor = target === 'floor',
    url = tileSource(p)!;
  const insets = useSafeAreaInsets(),
    { height } = useWindowDimensions();
  const fixedJoint = fixedJointNote(p);
  const initial = photoFor(design, p),
    checked = checkedPhoto(p);
  const [photo, changePhoto] = useState<TilePhoto>(initial);
  const [ratio, setRatio] = useState(0);
  const [side, showSide] = useState<WallId>(wall === 'all' ? 'north' : wall);
  const [piece, showPiece] = useState(0);
  const [grid, changeGrid] = useState((floor ? design.floorTileGrid : design.wallTileGrid) ?? INITIAL_GRID);
  const [direction, changeDirection] = useState(
    (floor ? design.floorTileDirection : design.wallTileDirection) ?? 'wzdluz'
  );
  const [offset, changeOffset] = useState(
    (floor
      ? p.look === 'drewno' && design.floorMaterialId !== p.id
        ? '1/3'
        : design.floorTileOffset
      : design.wallTileOffset) ?? 'brak'
  );
  const action: TryTile = {
    type: 'tryTile',
    materialId: p.id,
    target,
    wall: !floor && wall !== 'all' ? wall : undefined,
    photo,
    direction,
    grid,
    offset,
  };
  const preview = useMemo(
    () => currentDesign(reduceEditor(createEditorState(design), action)),
    [design, p, target, wall, photo, direction, grid, offset]
  );
  const plan = useMemo(() => cutPlan(preview, floor ? 'floor' : side), [preview, floor, side]);
  const panel = plan?.panels[piece] ?? plan?.panels[0];
  const surface = panel && tileSurface(preview, p, target, panel.width, panel.height);
  const [{ qty, manual }] = quoteSelection(preview, target, wall, [p], false);
  const previous = previousPurchase(design, p);
  const chosen = floor ? 'Podłoga' : wall === 'all' ? 'Wszystkie ściany' : 'Ściana · ' + WALL_LABELS_PL[wall];
  const fallback = Platform.OS === 'web' && url.startsWith('https://www.merkurymarket.pl/');
  const label = qty.totalPLN != null ? formatPln(qty.totalPLN) : 'Brak ceny';
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let live = true;
    setRatio(0);
    // Keep the plan usable during a stalled image request. A late successful
    // response may still replace the fallback unless a newer request started.
    const timer = setTimeout(() => {
      if (live) setRatio(-1);
    }, 10000);
    const finish = (value: number) => {
      clearTimeout(timer);
      if (live) setRatio(value);
    };
    Image.getSize(
      url,
      (w, h) => finish(w > 0 && h > 0 ? w / h : -1),
      () => finish(-1)
    );
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [url, attempt]);
  const canSave = qty.areaM2 > 0 && preview !== design;
  const rotate = () => changePhoto({ ...photo, turn: ((photo.turn + 1) % 4) as TilePhoto['turn'] });
  return (
    <Modal visible transparent onRequestClose={close} animationType="fade">
      <View style={[s.back, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 8 }]}>
        <View style={s.sheet} testID="pattern-sheet">
          <View style={s.header}>
            <View style={s.copy}>
              <Txt w="bold" style={s.title}>
                Przymierz wzór
              </Txt>
              <Txt style={s.small}>{chosen}</Txt>
            </View>
            <TouchableOpacity
              style={s.close}
              onPress={close}
              accessibilityRole="button"
              accessibilityLabel="Zamknij bez zmian"
              testID="pattern-close"
            >
              <Feather name="x" color={C.text} size={23} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={s.list} keyboardShouldPersistTaps="handled">
            <View style={s.product}>
              <View style={s.thumb}>
                {ratio > 0 ? (
                  <Image source={{ uri: url }} style={{ width: 56, height: 56 }} resizeMode="contain" />
                ) : (
                  <Feather color={C.textSecondary} name="image" size={23} />
                )}
              </View>
              <View style={s.copy}>
                <Txt w="semibold" style={s.name}>
                  {p.namePl}
                </Txt>
                <Txt style={s.small}>
                  {storeLabel(p.sourceUrl)} · {p.formatLabel}
                </Txt>
              </View>
            </View>
            {!floor && wall === 'all' && (
              <View style={s.row}>
                {WALL_IDS.map((w) => (
                  <Action
                    key={w}
                    id={'pattern-wall-' + w}
                    active={side === w}
                    label={WALL_LABELS_PL[w]}
                    press={() => {
                      showSide(w);
                      showPiece(0);
                    }}
                  />
                ))}
              </View>
            )}
            {plan && plan.panels.length > 1 && (
              <View style={s.row}>
                {plan.panels.map((v, i) => (
                  <Action key={i} label={v.label} active={v === panel} press={() => showPiece(i)} />
                ))}
              </View>
            )}
            {panel && plan ? (
              <View style={s.drawing} testID="pattern-drawing">
                <Layout
                  panel={panel}
                  surface={surface}
                  ratio={Math.max(0, ratio)}
                  height={Math.min(306, Math.max(153, height * 0.295))}
                />
                <Txt style={[s.small, { textAlign: 'center' }]}>
                  {rectangleLabel(panel.width, panel.height)} · Do cięcia {plan.cut + plan.special} szt.
                </Txt>
              </View>
            ) : (
              <Txt style={s.warning}>
                {plan?.tooDense
                  ? 'Za dużo płytek do rozrysowania. Obmiar według powierzchni.'
                  : 'Brak powierzchni do pokrycia w tym miejscu.'}
              </Txt>
            )}
            {ratio < 0 ? (
              <View style={s.box}>
                <Txt style={s.small} testID="pattern-missing">
                  Zdjęcie nie wczytało się. Pokazujemy plan docinek. Możesz zachować produkt i obmiar.
                </Txt>
                <Action
                  label="Wczytaj zdjęcie ponownie"
                  id="pattern-retry"
                  press={() => retry((n) => n + 1)}
                />
              </View>
            ) : ratio === 0 ? (
              <Txt style={s.small}>Wczytuję zdjęcie…</Txt>
            ) : (
              <>
                <View style={s.row}>
                  <Action
                    id="pattern-photo"
                    label="Zdjęcie sklepu"
                    active={photo.enabled}
                    press={() => changePhoto({ ...photo, enabled: true })}
                  />
                  <Action
                    id="pattern-drawing-mode"
                    label="Plan docinek"
                    active={!photo.enabled}
                    press={() => changePhoto({ ...photo, enabled: false })}
                  />
                </View>
                {!checked && (
                  <Txt style={s.warning}>
                    Sprawdź, czy zdjęcie przedstawia pojedynczą płytkę lub arkusz. Zdjęcie całego wnętrza nie
                    nadaje się do powtarzania.
                  </Txt>
                )}
                {photo.enabled && (
                  <>
                    <View style={s.row}>
                      <Action id="pattern-turn" label={'Obróć · ' + photo.turn * 90 + '°'} press={rotate} />
                      <Action
                        id="pattern-less"
                        label="−"
                        hint="Oddal zdjęcie"
                        press={() => changePhoto({ ...photo, zoom: Math.max(100, photo.zoom - 5) })}
                      />
                      <Txt style={s.name}>{photo.zoom}%</Txt>
                      <Action
                        id="pattern-more"
                        label="+"
                        hint="Przybliż zdjęcie"
                        press={() => changePhoto({ ...photo, zoom: Math.min(200, photo.zoom + 5) })}
                      />
                    </View>
                    <Txt style={s.small}>
                      {fallback
                        ? 'W przeglądarce zdjęcie zobaczysz tylko tutaj. W 3D użyjemy wzoru poglądowego. '
                        : 'Powtarzamy jedno zdjęcie. Kolor i użylenie płytek mogą się różnić. '}
                      Kadr dotyczy tego produktu w całym pokoju.
                    </Txt>
                  </>
                )}
              </>
            )}
            <View style={s.rule} />
            <Txt w="semibold" style={s.name}>
              Układ {floor ? 'na podłodze' : 'na wszystkich ścianach'}
            </Txt>
            <View style={s.row}>
              {(['wzdluz', 'wpoprzek'] as const).map((d) => (
                <Action
                  id={'pattern-dir-' + d}
                  key={d}
                  active={direction === d}
                  label={d === 'wzdluz' ? 'Wzdłuż' : 'W poprzek'}
                  press={() => changeDirection(d)}
                />
              ))}
            </View>
            <View style={s.row}>
              {(['brak', '1/2', '1/3'] as const).map((d) => (
                <Action
                  id={'pattern-shift-' + d}
                  key={d}
                  active={offset === d}
                  label={d === 'brak' ? 'Prosto' : 'Co ' + d}
                  press={() => changeOffset(d)}
                />
              ))}
            </View>
            <View style={s.row}>
              <Action
                id="pattern-center"
                active={grid.centered}
                label={grid.centered ? 'Od środka' : 'Od krawędzi'}
                press={() => changeGrid({ ...grid, centered: !grid.centered })}
              />
            </View>
            {fixedJoint ? (
              <Txt style={s.small} testID="pattern-fixed-joint">
                {fixedJoint}
              </Txt>
            ) : (
              <>
                <Txt w="semibold" style={s.name}>
                  Fuga
                </Txt>
                <View style={s.row}>
                  {[...new Set([0, 2, 3, 5, grid.jointMm])]
                    .sort((a, b) => a - b)
                    .map((n) => (
                      <Action
                        key={n}
                        id={'pattern-mm-' + n}
                        label={n + ' mm'}
                        active={grid.jointMm === n}
                        press={() => changeGrid({ ...grid, jointMm: n })}
                      />
                    ))}
                </View>
                {!!grid.jointMm && (
                  <View style={s.row}>
                    {(Object.keys(GROUT) as (keyof typeof GROUT)[]).map((g) => (
                      <TouchableOpacity
                        key={g}
                        accessibilityRole="button"
                        accessibilityState={{ selected: grid.grout === g }}
                        accessibilityLabel={GROUT[g].label}
                        testID={'pattern-grout-' + g}
                        onPress={() => changeGrid({ ...grid, grout: g })}
                        style={[
                          s.swatch,
                          grid.grout === g && { borderColor: C.primary, backgroundColor: C.primaryBg },
                        ]}
                      >
                        <View style={[s.dot, { backgroundColor: GROUT[g].color }]} />
                        <Txt style={s.small}>{GROUT[g].label}</Txt>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
                <Txt style={s.small}>
                  Więcej ustawień znajdziesz w planie docinek. Grubość fugi dobierz według zaleceń producenta.
                </Txt>
              </>
            )}
            {!!previous && (
              <Txt style={s.warning}>
                Na liście masz {previous.quantity} {previous.unit} Po zastosowaniu obmiar zastąpi tę ilość.
              </Txt>
            )}
            <Txt style={s.small}>
              {qty.totalPLN == null
                ? 'Brakuje ceny. Po wyborze możesz podać ją w zakupach.'
                : (manual
                    ? 'Twoja cena'
                    : p.priceKind === 'orientacyjna'
                      ? 'Cena orientacyjna'
                      : 'Cena z katalogu') +
                  (fixedJoint
                    ? ' · z zapasem, bez dostawy i materiałów do montażu'
                    : ' · z zapasem, bez dostawy i fugi')}
            </Txt>
          </ScrollView>
          <View style={s.footer} testID="pattern-summary">
            <View style={s.totals}>
              <Txt style={s.small}>
                {formatPlNumber(qty.areaM2)} m² · {qty.packages} {saleUnit(p)}
              </Txt>
              <Txt w="bold" style={s.name}>
                {label}
              </Txt>
            </View>
            <TouchableOpacity
              disabled={!canSave}
              style={[s.apply, !canSave && { opacity: 0.55 }]}
              testID="pattern-save"
              onPress={() => save(action)}
              accessibilityRole="button"
            >
              <Txt w="bold" style={s.cta}>
                {previous
                  ? 'Zastąp ilość obmiarem'
                  : floor
                    ? 'Zastosuj na podłodze'
                    : wall === 'all'
                      ? 'Zastosuj na ścianach'
                      : 'Zastosuj na ścianie'}
              </Txt>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
const s = StyleSheet.create({
  back: {
    flex: 1,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(15,23,42,.53)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheet: {
    maxWidth: 585,
    width: '100%',
    height: '100%',
    backgroundColor: '#FFF',
    borderRadius: 18,
    overflow: 'hidden',
  },
  footer: { padding: 12, borderTopWidth: 1, borderTopColor: C.border, gap: 8 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  close: { height: 44, width: 44, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 13, gap: 11 },
  title: { fontSize: 19, lineHeight: 24, color: C.text },
  name: { fontSize: 14, lineHeight: 20, color: C.text },
  small: { fontSize: 13, lineHeight: 18, color: C.textSecondary },
  warning: {
    fontSize: 13,
    lineHeight: 18,
    color: '#92400E',
    backgroundColor: '#FFF6EB',
    padding: 10,
    borderRadius: 10,
  },
  product: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  row: { flexDirection: 'row', gap: 7, alignItems: 'center', flexWrap: 'wrap' },
  copy: { flex: 1, gap: 3, minWidth: 0 },

  thumb: {
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.border,
  },
  drawing: { padding: 10, gap: 8, borderRadius: 12, backgroundColor: '#F1F5F9' },
  box: { gap: 8, padding: 10, borderRadius: 10, backgroundColor: '#F1F5F9' },
  rule: { borderTopWidth: 1, borderColor: C.border },
  totals: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  swatch: {
    paddingHorizontal: 10,
    minHeight: 42,
    alignItems: 'center',
    flexDirection: 'row',
    gap: 7,
    borderWidth: 1,
    borderRadius: 10,
    borderColor: C.border,
  },
  dot: { width: 17, height: 17, borderRadius: 10, borderWidth: 1, borderColor: '#9EA4A9' },
  apply: {
    backgroundColor: C.primary,
    borderRadius: 12,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  cta: { color: '#fff', fontSize: 15, textAlign: 'center' },
});
