import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Txt } from '@/components/ui/Txt';
import { ChipScroller } from '@/components/ui/ChipScroller';
import { Colors } from '@/constants/colors';
import type { QualityTier } from '@/types/pricing';
import { useLanguage } from '@/context/LanguageContext';

interface QualityTierSelectorProps {
  selected: QualityTier;
  onSelect: (tier: QualityTier) => void;
}

export function QualityTierSelector({ selected, onSelect }: QualityTierSelectorProps) {
  const { t } = useLanguage();
  const TIERS: { key: QualityTier; label: string; icon: string; color: string; bg: string }[] = [
    { key: 'economy', label: t('cmp.QualityTierSelector.economy'), icon: 'tag', color: '#059669', bg: '#D1FAE5' },
    { key: 'standard', label: t('cmp.QualityTierSelector.standard'), icon: 'star', color: Colors.primary, bg: Colors.primaryBg },
    { key: 'better', label: t('cmp.QualityTierSelector.better'), icon: 'award', color: '#7C3AED', bg: '#EDE9FE' },
    { key: 'custom', label: t('cmp.QualityTierSelector.custom'), icon: 'edit-3', color: Colors.textSecondary, bg: Colors.surfaceAlt },
  ];
  return (
    <View style={{ gap: 8 }}>
      <Txt w="semibold" style={{ fontSize: 14, color: Colors.text }}>{t('cmp.QualityTierSelector.heading')}</Txt>
      <ChipScroller>
        {TIERS.map((tier) => {
          const isActive = selected === tier.key;
          return (
            <TouchableOpacity
              key={tier.key}
              onPress={() => onSelect(tier.key)}
              style={{
                minHeight: 44,
                minWidth: 76,
                paddingVertical: 10,
                paddingHorizontal: 10,
                borderRadius: 14,
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
                borderWidth: 1.5,
                borderColor: isActive ? tier.color : Colors.border,
                backgroundColor: isActive ? tier.bg : Colors.surface,
              }}
              activeOpacity={0.7}
            >
              <Feather name={tier.icon as any} size={16} color={isActive ? tier.color : Colors.textMuted} />
              <Txt
                w={isActive ? 'bold' : 'medium'}
                style={{ fontSize: 12, color: isActive ? tier.color : Colors.textSecondary, textAlign: 'center' }}
              >
                {tier.label}
              </Txt>
            </TouchableOpacity>
          );
        })}
      </ChipScroller>
    </View>
  );
}
