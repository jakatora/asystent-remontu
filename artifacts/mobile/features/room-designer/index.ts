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
export { buildSceneGraph, sceneItemIds } from './scene3d';
export { ARRANGEMENT_TEMPLATES, createArrangement } from './templates';
export type { ArrangementId, ArrangementTemplate } from './templates';
export { createFloorTexture, createWallTexture } from './textures';
export { pickItemId, highlightSelectedItem } from './three-builder';
