import React, { useState } from 'react';
import { Linking, TouchableOpacity, View, StyleSheet } from 'react-native';
import { Txt } from '@/components/ui/Txt';
import { Colors as C } from '@/constants/colors';
import {
  castAmount,
  massLabel,
  castChecked,
  castTariffUrl,
  type CastEstimate,
} from '@/features/room-designer/cast-delivery';
import { formatPlDate } from '@/features/room-designer/room-cost';

export function CastDeliveryHint({
  estimate,
  limit,
  separate,
  id,
}: {
  estimate: CastEstimate;
  limit?: number;
  separate?: boolean;
  id?: string;
}) {
  const [detail, show] = useState(false);
  const { rate, maxGrams } = estimate;
  const weight = massLabel(estimate);
  if (!rate)
    return (
      <Txt style={styles.text}>
        {weight} ·{' '}
        {maxGrams > 700000
          ? 'Powyżej limitu DPD 700 kg. Sprawdź transport ze sklepu.'
          : 'Dostawa do potwierdzenia w sklepie.'}
      </Txt>
    );
  const delta = limit != null ? limit - rate.highTotal : undefined;
  return (
    <View style={styles.box} testID={id}>
      <Txt w="semibold" style={styles.main}>
        {separate ? 'Osobno z DPD ok. ' : 'Z DPD ok. '}
        {castAmount(rate.lowTotal, rate.highTotal)}
      </Txt>
      <Txt style={styles.text}>
        Produkty {weight} · dostawa {castAmount(rate.minFee, rate.maxFee)}
      </Txt>
      {delta != null && rate.minFee === rate.maxFee && (
        <Txt style={styles.text}>
          {delta === 0
            ? 'Przy tej stawce wykorzystasz cały budżet.'
            : delta < 0
              ? 'Przy tej stawce zabraknie ' + castAmount(-delta, -delta) + '.'
              : 'Przy tej stawce zostanie ' + castAmount(delta, delta) + '.'}
        </Txt>
      )}
      <Txt style={styles.check}>Dostawa do potwierdzenia w sklepie</Txt>
      <TouchableOpacity
        testID={id && id + '-why'}
        accessibilityRole="button"
        accessibilityState={{ expanded: detail }}
        style={styles.touch}
        onPress={() => show(!detail)}
      >
        <Txt style={styles.link} w="semibold">
          {detail ? 'Ukryj wyjaśnienie' : 'Skąd ten szacunek?'}
        </Txt>
      </TouchableOpacity>
      {detail && (
        <View style={{ gap: 4 }} testID={id && id + '-detail'}>
          <Txt style={styles.text}>
            Przyjmujemy jedną przesyłkę według masy produktów. Opakowania i paleta mogą zwiększyć koszt.
            Potwierdź dostępność DPD dla swojego kodu w koszyku Castoramy.
          </Txt>
          {rate.minFee !== rate.maxFee && (
            <Txt style={styles.text}>Masa wypada na granicy dwóch stawek. Pokazujemy obie.</Txt>
          )}
          <TouchableOpacity
            accessibilityRole="link"
            style={styles.touch}
            onPress={() => void Linking.openURL(castTariffUrl)}
          >
            <Txt style={styles.link} w="semibold">
              Cennik Castoramy · {formatPlDate(castChecked)} ↗
            </Txt>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
const small = { fontSize: 13, lineHeight: 18 };
const styles = StyleSheet.create({
  box: {
    backgroundColor: C.surface,
    borderLeftWidth: 3,
    borderColor: C.primary,
    paddingLeft: 9,
    gap: 3,
    marginVertical: 3,
  },
  main: { fontSize: 15, lineHeight: 21, color: C.text },
  text: { ...small, color: C.textSecondary },
  check: { ...small, color: '#92400e' },
  link: { ...small, color: C.primaryDark },
  touch: { minHeight: 36, justifyContent: 'center' },
});
