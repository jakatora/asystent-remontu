import React, { useMemo, useState } from 'react';
import { Modal, ScrollView, StyleSheet, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Txt } from '@/components/ui/Txt';
import { TilePriceChange } from './TilePriceChange';
import { Colors } from '@/constants/colors';
import { productCondition } from '@/features/room-designer/cartons';
import { saleUnit, type FinishProduct } from '@/features/room-designer/finish-catalog';
import { formatPlDate, formatPln, formatPlNumber } from '@/features/room-designer/room-cost';
import { storeLabel } from '@/features/room-designer/store-finishes';
import { finishDescription } from '@/features/room-designer/finish-properties';
import { sizeLabel } from '@/features/room-designer/tile-query';
import { tileSubstitutes, type TileSubstitute } from '@/features/room-designer/tile-substitutes';
import { WALL_LABELS_PL } from '@/features/room-designer/walls';
import type { RoomDesign, WallId } from '@/types/room-designer';
import { DeliveryOptions, type DestinationForm } from './DeliveryDestination';
import { FinishShippingLine, SampleBudget } from './FinishShipment';
import { Action, Picture } from './ShopSearch';

type Props = {
  design: RoomDesign;
  delivery: DestinationForm;
  product: FinishProduct;
  target: 'floor' | 'wall';
  wall: WallId | 'all';
  onPick: (item: FinishProduct) => void;
};

export function TileSubstitutes({ design, delivery, product, target, wall, onPick }: Props) {
  const [mode, setMode] = useState<'same' | 'other' | 'match'>();
  const { height, width } = useWindowDimensions();
  const destination = mode ? delivery.destination : undefined;
  const showSame = mode === 'match' || mode === 'same' || !!product.tileEan;
  const sameDestination = mode === 'other' ? undefined : destination;
  const same = useMemo(
    () => (showSame ? tileSubstitutes(design, product, target, wall, false, sameDestination) : undefined),
    [design, product, target, wall, showSame, sameDestination]
  );
  const result = useMemo(
    () => (mode === 'other' ? tileSubstitutes(design, product, target, wall, true, destination) : same),
    [design, product, target, wall, mode, destination, same]
  );
  const twin = same?.choices.find((c) => c.sameEan);
  const matchOnly = mode === 'match' && !!twin;
  const comparable = result?.choices[0]?.order?.extra != null;
  const difference = result?.choices.some((c) => (c.order?.extra ?? 0) > 0);
  const hasFees = result?.choices.some((c) => c.order?.shipment?.total != null);
  const close = () => setMode(undefined);
  const scope =
    target === 'floor' ? 'Podłoga' : wall === 'all' ? 'Wszystkie ściany' : 'Ściana · ' + WALL_LABELS_PL[wall];
  return (
    <View style={{ marginVertical: 5, gap: 7 }}>
      {!!twin && (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityHint="Porównaj opakowanie i wybierz ofertę"
          testID="same-ean-price"
          onPress={() => setMode('match')}
          style={[styles.header, { borderRadius: 10, padding: 10, backgroundColor: Colors.surface }]}
        >
          <View style={{ flex: 1, gap: 3 }}>
            <Txt w="semibold" style={styles.title}>
              Ten sam EAN · {storeLabel(twin.product.sourceUrl)}
            </Txt>
            <Txt style={styles.text}>
              {formatPln(twin.unitPrice)} / {saleUnit(twin.product)}
              {twin.manual ? ' · Twoja cena' : ' · ' + formatPlDate(twin.product.fetchedAt)}
            </Txt>
          </View>
          <Feather name="chevron-right" size={18} color={Colors.primaryDark} />
        </TouchableOpacity>
      )}
      <Action id="open-substitutes" active label="Znajdź zamiennik z ceną" press={() => setMode('same')} />
      {mode && (
        <Modal visible transparent animationType="fade" onRequestClose={close}>
          <View
            style={[
              styles.overlay,
              height < 710 && { paddingVertical: 14 },
              width < 360 && { paddingHorizontal: 6 },
            ]}
          >
            <View style={styles.sheet} accessibilityViewIsModal testID="substitutes">
              <View style={styles.header}>
                <Txt w="semibold" style={{ flex: 1, fontSize: 18, color: Colors.text }}>
                  {matchOnly ? 'Druga oferta' : 'Zamienniki'}
                </Txt>
                <Action id="close-substitutes" label="Zamknij" press={close} />
              </View>
              <ScrollView
                key={mode}
                automaticallyAdjustKeyboardInsets
                contentContainerStyle={styles.list}
                keyboardShouldPersistTaps="handled"
              >
                {!result ? (
                  <Txt>Brak powierzchni do pokrycia płytkami.</Txt>
                ) : (
                  <>
                    <View style={styles.header}>
                      <Txt w="semibold" style={styles.title}>
                        {scope} · {formatPlNumber(result.area)} m²
                      </Txt>
                      {matchOnly && (
                        <Action id="same-size" label="Zamienniki" press={() => setMode('same')} />
                      )}
                    </View>
                    {result.usedElsewhere && (
                      <Txt style={styles.warn}>
                        Na pozostałych powierzchniach zostanie dotychczasowa płytka.
                      </Txt>
                    )}
                    {!matchOnly && (
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                        {!!twin && (
                          <Action id="matching-size" label="Ten sam EAN" press={() => setMode('match')} />
                        )}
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
                    )}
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
                        <DeliveryOptions form={delivery} prefix="substitute" />
                        {matchOnly ? (
                          <Txt style={styles.text}>
                            Ten sam kod, format i zawartość paczki. Sprawdź odcień i partię przed zakupem.
                          </Txt>
                        ) : (
                          <Txt style={styles.text} testID="substitute-ranking">
                            {product.look === 'mozaika' ? 'Mozaiki · ' : ''}
                            {result.similarTone ? 'Podobny kolor' : 'Różne kolory'} · z zapasem.{' '}
                            {!destination
                              ? 'Od najniższego kosztu zakupu bez dostawy.'
                              : comparable
                                ? 'Od najniższego kosztu pokoju z dostawą wśród tych propozycji.'
                                : hasFees
                                  ? 'Najpierw płytki z wycenioną dostawą. Część koszyków wymaga potwierdzenia.'
                                  : 'Brakuje wyceny dostawy płytek. Pokazujemy ceny produktów.'}
                          </Txt>
                        )}
                        {(matchOnly ? [twin] : result.choices).map((choice, i) => (
                          <ChoiceCard
                            key={choice.product.id}
                            choice={choice}
                            i={i}
                            scope={scope}
                            difference={!matchOnly && difference}
                            onPick={(item) => {
                              close();
                              onPick(item);
                            }}
                          />
                        ))}
                        {!matchOnly && (
                          <Txt style={styles.text}>Przed zakupem sprawdź odcień i dostępność w sklepie.</Txt>
                        )}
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
  difference,
  onPick,
}: {
  difference?: boolean;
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
  const surface = finishDescription(item);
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
          {choice.sameEan && (
            <Txt w="semibold" style={styles.match} testID="same-ean-offer">
              Ten sam EAN · {choice.sameEan}
              {'\n'}
              {item.piecesPerPack} szt. · {formatPlNumber(item.packageM2)} m² w opakowaniu
            </Txt>
          )}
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
      {!manual && (
        <TilePriceChange url={item.sourceUrl} price={unitPrice} unit={saleUnit(item)} packages={packages} />
      )}
      {shared && (
        <Txt style={styles.text}>
          {extraPackages
            ? 'Do dokupienia · ' + extraPackages + ' ' + saleUnit(item)
            : 'Wystarczą opakowania ujęte w kosztorysie.'}
        </Txt>
      )}
      {choice.order && (
        <>
          {choice.order.shipment && (
            <FinishShippingLine
              fee={choice.order.shipment}
              id={'substitute-fee-' + i}
              separate
              note={seller}
            />
          )}
          <SampleBudget order={choice.order} prefix={'substitute-' + i} />
          {difference && choice.order.extra != null && (
            <Txt
              testID={'substitute-delta-' + i}
              style={choice.order.extra ? styles.text : styles.match}
              w="semibold"
            >
              {choice.order.extra
                ? 'Więcej o ' + formatPln(choice.order.extra / 100)
                : 'Najniższy koszt pokoju w porównaniu'}
            </Txt>
          )}
        </>
      )}
      <View style={styles.header}>
        <View style={{ gap: 2 }}>
          {shared ? (
            <Txt style={styles.text}>Dodatkowy koszt</Txt>
          ) : choice.order ? (
            <Txt style={styles.text}>Same płytki</Txt>
          ) : null}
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
  match: { fontSize: 13, lineHeight: 18, color: '#166534' },
  noPhoto: { fontSize: 11, color: Colors.text, backgroundColor: Colors.surface, textAlign: 'center' },
});
