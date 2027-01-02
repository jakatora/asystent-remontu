import { reduceItemGesture, type ItemGesture, type ItemGestureAction } from './item-gesture';
import {heatSizeValid, radiatorFor} from './radiators';
import {updateBedding,bedSizeFits,bedFor,bedSides,extraKey} from './bed-products';
import {ceilingPaint} from './finish-catalog';
import {readTilePhotos,tileSource,type TryTile} from './tile-photo';
import { muralChange } from './mural-layout';
import type { WallMural } from '@/types/room-designer';
import { clearanceProposal } from './clearance-proposal';
import { readTubProfile } from './tub-profile';
import {fitBathTap} from './bath-tap-fit';
import { cabinHeight, fitTray, sizeWithBase } from './shower-trays';
import { chooseWorktop } from './worktops';
import { fitSink, type FittedSink } from './sink-layout';
import { installRow } from './kitchen-rows';
import type { KitchenDraft } from './kitchen-modules';
import { canApplyTilePair, patternShop, type PatternFloor } from './tile-kit-selection';
import { fillEstimate, type GapChoice } from './estimate-gaps';
import { addPaintKit, type PaintSelection } from './paint-kit';
import { basketByKey } from './basket-options';
import {families,readSupplyPlans,supplyOffer} from './supply-range';
import type {SupplyFamily,SupplyPlan} from '@/types/room-designer';
import { nowISO } from '@/shared/lib/date';
import { generateId } from '@/shared/lib/id';
import { openingProduct, openingError, openingFit, hingesFor } from './opening-products';
import { cheaperPurchase } from './local-shop';
import { getCatalogItem } from './catalog';
import { locateRug, rugZones, rugColour } from './rug-layout';
import {minAxisCm} from './dimension-limits';
import {initialMount,mountLayout,type MountDraft} from './wall-mount';
import { placePurchasedModel, positionCopy, type FurnitureWall } from './fixture-placement';
import { matchingCard, fixtureLabel, swatch } from './store-furniture';
import { stoveSpace } from './stove-placement';
import { isApplianceKind } from './appliance-catalog';
import { deviceKind, isDevice } from './electric-kind';
import { restoreModel, alreadyOnList } from './fixture-products';
import { createOpening, createPlacedItem } from './factory';
import {
  clampOpening,
  clampRoomDimensions,
  placeAdditionalItem,
  constrainItemsToRoom,
  snapItemPosition,
} from './geometry';
import {
  isInstallationKind,
  nextKitchenCounterVariant,
  snapItemToWall,
  attachesToWall,
} from './placement';
import { canRedo, canUndo, createHistory, pushHistory, redoHistory, undoHistory, type HistoryState } from './history';
import { getStylePreset } from './presets';
import { getFinishProduct } from './finish-catalog';
import { sampleIds, suitableSample, SAMPLE_LIMIT } from './samples';
import { asFinish } from './store-finishes';
import { cartonIssue } from './cartons';
import { previousPurchase, samePack, transferPurchase } from './surface-measure';
import { parseProductLink } from './product-link';
import { productActions } from './shop-browser';
import { tiledSides, zoneFits, zonePaint, zoneSettings, zoneArea, zonesAfterFinish } from './wall-zones';
import { validSurface, fits, kindFor } from './surface-input';
import type {
  CameraPresetId,
  FloorFinish,
  FurnitureKind,
  LightingMood,
  PlacedItem,
  RoomDesign,
  RoomGood,
  RoomTile,
  RoomOpening,
  StylePresetId,
  ViewMode,
  WallFinish,
  WallTileZone,
  WallId,
} from '@/types/room-designer';
import { allowsLinerio } from './linerio-placement';
import { applyWallSurfaceToAll, setAccentWall } from './walls';
import { nudgeItem } from './clearance';

export interface EditorState {
  readonly itemGesture?: ItemGesture;
  readonly history: HistoryState<RoomDesign>;
  readonly selectedItemId: string | null;
  readonly selectedOpeningId: string | null;
  readonly viewMode: ViewMode;
  readonly cameraPreset: CameraPresetId;
}

export type EditorAction =
  | { type:'applyClearance';id:string }
  | { type:'tubProfile';id:string;profile:PlacedItem['tubProfile'] }
  | {type:'setBedding';id:string;choice?:PlacedItem['bedding']}
  | { type:'fitBathTap';id:string;choice?:PlacedItem['bathTap'];price?:number }
  | { type: 'fitTray'; id: string; choice?: PlacedItem['showerBase'] }
  | { type: 'fitSink'; id: string; spec?: FittedSink; create?: KitchenDraft; tapPrice?: number; sinkPrice?: number }
  | { type: 'installRow'; draft: KitchenDraft }
  | { type: 'load'; design: RoomDesign }
  | { type: 'rename'; name: string }
  | { type: 'setDimensions'; name?: string; lengthM: number; widthM: number; heightM: number }
  | { type: 'setSnap'; enabled: boolean }
  | { type: 'addItem'; kind: FurnitureKind }
  | { type: 'mountItem'; id:string; mount:MountDraft }
  | { type:'mural'; wall:WallId; from?:WallId; mural?:WallMural; price?:number }
  | { type: 'bindModel'; id: string; shiftCounterIn?: RoomDesign; bedding?:PlacedItem['bedding']; rugPosition?: { x:number;y:number;rotationDeg:number;unitPrice?:number }; mount?:MountDraft; draft?:PlacedItem; replaceId?:string; wall?:FurnitureWall; model: NonNullable<PlacedItem['model']>; widthM:number; depthM:number; heightM:number }
  | { type: 'unbindModel'; id: string }
  | { type: 'selectItem'; id: string | null }
  | { type: 'selectOpening'; id: string | null }
  | ItemGestureAction
  | { type: 'resizeItem'; id: string; widthM: number; depthM: number }
  | { type: 'recolorItem'; id: string; color: string }
  | { type: 'setItemMaterial'; id: string; slot: 'body' | 'accent' | 'top'; color: string }
  | { type: 'setRoomShape'; shape: 'rect' | 'l' | 'niche'; cutout?: RoomDesign['cutout']; niche?: RoomDesign['niche'] }
  | { type: 'duplicateItem'; id: string }
  | { type: 'removeItem'; id: string }
  | { type: 'addOpening'; kind: RoomOpening['kind']; wall: WallId }
  | { type: 'planOpening'; opening:RoomOpening; create:boolean }
  | { type: 'updateOpening'; id: string; patch: Partial<RoomOpening> }
  | { type: 'removeOpening'; id: string }
  | { type: 'setWallFinish'; wallColor?: string; wallFinish?: WallFinish; wall?: WallId }
  | { type: 'applyWallFinishToAll'; wallColor?: string; wallFinish?: WallFinish }
  | { type: 'toggleLamp'; id: string }
  | { type: 'setLightingMood'; lightingMood: LightingMood }
  | { type: 'setShowInstallations'; enabled: boolean }
  | { type: 'nudgeItem'; id: string; dx: number; dy: number }
  | { type: 'setFloorFinish'; floorFinish?: FloorFinish; floorColor?: string }
  | {type:'setCeilingPaint'; materialId?:string}
  | TryTile
  | { type: 'setFloorMaterial'; materialId: string; checked?:RoomGood }
  | { type: 'toggleSample'; target: 'floor'|'wall'; materialId: string; replaceId?: string }
  | { type: 'setWallMaterial'; materialId: string; wall?: WallId; checked?:RoomGood }
  | { type: 'applyRoomPattern'; base: RoomDesign; materialId: string; pricePLN?: number; floor?: PatternFloor }
  | { type: 'applyTilePair'; base: RoomDesign; floorId: string; wallId: string }
  | { type: 'fillEstimate'; base: RoomDesign; choices: readonly GapChoice[] }
  | { type: 'chooseBasket'; base: RoomDesign; key: string }
  | { type: 'addPaintKit'; base: RoomDesign; pick: PaintSelection }
  | { type: 'chooseSupply'; family:SupplyFamily; plan:SupplyPlan; replaceManual?:boolean }
  | { type:'selectWorktop'; id:string; replaceId?:string }
  | { type: 'setGood'; good: RoomGood; replaceId?: string }
  | { type: 'applyTile'; tile: RoomTile; target: 'floor' | 'wall'; wall?: WallId; replaceId?: string }
  | { type: 'setPriceOverride'; key: string; pricePLN: number | null }
  | { type: 'setIncludeLabor'; enabled: boolean }
  | { type: 'toggleItemOwned'; id: string }
  | { type: 'setFixtureTier'; kind: FurnitureKind; tier: 'budget' | 'standard' | 'premium' }
  | {
      type: 'setTileLayout';
      target: 'floor' | 'wall';
      direction?: RoomDesign['floorTileDirection'];
      offset?: RoomDesign['floorTileOffset'];
      grid?: RoomDesign['floorTileGrid'];
    }
  | { type: 'setWallTileHeight'; heightM?: number }
  | { type: 'setWallZone'; wall: WallId|'all'; zone:Omit<WallTileZone,'paintId'> }
  | { type: 'setZonePaint'; wall: WallId|'all'; materialId?:string }
  | { type: 'setWaterproofingScope'; scope: 'wet' | 'room' }
  | { type: 'applyStyle'; stylePreset: StylePresetId }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'setViewMode'; viewMode: ViewMode }
  | { type: 'setCameraPreset'; cameraPreset: CameraPresetId };

function touch(design: RoomDesign, patch: Partial<RoomDesign>): RoomDesign {
  return { ...design, ...patch, updatedAt: nowISO() };
}

function commit(state: EditorState, next: RoomDesign): EditorState {
  return {
    ...state,
    history: pushHistory(state.history, next),
  };
}

function validDevicePosition(design:RoomDesign,item:PlacedItem) {
  const plan=mountLayout(design,item,initialMount(design,item));
  return !!plan&&!plan.error;
}

export function createEditorState(design: RoomDesign): EditorState {
  return {
    history: createHistory(design),
    selectedItemId: null,
    selectedOpeningId: null,
    viewMode: 'split',
    cameraPreset: 'isometric',
  };
}

export function currentDesign(state: EditorState): RoomDesign {
  return state.history.present;
}

export function editorCanUndo(state: EditorState): boolean {
  return canUndo(state.history);
}

export function editorCanRedo(state: EditorState): boolean {
  return canRedo(state.history);
}

export function reduceEditor(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case 'moveItem':
    case 'rotateItem':
    case 'liftItem':
    case 'finishItemGesture':
    case 'cancelItemGesture':
      return reduceItemGesture(state, action);
  }
  // An unrelated edit, selection or undo ends any interrupted drag.
  if (state.itemGesture) state = { ...state, itemGesture: undefined };
  const design = state.history.present;

  switch (action.type) {
    case 'load':
      return createEditorState(action.design);

    case 'rename':
      return commit(state, touch(design, { name: action.name.trim() || design.name }));

    case 'setDimensions': {
      const dims = clampRoomDimensions(action.lengthM, action.widthM, action.heightM);
      const next = touch(design, { ...dims, name: action.name?.trim() || design.name });
      return commit(state, {
        ...next,
        openings: next.openings.map((opening) => clampOpening(next, opening)),
        items: constrainItemsToRoom({ ...next, items: next.items }),
      });
    }

    case 'setSnap':
      return commit(state, touch(design, { snapEnabled: action.enabled }));

    case 'addItem': {
      const catalog = getCatalogItem(action.kind);
      const item = createPlacedItem(action.kind, design.lengthM / 2, design.widthM / 2, {
        variant: action.kind === 'kitchen-counter' ? nextKitchenCounterVariant(design.items) : undefined,
      });
      const placed = placeAdditionalItem(design, { ...item, name: catalog.namePl });
      return {
        ...commit(
          state,
          touch(design, {
            items: [...design.items, placed],
            showInstallations: isInstallationKind(placed.kind) ? true : design.showInstallations,
          })
        ),
        selectedItemId: placed.id,
        selectedOpeningId: null,
      };
    }

    case 'selectItem':
      return { ...state, selectedItemId: action.id, selectedOpeningId: action.id ? null : state.selectedOpeningId };

    case 'selectOpening':
      return { ...state, selectedOpeningId: action.id, selectedItemId: action.id ? null : state.selectedItemId };

    case 'mountItem': {
      const current=design.items.find(i=>i.id===action.id);
      if(!current)return state;
      const layout=mountLayout(design,current,action.mount);
      if(!layout||layout.error)return state;
      return commit(state,touch(design,{items:design.items.map(i=>i===current?layout.placed:i)}));
    }
    case 'applyClearance': {
      const proposed=clearanceProposal(design,action.id);
      if(!proposed)return state;
      return commit(state,touch(design,{items:proposed.room.items}));
    }
    case 'tubProfile': {
      const current=design.items.find(i=>i.id===action.id);
      if(!current||current.kind!=='bathtub')return state;
      const tubProfile=readTubProfile(current,action.profile);
      if(current.tubProfile===tubProfile||tubProfile!==action.profile)return state;
      return commit(state,touch(design,{items:design.items.map(i=>i===current?{...i,tubProfile}:i)}));
    }
    case 'setBedding': {
      const patch=updateBedding(design,action.id,action.choice);
      return patch?commit(state,touch(design,patch)):state;
    }
    case 'fitBathTap': {
      const patch = fitBathTap(design, action.id, action.choice, action.price);
      return patch ? commit(state, touch(design,patch)) : state;
    }
    case 'fitTray': {
      const patch = fitTray(design, action.id, action.choice);
      return patch ? commit(state, touch(design,patch)) : state;
    }
    case 'fitSink': {
      let room = design;
      let id = action.id;
      if (action.create) {
        const target = action.create.parts.findIndex((_,i)=>id==='preview-'+i);
        if (!action.spec || target<0 || action.create.edit.length>1) return state;
        if (action.create.edit.length) {
          const prior = design.items.find(i=>i.id===action.create!.edit[0]);
          if (prior?.kind!=='kitchen-counter' || prior.model || design.ownedItemIds?.includes(prior.id) || design.priceOverrides?.[prior.id]!=null) return state;
        }
        const placed = installRow(room, action.create);
        if (!placed) return state;
        room = { ...design, ...placed };
        id = room.items[room.items.length - action.create.parts.length + target].id;
      }
      const changes = fitSink(room, id, action.spec, action.tapPrice, action.sinkPrice);
      return changes ? commit(state, touch(room, changes)) : state;
    }
    case 'installRow': {
      const installed = installRow(design, action.draft);
      return installed
        ? { ...commit(state, touch(design, installed)), selectedItemId: null, selectedOpeningId: null }
        : state;
    }

    case 'mural': {
      const patch=muralChange(design,action.wall,action.mural,action.price,action.from);
      return patch?{...commit(state,touch(design,patch)),selectedItemId:null,selectedOpeningId:null}:state;
    }
    case 'bindModel':
    case 'unbindModel': {
      const draft=action.type==='bindModel'?action.draft:undefined;
      const replaceId = action.type === 'bindModel' ? action.replaceId : undefined;
      if (replaceId !== undefined && !draft) return state;
      const existing=design.items.find(i=>i.id===action.id);
      if(draft&&(draft.id!==action.id||existing))return state;
      const current=draft??existing;
      if (!current) return state;
      const priceOverrides = { ...design.priceOverrides };
      delete priceOverrides[current.id];
      let goods = design.goods;
      let originalItems = design.items;
      let next: PlacedItem = { ...current, model: undefined, bedding:undefined, tubProfile:undefined, fittedSink: undefined, kitchenRow: undefined, bathTap:undefined, showerBase: undefined, heightM:current.showerBase?cabinHeight(current):current.heightM };
      if (action.type === 'bindModel') {
        const { widthM, depthM, heightM } = action;
        if (![widthM, depthM, heightM].every((n,i) => Number.isFinite(n) && n >= minAxisCm(current.kind,i)/100 && n <= 20) || heightM > design.heightM) return state;
        const model = restoreModel(action.model);
        if (!model) return state;
        const heater=radiatorFor(model.url);
        if(heater&&!heatSizeValid(heater,current.kind,widthM*100,depthM*100,heightM*100))return state;
        if (isDevice(current.kind) && (!action.mount || deviceKind(model.name)!==current.kind)) return state;
        const previous = alreadyOnList(design, model.url);
        if (previous && model.url !== current.model?.url) {
          if((current.kind==='rug'||isApplianceKind(current.kind)) && (previous.unit!=='szt.'||!Number.isInteger(previous.quantity)||previous.quantity<1))return state;
          goods = design.goods?.map(g => g.id === previous.id ? { ...g, quantity: g.quantity - 1 } : g)
            .filter(g => g.quantity > 0);
          const manual = current.kind==='rug' && action.rugPosition ? previous.price : priceOverrides[previous.id] ?? previous.price;
          if (manual != null && (model.price == null || (current.kind==='bed' && priceOverrides[previous.id]!=null) || (current.kind==='rug' && !action.rugPosition && priceOverrides[previous.id]!=null))) priceOverrides[current.id] = manual;
        }
        const card=matchingCard(model.url);
        const changeModel=model.url!==current.model?.url;
        const colour=changeModel&&isDevice(current.kind) ? swatch(model.name) ?? getCatalogItem(current.kind).color : changeModel&&card?.kind===current.kind?swatch(card.colour):undefined;
        const accent=changeModel&&card?.kind===current.kind?swatch(card.caseColour):undefined;
        const named=card?.kind===current.kind?fixtureLabel(card):getCatalogItem(current.kind).namePl;
        const size = sizeWithBase(current, model.url, widthM, depthM, heightM);
        if (size.heightM > design.heightM) return state;
        const base={...current, ...size, bedding:changeModel?undefined:current.bedding, tubProfile:changeModel?undefined:current.tubProfile, bathTap:changeModel?undefined:current.bathTap, fittedSink:changeModel?undefined:current.fittedSink, kitchenRow:changeModel?undefined:current.kitchenRow,
          mountM: current.kind==='washbasin'&&(changeModel || model.basinType!==current.model?.basinType)?undefined:current.mountM,
          model,name:named,color:colour??current.color,
          materials:changeModel&&(card?.cabinet||card?.vanity)?{body:colour,accent}:current.materials};
        const sleep=current.kind==='bed' ? bedFor(model.url)?.sleep??base.bedding : undefined;
        if (sleep && !bedSizeFits(base,sleep)) return state;
        let placed:PlacedItem|undefined;
        if (action.shiftCounterIn) {
          if (!draft || replaceId !== undefined || action.mount || action.wall !== 'auto' || action.shiftCounterIn !== design) return state;
          const space = stoveSpace(design, base);
          if (!space) return state;
          originalItems = space.room.items;
          placed = space.placed;
        } else if(current.kind==='rug'&&action.rugPosition) {
          const {x,y,rotationDeg,unitPrice}=action.rugPosition;
          if(replaceId || !model.rug || ![x,y,rotationDeg].every(Number.isFinite) || (model.rug.shape==='round'&&widthM!==depthM) || heightM>0.1)return state;
          if(unitPrice!=null) {
            if(!Number.isFinite(unitPrice)||unitPrice<=0||unitPrice>=1e8)return state;
            priceOverrides[current.id]=unitPrice;
          }
          placed=locateRug(rugZones(design),{...base,x,y,rotationDeg,materials:changeModel?undefined:current.materials,color:changeModel?rugColour(card?.colour||model.name):current.color},false);
        } else placed=placePurchasedModel(design,base,action.wall,replaceId,action.mount);
        if(!placed)return state;
        next=placed;
      } else {
        next={...next,name:getCatalogItem(current.kind).namePl};
        if(current.kind==='washbasin')next={...next,mountM:undefined,heightM:getCatalogItem(current.kind).heightM};
      }
      // Only replace an existing object after the solver confirms the new one fits.
      // One history entry restores the whole room, including manual prices and shopping quantities.
      if (replaceId !== undefined) delete priceOverrides[replaceId];
      const items = draft && replaceId === undefined ? [...originalItems, next] :
        design.items.map(i => i.id === (replaceId ?? current.id) ? next : i);
      let ownedItemIds = replaceId === undefined ? design.ownedItemIds : design.ownedItemIds?.filter(id => id !== replaceId);
      if ((isDevice(next.kind) || next.kind==='bed' || ((next.kind==='rug'||isApplianceKind(next.kind))&&next.model)) && next.model?.url !== current.model?.url) {
        const previous = next.model && alreadyOnList(design,next.model.url);
        const owned=new Set(ownedItemIds);
        // Ownership belongs to the unit moved from the shopping list, never a new SKU.
        owned.delete(next.id);
        if(previous && owned.has(previous.id)) {
          owned.add(next.id);
          if(previous.quantity===1)owned.delete(previous.id);
        }
        if(previous?.quantity===1)delete priceOverrides[previous.id];
        ownedItemIds=[...owned];
      }
      let applied=touch(design,{items,goods,priceOverrides,ownedItemIds,
        showInstallations:isDevice(next.kind)&&next.model ? true:design.showInstallations});
      if(action.type==='bindModel'&&action.bedding){
        const patch=updateBedding(applied,next.id,action.bedding);
        if(!patch)return state;
        applied={...applied,...patch};
      }
      const updated=commit(state,applied);
      return draft || isDevice(next.kind) ? {...updated,selectedItemId:next.id,selectedOpeningId:null}:updated;
    }

    case 'resizeItem': {
      const item = design.items.find((entry) => entry.id === action.id);
      if (!item) return state;
      if(radiatorFor(item.model?.url)||isDevice(item.kind)||item.showerBase||(item.kind==='rug'&&item.model))return state;
      const widthM = Math.max(0.2, Math.min(action.widthM, design.lengthM));
      const depthM = Math.max(0.2, Math.min(action.depthM, design.widthM));
      const resized: PlacedItem = { ...item, widthM, depthM };
      const sleep=item.kind==='bed'?bedFor(item.model?.url)?.sleep??item.bedding:undefined;
      if (sleep && !bedSizeFits(resized,sleep)) return state;
      const snapped = snapItemPosition(design, resized, resized.x, resized.y);
      const moved = { ...resized, x: snapped.x, y: snapped.y };
      const placed = attachesToWall(item) ? snapItemToWall(design, moved) : moved;
      const items = design.items.map((entry) => (entry.id === action.id ? placed : entry));
      return commit(state, touch(design, { items }));
    }

    case 'recolorItem': {
      const items = design.items.map((entry) => (entry.id === action.id ? { ...entry, color: action.color } : entry));
      return commit(state, touch(design, { items }));
    }

    case 'setItemMaterial': {
      const items = design.items.map((entry) =>
        entry.id === action.id
          ? { ...entry, materials: { ...(entry.materials ?? {}), [action.slot]: action.color } }
          : entry
      );
      return commit(state, touch(design, { items }));
    }

    case 'setRoomShape': {
      const shaped =
        action.shape === 'rect'
          ? touch(design, { shape: undefined, cutout: undefined, niche: undefined })
          : action.shape === 'l'
            ? touch(design, {
                shape: 'l',
                cutout: action.cutout ??
                  design.cutout ?? {
                    corner: 'se',
                    lengthM: Math.max(0.8, design.lengthM * 0.38),
                    widthM: Math.max(0.8, design.widthM * 0.38),
                  },
                niche: undefined,
              })
            : touch(design, {
                shape: 'niche',
                niche: action.niche ??
                  design.niche ?? {
                    wall: 'north',
                    offsetM: Math.max(0.4, design.lengthM * 0.35),
                    widthM: 0.9,
                    depthM: 0.45,
                  },
                cutout: undefined,
              });
      return commit(
        state,
        touch(shaped, {
          items: constrainItemsToRoom(shaped),
          openings: shaped.openings.map((o) => clampOpening(shaped, o)),
        })
      );
    }

    case 'duplicateItem': {
      const item = design.items.find((entry) => entry.id === action.id);
      if (!item) return state;
      const placed = positionCopy(design,item,generateId('itm'));
      if(!placed)return state;
      return {
        ...commit(state, touch(design, {
          items: [...design.items, placed],
          priceOverrides: design.priceOverrides?.[item.id] == null ? design.priceOverrides :
            { ...design.priceOverrides, [placed.id]: design.priceOverrides[item.id] },
        })),
        selectedItemId: placed.id,
      };
    }

    case 'removeItem':
      return {
        ...commit(state, touch(design, { items: design.items.filter((entry) => entry.id !== action.id) })),
        selectedItemId: state.selectedItemId === action.id ? null : state.selectedItemId,
      };

    case 'addOpening': {
      const opening = clampOpening(design, createOpening(action.kind, action.wall, action.kind === 'door' ? 0.3 : 0.4));
      return {
        ...commit(state, touch(design, { openings: [...design.openings, opening] })),
        selectedOpeningId: opening.id,
        selectedItemId: null,
      };
    }

    case 'planOpening': {
      const o=action.opening;
      const before=design.openings.find(old=>old.id===o.id);
      if(!o.id || (action.create ? !!before : !before || before.kind!==o.kind) || openingError(design,o))return state;
      const product=openingProduct(o.shopKey,o.kind);
      if(openingFit(o,product)?.problem)return state;
      const next:RoomOpening={...o,
        swing:o.kind==='door'?o.swing:undefined,hinges:o.kind==='door'?hingesFor(product)??o.hinges:undefined};
      const openings=before?design.openings.map(x=>x.id===o.id?next:x):[...design.openings,next];
      let goods=design.goods;
      let priceOverrides=design.priceOverrides;
      // Use one existing purchase when a model is assigned. Extras remain in the basket.
      if(product && next.shopKey && before?.shopKey!==next.shopKey){
        const id=next.shopKey;
        const prior=goods?.find(g=>g.id===id&&g.unit==='szt.');
        if(prior){
          if(prior.price!=null&&priceOverrides?.[id]==null&&prior.price!==product.value)
            priceOverrides={...priceOverrides,[id]:prior.price};
          goods=goods?.map(g=>g.id!==id?g:{...g,quantity:g.quantity-1}).filter(g=>g.quantity>0);
        }
      }
      return {...commit(state,touch(design,{openings,goods,priceOverrides})),selectedOpeningId:next.id,selectedItemId:null};
    }
    case 'updateOpening': {
      const openings = design.openings.map((opening) =>
        opening.id === action.id ? clampOpening(design, { ...opening, ...action.patch, id: opening.id }) : opening
      );
      return commit(state, touch(design, { openings }));
    }

    case 'removeOpening':
      return {
        ...commit(state, touch(design, { openings: design.openings.filter((opening) => opening.id !== action.id) })),
        selectedOpeningId: state.selectedOpeningId === action.id ? null : state.selectedOpeningId,
      };

    case 'setWallFinish': {
      const surface = {
        color: action.wallColor ?? design.wallColor,
        finish: action.wallFinish ?? design.wallFinish,
      };
      if (action.wall) {
        const remaining = { ...design.wallMaterialOverrides };
        delete remaining[action.wall];
        return commit(
          state,
          touch(design, {
            wallOverrides: setAccentWall(design, action.wall, surface),
            wallTileZones: zonesAfterFinish(design, surface.finish, action.wall),
            wallMaterialOverrides: remaining,
          })
        );
      }
      return commit(state, touch(design, {...applyWallSurfaceToAll(design, surface),
        wallTileZones: zonesAfterFinish(design,surface.finish)}));
    }

    case 'applyWallFinishToAll':
      return commit(
        state,
        touch(
          design,
          {...applyWallSurfaceToAll(design, {
            color: action.wallColor ?? design.wallColor,
            finish: action.wallFinish ?? design.wallFinish,
          }),wallTileZones:zonesAfterFinish(design,action.wallFinish??design.wallFinish)}
        )
      );

    case 'toggleLamp': {
      const lamp = design.items.find(i=>i.id===action.id);
      if(!lamp || (lamp.kind!=='ceiling-lamp' && lamp.kind!=='floor-lamp'))return state;
      return commit(state,touch(design,{items:design.items.map(i=>i===lamp?{...i,lightOff:lamp.lightOff?undefined:true}:i)}));
    }
    case 'setLightingMood':
      return commit(state, touch(design, { lightingMood: action.lightingMood }));

    case 'setShowInstallations':
      return commit(state, touch(design, { showInstallations: action.enabled }));

    case 'nudgeItem': {
      const item = design.items.find((entry) => entry.id === action.id);
      if (!item) return state;
      const next = nudgeItem(item, action.dx, action.dy);
      const snapped = snapItemPosition(design, item, next.x, next.y);
      const moved = { ...item, x: snapped.x, y: snapped.y };
      const placed = attachesToWall(item) ? snapItemToWall(design, moved) : moved;
      if (item.model && isDevice(item.kind) && !validDevicePosition(design,placed)) return state;
      const items = design.items.map((entry) => (entry.id === action.id ? placed : entry));
      return commit(state, touch(design, { items }));
    }

    case 'setFloorFinish':
      return commit(
        state,
        touch(design, {
          floorFinish: action.floorFinish ?? design.floorFinish,
          floorColor: action.floorColor ?? design.floorColor,
          floorMaterialId: undefined,
        })
      );

    case 'applyRoomPattern':
    case 'applyTilePair': {
      if (action.base !== design) return state;
      const pattern = action.type === 'applyRoomPattern';
      const floorId = pattern ? action.floor?.materialId ?? action.materialId : action.floorId;
      const wallId = pattern ? action.materialId : action.wallId;
      const shop = pattern
        ? patternShop(design, action.materialId, action.pricePLN, action.floor)
        : canApplyTilePair(design, floorId, wallId) ? 'merkurymarket' : undefined;
      if (!shop) return state;
      // Use the ordinary finish commands so wall zones, material rules and
      // existing glue consumption match the preview. Commit just once.
      // Keeping the existing floor must not reset a wood pattern's custom offset or colour.
      const keepFloor = design.floorMaterialId === floorId && design.floorFinish === 'tiles';
      const floor = keepFloor ? state : reduceEditor(state, { type: 'setFloorMaterial', materialId: floorId });
      if (!keepFloor && floor === state) return state;
      const walls = reduceEditor(floor, { type: 'setWallMaterial', materialId: wallId });
      if (walls === floor) return state;
      let priced = walls;
      if (pattern && action.floor?.pricePLN != null)
        priced = reduceEditor(priced, { type: 'setPriceOverride', key: floorId, pricePLN: action.floor.pricePLN });
      if (pattern && action.pricePLN != null)
        priced = reduceEditor(priced, { type: 'setPriceOverride', key: wallId, pricePLN: action.pricePLN });
      const kit = reduceEditor(priced, {
        type: 'chooseSupply',
        family: 'adhesive',
        plan: { shop, kgPerM2: design.supplyPlans?.adhesive?.kgPerM2 },
      });
      if (kit === priced) return state;
      return commit(state, currentDesign(kit));
    }
    case 'fillEstimate': {
      if (action.base !== design || !action.choices.length) return state;
      const preview = fillEstimate(design, action.choices);
      return preview ? commit(state, touch(design, preview.design)) : state;
    }
    case 'addPaintKit': {
      if (action.base !== design) return state;
      const change = addPaintKit(design, action.pick);
      return change ? commit(state, touch(design, change)) : state;
    }
    case 'chooseBasket': {
      // Rebuild from the current immutable design and commit as one undo step.
      if (action.base !== design || !action.key) return state;
      const selected = basketByKey(design,action.key);
      return selected ? commit(state, touch(design, selected.design)) : state;
    }
    case 'chooseSupply': {
      const {family,plan}=action;
      if(!families.includes(family))return state;
      const supplyPlans=readSupplyPlans({...design.supplyPlans,[family]:plan});
      const next=supplyPlans?.[family];
      if(next?.shop!==plan.shop||next?.kgPerM2!==plan.kgPerM2)return state;
      // The confirmation lists the exact manually added packs this will replace.
      const priceOverrides={...design.priceOverrides};
      const goods=!action.replaceManual?design.goods:design.goods?.filter(g=>{
        const offer=supplyOffer(g.url);
        if(!offer||offer.family!==family)return true;
        const price=priceOverrides[g.id]??g.price;
        if(price!=null&&price!==offer.value&&priceOverrides[offer.id]==null)priceOverrides[offer.id]=price;
        delete priceOverrides[g.id];
        return false;
      });
      return commit(state,touch(design,{supplyPlans,goods,priceOverrides}));
    }
    case 'selectWorktop': {
      const goods=chooseWorktop(design,action.id,action.replaceId);
      return goods?commit(state,touch(design,{goods})):state;
    }
    case 'setGood': {
      let { good } = action;
      if (action.replaceId) {
        const original = design.goods?.find((g) => g.id === action.replaceId);
        const alternative = original && cheaperPurchase(design, original);
        if (!alternative || alternative.id !== good.id || alternative.quantity !== good.quantity) return state;
        good = alternative;
      }
      if (!Number.isSafeInteger(good.quantity) || good.quantity < 0 || good.quantity > 9999) return state;
      const goods = (design.goods ?? []).filter((g) => g.id !== good.id && g.id !== action.replaceId);
      if (good.quantity) goods.push(good);
      const previous = design.goods?.find(g => g.id === good.id);
      // Explicitly adding another tool from search supersedes the earlier "Mam już" flag.
      const ownedItemIds = good.quantity > (previous?.quantity ?? 0)
        ? design.ownedItemIds?.filter(id => id !== good.id)
        : design.ownedItemIds;
      return commit(state, touch(design, { goods, ownedItemIds }));
    }

    case 'applyTile': {
      const { tile } = action;
      if(!validSurface(tile) || !fits(tile.kind??'tile',action.target) || cartonIssue(tile.url,design.roomType,action.target))return state;
      const material = asFinish(tile)!;
      const purchase = previousPurchase(design, material);
      // A shopping row is removed only after the user previews and confirms that exact SKU.
      // The form price is per new unit. Never inherit a per-piece override as a carton price.
      let moved: Partial<RoomDesign> = {};
      if (purchase || action.replaceId) {
        const original = purchase?.url && parseProductLink(purchase.url);
        if (!purchase || !original || purchase.id !== action.replaceId || tile.id !== 'tile:' + purchase.id ||
            purchase.id !== 'store:' + original.store + ':' + original.sku ||
            purchase.kind !== 'material' || design.ownedItemIds?.includes(purchase.id) ||
            kindFor(purchase.name,action.target) !== (tile.kind ?? 'tile') ||
            productActions(purchase, 'inne')?.finish || (purchase.packM2 != null && !samePack(purchase, material))) return state;
        const prices = { ...design.priceOverrides };
        delete prices[purchase.id];
        delete prices[tile.id];
        moved = { goods: design.goods?.filter(g => g.id !== purchase.id), priceOverrides: prices };
      }
      const prior=design.tiles?.find(t=>t.id===tile.id);
      if(prior && (prior.kind??'tile') !== (tile.kind??'tile') &&
        [design.floorMaterialId,design.wallMaterialId,...Object.values(design.wallMaterialOverrides??{}),
          ...Object.values(design.wallTileZones??{}).map(z=>z?.paintId)].includes(tile.id))return state;
      const tiles = [...(design.tiles ?? []).filter((t) => t.id !== tile.id), tile];
      const surface = { color: tile.color, finish: material.wallFinish ?? 'tiles' as const };
      if (action.target === 'floor')
        return commit(
          state,
          touch(design, { ...moved, tiles, floorMaterialId: tile.id, floorColor: tile.color, floorFinish: material.floorFinish ?? 'tiles' })
        );
      if (action.wall)
        return commit(
          state,
          touch(design, {
            ...moved,
            tiles,
            wallMaterialOverrides: { ...design.wallMaterialOverrides, [action.wall]: tile.id },
            wallTileZones: zonesAfterFinish(design, surface.finish, action.wall),
            wallOverrides: setAccentWall(design, action.wall, surface),
          })
        );
      return commit(
        state,
        touch(design, {
          ...moved,
          tiles,
          wallMaterialId: tile.id,
          wallTileZones: zonesAfterFinish(design, surface.finish),
          wallFinish: surface.finish,
          wallColor: tile.color,
          wallOverrides: undefined,
          wallMaterialOverrides: undefined,
        })
      );
    }

    case 'toggleSample': {
      const {target, materialId} = action;
      const ids = sampleIds(design,target);
      const exists = ids.includes(materialId);
      if (action.replaceId != null && (!ids.includes(action.replaceId) || exists)) return state;
      if (!exists && (!action.replaceId && ids.length >= SAMPLE_LIMIT || !suitableSample(materialId, target, design.roomType))) return state;
      const next = action.replaceId
        ? ids.map(id=>id===action.replaceId?materialId:id)
        : exists ? ids.filter(id=>id!==materialId) : [...ids,materialId];
      const finishSamples = { ...design.finishSamples };
      if (next.length) finishSamples[target]=next;
      else delete finishSamples[target];
      return commit(state,touch(design,{ finishSamples: Object.keys(finishSamples).length ? finishSamples : undefined }));
    }

    case 'setCeilingPaint': {
      if(action.materialId===undefined) return design.ceilingPaintId
        ? commit(state,touch(design,{ceilingPaintId:undefined})) : state;
      const paint=ceilingPaint({...design,ceilingPaintId:action.materialId});
      if(!paint)return state;
      return commit(state,touch(design,{...transferPurchase(design,paint),ceilingPaintId:paint.id}));
    }
    case 'tryTile': {
      const {materialId,target,photo,wall,grid,offset,direction}=action;
      const product=getFinishProduct(materialId);
      if(!product||!tileSource(product)||!readTilePhotos({[materialId]:photo}))return state;
      const picked=reduceEditor(state, target==='floor'
        ?{type:'setFloorMaterial',materialId}
        :{type:'setWallMaterial',materialId,wall});
      if(picked===state)return state;
      const layout=reduceEditor(picked,{type:'setTileLayout',target,direction,grid,offset});
      const previous={...design.tilePhotos};
      delete previous[materialId];
      const tilePhotos=readTilePhotos({[materialId]:photo,...previous});
      // One undo restores both the previous purchase and the previous drawing.
      return commit(state,touch(currentDesign(layout),{tilePhotos}));
    }

    case 'setFloorMaterial': {
      const product = getFinishProduct(action.materialId);
      if (!product || (product.dryOnly && design.roomType === 'lazienka') || (product.appliesTo !== 'floor' && product.appliesTo !== 'both')) return state;
      return commit(
        state,
        touch(design, {
          ...transferPurchase(design,product,action.checked),
          floorMaterialId: product.id,
          floorFinish: product.floorFinish ?? design.floorFinish,
          floorColor: product.color,
          floorTileOffset: product.look === 'drewno' ? '1/3' : design.floorTileOffset,
        })
      );
    }

    case 'setWallMaterial': {
      const product = getFinishProduct(action.materialId);
      if (!product || (product.appliesTo !== 'wall' && product.appliesTo !== 'both')) return state;
      if (product.dryOnly && design.roomType === 'lazienka' && !allowsLinerio(design, action.wall ?? 'all', product)) return state;
      if (action.wall) {
        return commit(
          state,
          touch(design, {
            ...transferPurchase(design,product,action.checked),
            wallMaterialOverrides: { ...(design.wallMaterialOverrides ?? {}), [action.wall]: product.id },
            wallTileZones: zonesAfterFinish(design,product.wallFinish??design.wallFinish,action.wall),
            wallOverrides: setAccentWall(design, action.wall, {
              color: product.color,
              finish: product.wallFinish ?? design.wallFinish,
            }),
          })
        );
      }
      return commit(
        state,
        touch(design, {
          ...transferPurchase(design,product,action.checked),
          wallMaterialId: product.id,
          wallTileZones: zonesAfterFinish(design,product.wallFinish??design.wallFinish),
          wallMaterialOverrides: undefined,
          wallColor: product.color,
          wallFinish: product.wallFinish ?? design.wallFinish,
          wallOverrides: undefined,
        })
      );
    }

    case 'setPriceOverride': {
      const prices = { ...design.priceOverrides };
      if (action.pricePLN === null) {
        if (prices[action.key] == null) return state;
        delete prices[action.key];
      } else {
        if (!Number.isFinite(action.pricePLN) || action.pricePLN < 0 || prices[action.key] === action.pricePLN) return state;
        prices[action.key] = action.pricePLN;
      }
      return commit(state, touch(design, {priceOverrides: Object.keys(prices).length ? prices : undefined}));
    }

    case 'setIncludeLabor':
      return commit(state, touch(design, { includeLabor: action.enabled }));

    case 'toggleItemOwned': {
      if(action.id.startsWith('bed-'))for(const item of design.items){
        const bed=item.kind==='bed'&&bedFor(item.model?.url);
        if(!bed)continue;
        const side=bedSides.find(k=>extraKey(item,bed,k)===action.id&&bed.sleep[k]===false);
        if(!side)continue;
        const patch=updateBedding(design,item.id,{width:bed.sleep.width,length:bed.sleep.length,...item.bedding,[side]:'owned'});
        return patch?commit(state,touch(design,patch)):state;
      }
      const owned = new Set(design.ownedItemIds ?? []);
      if (owned.has(action.id)) owned.delete(action.id);
      else owned.add(action.id);
      return commit(state, touch(design, { ownedItemIds: [...owned] }));
    }

    case 'setTileLayout':
      return commit(
        state,
        touch(
          design,
          action.target === 'floor'
            ? {
                floorTileGrid: action.grid ?? design.floorTileGrid,
                floorTileDirection: action.direction ?? design.floorTileDirection,
                floorTileOffset: action.offset ?? design.floorTileOffset,
              }
            : {
                wallTileGrid: action.grid ?? design.wallTileGrid,
                wallTileDirection: action.direction ?? design.wallTileDirection,
                wallTileOffset: action.offset ?? design.wallTileOffset,
              }
        )
      );

    case 'setWallTileHeight':
      return commit(state, touch(design, { wallTileHeightM: action.heightM, wallTileZones: undefined }));

    case 'setWallZone': {
      const sides=tiledSides(design,action.wall);
      if (!sides.length || (action.wall==='all' && action.zone.startM!=null)
          || sides.some(w=>!zoneFits(design,w,action.zone))
          || !sides.some(w=>zoneArea(design,w,action.zone).tiles>1e-8)) return state;
      const wallTileZones={...design.wallTileZones};
      for (const w of sides) wallTileZones[w]={...action.zone,paintId:zoneSettings(design,w).paintId};
      return commit(state,touch(design,{wallTileZones}));
    }

    case 'setZonePaint': {
      const sides=tiledSides(design,action.wall).filter(w=>zoneArea(design,w).paint>1e-8);
      const product=zonePaint(design,action.materialId);
      if (!sides.length || (action.materialId!=null&&!product))return state;
      const wallTileZones={...design.wallTileZones};
      for(const w of sides)wallTileZones[w]={...zoneSettings(design,w),paintId:product?.id};
      return commit(state,touch(design,{wallTileZones,...(product?transferPurchase(design,product):{})}));
    }

    case 'setWaterproofingScope':
      return commit(state, touch(design, { waterproofingScope: action.scope }));

    case 'setFixtureTier':
      return commit(
        state,
        touch(design, { fixtureTiers: { ...(design.fixtureTiers ?? {}), [action.kind]: action.tier } })
      );

    case 'applyStyle': {
      const style = getStylePreset(action.stylePreset);
      return commit(
        state,
        touch(design, {
          stylePreset: style.id,
          wallTileZones: undefined,
          wallTileHeightM: undefined,
          wallColor: style.wallColor,
          wallFinish: style.wallFinish,
          wallOverrides: undefined,
          floorFinish: style.floorFinish,
          floorColor: style.floorColor,
          floorMaterialId: undefined,
          wallMaterialId: undefined,
          wallMaterialOverrides: undefined,
        })
      );
    }

    case 'undo':
    case 'redo': {
      const history = action.type === 'undo' ? undoHistory(state.history) : redoHistory(state.history);
      // Restoring older contents is itself a new revision for crash recovery.
      if (history === state.history) return state;
      return { ...state, history: { ...history, present: touch(history.present, {}) }, selectedItemId: null, selectedOpeningId: null };
    }

    case 'setViewMode':
      return { ...state, viewMode: action.viewMode };

    case 'setCameraPreset':
      return { ...state, cameraPreset: action.cameraPreset };

    default:
      return state;
  }
}
