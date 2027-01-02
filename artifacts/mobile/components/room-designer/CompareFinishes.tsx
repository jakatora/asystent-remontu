import { clinkerEligible } from '@/features/room-designer/clinker';
import { ClinkerBudget, GypsumBudget } from './GypsumBudget';
import { steguEligible } from '@/features/room-designer/wall-supplies';
import { linerioEligible, linerioGlueId } from '@/features/room-designer/linerio-glue';
import { usageLabel } from '@/features/room-designer/surface-measure';
import React, { useMemo, useState } from 'react';
import { Modal, View, ScrollView, TouchableOpacity, useWindowDimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Txt } from '@/components/ui/Txt';
import { TilePriceChange } from './TilePriceChange';
import { Colors } from '@/constants/colors';
import type { RoomDesign, WallId } from '@/types/room-designer';
import { finishDescription } from '@/features/room-designer/finish-properties';
import { isLinerioPanel, linerioLimit } from '@/features/room-designer/linerio-placement';
import { getFinishProduct, saleUnit, type FinishProduct } from '@/features/room-designer/finish-catalog';
import { compareFinishes } from '@/features/room-designer/compare-finishes';
import { compareSampleOrders } from '@/features/room-designer/finish-delivery';
import { DeliveryOptions, type DestinationForm } from './DeliveryDestination';
import { FinishShippingLine, SampleBudget } from './FinishShipment';
import { SAMPLE_LIMIT, sampleIds, type SampleTarget } from '@/features/room-designer/samples';
import { formatPlDate, formatPln, formatPlNumber } from '@/features/room-designer/room-cost';
import { panelCondition } from '@/features/room-designer/panel-availability';
import { storeLabel } from '@/features/room-designer/store-finishes';
import { resolveWallSurface, WALL_IDS, WALL_LABELS_PL } from '@/features/room-designer/walls';
import { zoneSettings } from '@/features/room-designer/wall-zones';
import { Elevation } from './WallZonePanel';
import { RoomView3D } from './RoomView3D';
import { Action, Picture } from './ShopSearch';

const row = { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8 };
const small = { fontSize: 13, lineHeight: 18, color: Colors.textSecondary };
const title = { fontSize: 15, lineHeight: 20, color: Colors.text };
const green = '#166534';
const letters = ['A', 'B', 'C'];
export function CompareFinishes({
  design,
  target,
  wall,
  initialId,
  delivery,
  close,
  remove,
  apply,
  pending,
  replace,
}: {
  design: RoomDesign;
  target: SampleTarget;
  wall: WallId | 'all';
  initialId: string;
  delivery: DestinationForm;
  close: () => void;
  remove: (id: string) => void;
  apply: (f: FinishProduct) => void;
  pending?: FinishProduct;
  replace: (id: string) => void;
}) {
  const choices = useMemo(() => compareFinishes(design, target, wall), [design, target, wall]);
  const stored = sampleIds(design, target);
  const hidden = stored.length - choices.length;
  const orders = useMemo(
    () => (delivery.destination ? compareSampleOrders(choices, delivery.destination) : undefined),
    [choices, delivery.destination]
  );
  const [active, select] = useState(initialId);
  const [before, toggle] = useState(false);
  const [flat, showFlat] = useState(target === 'wall' && wall !== 'all');
  const [side, selectSide] = useState<WallId>(wall === 'all' ? 'north' : wall);
  const scroll = React.useRef<ScrollView>(null);
  const { width, height } = useWindowDimensions();
  const wide = width >= 760;
  const current = choices.find((o) => o.product.id === active) ?? choices[0];
  if (pending)
    return (
      <Modal transparent animationType="fade" visible onRequestClose={close}>
        <View
          style={{
            flex: 1,
            paddingHorizontal: 12,
            paddingVertical: 30,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'rgba(15,23,42,0.5)',
          }}
        >
          <View
            style={{
              maxWidth: 490,
              maxHeight: '100%',
              width: '100%',
              backgroundColor: Colors.surface,
              borderRadius: 18,
              padding: 14,
              gap: 12,
            }}
          >
            <Txt w="bold" style={{ ...title, fontSize: 17 }}>
              Którą próbkę zastąpić?
            </Txt>
            <ScrollView contentContainerStyle={{ gap: 10 }}>
              <View style={row}>
                <Picture uri={pending.image} />
                <View style={{ flex: 1, gap: 4 }}>
                  <Txt style={small}>Nowa próbka</Txt>
                  <Txt w="semibold" style={title}>
                    {pending.namePl}
                  </Txt>
                </View>
              </View>
              <Txt style={small}>
                Wymiana dotyczy tylko porównania. Zachowasz dotychczasowe wykończenie pokoju.
              </Txt>
              {stored.map((id) => getFinishProduct(id)!).map((p, i) => (
                <Action
                  key={p.id}
                  id={'swap-sample-' + i}
                  label={letters[i] + ' · ' + p.namePl + ' · ' + (storeLabel(p.sourceUrl) ?? 'Wzór')}
                  press={() => replace(p.id)}
                />
              ))}
            </ScrollView>
            <Action id="cancel-swap" label="Anuluj" press={close} />
          </View>
        </View>
      </Modal>
    );
  if (!current) return null;
  const { product, qty, manual, budget, delta, line, prior, preview, covered } = current;
  const manualMount = budget.lines.find(l => l.id === 'wall-mount-' + product.id);
  const glue = linerioEligible(preview, product) ? budget.lines.find(l => l.id === linerioGlueId) : undefined;
  const destination =
    target === 'floor' ? 'Podłoga' : wall === 'all' ? 'Wszystkie ściany' : 'Ściana · ' + WALL_LABELS_PL[wall];
  const order = orders?.[choices.indexOf(current)];
  const hasGap = delivery.active
    ? orders?.some((o) => o.extra != null && o.extra > 0)
    : choices.some((o) => o.extra != null && o.extra > 0);
  const shown = before ? design : preview;
  const tiled = resolveWallSurface(shown, side).finish === 'tiles';
  const choose = (id: string) => {
    select(id);
    toggle(false);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };
  const view = (
    <View style={{ gap: 7 }}>
      <View style={{ ...row, justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <Txt w="semibold" style={title}>
          {destination}
        </Txt>
        <Action
          id="compare-before"
          label={before ? 'Pokaż próbkę' : 'Przed zmianą'}
          active={before}
          press={() => toggle(!before)}
        />
      </View>
      {flat && target === 'wall' ? (
        <View testID="compare-elevation" style={{ gap: 6 }}>
          {wall === 'all' && (
            <View style={{ ...row, flexWrap: 'wrap' }}>
              {WALL_IDS.map((w) => (
                <Action
                  id={'compare-wall-' + w}
                  key={w}
                  label={WALL_LABELS_PL[w]}
                  active={w === side}
                  press={() => selectSide(w)}
                />
              ))}
            </View>
          )}
          <Elevation
            d={shown}
            side={side}
            grid={tiled}
            z={tiled ? zoneSettings(shown, side) : { bottomM: 0 }}
          />
        </View>
      ) : (
        <View
          testID="compare-room"
          style={{
            height: wide ? Math.min(345, height * 0.45) : Math.min(223, Math.max(130, height * 0.225)),
          }}
        >
          <RoomView3D design={shown} cameraPreset={flat ? 'top' : 'isometric'} />
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: 9,
              left: 9,
              backgroundColor: '#FFFFFFF2',
              borderRadius: 8,
              paddingHorizontal: 9,
              paddingVertical: 4,
            }}
          >
            <Txt w="semibold" style={small}>
              {before ? 'Obecny projekt' : 'Próbka ' + letters[choices.indexOf(current)]}
            </Txt>
          </View>
        </View>
      )}
      <View style={row}>
        <Action
          id="compare-angle"
          label={flat ? 'Pokój 3D' : target === 'wall' ? 'Widok ściany' : 'Z góry'}
          press={() => showFlat(!flat)}
        />
        <Txt style={{ ...small, flex: 1 }}>Kolor i wzór są poglądowe.</Txt>
      </View>
    </View>
  );
  const picker = (
    <View style={{ gap: 9 }}>
      {hidden > 0 && (
        <Txt testID="compare-hidden" style={small}>
          Pominięte próbki lameli · {hidden}. Zachowujemy je dla ścian poza zasięgiem wody.
        </Txt>
      )}
      <DeliveryOptions form={delivery} prefix="sample" />
      {choices.map((choice, i) => {
        const shipment = orders?.[i]?.shipment;
        const extra = delivery.active ? orders?.[i]?.extra : choice.extra;
        const p = choice.product,
          picked = choice === current;
        return (
          <TouchableOpacity
            key={p.id}
            accessibilityRole="button"
            accessibilityState={{ selected: picked }}
            testID={'sample-' + i}
            onPress={() => choose(p.id)}
            style={{
              ...row,
              padding: 9,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: picked ? Colors.primary : Colors.border,
              backgroundColor: picked ? Colors.primaryBg : Colors.surface,
            }}
          >
            <View
              style={{
                width: 32,
                height: 38,
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 8,
                backgroundColor: p.color,
                borderWidth: 1,
                borderColor: Colors.border,
              }}
            >
              <View style={{ backgroundColor: '#FFFFFFED', borderRadius: 6, paddingHorizontal: 5 }}>
                <Txt w="semibold" style={{ ...small, color: Colors.text }}>
                  {letters[i]}
                </Txt>
              </View>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt
                numberOfLines={picked ? undefined : 2}
                style={{ ...small, color: Colors.text }}
                w="semibold"
              >
                {p.namePl}
              </Txt>
              {!!finishDescription(p) && (
                <Txt testID={'sample-appearance-' + i} style={{ ...small, color: Colors.text }}>
                  {finishDescription(p)}
                </Txt>
              )}
              <Txt style={small}>
                {storeLabel(p.sourceUrl) ?? 'Wzór'} ·{' '}
                {choice.covered
                  ? choice.line!.quantity +
                    ' ' +
                    saleUnit(p) +
                    ' · ' +
                    (choice.priced ? formatPln(choice.line!.totalPLN).replace(' ', '\u00a0') : 'Brak ceny')
                  : 'Bez powierzchni'}
              </Txt>
              {shipment && <FinishShippingLine fee={shipment} id={'sample-fee-' + i} separate />}
              {extra != null && hasGap && (
                <Txt w="semibold" style={{ ...small, color: extra ? Colors.textSecondary : green }}>
                  {extra
                    ? 'Więcej o ' + formatPln(delivery.active ? extra / 100 : extra)
                    : delivery.active
                      ? 'Najniższy koszt pokoju z dostawą'
                      : 'Najniższy koszt w porównaniu'}
                </Txt>
              )}
            </View>
            <Feather
              name={picked ? 'check-circle' : 'circle'}
              size={18}
              color={picked ? Colors.primary : Colors.textMuted}
            />
          </TouchableOpacity>
        );
      })}
      <Txt style={small}>
        {orders
          ? 'Przy próbce widać koszt zamówienia samego materiału na cały pokój. Niżej sprawdzisz wspólną dostawę z innymi zakupami.'
          : 'Przy każdej próbce widać ilość i koszt tego produktu w całym pokoju. Wspólne paczki liczymy razem.'}
      </Txt>
      {budget.missing > 0 && hasGap && (
        <Txt style={small}>
          Różnica obejmuje pozycje z ceną. Te same pozycje bez ceny występują w każdym wariancie.
        </Txt>
      )}
      {choices.length > 1 && !delivery.active && current.extra == null && (
        <Txt testID="compare-incomplete" style={{ ...small, color: '#8C3D0C' }}>
          Brakuje cen lub powierzchni do porównania. Nie wskazujemy najtańszego wariantu.
        </Txt>
      )}
      {choices.length > 1 && order && order.extra == null && (
        <Txt testID="compare-incomplete" style={{ ...small, color: '#8C3D0C' }}>
          Brakuje danych do porównania kosztu pokoju z dostawą. Sprawdź szczegóły poniżej.
        </Txt>
      )}
      <View style={{ ...row, alignItems: 'flex-start', paddingVertical: 6 }}>
        <Picture
          uri={product.image}
          title={product.namePl}
          id="sample"
          fallback={
            <View style={{ width: 58, height: 58, backgroundColor: product.color, borderRadius: 10 }} />
          }
        />
        <View style={{ flex: 1, gap: 4 }}>
          <Txt w="semibold" style={title}>
            {product.namePl}
          </Txt>
          <Txt style={small}>
            {formatPlNumber(qty.areaM2)} m² ·{' '}
            {qty.slats
              ? product.formatLabel
              : qty.strips != null
              ? qty.strips + ' pasów'
              : 'zapas ' + Math.round(product.wasteRatio * 100) + '%'}{' '}
            · {qty.packages} {saleUnit(product)} na wybraną powierzchnię
          </Txt>
          <Txt style={small}>
            {qty.unitPricePLN == null ? 'Brak ceny' : formatPln(qty.unitPricePLN) + ' / ' + saleUnit(product)}
            {manual ? ' · Twoja cena' : product.fetchedAt ? ' · ' + formatPlDate(product.fetchedAt) : ''}
          </Txt>
        </View>
      </View>
      {design.roomType === 'lazienka' && isLinerioPanel(product) && (
        <Txt style={{ ...small, color: '#854D0E' }}>{linerioLimit}</Txt>
      )}
      {qty.slats && <Txt style={small}>{usageLabel(qty)}</Txt>}
      {!!panelCondition(product.sourceUrl) && <Txt style={small}>{panelCondition(product.sourceUrl)}</Txt>}
      {glue && (
        <Txt testID="sample-glue" w="semibold" style={small}>
          Klej VOX na pokój · {glue.quantity} opak. · {glue.owned ? 'Mam już' : formatPln(glue.totalPLN).replace(' ', '\u00a0')}
        </Txt>
      )}
      {clinkerEligible(preview,product)&&<ClinkerBudget lines={budget.lines} prefix="sample"/>}
      {steguEligible(preview, product) && <GypsumBudget lines={budget.lines} prefix="sample" />}
      {manualMount && (
        <Txt testID="sample-mount" w="semibold" style={small}>
          {manualMount.missing
            ? 'Mocowanie · do wyceny w zł/m²'
            : 'Mocowanie według Twojej stawki · ' + formatPln(manualMount.totalPLN).replace(' ', '\u00a0')}
        </Txt>
      )}
      {!manual && line && (
        <TilePriceChange url={product.sourceUrl} price={line.unitPricePLN} unit={line.unit} packages={line.quantity} />
      )}
      {order ? (
        <SampleBudget order={order} />
      ) : (
        <View
          testID="compare-budget"
          style={{ padding: 12, borderRadius: 12, backgroundColor: '#F1F5F9', gap: 4 }}
        >
          <Txt w="semibold" style={small}>
            {budget.missing ? 'Suma częściowa' : 'Koszt pokoju'} po zmianie
          </Txt>
          <Txt w="bold" style={{ ...title, fontSize: 21, lineHeight: 26 }}>
            {formatPln(budget.cents / 100)}
          </Txt>
          {delta != null && (
            <Txt w="semibold" style={{ ...small, color: delta < 0 ? green : Colors.text }}>
              {delta === 0
                ? 'Bez zmiany kosztu'
                : (delta > 0 ? 'Więcej o ' : 'Mniej o ') + formatPln(Math.abs(delta)) + ' względem projektu'}
            </Txt>
          )}
          {budget.missing > 0 && <Txt style={small}>Pozycje bez ceny · {budget.missing}</Txt>}
          <Txt style={small}>Materiały i wyposażenie bez robocizny i dostawy. Ceny mogą się zmienić.</Txt>
        </View>
      )}
      {prior && (
        <Txt style={small}>
          Obmiar zastąpi wpis z listy zakupów ({prior.quantity} {prior.unit}).
        </Txt>
      )}
      <TouchableOpacity
        accessibilityRole="button"
        testID="sample-remove"
        style={{ ...row, minHeight: 42 }}
        onPress={() => {
          if (choices.length === 1) close();
          else choose(choices.find((o) => o !== current)!.product.id);
          remove(product.id);
        }}
      >
        <Feather name="trash-2" size={16} color={Colors.textSecondary} />
        <Txt style={small}>Usuń z porównania</Txt>
      </TouchableOpacity>
    </View>
  );
  return (
    <Modal transparent animationType="fade" visible onRequestClose={close}>
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'rgba(15,23,42,0.5)',
          paddingHorizontal: width < 360 ? 7 : 12,
          paddingVertical: height < 540 ? 10 : 32,
        }}
      >
        <View
          testID="compare-dialog"
          style={{
            width: '100%',
            maxWidth: 880,
            flex: 1,
            maxHeight: 825,
            backgroundColor: Colors.surface,
            borderRadius: 20,
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              ...row,
              justifyContent: 'space-between',
              paddingHorizontal: 14,
              paddingVertical: 9,
              borderBottomWidth: 1,
              borderColor: Colors.border,
            }}
          >
            <Txt w="bold" style={{ ...title, fontSize: 17, flex: 1 }}>
              Porównaj · {choices.length}{hidden ? '' : '/' + SAMPLE_LIMIT}
            </Txt>
            <Action id="compare-close" label="Zamknij" press={close} />
          </View>
          {wide ? (
            <View style={{ flex: 1, flexDirection: 'row' }}>
              <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 12 }}>
                {view}
              </ScrollView>
              <ScrollView
                ref={scroll}
                keyboardShouldPersistTaps="handled"
                style={{ flex: 1 }}
                contentContainerStyle={{ padding: 12 }}
              >
                {picker}
              </ScrollView>
            </View>
          ) : (
            <ScrollView
              ref={scroll}
              keyboardShouldPersistTaps="handled"
              style={{ flex: 1 }}
              contentContainerStyle={{ padding: 12, gap: 12 }}
            >
              {view}
              {picker}
            </ScrollView>
          )}
          <View style={{ gap: 7, padding: 10, borderTopWidth: 1, borderColor: Colors.border }}>
            <Txt numberOfLines={2} style={small} w="semibold" testID="sample-summary">
              {before
                ? 'Obecny projekt'
                : letters[choices.indexOf(current)] +
                  ' · ' +
                  (!covered
                    ? 'Brak powierzchni'
                    : current.priced && line
                      ? order?.shipment?.total != null
                        ? formatPln(order.shipment.total / 100) + ' z dostawą'
                        : formatPln(line.totalPLN) + (order ? ' bez dostawy' : '')
                      : 'Brak ceny') +
                  ' · ' +
                  product.namePl}
            </Txt>
            <View style={{ ...row, flexWrap: 'wrap' }}>
              {stored.length < SAMPLE_LIMIT && (
                <Action id="compare-more" label="+ Dodaj próbkę" press={close} />
              )}
              <TouchableOpacity
                accessibilityRole="button"
                disabled={!covered || before}
                testID="compare-apply"
                onPress={() => {
                  apply(product);
                  close();
                }}
                style={{
                  flex: 1,
                  minWidth: 134,
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: 44,
                  paddingHorizontal: 8,
                  borderRadius: 11,
                  backgroundColor: !covered || before ? Colors.textMuted : Colors.primary,
                }}
              >
                <Txt w="semibold" style={{ fontSize: 14, color: 'white', textAlign: 'center' }}>
                  Zastosuj {letters[choices.indexOf(current)]}
                </Txt>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}
