import React from 'react';
import { View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Txt } from '@/components/ui/Txt';
import { Button } from '@/components/ui/Button';
import { SummaryHero } from '@/components/ui/SummaryHero';
import { Colors } from '@/constants/colors';
import { Shadows } from '@/constants/design';
import { formatCurrency } from '@/utils/calculator';
import type { CalculationResult } from '@/types/domain';
import { useLanguage } from '@/context/LanguageContext';

interface MaterialsTabProps {
  calc: CalculationResult;
  hasShoppingItems: boolean;
  onGenerateShoppingList: () => Promise<void>;
}

export function MaterialsTab({ calc, hasShoppingItems, onGenerateShoppingList }: MaterialsTabProps) {
  const { t } = useLanguage();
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
        title={formatCurrency(calc.totalCost)}
        subtitle={t('cmp.MaterialsTab.subtitle')}
        tone="primary"
        stats={[
          { label: t('project.hero.materials.count', { count: calc.materials.length }), value: String(calc.materials.length) },
          { label: t('project.hero.materials.total'), value: formatCurrency(calc.totalCost) },
        ]}
      />

      {calc.materials.map((m, i) => (
        <View
          key={i}
          style={{
            backgroundColor: Colors.surface,
            borderRadius: 16,
            padding: 14,
            borderWidth: 1,
            borderColor: Colors.border,
            gap: 10,
            ...Shadows.sm,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                backgroundColor: Colors.primaryBg,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Feather name="package" size={18} color={Colors.primary} />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Txt w="semibold" style={{ fontSize: 15, color: Colors.text }}>
                {m.material.name}
              </Txt>
              {m.material.notes && (
                <Txt style={{ fontSize: 12, color: Colors.textMuted, marginTop: 4, lineHeight: 17 }}>
                  {m.material.notes}
                </Txt>
              )}
            </View>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View
              style={{
                backgroundColor: Colors.surfaceAlt,
                borderRadius: 10,
                paddingHorizontal: 10,
                paddingVertical: 6,
              }}
            >
              <Txt w="bold" style={{ fontSize: 14, color: Colors.text }}>
                {m.quantity.toFixed(m.quantity < 10 ? 1 : 0)} {m.material.unit}
              </Txt>
            </View>
            <Txt w="bold" style={{ fontSize: 16, color: Colors.primary }}>
              {formatCurrency(m.cost)}
            </Txt>
          </View>
        </View>
      ))}

      <Button
        label={hasShoppingItems ? t('cmp.MaterialsTab.refreshList') : t('cmp.MaterialsTab.generateList')}
        onPress={onGenerateShoppingList}
        fullWidth
        icon={<Feather name="shopping-cart" size={16} color="#fff" />}
      />
    </View>
  );
}
