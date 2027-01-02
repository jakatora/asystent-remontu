import { cartonContents } from '@/features/room-designer/cartons';
import React, { useState } from 'react';
import { Linking, Switch, TextInput, TouchableOpacity, View } from 'react-native';
import { Txt } from '@/components/ui/Txt';
import { PrintRoomList } from './PrintRoomList';
import { estimateFacts, withoutRepeatedCode } from '@/features/room-designer/purchase-report';
import { TilePriceChange } from './TilePriceChange';
import { Colors } from '@/constants/colors';
import {
  categoryLabel,
  estimateRoomCost,
  formatPln,
  formatPlNumber,
  unitFor,
  type CostCategory,
} from '@/features/room-designer/room-cost';
import type { RoomDesign } from '@/types/room-designer';
import { InstallationPlanner, type PlannerTab } from './InstallationPlanner';
import type { EditorAction } from '@/features/room-designer/reducer';
import { Picture } from './ShopSearch';

const ORDER: CostCategory[] = ['podloga', 'sciany', 'wykonczenie', 'wyposazenie', 'instalacje', 'robocizna'];

export function RoomCostSummary({
  design,
  onPress,
  compact = false,
}: {
  design: RoomDesign;
  onPress: () => void;
  compact?: boolean;
}) {
  const cost = estimateRoomCost(design);
  const finishes = cost.byCategory.podloga + cost.byCategory.sciany + cost.byCategory.wykonczenie;
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Otwórz kosztorys pomieszczenia"
      style={{
        marginHorizontal: 12,
        marginBottom: 6,
        backgroundColor: Colors.surface,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: Colors.border,
        paddingHorizontal: 12,
        paddingVertical: compact ? 6 : 8,
      }}
    >
      <Txt w="semibold" style={{ fontSize: 13, color: Colors.text }}>
        {cost.missingCount ? 'Suma częściowa' : 'Koszt pomieszczenia'} · {formatPln(cost.totalPLN)}
        {cost.missingCount ? ' · Bez ceny ' + cost.missingCount : ''}
      </Txt>
      {compact ? null : (
        <Txt style={{ fontSize: 11, color: Colors.textMuted }}>
          Cena orientacyjna · materiały wykończeniowe {formatPln(finishes)} · wyposażenie{' '}
          {formatPln(cost.byCategory.wyposazenie)} · instalacje {formatPln(cost.byCategory.instalacje)}
          {cost.includeLabor ? ` · robocizna ${formatPln(cost.laborTotalPLN)}` : ''}
        </Txt>
      )}
    </TouchableOpacity>
  );
}

export function RoomCostBreakdown({
  design,
  dispatch,
  onToggleLabor,
  onEditPrice,
  onToggleOwned,
}: {
  design: RoomDesign;
  dispatch?: (action: EditorAction) => void;
  onToggleLabor: () => void;
  onEditPrice: (key: string, pricePLN: number) => void;
  onToggleOwned?: (itemId: string) => void;
}) {
  const cost = estimateRoomCost(design);
  const [planner, showPlanner] = useState<PlannerTab>();
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [openCategory, setOpenCategory] = useState<CostCategory | null>('wykonczenie');
  const [openLine, setOpenLine] = useState<string | null>(null);
  const visible = ORDER.filter((category) => cost.lines.some((line) => line.category === category));
  return (
    <View
      style={{
        backgroundColor: Colors.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: Colors.border,
        padding: 12,
        gap: 8,
      }}
    >
      <Txt w="semibold" style={{ fontSize: 15, color: Colors.text }}>
        Kosztorys pomieszczenia
      </Txt>
      <Txt style={{ fontSize: 12, color: Colors.textSecondary }}>
        {cost.missingCount ? 'Suma częściowa' : 'Suma'} {formatPln(cost.totalPLN)} · ceny orientacyjne
        {cost.missingCount ? ' · Brak ceny dla ' + cost.missingCount + ' poz. Wybierz pozycję, aby wpisać cenę.' : ''}
      </Txt>
      <PrintRoomList name={design.name} cost={cost} />
      {dispatch && <InstallationPlanner design={design} lines={cost.lines} dispatch={dispatch} tab={planner} choose={showPlanner}/>}
      <View
        style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 }}
      >
        <Txt w="semibold" style={{ fontSize: 13, color: Colors.text }}>
          Dolicz robociznę
        </Txt>
        <Switch
          value={design.includeLabor === true}
          onValueChange={onToggleLabor}
          trackColor={{ true: Colors.primary, false: Colors.border }}
        />
      </View>
      {visible.map((category) => {
        const lines = cost.lines.filter((line) => line.category === category);
        const open = openCategory === category;
        return (
          <View key={category} style={{ borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: 6 }}>
            <TouchableOpacity
              testID={'cost-group-' + category}
              accessibilityRole="button"
              accessibilityState={{ expanded: open }}
              onPress={() => setOpenCategory(open ? null : category)}
              style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 40 }}
            >
              <Txt w="semibold" style={{ fontSize: 13, color: Colors.text }}>
                {open ? '▾' : '▸'} {categoryLabel(category)}
              </Txt>
              <Txt w="semibold" style={{ fontSize: 13, color: Colors.text }}>
                {lines.every((line) => line.missing) ? 'Brak ceny' : formatPln(cost.byCategory[category])}
              </Txt>
            </TouchableOpacity>
            {open &&
              lines.map((line) => {
                const expanded = openLine === line.id;
                const contents = line.unit==='opak.' && !line.missing ? cartonContents(line.url,line.quantity) : undefined;
                const owned = line.owned;
                const facts = expanded ? estimateFacts(line) : undefined;
                return (
                  <View key={line.id} style={{ paddingTop: 6, gap: 4 }}>
                    <TouchableOpacity
                      accessibilityRole="button"
                      testID={'cost-line-'+line.id}
                      accessibilityState={{ expanded }}
                      style={{ flexDirection: 'row', gap: 10, alignItems: 'center', minHeight: 44 }}
                      onPress={() => setOpenLine(expanded ? null : line.id)}
                    >
                      {line.image && <Picture uri={line.image} fallback={<></>} />}
                      <View style={{ flex: 1, gap: 2 }}>
                        <Txt style={{ fontSize: 14, color: Colors.text }}>
                          {owned ? line.name.replace(/ · mam już$/i, '') : line.name}
                        </Txt>
                        <Txt style={{ fontSize: 13, color: Colors.textSecondary }}>
                          {formatPlNumber(
                            line.quantity,
                            line.unit === 'opak.' ||
                              line.unit === 'szt.' ||
                              line.unit === 'kpl.' ||
                              line.unit === 'pusz.' ||
                              line.unit === 'rol.' ||
                              line.unit === 'worek'
                              ? 0
                              : 2
                          )}{' '}
                          {unitFor(line.quantity,line.unit)} ·{' '}
                          {owned ? 'Mam już' : line.missing ? 'Brak ceny' : formatPln(line.totalPLN)}
                        </Txt>
                        {line.packDemand && !owned && !line.missing && design.priceOverrides?.[line.editableKey] == null && (
                          <TilePriceChange url={line.url} price={line.unitPricePLN} unit={line.unit} packages={line.quantity} />
                        )}
                        {!!contents && !owned && (
                          <Txt style={{fontSize:13,lineHeight:19,color:Colors.textSecondary}}>{contents} · {formatPln(line.unitPricePLN)} / opak.</Txt>
                        )}
                      </View>
                    </TouchableOpacity>
                    {expanded && (
                      <View style={{ gap: 4 }}>
                        {!!line.note && !(owned && line.note === 'Mam już') && (
                          <Txt style={{ fontSize: 13, color: Colors.textSecondary }}>{withoutRepeatedCode(line.note, facts?.code)}</Txt>
                        )}
                        {dispatch && line.supply?.family && <TouchableOpacity style={{paddingVertical:10}} accessibilityRole="button"
                           onPress={()=>showPlanner(line.supply?.family)}>
                           <Txt w="semibold" style={{fontSize:14,color:Colors.primary}}>Porównaj opakowania</Txt>
                        </TouchableOpacity>}
                        {!!facts?.code && (
                          <Txt selectable style={{ fontSize: 13, lineHeight: 18, color: Colors.text }}>
                            {facts.code}
                          </Txt>
                        )}
                        {facts?.retired && !owned && !line.note.includes(facts.warning) && (
                          <Txt style={{ fontSize: 13, lineHeight: 18, color: Colors.text }}>{facts.warning}.</Txt>
                        )}
                        {!!facts?.link && (
                          <TouchableOpacity onPress={() => void Linking.openURL(facts.link!)}>
                            <Txt w="semibold" style={{ fontSize: 13, color: Colors.primary }}>
                              Karta produktu ↗
                            </Txt>
                          </TouchableOpacity>
                        )}
                        {line.category !== 'robocizna' && (
                          <Txt style={{ fontSize: 12, color: Colors.text }}>Cena ({line.priceUnit})</Txt>
                        )}
                        {line.category !== 'robocizna' && (
                          <TextInput
                            testID={'price-' + line.editableKey}
                            value={
                              drafts[line.editableKey] ?? (line.missing ? '' : formatPlNumber(line.unitPricePLN, 2))
                            }
                            onChangeText={(value) =>
                              setDrafts((current) => ({ ...current, [line.editableKey]: value }))
                            }
                            onBlur={() => {
                              const value = drafts[line.editableKey]?.trim().replace(',', '.');
                              if (value && /^\d+(?:\.\d{1,2})?$/.test(value) && Number(value) < 1e8)
                                onEditPrice(line.editableKey, Number(value));
                              setDrafts((current) => {
                                const next = { ...current };
                                delete next[line.editableKey];
                                return next;
                              });
                            }}
                            keyboardType="decimal-pad"
                            placeholder={`Cena w ${line.priceUnit}`}
                            placeholderTextColor={Colors.textMuted}
                            style={{
                              borderWidth: 1,
                              borderColor: Colors.border,
                              borderRadius: 8,
                              paddingHorizontal: 8,
                              paddingVertical: 6,
                              color: Colors.text,
                              fontSize: 12,
                              backgroundColor: Colors.surface,
                            }}
                          />
                        )}
                        {onToggleOwned && ((line.supply && !line.supply.family) || design.goods?.some(g=>g.id===line.id && g.kind==='tool') || line.category === 'wyposazenie' || line.category === 'instalacje') && (
                          <TouchableOpacity onPress={() => onToggleOwned(line.id)}>
                            <Txt style={{ fontSize: 12, color: Colors.primary }}>
                              {owned ? 'Uwzględnij w koszcie' : 'Mam już'}
                            </Txt>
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
