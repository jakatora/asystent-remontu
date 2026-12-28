import React from 'react';
import { View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Txt } from './Txt';
import { ProgressBar } from './ProgressBar';
import { Colors } from '@/constants/colors';
import { Shadows } from '@/constants/design';

export type HeroTone = 'primary' | 'success' | 'warning' | 'danger' | 'info';

const TONE: Record<HeroTone, { bg: string; border: string; accent: string; iconBg: string }> = {
  primary: { bg: Colors.primaryBg, border: Colors.primaryLight, accent: Colors.primaryDark, iconBg: '#fff' },
  success: { bg: Colors.successBg, border: '#BBF7D0', accent: '#166534', iconBg: '#fff' },
  warning: { bg: Colors.warningBg, border: '#FDE68A', accent: '#92400E', iconBg: '#fff' },
  danger: { bg: Colors.dangerBg, border: '#FECACA', accent: '#991B1B', iconBg: '#fff' },
  info: { bg: Colors.infoBg, border: '#BFDBFE', accent: '#1E40AF', iconBg: '#fff' },
};

export interface SummaryHeroStat {
  label: string;
  value: string;
}

interface SummaryHeroProps {
  icon: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  tone?: HeroTone;
  progress?: number;
  progressLabel?: string;
  progressCaption?: string;
  stats?: SummaryHeroStat[];
}

export function SummaryHero({
  icon,
  eyebrow,
  title,
  subtitle,
  tone = 'primary',
  progress,
  progressLabel,
  progressCaption,
  stats,
}: SummaryHeroProps) {
  const palette = TONE[tone];
  const pct = progress == null ? null : Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <View
      style={{
        backgroundColor: palette.bg,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: palette.border,
        padding: 16,
        gap: 12,
        ...Shadows.sm,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            backgroundColor: palette.iconBg,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Feather name={icon as any} size={20} color={palette.accent} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Txt w="semibold" style={{ fontSize: 12, color: palette.accent, letterSpacing: 0.3 }}>
            {eyebrow}
          </Txt>
          <Txt w="bold" style={{ fontSize: title.length > 18 ? 20 : 24, color: Colors.text, letterSpacing: -0.4, marginTop: 2, lineHeight: 26 }}>
            {title}
          </Txt>
          {subtitle ? (
            <Txt style={{ fontSize: 13, color: Colors.textSecondary, marginTop: 3, lineHeight: 18 }}>
              {subtitle}
            </Txt>
          ) : null}
        </View>
      </View>

      {pct != null && (
        <ProgressBar
          completed={pct}
          total={100}
          height={10}
          showLabel
          label={progressLabel}
          color={tone === 'success' ? Colors.success : tone === 'warning' ? Colors.warning : tone === 'danger' ? Colors.danger : Colors.primary}
        />
      )}

      {progressCaption ? (
        <Txt style={{ fontSize: 12, color: Colors.textSecondary, marginTop: pct != null ? -4 : 0 }}>
          {progressCaption}
        </Txt>
      ) : null}

      {stats && stats.length > 0 && (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {stats.map((stat) => (
            <View
              key={stat.label}
              style={{
                flex: 1,
                backgroundColor: '#fff',
                borderRadius: 14,
                paddingVertical: 10,
                paddingHorizontal: 8,
                borderWidth: 1,
                borderColor: palette.border,
                minWidth: 0,
              }}
            >
              <Txt style={{ fontSize: 11, color: Colors.textMuted }} numberOfLines={2}>
                {stat.label}
              </Txt>
              <Txt
                w="bold"
                style={{ fontSize: 13, color: Colors.text, marginTop: 3, fontVariant: ['tabular-nums'] }}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
              >
                {stat.value}
              </Txt>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
