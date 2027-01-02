export { FURNITURE_CATALOG, catalogForRoom, getCatalogItem, ROOM_TYPE_META } from './catalog';
export { STYLE_PRESETS, FLOOR_FINISHES, WALL_COLORS, WALL_FINISHES, getStylePreset, STARTER_LAYOUTS } from './presets';
export {
  computeRoomAreas,
  findCollisions,
  collidingIds,
  findClearanceIssues,
  snapItemPosition,
  itemAabb,
  itemFootprint,
  clampRoomDimensions,
} from './geometry';
export { createRoomDesign, duplicateDesign, createPlacedItem, createOpening } from './factory';
export {
  createEditorState,
  reduceEditor,
  currentDesign,
  editorCanUndo,
  editorCanRedo,
} from './reducer';
export type { EditorState, EditorAction } from './reducer';
export { serializeDesign, parseDesign } from './serialize';
export { createMemoryDesignStore, createJsonDesignStore } from './persistence';
export type { DesignStore } from './persistence';
export { buildMaterialSuggestions, estimatePaintLiters, estimateFlooringM2 } from './materials-bridge';
export { cameraForPreset, wallsHiddenForCamera, CAMERA_PRESETS } from './camera';
export { CAMERA_TRANSITION_MS, easeInOut } from './camera-transition';
export { prepareRoomStill, renderWebRoomStill, renderOffscreenRoomStill, ROOM_STILL_SCALE, applyStillGrade } from './room-still';
export { buildSceneGraph, sceneItemIds } from './scene3d';
export { ARRANGEMENT_TEMPLATES, createArrangement } from './templates';
export type { ArrangementId, ArrangementTemplate } from './templates';
export { createFloorTexture, createWallTexture } from './textures';
export { renderFinishSwatch, textureSwatchDataUrl, finishSwatchCacheSize } from './material-swatch';
export type { SwatchRequest } from './material-swatch';
export { pickItemId, pickItemFromScene, highlightSelectedItem, lightingBackground } from './three-builder';
export { nativeTouchToNdc, grabOffset, draggedPosition } from './drag-math';
export { resolveWallSurface, applyWallSurfaceToAll, setAccentWall, LIGHTING_MOODS, WALL_IDS } from './walls';
export { clearanceGuides, formatClearanceGuide, nudgeItem } from './clearance';
export { snapshotFileName, isPngDataUrl, downloadDataUrl } from './snapshot';
export {
  countInstallations,
  formatInstallationSummary,
  isInstallationKind,
  isWallMountedKind,
  itemHiddenByCutaway,
  kitchenCounterVariant,
  nextKitchenCounterVariant,
  visiblePlanItems,
  wallForAttachedItem,
} from './placement';
export { compareDesign, findVariantSiblings } from './variants';
export { wallItemsBlockingOpenings, wallItemOverlapsOpening } from './openings-audit';
export { itemOutOfBounds, clearanceOutOfBounds } from './geometry';
export { duplicateAsVariant } from './factory';
export { FINISH_CATALOG, filterFinishCatalog, getFinishProduct, quantityForFinish } from './finish-catalog';
export { estimateRoomCost, formatPln } from './room-cost';
export { getFixturePrice } from './fixture-prices';
