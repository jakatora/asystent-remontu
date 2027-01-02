import React, { useMemo, useState } from 'react';
import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';
import { productCondition } from '@/features/room-designer/cartons';
import { saleUnit, type FinishProduct } from '@/features/room-designer/finish-catalog';
import { formatPlDate, formatPln, formatPlNumber } from '@/features/room-designer/room-cost';
import { storeLabel } from '@/features/room-designer/store-finishes';
import { sizeLabel } from '@/features/room-designer/tile-query';
import { tileSubstitutes, type TileSubstitute } from '@/features/room-designer/tile-substitutes';
import { WALL_LABELS_PL } from '@/features/room-designer/walls';
import type { RoomDesign, WallId } from '@/types/room-designer';
import { Action, Picture } from './ShopSearch';

type Props = {
  design: RoomDesign;
  product: FinishProduct;
  target: 'floor' | 'wall';
  wall: WallId | 'all';
  onPick: (item: FinishProduct) => void;
};

export function TileSubstitutes({ design, product, target, wall, onPick }: Props) {
  const [mode, setMode] = useState<'same' | 'other'>();
  const result = useMemo(
    () => mode && tileSubstitutes(design, product, target, wall, mode === 'other'),
    [design, product, target, wall, mode]
  );
  const close = () => setMode(undefined);
  const scope =
    target === 'floor' ? 'Podłoga' : wall === 'all' ? 'Wszystkie ściany' : 'Ściana · ' + WALL_LABELS_PL[wall];
  return (
    <View style={{ marginVertical: 5 }}>
      <Action id="open-substitutes" active label="Znajdź zamiennik z ceną" press={() => setMode('same')} />
      {mode && (
        <Modal visible transparent animationType="fade" onRequestClose={close}>
          <View style={styles.overlay}>
            <View style={styles.sheet} accessibilityViewIsModal testID="substitutes">
              <View style={styles.header}>
                <Txt w="semibold" style={{ flex: 1, fontSize: 18, color: Colors.text }}>
                  Zamienniki
                </Txt>
                <Action id="close-substitutes" label="Zamknij" press={close} />
              </View>
              <ScrollView key={mode} contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled">
                {!result ? (
                  <Txt>Brak powierzchni do pokrycia płytkami.</Txt>
                ) : (
                  <>
                    <Txt w="semibold" style={styles.title}>
                      {scope} · {formatPlNumber(result.area)} m²
                    </Txt>
                    {result.usedElsewhere && (
                      <Txt style={styles.warn}>
                        Na pozostałych powierzchniach zostanie dotychczasowa płytka.
                      </Txt>
                    )}
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                      <Action
                        id="same-size"
                        active={mode === 'same'}
                        label={sizeLabel(result.size) + ' cm'}
                        press={() => setMode('same')}
                      />
                      <Action
                        id="other-size"
                        active={mode === 'other'}
                        label="Inne wymiary"
                        press={() => setMode('other')}
                      />
                    </View>
                    {mode === 'other' && (
                      <Txt style={styles.warn}>Po zmianie wymiarów sprawdź układ płytek i docinki.</Txt>
                    )}
                    {!result.choices.length ? (
                      <Txt style={styles.text} testID="no-substitutes">
                        {mode === 'same'
                          ? 'Brak wycenionych zamienników w tym formacie. Sprawdź inne wymiary.'
                          : 'Brak innych wycenionych formatów. Spróbuj wyszukać płytkę w katalogu.'}
                      </Txt>
                    ) : (
                      <>
                        <Txt style={styles.text}>
                          {result.similarTone ? 'Podobny kolor' : 'Różne kolory'} · od najniższego kosztu
                          zakupu. Ceny z zapasem, bez dostawy.
                        </Txt>
                        {result.choices.map((choice, i) => (
                          <ChoiceCard
                            key={choice.product.id}
                            choice={choice}
                            i={i}
                            scope={scope}
                            onPick={(item) => {
                              close();
                              onPick(item);
                            }}
                          />
                        ))}
                        <Txt style={styles.text}>Przed zakupem sprawdź odcień i dostępność w sklepie.</Txt>
                      </>
                    )}
                  </>
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

function ChoiceCard({
  choice,
  i,
  scope,
  onPick,
}: {
  choice: TileSubstitute;
  i: number;
  scope: string;
  onPick: Props['onPick'];
}) {
  const {
    product: item,
    size,
    similarName,
    manual,
    packages,
    unitPrice,
    total,
    shared,
    extraPackages,
    extraCost,
  } = choice;
  const surface = { mat: 'mat', polysk: 'połysk', satyna: 'satyna', struktura: 'struktura', inna: '' }[
    item.surface
  ];
  const seller = productCondition(item.sourceUrl);
  return (
    <View style={styles.card} testID={'substitute-' + i}>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Picture
          uri={item.image}
          title={item.namePl}
          id={'substitute-' + i}
          fallback={
            <View
              style={{
                width: 68,
                height: 68,
                borderRadius: 8,
                backgroundColor: item.color,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Txt style={styles.noPhoto}>Brak zdjęcia</Txt>
            </View>
          }
        />
        <View style={{ flex: 1, gap: 3 }}>
          <Txt w="semibold" style={styles.title} testID={'substitute-name-' + i}>
            {item.namePl}
          </Txt>
          <Txt style={styles.text}>
            {sizeLabel(size)} cm{surface ? ' · ' + surface : ''} · {storeLabel(item.sourceUrl)}
          </Txt>
          {similarName && (
            <Txt style={styles.warn} testID="similar-name">
              Podobna nazwa · porównaj kod EAN
            </Txt>
          )}
          {!!seller && <Txt style={styles.text}>{seller}</Txt>}
          <Txt style={styles.text}>{manual ? 'Twoja cena' : 'Cena z ' + formatPlDate(item.fetchedAt)}</Txt>
        </View>
      </View>
      <Txt style={styles.text}>
        {shared ? 'Łącznie w pokoju · ' : ''}
        {packages} {saleUnit(item)} × {formatPln(unitPrice)}
        {shared ? ' = ' + formatPln(total) : ''}
      </Txt>
      {shared && (
        <Txt style={styles.text}>
          {extraPackages
            ? 'Do dokupienia · ' + extraPackages + ' ' + saleUnit(item)
            : 'Wystarczą opakowania ujęte w kosztorysie.'}
        </Txt>
      )}
      <View style={styles.header}>
        <View style={{ gap: 2 }}>
          {shared && <Txt style={styles.text}>Dodatkowy koszt</Txt>}
          <Txt
            w="semibold"
            style={{ color: Colors.primaryDark, fontSize: 18 }}
            testID={'substitute-cost-' + i}
          >
            {formatPln(extraCost)}
          </Txt>
        </View>
        <Action
          id={'use-substitute-' + i}
          label="Zastosuj"
          hint={'Zastosuj · ' + item.namePl + ' · ' + scope}
          active
          press={() => {
            onPick(item);
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    paddingVertical: 32,
    backgroundColor: 'rgba(15,23,42,0.55)',
  },
  sheet: {
    width: '100%',
    maxWidth: 510,
    maxHeight: '100%',
    borderRadius: 18,
    backgroundColor: Colors.background,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  list: { paddingTop: 10, paddingBottom: 14, gap: 10 },
  card: {
    borderRadius: 14,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 12,
    gap: 8,
  },
  title: { fontSize: 14, lineHeight: 20, color: Colors.text },
  text: { fontSize: 13, lineHeight: 18, color: Colors.textSecondary },
  warn: { fontSize: 13, lineHeight: 18, color: '#92400E' },
  noPhoto: { fontSize: 11, color: Colors.text, backgroundColor: Colors.surface, textAlign: 'center' },
});
