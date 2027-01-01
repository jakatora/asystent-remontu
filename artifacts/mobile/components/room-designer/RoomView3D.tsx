import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, PixelRatio, View } from 'react-native';
import { GLView, type ExpoWebGLRenderingContext } from 'expo-gl';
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
import { draggedPosition, grabOffset, nativeTouchToNdc } from '@/features/room-designer/drag-math';
import { collidingIds } from '@/features/room-designer/geometry';
import { applyRoomEnvironment } from '@/features/room-designer/render-quality';
import { useOrbitCamera } from './useOrbitCamera';
import { SvgRoomFallback } from './SvgRoomFallback';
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
  captureRef?: React.MutableRefObject<((options?: RoomCaptureOptions) => Promise<string | null> | string | null) | null>;
}

const MAX_PIXELS = 1280 * 720;

function createRenderer(gl: ExpoWebGLRenderingContext): THREE.WebGLRenderer {
  const canvas = {
    width: gl.drawingBufferWidth,
    height: gl.drawingBufferHeight,
    style: {},
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    clientHeight: gl.drawingBufferHeight,
    clientWidth: gl.drawingBufferWidth,
    getContext: () => gl,
  };
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas as unknown as HTMLCanvasElement,
    context: gl as unknown as WebGLRenderingContext,
  });
  renderer.setSize(gl.drawingBufferWidth, gl.drawingBufferHeight, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  const pixels = gl.drawingBufferWidth * gl.drawingBufferHeight;
  if (pixels > MAX_PIXELS) {
    const scale = Math.sqrt(MAX_PIXELS / pixels);
    renderer.setSize(Math.max(1, Math.floor(gl.drawingBufferWidth * scale)), Math.max(1, Math.floor(gl.drawingBufferHeight * scale)), false);
  } else {
    renderer.setPixelRatio(Math.min(PixelRatio.get(), 2));
  }
  return renderer;
}

async function snapshotToDataUrl(gl: ExpoWebGLRenderingContext): Promise<string | null> {
  const snapshot = await GLView.takeSnapshotAsync(gl, { format: 'png' });
  const uri = typeof snapshot?.uri === 'string' ? snapshot.uri : null;
  if (!uri) return null;
  if (uri.startsWith('data:image')) return uri;
  const response = await fetch(uri);
  const blob = await response.blob();
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : null);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export function RoomView3D({
  design,
  cameraPreset,
  selectedItemId = null,
  onSelectItem,
  onMoveItem,
  captureRef,
}: RoomView3DProps) {
  const [aspect, setAspect] = useState(1.45);
  const orbit = useOrbitCamera(design, cameraPreset, aspect);
  const orbitRef = useRef(orbit);
  const designRef = useRef(design);
  const presetRef = useRef(cameraPreset);
  const selectedRef = useRef(selectedItemId);
  const onSelectRef = useRef(onSelectItem);
  const onMoveRef = useRef(onMoveItem);
  orbitRef.current = orbit;
  designRef.current = design;
  presetRef.current = cameraPreset;
  selectedRef.current = selectedItemId;
  onSelectRef.current = onSelectItem;
  onMoveRef.current = onMoveItem;

  const [failed, setFailed] = useState(false);
  const stateRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    root: THREE.Group;
    gl: ExpoWebGLRenderingContext;
    frame: number;
    builtKey: string;
  } | null>(null);
  const last = useRef({ x: 0, y: 0, moved: 0, localX: 0, localY: 0, itemId: null as string | null, pinch: 0, offsetX: 0, offsetY: 0 });
  const sizeRef = useRef({ width: 320, height: 280 });
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      const current = stateRef.current;
      if (current) {
        cancelAnimationFrame(current.frame);
        current.scene.remove(current.root);
        disposeObject(current.root);
        current.renderer.dispose();
      }
      stateRef.current = null;
      if (captureRef) captureRef.current = null;
    };
  }, [captureRef]);

  const touchNdc = (localX: number, localY: number, gl: ExpoWebGLRenderingContext) =>
    nativeTouchToNdc(
      localX,
      localY,
      sizeRef.current.width,
      sizeRef.current.height,
      gl.drawingBufferWidth,
      gl.drawingBufferHeight,
      PixelRatio.get()
    );

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (evt) => {
          const current = stateRef.current;
          const localX = evt.nativeEvent.locationX;
          const localY = evt.nativeEvent.locationY;
          let itemId: string | null = null;
          let offsetX = 0;
          let offsetY = 0;
          if (current) {
            const ndc = touchNdc(localX, localY, current.gl);
            itemId = pickItemFromScene(current.root, current.camera, ndc.x, ndc.y, designRef.current);
            const item = itemId ? designRef.current.items.find((entry) => entry.id === itemId) : undefined;
            const point = dragPointForItem(current.camera, ndc.x, ndc.y, item, designRef.current);
            if (item && point) {
              const offset = grabOffset(item, point);
              offsetX = offset.x;
              offsetY = offset.y;
            }
            if (itemId) onSelectRef.current?.(itemId);
          }
          const touches = evt.nativeEvent.touches ?? [];
          const pinch = touches.length >= 2 ? Math.hypot(touches[0].pageX - touches[1].pageX, touches[0].pageY - touches[1].pageY) : 0;
          last.current = {
            x: evt.nativeEvent.pageX,
            y: evt.nativeEvent.pageY,
            moved: 0,
            localX,
            localY,
            itemId,
            pinch,
            offsetX,
            offsetY,
          };
        },
        onPanResponderMove: (evt) => {
          const touches = evt.nativeEvent.touches ?? [];
          if (touches.length >= 2) {
            const pinch = Math.hypot(touches[0].pageX - touches[1].pageX, touches[0].pageY - touches[1].pageY);
            if (last.current.pinch > 0) orbitRef.current.zoom((last.current.pinch - pinch) * 0.02);
            last.current = { ...last.current, pinch, moved: last.current.moved + 1 };
            return;
          }
          const dx = evt.nativeEvent.pageX - last.current.x;
          const dy = evt.nativeEvent.pageY - last.current.y;
          last.current = {
            ...last.current,
            x: evt.nativeEvent.pageX,
            y: evt.nativeEvent.pageY,
            localX: evt.nativeEvent.locationX,
            localY: evt.nativeEvent.locationY,
            moved: last.current.moved + Math.hypot(dx, dy),
            pinch: 0,
          };
          if (last.current.moved < 5) return;
          if (last.current.itemId && onMoveRef.current && stateRef.current) {
            const ndc = touchNdc(last.current.localX, last.current.localY, stateRef.current.gl);
            const item = designRef.current.items.find((entry) => entry.id === last.current.itemId);
            const point = dragPointForItem(stateRef.current.camera, ndc.x, ndc.y, item, designRef.current);
            if (point) {
              const next = draggedPosition(point, { x: last.current.offsetX, y: last.current.offsetY });
              onMoveRef.current(last.current.itemId, next.x, next.y, false);
            }
            return;
          }
          orbitRef.current.orbit(dx, dy);
        },
        onPanResponderRelease: () => {
          const current = stateRef.current;
          if (!current) return;
          if (last.current.itemId && last.current.moved >= 5 && onMoveRef.current) {
            const ndc = touchNdc(last.current.localX, last.current.localY, current.gl);
            const item = designRef.current.items.find((entry) => entry.id === last.current.itemId);
            const point = dragPointForItem(current.camera, ndc.x, ndc.y, item, designRef.current);
            if (point) {
              const next = draggedPosition(point, { x: last.current.offsetX, y: last.current.offsetY });
              onMoveRef.current(last.current.itemId, next.x, next.y, true);
            }
            return;
          }
          if (last.current.moved >= 6 || !onSelectRef.current) return;
          const ndc = touchNdc(last.current.localX, last.current.localY, current.gl);
          onSelectRef.current(pickItemFromScene(current.root, current.camera, ndc.x, ndc.y, designRef.current));
        },
        onPanResponderTerminate: () => {
          last.current = { ...last.current, itemId: null, moved: 0 };
        },
      }),
    []
  );

  const onContextCreate = useCallback((gl: ExpoWebGLRenderingContext) => {
    try {
      const renderer = createRenderer(gl);
      renderer.setClearColor(lightingBackground(designRef.current.lightingMood), 1);
      const scene = new THREE.Scene();
      applyRoomEnvironment(renderer, scene, true);
      const camera = new THREE.PerspectiveCamera(42, gl.drawingBufferWidth / Math.max(gl.drawingBufferHeight, 1), 0.1, 80);
      const root = buildThreeRoom(designRef.current, presetRef.current);
      scene.add(root);
      stateRef.current = {
        renderer,
        scene,
        camera,
        root,
        gl,
        frame: 0,
        builtKey: '',
      };

      const applyCamera = (preset?: CameraPresetId) => {
        const current = stateRef.current;
        if (!current) return;
        if (preset) {
          const pose = cameraForPreset(preset, designRef.current);
          current.camera.fov = pose.fov;
          current.camera.position.set(pose.position[0], pose.position[1], pose.position[2]);
          current.camera.lookAt(pose.target[0], pose.target[1], pose.target[2]);
        } else {
          const cam = orbitRef.current;
          current.camera.fov = cam.fov;
          current.camera.position.set(cam.position[0], cam.position[1], cam.position[2]);
          current.camera.lookAt(cam.target[0], cam.target[1], cam.target[2]);
        }
        current.camera.aspect = sizeRef.current.width / Math.max(sizeRef.current.height, 1);
        current.camera.updateProjectionMatrix();
      };

      const tick = () => {
        const current = stateRef.current;
        if (!current || !alive.current) return;
        const designNow = designRef.current;
        const nextKey = JSON.stringify({
          id: designNow.id,
          updatedAt: designNow.updatedAt,
          items: designNow.items,
          openings: designNow.openings,
          finishes: [designNow.wallColor, designNow.wallFinish, designNow.wallOverrides, designNow.lightingMood, designNow.floorColor, designNow.floorFinish, designNow.lengthM, designNow.widthM, designNow.floorMaterialId, designNow.wallMaterialId, designNow.wallMaterialOverrides, designNow.floorTileDirection, designNow.wallTileDirection, designNow.floorTileOffset, designNow.wallTileOffset, designNow.wallTileHeightM],
          preset: presetRef.current,
        });
        if (nextKey !== current.builtKey) {
          current.scene.remove(current.root);
          disposeObject(current.root);
          current.root = buildThreeRoom(designNow, presetRef.current);
          current.scene.add(current.root);
          current.builtKey = nextKey;
        }
        if (current.gl.drawingBufferWidth > 0 && current.gl.drawingBufferHeight > 0) {
          current.camera.aspect = current.gl.drawingBufferWidth / current.gl.drawingBufferHeight;
        }
        applyCamera();
        updateWallCutaway(current.root, designNow, [current.camera.position.x, current.camera.position.y, current.camera.position.z], presetRef.current);
        const hits = collidingIds(designNow.items);
        highlightSelectedItem(current.root, selectedRef.current, hits);
        updatePlacementGuides(current.root, designNow, selectedRef.current, hits);
        current.renderer.setClearColor(lightingBackground(designNow.lightingMood), 1);
        current.renderer.render(current.scene, current.camera);
        current.gl.endFrameEXP();
        current.frame = requestAnimationFrame(tick);
      };
      tick();
      if (captureRef) {
        captureRef.current = async (options) => {
          const current = stateRef.current;
          if (!current) return null;
          try {
            applyCamera(options?.preset ?? 'isometric');
            updateWallCutaway(current.root, designRef.current, [current.camera.position.x, current.camera.position.y, current.camera.position.z], options?.preset ?? 'isometric');
            current.renderer.render(current.scene, current.camera);
            current.gl.endFrameEXP();
            return await snapshotToDataUrl(current.gl);
          } catch {
            return null;
          }
        };
      }
    } catch (error) {
      console.warn('[RoomView3D] GL init failed', error);
      setFailed(true);
    }
  }, [captureRef]);

  if (failed) {
    return <SvgRoomFallback design={design} cameraPreset={cameraPreset} />;
  }

  return (
    <View
      style={{ flex: 1, backgroundColor: lightingBackground(design.lightingMood), borderRadius: 16, overflow: 'hidden' }}
      onLayout={(e) => {
        sizeRef.current = { width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height };
        setAspect(e.nativeEvent.layout.width / Math.max(e.nativeEvent.layout.height, 1));
      }}
      {...pan.panHandlers}
      testID="room-view-3d"
    >
      <GLView style={{ flex: 1 }} onContextCreate={onContextCreate} />
    </View>
  );
}
