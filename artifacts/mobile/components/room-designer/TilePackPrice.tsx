import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';
import type { FinishProduct, FinishQuantity } from '@/features/room-designer/finish-catalog';
import { formatPlDate, formatPln, formatPlNumber } from '@/features/room-designer/room-cost';
import { storeLabel } from '@/features/room-designer/store-finishes';
import {
  allowedBasis,
  previewTilePrice,
  tilePriceReference,
  type PriceBasis,
} from '@/features/room-designer/tile-pack-price';
import { Action } from './ShopSearch';

type Props = {
  product: FinishProduct;
  quantity: FinishQuantity;
  inRoom: boolean;
  resettable: boolean;
  onPrice: (id: string, value: number | null) => void;
  close: () => void;
};
const labels = { pack: 'Za paczkę', area: 'Za m²', piece: 'Za sztukę' };
const units = { pack: 'opak.', area: 'm²', piece: 'szt.' };

export function TilePackPrice({ product, quantity, inRoom, resettable, onPrice, close }: Props) {
  const { packages, unitPricePLN: current } = quantity;
  const [basis, setBasis] = useState<PriceBasis>('pack');
  const [focused, setFocused] = useState(false);
  const [raw, setRaw] = useState(() => (current == null ? '' : formatPlNumber(current)));
  const options = allowedBasis(product);
  const reference = tilePriceReference(product);
  const preview = previewTilePrice(product, raw, basis, packages);
  const invalid = !!raw && !preview;
  const save = () => {
    if (!preview) return;
    if (preview.pack !== current) onPrice(product.id, preview.pack);
    close();
  };
  return (
    <Modal visible transparent animationType="fade" onRequestClose={close}>
      <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View accessibilityViewIsModal testID="tile-price-dialog" style={styles.sheet}>
          <View style={styles.bar}>
            <Txt w="semibold" style={styles.title}>
              Twoja cena
            </Txt>
            <Action id="cancel-pack-price" label="Anuluj" press={close} />
          </View>
          <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
            <Txt w="semibold" style={styles.name}>
              {product.namePl}
            </Txt>
            <Txt style={styles.small}>
              {storeLabel(product.sourceUrl)} · {String(product.packageM2).replace('.', ',')} m²
              {product.piecesPerPack ? ' · ' + product.piecesPerPack + ' szt.' : ''} w paczce
            </Txt>
            {reference ? (
              <View style={styles.warning}>
                <Txt testID="pack-reference" style={styles.notice}>
                  {formatPlDate(reference.fetchedAt)} · {formatPln(reference.value)}/{reference.unit}
                  {reference.priceM2 != null
                    ? ' · ' + formatPln(reference.priceM2).replace(' ', '\u00a0') + '/m²'
                    : ''}
                </Txt>
                <Txt style={styles.notice}>
                  {reference.unit === 'opak.'
                    ? 'Kwoty się różnią po przeliczeniu. Potwierdź metraż i cenę paczki.'
                    : reference.priceM2 != null
                      ? 'Niejasna jednostka sprzedaży. Wpisz potwierdzoną cenę całej paczki.'
                      : 'Sprawdź, czy to cena jednej płytki. Liczymy pełne paczki.'}
                </Txt>
                {current == null && (reference.unit === 'opak.' || options.includes('piece')) && (
                  <Action
                    id="copy-pack-reference"
                    label={'Wstaw ' + formatPln(reference.value) + ' / ' + reference.unit}
                    press={() => {
                      setBasis(reference.unit === 'opak.' ? 'pack' : 'piece');
                      setRaw(formatPlNumber(reference.value));
                    }}
                  />
                )}
              </View>
            ) : (
              <Txt style={styles.small}>Podaj cenę z wybranego sklepu.</Txt>
            )}
            {options.length > 1 && (
              <View style={styles.options}>
                {options.map((unit) => (
                  <Action
                    key={unit}
                    id={'pack-basis-' + unit}
                    label={labels[unit]}
                    active={basis === unit}
                    press={() => {
                      if (basis !== unit) {
                        setBasis(unit);
                        setRaw('');
                      }
                    }}
                  />
                ))}
              </View>
            )}
            <View style={[styles.field, focused && styles.focused, invalid && styles.bad]}>
              <TextInput
                testID="pack-price"
                style={styles.input}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                value={raw}
                onChangeText={setRaw}
                inputMode="decimal"
                keyboardType="decimal-pad"
                placeholder="0,00"
                placeholderTextColor={Colors.textMuted}
                accessibilityLabel={'Cena w złotych ' + labels[basis].toLowerCase()}
                selectTextOnFocus
              />
              <Txt style={styles.name}>zł / {units[basis]}</Txt>
            </View>
            {invalid && (
              <Txt testID="pack-price-error" accessibilityRole="alert" style={styles.error}>
                Podaj kwotę większą od zera, np. 79,90.
              </Txt>
            )}
            <View style={styles.result} accessibilityLiveRegion="polite">
              <Txt style={styles.small}>
                {inRoom ? 'W pokoju' : 'Na tę powierzchnię'} · z zapasem, bez dostawy
              </Txt>
              <Txt testID="pack-price-total" w="semibold" style={styles.name}>
                {packages} opak.
                {preview ? ' × ' + formatPln(preview.pack) + ' = ' + formatPln(preview.total) : ''}
              </Txt>
            </View>
            <Txt style={styles.small}>
              {inRoom
                ? 'Cena dotyczy tej płytki w całym pokoju.'
                : 'Cena tylko dla tego pokoju. Wykończenie pozostanie bez zmian.'}
            </Txt>
            <TouchableOpacity
              testID="save-pack-price"
              accessibilityRole="button"
              disabled={!preview}
              accessibilityState={{ disabled: !preview }}
              onPress={save}
              style={[styles.save, !preview && styles.disabled]}
            >
              <Txt w="semibold" style={{ color: '#fff' }}>
                Zapisz cenę paczki
              </Txt>
            </TouchableOpacity>
            {resettable && (
              <Action
                id="reset-pack-price"
                label="Usuń moją cenę"
                press={() => {
                  onPrice(product.id, null);
                  close();
                }}
              />
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#0F172A88',
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    width: '100%',
    maxWidth: 440,
    maxHeight: '92%',
    overflow: 'hidden',
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: { fontSize: 18, color: Colors.text, flexShrink: 1 },
  body: { padding: 14, gap: 8 },
  name: { fontSize: 14, lineHeight: 20, color: Colors.text },
  small: { fontSize: 13, lineHeight: 18, color: Colors.textSecondary },
  options: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  field: {
    borderRadius: 10,
    borderColor: Colors.textMuted,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 6,
  },
  input: {
    flex: 1,
    minWidth: 0,
    color: Colors.text,
    fontSize: 18,
    minHeight: 46,
    ...(Platform.OS === 'web' ? { outlineWidth: 0, outlineColor: 'transparent', outlineStyle: 'solid' as const } : {}),
  },
  focused: { borderColor: Colors.primary, borderWidth: 2, paddingHorizontal: 11 },
  bad: { borderColor: '#B91C1C' },
  error: { fontSize: 13, lineHeight: 18, color: '#B91C1C' },
  warning: { backgroundColor: Colors.primaryBg, gap: 4, padding: 10, borderRadius: 10 },
  notice: { fontSize: 13, lineHeight: 18, color: '#854D0E' },
  result: { padding: 10, borderRadius: 10, backgroundColor: Colors.surfaceAlt, gap: 4 },
  save: {
    minHeight: 46,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
  },
  disabled: { backgroundColor: Colors.textMuted },
});
