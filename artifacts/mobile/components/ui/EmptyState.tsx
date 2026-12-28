import React from 'react';
import { View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Txt } from './Txt';
import { Button } from './Button';
import { Colors } from '@/constants/colors';
import { Shadows } from '@/constants/design';

interface EmptyStateProps {
  icon: string;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon, title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 28,
        paddingHorizontal: 20,
        backgroundColor: Colors.surface,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: Colors.border,
        ...Shadows.sm,
      }}
      accessibilityRole="text"
      accessibilityLabel={`${title}. ${description ?? ''}`}
    >
      <View
        style={{
          width: 72,
          height: 72,
          borderRadius: 24,
          backgroundColor: Colors.primaryBg,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 16,
        }}
      >
        <Feather name={icon as any} size={30} color={Colors.primary} />
      </View>
      <Txt w="bold" style={{ fontSize: 18, color: Colors.text, textAlign: 'center', marginBottom: 6 }}>
        {title}
      </Txt>
      {description && (
        <Txt style={{ fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 20, maxWidth: 280 }}>
          {description}
        </Txt>
      )}
      {actionLabel && onAction && (
        <View style={{ marginTop: 18, width: '100%', maxWidth: 280 }}>
          <Button label={actionLabel} onPress={onAction} fullWidth />
        </View>
      )}
    </View>
  );
}
