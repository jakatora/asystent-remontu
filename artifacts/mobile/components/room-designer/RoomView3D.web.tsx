import {loadTilePhotos} from '@/features/room-designer/tile-texture';
import {loadMuralPhotos} from '@/features/room-designer/mural-texture';
import React, { createElement, useEffect, useRef } from 'react';
import { View } from 'react-native';
import * as THREE from 'three';
import {
  buildThreeRoom,
  disposeObject,
  floorPointFromNdc,
  highlightSelectedItem,
  lightingBackground,
  pickItemId,
  updateWallCutaway,
} from '@/features/room-designer/three-builder';
import { cameraForPreset, roomFov } from '@/features/room-designer/camera';
import { applyRoomEnvironment, environmentLevel } from '@/features/room-designer/render-quality';
import { detailFov } from '@/features/room-designer/detail-camera';
import { useOrbitCamera } from './useOrbitCamera';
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
  onMoveItem?: (id: string, x: number, y: number, recordHistory: boolean) => void;
  captureRef?: React.MutableRefObject<((options?: RoomCaptureOptions) => string | null) | null>;
}

export function RoomView3D({
  design,
  cameraPreset,
  selectedItemId = null,
  detail, focusWall,
  onSelectItem,
  onMoveItem,
  captureRef,
}: RoomView3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const orbit = useOrbitCamera(design, cameraPreset,selectedItemId,detail,focusWall);
  const orbitRef = useRef(orbit);
  const designRef = useRef(design);
  const presetRef = useRef(cameraPreset);
  const selectedRef = useRef(selectedItemId);
  const onSelectRef = useRef(onSelectItem);
  const onMoveRef = useRef(onMoveItem);
  const drag = useRef<{ x: number; y: number; pan: boolean; moved: number; itemId: string | null } | null>(null);
  orbitRef.current = orbit;
  designRef.current = design;
  presetRef.current = cameraPreset;
  selectedRef.current = selectedItemId;
  onSelectRef.current = detail ? undefined : onSelectItem;
  onMoveRef.current = detail ? undefined : onMoveItem;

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
    };
    resize();

    let frame = 0;
    let lastDesign: RoomDesign | undefined;
    let lastPose = '';
    const refresh = () => { lastPose=''; };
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
        preset: presetRef.current,
      });
      if (nextKey !== builtKey) {
        scene.remove(root);
        disposeObject(root);
        root = buildThreeRoom(current, presetRef.current);
        scene.add(root);
        loadMuralPhotos(root,refresh);
        loadTilePhotos(root,refresh);
        builtKey = nextKey;
      }
      const cam = orbitRef.current;
      camera.fov = cam.detail ? detailFov(cam.fov, camera.aspect) : roomFov(cam.fov, camera.aspect, presetRef.current, current);
      camera.position.set(cam.position[0], cam.position[1], cam.position[2]);
      camera.lookAt(cam.target[0], cam.target[1], cam.target[2]);
      camera.updateProjectionMatrix();
      updateWallCutaway(root, current, cam.position, presetRef.current, cam.detail ? selectedRef.current : null);
      highlightSelectedItem(root, cam.detail ? null : selectedRef.current);
      scene.environmentIntensity = environmentLevel(false, current.lightingMood === 'evening');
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
          camera.fov = roomFov(pose.fov, camera.aspect, options.preset, designRef.current);
          camera.position.set(pose.position[0], pose.position[1], pose.position[2]);
          camera.lookAt(pose.target[0], pose.target[1], pose.target[2]);
          camera.updateProjectionMatrix();
          updateWallCutaway(root, designRef.current, pose.position, options.preset);
        }
        renderer.render(scene, camera);
        lastPose = '';
        return canvas.toDataURL('image/png');
      };
    }

    const ndcFromEvent = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
        y: -((event.clientY - rect.top) / rect.height) * 2 + 1,
      };
    };
    const onPointerDown = (event: PointerEvent) => {
      const ndc = ndcFromEvent(event);
      const hitId = pickItemId(root, camera, ndc.x, ndc.y);
      drag.current = {
        x: event.clientX,
        y: event.clientY,
        pan: event.shiftKey || event.button === 1,
        moved: 0,
        itemId: hitId,
      };
      if (hitId) onSelectRef.current?.(hitId);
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
      };
      if (drag.current.moved < 4) return;
      if (drag.current.itemId && onMoveRef.current) {
        const ndc = ndcFromEvent(event);
        const point = floorPointFromNdc(camera, ndc.x, ndc.y);
        if (point) onMoveRef.current(drag.current.itemId, point.x, point.y, false);
        return;
      }
      if (drag.current.pan) orbitRef.current.pan(dx, dy);
      else orbitRef.current.orbit(dx, dy);
    };
    const onPointerUp = (event: PointerEvent) => {
      const gesture = drag.current;
      drag.current = null;
      if (!gesture) return;
      if (gesture.itemId && gesture.moved >= 4 && onMoveRef.current) {
        const ndc = ndcFromEvent(event);
        const point = floorPointFromNdc(camera, ndc.x, ndc.y);
        if (point) onMoveRef.current(gesture.itemId, point.x, point.y, true);
        return;
      }
      if (gesture.moved >= 5 || !onSelectRef.current) return;
      const ndc = ndcFromEvent(event);
      onSelectRef.current(pickItemId(root, camera, ndc.x, ndc.y));
    };
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      orbitRef.current.zoom(event.deltaY * 0.01);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', resize);
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => resize()) : null;
    observer?.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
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
    </View>
  );
}
