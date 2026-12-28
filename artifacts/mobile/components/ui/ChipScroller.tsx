import React from 'react';
import { ScrollView, ViewStyle } from 'react-native';

interface ChipScrollerProps {
  children: React.ReactNode;
  style?: ViewStyle;
  contentContainerStyle?: ViewStyle;
}

export function ChipScroller({ children, style, contentContainerStyle }: ChipScrollerProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={style}
      contentContainerStyle={[{ gap: 8, paddingVertical: 2, paddingRight: 20 }, contentContainerStyle]}
    >
      {children}
    </ScrollView>
  );
}
