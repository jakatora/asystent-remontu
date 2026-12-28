import React from 'react';
import { View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';
import { Shadows } from '@/constants/design';
import { useLanguage } from '@/context/LanguageContext';
import { formatCurrency } from '@/utils/calculator';
import type { ToolItem } from '@/types/domain';
import type { ToolRequirement } from '@/types/engine';

type AnyTool = ToolItem | ToolRequirement;

export function ToolCard({ tool }: { tool: AnyTool }) {
  const { t } = useLanguage();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: Colors.surface,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: Colors.border,
        padding: 14,
        gap: 12,
        ...Shadows.sm,
      }}
    >
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 14,
          backgroundColor: tool.required ? Colors.primaryBg : Colors.surfaceAlt,
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Feather
          name={(tool.icon as any) ?? 'tool'}
          size={18}
          color={tool.required ? Colors.primary : Colors.textSecondary}
        />
      </View>

      <View style={{ flex: 1, gap: 3 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <Txt w="semibold" style={{ fontSize: 14, color: Colors.text }}>
            {tool.name}
          </Txt>
          {tool.required ? (
            <View style={{ paddingHorizontal: 8, paddingVertical: 4, backgroundColor: Colors.primaryBg, borderRadius: 8 }}>
              <Txt w="semibold" style={{ fontSize: 11, color: Colors.primary }}>{t('project.tools.required')}</Txt>
            </View>
          ) : (
            <View style={{ paddingHorizontal: 8, paddingVertical: 4, backgroundColor: Colors.surfaceAlt, borderRadius: 8 }}>
              <Txt w="semibold" style={{ fontSize: 11, color: Colors.textSecondary }}>{t('cmp.ToolCard.optional')}</Txt>
            </View>
          )}
          {tool.rentable && (
            <View style={{ paddingHorizontal: 8, paddingVertical: 4, backgroundColor: Colors.infoBg, borderRadius: 8 }}>
              <Txt w="semibold" style={{ fontSize: 11, color: Colors.info }}>{t('cmp.ToolCard.rentable')}</Txt>
            </View>
          )}
        </View>

        {tool.notes && (
          <Txt style={{ fontSize: 12, color: Colors.textSecondary, lineHeight: 17 }}>
            {tool.notes}
          </Txt>
        )}

        {(tool.estimatedBuyCostPLN || tool.estimatedRentCostPLN) ? (
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 2 }}>
            {tool.estimatedBuyCostPLN && (
              <Txt style={{ fontSize: 12, color: Colors.textMuted }}>
                {t('cmp.ToolCard.buy', { price: formatCurrency(tool.estimatedBuyCostPLN) })}
              </Txt>
            )}
            {tool.estimatedRentCostPLN && (
              <Txt style={{ fontSize: 12, color: Colors.info }}>
                {t('cmp.ToolCard.rent', { price: formatCurrency(tool.estimatedRentCostPLN) })}
              </Txt>
            )}
          </View>
        ) : null}

        {tool.safetyNote && (
          <View
            style={{
              flexDirection: 'row',
              gap: 6,
              backgroundColor: Colors.warningBg,
              borderRadius: 8,
              padding: 8,
              alignItems: 'flex-start',
              marginTop: 4,
            }}
          >
            <Feather name="alert-triangle" size={12} color={Colors.warning} style={{ marginTop: 1 }} />
            <Txt style={{ flex: 1, fontSize: 11, color: '#92400e', lineHeight: 15 }}>
              {tool.safetyNote}
            </Txt>
          </View>
        )}
      </View>
    </View>
  );
}
