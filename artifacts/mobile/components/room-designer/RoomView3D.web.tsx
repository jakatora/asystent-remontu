import React, { createElement, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import * as THREE from 'three';
import {
  buildThreeRoom,
  disposeObject,
  dragPointForItem,
  highlightSelectedItem,
  lightingBackground,
  pickItemFromScene,
  updatePlacementGuides,
  updateWallCutaway,
} from '@/features/room-designer/three-builder';
import { cameraForPreset } from '@/features/room-designer/camera';
import { draggedPosition, grabOffset, viewPointToNdc } from '@/features/room-designer/drag-math';
import { collidingIds } from '@/features/room-designer/geometry';
import { applyRoomEnvironment } from '@/features/room-designer/render-quality';
import { useOrbitCamera } from './useOrbitCamera';
import type { CameraPresetId, RoomDesign } from '@/types/room-designer';

export interface RoomCaptureOptions {
  readonly preset?: CameraPresetId;
}

interface RoomView3DProps {
  design: RoomDesign;
  cameraPreset: CameraPresetId;
  selectedItemId?: string | null;
  onSelectItem?: (id: string | null) => void;
  onMoveItem?: (id: string, x: number, y: number, recordHistory: boolean) => void;
  captureRef?: React.MutableRefObject<((options?: RoomCaptureOptions) => string | null) | null>;
}

export function RoomView3D({
  design,
  cameraPreset,
  selectedItemId = null,
  onSelectItem,
  onMoveItem,
  captureRef,
}: RoomView3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [aspect, setAspect] = useState(1.45);
  const orbit = useOrbitCamera(design, cameraPreset, aspect);
  const orbitRef = useRef(orbit);
  const designRef = useRef(design);
  const presetRef = useRef(cameraPreset);
  const selectedRef = useRef(selectedItemId);
  const onSelectRef = useRef(onSelectItem);
  const onMoveRef = useRef(onMoveItem);
  const drag = useRef<{ x: number; y: number; pan: boolean; moved: number; itemId: string | null; offsetX: number; offsetY: number } | null>(null);
  orbitRef.current = orbit;
  designRef.current = design;
  presetRef.current = cameraPreset;
  selectedRef.current = selectedItemId;
  onSelectRef.current = onSelectItem;
  onMoveRef.current = onMoveItem;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor('#D6DEE8', 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#D6DEE8');
    applyRoomEnvironment(renderer, scene, false);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);
    let root = buildThreeRoom(designRef.current, presetRef.current);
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
    let lastW = 0;
    let lastH = 0;
    const tick = () => {
      if (canvas.clientWidth !== lastW || canvas.clientHeight !== lastH) {
        lastW = canvas.clientWidth;
        lastH = canvas.clientHeight;
        resize();
      }
      const current = designRef.current;
      const nextKey = JSON.stringify({
        id: current.id,
        updatedAt: current.updatedAt,
        items: current.items,
        openings: current.openings,
        finishes: [current.wallColor, current.wallFinish, current.wallOverrides, current.lightingMood, current.floorColor, current.floorFinish, current.lengthM, current.widthM, current.floorMaterialId, current.wallMaterialId, current.wallMaterialOverrides, current.floorTileDirection, current.wallTileDirection, current.floorTileOffset, current.wallTileOffset, current.wallTileHeightM],
        preset: presetRef.current,
      });
      if (nextKey !== builtKey) {
        scene.remove(root);
        disposeObject(root);
        root = buildThreeRoom(current, presetRef.current);
        scene.add(root);
        builtKey = nextKey;
      }
      const cam = orbitRef.current;
      camera.fov = cam.fov;
      camera.position.set(cam.position[0], cam.position[1], cam.position[2]);
      camera.lookAt(cam.target[0], cam.target[1], cam.target[2]);
      camera.updateProjectionMatrix();
      updateWallCutaway(root, current, cam.position, presetRef.current);
      const hits = collidingIds(current.items);
      highlightSelectedItem(root, selectedRef.current, hits);
      updatePlacementGuides(root, current, selectedRef.current, hits);
      const bg = lightingBackground(current.lightingMood);
      renderer.setClearColor(bg, 1);
      scene.background = new THREE.Color(bg);
      renderer.render(scene, camera);
      frame = requestAnimationFrame(tick);
    };
    tick();
    if (captureRef) {
      captureRef.current = (options) => {
        resize();
        if (options?.preset) {
          const pose = cameraForPreset(options.preset, designRef.current);
          camera.fov = pose.fov;
          camera.position.set(pose.position[0], pose.position[1], pose.position[2]);
          camera.lookAt(pose.target[0], pose.target[1], pose.target[2]);
          camera.updateProjectionMatrix();
          updateWallCutaway(root, designRef.current, pose.position, options.preset);
        }
        renderer.render(scene, camera);
        return canvas.toDataURL('image/png');
      };
    }

    const ndcFromEvent = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return viewPointToNdc(event.clientX - rect.left, event.clientY - rect.top, rect.width, rect.height);
    };
    const moveDraggedItem = (itemId: string, event: PointerEvent, offsetX: number, offsetY: number, recordHistory: boolean) => {
      const ndc = ndcFromEvent(event);
      const item = designRef.current.items.find((entry) => entry.id === itemId);
      const point = dragPointForItem(camera, ndc.x, ndc.y, item, designRef.current);
      if (!point || !onMoveRef.current) return;
      const next = draggedPosition(point, { x: offsetX, y: offsetY });
      onMoveRef.current(itemId, next.x, next.y, recordHistory);
    };
    const onPointerDown = (event: PointerEvent) => {
      const ndc = ndcFromEvent(event);
      const hitId = pickItemFromScene(root, camera, ndc.x, ndc.y, designRef.current);
      const item = hitId ? designRef.current.items.find((entry) => entry.id === hitId) : undefined;
      const point = dragPointForItem(camera, ndc.x, ndc.y, item, designRef.current);
      const offset = item && point ? grabOffset(item, point) : { x: 0, y: 0 };
      drag.current = {
        x: event.clientX,
        y: event.clientY,
        pan: event.shiftKey || event.button === 1,
        moved: 0,
        itemId: hitId,
        offsetX: offset.x,
        offsetY: offset.y,
      };
      canvas.style.cursor = hitId ? 'grabbing' : 'grab';
      canvas.dataset.dragging = hitId ? 'item' : 'camera';
      if (hitId) onSelectRef.current?.(hitId);
      canvas.setPointerCapture(event.pointerId);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!drag.current) return;
      const dx = event.clientX - drag.current.x;
      const dy = event.clientY - drag.current.y;
      drag.current = { ...drag.current, x: event.clientX, y: event.clientY, moved: drag.current.moved + Math.hypot(dx, dy) };
      if (drag.current.moved < 4) return;
      if (drag.current.itemId && onMoveRef.current) {
        moveDraggedItem(drag.current.itemId, event, drag.current.offsetX, drag.current.offsetY, false);
        return;
      }
      if (drag.current.pan) orbitRef.current.pan(dx, dy);
      else orbitRef.current.orbit(dx, dy);
    };
    const onPointerUp = (event: PointerEvent) => {
      const gesture = drag.current;
      drag.current = null;
      canvas.style.cursor = 'grab';
      canvas.dataset.dragging = '';
      if (!gesture) return;
      if (gesture.itemId && gesture.moved >= 4 && onMoveRef.current) {
        moveDraggedItem(gesture.itemId, event, gesture.offsetX, gesture.offsetY, true);
        return;
      }
      if (gesture.moved >= 5 || !onSelectRef.current) return;
      const ndc = ndcFromEvent(event);
      onSelectRef.current(pickItemFromScene(root, camera, ndc.x, ndc.y, designRef.current));
    };
    const onPointerCancel = () => {
      drag.current = null;
      canvas.style.cursor = 'grab';
      canvas.dataset.dragging = '';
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
      scene.remove(root);
      disposeObject(root);
      renderer.dispose();
    };
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: lightingBackground(design.lightingMood), borderRadius: 16, overflow: 'hidden' }} testID="room-view-3d">
      {selectedItemId && design.items.find((item) => item.id === selectedItemId) ? (
        <View testID="selected-item-position" style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }}>
          {createElement('span', null, `${design.items.find((item) => item.id === selectedItemId)!.kind}:${design.items.find((item) => item.id === selectedItemId)!.x.toFixed(2)},${design.items.find((item) => item.id === selectedItemId)!.y.toFixed(2)}`)}
        </View>
      ) : null}
      {createElement('canvas', {
        ref: canvasRef,
        style: { width: '100%', height: '100%', display: 'block', touchAction: 'none', cursor: 'grab' },
        'data-testid': 'room-canvas-3d',
      })}
    </View>
  );
}
