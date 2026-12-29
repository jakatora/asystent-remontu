import React, { useState } from 'react';
import { Switch, TextInput, TouchableOpacity, View } from 'react-native';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';
import {
  categoryLabel,
  estimateRoomCost,
  formatPln,
  formatPlNumber,
  type CostCategory,
} from '@/features/room-designer/room-cost';
import type { RoomDesign } from '@/types/room-designer';

const ORDER: CostCategory[] = ['podloga', 'sciany', 'wykonczenie', 'wyposazenie', 'instalacje', 'robocizna'];

export function RoomCostSummary({ design, onPress }: { design: RoomDesign; onPress: () => void }) {
  const cost = estimateRoomCost(design);
  const finishes = cost.byCategory.podloga + cost.byCategory.sciany + cost.byCategory.wykonczenie;
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Otwórz kosztorys pomieszczenia"
      style={{ marginHorizontal: 12, marginBottom: 6, backgroundColor: Colors.surface, borderRadius: 14, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: 12, paddingVertical: 8 }}
    >
      <Txt w="semibold" style={{ fontSize: 13, color: Colors.text }}>
        Koszt pomieszczenia: {formatPln(cost.totalPLN)}
      </Txt>
      <Txt style={{ fontSize: 11, color: Colors.textMuted }}>
        Cena orientacyjna · wykończenie {formatPln(finishes)} · wyposażenie {formatPln(cost.byCategory.wyposazenie)} · instalacje {formatPln(cost.byCategory.instalacje)}
        {cost.includeLabor ? ` · robocizna ${formatPln(cost.laborTotalPLN)}` : ''}
      </Txt>
    </TouchableOpacity>
  );
}

export function RoomCostBreakdown({
  design,
  onToggleLabor,
  onEditPrice,
}: {
  design: RoomDesign;
  onToggleLabor: () => void;
  onEditPrice: (key: string, pricePLN: number) => void;
}) {
  const cost = estimateRoomCost(design);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [showZero, setShowZero] = useState(false);
  const visible = ORDER.filter((category) => showZero || cost.byCategory[category] > 0 || (category === 'robocizna' && design.includeLabor));
  const hiddenZero = ORDER.filter((category) => !visible.includes(category));

  return (
    <View style={{ backgroundColor: Colors.surface, borderRadius: 16, borderWidth: 1, borderColor: Colors.border, padding: 12, gap: 8 }}>
      <Txt w="semibold" style={{ fontSize: 15, color: Colors.text }}>Kosztorys pomieszczenia</Txt>
      <Txt style={{ fontSize: 12, color: Colors.textSecondary }}>
        Suma {formatPln(cost.totalPLN)} · cena orientacyjna, aktualizuje się przy zmianie materiałów, wyposażenia i wymiarów.
      </Txt>
      {visible.map((category) => (
        <View key={category} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Txt style={{ fontSize: 13, color: Colors.text }}>{categoryLabel(category)}</Txt>
          <Txt w="semibold" style={{ fontSize: 13, color: Colors.text }}>{formatPln(cost.byCategory[category])}</Txt>
        </View>
      ))}
      {hiddenZero.length > 0 && (
        <TouchableOpacity onPress={() => setShowZero((value) => !value)}>
          <Txt style={{ fontSize: 12, color: Colors.primary }}>
            {showZero ? 'Ukryj puste kategorie' : `Pokaż puste kategorie (${hiddenZero.length})`}
          </Txt>
        </TouchableOpacity>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 }}>
        <View style={{ flex: 1, paddingRight: 8 }}>
          <Txt w="semibold" style={{ fontSize: 13, color: Colors.text }}>Dolicz robociznę</Txt>
          <Txt style={{ fontSize: 11, color: Colors.textMuted }}>Cena orientacyjna ze stawek w aplikacji</Txt>
        </View>
        <Switch
          value={design.includeLabor === true}
          onValueChange={onToggleLabor}
          trackColor={{ true: Colors.primary, false: Colors.border }}
        />
      </View>
      {cost.lines.filter((line) => line.totalPLN > 0 || line.category !== 'robocizna').map((line) => (
        <View key={line.id} style={{ borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: 8, gap: 4 }}>
          <Txt w="semibold" style={{ fontSize: 12, color: Colors.text }}>{line.name}</Txt>
          <Txt style={{ fontSize: 11, color: Colors.textSecondary }}>
            {formatPlNumber(line.quantity, line.unit === 'opak.' || line.unit === 'szt.' || line.unit === 'pusz.' || line.unit === 'worek' ? 0 : 2)} {line.unit === 'worek' && line.quantity !== 1 ? 'worków' : line.unit} · {formatPln(line.totalPLN)} · {line.priceKind === 'zweryfikowana' ? 'cena z karty sklepu' : 'cena orientacyjna'}
          </Txt>
          <Txt style={{ fontSize: 10, color: Colors.textMuted }}>{line.note}</Txt>
          <Txt style={{ fontSize: 11, color: Colors.textSecondary }}>Cena ({line.priceUnit})</Txt>
          <TextInput
            value={drafts[line.editableKey] ?? formatPlNumber(line.unitPricePLN, 2)}
            onChangeText={(value) => setDrafts((current) => ({ ...current, [line.editableKey]: value }))}
            onEndEditing={() => {
              const parsed = Number((drafts[line.editableKey] ?? formatPlNumber(line.unitPricePLN, 2)).replace(',', '.'));
              if (Number.isFinite(parsed)) onEditPrice(line.editableKey, parsed);
            }}
            keyboardType="decimal-pad"
            placeholder={`Cena w ${line.priceUnit}`}
            placeholderTextColor={Colors.textMuted}
            style={{ borderWidth: 1, borderColor: Colors.border, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 6, color: Colors.text, fontSize: 12, backgroundColor: Colors.surface }}
          />
        </View>
      ))}
    </View>
  );
}
