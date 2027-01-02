import {RadiatorPicker} from '@/components/room-designer/RadiatorPicker';
import { useDestination } from '@/components/room-designer/DeliveryDestination';
import { BeddingPicker, type BeddingRequest } from '@/components/room-designer/BeddingPicker';
import { partByKey } from '@/features/room-designer/bed-products';
import {CeilingPicker} from '@/components/room-designer/CeilingPicker';
import { TilePatternPicker,type PatternRequest } from '@/components/room-designer/TilePatternPicker';
import { MuralPicker, type MuralRequest } from '@/components/room-designer/MuralPicker';
import { canPlaceMural } from '@/features/room-designer/mural-layout';
import { ClearancePreview } from '@/components/room-designer/ClearancePreview';
import { clearanceProposal } from '@/features/room-designer/clearance-proposal';
import { TubProfilePicker } from '@/components/room-designer/TubProfilePicker';
import { tubShape } from '@/features/room-designer/tub-profile';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { checkpoint } from '@/features/room-designer/recovery';
import {
  Alert,
  AppState,
  Platform,
  ScrollView,
  Share,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useRoomDesigner } from '@/context/RoomDesignerContext';
import { useApp } from '@/context/AppContext';
import { useLanguage } from '@/context/LanguageContext';
import { stackedWith, positionCopy } from '@/features/room-designer/fixture-placement';
import { StoreFurniture, InsertFurniture } from '@/components/room-designer/StoreFurniture';
import { Action as FurnitureTab } from '@/components/room-designer/ShopSearch';
import type { Candidate } from '@/features/room-designer/store-furniture';
import { FloorPlanCanvas } from '@/components/room-designer/FloorPlanCanvas';
import { resolveFloorMaterial, resolveWallMaterial, ceilingPaint } from '@/features/room-designer/finish-catalog';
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
import {WallMountDialog} from '@/components/room-designer/WallMountPanel';
import { initialMount } from '@/features/room-designer/wall-mount';
import { ElectricPicker, type ElectricRequest } from '@/components/room-designer/ElectricPicker';
import { deviceFor, isDevice } from '@/features/room-designer/electric-kind';
import { countInstallations, formatInstallationSummary, isInstallationKind, canAdjustMount, itemBaseYM } from '@/features/room-designer/placement';
import { findVariantSiblings } from '@/features/room-designer/variants';
import { isTypingTarget, shortcutFromKeyboardEvent } from '@/features/room-designer/shortcuts';
import { CAMERA_PRESETS, phoneIsoCanvasHeight } from '@/features/room-designer/camera';
import { FLOOR_FINISHES, STYLE_PRESETS, WALL_COLORS, WALL_FINISHES } from '@/features/room-designer/presets';
import { layoutIssues } from '@/features/room-designer/opening-products';
import { computeRoomAreas } from '@/features/room-designer/geometry';
import { LIGHTING_MOODS, WALL_IDS, WALL_LABELS_PL, resolveWallSurface } from '@/features/room-designer/walls';
import { clearanceGuides, formatClearanceGuide } from '@/features/room-designer/clearance';
import { downloadDataUrl, snapshotFileName } from '@/features/room-designer/snapshot';
import { matchesTerms, productTerms, searchTerms } from '@/features/room-designer/search';
import { LampSwitches } from '@/components/room-designer/LampSwitches';
import { OpeningDialog, OpeningList, type OpeningDraft, pickOpening } from '@/components/room-designer/OpeningDialog';
import { RoomFields, OutlineFields } from '@/components/room-designer/RoomFields';
import { PurchaseMeasure } from '@/components/room-designer/PurchaseMeasure';
import { purchaseSurface, type MeasureRequest } from '@/features/room-designer/plan-purchase';
import { candidateForGood } from '@/features/room-designer/store-furniture';
import { kitchenTap } from '@/features/room-designer/tap-products';
import { sinkProduct } from '@/features/room-designer/sink-products';
import { openingProduct } from '@/features/room-designer/opening-products';
import { Action as ShopAction, GoodsCard } from '@/components/room-designer/ShopSearch';
import { FixturePicker } from '@/components/room-designer/FixturePicker';
import { fixtureMissing } from '@/features/room-designer/fixture-products';
import { WallZonePanel } from '@/components/room-designer/WallZonePanel';
import { TileCutPlanner } from '@/components/room-designer/TileCutPlanner';
import { FinishCatalogPanel } from '@/components/room-designer/FinishCatalogPanel';
import {BathTapPicker,type BathTapRequest} from '@/components/room-designer/BathTapPicker';
import {bathTap,canFitTap} from '@/features/room-designer/bath-tap-products';
import {hasMixer} from '@/features/room-designer/bath-tap-fit';
import { RugPicker,type RugRequest } from '@/components/room-designer/RugPicker';
import { TrayPicker, type TrayRequest } from '@/components/room-designer/TrayPicker';
import { trayProduct, bathFor } from '@/features/room-designer/shower-trays';
import { SinkPlanner, type SinkRequest } from '@/components/room-designer/SinkPlanner';
import { isSinkBase } from '@/features/room-designer/sink-products';
import { KitchenPlanner } from '@/components/room-designer/KitchenPlanner';
import { RoomCostBreakdown, RoomCostSummary } from '@/components/room-designer/RoomCostPanel';
import { shoppingRepo } from '@/db/repositories/shopping.repo';

import { buildRoomCostHtml, buildRoomCostSummary } from '@/features/room-designer/cost-export';
import * as Print from 'expo-print';
import { fixtureSupportsTier } from '@/features/room-designer/fixture-prices';
import { formatPln, formatPlNumber, itemUnitPrice } from '@/features/room-designer/room-cost';
import { getFixturePrice } from '@/features/room-designer/fixture-prices';

import type { CameraPresetId, FurnitureKind, LightingMood, RoomDesign, ViewMode, WallId } from '@/types/room-designer';
import type { TranslationKey } from '@/constants/translations';

type Panel = 'room' | 'none' | 'catalog' | 'finish' | 'summary';

export default function DesignerEditorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useLanguage();
  const { getDesign, saveDesign, duplicateVariant, designs } = useRoomDesigner();
  const { addPhoto } = useApp();
  const { width, height } = useWindowDimensions();
  const wide = width >= 900;
  const compact = width < 760;

  const [editor, setEditor] = useState<EditorState | null>(null);
  const [storeModels,setStoreModels]=useState(false);
  const [openingDraft,editOpening]=useState<OpeningDraft>();
  const deliveryForm=useDestination();
  const [pendingModel,setPendingModel]=useState<Candidate>();
  const [measureRequest,setMeasureRequest]=useState<MeasureRequest>();
  const [ceilingOpen,showCeiling]=useState<{id?:string}|false>(false);
  const [patternRequest,setPatternRequest]=useState<PatternRequest>();
  const [muralRequest,setMuralRequest]=useState<MuralRequest>();
  const [focusWall,setFocusWall]=useState<WallId>();
  const [rugRequest,setRugRequest]=useState<RugRequest>();
  function startModel(c:Candidate){if(c.kind==='rug')setRugRequest({selection:c});else setPendingModel(c)}
  const [heatOpen,setHeatOpen]=useState(false);
  const [beddingRequest,setBeddingRequest]=useState<BeddingRequest>();
  const [bathTapRequest,setBathTapRequest]=useState<BathTapRequest>();
  const [trayRequest, setTrayRequest] = useState<TrayRequest>();
  const [sinkRequest, setSinkRequest] = useState<SinkRequest>();
  const [electric,setElectric]=useState<ElectricRequest>();
  const [mounting,setMounting]=useState(false);
  const [pickingModel, setPickingModel] = useState(false);
  const [placementPreview,previewPlacement]=useState(false);
  const [tubPicker,showTubPicker]=useState(false);
  const [detailId,setDetailId] = useState<string|null>(null);
  const [sceneOptions, setSceneOptions] = useState(false);
  const [panel, setPanel] = useState<Panel>('none');
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);
  const [accentWall, setAccentWall] = useState<WallId | 'all'>('all');
  const [furnitureQuery, setFurnitureQuery] = useState('');
  const [priceDraft, setPriceDraft] = useState<{ id: string; value: string }>();
  const [extras, setExtras] = useState(false);
  const finishScroll = useRef<ScrollView>(null);
  const [shoppingNote, setShoppingNote] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [finishTarget, setFinishTarget] = useState<'floor' | 'wall'>('floor');
  const [finishExtrasOpen, setFinishExtrasOpen] = useState(false);
  const [snapshotNote, setSnapshotNote] = useState<string | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const captureRef = useRef<((options?: { preset?: CameraPresetId }) => Promise<string | null> | string | null) | null>(
    null
  );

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

  useEffect(()=>{
    if (detailId && (editor?.selectedItemId!==detailId || panel!=='none')) setDetailId(null);
  },[detailId,editor?.selectedItemId,panel]);

  const design = editor ? currentDesign(editor) : null;
  useEffect(()=>{
    if(editor?.cameraPreset==='ceiling' && !design?.ceilingPaintId)
      dispatch({type:'setCameraPreset',cameraPreset:'isometric'});
  },[dispatch,editor?.cameraPreset,design?.ceilingPaintId]);
  const areas = useMemo(() => (design ? computeRoomAreas(design) : null), [design]);
  const issues = useMemo(() => (design ? layoutIssues(design) : []), [design]);
  const proposal = useMemo(()=>{
    const id=editor?.selectedItemId;
    return design&&id&&issues.some(i=>i.itemId===id)?clearanceProposal(design,id):undefined;
  },[design,editor?.selectedItemId,issues]);
  const installationSummary = useMemo(
    () => (design ? formatInstallationSummary(countInstallations(design.items)) : ''),
    [design]
  );

  useEffect(() => {
    if (Platform.OS !== 'web' || !editor || electric || measureRequest || placementPreview || heatOpen || beddingRequest || tubPicker || ceilingOpen || patternRequest || muralRequest || rugRequest || trayRequest || bathTapRequest || sinkRequest || mounting || pickingModel || pendingModel) return;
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
  }, [dispatch, editor, pickingModel, pendingModel,mounting,placementPreview,heatOpen,beddingRequest,tubPicker,ceilingOpen,patternRequest,muralRequest,rugRequest,trayRequest,bathTapRequest,sinkRequest,measureRequest,electric]);

  const persist = useCallback(async () => {
    if (!design) return;
    await saveDesign(design);
    setSavedAt(new Date().toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' }));
  }, [design, saveDesign]);

  useLayoutEffect(() => {
    if (!design) return;
    const flush = () => {
      if(Platform.OS==='web') checkpoint(design);
      void saveDesign(design).catch(() => setSavedAt('Błąd zapisu'));
    };
    const timer = setTimeout(() => {
      persist().catch(() => setSavedAt('Błąd zapisu'));
    }, 400);
    const background=Platform.OS!=='web'?AppState.addEventListener('change',state=>{
      if(state==='background') flush();
    }):undefined;
    if (Platform.OS === 'web') window.addEventListener('pagehide', flush);
    return () => {
      clearTimeout(timer);
      background?.remove();
      if (Platform.OS === 'web') window.removeEventListener('pagehide', flush);
    };
  }, [design, persist, saveDesign]);

  const last = useRef<RoomDesign | null>(null);
  useEffect(() => {
    last.current = design;
  }, [design]);
  useEffect(
    () => () => {
      if (last.current) void saveDesign(last.current).catch(() => undefined);
    },
    [id, saveDesign]
  );

  if (missing) {
    return (
      <View
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background, gap: 12 }}
      >
        <Txt w="medium" style={{ fontSize: 16, color: Colors.textSecondary }}>
          {t('designer.notFound')}
        </Txt>
        <Button label={t('designer.back')} onPress={() => router.replace('/designer')} variant="outline" />
      </View>
    );
  }

  if (!editor || !design || !areas) {
    return <View style={{ flex: 1, backgroundColor: Colors.background }} />;
  }

  const selected =
    compact && (panel !== 'none' || sceneOptions) ? null : (design.items.find((item) => item.id === editor.selectedItemId) ?? null);
  const stacked=selected?stackedWith(design.items,selected):[];
  const phonePanel = compact && panel !== 'none';
  const phonePortrait = compact && height > width && !phonePanel;
  const detail = !!detailId && detailId===editor.selectedItemId && panel==='none' && design.items.some(i=>i.id===detailId);
  const showPlan = !detail && (editor.viewMode === 'plan' || (editor.viewMode === 'split' && !phonePanel));
  const problems = issues.filter((issue, i) => issues.findIndex(other => other.itemId === issue.itemId) === i);
  const focus = problems.findIndex(issue => issue.itemId === selected?.id);
  const problem = problems[Math.max(0, focus)];
  const problemItem = problem && design.items.find(item => item.id === problem.itemId);
  const located = showPlan && focus >= 0;
  const problemLabel = problem?.reason === 'swing' ? t('designer.problem.swing')
    : problem?.reason === 'wall' ? 'zasłania okno lub drzwi'
    : problem?.reason === 'passage' ? t('designer.problem.passage')
    : problem?.reason === 'front'
    ? t('designer.problem.front')
    : problem?.reason === 'bounds' ? t('designer.problem.bounds') : t('designer.problem.overlap');
  const show3d = detail || editor.viewMode === '3d' || editor.viewMode === 'split';
  const splitRow = editor.viewMode === 'split' && wide;
  const facing = accentWall === 'all' ? design.wallFinish : resolveWallSurface(design,accentWall).finish;
  const activeMaterial = finishTarget==='floor' ? resolveFloorMaterial(design) :
    resolveWallMaterial(design,accentWall==='all'?undefined:accentWall);
  const showLayout = finishTarget==='floor' ? design.floorFinish==='tiles' || activeMaterial?.look==='drewno'
    : facing==='tiles';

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

  const addCostToShopping = async () => {
    if (!design.projectId || syncing) return;
    setSyncing(true);
    try {
      await shoppingRepo.syncDesign(design);
      setShoppingNote(t('designer.summary.added'));
    } catch {
      setShoppingNote('Nie udało się dodać całej listy. Spróbuj ponownie.');
    } finally {
      setSyncing(false);
    }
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
          headerLeft: () => (
            <TouchableOpacity
              accessibilityLabel="Wróć do pomieszczeń"
              style={{ paddingVertical: 10, paddingRight: 12, paddingLeft: 12 }}
              onPress={() => {
                void persist()
                  .then(() => (router.canGoBack() ? router.back() : router.replace('/designer')))
                  .catch(() => setSavedAt('Błąd zapisu'));
              }}
            >
              <Feather name="arrow-left" size={21} color={Colors.text} />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <View style={{ flexDirection: 'row', gap: 14, marginRight: 4 }}>
              <TouchableOpacity
                onPress={() => dispatch({ type: 'undo' })}
                disabled={!editorCanUndo(editor)}
                accessibilityLabel={t('designer.toolbar.undo')}
              >
                <Feather
                  name="rotate-ccw"
                  size={18}
                  color={editorCanUndo(editor) ? Colors.primary : Colors.textMuted}
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => dispatch({ type: 'redo' })}
                disabled={!editorCanRedo(editor)}
                accessibilityLabel={t('designer.toolbar.redo')}
              >
                <Feather name="rotate-cw" size={18} color={editorCanRedo(editor) ? Colors.primary : Colors.textMuted} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => persist()} accessibilityLabel={t('designer.toolbar.save')}>
                <Feather name="save" size={18} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          ),
        }}
      />

      {measureRequest && (
        <PurchaseMeasure design={design} request={measureRequest} close={()=>setMeasureRequest(undefined)}
          save={(action,surface,wall)=>{
            dispatch(action);
            setMeasureRequest(undefined);
            setFinishTarget(surface);
            if (surface==='wall') setAccentWall(wall);
            setExtras(false);
            setPanel('finish');
            requestAnimationFrame(()=>finishScroll.current?.scrollTo({y:0,animated:false}));
          }}/>
      )}
      {placementPreview&&proposal&&<ClearancePreview design={design} proposal={proposal}
        close={()=>previewPlacement(false)} save={()=>{previewPlacement(false);dispatch({type:'applyClearance',id:proposal.item.id});}}/>}
      {tubPicker&&selected?.kind==='bathtub'&&<TubProfilePicker item={selected}
        close={()=>showTubPicker(false)}
        choose={profile=>{dispatch({type:'tubProfile',id:selected.id,profile});showTubPicker(false);}}/>}
      {ceilingOpen && <CeilingPicker design={design} initialId={ceilingOpen.id} close={()=>showCeiling(false)}
        save={materialId=>{
          dispatch({type:'setCeilingPaint',materialId});
          showCeiling(false);setPanel('none');setDetailId(null);setSceneOptions(false);setFocusWall(undefined);
          dispatch({type:'setCameraPreset',cameraPreset:materialId?'ceiling':'isometric'});
          dispatch({type:'setViewMode',viewMode:'3d'});
        }}/>}
      {patternRequest&&<TilePatternPicker design={design} request={patternRequest} close={()=>setPatternRequest(undefined)}
        save={action=>{
          dispatch(action);setPatternRequest(undefined);setPanel('none');setDetailId(null);setFocusWall(action.wall);
          dispatch({type:'setCameraPreset',cameraPreset:'isometric'});
          dispatch({type:'setViewMode',viewMode:'3d'});
        }}/>}
      {muralRequest&&<MuralPicker design={design} request={muralRequest} close={()=>setMuralRequest(undefined)}
        save={action=>{
          dispatch(action);setMuralRequest(undefined);
          if(action.mural){
            setPanel('none');setDetailId(null);setFocusWall(action.wall);setAccentWall(action.wall);
            dispatch({type:'setCameraPreset',cameraPreset:'isometric'});
            dispatch({type:'setViewMode',viewMode:'3d'});
          }
        }}/>}
      {rugRequest&&<RugPicker design={design} request={rugRequest} close={()=>setRugRequest(undefined)}
        save={action=>{dispatch(action);setRugRequest(undefined);setPanel('none');dispatch({type:'setViewMode',viewMode:'plan'});}}/>}
      {heatOpen&&<RadiatorPicker visible={!pendingModel} design={design} close={()=>setHeatOpen(false)} choose={startModel}/>}
      {beddingRequest&&<BeddingPicker form={deliveryForm} design={design} request={beddingRequest} close={()=>setBeddingRequest(undefined)}
        findBed={query=>{setBeddingRequest(undefined);setPanel('catalog');setStoreModels(true);setFurnitureQuery(query);}}
        save={(id,choice)=>{dispatch({type:'setBedding',id,choice});dispatch({type:'selectItem',id});
          setBeddingRequest(undefined);setPanel('none');}} />}
      {bathTapRequest&&<BathTapPicker design={design} request={bathTapRequest} close={()=>setBathTapRequest(undefined)}
        save={action=>{dispatch(action);setBathTapRequest(undefined);setPanel('none');}} />}
      {trayRequest && <TrayPicker design={design} request={trayRequest} close={()=>setTrayRequest(undefined)}
        save={action=>{dispatch(action);setTrayRequest(undefined);setPanel('none');}} />}
      {sinkRequest && (
        <SinkPlanner design={design} request={sinkRequest} close={()=>setSinkRequest(undefined)}
          save={action=>{dispatch(action);setSinkRequest(undefined);setPanel('none');}} />
      )}
      {openingDraft && <OpeningDialog design={design} draft={openingDraft} dispatch={dispatch}
        close={()=>editOpening(undefined)} />}
      <View style={{ flex: 1, minHeight: 0, flexDirection: wide && panel !== 'none' ? 'row' : 'column' }}>
        <View style={phonePanel ? { flexGrow: 0, flexShrink: 0, minHeight: 0 } : { flex: 1, minHeight: 0 }}>
          <View style={{ paddingHorizontal: 10, paddingTop: 6, gap: 6 }}>
            <View style={{ flexDirection:'row', flexWrap:'wrap', gap:6, alignItems:'center' }}>
              <Segmented
                compact={compact}
                items={(['plan', '3d', 'split'] as ViewMode[]).map((mode) => ({
                  id: mode,
                  label: t(`designer.view.${mode}Short` as TranslationKey),
                  active: (showPlan && show3d ? 'split' : show3d ? '3d' : 'plan') === mode,
                  onPress: () => {
                    setDetailId(null);
                    if (mode === 'split' && compact) setPanel('none');
                    setSceneOptions(false);
                    dispatch({ type: 'setViewMode', viewMode: mode });
                  },
                }))}
              />
              {show3d && compact && (
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityState={{ expanded: sceneOptions }} aria-expanded={sceneOptions}
                  testID="scene-options"
                  onPress={() => setSceneOptions((open) => !open)}
                  style={{
                    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
                    minHeight: 40, paddingHorizontal: 10, borderWidth: 1, borderRadius: 14,
                    borderColor: sceneOptions ? Colors.primary : Colors.border,
                    backgroundColor: sceneOptions ? Colors.primaryBg : Colors.surface,
                  }}
                >
                  <Feather name="sliders" size={14} color={Colors.primaryDark} />
                  <Txt w="medium" style={{ fontSize: 13, color: Colors.text }}>{t('designer.view.scene')}</Txt>
                  <Feather name={sceneOptions ? 'chevron-up' : 'chevron-down'} size={15} color={Colors.text} />
                </TouchableOpacity>
              )}
              {show3d && (!compact || sceneOptions) && (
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
              {show3d && (!compact || sceneOptions) && (
                <Segmented
                  compact={compact}
                  items={(design.ceilingPaintId ? [...CAMERA_PRESETS,{id:'ceiling' as const,labelPl:'Na sufit'}] : CAMERA_PRESETS).map((preset) => ({
                    id: preset.id,
                    label: preset.id==='ceiling' ? preset.labelPl : t(
                      (compact ? `designer.camera.${preset.id}Short` : `designer.camera.${preset.id}`) as TranslationKey
                    ),
                    active: !detail && editor.cameraPreset === preset.id,
                    onPress: () => {setDetailId(null);dispatch({ type: 'setCameraPreset', cameraPreset: preset.id as CameraPresetId });},
                  }))}
                />
              )}
            </View>
            {show3d && design.lightingMood==='evening' && (!compact || sceneOptions) &&
              <LampSwitches design={design} toggle={id=>dispatch({type:'toggleLamp',id})}/>}
          </View>

          <View
            style={{
              flex: phonePanel ? 0 : 1,
              flexGrow: phonePortrait && show3d && !showPlan ? 0 : undefined,
              flexShrink: phonePortrait && show3d && !showPlan ? 0 : undefined,
              flexBasis: phonePortrait && show3d && !showPlan ? 'auto' : undefined,
              minHeight: phonePanel ? 180 : 0,
              height: phonePanel ? 180 : undefined,
              overflow: 'hidden',
              flexDirection: splitRow ? 'row' : 'column',
              paddingHorizontal: 10,
              paddingTop: 8,
              gap: 8,
            }}
          >
            {showPlan && (
              <View style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
                <FloorPlanCanvas
                  design={design}
                  selectedItemId={editor.selectedItemId}
                  selectedOpeningId={editor.selectedOpeningId}
                  onSelectItem={(itemId) => {
                    dispatch({ type: 'selectItem', id: itemId });
                    if (itemId && compact) {setPanel('none');setSceneOptions(false);}
                  }}
                  onSelectOpening={(openingId) => {
                    dispatch({ type: 'selectOpening', id: openingId });
                    const opening=design.openings.find(o=>o.id===openingId);
                    if (opening) editOpening({opening,create:false});
                  }}
                  onMoveItem={(itemId, x, y, recordHistory) =>
                    dispatch({ type: 'moveItem', id: itemId, x, y, recordHistory })
                  }
                />
              </View>
            )}
            {show3d && (
              <View
                style={{
                  flex: phonePortrait && !showPlan ? undefined : 1,
                  flexGrow: phonePortrait && !showPlan ? 0 : undefined,
                  flexShrink: 0,
                  minHeight: 0,
                  overflow: 'hidden',
                  width: '100%',
                  height: phonePortrait && !showPlan
                    ? editor.cameraPreset === 'isometric' && !detail
                      ? phoneIsoCanvasHeight(design, width - 20)
                      : Math.round((width - 20) * 1.05)
                    : undefined,
                }}
              >
                <View style={{ flex: 1, minHeight: 0 }}>
                  <RoomView3D
                    focusWall={focusWall&&design.murals?.[focusWall]?focusWall:undefined}
                    design={design}
                    cameraPreset={detail ? "isometric" : editor.cameraPreset}
                    detail={detail}
                    selectedItemId={editor.selectedItemId}
                    onSelectItem={(itemId) => {
                      dispatch({ type: 'selectItem', id: itemId });
                      if (itemId && compact) {setPanel('none');setSceneOptions(false);}
                    }}
                    onMoveItem={(itemId, x, y, recordHistory, baseM) =>
                      dispatch({
                        type: 'moveItem',
                        id: itemId,
                        x,
                        y,
                        recordHistory,
                        ...(baseM !== undefined ? { baseM } : {}),
                      })
                    }
                    onRotateItem={(itemId, stepDeg, direction = 1, recordHistory = true) =>
                      dispatch({ type: 'rotateItem', id: itemId, stepDeg, direction, recordHistory })
                    }
                    onLiftItem={(itemId, baseM) => {
                      const item = design.items.find((entry) => entry.id === itemId);
                      if (!item || !canAdjustMount(item)) return;
                      dispatch({ type: 'liftItem', id: itemId, baseM });
                    }}
                    onFinishItemGesture={(itemId) => dispatch({ type: 'finishItemGesture', id: itemId })}
                    onCancelItemGesture={(itemId) => dispatch({ type: 'cancelItemGesture', id: itemId })}
                    captureRef={captureRef}
                  />
                  {detail && <TouchableOpacity accessibilityRole="button" testID="back-from-detail" onPress={()=>setDetailId(null)}
                    style={{position:'absolute',top:10,left:10,flexDirection:'row',alignItems:'center',gap:6,minHeight:44,
                      paddingHorizontal:12,borderRadius:12,backgroundColor:'rgba(255,255,255,.96)',borderWidth:1,borderColor:Colors.border}}>
                    <Feather name="minimize-2" size={16} color={Colors.primaryDark}/>
                    <Txt w="semibold" style={{fontSize:13,color:Colors.primaryDark}}>Cały pokój</Txt>
                  </TouchableOpacity>}
                  {!detail && selected && clearanceGuides(design, selected.id) && (
                    <View
                      style={{
                        position: 'absolute',
                        top: 10,
                        left: 10,
                        backgroundColor: 'rgba(255,255,255,0.92)',
                        borderRadius: 10,
                        paddingHorizontal: 8,
                        paddingVertical: 6,
                      }}
                    >
                      <Txt style={{ fontSize: 11, color: Colors.text }}>
                        {formatClearanceGuide(clearanceGuides(design, selected.id)!)}
                      </Txt>
                    </View>
                  )}
                </View>
              </View>
            )}
          </View>

          {problemItem && (
            <TouchableOpacity
              testID="locate-problem"
              accessibilityRole="button"
              disabled={located && !proposal && problems.length === 1}
              onPress={() => {
                if(located&&proposal&&problems.length===1){previewPlacement(true);return;}
                setDetailId(null);
                const next = located ? problems[(focus + 1) % problems.length] : problem;
                dispatch({ type: 'selectItem', id: next.itemId });
                dispatch({ type: 'setViewMode', viewMode: 'plan' });
                if (compact) setPanel('none');
              }}
              style={{
                marginHorizontal: 12,
                marginBottom: 8,
                backgroundColor: Colors.dangerBg,
                borderRadius: 10,
                padding: 8,
                minHeight: 40,
                flexDirection: 'row',
                gap: 8,
                alignItems: 'center',
              }}
            >
              <Txt w="medium" style={{ flex: 1, fontSize: 13, color: '#A61B1B' }}>
                {problemItem.name} · {problemLabel}
              </Txt>
              {located && proposal && problems.length===1 && <Txt w="semibold" style={{fontSize:13,color:'#A61B1B'}}>Zobacz propozycję →</Txt>}
              {(!located || problems.length > 1) && (
                <Txt w="semibold" style={{ fontSize: 13, color: '#A61B1B' }}>
                  {located ? t('designer.problem.next') : t('designer.problem.show')}
                  {problems.length > 1 ? ' ' + (Math.max(0, focus) + 1) + '/' + problems.length : ''} →
                </Txt>
              )}
            </TouchableOpacity>
          )}

          <RoomCostSummary design={design} compact={phonePanel || (compact && sceneOptions)} onPress={() => setPanel('summary')} />

          {snapshotNote && (
            <View
              style={{
                marginHorizontal: 12,
                marginBottom: 6,
                backgroundColor: Colors.successBg,
                borderRadius: 10,
                padding: 8,
              }}
            >
              <Txt style={{ fontSize: 12, color: Colors.success }}>{snapshotNote}</Txt>
            </View>
          )}

          {selected && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ flexGrow: 0, maxHeight: 48 }}
              contentContainerStyle={{ paddingHorizontal: 12, gap: 8, paddingBottom: 8, alignItems: 'center' }}
            >
              <Tool label="Gotowe" onPress={() => dispatch({ type: 'selectItem', id: null })} />
              {proposal && (!located||problems.length>1) && <Tool label="Zobacz propozycję" onPress={()=>previewPlacement(true)}/>}
              {!detail && <Tool label="Zbliż w 3D" onPress={()=>{setPanel('none');setSceneOptions(false);setDetailId(selected.id);}}/>}
              {selected.kind==='bathtub'&&!tubShape(selected)&&<Tool label="Obrys wanny" onPress={()=>showTubPicker(true)}/>}
              {selected.kind==='bed'&&<Tool label="Materac i stelaż" onPress={()=>setBeddingRequest({id:selected.id})}/>}
              {canFitTap(selected)&&!hasMixer(selected)&&<Tool label={selected.bathTap?'Edytuj baterię':'Dobierz baterię'} onPress={()=>setBathTapRequest({id:selected.id})}/>}
              {selected.kind==='shower' && !bathFor(selected)?.walkIn && (
                <Tool label={selected.showerBase?'Edytuj brodzik':bathFor(selected)?.trayIncluded?'Brodzik w zestawie':'Dobierz brodzik'} onPress={()=>setTrayRequest({id:selected.id})}/>
              )}
              {isSinkBase(selected) && <Tool label={selected.fittedSink?'Edytuj zlew':'Dobierz zlew'} onPress={()=>setSinkRequest({id:selected.id})} />}
              {isDevice(selected.kind)&&stacked.map(other=><Tool key={other.id} label={'Wybierz · '+other.name+' · '+initialMount(design,other).bottom+' cm'} onPress={()=>dispatch({type:'selectItem',id:other.id})}/>)}
              {isDevice(selected.kind)&&<Tool label={selected.model?'Zmień osprzęt':'Dobierz osprzęt'} onPress={()=>setElectric({point:selected})} />}
              {canAdjustMount(selected)&&<Tool label="Montaż" onPress={()=>setMounting(true)} />}
              {!isDevice(selected.kind)&&stacked.map(other=><Tool key={other.id} label={'Wybierz · '+other.name} onPress={()=>dispatch({type:'selectItem',id:other.id})}/>)}
              {!isInstallationKind(selected.kind) && selected.kind !== 'partition' && (
                <Tool label={selected.model ? 'Zmień model' : 'Wybierz model'} onPress={() => selected.kind==='rug'?setRugRequest({id:selected.id}):setPickingModel(true)} />
              )}
              {!show3d && (
                <>
                  <Tool
                    label={t('designer.toolbar.rotate15')}
                    onPress={() => dispatch({ type: 'rotateItem', id: selected.id, stepDeg: 15 })}
                  />
                  <Tool
                    label={t('designer.toolbar.rotate')}
                    onPress={() => dispatch({ type: 'rotateItem', id: selected.id, stepDeg: 90 })}
                  />
                  {canAdjustMount(selected) && (
                    <>
                      <Tool
                        label="Wyżej"
                        onPress={() =>
                          dispatch({
                            type: 'liftItem',
                            id: selected.id,
                            baseM: itemBaseYM(selected, design.heightM) + 0.05,
                          })
                        }
                      />
                      <Tool
                        label="Niżej"
                        onPress={() =>
                          dispatch({
                            type: 'liftItem',
                            id: selected.id,
                            baseM: Math.max(0.04, itemBaseYM(selected, design.heightM) - 0.05),
                          })
                        }
                      />
                    </>
                  )}
                  <Tool label="←" onPress={() => dispatch({ type: 'nudgeItem', id: selected.id, dx: -0.1, dy: 0 })} />
                  <Tool label="→" onPress={() => dispatch({ type: 'nudgeItem', id: selected.id, dx: 0.1, dy: 0 })} />
                  <Tool label="↑" onPress={() => dispatch({ type: 'nudgeItem', id: selected.id, dx: 0, dy: -0.1 })} />
                  <Tool label="↓" onPress={() => dispatch({ type: 'nudgeItem', id: selected.id, dx: 0, dy: 0.1 })} />
                </>
              )}
              {!selected.model&&!isDevice(selected.kind)&&<>{(!selected.bedding||selected.bedding.width<=selected.widthM*100-9.99)&&<Tool
                label="Węziej"
                onPress={() =>
                  dispatch({
                    type: 'resizeItem',
                    id: selected.id,
                    widthM: selected.widthM - 0.1,
                    depthM: selected.depthM,
                  })
                }
              />
              }
              {(!selected.bedding||selected.bedding.length<=selected.depthM*100-9.99)&&<Tool
                label="Płycej"
                onPress={() =>
                  dispatch({
                    type: 'resizeItem',
                    id: selected.id,
                    widthM: selected.widthM,
                    depthM: selected.depthM - 0.1,
                  })
                }
              />
              }
              <Tool
                label={t('designer.toolbar.wider')}
                onPress={() =>
                  dispatch({
                    type: 'resizeItem',
                    id: selected.id,
                    widthM: selected.widthM + 0.1,
                    depthM: selected.depthM,
                  })
                }
              />
              <Tool
                label={t('designer.toolbar.deeper')}
                onPress={() =>
                  dispatch({
                    type: 'resizeItem',
                    id: selected.id,
                    widthM: selected.widthM,
                    depthM: selected.depthM + 0.1,
                  })
                }
              />
              </>}
              <Tool
                label={t('designer.toolbar.duplicate')}
                onPress={() => {
                  if (selected.model && !positionCopy(design, selected, 'preview-copy')) {
                    const message = 'Brakuje miejsca na kolejną sztukę. Przesuń inne elementy i spróbuj ponownie.';
                    if (Platform.OS === 'web') window.alert(message);
                    else Alert.alert('Brak miejsca', message);
                    return;
                  }
                  dispatch({ type: 'duplicateItem', id: selected.id });
                }}
              />
              <Tool
                label={t('designer.toolbar.remove')}
                onPress={() => dispatch({ type: 'removeItem', id: selected.id })}
                danger
              />
            </ScrollView>
          )}

          {electric&&<ElectricPicker design={design} request={electric} close={()=>setElectric(undefined)}
            save={action=>{
              dispatch(action);
              setElectric(undefined);
              dispatch({type:'setViewMode',viewMode:'plan'});
              if(compact)setPanel('none');
            }} />}
          {pendingModel&&<InsertFurniture design={design} selection={pendingModel}
            onClose={()=>setPendingModel(undefined)}
            onApply={action=>{
              if(heatOpen)setHeatOpen(false);
              dispatch(action);
              if(compact){
                dispatch({type:'setViewMode',viewMode:'plan'});
                setPanel('none');
              }
            }}
          />}
          {selected&&mounting&&canAdjustMount(selected)&&<WallMountDialog key={selected.id} design={design} item={selected}
            close={()=>setMounting(false)} save={mount=>{dispatch({type:'mountItem',id:selected.id,mount});setMounting(false)}}/>}
          {selected && pickingModel && (
            <FixturePicker item={selected} design={design} onClose={() => setPickingModel(false)} dispatch={dispatch} />
          )}
          {selected && (
            <View style={{ marginHorizontal: 12, marginBottom: 6, flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {width < 460 && selected.model && <Txt w="semibold" numberOfLines={2} style={{ width:'100%', fontSize:13, color:Colors.text }}>{selected.model.name}</Txt>}
              <Txt numberOfLines={3} style={{ fontSize: 12, color: Colors.text, flex: 1 }}>
                {width < 460 && selected.model ? '' : (selected.model?.name ?? selected.name) + ' · '}
                {design.ownedItemIds?.includes(selected.id)
                  ? 'mam już'
                  : fixtureMissing(selected, design) ? 'brak ceny'
                  : design.priceOverrides?.[selected.id] != null || (selected.model && !selected.model.fetchedAt)
                    ? 'Twoja cena'
                    : selected.model || getFixturePrice(selected.kind).priceKind !== 'orientacyjna'
                      ? 'cena z karty sklepu'
                      : 'cena orientacyjna'}
              </Txt>
              <TextInput
                accessibilityLabel="Cena wyposażenia w złotych"
                placeholder="Brak ceny"
                placeholderTextColor={Colors.textMuted}
                value={
                  priceDraft?.id === selected.id
                    ? priceDraft.value
                    : fixtureMissing(selected, design) ? '' : itemUnitPrice(selected, design.priceOverrides, design).toFixed(2).replace('.', ',')
                }
                onChangeText={(value) => setPriceDraft({ id: selected.id, value })}
                keyboardType="decimal-pad"
                onBlur={() => {
                  const value = priceDraft?.id === selected.id ? priceDraft.value.trim().replace(',', '.') : '';
                  if (/^\d+(?:\.\d{1,2})?$/.test(value) && Number(value) < 1e8)
                    dispatch({ type: 'setPriceOverride', key: selected.id, pricePLN: Number(value) });
                  setPriceDraft(undefined);
                }}
                style={{
                  width: 88,
                  borderWidth: 1,
                  borderColor: Colors.border,
                  borderRadius: 8,
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  color: Colors.text,
                  backgroundColor: Colors.surface,
                }}
              />
              <TouchableOpacity
                onPress={() => dispatch({ type: 'toggleItemOwned', id: selected.id })}
                style={{
                  borderWidth: 1,
                  borderColor: Colors.border,
                  borderRadius: 8,
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  backgroundColor: design.ownedItemIds?.includes(selected.id) ? Colors.primaryBg : Colors.surface,
                }}
              >
                <Txt style={{ fontSize: 11, color: Colors.text }}>Mam już</Txt>
              </TouchableOpacity>
            </View>
          )}

          {selected && (
            <View style={{ marginHorizontal: 12, marginBottom: 6, flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {(
                [
                  [
                    'body',
                    selected.kind === 'sofa' || selected.kind === 'bed' || selected.kind === 'chair'
                      ? 'Tapicerka'
                      : selected.kind === 'kitchen-counter' || selected.kind === 'wall-cabinet' || selected.kind === 'wardrobe'
                        ? 'Fronty'
                        : 'Kolor',
                  ],
                  [
                    'accent',
                    selected.kind === 'bed'
                      ? 'Stelaż'
                      : selected.kind === 'kitchen-counter' || selected.kind === 'wall-cabinet' || selected.kind === 'wardrobe'
                        ? 'Korpus'
                        : 'Akcent',
                  ],
                  ['top', 'Blat'],
                ] as const
              )
                .filter(([slot]) => selected.kind!=='rug' || slot!=='accent' || !!selected.model?.rug?.stripes)
                .filter(([slot]) => slot !== 'top' || (selected.kind === 'kitchen-counter' && !selected.model) || selected.kind === 'sink')
                .map(([slot, label]) => (
                  <TouchableOpacity
                    key={slot}
                    onPress={() => {
                      const palette = ['#F8FAFC', '#E7E5E4', '#A8A29E', '#64748B', '#B45309', '#0F766E', '#1E293B'];
                      const current = selected.materials?.[slot] ?? selected.color;
                      const next = palette[(palette.indexOf(current) + 1) % palette.length];
                      dispatch({ type: 'setItemMaterial', id: selected.id, slot, color: next });
                    }}
                    style={{
                      borderWidth: 1,
                      borderColor: Colors.border,
                      borderRadius: 999,
                      paddingHorizontal: 10,
                      paddingVertical: 4,
                      backgroundColor: Colors.surface,
                      flexDirection:'row',
                      alignItems:'center',
                      minHeight:32,
                      gap:6,
                    }}
                  >
                    <View style={{ width:15, height:15, borderRadius:8, borderWidth:1, borderColor:Colors.border, backgroundColor:selected.materials?.[slot] ?? selected.color }}/>
                    <Txt style={{ fontSize: 12, color: Colors.text }}>{label}</Txt>
                  </TouchableOpacity>
                ))}
            </View>
          )}

          {selected && !selected.model && fixtureSupportsTier(selected.kind) && (
            <View style={{ marginHorizontal: 12, marginBottom: 6, flexDirection: 'row', gap: 6 }}>
              {(['budget', 'standard', 'premium'] as const).map((tier) => (
                <TouchableOpacity
                  key={tier}
                  onPress={() => dispatch({ type: 'setFixtureTier', kind: selected.kind, tier })}
                  style={{
                    borderWidth: 1,
                    borderColor:
                      (design.fixtureTiers?.[selected.kind] ?? 'standard') === tier ? Colors.primary : Colors.border,
                    borderRadius: 999,
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    backgroundColor: Colors.surface,
                  }}
                >
                  <Txt style={{ fontSize: 11, color: Colors.text }}>
                    {tier === 'budget' ? 'Budżet' : tier === 'premium' ? 'Premium' : 'Standard'}
                  </Txt>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <View style={{ paddingHorizontal: 10, paddingBottom: 8, gap: 6 }}>
            <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
              <DockButton
                icon="maximize-2"
                label="Pokój"
                active={panel === 'room'}
                onPress={() => setPanel(panel === 'room' ? 'none' : 'room')}
              />
              <DockButton
                icon="grid"
                label={t('designer.toolbar.catalog')}
                active={panel === 'catalog'}
                onPress={() => setPanel(panel === 'catalog' ? 'none' : 'catalog')}
              />
              <DockButton
                icon="layers"
                label={t('designer.toolbar.finish')}
                active={panel === 'finish'}
                onPress={() => setPanel(panel === 'finish' ? 'none' : 'finish')}
              />
              <DockButton
                icon="shopping-cart"
                label={t('designer.toolbar.summary')}
                active={panel === 'summary'}
                onPress={() => setPanel(panel === 'summary' ? 'none' : 'summary')}
              />
              {compact && (
                <TouchableOpacity
                  accessibilityLabel="Więcej opcji"
                  onPress={() => setMoreOpen(!moreOpen)}
                  style={{ padding: 6 }}
                >
                  <Feather name={moreOpen ? 'chevron-up' : 'more-horizontal'} size={18} color={Colors.primary} />
                </TouchableOpacity>
              )}
            </View>
            {(!compact || moreOpen) && (
              <ScrollView
                horizontal={compact}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ flexDirection: 'row', flexWrap: compact ? 'nowrap' : 'wrap', gap: 6 }}
              >
                <UtilityChip
                  compact={compact}
                  icon="crosshair"
                  label={t('designer.toolbar.snap')}
                  active={design.snapEnabled}
                  onPress={() => dispatch({ type: 'setSnap', enabled: !design.snapEnabled })}
                />
                <UtilityChip
                  compact={compact}
                  icon="zap"
                  label={t('designer.toolbar.installations')}
                  active={design.showInstallations}
                  onPress={() => dispatch({ type: 'setShowInstallations', enabled: !design.showInstallations })}
                />
                <UtilityChip
                  compact={compact}
                  icon="camera"
                  label={t('designer.toolbar.snapshotShort')}
                  active={false}
                  onPress={() => {
                    void saveSnapshot();
                  }}
                />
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
                <UtilityChip
                  compact
                  icon="save"
                  label="Zapisz"
                  active={false}
                  onPress={() => {
                    void persist();
                  }}
                />
                <UtilityChip
                  compact
                  icon="copy"
                  label="Wariant"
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
          <View
            style={
              wide
                ? {
                    width: Math.min(420, Math.round(width * 0.36)),
                    borderLeftWidth: 1,
                    borderLeftColor: Colors.border,
                    backgroundColor: Colors.surface,
                  }
                : {
                    flex: 1,
                    minHeight: 0,
                    borderTopWidth: 1,
                    borderTopColor: Colors.border,
                    backgroundColor: Colors.surface,
                  }
            }
          >
            {panel === 'room' && (
              <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 12, gap: 12 }}>
                <RoomFields
                  key={[design.name, design.lengthM, design.widthM, design.heightM].join('/')}
                  design={design}
                  dispatch={dispatch}
                />
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  <Chip
                    label="Prostokąt"
                    active={!design.shape || design.shape === 'rect'}
                    onPress={() => dispatch({ type: 'setRoomShape', shape: 'rect' })}
                  />
                  <Chip
                    label="Litera L"
                    active={design.shape === 'l'}
                    onPress={() => dispatch({ type: 'setRoomShape', shape: 'l' })}
                  />
                  <Chip
                    label="Wnęka"
                    active={design.shape === 'niche'}
                    onPress={() => dispatch({ type: 'setRoomShape', shape: 'niche' })}
                  />
                </View>

                <OutlineFields
                  key={JSON.stringify([design.shape, design.cutout, design.niche, design.lengthM, design.widthM])}
                  design={design}
                  dispatch={dispatch}
                />
                <OpeningList design={design} selected={selectedOpening?.id} edit={editOpening}/>
              </ScrollView>
            )}
            {panel === 'catalog' && (
              <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 12, gap: 10 }}>
                {['kuchnia', 'salon', 'inne'].includes(design.roomType) && (
                  <>
                    <KitchenPlanner design={design} dispatch={dispatch} done={() => setPanel('none')} />
                    <FurnitureTab id="sink-plan" label="Zlewozmywak i szafka" press={()=>setSinkRequest({})} />
                  </>
                )}
                <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
                  <FurnitureTab id="show-basic" active={!storeModels} label="Elementy" press={()=>setStoreModels(false)}/>
                  <FurnitureTab id="electric-plan" label="Gniazdka i włączniki" press={()=>setElectric({})}/>
                  <FurnitureTab id="heat-plan" label="Grzejniki" press={()=>setHeatOpen(true)}/>
                  {(design.roomType==='sypialnia'||design.items.some(i=>i.kind==='bed'))&&<FurnitureTab id="bed-plan" label="Materac i stelaż" press={()=>setBeddingRequest({})}/>}
                  <FurnitureTab id="rug-plan" label="Dywany" press={()=>setRugRequest({})}/>
                  <FurnitureTab id="show-products" active={storeModels} label="Modele ze sklepów" press={()=>setStoreModels(true)}/>
                </View>
                <TextInput
                  testID="find-furniture"
                  value={furnitureQuery}
                  onChangeText={setFurnitureQuery}
                  placeholder={storeModels?'Nazwa, numer produktu lub link':'Szukaj mebli i wyposażenia'}
                  accessibilityLabel="Szukaj mebli i wyposażenia"
                  placeholderTextColor={Colors.textMuted}
                  style={{
                    minHeight: 44,
                    color: Colors.text,
                    borderColor: Colors.border,
                    borderWidth: 1,
                    borderRadius: 12,
                    paddingHorizontal: 12,
                  }}
                />
                {storeModels?<StoreFurniture form={deliveryForm} design={design} query={furnitureQuery} onQuery={setFurnitureQuery} onChoose={startModel}/>:<>
                {!!furnitureQuery.trim()&&<FurnitureTab id="search-models" label="Szukaj tej nazwy w sklepach" press={()=>setStoreModels(true)}/>}
                <Txt style={{ fontSize: 13, color: Colors.textSecondary }}>
                  Wybierz element, a potem przesuń go na planie.
                </Txt>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {catalogForRoom(design.roomType)
                    .filter((item) =>
                      matchesTerms(productTerms(item.namePl + ' ' + item.nameEn), searchTerms(furnitureQuery))
                    )
                    .map((item) => (
                      <TouchableOpacity
                        key={item.kind}
                        onPress={() => {
                          dispatch({ type: 'addItem', kind: item.kind as FurnitureKind });
                          if (compact) {
                            dispatch({ type: 'setViewMode', viewMode: 'plan' });
                            setPanel('none');
                          }
                        }}
                        style={{
                          flexBasis: '47%',
                          flexGrow: 1,
                          backgroundColor: Colors.background,
                          borderRadius: 12,
                          padding: 10,
                          borderWidth: 1,
                          borderColor: Colors.border,
                        }}
                        testID={`catalog-${item.kind}`}
                      >
                        <View
                          style={{
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: 8,
                          }}
                        >
                          <View
                            style={{
                              width: 36,
                              height: 26,
                              borderRadius: 6,
                              backgroundColor: item.color,
                              borderWidth: 1,
                              borderColor: Colors.border,
                            }}
                          />
                          <Feather name="plus-circle" size={20} color={Colors.primary} />
                        </View>
                        <Txt w="semibold" style={{ fontSize: 12, color: Colors.text }} numberOfLines={2}>
                          {item.namePl}
                        </Txt>
                        <Txt style={{ fontSize: 12, color: Colors.textSecondary }}>
                          {item.widthM}×{item.depthM} m
                        </Txt>
                        <Txt style={{ fontSize: 12, color: Colors.text }}>
                          {formatPln(getFixturePrice(item.kind).unitPricePLN)}
                          {getFixturePrice(item.kind).priceKind === 'orientacyjna' ? ' · orient.' : ''}
                        </Txt>
                      </TouchableOpacity>
                    ))}
                </View>
                </>}
              </ScrollView>
            )}
            {panel === 'finish' && (
              <ScrollView ref={finishScroll} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 12, gap: 10 }}>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  <Chip
                    label="Podłoga"
                    active={!extras && finishTarget === 'floor'}
                    onPress={() => {
                      setExtras(false);
                      setFinishTarget('floor');
                    }}
                  />
                  <Chip
                    label="Ściany"
                    active={!extras && finishTarget === 'wall'}
                    onPress={() => {
                      setExtras(false);
                      setFinishTarget('wall');
                    }}
                  />
                  <Chip label="Sufit" active={false} onPress={()=>showCeiling({})} />
                  <Chip label="Produkty" active={extras} onPress={() => setExtras(true)} />
                </View>
                {!extras && finishTarget === 'wall' && (
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                    <Chip label="Wszystkie ściany" active={accentWall === 'all'} onPress={() => setAccentWall('all')} />
                    {WALL_IDS.map((wall) => (
                      <Chip
                        key={wall}
                        label={WALL_LABELS_PL[wall]}
                        active={accentWall === wall}
                        onPress={() => setAccentWall(wall)}
                      />
                    ))}
                  </View>
                )}
                {!extras && finishTarget==='wall' && <View style={{flexDirection:'row',flexWrap:'wrap',gap:7}}>
                  <ShopAction label="Fototapety" id="mural-plan" press={()=>setMuralRequest({wall:accentWall})}/>
                  {WALL_IDS.map(w=>design.murals?.[w]&&<ShopAction key={w} label={'Edytuj wzór · '+WALL_LABELS_PL[w]} id={'mural-edit-'+w} press={()=>setMuralRequest({wall:w,edit:w})}/>)}
                </View>}
                {!extras && finishTarget==='wall' && (
                  <WallZonePanel key={accentWall} design={design} wall={accentWall} dispatch={dispatch}/>
                )}
                {!extras && <TileCutPlanner design={design} target={finishTarget} wall={accentWall} dispatch={dispatch}/>}
                <FinishCatalogPanel
                  design={design}
                  onSample={(materialId,replaceId)=>dispatch({ type:'toggleSample',target:finishTarget,materialId,replaceId })}
                  target={finishTarget}
                  accentWall={accentWall}
                  compact={compact}
                  onModel={startModel}
                  onOpening={key=>editOpening(pickOpening(design,key))}
                  onMeasureSaved={setMeasureRequest}
                  onCeiling={id=>showCeiling({id})}
                  onPattern={setPatternRequest}
                  onMural={good=>setMuralRequest({wall:accentWall,good})}
                  onDevice={good=>setElectric({good})}
                  onBedding={key=>setBeddingRequest({key})}
                  onBathTap={key=>setBathTapRequest({key})}
                  onTray={key=>setTrayRequest({key})}
                  onSink={shopKey=>setSinkRequest(kitchenTap(shopKey)?{tapKey:shopKey}:{shopKey})}
                  toTop={(y=0)=>finishScroll.current?.scrollTo({y,animated:false})}
                  onPick={(product, surface, checked) => {
                    if (surface) {
                      setExtras(false);
                      setFinishTarget(surface);
                    }
                    if ((surface ?? finishTarget) === 'floor') dispatch({ type: 'setFloorMaterial', materialId: product.id, checked });
                    else
                      dispatch({
                        type: 'setWallMaterial',
                        materialId: product.id,
                        checked,
                        wall: accentWall === 'all' ? undefined : accentWall,
                      });
                  }}
                  extras={extras}
                  onPrice={(key, pricePLN) => dispatch({type:'setPriceOverride',key,pricePLN})}
                  onGood={(good, replaceId) => dispatch({ type: 'setGood', good, replaceId })}
                  onTile={(tile,surface) => {
                    if (surface) {
                      setExtras(false);
                      setFinishTarget(surface);
                    }
                    dispatch({
                      type: 'applyTile',
                      tile,
                      target: surface ?? finishTarget,
                      wall: accentWall === 'all' ? undefined : accentWall,
                    });
                  }}
                />
                {!extras && (
                  <>
                    {showLayout && <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                      <Chip
                        label="Wzdłuż"
                        active={
                          (finishTarget === 'floor' ? design.floorTileDirection : design.wallTileDirection) !==
                          'wpoprzek'
                        }
                        onPress={() => dispatch({ type: 'setTileLayout', target: finishTarget, direction: 'wzdluz' })}
                      />
                      <Chip
                        label="W poprzek"
                        active={
                          (finishTarget === 'floor' ? design.floorTileDirection : design.wallTileDirection) ===
                          'wpoprzek'
                        }
                        onPress={() => dispatch({ type: 'setTileLayout', target: finishTarget, direction: 'wpoprzek' })}
                      />
                      <Chip
                        label="Bez przesunięcia"
                        active={
                          (finishTarget === 'floor' ? design.floorTileOffset : design.wallTileOffset) !== '1/2' &&
                          (finishTarget === 'floor' ? design.floorTileOffset : design.wallTileOffset) !== '1/3'
                        }
                        onPress={() => dispatch({ type: 'setTileLayout', target: finishTarget, offset: 'brak' })}
                      />
                      <Chip
                        label="Przesunięcie 1/2"
                        active={(finishTarget === 'floor' ? design.floorTileOffset : design.wallTileOffset) === '1/2'}
                        onPress={() => dispatch({ type: 'setTileLayout', target: finishTarget, offset: '1/2' })}
                      />
                      <Chip
                        label="Przesunięcie 1/3"
                        active={(finishTarget === 'floor' ? design.floorTileOffset : design.wallTileOffset) === '1/3'}
                        onPress={() => dispatch({ type: 'setTileLayout', target: finishTarget, offset: '1/3' })}
                      />
                    </View>}
                    {design.roomType === 'lazienka' && (
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                        <Chip
                          label="Hydroizolacja: strefy mokre"
                          active={design.waterproofingScope !== 'room'}
                          onPress={() => dispatch({ type: 'setWaterproofingScope', scope: 'wet' })}
                        />
                        <Chip
                          label="Hydroizolacja: całe pomieszczenie"
                          active={design.waterproofingScope === 'room'}
                          onPress={() => dispatch({ type: 'setWaterproofingScope', scope: 'room' })}
                        />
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
                        <Txt w="semibold" style={{ fontSize: 13, color: Colors.text }}>
                          {t('designer.finish.styles')}
                        </Txt>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                          {STYLE_PRESETS.map((style) => (
                            <Chip
                              key={style.id}
                              label={style.labelPl}
                              active={design.stylePreset === style.id}
                              onPress={() => dispatch({ type: 'applyStyle', stylePreset: style.id })}
                            />
                          ))}
                        </View>
                        <Txt w="semibold" style={{ fontSize: 13, color: Colors.text }}>
                          {t('designer.finish.walls')}
                        </Txt>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                          <Chip
                            label="Wszystkie ściany"
                            active={accentWall === 'all'}
                            onPress={() => setAccentWall('all')}
                          />
                          {WALL_IDS.map((wall) => (
                            <Chip
                              key={wall}
                              label={WALL_LABELS_PL[wall]}
                              active={accentWall === wall}
                              onPress={() => setAccentWall(wall)}
                            />
                          ))}
                        </View>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                          {WALL_FINISHES.map((finish) => {
                            const surface =
                              accentWall === 'all'
                                ? { finish: design.wallFinish, color: design.wallColor }
                                : resolveWallSurface(design, accentWall);
                            return (
                              <Chip
                                key={finish.id}
                                label={finish.labelPl}
                                active={surface.finish === finish.id}
                                onPress={() =>
                                  accentWall === 'all'
                                    ? dispatch({ type: 'applyWallFinishToAll', wallFinish: finish.id })
                                    : dispatch({
                                        type: 'setWallFinish',
                                        wall: accentWall,
                                        wallFinish: finish.id,
                                        wallColor: surface.color,
                                      })
                                }
                              />
                            );
                          })}
                        </View>
                        <View style={{ flexDirection: 'row', gap: 8 }}>
                          {WALL_COLORS.map((swatch) => {
                            const surface =
                              accentWall === 'all'
                                ? { finish: design.wallFinish, color: design.wallColor }
                                : resolveWallSurface(design, accentWall);
                            return (
                              <TouchableOpacity
                                key={swatch.id}
                                onPress={() =>
                                  accentWall === 'all'
                                    ? dispatch({ type: 'applyWallFinishToAll', wallColor: swatch.color })
                                    : dispatch({
                                        type: 'setWallFinish',
                                        wall: accentWall,
                                        wallColor: swatch.color,
                                        wallFinish: surface.finish,
                                      })
                                }
                                style={{
                                  width: 28,
                                  height: 28,
                                  borderRadius: 14,
                                  backgroundColor: swatch.color,
                                  borderWidth: surface.color === swatch.color ? 2 : 1,
                                  borderColor: surface.color === swatch.color ? Colors.primary : Colors.border,
                                }}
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
                        <Txt w="semibold" style={{ fontSize: 13, color: Colors.text }}>
                          {t('designer.finish.floor')}
                        </Txt>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                          {FLOOR_FINISHES.map((finish) => (
                            <Chip
                              key={finish.id}
                              label={finish.labelPl}
                              active={design.floorFinish === finish.id}
                              onPress={() =>
                                dispatch({
                                  type: 'setFloorFinish',
                                  floorFinish: finish.id,
                                  floorColor: finish.defaultColor,
                                })
                              }
                            />
                          ))}
                        </View>
                      </>
                    )}
                  </>
                )}
              </ScrollView>
            )}
            {panel === 'summary' && (
              <ScrollView contentContainerStyle={{ padding: 12, gap: 6 }}>
                <TouchableOpacity testID="room-orders" accessibilityRole="button"
                  style={{flexDirection:'row',alignItems:'center',gap:9,padding:12,borderRadius:12,backgroundColor:Colors.primaryBg}}
                  onPress={()=>void persist()
                    .then(()=>router.push({pathname:'/designer/orders',params:{room:design.id}}))
                    .catch(()=>setShoppingNote('Nie udało się zapisać pokoju. Spróbuj ponownie.'))}>
                  <Feather name="shopping-cart" size={18} color={Colors.primary}/>
                  <Txt w="semibold" style={{flex:1,fontSize:14,color:Colors.primaryDark}}>Zakupy z pokoi i dostawa</Txt>
                  <Feather name="chevron-right" size={18} color={Colors.primary}/>
                </TouchableOpacity>
                <SummaryRow label={t('designer.summary.floor')} value={`${formatPlNumber(areas.floorM2)} m²`} />
                <SummaryRow label={t('designer.summary.walls')} value={`${formatPlNumber(areas.netWallM2)} m²`} />
                <SummaryRow label={t('designer.summary.ceiling')} value={`${formatPlNumber(areas.ceilingM2)} m²`} />
                <ShopAction label={ceilingPaint(design)?.namePl ? 'Sufit · '+ceilingPaint(design)?.namePl : 'Dobierz farbę na sufit'} id="open-ceiling" press={()=>showCeiling({})}/>
                <SummaryRow label={t('designer.summary.perimeter')} value={`${formatPlNumber(areas.perimeterM)} mb`} />
                <SummaryRow label={t('designer.summary.openings')} value={`${formatPlNumber(areas.openingM2)} m²`} />
                <SummaryRow label={t('designer.summary.installations')} value={installationSummary} />
                <RoomCostBreakdown
                  dispatch={dispatch}
                  design={design}
                  onToggleLabor={() => dispatch({ type: 'setIncludeLabor', enabled: !design.includeLabor })}
                  onEditPrice={(key, pricePLN) => dispatch({ type: 'setPriceOverride', key, pricePLN })}
                  onToggleOwned={(itemId) => dispatch({ type: 'toggleItemOwned', id: itemId })}
                />
                {!!design.goods?.length && (
                  <Txt w="semibold" style={{ fontSize: 14, color: Colors.text }}>
                    Dodatkowe produkty
                  </Txt>
                )}
                {design.goods?.map((good) => (
                  <GoodsCard
                    key={good.id}
                    good={good}
                    design={design}
                    target="floor"
                    actions={(entry,facts)=>{
                      const id=entry.id;
                      if(entry.kind==='tool'||!id.startsWith('store:'))return null;
                      const muralWall=WALL_IDS.find(w=>design.murals?.[w]?.good.id===id);
                      if(muralWall)return <ShopAction id={'fit-saved-'+id} label="Edytuj na ścianie" press={()=>setMuralRequest({wall:muralWall,edit:muralWall})}/>;
                      if(canPlaceMural(entry))return <ShopAction id={'fit-saved-'+id} label="Przymierz na ścianie" press={()=>setMuralRequest({wall:accentWall,good:entry})}/>;
                      if(deviceFor(entry))return <ShopAction id={'fit-saved-'+id} label="Umieść na ścianie" press={()=>setElectric({good:entry})}/>;
                      const request={id,facts};
                      if(partByKey(id))return <ShopAction id={'fit-saved-'+id} label="Dobierz do łóżka" press={()=>setBeddingRequest({key:id})}/>;
                      const surface=purchaseSurface(design,request);
                      if(surface) return <>
                        <ShopAction id={'measure-saved-'+id} label="Oblicz ilość" press={()=>setMeasureRequest(request)} />
                        {surface.ready?.ceiling && <ShopAction id={'ceiling-saved-'+id} label="Na sufit" press={()=>showCeiling({id:surface.ready?.id})} />}
                      </>;
                      if(bathTap(id))return <ShopAction id={'fit-saved-'+id} label="Dobierz do wyposażenia" press={()=>setBathTapRequest({key:id})}/>;
                      if(trayProduct(id))return <ShopAction id={'fit-saved-'+id} label="Dobierz do kabiny" press={()=>setTrayRequest({key:id})}/>;
                      if(kitchenTap(id))return <ShopAction id={'fit-saved-'+id} label="Dobierz do zlewu" press={()=>setSinkRequest({tapKey:id})}/>;
                      if(sinkProduct(id))
                        return <ShopAction id={'fit-saved-'+id} label="Dobierz do szafki" press={()=>setSinkRequest({shopKey:id})}/>;
                      const part=openingProduct(id);
                      if(part)return <ShopAction id={'fit-saved-'+id} label={part.kind==='door'?'Wybierz drzwi na planie':'Wybierz okno na planie'} press={()=>editOpening(pickOpening(design,id))}/>;
                      const candidate=entry.unit==='szt.' && candidateForGood(entry);
                      if(candidate&&candidate.kind)
                        return <ShopAction id={'fit-saved-'+id} label="Wstaw na plan" press={()=>startModel({...candidate,facts})}/>;
                      return null;
                    }}
                    onGood={(next, replaceId) => dispatch({ type: 'setGood', good: next, replaceId })}
                  />
                ))}
                {design.projectId ? (
                  <Button label="Aktualizuj zakupy remontu" loading={syncing} onPress={addCostToShopping} size="sm" />
                ) : (
                  <Txt style={{ fontSize: 13, color: Colors.textSecondary }}>
                    Lista zakupów zapisuje się razem z pokojem.
                  </Txt>
                )}
                {!!shoppingNote && <Txt style={{ fontSize: 13, color: Colors.textSecondary }}>{shoppingNote}</Txt>}
                <Button
                  label="Eksportuj kosztorys"
                  onPress={() => {
                    void exportCost();
                  }}
                  size="sm"
                  variant="outline"
                />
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
    <View
      style={{
        flexDirection: 'row',
        flexShrink: 0,
        backgroundColor: Colors.surface,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: Colors.border,
        padding: 3,
        gap: 2,
      }}
    >
      {items.map((item) => (
        <TouchableOpacity
          key={item.id}
          accessibilityRole="button"
          accessibilityState={{selected: item.active}}
          onPress={item.onPress}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
            minHeight: compact ? 33 : undefined,
            justifyContent: 'center',
            paddingHorizontal: compact ? 9 : 10,
            paddingVertical: 6,
            borderRadius: 11,
            backgroundColor: item.active ? Colors.primary : 'transparent',
          }}
        >
          {item.icon && <Feather name={item.icon} size={12} color={item.active ? '#fff' : Colors.textSecondary} />}
          <Txt w="medium" style={{ fontSize: 12, color: item.active ? '#fff' : Colors.text }} numberOfLines={1}>
            {item.label}
          </Txt>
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
      <Txt w="medium" style={{ fontSize: 11, color: active ? '#fff' : Colors.text }} numberOfLines={1}>
        {label}
      </Txt>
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
      <Txt w="medium" style={{ fontSize: 12, color: active ? Colors.primaryDark : Colors.text }} numberOfLines={1}>
        {label}
      </Txt>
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
      <Txt w="medium" style={{ fontSize: 12, color: active ? '#fff' : Colors.text }}>
        {label}
      </Txt>
    </TouchableOpacity>
  );
}

function Tool({ label, onPress, danger }: { label: string; onPress: () => void; danger?: boolean }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 12,
        backgroundColor: danger ? Colors.dangerBg : Colors.surface,
        borderWidth: 1,
        borderColor: danger ? '#FECACA' : Colors.border,
      }}
    >
      <Txt w="medium" style={{ fontSize: 12, color: danger ? Colors.danger : Colors.text }}>
        {label}
      </Txt>
    </TouchableOpacity>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 12, justifyContent: 'space-between' }}>
      <Txt style={{ fontSize: 13, color: Colors.textSecondary }}>{label}</Txt>
      <Txt w="semibold" style={{ flexShrink: 1, textAlign: 'right', fontSize: 13, color: Colors.text }}>
        {value}
      </Txt>
    </View>
  );
}

export type { RoomDesign };
