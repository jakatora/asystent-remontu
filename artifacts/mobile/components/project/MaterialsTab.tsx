import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Txt } from '@/components/ui/Txt';
import { Button } from '@/components/ui/Button';
import { SummaryHero } from '@/components/ui/SummaryHero';
import { Colors } from '@/constants/colors';
import { Shadows } from '@/constants/design';
import { formatCurrency, formatCurrencyCompact } from '@/utils/calculator';
import { formatQuantityWithUnit } from '@/utils/units';
import type { CalculationResult, ShoppingItem } from '@/types/domain';
import { useLanguage } from '@/context/LanguageContext';
import { useApp } from '@/context/AppContext';

interface MaterialsTabProps {
  calc: CalculationResult;
  hasShoppingItems: boolean;
  onGenerateShoppingList: () => Promise<void>;
}

export function MaterialsTab({ calc, hasShoppingItems, onGenerateShoppingList }: MaterialsTabProps) {
  const { t } = useLanguage();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getProjectShoppingItems } = useApp();
  const [shoppingItems, setShoppingItems] = useState<ShoppingItem[]>([]);

  useEffect(() => {
    if (!id) return;
    getProjectShoppingItems(id).then(setShoppingItems).catch(() => setShoppingItems([]));
  }, [id, getProjectShoppingItems, hasShoppingItems]);

  const ownedIds = new Set(
    shoppingItems.filter((item) => item.itemType === 'material' && item.owned).map((item) => item.materialId),
  );

  return (
    <View style={{ gap: 14, width: '100%', maxWidth: 920, alignSelf: 'center' }}>
      <View style={{ gap: 6 }}>
        <Txt w="bold" style={{ fontSize: 22, color: Colors.text, letterSpacing: -0.3 }}>
          {t('cmp.MaterialsTab.title')}
        </Txt>
        <Txt style={{ fontSize: 14, color: Colors.textSecondary, lineHeight: 20 }}>
          {t('cmp.MaterialsTab.subtitle')}
        </Txt>
      </View>

      <SummaryHero
        icon="package"
        eyebrow={t('project.hero.materials.eyebrow')}
        title={formatCurrencyCompact(calc.totalCost)}
        subtitle={t('cmp.MaterialsTab.subtitle')}
        tone="primary"
        stats={[
          { label: t('project.hero.materials.count'), value: String(calc.materials.length) },
          { label: t('project.hero.materials.total'), value: formatCurrencyCompact(calc.totalCost) },
        ]}
      />

      {calc.materials.map((m, i) => {
        const owned = ownedIds.has(m.material.id);
        const optional = 'optional' in m.material && m.material.optional === true;
        return (
          <View
            key={m.material.id || i}
            style={{
              backgroundColor: Colors.surface,
              borderRadius: 18,
              padding: 14,
              borderWidth: 1,
              borderColor: owned ? '#BBF7D0' : Colors.border,
              gap: 12,
              ...Shadows.sm,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  backgroundColor: owned ? Colors.successBg : Colors.primaryBg,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Feather name={owned ? 'check' : 'package'} size={18} color={owned ? Colors.success : Colors.primary} />
              </View>
              <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
                <Txt w="semibold" style={{ fontSize: 15, color: Colors.text }}>
                  {m.material.name}
                </Txt>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  <StatusChip
                    label={owned ? t('project.materials.owned') : t('project.materials.toBuy')}
                    color={owned ? Colors.success : Colors.primary}
                    bg={owned ? Colors.successBg : Colors.primaryBg}
                  />
                  {optional && (
                    <StatusChip label={t('project.materials.optional')} color={Colors.textSecondary} bg={Colors.surfaceAlt} />
                  )}
                </View>
                {m.material.notes && (
                  <Txt style={{ fontSize: 12, color: Colors.textMuted, lineHeight: 17 }}>
                    {m.material.notes}
                  </Txt>
                )}
              </View>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View
                style={{
                  backgroundColor: Colors.surfaceAlt,
                  borderRadius: 12,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  minHeight: 36,
                  justifyContent: 'center',
                }}
              >
                <Txt w="bold" style={{ fontSize: 14, color: Colors.text, fontVariant: ['tabular-nums'] }}>
                  {formatQuantityWithUnit(m.quantity, m.material.unit)}
                </Txt>
              </View>
              <Txt w="bold" style={{ fontSize: 16, color: Colors.primary, fontVariant: ['tabular-nums'] }}>
                {formatCurrency(m.cost)}
              </Txt>
            </View>
          </View>
        );
      })}

      <Button
        label={hasShoppingItems ? t('cmp.MaterialsTab.refreshList') : t('cmp.MaterialsTab.generateList')}
        onPress={onGenerateShoppingList}
        fullWidth
        icon={<Feather name="shopping-cart" size={16} color="#fff" />}
      />
    </View>
  );
}

function StatusChip({ label, color, bg }: { label: string; color: string; bg: string }) {
  return (
    <View style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, backgroundColor: bg }}>
      <Txt w="semibold" style={{ fontSize: 11, color }}>{label}</Txt>
    </View>
  );
}
