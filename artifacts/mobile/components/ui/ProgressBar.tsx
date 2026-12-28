import React from 'react';
import { View, ViewStyle } from 'react-native';
import { Txt } from './Txt';
import { Colors } from '@/constants/colors';
import { useLanguage } from '@/context/LanguageContext';

interface ProgressBarProps {
  completed: number;
  total: number;
  height?: number;
  showLabel?: boolean;
  label?: string;
  color?: string;
  trackColor?: string;
  style?: ViewStyle;
}

export function ProgressBar({
  completed,
  total,
  height = 8,
  showLabel = false,
  label,
  color,
  trackColor = Colors.border,
  style,
}: ProgressBarProps) {
  const { t } = useLanguage();
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const barColor = color ?? (pct === 100 ? Colors.success : pct >= 70 ? Colors.primary : Colors.primary);

  return (
    <View style={[{ gap: 6 }, style]}>
      {showLabel && (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Txt w="medium" style={{ fontSize: 13, color: Colors.textSecondary }}>
            {label ?? t('cmp.ProgressBar.default')}
          </Txt>
          <Txt
            w="bold"
            style={{ fontSize: 13, color: pct === 100 ? Colors.success : Colors.primary }}
          >
            {pct}%
          </Txt>
        </View>
      )}
      <View
        style={{
          height,
          borderRadius: height / 2,
          backgroundColor: trackColor,
          overflow: 'hidden',
        }}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: total, now: completed }}
      >
        <View
          style={{
            height,
            borderRadius: height / 2,
            backgroundColor: barColor,
            width: `${pct}%`,
          }}
        />
      </View>
    </View>
  );
}
