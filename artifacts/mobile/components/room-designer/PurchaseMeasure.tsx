import { cartonFor } from '@/features/room-designer/cartons';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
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
  type PriceBasis,
  previewPurchase,
  purchaseSurface,
  type MeasureRequest,
  type SurfaceSide,
} from '@/features/room-designer/plan-purchase';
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
  const [basis, setBasis] = useState<PriceBasis>('pack');
  const [rate, setRate] = useState('');
  const safe = useSafeAreaInsets();
  if (!selection) return null;
  const { good, ready, previous, targets, price, facts } = selection;
  const target = picked && targets.includes(picked) ? picked : targets[0];
  const kind = selection.types[target];
  const canQuote = missingCartonPrice(design, selection);
  const rateTitle = basis === 'm2' ? 'Twoja cena za m² (zł)' : 'Twoja cena za karton (zł)';
  const piece = kind === 'tile' && (cartonFor(good.id)?.soldByPiece || previous?.soldByPiece);
  const oldUnit = piece ? 'szt.' : kind === 'paint' ? 'pusz.' : kind === 'wallpaper' ? 'rol.' : 'opak.';
  const prefillPrice = good.unit === oldUnit ? price : undefined;
  const unitName = piece ? 'sztukę' : kind === 'wallpaper' ? 'rolkę' : kind === 'paint' ? 'puszkę' : 'opakowanie';
  const original =
    good.quantity + ' ' + good.unit + (price != null ? ' × ' + formatPln(price) : ' · brak ceny');
  function layout(fields?: React.ReactNode, tile?: RoomTile, validation?: string) {
    const preview = previewPurchase(
      design,
      selection!,
      target,
      wall,
      tile,
      canQuote ? { basis, value: rate } : undefined
    );
    const value = preview?.action ? preview : undefined;
    const qty = value?.qty;
    const noPrice = qty?.totalPLN == null && price != null;
    const confirm = !!value && (!noPrice || allowNoPrice);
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
              Obmiar z zakupów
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
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.body}>
            <View style={s.row}>
              {!!good.image && <Picture uri={good.image} title={good.name} id={'measure-image-' + good.id} />}
              <View style={{ flex: 1, gap: 4 }}>
                <Txt w="semibold" style={s.name}>
                  {good.name}
                </Txt>
                <Txt style={s.detail}>{good.store}</Txt>
                <Txt style={s.detail} testID="measure-original">
                  Na liście · {original}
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
                  {target === 'wall' ? 'Wybierz ściany' : 'Na podłogę'}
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
                  {(['all', ...WALL_IDS] as const).map((id) => (
                    <Action
                      key={id}
                      id={'measure-side-' + id}
                      label={id === 'all' ? 'Wszystkie' : WALL_LABELS_PL[id]}
                      active={wall === id}
                      press={() => chooseWall(id)}
                    />
                  ))}
                </View>
              )}
            </View>
            {ready && (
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
            <Txt style={s.detail}>
              Obmiar zastąpi wpisaną ilość i dotychczasowe wykończenie wybranej powierzchni. Możesz cofnąć
              całą zmianę.
            </Txt>
            {target === 'wall' &&
              wall === 'all' &&
              Object.keys(design.wallMaterialOverrides ?? {}).length > 0 && (
                <Txt style={s.notice}>Zmiana obejmie też ściany wykończone osobno.</Txt>
              )}
          </ScrollView>
          <View style={s.footer}>
            <View accessibilityLiveRegion="polite" testID="measure-result">
              {qty ? (
                <Txt w="semibold" style={s.name}>
                  {formatPlNumber(qty.areaM2)} m² · {qty.packages} {value!.unit} ·{' '}
                  {qty.totalPLN == null ? 'Brak ceny' : formatPln(qty.totalPLN)}
                </Txt>
              ) : (
                <Txt style={s.detail}>{showWarning ?? 'Podaj dane z opakowania.'}</Txt>
              )}
            </View>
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
                Zastąp ilość obmiarem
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
