import React, { useCallback, useRef, useState } from 'react';
import { PanResponder, View } from 'react-native';
import { GLView, type ExpoWebGLRenderingContext } from 'expo-gl';
import * as THREE from 'three';
import {
  buildThreeRoom,
  disposeObject,
  highlightSelectedItem,
  pickItemId,
  updateWallCutaway,
} from '@/features/room-designer/three-builder';
import { useOrbitCamera } from './useOrbitCamera';
import { SvgRoomFallback } from './SvgRoomFallback';
import type { CameraPresetId, RoomDesign } from '@/types/room-designer';

interface RoomView3DProps {
  design: RoomDesign;
  cameraPreset: CameraPresetId;
  selectedItemId?: string | null;
  onSelectItem?: (id: string | null) => void;
}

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
  renderer.setSize(gl.drawingBufferWidth, gl.drawingBufferHeight);
  renderer.shadowMap.enabled = true;
  return renderer;
}

export function RoomView3D({ design, cameraPreset, selectedItemId = null, onSelectItem }: RoomView3DProps) {
  const orbit = useOrbitCamera(design, cameraPreset);
  const orbitRef = useRef(orbit);
  const designRef = useRef(design);
  const presetRef = useRef(cameraPreset);
  const selectedRef = useRef(selectedItemId);
  const onSelectRef = useRef(onSelectItem);
  orbitRef.current = orbit;
  designRef.current = design;
  presetRef.current = cameraPreset;
  selectedRef.current = selectedItemId;
  onSelectRef.current = onSelectItem;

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
  const last = useRef({ x: 0, y: 0, moved: 0, localX: 0, localY: 0 });
  const sizeRef = useRef({ width: 320, height: 280 });

  const pan = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (evt) => {
      last.current = {
        x: evt.nativeEvent.pageX,
        y: evt.nativeEvent.pageY,
        moved: 0,
        localX: evt.nativeEvent.locationX,
        localY: evt.nativeEvent.locationY,
      };
    },
    onPanResponderMove: (evt) => {
      const dx = evt.nativeEvent.pageX - last.current.x;
      const dy = evt.nativeEvent.pageY - last.current.y;
      last.current = {
        ...last.current,
        x: evt.nativeEvent.pageX,
        y: evt.nativeEvent.pageY,
        moved: last.current.moved + Math.hypot(dx, dy),
      };
      if (last.current.moved < 5) return;
      if ((evt.nativeEvent.touches?.length ?? 1) >= 2) orbitRef.current.pan(dx, dy);
      else orbitRef.current.orbit(dx, dy);
    },
    onPanResponderRelease: () => {
      const current = stateRef.current;
      if (!current || last.current.moved >= 6 || !onSelectRef.current) return;
      const ndcX = (last.current.localX / Math.max(sizeRef.current.width, 1)) * 2 - 1;
      const ndcY = -(last.current.localY / Math.max(sizeRef.current.height, 1)) * 2 + 1;
      onSelectRef.current(pickItemId(current.root, current.camera, ndcX, ndcY));
    },
  });

  const onContextCreate = useCallback((gl: ExpoWebGLRenderingContext) => {
    try {
      const renderer = createRenderer(gl);
      renderer.setClearColor('#D6DEE8', 1);
      const scene = new THREE.Scene();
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
        builtKey: designRef.current.updatedAt + presetRef.current,
      };

      const tick = () => {
        const current = stateRef.current;
        if (!current) return;
        const nextKey = designRef.current.updatedAt + presetRef.current;
        if (nextKey !== current.builtKey) {
          current.scene.remove(current.root);
          disposeObject(current.root);
          current.root = buildThreeRoom(designRef.current, presetRef.current);
          current.scene.add(current.root);
          current.builtKey = nextKey;
        }
        const cam = orbitRef.current;
        current.camera.position.set(cam.position[0], cam.position[1], cam.position[2]);
        current.camera.lookAt(cam.target[0], cam.target[1], cam.target[2]);
        updateWallCutaway(current.root, designRef.current, cam.position, presetRef.current);
        highlightSelectedItem(current.root, selectedRef.current);
        current.renderer.render(current.scene, current.camera);
        current.gl.endFrameEXP();
        current.frame = requestAnimationFrame(tick);
      };
      tick();
    } catch (error) {
      console.warn('[RoomView3D] GL init failed', error);
      setFailed(true);
    }
  }, []);

  if (failed) {
    return <SvgRoomFallback design={design} cameraPreset={cameraPreset} />;
  }

  return (
    <View
      style={{ flex: 1, backgroundColor: '#D6DEE8', borderRadius: 16, overflow: 'hidden' }}
      onLayout={(e) => {
        sizeRef.current = { width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height };
      }}
      {...pan.panHandlers}
      testID="room-view-3d"
    >
      <GLView style={{ flex: 1 }} onContextCreate={onContextCreate} />
    </View>
  );
}
