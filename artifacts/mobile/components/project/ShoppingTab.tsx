import { useMaterialPreview, pricingProductPhoto } from '@/features/pricing/useMaterialPreview';
import type { PricingStageInput } from '@/features/pricing/pricingApi';
import type { QualityTier } from '@/types/pricing';
import { reviewedJobProduct } from '@/features/pricing/jobProduct';
import { getProductPhoto } from '@/data/products/photos';
import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Txt } from '@/components/ui/Txt';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { formatCurrency } from '@/utils/calculator';
import type { ShoppingItem, RenovationJob, CalculationResult, BudgetEstimate } from '@/types/domain';
import { ShoppingItemCard } from './ShoppingItemCard';
import { SummaryRow, Divider } from './SummaryRow';
import { CONTINGENCY_RATE } from './types';
import { getEffectivePrice, hasShoppingPrice } from './helpers';
import type { ShoppingEditState } from './types';
import { useLanguage } from '@/context/LanguageContext';
import { selectedShoppingReference } from '@/features/pricing/selectedShopping';

interface ShoppingTabProps {
  projectId:string;
  qualityTier:QualityTier;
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
  projectId, qualityTier,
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
  const { t, language } = useLanguage();
  const money = (amount: number) => formatCurrency(amount, 'PLN', language === 'pl' ? 'pl-PL' : 'en-GB');
  const {stage:pricingStage}=useMaterialPreview(projectId,calc,qualityTier);
  const quantitiesMissing = shoppingItems.some(item => item.quantityKnown === false);
  const pricesMissing = shoppingItems.some(item => !item.owned && !hasShoppingPrice(item));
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

  return (
    <View style={{ gap: 16 }}>
      {calc?.jobId === 'eps-insulation-bso' && <Txt accessibilityRole="alert" style={{ fontSize: 13, lineHeight: 20, color: Colors.textSecondary }}>{language === 'pl' ? 'Ilości płyt i klejów przeliczamy z powierzchni. Ceny tutaj są szacunkowe; aktualne oferty, partie zakupu i dostawę sprawdź w „Gdzie najtaniej”. Pozycje „do ustalenia” wymagają obmiaru lub danych wybranego produktu.' : 'Board and adhesive quantities use the surface area. Prices here are estimates; check current offers, order lots and delivery under “Where to buy”. Unconfirmed items need measurements or selected-product data.'}</Txt>}
      <Txt style={{fontSize:13,lineHeight:20,color:Colors.textSecondary}}>{language === 'pl' ? 'Poniższa lista zachowuje ilości i zapisane lub własne ceny. Jej szacunek obejmuje też pozycje już kupione, bez dostawy. Koszt pozostałych zakupów i wybranych modeli sprawdź w porównaniu sklepów powyżej.' : 'The list below retains quantities and saved or custom prices. Its estimate also includes purchased items, excluding delivery. See the store comparison above for remaining purchases and selected models.'}</Txt>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Txt w="bold" style={{ fontSize: 18, color: Colors.text }}>
          {t('cmp.ShoppingTab.title')}
        </Txt>
        {shoppingItems.length > 0 && (
          <TouchableOpacity
            onPress={onShare}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingHorizontal: 12,
              paddingVertical: 8,
              backgroundColor: Colors.surfaceAlt,
              borderRadius: 10,
            }}
          >
            <Feather name="share" size={14} color={Colors.textSecondary} />
            <Txt w="medium" style={{ fontSize: 12, color: Colors.textSecondary }}>{t('cmp.ShoppingTab.share')}</Txt>
          </TouchableOpacity>
        )}
      </View>

      {shoppingItems.length === 0 ? (
        <View style={{ alignItems: 'center', gap: 12, paddingVertical: 32 }}>
          <Feather name="shopping-cart" size={40} color={Colors.textMuted} />
          <Txt w="semibold" style={{ fontSize: 18, color: Colors.textSecondary }}>
            {t('cmp.ShoppingTab.emptyTitle')}
          </Txt>
          <Txt style={{ fontSize: 14, color: Colors.textMuted, textAlign: 'center', maxWidth: 260 }}>
            {t('cmp.ShoppingTab.emptyBody')}
          </Txt>
          <Button
            label={t('cmp.ShoppingTab.generateList')}
            onPress={onGenerateShoppingList}
            icon={<Feather name="shopping-cart" size={16} color="#fff" />}
          />
        </View>
      ) : (
        <>
          <View style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Txt w="medium" style={{ fontSize: 13, color: Colors.textSecondary }}>{t('cmp.ShoppingTab.purchased')}</Txt>
              <Txt w="semibold" style={{ fontSize: 13, color: Colors.text }}>
                {t('cmp.ShoppingTab.purchasedCount', { purchased: purchasedCount, total: nonOwnedItems.length })}
              </Txt>
            </View>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: Colors.border, overflow: 'hidden' }}>
              <View
                style={{
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: Colors.success,
                  width: `${nonOwnedItems.length > 0 ? (purchasedCount / nonOwnedItems.length) * 100 : 100}%`,
                }}
              />
            </View>
          </View>

          <ShoppingSection pricingStage={pricingStage}
            job={job}
            calc={calc}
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

          <ShoppingSection pricingStage={pricingStage}
            job={job}
            calc={calc}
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
              <Txt w="bold" style={{ fontSize: 15, color: Colors.primaryDark }}>{quantitiesMissing || pricesMissing ? (language==='pl'?'Niepełny szacunek zapisanej listy':'Partial saved-list estimate') : (language==='pl'?'Szacunek zapisanej listy':'Saved-list estimate')}</Txt>
            </View>
            <SummaryRow icon="package" label={t('cmp.ShoppingTab.materials')} value={money(totalMaterials)} />
            <Divider />
            <SummaryRow icon="tool" label={t('cmp.ShoppingTab.tools')} value={toBuyTools.some(item=>!hasShoppingPrice(item)) ? totalTools > 0 ? `${money(totalTools)} + ?` : '—' : money(totalTools)} valueColor={Colors.info} />
            <Divider />
            <SummaryRow
              icon="shield"
              label={t('cmp.ShoppingTab.reserve', { percent: Math.round(CONTINGENCY_RATE * 100) })}
              value={`+${money(contingency)}`}
              valueColor={Colors.warning}
            />
            <Divider />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, backgroundColor: Colors.primaryBg }}>
              <Txt w="bold" style={{ fontSize: 16, color: Colors.primaryDark }}>{quantitiesMissing || pricesMissing ? (language==='pl'?'Wyceniona część z rezerwą':'Priced portion with reserve') : (language==='pl'?'Szacunek z rezerwą':'Estimate with reserve')}</Txt>
              <Txt w="bold" style={{ fontSize: 20, color: Colors.primary }}>{money(grandTotal)}</Txt>
            </View>
          </View>

          {pricesMissing && <Txt accessibilityRole="alert" style={{fontSize:13,lineHeight:20,color:Colors.textSecondary}}>{language==='pl'?'Część pozycji wymaga uzupełnienia ceny. Kreska oznacza brak wyceny; te pozycje nie zwiększają pokazanej kwoty.':'Some items need a price. A dash means an unknown price; those items do not increase the displayed amount.'}</Txt>}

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
  pricingStage,
  job,
  calc,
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
  pricingStage:PricingStageInput|null;
  job: RenovationJob;
  calc?: CalculationResult;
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
  const { t, language } = useLanguage();
  const money = (amount: number) => formatCurrency(amount, 'PLN', language === 'pl' ? 'pl-PL' : 'en-GB');
  if (items.length === 0) return null;

  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Feather name={icon as any} size={16} color={iconColor} />
        <Txt w="semibold" style={{ fontSize: 15, color: Colors.text }}>
          {title} ({items.length})
        </Txt>
      </View>
      {items.map((item) => {
        const line = calc?.materials.find(line => line.material.id === item.materialId);
        const product = line?.material ?? job.materials.find(material => material.id === item.materialId);
        const selected = selectedShoppingReference(item);
        const preview = item.itemType==='material'&&!item.purchased&&!item.owned ? pricingStage?.materials.find(row=>row.material.id===item.materialId)?.material : undefined;
        const tool = item.itemType==='tool' ? job.tools.find(tool=>tool.id===item.materialId) : undefined;
        const toolProduct=tool?reviewedJobProduct(tool,'tool'):null;
        const packageLabel = !item.selectedRequirement && line?.packs !== undefined && product?.packaging
          ? t('upgrade.product.packagingLabel', { count: line.packs, label: product.packaging.label })
          : undefined;
        return <ShoppingItemCard
          key={item.id}
          item={item}
          imageUrl={toolProduct?.imageUrl ?? (preview ? pricingProductPhoto(preview) : getProductPhoto(selected ?? product ?? { id: item.materialId }))}
          previewName={preview?.name}
          toolProduct={toolProduct}
          packageLabel={packageLabel}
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
        />;
      })}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4, paddingVertical: 6 }}>
        <Txt w="medium" style={{ fontSize: 13, color: Colors.textSecondary }}>{t('cmp.ShoppingTab.sectionTotal', { title })}</Txt>
        <Txt w="bold" style={{ fontSize: 15, color: totalColor }}>{items.some(item=>!hasShoppingPrice(item)) ? total>0 ? `${money(total)} + ?` : '—' : money(total)}</Txt>
      </View>
    </View>
  );
}
