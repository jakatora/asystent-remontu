import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Txt } from '@/components/ui/Txt';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { SummaryHero } from '@/components/ui/SummaryHero';
import { Colors } from '@/constants/colors';
import { formatCurrency, formatCurrencyCompact } from '@/utils/calculator';
import { estimateBudget } from '@/features/calculator/budget';
import type { ShoppingItem, RenovationJob, CalculationResult, BudgetEstimate } from '@/types/domain';
import { ShoppingItemCard } from './ShoppingItemCard';
import { SummaryRow, Divider } from './SummaryRow';
import { CONTINGENCY_RATE } from './types';
import { getEffectivePrice } from './helpers';
import type { ShoppingEditState } from './types';
import { CommerceReadinessSummary } from '@/components/commerce';
import { useLanguage } from '@/context/LanguageContext';

interface ShoppingTabProps {
  shoppingItems: ShoppingItem[];
  job: RenovationJob;
  calc: CalculationResult | undefined;
  budget: BudgetEstimate | null;
  editState: ShoppingEditState;
  onGenerateShoppingList: () => Promise<void>;
  onTogglePurchased: (item: ShoppingItem) => Promise<void>;
  onToggleOwned: (item: ShoppingItem) => Promise<void>;
  onStartEdit: (item: ShoppingItem) => void;
  onSaveEdit: (item: ShoppingItem) => Promise<void>;
  onRemoveItem: (item: ShoppingItem) => void;
  onShare: () => Promise<void>;
}

export function ShoppingTab({
  shoppingItems,
  job,
  calc,
  budget,
  editState,
  onGenerateShoppingList,
  onTogglePurchased,
  onToggleOwned,
  onStartEdit,
  onSaveEdit,
  onRemoveItem,
  onShare,
}: ShoppingTabProps) {
  const { t } = useLanguage();
  const materialItems = shoppingItems.filter((i) => i.itemType === 'material');
  const toolItems = shoppingItems.filter((i) => i.itemType === 'tool');
  const toBuyMaterials = materialItems.filter((i) => !i.owned);
  const toBuyTools = toolItems.filter((i) => !i.owned);
  const ownedItems = shoppingItems.filter((i) => i.owned);
  const nonOwnedItems = shoppingItems.filter((i) => !i.owned);
  const purchasedCount = nonOwnedItems.filter((i) => i.purchased).length;

  const totalMaterials = toBuyMaterials.reduce((s, i) => s + getEffectivePrice(i), 0);
  const totalTools = toBuyTools.reduce((s, i) => s + getEffectivePrice(i), 0);
  const totalAll = totalMaterials + totalTools;
  const contingency = totalAll * CONTINGENCY_RATE;
  const grandTotal = totalAll + contingency;
  const remainingCount = Math.max(0, nonOwnedItems.length - purchasedCount);
  const shoppingPct = nonOwnedItems.length > 0 ? (purchasedCount / nonOwnedItems.length) * 100 : 0;
  const shoppingTone = shoppingPct === 100 ? 'success' : shoppingPct >= 50 ? 'primary' : 'warning';

  return (
    <View style={{ gap: 16, width: '100%', maxWidth: 920, alignSelf: 'center' }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <Txt w="bold" style={{ fontSize: 22, color: Colors.text, letterSpacing: -0.3, flex: 1 }}>
          {t('cmp.ShoppingTab.title')}
        </Txt>
        {shoppingItems.length > 0 && (
          <TouchableOpacity
            onPress={onShare}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              minHeight: 44,
              paddingHorizontal: 14,
              backgroundColor: Colors.surface,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: Colors.border,
            }}
          >
            <Feather name="share" size={16} color={Colors.textSecondary} />
            <Txt w="medium" style={{ fontSize: 13, color: Colors.textSecondary }}>{t('cmp.ShoppingTab.share')}</Txt>
          </TouchableOpacity>
        )}
      </View>

      {shoppingItems.length === 0 ? (
        <EmptyState
          icon="shopping-cart"
          title={t('cmp.ShoppingTab.emptyTitle')}
          description={t('cmp.ShoppingTab.emptyBody')}
          actionLabel={t('project.shopping.emptyCta')}
          onAction={onGenerateShoppingList}
        />
      ) : (
        <>
          <SummaryHero
            icon="shopping-cart"
            eyebrow={t('project.hero.shopping.eyebrow')}
            title={formatCurrencyCompact(grandTotal)}
            subtitle={t('project.hero.shopping.remaining', { count: remainingCount })}
            tone={shoppingTone}
            progress={shoppingPct}
            progressLabel={t('project.hero.shopping.progress')}
            stats={[
              { label: t('project.hero.shopping.bought'), value: `${purchasedCount}/${nonOwnedItems.length}` },
              { label: t('project.hero.shopping.left'), value: String(remainingCount) },
              { label: t('project.hero.shopping.total'), value: formatCurrencyCompact(grandTotal) },
            ]}
          />

          <ShoppingSection
            icon="package"
            iconColor={Colors.primary}
            title={t('cmp.ShoppingTab.materials')}
            items={toBuyMaterials}
            total={totalMaterials}
            totalColor={Colors.text}
            editState={editState}
            onTogglePurchased={onTogglePurchased}
            onToggleOwned={onToggleOwned}
            onStartEdit={onStartEdit}
            onSaveEdit={onSaveEdit}
            onRemoveItem={onRemoveItem}
          />

          <ShoppingSection
            icon="tool"
            iconColor={Colors.info}
            title={t('cmp.ShoppingTab.tools')}
            items={toBuyTools}
            total={totalTools}
            totalColor={Colors.info}
            editState={editState}
            onTogglePurchased={onTogglePurchased}
            onToggleOwned={onToggleOwned}
            onStartEdit={onStartEdit}
            onSaveEdit={onSaveEdit}
            onRemoveItem={onRemoveItem}
          />

          {ownedItems.length > 0 && (
            <View style={{ gap: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Feather name="home" size={16} color={Colors.success} />
                <Txt w="semibold" style={{ fontSize: 15, color: Colors.textSecondary }}>
                  {t('cmp.ShoppingTab.alreadyHave', { count: ownedItems.length })}
                </Txt>
              </View>
              {ownedItems.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 10,
                    backgroundColor: Colors.successBg,
                    borderRadius: 12,
                    padding: 12,
                    borderWidth: 1,
                    borderColor: '#BBF7D0',
                    opacity: 0.8,
                  }}
                  onPress={() => onToggleOwned(item)}
                  activeOpacity={0.7}
                >
                  <Feather name="check-circle" size={20} color={Colors.success} />
                  <View style={{ flex: 1 }}>
                    <Txt w="medium" style={{ fontSize: 14, color: Colors.textSecondary }}>{item.name}</Txt>
                    <Txt style={{ fontSize: 11, color: Colors.textMuted }}>{t('cmp.ShoppingTab.tapToRestore')}</Txt>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Feather name={item.itemType === 'tool' ? 'tool' : 'package'} size={12} color={Colors.textMuted} />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <View
            style={{
              backgroundColor: Colors.surface,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: Colors.border,
              overflow: 'hidden',
              marginTop: 4,
            }}
          >
            <View style={{ padding: 14, backgroundColor: Colors.primaryBg }}>
              <Txt w="bold" style={{ fontSize: 15, color: Colors.primaryDark }}>{t('cmp.ShoppingTab.costSummary')}</Txt>
            </View>
            <SummaryRow icon="package" label={t('cmp.ShoppingTab.materials')} value={formatCurrency(totalMaterials)} />
            <Divider />
            <SummaryRow icon="tool" label={t('cmp.ShoppingTab.tools')} value={formatCurrency(totalTools)} valueColor={Colors.info} />
            <Divider />
            <SummaryRow
              icon="shield"
              label={t('cmp.ShoppingTab.reserve', { percent: Math.round(CONTINGENCY_RATE * 100) })}
              value={`+${formatCurrency(contingency)}`}
              valueColor={Colors.warning}
            />
            <Divider />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, backgroundColor: Colors.primaryBg }}>
              <Txt w="bold" style={{ fontSize: 16, color: Colors.primaryDark }}>{t('cmp.ShoppingTab.totalWithReserve')}</Txt>
              <Txt w="bold" style={{ fontSize: 20, color: Colors.primary }}>{formatCurrency(grandTotal)}</Txt>
            </View>
          </View>

          {budget && (
            <BudgetComparison
              grandTotal={grandTotal}
              budget={budget}
              totalDays={calc?.totalDays ?? job.estimatedDays}
            />
          )}

          {nonOwnedItems.length > 0 && (
            <CommerceReadinessSummary shoppingItems={shoppingItems} />
          )}

          <View style={{ gap: 10, marginTop: 4 }}>
            <Button
              label={t('cmp.ShoppingTab.refreshList')}
              variant="outline"
              onPress={onGenerateShoppingList}
              fullWidth
            />
          </View>
        </>
      )}
    </View>
  );
}

function ShoppingSection({
  icon,
  iconColor,
  title,
  items,
  total,
  totalColor,
  editState,
  onTogglePurchased,
  onToggleOwned,
  onStartEdit,
  onSaveEdit,
  onRemoveItem,
}: {
  icon: string;
  iconColor: string;
  title: string;
  items: ShoppingItem[];
  total: number;
  totalColor: string;
  editState: ShoppingEditState;
  onTogglePurchased: (item: ShoppingItem) => Promise<void>;
  onToggleOwned: (item: ShoppingItem) => Promise<void>;
  onStartEdit: (item: ShoppingItem) => void;
  onSaveEdit: (item: ShoppingItem) => Promise<void>;
  onRemoveItem: (item: ShoppingItem) => void;
}) {
  const { t } = useLanguage();
  if (items.length === 0) return null;

  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Feather name={icon as any} size={16} color={iconColor} />
        <Txt w="semibold" style={{ fontSize: 15, color: Colors.text }}>
          {title} ({items.length})
        </Txt>
      </View>
      {items.map((item) => (
        <ShoppingItemCard
          key={item.id}
          item={item}
          editing={editState.editingId === item.id}
          editPrice={editState.editPrice}
          editQty={editState.editQty}
          onEditPrice={editState.setEditPrice}
          onEditQty={editState.setEditQty}
          onTogglePurchased={() => onTogglePurchased(item)}
          onToggleOwned={() => onToggleOwned(item)}
          onStartEdit={() => onStartEdit(item)}
          onSaveEdit={() => onSaveEdit(item)}
          onCancelEdit={() => editState.setEditingId(null)}
          onRemove={() => onRemoveItem(item)}
        />
      ))}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4, paddingVertical: 6 }}>
        <Txt w="medium" style={{ fontSize: 13, color: Colors.textSecondary }}>{t('cmp.ShoppingTab.sectionTotal', { title })}</Txt>
        <Txt w="bold" style={{ fontSize: 15, color: totalColor }}>{formatCurrency(total)}</Txt>
      </View>
    </View>
  );
}

function BudgetComparison({ grandTotal, budget, totalDays }: { grandTotal: number; budget: BudgetEstimate; totalDays: number }) {
  const { t } = useLanguage();
  return (
    <View
      style={{
        backgroundColor: Colors.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: Colors.border,
        overflow: 'hidden',
      }}
    >
      <View style={{ padding: 14, backgroundColor: Colors.infoBg }}>
        <Txt w="bold" style={{ fontSize: 15, color: '#1e40af' }}>{t('cmp.ShoppingTab.diyVsPro')}</Txt>
      </View>
      <View style={{ padding: 14, gap: 10 }}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View
            style={{
              flex: 1,
              backgroundColor: Colors.successBg,
              borderRadius: 14,
              padding: 12,
              alignItems: 'center',
              gap: 4,
              borderWidth: 1,
              borderColor: '#BBF7D0',
              minWidth: 0,
            }}
          >
            <Feather name="user" size={20} color={Colors.success} />
            <Txt w="semibold" style={{ fontSize: 12, color: Colors.success }}>{t('cmp.ShoppingTab.diy')}</Txt>
            <Txt w="bold" style={{ fontSize: 16, color: Colors.text }}>{formatCurrency(grandTotal)}</Txt>
            <Txt style={{ fontSize: 11, color: Colors.textMuted, textAlign: 'center' }}>{t('cmp.ShoppingTab.diyBreakdown')}</Txt>
          </View>
          <View
            style={{
              flex: 1,
              backgroundColor: Colors.warningBg,
              borderRadius: 12,
              padding: 12,
              alignItems: 'center',
              gap: 4,
              borderWidth: 1,
              borderColor: '#FDE68A',
            }}
          >
            <Feather name="users" size={20} color={Colors.warning} />
            <Txt w="semibold" style={{ fontSize: 12, color: Colors.warning }}>{t('cmp.ShoppingTab.withPro')}</Txt>
            <Txt w="bold" style={{ fontSize: 16, color: Colors.text }}>
              {formatCurrency(budget.totalMin)}–{formatCurrency(budget.totalMax)}
            </Txt>
            <Txt style={{ fontSize: 11, color: Colors.textMuted, textAlign: 'center' }}>{t('cmp.ShoppingTab.proBreakdown')}</Txt>
          </View>
        </View>
        {grandTotal < budget.totalMin && (
          <View style={{ flexDirection: 'row', gap: 8, backgroundColor: Colors.successBg, borderRadius: 10, padding: 10, alignItems: 'flex-start' }}>
            <Feather name="trending-down" size={14} color={Colors.success} style={{ marginTop: 1 }} />
            <Txt style={{ flex: 1, fontSize: 13, color: '#065f46', lineHeight: 18 }}>
              {t('cmp.ShoppingTab.savings', { amount: formatCurrency(budget.totalMin - grandTotal) })}
            </Txt>
          </View>
        )}
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start', padding: 4 }}>
          <Feather name="clock" size={14} color={Colors.textMuted} style={{ marginTop: 1 }} />
          <Txt style={{ flex: 1, fontSize: 12, color: Colors.textSecondary, lineHeight: 17 }}>
            {t('cmp.ShoppingTab.estimatedTime', {
              days: totalDays,
              word: totalDays === 1 ? t('cmp.ShoppingTab.dayOne') : t('cmp.ShoppingTab.dayMany'),
            })}
          </Txt>
        </View>
      </View>
    </View>
  );
}
