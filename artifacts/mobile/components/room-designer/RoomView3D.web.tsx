import {loadTilePhotos} from '@/features/room-designer/tile-texture';
import {loadMuralPhotos} from '@/features/room-designer/mural-texture';
import React, { createElement, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import * as THREE from 'three';
import {
  applyPreviewLift,
  buildThreeRoom,
  disposeObject,
  dragPointForItem,
  highlightSelectedItem,
  lightingBackground,
  pickItemFromScene,
  updateWallCutaway,
} from '@/features/room-designer/three-builder';
import { cameraForPreset, roomFov, topPlanContentShift } from '@/features/room-designer/camera';
import { fitTopPlanMarks, topPlanClipPlane, topPlanFrame } from '@/features/room-designer/top-plan';
import {
  clampMountBase,
  draggedPosition,
  grabOffset,
  rotateStepsFromDrag,
  viewPointToNdc,
} from '@/features/room-designer/drag-math';
import { collidingIds } from '@/features/room-designer/geometry';
import { canAdjustMount, itemBaseYM } from '@/features/room-designer/placement';
import { applyRoomEnvironment, environmentLevel, fitTexturesToRenderer } from '@/features/room-designer/render-quality';
import { renderWebRoomStill } from '@/features/room-designer/room-still';
import { detailFov } from '@/features/room-designer/detail-camera';
import { useOrbitCamera } from './useOrbitCamera';
import { Item3DHud } from './Item3DHud';
import type { CameraPresetId, RoomDesign } from '@/types/room-designer';

export interface RoomCaptureOptions {
  readonly preset?: CameraPresetId;
}

interface RoomView3DProps {
  detail?: boolean;
  focusWall?: import('@/types/room-designer').WallId;
  design: RoomDesign;
  cameraPreset: CameraPresetId;
  selectedItemId?: string | null;
  onSelectItem?: (id: string | null) => void;
  onMoveItem?: (id: string, x: number, y: number, recordHistory: boolean, baseM?: number) => void;
  onRotateItem?: (id: string, stepDeg: 15 | 90, direction?: 1 | -1, recordHistory?: boolean) => void;
  onLiftItem?: (id: string, baseM: number) => void;
  onFinishItemGesture?: (id: string) => void;
  onCancelItemGesture?: (id: string) => void;
  captureRef?: React.MutableRefObject<((options?: RoomCaptureOptions) => string | null) | null>;
}

type DragState = {
  x: number;
  y: number;
  pan: boolean;
  rotate: boolean;
  moved: number;
  itemId: string | null;
  offsetX: number;
  offsetY: number;
  offsetH: number;
  rotateCarry: number;
  gestureStarted: boolean;
};

export function RoomView3D({
  design,
  cameraPreset,
  selectedItemId = null,
  detail, focusWall,
  onSelectItem,
  onMoveItem,
  onRotateItem,
  onLiftItem,
  onFinishItemGesture,
  onCancelItemGesture,
  captureRef,
}: RoomView3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [aspect, setAspect] = useState(1.6);
  const draggingRef = useRef(false);
  const orbit = useOrbitCamera(design, cameraPreset,selectedItemId,detail,focusWall,aspect,draggingRef);
  const orbitRef = useRef(orbit);
  const designRef = useRef(design);
  const presetRef = useRef(cameraPreset);
  const selectedRef = useRef(selectedItemId);
  const onSelectRef = useRef(onSelectItem);
  const onMoveRef = useRef(onMoveItem);
  const onRotateRef = useRef(onRotateItem);
  const onFinishRef = useRef(onFinishItemGesture);
  const onCancelRef = useRef(onCancelItemGesture);
  const previewLift = useRef<{ id: string; baseM: number } | null>(null);
  const drag = useRef<DragState | null>(null);
  const [colliding, setColliding] = useState(false);
  orbitRef.current = orbit;
  designRef.current = design;
  presetRef.current = cameraPreset;
  selectedRef.current = selectedItemId;
  onSelectRef.current = detail ? undefined : onSelectItem;
  onMoveRef.current = detail ? undefined : onMoveItem;
  onRotateRef.current = detail ? undefined : onRotateItem;
  onFinishRef.current = detail ? undefined : onFinishItemGesture;
  onCancelRef.current = detail ? undefined : onCancelItemGesture;

  const selected = design.items.find((item) => item.id === selectedItemId);
  const hits = collidingIds(design.items, design.heightM);

  useEffect(() => {
    setColliding(Boolean(selectedItemId && hits.has(selectedItemId)));
  }, [selectedItemId, design]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const compact = Math.min(canvas.clientWidth || window.innerWidth, window.innerWidth) < 720;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: !compact, alpha: false, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compact ? 1.25 : 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = compact ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    renderer.setClearColor('#D6DEE8', 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = compact ? 0.92 : 1.05;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#D6DEE8');
    applyRoomEnvironment(renderer, scene, compact);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.08, 80);
    const topCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.08, 80);
    const viewCamera = () => (presetRef.current === 'top' ? topCamera : camera);
    renderer.localClippingEnabled = true;
    const topClip = topPlanClipPlane();
    const syncCameras = (
      position: readonly [number, number, number],
      target: readonly [number, number, number],
      fov: number,
      preset: CameraPresetId,
      radius: number
    ) => {
      camera.fov = fov;
      camera.position.set(position[0], position[1], position[2]);
      camera.up.set(0, 1, 0);
      camera.lookAt(target[0], target[1], target[2]);
      camera.updateProjectionMatrix();
      const base = cameraForPreset('top', designRef.current);
      const baseRadius = Math.hypot(base.position[0] - base.target[0], base.position[1] - base.target[1], base.position[2] - base.target[2]);
      const zoom = Math.max(0.45, baseRadius / Math.max(radius, 0.2));
      const { halfW, halfH } = topPlanFrame(designRef.current, camera.aspect, zoom, canvas.clientHeight || 280);
      topCamera.left = -halfW;
      topCamera.right = halfW;
      topCamera.top = halfH;
      topCamera.bottom = -halfH;
      const shift = topPlanContentShift(designRef.current);
      topCamera.position.set(target[0] + shift.x, Math.max(position[1], 6), target[2] + shift.z);
      topCamera.up.set(0, 0, -1);
      topCamera.lookAt(target[0] + shift.x, 0, target[2] + shift.z);
      topCamera.updateProjectionMatrix();
      renderer.clippingPlanes = preset === 'top' ? [topClip] : [];
      renderer.shadowMap.enabled = preset !== 'top';
    };
    let root = buildThreeRoom(designRef.current, presetRef.current);
    fitTexturesToRenderer(root, renderer);
    scene.add(root);
    let builtKey = '';

    const resize = () => {
      const width = canvas.clientWidth || 320;
      const height = canvas.clientHeight || 280;
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
      setAspect(camera.aspect);
    };
    resize();

    let frame = 0;
    let lastDesign: RoomDesign | undefined;
    let lastPose = '';
    const refresh = () => { lastPose=''; fitTexturesToRenderer(root, renderer); };
    loadMuralPhotos(root,refresh);
    loadTilePhotos(root,refresh);
    let lastW = 0;
    let lastH = 0;
    const tick = () => {
      if (canvas.clientWidth !== lastW || canvas.clientHeight !== lastH) {
        lastPose = '';
        lastW = canvas.clientWidth;
        lastH = canvas.clientHeight;
        resize();
      }
      const current = designRef.current;
      const poseKey = [
        presetRef.current,
        selectedRef.current,
        previewLift.current?.baseM ?? '',
        ...orbitRef.current.position,
        ...orbitRef.current.target,
      ].join('/');
      if (current === lastDesign && poseKey === lastPose) {
        frame = requestAnimationFrame(tick);
        return;
      }
      lastDesign = current;
      lastPose = poseKey;
      const nextKey = JSON.stringify({
        id: current.id,
        geometry: [
          current.shape,
          current.niche,
          current.cutout,
          current.heightM,
          current.tiles,
          current.showInstallations,
        ],
        items: current.items,
        openings: current.openings,
        murals: current.murals,
        finishes: [
          current.wallColor,
          current.wallFinish,
          current.wallOverrides,
          current.lightingMood,
          current.floorColor,
          current.floorFinish,
          current.lengthM,
          current.widthM,
          current.floorMaterialId,
          current.wallMaterialId,
          current.ceilingPaintId,
          current.wallMaterialOverrides,
          current.tilePhotos,
          current.floorTileDirection,
          current.wallTileDirection,
          current.floorTileOffset,
          current.floorTileGrid,
          current.wallTileGrid,
          current.wallTileOffset,
          current.wallTileHeightM,
          current.wallTileZones,
        ],
      });
      if (nextKey !== builtKey) {
        scene.remove(root);
        disposeObject(root);
        root = buildThreeRoom(current, presetRef.current);
        fitTexturesToRenderer(root, renderer);
        scene.add(root);
        loadMuralPhotos(root,refresh);
        loadTilePhotos(root,refresh);
        builtKey = nextKey;
      }
      const cam = orbitRef.current;
      const fov = cam.detail ? detailFov(cam.fov, camera.aspect) : roomFov(cam.fov, camera.aspect, presetRef.current, current);
      syncCameras(cam.position, cam.target, fov, presetRef.current, Math.hypot(cam.position[0] - cam.target[0], cam.position[1] - cam.target[1], cam.position[2] - cam.target[2]));
      updateWallCutaway(root, current, cam.position, presetRef.current, cam.detail ? selectedRef.current : null);
      if (presetRef.current === 'top') fitTopPlanMarks(root, canvas.clientHeight || 280, topCamera.top);
      applyPreviewLift(root, previewLift.current?.id ?? null, previewLift.current?.baseM ?? null);
      const collidingNow = collidingIds(current.items, current.heightM);
      highlightSelectedItem(root, cam.detail ? null : selectedRef.current, collidingNow);
      scene.environmentIntensity = environmentLevel(compact, current.lightingMood === 'evening');
      renderer.toneMappingExposure = current.lightingMood === 'evening' ? (compact ? 0.46 : 0.9) : compact ? 0.92 : 1.05;
      const bg = lightingBackground(current.lightingMood);
      renderer.setClearColor(bg, 1);
      scene.background = new THREE.Color(bg);
      const frameStarted = performance.now();
      renderer.render(scene, viewCamera());
      canvas.dataset.frameMs = (performance.now() - frameStarted).toFixed(2);
      canvas.dataset.drawCalls = String(renderer.info.render.calls);
      canvas.dataset.triangles = String(renderer.info.render.triangles);
      canvas.dataset.textures = String(renderer.info.memory.textures);
      canvas.dataset.geometries = String(renderer.info.memory.geometries);
      const selectedItem = current.items.find((item) => item.id === selectedRef.current);
      canvas.dataset.selectedId = selectedRef.current ?? '';
      canvas.dataset.selectedX = selectedItem ? selectedItem.x.toFixed(3) : '';
      canvas.dataset.selectedY = selectedItem ? selectedItem.y.toFixed(3) : '';
      canvas.dataset.selectedRot = selectedItem ? String(selectedItem.rotationDeg) : '';
      canvas.dataset.selectedMount = selectedItem ? itemBaseYM(selectedItem, current.heightM).toFixed(3) : '';
      canvas.dataset.colliding = selectedRef.current && collidingNow.has(selectedRef.current) ? '1' : '0';
      frame = requestAnimationFrame(tick);
    };
    tick();
    const captureStill = (options?: RoomCaptureOptions) => {
      resize();
      if (options?.preset) {
        const pose = cameraForPreset(options.preset, designRef.current);
        const radius = Math.hypot(pose.position[0] - pose.target[0], pose.position[1] - pose.target[1], pose.position[2] - pose.target[2]);
        syncCameras(pose.position, pose.target, roomFov(pose.fov, camera.aspect, options.preset, designRef.current), options.preset, radius);
        updateWallCutaway(root, designRef.current, pose.position, options.preset);
      }
      lastPose = '';
      return renderWebRoomStill({
        renderer,
        scene,
        camera: viewCamera(),
        root,
        width: canvas.clientWidth || 320,
        height: canvas.clientHeight || 280,
      });
    };
    if (captureRef) captureRef.current = captureStill;
    (window as Window & { __asystentCaptureRoomStill?: typeof captureStill }).__asystentCaptureRoomStill = captureStill;

    const ndcFromEvent = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return viewPointToNdc(event.clientX - rect.left, event.clientY - rect.top, rect.width, rect.height);
    };
    const applyItemDrag = (itemId: string, event: PointerEvent, state: DragState, recordHistory: boolean) => {
      const ndc = ndcFromEvent(event);
      const item = designRef.current.items.find((entry) => entry.id === itemId);
      const point = dragPointForItem(viewCamera(), ndc.x, ndc.y, item, designRef.current);
      if (!point || !item) return;
      const next = draggedPosition(point, { x: state.offsetX, y: state.offsetY });
      // Height joins the same move only when the item can actually change mount height.
      // wall-light-point snaps to the wall, but canAdjustMount is false, so baseM stays off.
      const baseM = canAdjustMount(item)
        ? clampMountBase(point.height + state.offsetH, item.heightM, designRef.current.heightM)
        : undefined;
      onMoveRef.current?.(itemId, next.x, next.y, recordHistory, baseM);
      state.gestureStarted = true;
      if (baseM != null) {
        previewLift.current = recordHistory ? null : { id: itemId, baseM };
        lastPose = '';
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      const ndc = ndcFromEvent(event);
      const hitId = pickItemFromScene(root, viewCamera(), ndc.x, ndc.y, designRef.current);
      const item = hitId ? designRef.current.items.find((entry) => entry.id === hitId) : undefined;
      const point = dragPointForItem(viewCamera(), ndc.x, ndc.y, item, designRef.current);
      const offset = item && point ? grabOffset(item, point) : { x: 0, y: 0 };
      const base = item ? itemBaseYM(item, designRef.current.heightM) : 0;
      drag.current = {
        x: event.clientX,
        y: event.clientY,
        pan: event.shiftKey || event.button === 1,
        rotate: Boolean(hitId && (event.altKey || event.ctrlKey || event.metaKey)),
        moved: 0,
        itemId: hitId,
        offsetX: offset.x,
        offsetY: offset.y,
        offsetH: item && point ? base - point.height : 0,
        rotateCarry: 0,
        gestureStarted: false,
      };
      canvas.style.cursor = hitId ? 'grabbing' : 'grab';
      canvas.dataset.dragging = hitId ? (drag.current.rotate ? 'rotate' : 'item') : 'camera';
      draggingRef.current = true;
      canvas.setPointerCapture(event.pointerId);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!drag.current) return;
      const dx = event.clientX - drag.current.x;
      const dy = event.clientY - drag.current.y;
      drag.current = {
        ...drag.current,
        x: event.clientX,
        y: event.clientY,
        moved: drag.current.moved + Math.hypot(dx, dy),
        rotateCarry: drag.current.rotateCarry + dx,
      };
      if (drag.current.moved < 4) return;
      if (drag.current.itemId && drag.current.rotate && onRotateRef.current) {
        const steps = rotateStepsFromDrag(drag.current.rotateCarry, 15);
        if (steps !== 0) {
          const direction: 1 | -1 = steps > 0 ? 1 : -1;
          for (let i = 0; i < Math.abs(steps); i++) onRotateRef.current(drag.current.itemId, 15, direction, false);
          drag.current = { ...drag.current, rotateCarry: drag.current.rotateCarry - steps * 8, gestureStarted: true };
        }
        return;
      }
      if (drag.current.itemId && onMoveRef.current) {
        applyItemDrag(drag.current.itemId, event, drag.current, false);
        return;
      }
      if (drag.current.pan) orbitRef.current.pan(dx, dy);
      else orbitRef.current.orbit(dx, dy);
    };
    const finishDrag = (event: PointerEvent | null) => {
      const gesture = drag.current;
      drag.current = null;
      draggingRef.current = false;
      canvas.style.cursor = 'grab';
      canvas.dataset.dragging = '';
      if (!gesture) return;
      if (gesture.itemId && gesture.moved >= 4 && gesture.rotate) {
        if (gesture.gestureStarted) onFinishRef.current?.(gesture.itemId);
        onSelectRef.current?.(gesture.itemId);
        return;
      }
      if (gesture.itemId && gesture.moved >= 4 && onMoveRef.current && event) {
        applyItemDrag(gesture.itemId, event, gesture, true);
        onFinishRef.current?.(gesture.itemId);
        onSelectRef.current?.(gesture.itemId);
        return;
      }
      if (gesture.itemId && gesture.gestureStarted) onFinishRef.current?.(gesture.itemId);
      previewLift.current = null;
      if (gesture.moved >= 5 || !onSelectRef.current) return;
      // Select after pointer-up so a wall item does not reface the camera mid-gesture.
      if (gesture.itemId) {
        onSelectRef.current(gesture.itemId);
        return;
      }
      if (!event) {
        onSelectRef.current(null);
        return;
      }
      const ndc = ndcFromEvent(event);
      onSelectRef.current(pickItemFromScene(root, viewCamera(), ndc.x, ndc.y, designRef.current));
    };
    const onPointerUp = (event: PointerEvent) => finishDrag(event);
    const onPointerCancel = () => {
      const gesture = drag.current;
      drag.current = null;
      draggingRef.current = false;
      previewLift.current = null;
      canvas.style.cursor = 'grab';
      canvas.dataset.dragging = '';
      if (gesture?.itemId && gesture.gestureStarted) onCancelRef.current?.(gesture.itemId);
    };
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      orbitRef.current.zoom(event.deltaY * 0.01);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerCancel);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.style.cursor = 'grab';
    window.addEventListener('resize', resize);
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => resize()) : null;
    observer?.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerCancel);
      canvas.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', resize);
      observer?.disconnect();
      if (captureRef) captureRef.current = null;
      delete (window as Window & { __asystentCaptureRoomStill?: unknown }).__asystentCaptureRoomStill;
      scene.remove(root);
      disposeObject(root);
      renderer.dispose();
    };
  }, []);

  const rotate = (stepDeg: 15 | 90) => {
    if (!selectedItemId) return;
    onRotateItem?.(selectedItemId, stepDeg, 1, false);
    onFinishItemGesture?.(selectedItemId);
  };
  const lift = (delta: number) => {
    if (!selected || !onLiftItem) return;
    const next = clampMountBase(itemBaseYM(selected, design.heightM) + delta, selected.heightM, design.heightM);
    onLiftItem(selected.id, next);
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: lightingBackground(design.lightingMood),
        borderRadius: 16,
        overflow: 'hidden',
      }}
      testID="room-view-3d"
    >
      {createElement('canvas', {
        ref: canvasRef,
        style: { width: '100%', height: '100%', display: 'block', touchAction: 'none' },
      })}
      <Item3DHud
        visible={!detail && Boolean(selected)}
        wallMounted={Boolean(selected && canAdjustMount(selected))}
        colliding={colliding}
        onRotate15={() => rotate(15)}
        onRotate90={() => rotate(90)}
        onLiftUp={() => lift(0.05)}
        onLiftDown={() => lift(-0.05)}
      />
    </View>
  );
}
