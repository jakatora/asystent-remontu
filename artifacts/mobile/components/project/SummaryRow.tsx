import React from 'react';
import { View, useWindowDimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';

interface SummaryRowProps {
  icon: string;
  label: string;
  value: string;
  valueColor?: string;
  bold?: boolean;
}

export function SummaryRow({ icon, label, value, valueColor, bold }: SummaryRowProps) {
  const { width, fontScale } = useWindowDimensions();
  // Give amounts a full row when the available width cannot support enlarged text.
  const stacked = width / fontScale < 360;
  return (
    <View style={{ flexDirection: stacked ? 'column' : 'row', justifyContent: 'space-between', alignItems: stacked ? 'stretch' : 'center', gap: stacked ? 8 : 12, padding: 14 }}>
      <View style={{ flex: stacked ? undefined : 1, minWidth:0, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Feather name={icon as any} size={16} color={Colors.textSecondary} />
        <Txt style={{ flex:1, fontSize: 14, lineHeight:20, color: Colors.textSecondary }}>{label}</Txt>
      </View>
      <Txt w={bold ? 'bold' : 'semibold'} style={{ maxWidth: stacked ? '100%' : '48%', flexShrink:0, textAlign: stacked ? 'left' : 'right', lineHeight:22, fontSize: bold ? 16 : 14, color: valueColor ?? Colors.text }}>
        {value}
      </Txt>
    </View>
  );
}

export function Divider() {
  return <View style={{ height: 1, backgroundColor: Colors.border }} />;
}
