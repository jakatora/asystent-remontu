import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Txt } from '@/components/ui/Txt';
import { SummaryHero } from '@/components/ui/SummaryHero';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Colors } from '@/constants/colors';
import { Shadows } from '@/constants/design';
import { formatCurrency, formatCurrencyCompact } from '@/utils/calculator';
import { largestRemainderPercents } from '@/utils/units';
import { SummaryRow, Divider } from './SummaryRow';
import { PriceDisclaimer } from './PriceDisclaimer';
import { LaborPriceCard } from './LaborPriceCard';
import { MaterialPriceCard } from './MaterialPriceCard';
import { QualityTierSelector } from './QualityTierSelector';
import type { PricedBudgetEstimate, QualityTier } from '@/types/pricing';
import { hasLaborData, hasMaterialData } from '@/features/pricing';
import { useLanguage } from '@/context/LanguageContext';
import { useApp } from '@/context/AppContext';
import { getEffectivePrice } from './helpers';
import type { ShoppingItem } from '@/types/domain';

interface PricingSummaryProps {
  estimate: PricedBudgetEstimate;
  jobId: string;
  qualityTier: QualityTier;
  onSelectTier: (tier: QualityTier) => void;
  onOverrideLabor: (laborId: string, pricePerUnit: number) => void;
  onResetLabor: (laborId: string) => void;
  onOverrideMaterial: (materialId: string, pricePerPackage: number) => void;
  onResetMaterial: (materialId: string) => void;
}

export function PricingSummary({
  estimate,
  jobId,
  qualityTier,
  onSelectTier,
  onOverrideLabor,
  onResetLabor,
  onOverrideMaterial,
  onResetMaterial,
}: PricingSummaryProps) {
  const { t } = useLanguage();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getProjectShoppingItems } = useApp();
  const [shoppingItems, setShoppingItems] = useState<ShoppingItem[]>([]);
  const hasLabor = hasLaborData(jobId);
  const hasMaterial = hasMaterialData(jobId);

  useEffect(() => {
    if (!id) return;
    getProjectShoppingItems(id).then(setShoppingItems).catch(() => setShoppingItems([]));
  }, [id, getProjectShoppingItems, estimate.totalEstimateMax, qualityTier]);

  const tierLabel =
    qualityTier === 'custom' ? t('cmp.PricingSummary.tier.custom') :
    qualityTier === 'better' ? t('cmp.PricingSummary.tier.better') :
    qualityTier === 'economy' ? t('cmp.PricingSummary.tier.economy') :
    t('cmp.PricingSummary.tier.standard');

  const plannedMid = (estimate.totalEstimateMin + estimate.totalEstimateMax) / 2;
  const laborMid = (estimate.laborSubtotalMin + estimate.laborSubtotalMax) / 2;
  const shareValues = [
    estimate.materialsSubtotal,
    laborMid,
    ...(estimate.toolsSubtotal > 0 ? [estimate.toolsSubtotal] : []),
  ];
  const sharePercents = largestRemainderPercents(shareValues);
  const materialsShare = sharePercents[0] ?? 0;
  const laborShare = sharePercents[1] ?? 0;
  const toolsShare = sharePercents[2] ?? 0;
  const rangeLabel =
    estimate.totalEstimateMin === estimate.totalEstimateMax
      ? formatCurrency(estimate.totalEstimateMin)
      : `${estimate.totalEstimateMin.toFixed(0)}–${estimate.totalEstimateMax.toFixed(0)} PLN`;
  const spent = shoppingItems
    .filter((item) => item.purchased && !item.owned)
    .reduce((sum, item) => sum + getEffectivePrice(item), 0);
  const planned = estimate.totalEstimateMax || plannedMid;
  const spentPct = planned > 0 ? (spent / planned) * 100 : 0;
  const budgetTone = spentPct > 100 ? 'danger' : spentPct >= 85 ? 'warning' : spent > 0 ? 'success' : 'primary';
  const budgetStatus =
    spentPct > 100
      ? t('project.hero.budget.statusOver')
      : spentPct >= 85
        ? t('project.hero.budget.statusWatch')
        : t('project.hero.budget.statusOk');

  return (
    <View style={{ gap: 14, width: '100%', maxWidth: 920, alignSelf: 'center' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Feather name="dollar-sign" size={18} color={Colors.primary} />
        <Txt w="bold" style={{ fontSize: 22, color: Colors.text, letterSpacing: -0.3 }}>{t('cmp.PricingSummary.title')}</Txt>
      </View>

      <SummaryHero
        icon="dollar-sign"
        eyebrow={t('project.hero.budget.eyebrow')}
        title={rangeLabel}
        subtitle={spent > 0 ? budgetStatus : t('project.hero.budget.subtitle')}
        tone={budgetTone}
        progress={Math.min(spentPct, 100)}
        progressLabel={t('project.hero.budget.progress')}
        stats={[
          { label: t('project.hero.budget.spent'), value: formatCurrencyCompact(spent) },
          { label: t('project.hero.budget.planned'), value: formatCurrencyCompact(planned) },
          { label: t('project.hero.budget.materials'), value: formatCurrencyCompact(estimate.materialsSubtotal) },
        ]}
      />

      <View
        style={{
          backgroundColor: Colors.surface,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: Colors.border,
          padding: 14,
          gap: 12,
          ...Shadows.sm,
        }}
      >
        <Txt w="semibold" style={{ fontSize: 14, color: Colors.text }}>{t('project.hero.budget.share')}</Txt>
        <ProgressBar completed={materialsShare} total={100} showLabel label={t('project.hero.budget.materials')} color={Colors.primary} />
        <ProgressBar completed={laborShare} total={100} showLabel label={t('project.hero.budget.labor')} color={Colors.warning} />
        {estimate.toolsSubtotal > 0 && (
          <ProgressBar completed={toolsShare} total={100} showLabel label={t('project.hero.budget.tools')} color={Colors.info} />
        )}
      </View>

      <QualityTierSelector selected={qualityTier} onSelect={onSelectTier} />

      {hasLabor && estimate.laborDetails.length > 0 && (
        <View style={{ gap: 8 }}>
          <Txt w="semibold" style={{ fontSize: 14, color: Colors.text }}>{t('cmp.PricingSummary.laborProfessional')}</Txt>
          {estimate.laborDetails.map((l) => (
            <LaborPriceCard
              key={l.laborRef.id}
              item={l}
              onOverride={onOverrideLabor}
              onReset={onResetLabor}
            />
          ))}
        </View>
      )}

      {hasMaterial && estimate.materialDetails.length > 0 && (
        <View style={{ gap: 8 }}>
          <Txt w="semibold" style={{ fontSize: 14, color: Colors.text }}>
            {t('cmp.PricingSummary.referenceMaterials', { tier: tierLabel })}
          </Txt>
          {estimate.materialDetails.map((m) => (
            <MaterialPriceCard
              key={m.materialRef.id}
              item={m}
              onOverride={onOverrideMaterial}
              onReset={onResetMaterial}
            />
          ))}
        </View>
      )}

      {!hasLabor && (
        <View style={{ backgroundColor: Colors.surfaceAlt, borderRadius: 12, padding: 12, gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Feather name="users" size={14} color={Colors.textMuted} />
            <Txt w="medium" style={{ fontSize: 13, color: Colors.textSecondary }}>{t('cmp.PricingSummary.labor')}</Txt>
          </View>
          <Txt style={{ fontSize: 12, color: Colors.textMuted }}>
            {t('cmp.PricingSummary.laborUnavailable')}
          </Txt>
        </View>
      )}

      {!hasMaterial && (
        <View style={{ backgroundColor: Colors.surfaceAlt, borderRadius: 12, padding: 12, gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Feather name="package" size={14} color={Colors.textMuted} />
            <Txt w="medium" style={{ fontSize: 13, color: Colors.textSecondary }}>{t('cmp.PricingSummary.referenceMaterialsShort')}</Txt>
          </View>
          <Txt style={{ fontSize: 12, color: Colors.textMuted }}>
            {t('cmp.PricingSummary.materialsUnavailable')}
          </Txt>
        </View>
      )}

      <View
        style={{
          backgroundColor: Colors.surface,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: Colors.border,
          overflow: 'hidden',
        }}
      >
        <View style={{ padding: 14, backgroundColor: Colors.primaryBg }}>
          <Txt w="bold" style={{ fontSize: 15, color: Colors.primaryDark }}>{t('cmp.PricingSummary.summaryTitle')}</Txt>
        </View>
        <SummaryRow
          icon="package"
          label={t('cmp.PricingSummary.materialsReference')}
          value={formatCurrency(estimate.materialsSubtotal)}
        />
        <Divider />
        <SummaryRow
          icon="users"
          label={t('cmp.PricingSummary.labor')}
          value={estimate.laborSubtotalMin === estimate.laborSubtotalMax
            ? formatCurrency(estimate.laborSubtotalMin)
            : `${formatCurrency(estimate.laborSubtotalMin)}–${formatCurrency(estimate.laborSubtotalMax)}`
          }
          valueColor={Colors.warning}
        />
        {estimate.toolsSubtotal > 0 && (
          <>
            <Divider />
            <SummaryRow
              icon="tool"
              label={t('cmp.PricingSummary.tools')}
              value={formatCurrency(estimate.toolsSubtotal)}
              valueColor={Colors.info}
            />
          </>
        )}
        <Divider />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, backgroundColor: Colors.primaryBg }}>
          <Txt w="bold" style={{ fontSize: 15, color: Colors.primaryDark }}>{t('cmp.PricingSummary.totalEstimate')}</Txt>
          <Txt w="bold" style={{ fontSize: 18, color: Colors.primary }}>
            {estimate.totalEstimateMin === estimate.totalEstimateMax
              ? formatCurrency(estimate.totalEstimateMin)
              : `${formatCurrency(estimate.totalEstimateMin)}–${formatCurrency(estimate.totalEstimateMax)}`
            }
          </Txt>
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
        <Feather name="map-pin" size={12} color={Colors.textMuted} />
        <Txt style={{ fontSize: 11, color: Colors.textMuted }}>
          {t('cmp.PricingSummary.baseRegion', { region: estimate.regionLabel })}
        </Txt>
      </View>

      <PriceDisclaimer regionLabel={estimate.regionLabel} lastUpdated={estimate.lastUpdated} />
    </View>
  );
}
