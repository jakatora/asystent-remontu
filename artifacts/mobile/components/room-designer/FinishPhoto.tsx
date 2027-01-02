import React from 'react';
import { View } from 'react-native';
import type { FinishProduct } from '@/features/room-designer/finish-catalog';
import { Txt } from '@/components/ui/Txt';
import { Colors as C } from '@/constants/colors';
import { Picture } from './ShopSearch';

// Distinguish the approximate render colour from a retailer photograph.
export function FinishPhoto({
  product,
  id,
  preview = true,
}: {
  product: FinishProduct;
  id?: string;
  preview?: boolean;
}) {
  const fallback = (
    <View
      style={{ width: 68, alignItems: 'center', gap: 4 }}
      accessibilityLabel="Przybliżony kolor w projekcie. Brak zdjęcia."
    >
      <View
        style={{
          width: 56,
          height: 45,
          backgroundColor: product.color,
          borderRadius: 8,
          borderColor: C.border,
          borderWidth: 1,
        }}
      />
      <Txt style={{ fontSize: 13, lineHeight: 18, color: C.textSecondary }}>Kolor 3D</Txt>
    </View>
  );
  return (
    <Picture uri={product.image} title={preview ? product.namePl : undefined} id={id} fallback={fallback} />
  );
}
