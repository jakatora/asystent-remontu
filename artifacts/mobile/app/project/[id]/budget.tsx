import React from 'react';
import { View, ScrollView, Platform } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useApp } from '@/context/AppContext';
import { useLanguage } from '@/context/LanguageContext';
import { formatCurrency } from '@/utils/calculator';
import { Txt } from '@/components/ui/Txt';
import { SummaryHero } from '@/components/ui/SummaryHero';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { EmptyState } from '@/components/ui/EmptyState';
import { Colors } from '@/constants/colors';
import { Shadows } from '@/constants/design';

export default function ProjectBudgetScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { projects } = useApp();
  const { t } = useLanguage();

  const project = projects.find((p) => p.id === id);
  const calc = project?.calculationResult;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom + 16;

  if (!project || !calc) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background, padding: 20 }}>
        <EmptyState icon="dollar-sign" title={t('project.budget.noData')} />
      </View>
    );
  }

  const laborMin = Math.round(calc.totalCost * 1.5);
  const laborMax = Math.round(calc.totalCost * 3.0);
  const totalMin = calc.totalCost + laborMin;
  const totalMax = calc.totalCost + laborMax;

  const materialPct = calc.materials.length > 0
    ? calc.materials.map((m) => ({ name: m.material.name, cost: m.cost, pct: calc.totalCost > 0 ? (m.cost / calc.totalCost) * 100 : 0 }))
    : [];

  return (
    <>
      <Stack.Screen
        options={{
          title: t('project.budget.title'),
          headerBackTitle: t('project.budget.headerBack'),
          headerStyle: { backgroundColor: Colors.background },
          headerTintColor: Colors.text,
          headerShadowVisible: false,
        }}
      />
      <ScrollView
        style={{ flex: 1, backgroundColor: Colors.background }}
        contentContainerStyle={{ padding: 20, paddingBottom: bottomPad, alignItems: 'center' }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ width: '100%', maxWidth: 760, gap: 16 }}>
          <SummaryHero
            icon="dollar-sign"
            eyebrow={t('project.budget.heroLabel')}
            title={formatCurrency(calc.totalCost)}
            subtitle={t('project.budget.heroNote')}
            tone="primary"
            stats={[
              { label: t('project.budget.totalMin'), value: formatCurrency(totalMin) },
              { label: t('project.budget.totalMax'), value: formatCurrency(totalMax) },
            ]}
          />

          <View style={{ backgroundColor: Colors.surface, borderRadius: 18, borderWidth: 1, borderColor: Colors.border, padding: 16, ...Shadows.sm }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.infoBg, alignItems: 'center', justifyContent: 'center' }}>
                <Feather name="clock" size={18} color={Colors.info} />
              </View>
              <Txt w="bold" style={{ fontSize: 16, color: Colors.text }}>{t('project.budget.timeTitle')}</Txt>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Txt style={{ fontSize: 14, color: Colors.textSecondary }}>{t('project.budget.timeEstimated')}</Txt>
              <Txt w="bold" style={{ fontSize: 16, color: Colors.text }}>{calc.totalDays} {calc.totalDays === 1 ? t('project.budget.dayOne') : t('project.budget.dayMany')}</Txt>
            </View>
          </View>

          <View style={{ backgroundColor: Colors.surface, borderRadius: 18, borderWidth: 1, borderColor: Colors.border, padding: 16, gap: 10, ...Shadows.sm }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.warningBg, alignItems: 'center', justifyContent: 'center' }}>
                <Feather name="user" size={18} color={Colors.warning} />
              </View>
              <View style={{ flex: 1 }}>
                <Txt w="bold" style={{ fontSize: 16, color: Colors.text }}>{t('project.budget.laborTitle')}</Txt>
                <Txt style={{ fontSize: 12, color: Colors.textMuted }}>{t('project.budget.laborSubtitle')}</Txt>
              </View>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.borderLight }}>
              <Txt style={{ fontSize: 14, color: Colors.textSecondary }}>{t('project.budget.laborMin')}</Txt>
              <Txt w="bold" style={{ fontSize: 16, color: Colors.warning }}>{formatCurrency(laborMin)}</Txt>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 }}>
              <Txt style={{ fontSize: 14, color: Colors.textSecondary }}>{t('project.budget.laborMax')}</Txt>
              <Txt w="bold" style={{ fontSize: 16, color: Colors.danger }}>{formatCurrency(laborMax)}</Txt>
            </View>
          </View>

          <View style={{ backgroundColor: Colors.surface, borderRadius: 18, borderWidth: 1, borderColor: Colors.border, padding: 16, gap: 10, ...Shadows.sm }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.successBg, alignItems: 'center', justifyContent: 'center' }}>
                <Feather name="dollar-sign" size={18} color={Colors.success} />
              </View>
              <Txt w="bold" style={{ fontSize: 16, color: Colors.text }}>{t('project.budget.totalTitle')}</Txt>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.borderLight }}>
              <Txt style={{ fontSize: 14, color: Colors.textSecondary }}>{t('project.budget.totalMin')}</Txt>
              <Txt w="bold" style={{ fontSize: 16, color: Colors.success }}>{formatCurrency(totalMin)}</Txt>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 }}>
              <Txt style={{ fontSize: 14, color: Colors.textSecondary }}>{t('project.budget.totalMax')}</Txt>
              <Txt w="bold" style={{ fontSize: 16, color: Colors.danger }}>{formatCurrency(totalMax)}</Txt>
            </View>
          </View>

          {materialPct.length > 0 && (
            <View style={{ backgroundColor: Colors.surface, borderRadius: 18, borderWidth: 1, borderColor: Colors.border, padding: 16, ...Shadows.sm }}>
              <Txt w="bold" style={{ fontSize: 16, color: Colors.text, marginBottom: 12 }}>{t('project.budget.breakdownTitle')}</Txt>
              {materialPct.map((m, i) => (
                <View key={i} style={{ marginBottom: 12 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6, gap: 8 }}>
                    <Txt w="medium" style={{ fontSize: 14, color: Colors.text, flex: 1 }} numberOfLines={1}>{m.name}</Txt>
                    <Txt w="semibold" style={{ fontSize: 14, color: Colors.primary }}>{formatCurrency(m.cost)}</Txt>
                  </View>
                  <ProgressBar completed={m.pct} total={100} height={8} />
                  <Txt style={{ fontSize: 12, color: Colors.textMuted, marginTop: 4 }}>{t('project.budget.breakdownPct', { pct: m.pct.toFixed(0) })}</Txt>
                </View>
              ))}
            </View>
          )}

          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
            <Feather name="info" size={14} color={Colors.textMuted} style={{ marginTop: 1 }} />
            <Txt style={{ flex: 1, fontSize: 12, color: Colors.textMuted, lineHeight: 17 }}>
              {t('project.budget.disclaimer')}
            </Txt>
          </View>
        </View>
      </ScrollView>
    </>
  );
}
