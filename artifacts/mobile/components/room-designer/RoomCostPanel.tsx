import React, { useState } from 'react';
import { TextInput, TouchableOpacity, View } from 'react-native';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';
import { categoryLabel, estimateRoomCost, formatPln, type CostCategory } from '@/features/room-designer/room-cost';
import type { RoomDesign } from '@/types/room-designer';

const ORDER: CostCategory[] = ['podloga', 'sciany', 'wykonczenie', 'wyposazenie', 'instalacje', 'robocizna'];

export function RoomCostSummary({ design }: { design: RoomDesign }) {
  const cost = estimateRoomCost(design);
  return (
    <View style={{ marginHorizontal: 12, marginBottom: 6, backgroundColor: Colors.surface, borderRadius: 12, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: 10, paddingVertical: 8 }}>
      <Txt w="semibold" style={{ fontSize: 13, color: Colors.text }}>
        Koszt pomieszczenia: {formatPln(cost.totalPLN)}
      </Txt>
      <Txt style={{ fontSize: 11, color: Colors.textMuted }}>
        Cena orientacyjna · materiały {formatPln(cost.materialsTotalPLN)}
        {cost.includeLabor ? ` · robocizna ${formatPln(cost.laborTotalPLN)}` : ''}
      </Txt>
    </View>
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
  return (
    <View style={{ gap: 8 }}>
      <Txt w="semibold" style={{ fontSize: 14, color: Colors.text }}>Kosztorys pomieszczenia</Txt>
      <Txt style={{ fontSize: 12, color: Colors.textSecondary }}>
        Suma {formatPln(cost.totalPLN)} · cena orientacyjna, aktualizuje się przy zmianie materiałów, wyposażenia i wymiarów.
      </Txt>
      {ORDER.map((category) => (
        <View key={category} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Txt style={{ fontSize: 12, color: Colors.text }}>{categoryLabel(category)}</Txt>
          <Txt w="semibold" style={{ fontSize: 12, color: Colors.text }}>{formatPln(cost.byCategory[category])}</Txt>
        </View>
      ))}
      <TouchableOpacity onPress={onToggleLabor} style={{ alignSelf: 'flex-start', paddingVertical: 4 }}>
        <Txt style={{ fontSize: 12, color: Colors.primary }}>
          {design.includeLabor ? 'Ukryj robociznę' : 'Dolicz robociznę (cena orientacyjna)'}
        </Txt>
      </TouchableOpacity>
      {cost.lines.map((line) => (
        <View key={line.id} style={{ borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: 6, gap: 2 }}>
          <Txt w="semibold" style={{ fontSize: 12, color: Colors.text }}>{line.name}</Txt>
          <Txt style={{ fontSize: 11, color: Colors.textSecondary }}>
            {line.quantity} {line.unit} · {formatPln(line.totalPLN)} · {line.priceKind === 'zweryfikowana' ? 'cena z karty sklepu' : 'cena orientacyjna'}
          </Txt>
          <Txt style={{ fontSize: 10, color: Colors.textMuted }}>{line.note}</Txt>
          <TextInput
            value={drafts[line.editableKey] ?? String(line.unitPricePLN)}
            onChangeText={(value) => setDrafts((current) => ({ ...current, [line.editableKey]: value }))}
            onEndEditing={() => {
              const parsed = Number((drafts[line.editableKey] ?? '').replace(',', '.'));
              if (Number.isFinite(parsed)) onEditPrice(line.editableKey, parsed);
            }}
            keyboardType="decimal-pad"
            placeholder="Cena jednostkowa"
            placeholderTextColor={Colors.textMuted}
            style={{ borderWidth: 1, borderColor: Colors.border, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, color: Colors.text, fontSize: 12 }}
          />
        </View>
      ))}
    </View>
  );
}
