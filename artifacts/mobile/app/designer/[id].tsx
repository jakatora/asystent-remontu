import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Platform, ScrollView, Share, TextInput, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useRoomDesigner } from '@/context/RoomDesignerContext';
import { useApp } from '@/context/AppContext';
import { useLanguage } from '@/context/LanguageContext';
import { FloorPlanCanvas } from '@/components/room-designer/FloorPlanCanvas';
import { RoomView3D } from '@/components/room-designer/RoomView3D';
import { Txt } from '@/components/ui/Txt';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import {
  createEditorState,
  currentDesign,
  editorCanRedo,
  editorCanUndo,
  reduceEditor,
  type EditorAction,
  type EditorState,
} from '@/features/room-designer/reducer';
import { catalogForRoom } from '@/features/room-designer/catalog';
import { countInstallations, formatInstallationSummary, snapsToWall } from '@/features/room-designer/placement';
import { findVariantSiblings } from '@/features/room-designer/variants';
import { isTypingTarget, shortcutFromKeyboardEvent } from '@/features/room-designer/shortcuts';
import { CAMERA_PRESETS } from '@/features/room-designer/camera';
import { FLOOR_FINISHES, STYLE_PRESETS, WALL_COLORS, WALL_FINISHES } from '@/features/room-designer/presets';
import { computeRoomAreas, findClearanceIssues, collidingIds } from '@/features/room-designer/geometry';
import { LIGHTING_MOODS, WALL_IDS, WALL_LABELS_PL, resolveWallSurface } from '@/features/room-designer/walls';
import { clearanceGuides, formatClearanceGuide } from '@/features/room-designer/clearance';
import { downloadDataUrl, snapshotFileName } from '@/features/room-designer/snapshot';
import { buildMaterialSuggestions } from '@/features/room-designer/materials-bridge';
import { FinishCatalogPanel } from '@/components/room-designer/FinishCatalogPanel';
import { RoomCostBreakdown, RoomCostSummary } from '@/components/room-designer/RoomCostPanel';
import { shoppingRepo } from '@/db/repositories/shopping.repo';
import { getFinishProduct, quantityForFinish } from '@/features/room-designer/finish-catalog';
import { estimateSupplies } from '@/features/room-designer/supplies';
import { buildRoomCostHtml, buildRoomCostSummary, shoppingLinesFromCost } from '@/features/room-designer/cost-export';
import * as Print from 'expo-print';
import { fixtureSupportsTier } from '@/features/room-designer/fixture-prices';
import { formatPln, formatPlNumber, itemUnitPrice } from '@/features/room-designer/room-cost';
import { getFixturePrice } from '@/features/room-designer/fixture-prices';
import { nowISO } from '@/shared/lib/date';
import type { CameraPresetId, FurnitureKind, LightingMood, RoomDesign, ViewMode, WallId } from '@/types/room-designer';
import type { TranslationKey } from '@/constants/translations';

type Panel = 'none' | 'catalog' | 'finish' | 'summary';

export default function DesignerEditorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useLanguage();
  const { getDesign, saveDesign, duplicateVariant, designs } = useRoomDesigner();
  const { addPhoto } = useApp();
  const { width, height } = useWindowDimensions();
  const wide = width >= 900;
  const compact = width < 760;

  const [editor, setEditor] = useState<EditorState | null>(null);
  const [panel, setPanel] = useState<Panel>('none');
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);
  const [accentWall, setAccentWall] = useState<WallId | 'all'>('all');
  const [finishTarget, setFinishTarget] = useState<'floor' | 'wall'>('floor');
  const [finishExtrasOpen, setFinishExtrasOpen] = useState(false);
  const [snapshotNote, setSnapshotNote] = useState<string | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const captureRef = useRef<((options?: { preset?: CameraPresetId }) => Promise<string | null> | string | null) | null>(null);

  useEffect(() => {
    let mounted = true;
    setEditor(null);
    setMissing(false);
    getDesign(id).then((design) => {
      if (!mounted) return;
      if (!design) {
        setMissing(true);
        return;
      }
      setEditor(createEditorState(design));
    });
    return () => {
      mounted = false;
    };
    // Load once per design id. Reloading after autosave would reset view mode and selection.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const dispatch = useCallback((action: EditorAction) => {
    setEditor((prev) => (prev ? reduceEditor(prev, action) : prev));
  }, []);

  const design = editor ? currentDesign(editor) : null;
  const areas = useMemo(() => (design ? computeRoomAreas(design) : null), [design]);
  const issues = useMemo(() => (design ? findClearanceIssues(design) : []), [design]);
  const collisions = useMemo(() => (design ? collidingIds(design.items) : new Set<string>()), [design]);
  const installationSummary = useMemo(
    () => (design ? formatInstallationSummary(countInstallations(design.items)) : ''),
    [design]
  );

  useEffect(() => {
    if (Platform.OS !== 'web' || !editor) return;
    const onKey = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;
      const shortcut = shortcutFromKeyboardEvent(event);
      if (!shortcut) return;
      if (shortcut.type === 'undo') {
        event.preventDefault();
        dispatch({ type: 'undo' });
        return;
      }
      if (shortcut.type === 'redo') {
        event.preventDefault();
        dispatch({ type: 'redo' });
        return;
      }
      const selectedId = editor.selectedItemId;
      if (!selectedId) return;
      event.preventDefault();
      if (shortcut.type === 'rotate') dispatch({ type: 'rotateItem', id: selectedId, stepDeg: shortcut.stepDeg });
      if (shortcut.type === 'remove') dispatch({ type: 'removeItem', id: selectedId });
      if (shortcut.type === 'nudge') dispatch({ type: 'nudgeItem', id: selectedId, dx: shortcut.dx, dy: shortcut.dy });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dispatch, editor]);

  const persist = useCallback(async () => {
    if (!design) return;
    await saveDesign(design);
    setSavedAt(new Date().toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' }));
  }, [design, saveDesign]);

  useEffect(() => {
    if (!design) return;
    const timer = setTimeout(() => {
      persist().catch(() => undefined);
    }, 700);
    return () => clearTimeout(timer);
  }, [design, persist]);

  if (missing) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background, gap: 12 }}>
        <Txt w="medium" style={{ fontSize: 16, color: Colors.textSecondary }}>{t('designer.notFound')}</Txt>
        <Button label={t('designer.back')} onPress={() => router.replace('/designer')} variant="outline" />
      </View>
    );
  }

  if (!editor || !design || !areas) {
    return <View style={{ flex: 1, backgroundColor: Colors.background }} />;
  }

  const selected = design.items.find((item) => item.id === editor.selectedItemId) ?? null;
  const phonePanel = compact && panel !== 'none';
  const showPlan = editor.viewMode === 'plan' || (editor.viewMode === 'split' && !phonePanel);
  const show3d = editor.viewMode === '3d' || editor.viewMode === 'split';
  const splitRow = editor.viewMode === 'split' && wide;

  const selectedOpening = design.openings.find((opening) => opening.id === editor.selectedOpeningId) ?? null;

  const saveSnapshot = async () => {
    const captured = await captureRef.current?.();
    if (!captured) {
      setSnapshotNote(t('designer.snapshot.need3d'));
      Alert.alert(t('designer.toolbar.snapshot'), t('designer.snapshot.need3d'));
      return;
    }
    if (design.projectId && captured.startsWith('data:image')) {
      await addPhoto({
        projectId: design.projectId,
        uri: captured,
        photoType: 'after',
        caption: t('designer.snapshot.caption', { name: design.name }),
      });
      setSnapshotNote(t('designer.snapshot.savedProject'));
      Alert.alert(t('designer.toolbar.snapshot'), t('designer.snapshot.savedProject'));
      return;
    }
    if (Platform.OS === 'web' && captured.startsWith('data:image')) {
      downloadDataUrl(captured, snapshotFileName(design.name, design.lightingMood));
      setSnapshotNote(t('designer.snapshot.downloaded'));
      Alert.alert(t('designer.toolbar.snapshot'), t('designer.snapshot.downloaded'));
      return;
    }
    if (design.projectId) {
      await addPhoto({
        projectId: design.projectId,
        uri: captured,
        photoType: 'after',
        caption: t('designer.snapshot.caption', { name: design.name }),
      });
      Alert.alert(t('designer.toolbar.snapshot'), t('designer.snapshot.savedProject'));
      return;
    }
    Alert.alert(t('designer.toolbar.snapshot'), t('designer.snapshot.ready'));
  };

  const addToShopping = async () => {
    if (!design.projectId || !areas) {
      Alert.alert(t('designer.summary.title'), t('designer.summary.needProject'));
      return;
    }
    const suggestions = buildMaterialSuggestions(design).filter((item) => item.materialId !== 'designer-floor-area' && item.materialId !== 'designer-wall-area');
    for (const item of suggestions) {
      const product = item.materialId.startsWith('designer-finish-')
        ? getFinishProduct(item.materialId.replace('designer-finish-', ''))
        : undefined;
      const qty = product
        ? quantityForFinish(
            product,
            product.appliesTo === 'floor' ? areas.floorM2 : areas.netWallM2,
            design.priceOverrides?.[product.id]
          )
        : null;
      await shoppingRepo.upsertByMaterialId({
        projectId: design.projectId,
        materialId: item.materialId,
        name: item.name,
        quantity: item.quantity,
        unit: item.unit,
        estimatedPrice: qty?.totalPLN ?? estimateSupplies(design).find((supply) => supply.id === item.materialId)?.totalPLN ?? 0,
        purchased: false,
        owned: false,
        itemType: 'material',
        tier: 'standard',
        notes: item.notes,
        createdAt: nowISO(),
      });
    }
    Alert.alert(t('designer.summary.title'), t('designer.summary.added'));
  };

  const addFinishToShopping = async (materialId: string) => {
    if (!design.projectId || !areas) {
      Alert.alert(t('designer.summary.title'), t('designer.summary.needProject'));
      return;
    }
    const product = getFinishProduct(materialId);
    if (!product) return;
    const area = finishTarget === 'floor' ? areas.floorM2 : areas.netWallM2;
    const qty = quantityForFinish(product, area, design.priceOverrides?.[product.id]);
    await shoppingRepo.upsertByMaterialId({
      projectId: design.projectId,
      materialId: `designer-finish-${product.id}`,
      name: product.namePl,
      quantity: qty.liters ?? qty.packages,
      unit: qty.liters != null ? 'l' : 'opak.',
      estimatedPrice: qty.totalPLN ?? 0,
      purchased: false,
      owned: false,
      itemType: 'material',
      tier: 'standard',
      notes: `${product.notesPl} ${product.sourceUrl}`,
      createdAt: nowISO(),
    });
    Alert.alert(t('designer.summary.title'), t('designer.summary.added'));
  };

  const addCostToShopping = async () => {
    if (!design.projectId) {
      Alert.alert(t('designer.summary.title'), t('designer.summary.needProject'));
      return;
    }
    for (const item of shoppingLinesFromCost(design)) {
      await shoppingRepo.upsertByMaterialId({
        projectId: design.projectId,
        materialId: item.materialId,
        name: item.name,
        quantity: item.quantity,
        unit: item.unit,
        estimatedPrice: item.estimatedPrice,
        purchased: false,
        owned: false,
        itemType: 'material',
        tier: 'standard',
        notes: item.notes,
        createdAt: nowISO(),
      });
    }
    Alert.alert(t('designer.summary.title'), t('designer.summary.added'));
  };

  const exportCost = async () => {
    const summary = buildRoomCostSummary(design);
    const image = captureRef.current ? await captureRef.current({ preset: 'isometric' }) : null;
    const html = buildRoomCostHtml(design, image);
    if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof document !== 'undefined') {
      const popup = window.open('', '_blank');
      if (popup) {
        popup.document.write(html);
        popup.document.close();
        return;
      }
    }
    try {
      await Print.printAsync({ html });
    } catch {
      await Share.share({ message: summary, title: `Kosztorys ${design.name}` });
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background, overflow: 'hidden' }}>
      <Stack.Screen
        options={{
          title: design.name,
          headerShown: true,
          headerRight: () => (
            <View style={{ flexDirection: 'row', gap: 14, marginRight: 4 }}>
              <TouchableOpacity onPress={() => dispatch({ type: 'undo' })} disabled={!editorCanUndo(editor)} accessibilityLabel={t('designer.toolbar.undo')}>
                <Feather name="rotate-ccw" size={18} color={editorCanUndo(editor) ? Colors.primary : Colors.textMuted} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => dispatch({ type: 'redo' })} disabled={!editorCanRedo(editor)} accessibilityLabel={t('designer.toolbar.redo')}>
                <Feather name="rotate-cw" size={18} color={editorCanRedo(editor) ? Colors.primary : Colors.textMuted} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => persist()} accessibilityLabel={t('designer.toolbar.save')}>
                <Feather name="save" size={18} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          ),
        }}
      />

      <View style={{ flex: 1, minHeight: 0, flexDirection: wide && panel !== 'none' ? 'row' : 'column' }}>
      <View style={phonePanel ? { flexGrow: 0, flexShrink: 0, minHeight: 0 } : { flex: 1, minHeight: 0 }}>
      <View style={{ paddingHorizontal: 10, paddingTop: 6, gap: 6 }}>
        <ScrollView horizontal={compact} showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row', flexWrap: compact ? 'nowrap' : 'wrap', gap: 8, alignItems: 'center' }}>
          <Segmented
            compact={compact}
            items={(['plan', '3d', 'split'] as ViewMode[]).map((mode) => ({
              id: mode,
              label: t(`designer.view.${mode}Short` as TranslationKey),
              active: editor.viewMode === mode,
              onPress: () => dispatch({ type: 'setViewMode', viewMode: mode }),
            }))}
          />
          {show3d && (
            <Segmented
              compact={compact}
              items={LIGHTING_MOODS.map((mood) => ({
                id: mood.id,
                label: t(`designer.light.${mood.id}` as TranslationKey),
                icon: mood.id === 'day' ? 'sun' : mood.id === 'evening' ? 'moon' : 'aperture',
                active: design.lightingMood === mood.id,
                onPress: () => dispatch({ type: 'setLightingMood', lightingMood: mood.id as LightingMood }),
              }))}
            />
          )}
          {show3d && (
            <Segmented
              compact={compact}
              items={CAMERA_PRESETS.map((preset) => ({
                id: preset.id,
                label: t((compact ? `designer.camera.${preset.id}Short` : `designer.camera.${preset.id}`) as TranslationKey),
                active: editor.cameraPreset === preset.id,
                onPress: () => dispatch({ type: 'setCameraPreset', cameraPreset: preset.id as CameraPresetId }),
              }))}
            />
          )}
        </ScrollView>
      </View>

      <View style={{ flex: phonePanel ? 0 : 1, minHeight: phonePanel ? 180 : 0, height: phonePanel ? 180 : undefined, overflow: 'hidden', flexDirection: splitRow ? 'row' : 'column', paddingHorizontal: 10, paddingTop: 8, gap: 8 }}>
        {showPlan && (
          <View style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
            <FloorPlanCanvas
              design={design}
              selectedItemId={editor.selectedItemId}
              selectedOpeningId={editor.selectedOpeningId}
              onSelectItem={(itemId) => dispatch({ type: 'selectItem', id: itemId })}
              onSelectOpening={(openingId) => {
                dispatch({ type: 'selectOpening', id: openingId });
                if (openingId) setPanel('finish');
              }}
              onMoveItem={(itemId, x, y, recordHistory) => dispatch({ type: 'moveItem', id: itemId, x, y, recordHistory })}
            />
          </View>
        )}
        {show3d && (
          <View style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
            <View style={{ flex: 1, minHeight: 0 }}>
              <RoomView3D
                design={design}
                cameraPreset={editor.cameraPreset}
                selectedItemId={editor.selectedItemId}
                onSelectItem={(itemId) => dispatch({ type: 'selectItem', id: itemId })}
                onMoveItem={(itemId, x, y, recordHistory) => dispatch({ type: 'moveItem', id: itemId, x, y, recordHistory })}
                captureRef={captureRef}
              />
              {selected && (
                <View
                  style={{
                    position: 'absolute',
                    left: 12,
                    right: 12,
                    bottom: 12,
                    backgroundColor: 'rgba(255,255,255,0.94)',
                    borderRadius: 18,
                    paddingHorizontal: 10,
                    paddingVertical: 8,
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    gap: 6,
                    borderWidth: 1,
                    borderColor: Colors.border,
                  }}
                  testID="selection-pill"
                >
                  <Tool label={t('designer.toolbar.rotate15')} onPress={() => dispatch({ type: 'rotateItem', id: selected.id, stepDeg: 15 })} />
                  <Tool label={t('designer.toolbar.rotate')} onPress={() => dispatch({ type: 'rotateItem', id: selected.id, stepDeg: 90 })} />
                  {snapsToWall(selected.kind) && (
                    <>
                      <Tool label={t('designer.toolbar.liftUp')} onPress={() => dispatch({ type: 'liftItem', id: selected.id, deltaM: 0.1 })} />
                      <Tool label={t('designer.toolbar.liftDown')} onPress={() => dispatch({ type: 'liftItem', id: selected.id, deltaM: -0.1 })} />
                    </>
                  )}
                  <Tool
                    label={t('designer.toolbar.color')}
                    onPress={() => {
                      const palette = ['#64748B', '#334155', '#F8FAFC', '#B45309', '#0F766E', '#9A3412'];
                      const next = palette[(palette.indexOf(selected.color) + 1) % palette.length];
                      dispatch({ type: 'recolorItem', id: selected.id, color: next });
                    }}
                  />
                  <Tool label={t('designer.toolbar.duplicate')} onPress={() => dispatch({ type: 'duplicateItem', id: selected.id })} />
                  <Tool label={t('designer.toolbar.remove')} onPress={() => dispatch({ type: 'removeItem', id: selected.id })} danger />
                  <Tool label="←" onPress={() => dispatch({ type: 'nudgeItem', id: selected.id, dx: -0.1, dy: 0 })} />
                  <Tool label="→" onPress={() => dispatch({ type: 'nudgeItem', id: selected.id, dx: 0.1, dy: 0 })} />
                  <Tool label="↑" onPress={() => dispatch({ type: 'nudgeItem', id: selected.id, dx: 0, dy: -0.1 })} />
                  <Tool label="↓" onPress={() => dispatch({ type: 'nudgeItem', id: selected.id, dx: 0, dy: 0.1 })} />
                </View>
              )}
              <View
                testID="drag-hint"
                pointerEvents="none"
                style={{ position: 'absolute', top: 10, right: 10, maxWidth: 240, backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 6 }}
              >
                <Txt style={{ fontSize: 11, color: Colors.text }}>
                  {selected ? t('designer.drag.selected') : t('designer.drag.hint')}
                </Txt>
              </View>
              {selected && clearanceGuides(design, selected.id) && (
                <View testID="clearance-guide" style={{ position: 'absolute', top: 10, left: 10, backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 6 }}>
                  <Txt style={{ fontSize: 11, color: Colors.text }}>{formatClearanceGuide(clearanceGuides(design, selected.id)!)}</Txt>
                </View>
              )}
            </View>
          </View>
        )}
      </View>

      {(collisions.size > 0 || issues.some((issue) => issue.reason === 'bounds' || issue.reason === 'overlap')) && (
        <View style={{ marginHorizontal: 12, marginBottom: 8, backgroundColor: Colors.dangerBg, borderRadius: 10, padding: 8 }}>
          <Txt style={{ fontSize: 12, color: Colors.danger }}>{t('designer.collision')}</Txt>
        </View>
      )}

      <RoomCostSummary design={design} compact={phonePanel} onPress={() => setPanel('summary')} />

      {snapshotNote && (
        <View style={{ marginHorizontal: 12, marginBottom: 6, backgroundColor: Colors.successBg, borderRadius: 10, padding: 8 }}>
          <Txt style={{ fontSize: 12, color: Colors.success }}>{snapshotNote}</Txt>
        </View>
      )}

      {selected && editor.viewMode === 'plan' && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0, maxHeight: 48 }}
          contentContainerStyle={{ paddingHorizontal: 12, gap: 8, paddingBottom: 8, alignItems: 'center' }}
        >
          <Tool label={t('designer.toolbar.rotate15')} onPress={() => dispatch({ type: 'rotateItem', id: selected.id, stepDeg: 15 })} />
          <Tool label={t('designer.toolbar.rotate')} onPress={() => dispatch({ type: 'rotateItem', id: selected.id, stepDeg: 90 })} />
          <Tool label={t('designer.toolbar.wider')} onPress={() => dispatch({ type: 'resizeItem', id: selected.id, widthM: selected.widthM + 0.1, depthM: selected.depthM })} />
          <Tool label={t('designer.toolbar.deeper')} onPress={() => dispatch({ type: 'resizeItem', id: selected.id, widthM: selected.widthM, depthM: selected.depthM + 0.1 })} />
          <Tool label={t('designer.toolbar.duplicate')} onPress={() => dispatch({ type: 'duplicateItem', id: selected.id })} />
          <Tool label={t('designer.toolbar.remove')} onPress={() => dispatch({ type: 'removeItem', id: selected.id })} danger />
        </ScrollView>
      )}

      {selected && (
        <View style={{ marginHorizontal: 12, marginBottom: 6, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Txt style={{ fontSize: 12, color: Colors.text, flex: 1 }}>
            {selected.name}: {formatPln(itemUnitPrice(selected, design.priceOverrides, design))}/szt. · {design.ownedItemIds?.includes(selected.id) ? 'mam już' : design.priceOverrides?.[selected.id] != null || getFixturePrice(selected.kind).priceKind === 'orientacyjna' ? 'cena orientacyjna' : 'cena z karty sklepu'}
          </Txt>
          <TextInput
            defaultValue={itemUnitPrice(selected, design.priceOverrides, design).toFixed(2).replace('.', ',')}
            keyboardType="decimal-pad"
            onEndEditing={(event) => {
              const parsed = Number(event.nativeEvent.text.replace(',', '.'));
              if (Number.isFinite(parsed)) dispatch({ type: 'setPriceOverride', key: selected.id, pricePLN: parsed });
            }}
            style={{ width: 88, borderWidth: 1, borderColor: Colors.border, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, color: Colors.text, backgroundColor: Colors.surface }}
          />
          <TouchableOpacity onPress={() => dispatch({ type: 'toggleItemOwned', id: selected.id })} style={{ borderWidth: 1, borderColor: Colors.border, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, backgroundColor: design.ownedItemIds?.includes(selected.id) ? Colors.primaryBg : Colors.surface }}>
            <Txt style={{ fontSize: 11, color: Colors.text }}>Mam już</Txt>
          </TouchableOpacity>
        </View>
      )}

      {selected && (
        <View style={{ marginHorizontal: 12, marginBottom: 6, flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {([
            ['body', selected.kind === 'sofa' || selected.kind === 'bed' || selected.kind === 'chair' ? 'Tapicerka' : selected.kind === 'kitchen-counter' || selected.kind === 'wardrobe' ? 'Fronty' : 'Kolor'],
            ['accent', selected.kind === 'bed' ? 'Stelaż' : selected.kind === 'kitchen-counter' || selected.kind === 'wardrobe' ? 'Korpus' : 'Akcent'],
            ['top', 'Blat'],
          ] as const).filter(([slot]) => slot !== 'top' || selected.kind === 'kitchen-counter' || selected.kind === 'sink').map(([slot, label]) => (
            <TouchableOpacity
              key={slot}
              onPress={() => {
                const palette = ['#F8FAFC', '#E7E5E4', '#A8A29E', '#64748B', '#B45309', '#0F766E', '#1E293B'];
                const current = selected.materials?.[slot] ?? selected.color;
                const next = palette[(palette.indexOf(current) + 1) % palette.length];
                dispatch({ type: 'setItemMaterial', id: selected.id, slot, color: next });
              }}
              style={{ borderWidth: 1, borderColor: Colors.border, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, backgroundColor: selected.materials?.[slot] ?? Colors.surface }}
            >
              <Txt style={{ fontSize: 11, color: Colors.text }}>{label}</Txt>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {selected && fixtureSupportsTier(selected.kind) && (
        <View style={{ marginHorizontal: 12, marginBottom: 6, flexDirection: 'row', gap: 6 }}>
          {(['budget', 'standard', 'premium'] as const).map((tier) => (
            <TouchableOpacity
              key={tier}
              onPress={() => dispatch({ type: 'setFixtureTier', kind: selected.kind, tier })}
              style={{ borderWidth: 1, borderColor: (design.fixtureTiers?.[selected.kind] ?? 'standard') === tier ? Colors.primary : Colors.border, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, backgroundColor: Colors.surface }}
            >
              <Txt style={{ fontSize: 11, color: Colors.text }}>{tier === 'budget' ? 'Budżet' : tier === 'premium' ? 'Premium' : 'Standard'}</Txt>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={{ paddingHorizontal: 10, paddingBottom: 8, gap: 6 }}>
        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
          <DockButton icon="grid" label={t('designer.toolbar.catalog')} active={panel === 'catalog'} onPress={() => setPanel(panel === 'catalog' ? 'none' : 'catalog')} />
          <DockButton icon="layers" label={t('designer.toolbar.finish')} active={panel === 'finish'} onPress={() => setPanel(panel === 'finish' ? 'none' : 'finish')} />
          <DockButton icon="maximize-2" label={t('designer.toolbar.summary')} active={panel === 'summary'} onPress={() => setPanel(panel === 'summary' ? 'none' : 'summary')} />
          {compact && (
            <TouchableOpacity onPress={() => setMoreOpen((value) => !value)} style={{ borderWidth: 1, borderColor: Colors.border, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 8, backgroundColor: Colors.surface }}>
              <Txt style={{ fontSize: 12, color: Colors.text }}>{moreOpen ? 'Mniej' : 'Więcej'}</Txt>
            </TouchableOpacity>
          )}
        </View>
        {(!compact || moreOpen) && (
        <ScrollView horizontal={compact} showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row', flexWrap: compact ? 'nowrap' : 'wrap', gap: 6 }}>
          <UtilityChip compact={compact} icon="crosshair" label={t('designer.toolbar.snap')} active={design.snapEnabled} onPress={() => dispatch({ type: 'setSnap', enabled: !design.snapEnabled })} />
          <UtilityChip
            compact={compact}
            icon="zap"
            label={t('designer.toolbar.installations')}
            active={design.showInstallations}
            onPress={() => dispatch({ type: 'setShowInstallations', enabled: !design.showInstallations })}
          />
          <UtilityChip compact={compact} icon="camera" label={t('designer.toolbar.snapshotShort')} active={false} onPress={() => { void saveSnapshot(); }} />
          <UtilityChip
            compact={compact}
            icon="copy"
            label={t('designer.toolbar.variantShort')}
            active={false}
            onPress={() => {
              persist()
                .then(() => duplicateVariant(design.id))
                .then((variant) => {
                  if (!variant) return;
                  router.push({ pathname: '/designer/compare', params: { a: design.id, b: variant.id } });
                })
                .catch(() => undefined);
            }}
          />
          {findVariantSiblings(designs, design).length > 1 && (
            <UtilityChip
              compact={compact}
              icon="columns"
              label={t('designer.list.compare')}
              active={false}
              onPress={() => {
                const siblings = findVariantSiblings(designs, design);
                const other = siblings.find((entry) => entry.id !== design.id);
                if (other) router.push({ pathname: '/designer/compare', params: { a: design.id, b: other.id } });
              }}
            />
          )}
        </ScrollView>
        )}
        {compact && moreOpen && (
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <UtilityChip compact icon="save" label="Zapisz" active={false} onPress={() => { void persist(); }} />
            <UtilityChip compact icon="copy" label="Wariant" active={false} onPress={() => {
              persist()
                .then(() => duplicateVariant(design.id))
                .then((variant) => {
                  if (!variant) return;
                  router.push({ pathname: '/designer/compare', params: { a: design.id, b: variant.id } });
                })
                .catch(() => undefined);
            }} />
          </View>
        )}
      </View>

      {design.showInstallations && !(compact && panel !== 'none') && (
        <View style={{ marginHorizontal: 12, marginBottom: 6 }}>
          <Txt style={{ fontSize: 12, color: Colors.textSecondary }}>{installationSummary}</Txt>
        </View>
      )}
      {Platform.OS === 'web' && selected && !(compact && panel !== 'none') && (
        <View style={{ marginHorizontal: 12, marginBottom: 6 }}>
          <Txt style={{ fontSize: 11, color: Colors.textMuted }}>{t('designer.shortcuts.hint')}</Txt>
        </View>
      )}

      </View>
      {panel !== 'none' && (
        <View style={wide
          ? { width: Math.min(420, Math.round(width * 0.36)), borderLeftWidth: 1, borderLeftColor: Colors.border, backgroundColor: Colors.surface }
          : { flex: 1, minHeight: 0, borderTopWidth: 1, borderTopColor: Colors.border, backgroundColor: Colors.surface }}>
          {panel === 'catalog' && (
            <ScrollView horizontal contentContainerStyle={{ padding: 12, gap: 8 }}>
              {catalogForRoom(design.roomType).map((item) => (
                <TouchableOpacity
                  key={item.kind}
                  onPress={() => dispatch({ type: 'addItem', kind: item.kind as FurnitureKind })}
                  style={{ width: 108, backgroundColor: Colors.background, borderRadius: 12, padding: 10, borderWidth: 1, borderColor: Colors.border }}
                  testID={`catalog-${item.kind}`}
                >
                  <View style={{ height: 36, borderRadius: 8, backgroundColor: item.color, marginBottom: 8, borderWidth: 1, borderColor: Colors.border }} />
                  <Txt w="semibold" style={{ fontSize: 12, color: Colors.text }} numberOfLines={2}>{item.namePl}</Txt>
                  <Txt style={{ fontSize: 10, color: Colors.textMuted }}>{item.widthM}×{item.depthM} m</Txt>
                  <Txt style={{ fontSize: 10, color: Colors.text }}>
                    {formatPln(getFixturePrice(item.kind).unitPricePLN)}
                    {getFixturePrice(item.kind).priceKind === 'orientacyjna' ? ' · orient.' : ''}
                  </Txt>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
          {panel === 'finish' && (
            <ScrollView contentContainerStyle={{ padding: 12, gap: 10 }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                <Chip label="Prostokąt" active={!design.shape || design.shape === 'rect'} onPress={() => dispatch({ type: 'setRoomShape', shape: 'rect' })} />
                <Chip label="Litera L" active={design.shape === 'l'} onPress={() => dispatch({ type: 'setRoomShape', shape: 'l' })} />
                <Chip label="Wnęka" active={design.shape === 'niche'} onPress={() => dispatch({ type: 'setRoomShape', shape: 'niche' })} />
              </View>
              <Txt w="semibold" style={{ fontSize: 13, color: Colors.text }}>Katalog materiałów do kupienia</Txt>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                <Chip label="Podłoga" active={finishTarget === 'floor'} onPress={() => setFinishTarget('floor')} />
                <Chip label="Ściany" active={finishTarget === 'wall'} onPress={() => setFinishTarget('wall')} />
              </View>
              <FinishCatalogPanel
                design={design}
                target={finishTarget}
                accentWall={accentWall}
                compact={compact}
                onPick={(product) => {
                  if (finishTarget === 'floor') dispatch({ type: 'setFloorMaterial', materialId: product.id });
                  else dispatch({ type: 'setWallMaterial', materialId: product.id, wall: accentWall === 'all' ? undefined : accentWall });
                }}
                onAddShopping={(product) => {
                  void addFinishToShopping(product.id);
                }}
              />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                <Chip label="Wzdłuż" active={(finishTarget === 'floor' ? design.floorTileDirection : design.wallTileDirection) !== 'wpoprzek'} onPress={() => dispatch({ type: 'setTileLayout', target: finishTarget, direction: 'wzdluz' })} />
                <Chip label="W poprzek" active={(finishTarget === 'floor' ? design.floorTileDirection : design.wallTileDirection) === 'wpoprzek'} onPress={() => dispatch({ type: 'setTileLayout', target: finishTarget, direction: 'wpoprzek' })} />
                <Chip label="Bez przesunięcia" active={(finishTarget === 'floor' ? design.floorTileOffset : design.wallTileOffset) !== '1/2' && (finishTarget === 'floor' ? design.floorTileOffset : design.wallTileOffset) !== '1/3'} onPress={() => dispatch({ type: 'setTileLayout', target: finishTarget, offset: 'brak' })} />
                <Chip label="Przesunięcie 1/2" active={(finishTarget === 'floor' ? design.floorTileOffset : design.wallTileOffset) === '1/2'} onPress={() => dispatch({ type: 'setTileLayout', target: finishTarget, offset: '1/2' })} />
                <Chip label="Przesunięcie 1/3" active={(finishTarget === 'floor' ? design.floorTileOffset : design.wallTileOffset) === '1/3'} onPress={() => dispatch({ type: 'setTileLayout', target: finishTarget, offset: '1/3' })} />
              </View>
              {finishTarget === 'wall' && (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  <Chip label="Do sufitu" active={design.wallTileHeightM == null} onPress={() => dispatch({ type: 'setWallTileHeight', heightM: undefined })} />
                  <Chip label="Do 1,2 m" active={design.wallTileHeightM === 1.2} onPress={() => dispatch({ type: 'setWallTileHeight', heightM: 1.2 })} />
                  <Chip label="Własna 1,8 m" active={design.wallTileHeightM === 1.8} onPress={() => dispatch({ type: 'setWallTileHeight', heightM: 1.8 })} />
                </View>
              )}
              {design.roomType === 'lazienka' && (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  <Chip label="Hydroizolacja: strefy mokre" active={design.waterproofingScope !== 'room'} onPress={() => dispatch({ type: 'setWaterproofingScope', scope: 'wet' })} />
                  <Chip label="Hydroizolacja: całe pomieszczenie" active={design.waterproofingScope === 'room'} onPress={() => dispatch({ type: 'setWaterproofingScope', scope: 'room' })} />
                </View>
              )}
              {compact && (
                <Chip
                  label={finishExtrasOpen ? 'Ukryj style i wykończenie' : 'Style i wykończenie'}
                  active={finishExtrasOpen}
                  onPress={() => setFinishExtrasOpen((value) => !value)}
                />
              )}
              {(!compact || finishExtrasOpen) && (
              <>
              <Txt w="semibold" style={{ fontSize: 13, color: Colors.text }}>{t('designer.finish.styles')}</Txt>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {STYLE_PRESETS.map((style) => (
                  <Chip key={style.id} label={style.labelPl} active={design.stylePreset === style.id} onPress={() => dispatch({ type: 'applyStyle', stylePreset: style.id })} />
                ))}
              </View>
              <Txt w="semibold" style={{ fontSize: 13, color: Colors.text }}>{t('designer.finish.walls')}</Txt>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                <Chip label={t('designer.finish.allWalls')} active={accentWall === 'all'} onPress={() => setAccentWall('all')} />
                {WALL_IDS.map((wall) => (
                  <Chip
                    key={wall}
                    label={`${t('designer.finish.accent')} ${WALL_LABELS_PL[wall]}`}
                    active={accentWall === wall}
                    onPress={() => setAccentWall(wall)}
                  />
                ))}
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {WALL_FINISHES.map((finish) => {
                  const surface = accentWall === 'all' ? { finish: design.wallFinish, color: design.wallColor } : resolveWallSurface(design, accentWall);
                  return (
                    <Chip
                      key={finish.id}
                      label={finish.labelPl}
                      active={surface.finish === finish.id}
                      onPress={() =>
                        accentWall === 'all'
                          ? dispatch({ type: 'applyWallFinishToAll', wallFinish: finish.id })
                          : dispatch({ type: 'setWallFinish', wall: accentWall, wallFinish: finish.id, wallColor: surface.color })
                      }
                    />
                  );
                })}
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {WALL_COLORS.map((swatch) => {
                  const surface = accentWall === 'all' ? { finish: design.wallFinish, color: design.wallColor } : resolveWallSurface(design, accentWall);
                  return (
                    <TouchableOpacity
                      key={swatch.id}
                      onPress={() =>
                        accentWall === 'all'
                          ? dispatch({ type: 'applyWallFinishToAll', wallColor: swatch.color })
                          : dispatch({ type: 'setWallFinish', wall: accentWall, wallColor: swatch.color, wallFinish: surface.finish })
                      }
                      style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: swatch.color, borderWidth: surface.color === swatch.color ? 2 : 1, borderColor: surface.color === swatch.color ? Colors.primary : Colors.border }}
                      accessibilityLabel={swatch.labelPl}
                    />
                  );
                })}
              </View>
              <Chip
                label={t('designer.finish.applyAll')}
                active={false}
                onPress={() => dispatch({ type: 'applyWallFinishToAll' })}
              />
              <Txt w="semibold" style={{ fontSize: 13, color: Colors.text }}>{t('designer.finish.floor')}</Txt>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {FLOOR_FINISHES.map((finish) => (
                  <Chip
                    key={finish.id}
                    label={finish.labelPl}
                    active={design.floorFinish === finish.id}
                    onPress={() => dispatch({ type: 'setFloorFinish', floorFinish: finish.id, floorColor: finish.defaultColor })}
                  />
                ))}
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Chip label={t('designer.finish.addDoor')} active={false} onPress={() => dispatch({ type: 'addOpening', kind: 'door', wall: 'south' })} />
                <Chip label={t('designer.finish.addWindow')} active={false} onPress={() => dispatch({ type: 'addOpening', kind: 'window', wall: 'north' })} />
              </View>
              {selectedOpening && (
                <View style={{ gap: 8 }}>
                  <Txt w="semibold" style={{ fontSize: 13, color: Colors.text }}>
                    {selectedOpening.kind === 'door' ? t('designer.opening.door') : t('designer.opening.window')} · {WALL_LABELS_PL[selectedOpening.wall]}
                  </Txt>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                    {WALL_IDS.map((wall) => (
                      <Chip
                        key={wall}
                        label={WALL_LABELS_PL[wall]}
                        active={selectedOpening.wall === wall}
                        onPress={() => dispatch({ type: 'updateOpening', id: selectedOpening.id, patch: { wall } })}
                      />
                    ))}
                  </View>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                    <Tool label={t('designer.opening.left')} onPress={() => dispatch({ type: 'updateOpening', id: selectedOpening.id, patch: { offsetM: selectedOpening.offsetM - 0.1 } })} />
                    <Tool label={t('designer.opening.right')} onPress={() => dispatch({ type: 'updateOpening', id: selectedOpening.id, patch: { offsetM: selectedOpening.offsetM + 0.1 } })} />
                    <Tool label={t('designer.opening.wider')} onPress={() => dispatch({ type: 'updateOpening', id: selectedOpening.id, patch: { widthM: selectedOpening.widthM + 0.1 } })} />
                    <Tool label={t('designer.opening.narrower')} onPress={() => dispatch({ type: 'updateOpening', id: selectedOpening.id, patch: { widthM: selectedOpening.widthM - 0.1 } })} />
                    <Tool label={t('designer.opening.taller')} onPress={() => dispatch({ type: 'updateOpening', id: selectedOpening.id, patch: { heightM: selectedOpening.heightM + 0.1 } })} />
                    <Tool label={t('designer.opening.shorter')} onPress={() => dispatch({ type: 'updateOpening', id: selectedOpening.id, patch: { heightM: selectedOpening.heightM - 0.1 } })} />
                    <Tool label={t('designer.toolbar.remove')} onPress={() => dispatch({ type: 'removeOpening', id: selectedOpening.id })} danger />
                  </View>
                  <Txt style={{ fontSize: 12, color: Colors.textSecondary }}>
                    {t('designer.summary.walls')}: {formatPlNumber(areas.netWallM2)} m²
                  </Txt>
                </View>
              )}
              </>
              )}
            </ScrollView>
          )}
          {panel === 'summary' && (
            <ScrollView contentContainerStyle={{ padding: 12, gap: 6 }}>
              <SummaryRow label={t('designer.summary.floor')} value={`${formatPlNumber(areas.floorM2)} m²`} />
              <SummaryRow label={t('designer.summary.walls')} value={`${formatPlNumber(areas.netWallM2)} m²`} />
              <SummaryRow label={t('designer.summary.ceiling')} value={`${formatPlNumber(areas.ceilingM2)} m²`} />
              <SummaryRow label={t('designer.summary.perimeter')} value={`${formatPlNumber(areas.perimeterM)} mb`} />
              <SummaryRow label={t('designer.summary.openings')} value={`${formatPlNumber(areas.openingM2)} m²`} />
              <SummaryRow label={t('designer.summary.installations')} value={installationSummary} />
              <RoomCostBreakdown
                design={design}
                onToggleLabor={() => dispatch({ type: 'setIncludeLabor', enabled: !design.includeLabor })}
                onEditPrice={(key, pricePLN) => dispatch({ type: 'setPriceOverride', key, pricePLN })}
                onToggleOwned={(itemId) => dispatch({ type: 'toggleItemOwned', id: itemId })}
              />
              <Button label="Dodaj cały kosztorys do listy zakupów" onPress={addCostToShopping} size="sm" />
              <Button label="Eksportuj kosztorys" onPress={() => { void exportCost(); }} size="sm" variant="outline" />
            </ScrollView>
          )}
        </View>
      )}
      </View>
    </View>
  );
}

function Segmented({
  items,
  compact,
}: {
  items: Array<{
    id: string;
    label: string;
    active: boolean;
    onPress: () => void;
    icon?: keyof typeof Feather.glyphMap;
  }>;
  compact?: boolean;
}) {
  return (
    <View style={{ flexDirection: 'row', flexShrink: 0, backgroundColor: Colors.surface, borderRadius: 14, borderWidth: 1, borderColor: Colors.border, padding: 3, gap: 2 }}>
      {items.map((item) => (
        <TouchableOpacity
          key={item.id}
          onPress={item.onPress}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
            paddingHorizontal: compact ? 8 : 10,
            paddingVertical: 6,
            borderRadius: 11,
            backgroundColor: item.active ? Colors.primary : 'transparent',
          }}
        >
          {item.icon && <Feather name={item.icon} size={12} color={item.active ? '#fff' : Colors.textSecondary} />}
          <Txt w="medium" style={{ fontSize: 12, color: item.active ? '#fff' : Colors.text }} numberOfLines={1}>{item.label}</Txt>
        </TouchableOpacity>
      ))}
    </View>
  );
}

function DockButton({
  icon,
  label,
  active,
  onPress,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        flex: 1,
        minHeight: 44,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: active ? Colors.primary : Colors.border,
        backgroundColor: active ? Colors.primary : Colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        paddingVertical: 6,
      }}
    >
      <Feather name={icon} size={15} color={active ? '#fff' : Colors.primary} />
      <Txt w="medium" style={{ fontSize: 11, color: active ? '#fff' : Colors.text }} numberOfLines={1}>{label}</Txt>
    </TouchableOpacity>
  );
}

function UtilityChip({
  icon,
  label,
  active,
  onPress,
  compact,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  active: boolean;
  onPress: () => void;
  compact?: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        flexGrow: 1,
        flexBasis: compact ? '47%' : 0,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 5,
        paddingHorizontal: 8,
        paddingVertical: 7,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: active ? Colors.primary : Colors.border,
        backgroundColor: active ? Colors.primaryBg : Colors.surface,
      }}
    >
      <Feather name={icon} size={13} color={active ? Colors.primaryDark : Colors.textSecondary} />
      <Txt w="medium" style={{ fontSize: 12, color: active ? Colors.primaryDark : Colors.text }} numberOfLines={1}>{label}</Txt>
    </TouchableOpacity>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 16,
        backgroundColor: active ? Colors.primary : Colors.surface,
        borderWidth: 1,
        borderColor: active ? Colors.primary : Colors.border,
      }}
    >
      <Txt w="medium" style={{ fontSize: 12, color: active ? '#fff' : Colors.text }}>{label}</Txt>
    </TouchableOpacity>
  );
}

function Tool({ label, onPress, danger }: { label: string; onPress: () => void; danger?: boolean }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, backgroundColor: danger ? Colors.dangerBg : Colors.surface, borderWidth: 1, borderColor: danger ? '#FECACA' : Colors.border }}
    >
      <Txt w="medium" style={{ fontSize: 12, color: danger ? Colors.danger : Colors.text }}>{label}</Txt>
    </TouchableOpacity>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <Txt style={{ fontSize: 13, color: Colors.textSecondary }}>{label}</Txt>
      <Txt w="semibold" style={{ fontSize: 13, color: Colors.text }}>{value}</Txt>
    </View>
  );
}

export type { RoomDesign };
