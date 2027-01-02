import {loadTilePhotos} from '@/features/room-designer/tile-texture';
import {loadMuralPhotos} from '@/features/room-designer/mural-texture';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, PixelRatio, View } from 'react-native';
import { GLView, type ExpoWebGLRenderingContext } from 'expo-gl';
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
  nativeTouchToNdc,
  pointerAngleDeg,
  rotateStepsFromTwist,
  shortestAngleDelta,
} from '@/features/room-designer/drag-math';
import { collidingIds } from '@/features/room-designer/geometry';
import { canAdjustMount, itemBaseYM } from '@/features/room-designer/placement';
import { applyRoomEnvironment, environmentLevel, fitTexturesToRenderer } from '@/features/room-designer/render-quality';
import { prepareRoomStill, renderOffscreenRoomStill } from '@/features/room-designer/room-still';
import { detailFov } from '@/features/room-designer/detail-camera';
import { useOrbitCamera } from './useOrbitCamera';
import { SvgRoomFallback } from './SvgRoomFallback';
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
  captureRef?: React.MutableRefObject<
    ((options?: RoomCaptureOptions) => Promise<string | null> | string | null) | null
  >;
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
    renderer.setSize(
      Math.max(1, Math.floor(gl.drawingBufferWidth * scale)),
      Math.max(1, Math.floor(gl.drawingBufferHeight * scale)),
      false
    );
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
  detail, focusWall,
  onSelectItem,
  onMoveItem,
  onRotateItem,
  onLiftItem,
  onFinishItemGesture,
  onCancelItemGesture,
  captureRef,
}: RoomView3DProps) {
  const [aspect, setAspect] = useState(0.7);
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
  orbitRef.current = orbit;
  designRef.current = design;
  presetRef.current = cameraPreset;
  selectedRef.current = selectedItemId;
  onSelectRef.current = detail ? undefined : onSelectItem;
  onMoveRef.current = detail ? undefined : onMoveItem;
  onRotateRef.current = detail ? undefined : onRotateItem;
  onFinishRef.current = detail ? undefined : onFinishItemGesture;
  onCancelRef.current = detail ? undefined : onCancelItemGesture;

  const [failed, setFailed] = useState(false);
  const stateRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.Camera;
    perspective: THREE.PerspectiveCamera;
    topCamera: THREE.OrthographicCamera;
    root: THREE.Group;
    gl: ExpoWebGLRenderingContext;
    frame: number;
    builtKey: string;
  } | null>(null);
  const last = useRef({
    x: 0,
    y: 0,
    moved: 0,
    localX: 0,
    localY: 0,
    itemId: null as string | null,
    pinch: 0,
    twist: 0,
    twistCarry: 0,
    offsetX: 0,
    offsetY: 0,
    offsetH: 0,
    gestureStarted: false,
    rotated: false,
  });
  const sizeRef = useRef({ width: 320, height: 280 });
  const alive = useRef(true);
  const selected = design.items.find((item) => item.id === selectedItemId);
  const colliding = Boolean(selectedItemId && collidingIds(design.items, design.heightM).has(selectedItemId));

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

  const applyItemDrag = (itemId: string, localX: number, localY: number, recordHistory: boolean) => {
    const current = stateRef.current;
    if (!current) return;
    const ndc = touchNdc(localX, localY, current.gl);
    const item = designRef.current.items.find((entry) => entry.id === itemId);
    const point = dragPointForItem(current.camera, ndc.x, ndc.y, item, designRef.current);
    if (!point || !item) return;
    const next = draggedPosition(point, { x: last.current.offsetX, y: last.current.offsetY });
    const baseM = canAdjustMount(item)
      ? clampMountBase(point.height + last.current.offsetH, item.heightM, designRef.current.heightM)
      : undefined;
    onMoveRef.current?.(itemId, next.x, next.y, recordHistory, baseM);
    last.current.gestureStarted = true;
    if (baseM != null) previewLift.current = recordHistory ? null : { id: itemId, baseM };
  };

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (evt) => {
          draggingRef.current = true;
          const current = stateRef.current;
          const localX = evt.nativeEvent.locationX;
          const localY = evt.nativeEvent.locationY;
          let itemId: string | null = null;
          let offsetX = 0;
          let offsetY = 0;
          let offsetH = 0;
          if (current) {
            const ndc = touchNdc(localX, localY, current.gl);
            itemId = pickItemFromScene(current.root, current.camera, ndc.x, ndc.y, designRef.current);
            const item = itemId ? designRef.current.items.find((entry) => entry.id === itemId) : undefined;
            const point = dragPointForItem(current.camera, ndc.x, ndc.y, item, designRef.current);
            if (item && point) {
              const offset = grabOffset(item, point);
              offsetX = offset.x;
              offsetY = offset.y;
              offsetH = itemBaseYM(item, designRef.current.heightM) - point.height;
            }
          }
          const touches = evt.nativeEvent.touches ?? [];
          const pinch =
            touches.length >= 2 ? Math.hypot(touches[0].pageX - touches[1].pageX, touches[0].pageY - touches[1].pageY) : 0;
          const twist =
            touches.length >= 2 ? pointerAngleDeg(touches[0].pageX, touches[0].pageY, touches[1].pageX, touches[1].pageY) : 0;
          last.current = {
            x: evt.nativeEvent.pageX,
            y: evt.nativeEvent.pageY,
            moved: 0,
            localX,
            localY,
            itemId,
            pinch,
            twist,
            twistCarry: 0,
            offsetX,
            offsetY,
            offsetH,
            gestureStarted: false,
            rotated: false,
          };
        },
        onPanResponderMove: (evt) => {
          const touches = evt.nativeEvent.touches ?? [];
          if (touches.length >= 2) {
            const pinch = Math.hypot(touches[0].pageX - touches[1].pageX, touches[0].pageY - touches[1].pageY);
            const twist = pointerAngleDeg(touches[0].pageX, touches[0].pageY, touches[1].pageX, touches[1].pageY);
            const pinchDelta = last.current.pinch > 0 ? Math.abs(pinch - last.current.pinch) : 0;
            const twistDelta = last.current.twist ? shortestAngleDelta(last.current.twist, twist) : 0;
            const selectedId = last.current.itemId ?? selectedRef.current;
            if (selectedId && onRotateRef.current && Math.abs(twistDelta) > pinchDelta * 0.35) {
              const carry = last.current.twistCarry + twistDelta;
              const steps = rotateStepsFromTwist(carry, 15);
              if (steps !== 0) {
                const direction: 1 | -1 = steps > 0 ? 1 : -1;
                for (let i = 0; i < Math.abs(steps); i++) onRotateRef.current(selectedId, 15, direction, false);
              }
              last.current = {
                ...last.current,
                pinch,
                twist,
                twistCarry: steps !== 0 ? carry - steps * 15 : carry,
                moved: last.current.moved + 1,
                rotated: last.current.rotated || steps !== 0,
                gestureStarted: last.current.gestureStarted || steps !== 0,
              };
              return;
            }
            if (last.current.pinch > 0) orbitRef.current.zoom((last.current.pinch - pinch) * 0.02);
            last.current = { ...last.current, pinch, twist, moved: last.current.moved + 1 };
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
            applyItemDrag(last.current.itemId, last.current.localX, last.current.localY, false);
            return;
          }
          orbitRef.current.orbit(dx, dy);
        },
        onPanResponderRelease: () => {
          draggingRef.current = false;
          const current = stateRef.current;
          if (!current) return;
          if (last.current.rotated && (last.current.itemId || selectedRef.current)) {
            const id = last.current.itemId ?? selectedRef.current;
            if (id) onFinishRef.current?.(id);
            if (id) onSelectRef.current?.(id);
            previewLift.current = null;
            return;
          }
          if (last.current.itemId && last.current.moved >= 5 && onMoveRef.current) {
            applyItemDrag(last.current.itemId, last.current.localX, last.current.localY, true);
            onFinishRef.current?.(last.current.itemId);
            onSelectRef.current?.(last.current.itemId);
            return;
          }
          previewLift.current = null;
          if (last.current.moved >= 6 || !onSelectRef.current) return;
          if (last.current.itemId) {
            onSelectRef.current(last.current.itemId);
            return;
          }
          const ndc = touchNdc(last.current.localX, last.current.localY, current.gl);
          onSelectRef.current(pickItemFromScene(current.root, current.camera, ndc.x, ndc.y, designRef.current));
        },
        onPanResponderTerminate: () => {
          draggingRef.current = false;
          const id = last.current.itemId ?? (last.current.rotated ? selectedRef.current : null);
          if (id && last.current.gestureStarted) onCancelRef.current?.(id);
          previewLift.current = null;
          last.current = { ...last.current, itemId: null, moved: 0, gestureStarted: false, rotated: false };
        },
      }),
    []
  );

  const onContextCreate = useCallback(
    (gl: ExpoWebGLRenderingContext) => {
      try {
        const renderer = createRenderer(gl);
        renderer.setClearColor(lightingBackground(designRef.current.lightingMood), 1);
        const scene = new THREE.Scene();
        applyRoomEnvironment(renderer, scene, true);
        const perspective = new THREE.PerspectiveCamera(
          42,
          gl.drawingBufferWidth / Math.max(gl.drawingBufferHeight, 1),
          0.08,
          80
        );
        const topCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.08, 80);
        const topClip = topPlanClipPlane();
        renderer.localClippingEnabled = true;
        const root = buildThreeRoom(designRef.current, presetRef.current);
        fitTexturesToRenderer(root, renderer);
        scene.add(root);
        loadMuralPhotos(root, () => fitTexturesToRenderer(root, renderer));
        loadTilePhotos(root, () => fitTexturesToRenderer(root, renderer));
        stateRef.current = {
          renderer,
          scene,
          camera: perspective,
          perspective,
          topCamera,
          root,
          gl,
          frame: 0,
          builtKey: '',
        };

        const applyCamera = (preset?: CameraPresetId) => {
          const current = stateRef.current;
          if (!current) return;
          const activePreset = preset ?? presetRef.current;
          const pose = preset ? cameraForPreset(preset, designRef.current) : null;
          const cam = orbitRef.current;
          const position = pose ? pose.position : cam.position;
          const target = pose ? pose.target : cam.target;
          const aspect = sizeRef.current.width / Math.max(sizeRef.current.height, 1);
          current.perspective.aspect = aspect;
          current.perspective.fov = pose
            ? pose.fov
            : cam.fov;
          current.perspective.fov = !preset && cam.detail ? detailFov(current.perspective.fov, aspect) : roomFov(current.perspective.fov, aspect, activePreset, designRef.current);
          current.perspective.position.set(position[0], position[1], position[2]);
          current.perspective.up.set(0, 1, 0);
          current.perspective.lookAt(target[0], target[1], target[2]);
          current.perspective.updateProjectionMatrix();
          const base = cameraForPreset('top', designRef.current);
          const baseRadius = Math.hypot(base.position[0] - base.target[0], base.position[1] - base.target[1], base.position[2] - base.target[2]);
          const radius = Math.hypot(position[0] - target[0], position[1] - target[1], position[2] - target[2]);
          const { halfW, halfH } = topPlanFrame(
            designRef.current,
            aspect,
            Math.max(0.45, baseRadius / Math.max(radius, 0.2)),
            Math.max(1, sizeRef.current.height)
          );
          current.topCamera.left = -halfW;
          current.topCamera.right = halfW;
          current.topCamera.top = halfH;
          current.topCamera.bottom = -halfH;
          const shift = topPlanContentShift(designRef.current);
          current.topCamera.position.set(target[0] + shift.x, Math.max(position[1], 6), target[2] + shift.z);
          current.topCamera.up.set(0, 0, -1);
          current.topCamera.lookAt(target[0] + shift.x, 0, target[2] + shift.z);
          current.topCamera.updateProjectionMatrix();
          current.camera = activePreset === 'top' ? current.topCamera : current.perspective;
          current.renderer.clippingPlanes = activePreset === 'top' ? [topClip] : [];
          current.renderer.shadowMap.enabled = activePreset !== 'top';
        };

        const tick = () => {
          const current = stateRef.current;
          if (!current || !alive.current) return;
          const viewH = Math.max(1, sizeRef.current.height);
          const bufferW = current.gl.drawingBufferWidth;
          const bufferH = current.gl.drawingBufferHeight;
          if (bufferW > 0 && bufferH > 0) current.renderer.setSize(bufferW, bufferH, false);
          const designNow = designRef.current;
          const nextKey = JSON.stringify({
            id: designNow.id,
            geometry: [
              designNow.shape,
              designNow.niche,
              designNow.cutout,
              designNow.heightM,
              designNow.tiles,
              designNow.showInstallations,
            ],
            items: designNow.items,
            openings: designNow.openings,
            murals: designNow.murals,
            finishes: [
              designNow.wallColor,
              designNow.wallFinish,
              designNow.wallOverrides,
              designNow.lightingMood,
              designNow.floorColor,
              designNow.floorFinish,
              designNow.lengthM,
              designNow.widthM,
              designNow.floorMaterialId,
              designNow.wallMaterialId,
              designNow.ceilingPaintId,
              designNow.wallMaterialOverrides,
              designNow.tilePhotos,
              designNow.floorTileDirection,
              designNow.wallTileDirection,
              designNow.floorTileOffset,
              designNow.floorTileGrid,
              designNow.wallTileGrid,
              designNow.wallTileOffset,
              designNow.wallTileHeightM,
              designNow.wallTileZones,
            ],
          });
          if (nextKey !== current.builtKey) {
            current.scene.remove(current.root);
            disposeObject(current.root);
            current.root = buildThreeRoom(designNow, presetRef.current);
            fitTexturesToRenderer(current.root, current.renderer);
            current.scene.add(current.root);
            loadMuralPhotos(current.root, () => fitTexturesToRenderer(current.root, current.renderer));
            loadTilePhotos(current.root, () => fitTexturesToRenderer(current.root, current.renderer));
            current.builtKey = nextKey;
          }
          applyCamera();
          updateWallCutaway(
            current.root,
            designNow,
            [current.camera.position.x, current.camera.position.y, current.camera.position.z],
            presetRef.current, orbitRef.current.detail ? selectedRef.current : null
          );
          if (presetRef.current === 'top') fitTopPlanMarks(current.root, viewH, current.topCamera.top);
          applyPreviewLift(current.root, previewLift.current?.id ?? null, previewLift.current?.baseM ?? null);
          highlightSelectedItem(
            current.root,
            orbitRef.current.detail ? null : selectedRef.current,
            collidingIds(designNow.items, designNow.heightM)
          );
          current.scene.environmentIntensity = environmentLevel(true, designNow.lightingMood === 'evening');
          current.renderer.toneMappingExposure = designNow.lightingMood === 'evening' ? 0.46 : 1;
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
              applyCamera(options?.preset ?? presetRef.current);
              updateWallCutaway(
                current.root,
                designRef.current,
                [current.camera.position.x, current.camera.position.y, current.camera.position.z],
                options?.preset ?? presetRef.current
              );
              try {
                return renderOffscreenRoomStill({
                  renderer: current.renderer,
                  scene: current.scene,
                  camera: current.camera,
                  root: current.root,
                  width: current.gl.drawingBufferWidth,
                  height: current.gl.drawingBufferHeight,
                });
              } catch {
                const restore = prepareRoomStill(current.root);
                try {
                  current.renderer.render(current.scene, current.camera);
                  current.gl.endFrameEXP();
                  return await snapshotToDataUrl(current.gl);
                } finally {
                  restore();
                }
              }
            } catch {
              return null;
            }
          };
        }
      } catch (error) {
        console.warn('[RoomView3D] GL init failed', error);
        setFailed(true);
      }
    },
    [captureRef]
  );

  const rotate = (stepDeg: 15 | 90) => {
    if (!selectedItemId) return;
    onRotateItem?.(selectedItemId, stepDeg, 1, false);
    onFinishItemGesture?.(selectedItemId);
  };
  const lift = (delta: number) => {
    if (!selected || !onLiftItem) return;
    onLiftItem(
      selected.id,
      clampMountBase(itemBaseYM(selected, design.heightM) + delta, selected.heightM, design.heightM)
    );
  };

  if (failed) {
    return <SvgRoomFallback design={design} cameraPreset={cameraPreset} selectedItemId={selectedItemId} detail={detail} />;
  }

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
      <View
        style={{ flex: 1 }}
        onLayout={(e) => {
          sizeRef.current = { width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height };
        setAspect(e.nativeEvent.layout.width / Math.max(e.nativeEvent.layout.height, 1));
        }}
        {...pan.panHandlers}
      >
        <GLView style={{ flex: 1 }} onContextCreate={onContextCreate} />
      </View>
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
