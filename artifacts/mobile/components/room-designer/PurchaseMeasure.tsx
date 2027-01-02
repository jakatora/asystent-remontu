import { cartonFor } from '@/features/room-designer/cartons';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  TextInput,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Txt } from '@/components/ui/Txt';
import { Colors as C } from '@/constants/colors';
import type { RoomDesign, RoomTile, WallId } from '@/types/room-designer';
import { formatPln, formatPlNumber } from '@/features/room-designer/room-cost';
import { usageLabel } from '@/features/room-designer/surface-measure';
import {
  missingCartonPrice,
  missingPanelPrice,
  type PriceBasis,
  previewPurchase,
  purchaseSurface,
  type MeasureRequest,
  type SurfaceSide,
} from '@/features/room-designer/plan-purchase';
import { isLinerioPanel, linerioInstructions, linerioWall } from '@/features/room-designer/linerio-placement';
import { WALL_IDS, WALL_LABELS_PL } from '@/features/room-designer/walls';
import type { EditorAction } from '@/features/room-designer/reducer';
import { Action, Picture, SurfaceFields } from './ShopSearch';

type Props = {
  design: RoomDesign;
  request: MeasureRequest;
  close: () => void;
  save: (action: EditorAction, target: SurfaceSide, wall: WallId | 'all') => void;
};
export function PurchaseMeasure({ design, request, close, save }: Props) {
  const selection = purchaseSurface(design, request);
  const [picked, choose] = useState(request.target);
  const [wall, chooseWall] = useState<WallId | 'all'>(request.wall ?? 'all');
  const [allowNoPrice, acknowledge] = useState(false);
  const [dry, confirmDry] = useState(false);
  const [basis, setBasis] = useState<PriceBasis>('pack');
  const [rate, setRate] = useState('');
  const safe = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  if (!selection) return null;
  const { good, ready, previous, targets, price, facts, fromCatalog } = selection;
  const panel = design.roomType === 'lazienka' && isLinerioPanel(ready);
  const compact = panel && height - safe.top - safe.bottom < 780;
  const instructions = panel && (
    <TouchableOpacity
      accessibilityRole="link"
      onPress={() => void Linking.openURL(linerioInstructions)}
      style={{ minHeight: 40, justifyContent: 'center' }}
    >
      <Txt w="semibold" style={[s.detail, { color: C.primaryDark }]}>
        Instrukcja VOX · PDF ↗
      </Txt>
    </TouchableOpacity>
  );
  const basin = panel ? linerioWall(design, wall).basin : undefined;
  const target = picked && targets.includes(picked) ? picked : targets[0];
  const kind = selection.types[target];
  const canQuote = missingCartonPrice(design, selection);
  const canQuotePanel = missingPanelPrice(design, selection);
  const rateTitle = basis === 'm2' ? 'Twoja cena za m² (zł)' : 'Twoja cena za karton (zł)';
  const piece = kind === 'tile' && (cartonFor(good.id)?.soldByPiece || previous?.soldByPiece);
  const oldUnit = piece ? 'szt.' : kind === 'paint' ? 'pusz.' : kind === 'wallpaper' ? 'rol.' : 'opak.';
  const prefillPrice = good.unit === oldUnit ? price : undefined;
  const unitName = piece
    ? 'sztukę'
    : kind === 'wallpaper'
      ? 'rolkę'
      : kind === 'paint'
        ? 'puszkę'
        : 'opakowanie';
  const original =
    good.quantity + ' ' + good.unit + (price != null ? ' × ' + formatPln(price) : ' · brak ceny');
  function layout(fields?: React.ReactNode, tile?: RoomTile, validation?: string) {
    const preview = previewPurchase(
      design,
      selection!,
      target,
      wall,
      tile,
      canQuotePanel ? { basis: 'piece', value: rate } : canQuote ? { basis, value: rate } : undefined
    );
    const value = preview?.action ? preview : undefined;
    const qty = value?.qty;
    const noPrice = qty?.totalPLN == null && price != null;
    const confirm = !!value && (!noPrice || allowNoPrice) && (!panel || dry);
    const showWarning = validation || preview?.error;
    const combined =
      value &&
      ((value.group.wall > 0 && value.group.floor > 0) ||
        (target === 'wall' && wall !== 'all' && value.group.sides.length > 1));
    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[s.backdrop, { paddingTop: 8 + safe.top, paddingBottom: 8 + safe.bottom }]}
      >
        <View style={s.sheet}>
          <View style={[s.row, s.header]}>
            <Txt w="semibold" style={[s.title, { flex: 1 }]}>
              {panel ? 'Lamele w łazience' : 'Obmiar z zakupów'}
            </Txt>
            <TouchableOpacity
              testID="measure-close"
              accessibilityRole="button"
              accessibilityLabel="Zamknij bez zmian"
              style={s.icon}
              onPress={close}
            >
              <Feather name="x" size={20} color={C.text} />
            </TouchableOpacity>
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[s.body, compact && { gap: 9, paddingVertical: 10 }]}
          >
            <View style={s.row}>
              {!!good.image && <Picture uri={good.image} title={good.name} id={'measure-image-' + good.id} />}
              <View style={{ flex: 1, gap: 4 }}>
                <Txt w="semibold" style={s.name}>
                  {good.name}
                </Txt>
                <Txt style={s.detail}>{good.store}</Txt>
                <Txt style={s.detail} testID="measure-original">
                  {fromCatalog
                    ? price != null
                      ? (ready && design.priceOverrides?.[ready.id] != null ? 'W projekcie · ' : '') +
                        formatPln(price) +
                        ' / ' +
                        good.unit
                      : canQuotePanel
                        ? 'Brak ceny w katalogu'
                        : 'Brak ceny'
                    : 'Na liście · ' + original}
                </Txt>
              </View>
            </View>
            <View style={{ gap: 7 }}>
              {targets.length > 1 ? (
                <Txt w="semibold" style={s.name}>
                  Gdzie zastosować?
                </Txt>
              ) : (
                <Txt w="semibold" style={s.name} testID={'measure-only-' + target}>
                  {panel ? 'Wybierz jedną ścianę' : target === 'wall' ? 'Wybierz ściany' : 'Na podłogę'}
                </Txt>
              )}
              {targets.length > 1 && (
                <View style={s.row}>
                  {targets.map((side) => (
                    <Action
                      key={side}
                      id={'measure-target-' + side}
                      label={side === 'floor' ? 'Podłoga' : 'Ściany'}
                      active={target === side}
                      press={() => {
                        choose(side);
                        acknowledge(false);
                      }}
                    />
                  ))}
                </View>
              )}
              {target === 'wall' && (
                <View style={s.row}>
                  {(['all', ...WALL_IDS] as const)
                    .filter((id) => !panel || id !== 'all')
                    .map((id) => (
                      <Action
                        key={id}
                        id={'measure-side-' + id}
                        label={id === 'all' ? 'Wszystkie' : WALL_LABELS_PL[id]}
                        active={wall === id}
                        press={() => {
                          if (id !== wall) confirmDry(false);
                          chooseWall(id);
                        }}
                      />
                    ))}
                </View>
              )}
            </View>
            {panel && (
              <View style={{ gap: 5 }}>
                <Txt style={s.notice} testID="measure-panel-rule">
                  Woda nie może padać bezpośrednio na lamele.
                  {basin ? ' W pobliżu jest ' + basin + '. Sprawdź zasięg zachlapań.' : ''}
                </Txt>
                {!compact && instructions}
              </View>
            )}
            {ready && !panel && (
              <View style={s.info}>
                <Txt style={s.detail}>{ready.notesPl}</Txt>
              </View>
            )}
            {!ready && good.unit !== oldUnit && price != null && (
              <Txt style={s.notice}>
                {good.unit === 'szt.'
                  ? 'Na liście masz cenę za sztukę.'
                  : 'Na liście jest inna jednostka (' + good.unit + ').'}{' '}
                Wpisz cenę za {unitName}.
              </Txt>
            )}
            {canQuotePanel && (
              <View style={s.info}>
                <Txt w="semibold" style={s.name}>
                  Cena z etykiety za 1 panel (zł)
                </Txt>
                <TextInput
                  testID="panel-quote"
                  accessibilityLabel="Cena za jeden panel w złotych"
                  placeholder="Opcjonalnie"
                  placeholderTextColor={C.textSecondary}
                  keyboardType="decimal-pad"
                  autoCorrect={false}
                  selectTextOnFocus
                  value={rate}
                  onChangeText={setRate}
                  style={{
                    padding: 10,
                    fontSize: 16,
                    minHeight: 44,
                    color: C.text,
                    borderColor: C.border,
                    borderRadius: 10,
                    borderWidth: 1,
                    backgroundColor: C.surface,
                  }}
                />
                <Txt style={s.detail}>
                  {rate.trim() ? 'Twoja cena dotyczy tylko tego pokoju.' : 'Bez ceny obliczymy samą ilość.'}
                </Txt>
              </View>
            )}
            {canQuote && ready && (
              <View style={{ gap: 8 }}>
                <Txt w="semibold" style={s.name}>
                  Cena z etykiety (opcjonalnie)
                </Txt>
                <Txt style={s.detail}>
                  Karton zawiera {formatPlNumber(ready.packageM2)} m². Wpisana cena dotyczy tylko tego pokoju.
                </Txt>
                <View style={s.row}>
                  {(['pack', 'm2'] as const).map((unit) => (
                    <Action
                      key={unit}
                      id={'quote-' + unit}
                      label={unit === 'pack' ? 'Za karton' : 'Za m²'}
                      active={unit === basis}
                      press={() => {
                        if (unit !== basis) {
                          setRate('');
                          setBasis(unit);
                        }
                      }}
                    />
                  ))}
                </View>
                <Txt style={s.detail}>{rateTitle}</Txt>
                <TextInput
                  testID="carton-quote"
                  accessibilityLabel={rateTitle}
                  keyboardType="decimal-pad"
                  autoCorrect={false}
                  selectTextOnFocus
                  value={rate}
                  onChangeText={setRate}
                  style={{
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor: C.border,
                    color: C.text,
                    paddingHorizontal: 10,
                    minHeight: 44,
                    fontSize: 16,
                  }}
                />
                {rate.trim() !== '' && qty?.unitPricePLN != null && basis === 'm2' && (
                  <Txt style={s.detail}>Za karton po przeliczeniu · {formatPln(qty.unitPricePLN)}</Txt>
                )}
              </View>
            )}
            {fields}
            {qty && (
              <View style={s.info}>
                <Txt w="semibold" style={s.name}>
                  {combined ? 'Łącznie z innymi powierzchniami' : 'Zapotrzebowanie'}
                </Txt>
                <Txt style={s.detail}>{usageLabel(qty)}</Txt>
                <Txt style={s.detail}>
                  {qty.packages} {value!.unit}
                  {qty.unitPricePLN != null ? ' × ' + formatPln(qty.unitPricePLN) : ' · brak ceny'}
                </Txt>
              </View>
            )}
            {panel && value && (
              <Txt style={s.detail} testID="measure-glue">
                {value.glue
                  ? 'Klej VOX na cały pokój · ' +
                    value.glue.quantity +
                    ' opak. · ' +
                    (value.glue.owned ? 'mam już' : formatPln(value.glue.totalPLN))
                  : 'Mocowanie rozliczane osobno.'}
              </Txt>
            )}
            {compact && instructions}
            {(!panel || value) && (
              <Txt style={s.detail}>
                {fromCatalog
                  ? 'Zmianę wykończenia można cofnąć.'
                  : 'Obmiar zastąpi wpisaną ilość i dotychczasowe wykończenie wybranej powierzchni. Możesz cofnąć całą zmianę.'}
              </Txt>
            )}
            {!panel &&
              target === 'wall' &&
              wall === 'all' &&
              Object.keys(design.wallMaterialOverrides ?? {}).length > 0 && (
                <Txt style={s.notice}>Zmiana obejmie też ściany wykończone osobno.</Txt>
              )}
          </ScrollView>
          <View style={s.footer}>
            <View accessibilityLiveRegion="polite" testID="measure-result">
              {qty ? (
                <Txt w="semibold" style={s.name}>
                  {panel ? 'Panele · ' : ''}
                  {formatPlNumber(qty.areaM2)} m² · {qty.packages} {value!.unit} ·{' '}
                  {qty.totalPLN == null ? 'Brak ceny' : formatPln(qty.totalPLN)}
                </Txt>
              ) : (
                <Txt style={s.detail}>{showWarning ?? 'Podaj dane z opakowania.'}</Txt>
              )}
            </View>
            {panel && value && (
              <TouchableOpacity
                testID="measure-dry"
                style={[s.row, { minHeight: 44 }]}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: dry }}
                onPress={() => confirmDry(!dry)}
              >
                <Feather name={dry ? 'check-square' : 'square'} size={21} color={C.primaryDark} />
                <Txt style={[s.name, { flex: 1 }]}>
                  {wall !== 'all' && WALL_LABELS_PL[wall] + ' · '}Potwierdzam, że ściana pozostaje sucha
                </Txt>
              </TouchableOpacity>
            )}
            {value && noPrice && (
              <TouchableOpacity
                testID="measure-no-price"
                style={s.row}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: allowNoPrice }}
                onPress={() => acknowledge(!allowNoPrice)}
              >
                <Feather name={allowNoPrice ? 'check-square' : 'square'} size={19} color={C.primary} />
                <Txt style={[s.detail, { flex: 1 }]}>Przelicz bez ceny i usuń poprzednią kwotę</Txt>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              testID="measure-apply"
              accessibilityRole="button"
              accessibilityState={{ disabled: !confirm }}
              disabled={!confirm}
              style={[s.save, !confirm && { backgroundColor: '#65758A' }]}
              onPress={() => {
                if (value && confirm) save(value.action, target, wall);
              }}
            >
              <Txt w="semibold" style={{ color: '#FFFFFF', fontSize: 15 }}>
                {fromCatalog ? 'Zastosuj na ścianie' : 'Zastąp ilość obmiarem'}
              </Txt>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    );
  }
  return (
    <Modal transparent visible onRequestClose={close}>
      {ready ? (
        layout()
      ) : (
        <SurfaceFields
          key={kind}
          fixedKind
          good={good}
          facts={facts}
          previous={previous}
          inUse={false}
          target={target}
          initialPrice={prefillPrice}
          initialPack={good.packM2}
          renderDraft={(fields, draft) =>
            'error' in draft ? layout(fields, undefined, draft.error) : layout(fields, draft.product)
          }
        />
      )}
    </Modal>
  );
}
const s = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    backgroundColor: 'rgba(15,23,42,0.56)',
  },
  sheet: {
    backgroundColor: C.surface,
    borderRadius: 18,
    maxWidth: 540,
    width: '100%',
    maxHeight: '100%',
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  header: { paddingVertical: 7, paddingHorizontal: 12, borderBottomWidth: 1, borderColor: C.border },
  title: { fontSize: 18, color: C.text },
  icon: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.surfaceAlt,
    borderRadius: 11,
  },
  name: { fontSize: 14, lineHeight: 20, color: C.text },
  detail: { fontSize: 13, lineHeight: 18, color: C.textSecondary },
  notice: { fontSize: 13, lineHeight: 18, color: '#91400A' },
  info: { padding: 11, borderRadius: 12, backgroundColor: C.surfaceAlt, gap: 4 },
  body: { padding: 14, gap: 15 },
  footer: { padding: 12, borderTopWidth: 1, borderColor: C.border, gap: 10 },
  save: {
    minHeight: 46,
    backgroundColor: C.primary,
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
