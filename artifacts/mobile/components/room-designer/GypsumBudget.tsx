import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Txt } from '@/components/ui/Txt';
import { Colors as C } from '@/constants/colors';
import { formatPln, keepUnits, type CostLine } from '@/features/room-designer/room-cost';
import { isClinkerSupply, isSteguSupply } from '@/features/room-designer/wall-supplies';
import { Picture } from './ShopSearch';

const cash = (n: number) => formatPln(n).replace(' zł', '\u00a0zł');

type Props = { lines: readonly CostLine[]; prefix: 'estimate' | 'sample' };
export function GypsumBudget(props: Props) {
  return <WallBudget {...props} />;
}
export function ClinkerBudget(props: Props) {
  return <WallBudget {...props} clinker />;
}
function WallBudget({ lines, prefix, clinker }: Props & { clinker?: boolean }) {
  const [details, expand] = useState(false);
  const items = lines.filter((l) => (clinker ? isClinkerSupply(l.id) : isSteguSupply(l.id)));
  if (!items.length) return null;
  const total = items.reduce((sum, l) => sum + Math.round(l.totalPLN * 100), 0) / 100;
  const id = prefix + (clinker ? '-clinker' : '-gypsum');
  return (
    <View style={s.card} testID={id}>
      <Txt w="bold" style={s.title}>
        Materiały do montażu · {cash(total)}
      </Txt>
      <Txt style={s.small}>
        {clinker ? 'Klinkier · Leroy Merlin' : 'Stegu'} · szacunek na cały pokój, bez robocizny
      </Txt>
      {items.map((line) => (
        <View key={line.id} style={s.row}>
          {(prefix === 'estimate' || details) && line.image && <Picture uri={line.image} title={line.name} />}
          <View style={s.content}>
            <Txt w="semibold" style={s.text}>
              {keepUnits(line.name)}
            </Txt>
            <Txt style={s.text}>
              {line.quantity} {line.unit}
              {line.owned ? ' · Bez dopłaty' : ' × ' + cash(line.unitPricePLN) + ' = ' + cash(line.totalPLN)}
            </Txt>
          </View>
        </View>
      ))}
      <Txt style={s.small}>
        {clinker
          ? 'Dla suchej, chłonnej ściany mineralnej. Sprawdź głębokość spoiny i zrób próbę fugowania.'
          : 'Przyjęto suche podłoże mineralne i jedną warstwę impregnatu. Sprawdź wydajność na opakowaniu.'}
      </Txt>
      <TouchableOpacity
        testID={id + '-toggle'}
        accessibilityRole="button"
        accessibilityState={{ expanded: details }}
        onPress={() => expand(!details)}
        style={s.toggle}
      >
        <Txt w="semibold" style={s.link}>
          {details ? 'Ukryj obliczenia' : 'Jak liczymy zużycie?'}
        </Txt>
      </TouchableOpacity>
      {details && (
        <View testID={id + '-details'} style={s.details}>
          {items
            .filter((line, i) => items.findIndex((other) => other.note === line.note) === i)
            .map((line) => (
              <View key={line.id}>
                <Txt w="semibold" style={s.text}>
                  {keepUnits(
                    items
                      .filter((other) => other.note === line.note)
                      .map((row) => row.name)
                      .join(' + ')
                  )}
                </Txt>
                <Txt style={s.small}>{keepUnits(line.note)}</Txt>
              </View>
            ))}
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.surface,
    gap: 6,
  },
  title: { fontSize: 15, lineHeight: 21, color: C.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 3 },
  content: { flex: 1, minWidth: 0, gap: 2 },
  text: { fontSize: 14, lineHeight: 20, color: C.text },
  small: { fontSize: 13, lineHeight: 18, color: C.textSecondary },
  toggle: { minHeight: 44, justifyContent: 'center', alignItems: 'flex-start' },
  link: { fontSize: 14, lineHeight: 20, color: C.primaryDark },
  details: { gap: 10 },
});
