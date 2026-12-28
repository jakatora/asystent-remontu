import React from 'react';
import { View, TouchableOpacity, TextInput } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';
import { formatCurrency } from '@/utils/calculator';
import { formatQuantityWithUnit } from '@/utils/units';
import type { ShoppingItem } from '@/types/domain';
import { TierBadge } from './TierBadge';
import { getEffectivePrice, getEffectiveQuantity } from './helpers';
import { useLanguage } from '@/context/LanguageContext';

interface ShoppingItemCardProps {
  item: ShoppingItem;
  editing: boolean;
  editPrice: string;
  editQty: string;
  onEditPrice: (v: string) => void;
  onEditQty: (v: string) => void;
  onTogglePurchased: () => void;
  onToggleOwned: () => void;
  onStartEdit: () => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onRemove: () => void;
}

export function ShoppingItemCard({
  item,
  editing,
  editPrice,
  editQty,
  onEditPrice,
  onEditQty,
  onTogglePurchased,
  onToggleOwned,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onRemove,
}: ShoppingItemCardProps) {
  const { t } = useLanguage();
  const effectivePrice = getEffectivePrice(item);
  const effectiveQty = getEffectiveQuantity(item);
  const isCustomized = item.customPrice !== undefined || item.customQuantity !== undefined;

  if (editing) {
    return (
      <View
        style={{
          backgroundColor: Colors.surface,
          borderRadius: 14,
          padding: 14,
          borderWidth: 2,
          borderColor: Colors.primary,
          gap: 12,
        }}
      >
        <Txt w="semibold" style={{ fontSize: 14, color: Colors.text }}>{item.name}</Txt>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1, gap: 4 }}>
            <Txt style={{ fontSize: 11, color: Colors.textSecondary }}>{t('cmp.ShoppingItemCard.quantity', { unit: item.unit })}</Txt>
            <TextInput
              value={editQty}
              onChangeText={onEditQty}
              keyboardType="decimal-pad"
              style={{
                backgroundColor: Colors.surfaceAlt,
                borderRadius: 10,
                padding: 10,
                fontSize: 16,
                fontFamily: 'Inter_500Medium',
                color: Colors.text,
                borderWidth: 1,
                borderColor: Colors.border,
              }}
            />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Txt style={{ fontSize: 11, color: Colors.textSecondary }}>{t('cmp.ShoppingItemCard.price')}</Txt>
            <TextInput
              value={editPrice}
              onChangeText={onEditPrice}
              keyboardType="decimal-pad"
              style={{
                backgroundColor: Colors.surfaceAlt,
                borderRadius: 10,
                padding: 10,
                fontSize: 16,
                fontFamily: 'Inter_500Medium',
                color: Colors.text,
                borderWidth: 1,
                borderColor: Colors.border,
              }}
            />
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity
            onPress={onSaveEdit}
            style={{ flex: 1, minHeight: 44, paddingVertical: 10, borderRadius: 12, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' }}
          >
            <Txt w="semibold" style={{ fontSize: 13, color: '#fff' }}>{t('cmp.ShoppingItemCard.save')}</Txt>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onCancelEdit}
            style={{ flex: 1, minHeight: 44, paddingVertical: 10, borderRadius: 12, backgroundColor: Colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}
          >
            <Txt w="medium" style={{ fontSize: 13, color: Colors.textSecondary }}>{t('cmp.ShoppingItemCard.cancel')}</Txt>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View
      style={{
        backgroundColor: Colors.surface,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: item.purchased ? '#BBF7D0' : Colors.border,
        padding: 12,
        gap: 8,
        opacity: item.purchased ? 0.7 : 1,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <TouchableOpacity
          onPress={onTogglePurchased}
          activeOpacity={0.7}
          style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: item.purchased }}
        >
          <View
            style={{
              width: 28,
              height: 28,
              borderRadius: 14,
              borderWidth: 2,
              borderColor: item.purchased ? Colors.success : Colors.border,
              backgroundColor: item.purchased ? Colors.success : 'transparent',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {item.purchased && <Feather name="check" size={15} color="#fff" />}
          </View>
        </TouchableOpacity>

        <View style={{ flex: 1, gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <Txt
              w="medium"
              style={{
                fontSize: 14,
                color: item.purchased ? Colors.textMuted : Colors.text,
                textDecorationLine: item.purchased ? 'line-through' : 'none',
              }}
            >
              {item.name}
            </Txt>
            <TierBadge tier={item.tier} />
            {isCustomized && (
              <View style={{ paddingHorizontal: 5, paddingVertical: 1, backgroundColor: Colors.warningBg, borderRadius: 4 }}>
                <Txt style={{ fontSize: 9, color: Colors.warning }} w="semibold">{t('cmp.ShoppingItemCard.edited')}</Txt>
              </View>
            )}
          </View>
          <Txt style={{ fontSize: 12, color: Colors.textMuted }}>
            {formatQuantityWithUnit(effectiveQty, item.unit)}
          </Txt>
        </View>

        <Txt
          w="semibold"
          style={{ fontSize: 14, color: item.purchased ? Colors.textMuted : Colors.primary }}
        >
          {formatCurrency(effectivePrice)}
        </Txt>
      </View>

      {item.notes && (
        <Txt style={{ fontSize: 11, color: Colors.textMuted, paddingLeft: 38, lineHeight: 15 }}>
          {item.notes}
        </Txt>
      )}

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TouchableOpacity
          onPress={onStartEdit}
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
            minHeight: 44,
            paddingHorizontal: 8,
            backgroundColor: Colors.surfaceAlt,
            borderRadius: 12,
          }}
        >
          <Feather name="edit-2" size={14} color={Colors.textSecondary} />
          <Txt w="medium" style={{ fontSize: 12, color: Colors.textSecondary }} numberOfLines={1}>{t('cmp.ShoppingItemCard.edit')}</Txt>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onToggleOwned}
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
            minHeight: 44,
            paddingHorizontal: 8,
            backgroundColor: Colors.surfaceAlt,
            borderRadius: 12,
          }}
        >
          <Feather name="home" size={14} color={Colors.textSecondary} />
          <Txt w="medium" style={{ fontSize: 12, color: Colors.textSecondary }} numberOfLines={1}>{t('cmp.ShoppingItemCard.haveIt')}</Txt>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onRemove}
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
            minHeight: 44,
            paddingHorizontal: 8,
            backgroundColor: Colors.dangerBg,
            borderRadius: 12,
          }}
        >
          <Feather name="x" size={14} color={Colors.danger} />
          <Txt w="medium" style={{ fontSize: 12, color: Colors.danger }} numberOfLines={1}>{t('cmp.ShoppingItemCard.remove')}</Txt>
        </TouchableOpacity>
      </View>
    </View>
  );
}
