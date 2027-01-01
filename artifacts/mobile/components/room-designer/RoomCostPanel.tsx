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
import { budgetStatus, suggestBudgetAlternatives, type BudgetSuggestion } from '@/features/room-designer/budget';
import type { RoomDesign } from '@/types/room-designer';

const ORDER: CostCategory[] = ['podloga', 'sciany', 'wykonczenie', 'wyposazenie', 'instalacje', 'robocizna'];

export function RoomCostSummary({ design, onPress, compact = false }: { design: RoomDesign; onPress: () => void; compact?: boolean }) {
  const cost = estimateRoomCost(design);
  const finishes = cost.byCategory.podloga + cost.byCategory.sciany + cost.byCategory.wykonczenie;
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Otwórz kosztorys pomieszczenia"
      style={{ marginHorizontal: 12, marginBottom: 6, backgroundColor: Colors.surface, borderRadius: 14, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: 12, paddingVertical: compact ? 6 : 8 }}
    >
      <Txt w="semibold" style={{ fontSize: 13, color: Colors.text }}>
        Koszt pomieszczenia: {formatPln(cost.totalPLN)}
      </Txt>
      {compact ? null : (
        <Txt style={{ fontSize: 11, color: Colors.textMuted }}>
          Cena orientacyjna · materiały wykończeniowe {formatPln(finishes)} · wyposażenie {formatPln(cost.byCategory.wyposazenie)} · instalacje {formatPln(cost.byCategory.instalacje)}
          {cost.includeLabor ? ` · robocizna ${formatPln(cost.laborTotalPLN)}` : ''}
        </Txt>
      )}
      {design.targetBudgetPLN != null && (
        <Txt style={{ fontSize: 11, color: budgetStatus(design).overPLN > 0 ? Colors.danger : Colors.success }}>
          {budgetStatus(design).overPLN > 0
            ? `Ponad budżet o ${formatPln(budgetStatus(design).overPLN)}`
            : `Zostaje ${formatPln(budgetStatus(design).remainingPLN ?? 0)} z ${formatPln(design.targetBudgetPLN)}`}
        </Txt>
      )}
    </TouchableOpacity>
  );
}

export function RoomCostBreakdown({
  design,
  onToggleLabor,
  onEditPrice,
  onToggleOwned,
  onSetBudget,
  onApplySuggestion,
}: {
  design: RoomDesign;
  onToggleLabor: () => void;
  onEditPrice: (key: string, pricePLN: number) => void;
  onToggleOwned?: (itemId: string) => void;
  onSetBudget?: (budgetPLN?: number) => void;
  onApplySuggestion?: (suggestion: BudgetSuggestion) => void;
}) {
  const cost = estimateRoomCost(design);
  const budget = budgetStatus(design);
  const suggestions = budget.overPLN > 0 ? suggestBudgetAlternatives(design) : [];
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [openCategory, setOpenCategory] = useState<CostCategory | null>('wykonczenie');
  const [openLine, setOpenLine] = useState<string | null>(null);
  const visible = ORDER.filter((category) => cost.byCategory[category] > 0 || (category === 'robocizna' && design.includeLabor) || cost.lines.some((line) => line.category === category && line.note.includes('mam już')));

  return (
    <View style={{ backgroundColor: Colors.surface, borderRadius: 16, borderWidth: 1, borderColor: Colors.border, padding: 12, gap: 8 }}>
      <Txt w="semibold" style={{ fontSize: 15, color: Colors.text }}>Kosztorys pomieszczenia</Txt>
      <Txt style={{ fontSize: 12, color: Colors.textSecondary }}>
        Suma {formatPln(cost.totalPLN)} · cena orientacyjna.
      </Txt>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Txt w="semibold" style={{ fontSize: 13, color: Colors.text, flex: 1 }}>Budżet docelowy</Txt>
        <TextInput
          defaultValue={design.targetBudgetPLN != null ? String(design.targetBudgetPLN).replace('.', ',') : ''}
          keyboardType="decimal-pad"
          placeholder="np. 6000"
          onEndEditing={(event) => {
            const parsed = Number(event.nativeEvent.text.replace(',', '.'));
            onSetBudget?.(Number.isFinite(parsed) && parsed > 0 ? parsed : undefined);
          }}
          style={{ width: 96, borderWidth: 1, borderColor: Colors.border, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, color: Colors.text, backgroundColor: Colors.background }}
        />
      </View>
      {budget.remainingPLN != null && (
        <Txt style={{ fontSize: 12, color: budget.overPLN > 0 ? Colors.danger : Colors.success }}>
          {budget.overPLN > 0 ? `Ponad budżet o ${formatPln(budget.overPLN)}` : `Zostaje ${formatPln(budget.remainingPLN)}`}
        </Txt>
      )}
      {suggestions.map((suggestion) => (
        <TouchableOpacity key={suggestion.id} onPress={() => onApplySuggestion?.(suggestion)} style={{ borderWidth: 1, borderColor: Colors.border, borderRadius: 10, padding: 8 }}>
          <Txt style={{ fontSize: 12, color: Colors.text }}>{suggestion.labelPl} · oszczędność {formatPln(suggestion.savingPLN)}</Txt>
        </TouchableOpacity>
      ))}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 }}>
        <Txt w="semibold" style={{ fontSize: 13, color: Colors.text }}>Dolicz robociznę</Txt>
        <Switch
          value={design.includeLabor === true}
          onValueChange={onToggleLabor}
          trackColor={{ true: Colors.primary, false: Colors.border }}
        />
      </View>
      {visible.map((category) => {
        const lines = cost.lines.filter((line) => line.category === category && (line.totalPLN > 0 || line.note.includes('mam już')));
        const open = openCategory === category;
        return (
          <View key={category} style={{ borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: 6 }}>
            <TouchableOpacity onPress={() => setOpenCategory(open ? null : category)} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Txt w="semibold" style={{ fontSize: 13, color: Colors.text }}>{open ? '▾' : '▸'} {categoryLabel(category)}</Txt>
              <Txt w="semibold" style={{ fontSize: 13, color: Colors.text }}>{formatPln(cost.byCategory[category])}</Txt>
            </TouchableOpacity>
            {open && lines.map((line) => {
              const expanded = openLine === line.id;
              const owned = line.note.includes('mam już');
              return (
                <View key={line.id} style={{ paddingTop: 6, gap: 4 }}>
                  <TouchableOpacity onPress={() => setOpenLine(expanded ? null : line.id)}>
                    <Txt style={{ fontSize: 12, color: Colors.text }}>{line.name}</Txt>
                    <Txt style={{ fontSize: 11, color: Colors.textSecondary }}>
                      {formatPlNumber(line.quantity, line.unit === 'opak.' || line.unit === 'szt.' || line.unit === 'pusz.' || line.unit === 'worek' ? 0 : 2)} {line.unit === 'worek' && line.quantity !== 1 ? 'worków' : line.unit} · {formatPln(line.totalPLN)}
                    </Txt>
                  </TouchableOpacity>
                  {expanded && (
                    <View style={{ gap: 4 }}>
                      <Txt style={{ fontSize: 10, color: Colors.textMuted }}>{line.note}</Txt>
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
                      {onToggleOwned && (line.category === 'wyposazenie' || line.category === 'instalacje') && (
                        <TouchableOpacity onPress={() => onToggleOwned(line.id)}>
                          <Txt style={{ fontSize: 12, color: Colors.primary }}>{owned ? 'Uwzględnij w koszcie' : 'Mam już'}</Txt>
                        </TouchableOpacity>
                      )}
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        );
      })}
    </View>
  );
}
