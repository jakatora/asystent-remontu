import { nowISO } from '@/shared/lib/date';
import { generateId } from '@/shared/lib/id';
import { getCatalogItem } from './catalog';
import { createOpening, createPlacedItem } from './factory';
import {
  clampOpening,
  clampRoomDimensions,
  collisionLayer,
  constrainItemsToRoom,
  normalizeRotation,
  snapItemPosition,
  aabbOverlap,
  itemAabb,
} from './geometry';
import {
  isInstallationKind,
  nextKitchenCounterVariant,
  snapItemToWall,
  snapsToWall,
  wallForRotation,
} from './placement';
import {
  canRedo,
  canUndo,
  createHistory,
  pushHistory,
  redoHistory,
  undoHistory,
  type HistoryState,
} from './history';
import { getStylePreset } from './presets';
import { getFinishProduct } from './finish-catalog';
import type {
  CameraPresetId,
  FloorFinish,
  FurnitureKind,
  LightingMood,
  PlacedItem,
  RoomDesign,
  RoomOpening,
  StylePresetId,
  ViewMode,
  WallFinish,
  WallId,
} from '@/types/room-designer';
import { applyWallSurfaceToAll, setAccentWall } from './walls';
import { nudgeItem } from './clearance';

export interface EditorState {
  readonly history: HistoryState<RoomDesign>;
  readonly selectedItemId: string | null;
  readonly selectedOpeningId: string | null;
  readonly viewMode: ViewMode;
  readonly cameraPreset: CameraPresetId;
  /** Design snapshot taken at the start of a live drag, so undo restores the pre-drag layout. */
  readonly liveBase?: RoomDesign | null;
}

export type EditorAction =
  | { type: 'load'; design: RoomDesign }
  | { type: 'rename'; name: string }
  | { type: 'setDimensions'; lengthM: number; widthM: number; heightM: number }
  | { type: 'setSnap'; enabled: boolean }
  | { type: 'addItem'; kind: FurnitureKind }
  | { type: 'selectItem'; id: string | null }
  | { type: 'selectOpening'; id: string | null }
  | { type: 'moveItem'; id: string; x: number; y: number; recordHistory?: boolean }
  | { type: 'rotateItem'; id: string; direction?: 1 | -1; stepDeg?: number }
  | { type: 'resizeItem'; id: string; widthM: number; depthM: number }
  | { type: 'recolorItem'; id: string; color: string }
  | { type: 'setItemMaterial'; id: string; slot: 'body' | 'accent' | 'top'; color: string }
  | { type: 'setRoomShape'; shape: 'rect' | 'l' | 'niche' }
  | { type: 'duplicateItem'; id: string }
  | { type: 'removeItem'; id: string }
  | { type: 'addOpening'; kind: RoomOpening['kind']; wall: WallId }
  | { type: 'updateOpening'; id: string; patch: Partial<RoomOpening> }
  | { type: 'removeOpening'; id: string }
  | { type: 'setWallFinish'; wallColor?: string; wallFinish?: WallFinish; wall?: WallId }
  | { type: 'applyWallFinishToAll'; wallColor?: string; wallFinish?: WallFinish }
  | { type: 'setLightingMood'; lightingMood: LightingMood }
  | { type: 'setShowInstallations'; enabled: boolean }
  | { type: 'nudgeItem'; id: string; dx: number; dy: number }
  | { type: 'liftItem'; id: string; deltaM: number }
  | { type: 'setFloorFinish'; floorFinish?: FloorFinish; floorColor?: string }
  | { type: 'setFloorMaterial'; materialId: string }
  | { type: 'setWallMaterial'; materialId: string; wall?: WallId }
  | { type: 'setPriceOverride'; key: string; pricePLN: number }
  | { type: 'setIncludeLabor'; enabled: boolean }
  | { type: 'toggleItemOwned'; id: string }
  | { type: 'setFixtureTier'; kind: FurnitureKind; tier: 'budget' | 'standard' | 'premium' }
  | { type: 'setTileLayout'; target: 'floor' | 'wall'; direction?: RoomDesign['floorTileDirection']; offset?: RoomDesign['floorTileOffset'] }
  | { type: 'setWallTileHeight'; heightM?: number }
  | { type: 'setWaterproofingScope'; scope: 'wet' | 'room' }
  | { type: 'applyStyle'; stylePreset: StylePresetId }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'setViewMode'; viewMode: ViewMode }
  | { type: 'setCameraPreset'; cameraPreset: CameraPresetId };

function touch(design: RoomDesign, patch: Partial<RoomDesign>): RoomDesign {
  return { ...design, ...patch, updatedAt: nowISO() };
}

function findFreeSpot(design: RoomDesign, item: PlacedItem): { x: number; y: number } {
  const candidates: Array<{ x: number; y: number }> = snapsToWall(item.kind)
    ? [
        { x: design.lengthM / 2, y: 0.12 },
        { x: design.lengthM / 2, y: design.widthM - 0.12 },
        { x: 0.12, y: design.widthM / 2 },
        { x: design.lengthM - 0.12, y: design.widthM / 2 },
      ]
    : [{ x: design.lengthM / 2, y: design.widthM / 2 }];
  for (let y = 0.4; y <= design.widthM - 0.4; y += 0.3) {
    for (let x = 0.4; x <= design.lengthM - 0.4; x += 0.3) {
      candidates.push({ x, y });
    }
  }
  for (const candidate of candidates) {
    const snapped = snapItemPosition(design, item, candidate.x, candidate.y);
    const probe = { ...item, x: snapped.x, y: snapped.y };
    const box = itemAabb(probe);
    const hits = design.items.some(
      (other) => collisionLayer(other.kind) === collisionLayer(item.kind) && aabbOverlap(box, itemAabb(other))
    );
    if (!hits) return snapped;
  }
  return snapItemPosition(design, item, design.lengthM / 2, design.widthM / 2);
}

function commit(state: EditorState, next: RoomDesign, recordHistory = true): EditorState {
  if (!recordHistory) {
    return {
      ...state,
      liveBase: state.liveBase ?? state.history.present,
      history: { ...state.history, present: next },
    };
  }
  const base = state.liveBase ?? state.history.present;
  return {
    ...state,
    liveBase: null,
    history: pushHistory({ ...state.history, present: base }, next),
  };
}

export function createEditorState(design: RoomDesign): EditorState {
  return {
    history: createHistory(design),
    liveBase: null,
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
  return Boolean(state.liveBase) || canUndo(state.history);
}

export function editorCanRedo(state: EditorState): boolean {
  return canRedo(state.history);
}

export function reduceEditor(state: EditorState, action: EditorAction): EditorState {
  const design = state.history.present;

  switch (action.type) {
    case 'load':
      return createEditorState(action.design);

    case 'rename':
      return commit(state, touch(design, { name: action.name.trim() || design.name }));

    case 'setDimensions': {
      const dims = clampRoomDimensions(action.lengthM, action.widthM, action.heightM);
      const next = touch(design, dims);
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
      const spot = findFreeSpot(design, item);
      const snapped = snapItemPosition(design, item, spot.x, spot.y);
      const drafted = { ...item, x: snapped.x, y: snapped.y, name: catalog.namePl };
      const placed = snapsToWall(drafted.kind) ? snapItemToWall(design, drafted) : drafted;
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

    case 'moveItem': {
      const item = design.items.find((entry) => entry.id === action.id);
      if (!item) return state;
      const snapped = snapItemPosition(design, item, action.x, action.y);
      const moved = { ...item, x: snapped.x, y: snapped.y };
      const placed = snapsToWall(item.kind) ? snapItemToWall(design, moved) : moved;
      const items = design.items.map((entry) => (entry.id === action.id ? placed : entry));
      return commit(state, touch(design, { items }), action.recordHistory !== false);
    }

    case 'rotateItem': {
      const item = design.items.find((entry) => entry.id === action.id);
      if (!item) return state;
      const rotationDeg = normalizeRotation(item.rotationDeg + (action.stepDeg ?? 90) * (action.direction ?? 1));
      const rotated: PlacedItem = { ...item, rotationDeg };
      const snapped = snapItemPosition(design, rotated, rotated.x, rotated.y);
      const next = { ...rotated, x: snapped.x, y: snapped.y };
      const placed = snapsToWall(item.kind) ? snapItemToWall(design, next, wallForRotation(next.rotationDeg)) : next;
      const items = design.items.map((entry) => (entry.id === action.id ? placed : entry));
      return commit(state, touch(design, { items }));
    }

    case 'resizeItem': {
      const item = design.items.find((entry) => entry.id === action.id);
      if (!item) return state;
      const widthM = Math.max(0.2, Math.min(action.widthM, design.lengthM));
      const depthM = Math.max(0.2, Math.min(action.depthM, design.widthM));
      const resized: PlacedItem = { ...item, widthM, depthM };
      const snapped = snapItemPosition(design, resized, resized.x, resized.y);
      const moved = { ...resized, x: snapped.x, y: snapped.y };
      const placed = snapsToWall(item.kind) ? snapItemToWall(design, moved) : moved;
      const items = design.items.map((entry) => (entry.id === action.id ? placed : entry));
      return commit(state, touch(design, { items }));
    }

    case 'recolorItem': {
      const items = design.items.map((entry) =>
        entry.id === action.id ? { ...entry, color: action.color } : entry
      );
      return commit(state, touch(design, { items }));
    }

    case 'setItemMaterial': {
      const items = design.items.map((entry) =>
        entry.id === action.id ? { ...entry, materials: { ...(entry.materials ?? {}), [action.slot]: action.color } } : entry
      );
      return commit(state, touch(design, { items }));
    }

    case 'setRoomShape': {
      const shaped =
        action.shape === 'rect'
          ? touch(design, { shape: undefined, cutout: undefined, niche: undefined })
          : action.shape === 'l'
            ? touch(design, { shape: 'l', cutout: design.cutout ?? { corner: 'se', lengthM: Math.max(0.8, design.lengthM * 0.38), widthM: Math.max(0.8, design.widthM * 0.38) }, niche: undefined })
            : touch(design, { shape: 'niche', niche: design.niche ?? { wall: 'north', offsetM: Math.max(0.4, design.lengthM * 0.35), widthM: 0.9, depthM: 0.45 }, cutout: undefined });
      return commit(state, touch(shaped, { items: constrainItemsToRoom(shaped) }));
    }

    case 'duplicateItem': {
      const item = design.items.find((entry) => entry.id === action.id);
      if (!item) return state;
      const copy: PlacedItem = { ...item, id: generateId('itm') };
      const snapped = snapItemPosition(design, copy, copy.x + 0.3, copy.y + 0.3);
      const moved = { ...copy, x: snapped.x, y: snapped.y };
      const placed = snapsToWall(copy.kind) ? snapItemToWall(design, moved) : moved;
      return {
        ...commit(state, touch(design, { items: [...design.items, placed] })),
        selectedItemId: placed.id,
      };
    }

    case 'removeItem':
      return {
        ...commit(state, touch(design, { items: design.items.filter((entry) => entry.id !== action.id) })),
        selectedItemId: state.selectedItemId === action.id ? null : state.selectedItemId,
      };

    case 'addOpening': {
      const opening = clampOpening(
        design,
        createOpening(action.kind, action.wall, action.kind === 'door' ? 0.3 : 0.4)
      );
      return {
        ...commit(state, touch(design, { openings: [...design.openings, opening] })),
        selectedOpeningId: opening.id,
        selectedItemId: null,
      };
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
        return commit(state, touch(design, { wallOverrides: setAccentWall(design, action.wall, surface) }));
      }
      return commit(state, touch(design, applyWallSurfaceToAll(design, surface)));
    }

    case 'applyWallFinishToAll':
      return commit(
        state,
        touch(
          design,
          applyWallSurfaceToAll(design, {
            color: action.wallColor ?? design.wallColor,
            finish: action.wallFinish ?? design.wallFinish,
          })
        )
      );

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
      const placed = snapsToWall(item.kind) ? snapItemToWall(design, moved) : moved;
      const items = design.items.map((entry) => (entry.id === action.id ? placed : entry));
      return commit(state, touch(design, { items }));
    }

    case 'liftItem': {
      const item = design.items.find((entry) => entry.id === action.id);
      if (!item || !snapsToWall(item.kind)) return state;
      const next = Math.max(-0.8, Math.min(1.2, (item.elevationM ?? 0) + action.deltaM));
      const items = design.items.map((entry) => (entry.id === action.id ? { ...entry, elevationM: Math.round(next * 100) / 100 } : entry));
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

    case 'setFloorMaterial': {
      const product = getFinishProduct(action.materialId);
      if (!product || (product.appliesTo !== 'floor' && product.appliesTo !== 'both')) return state;
      return commit(
        state,
        touch(design, {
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
      if (action.wall) {
        return commit(
          state,
          touch(design, {
            wallMaterialOverrides: { ...(design.wallMaterialOverrides ?? {}), [action.wall]: product.id },
            wallOverrides: setAccentWall(design, action.wall, { color: product.color, finish: product.wallFinish ?? design.wallFinish }),
          })
        );
      }
      return commit(
        state,
        touch(design, {
          wallMaterialId: product.id,
          wallMaterialOverrides: undefined,
          wallColor: product.color,
          wallFinish: product.wallFinish ?? design.wallFinish,
          wallOverrides: undefined,
        })
      );
    }

    case 'setPriceOverride':
      return commit(
        state,
        touch(design, {
          priceOverrides: { ...(design.priceOverrides ?? {}), [action.key]: Math.max(0, action.pricePLN) },
        })
      );

    case 'setIncludeLabor':
      return commit(state, touch(design, { includeLabor: action.enabled }));

    case 'toggleItemOwned': {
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
            ? { floorTileDirection: action.direction ?? design.floorTileDirection, floorTileOffset: action.offset ?? design.floorTileOffset }
            : { wallTileDirection: action.direction ?? design.wallTileDirection, wallTileOffset: action.offset ?? design.wallTileOffset }
        )
      );

    case 'setWallTileHeight':
      return commit(state, touch(design, { wallTileHeightM: action.heightM }));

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
      if (state.liveBase) {
        return { ...state, liveBase: null, history: { ...state.history, present: state.liveBase }, selectedItemId: null, selectedOpeningId: null };
      }
      return { ...state, history: undoHistory(state.history), selectedItemId: null, selectedOpeningId: null };

    case 'redo':
      return { ...state, history: redoHistory(state.history), selectedItemId: null, selectedOpeningId: null };

    case 'setViewMode':
      return { ...state, viewMode: action.viewMode };

    case 'setCameraPreset':
      return { ...state, cameraPreset: action.cameraPreset };

    default:
      return state;
  }
}
