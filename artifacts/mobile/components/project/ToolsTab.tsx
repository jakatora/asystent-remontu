import React from 'react';
import { View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Txt } from '@/components/ui/Txt';
import { EmptyState } from '@/components/ui/EmptyState';
import { SummaryHero } from '@/components/ui/SummaryHero';
import { Colors } from '@/constants/colors';
import { useLanguage } from '@/context/LanguageContext';
import type { RenovationJob } from '@/types/domain';
import { ToolCard } from './ToolCard';
import { DiyBanner } from './DiyBanner';
import type { DiyAssessmentResult } from './types';

interface ToolsTabProps {
  job: RenovationJob;
  diy: DiyAssessmentResult;
}

export function ToolsTab({ job, diy }: ToolsTabProps) {
  const { t } = useLanguage();
  const requiredTools = job.tools.filter((tool) => tool.required);
  const optionalTools = job.tools.filter((tool) => !tool.required);

  return (
    <View style={{ gap: 16, width: '100%', maxWidth: 920, alignSelf: 'center' }}>
      <View style={{ gap: 6 }}>
        <Txt w="bold" style={{ fontSize: 22, color: Colors.text, letterSpacing: -0.3 }}>
          {t('cmp.ToolsTab.title')}
        </Txt>
        <Txt style={{ fontSize: 14, color: Colors.textSecondary, lineHeight: 20 }}>
          {t('cmp.ToolsTab.subtitle')}
        </Txt>
      </View>

      {job.tools.length > 0 && (
        <SummaryHero
          icon="tool"
          eyebrow={t('project.tools.eyebrow')}
          title={t('project.tools.requiredCount', { count: requiredTools.length })}
          subtitle={t('cmp.ToolsTab.subtitle')}
          tone="primary"
          stats={[
            { label: t('project.tools.required'), value: String(requiredTools.length) },
            { label: t('project.tools.optional'), value: String(optionalTools.length) },
          ]}
        />
      )}

      <DiyBanner diy={diy} compact />

      {requiredTools.length > 0 && (
        <View style={{ gap: 10 }}>
          <GroupHeader color={Colors.primary} label={t('cmp.ToolsTab.required', { count: requiredTools.length })} />
          {requiredTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </View>
      )}

      {optionalTools.length > 0 && (
        <View style={{ gap: 10 }}>
          <GroupHeader color={Colors.textMuted} label={t('cmp.ToolsTab.optional', { count: optionalTools.length })} />
          {optionalTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </View>
      )}

      {job.tools.length === 0 && (
        <EmptyState
          icon="tool"
          title={t('cmp.ToolsTab.emptyTitle')}
          description={t('cmp.ToolsTab.emptyBody')}
        />
      )}

      {job.tools.some((tool) => tool.rentable) && (
        <View
          style={{
            backgroundColor: Colors.infoBg,
            borderRadius: 14,
            padding: 12,
            flexDirection: 'row',
            gap: 10,
            alignItems: 'flex-start',
          }}
        >
          <Feather name="info" size={16} color={Colors.info} style={{ marginTop: 1 }} />
          <Txt style={{ flex: 1, fontSize: 13, color: '#1e40af', lineHeight: 18 }}>
            {t('cmp.ToolsTab.rentInfo')}
          </Txt>
        </View>
      )}
    </View>
  );
}

function GroupHeader({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
      <Txt w="semibold" style={{ fontSize: 14, color: Colors.text }}>
        {label}
      </Txt>
    </View>
  );
}
