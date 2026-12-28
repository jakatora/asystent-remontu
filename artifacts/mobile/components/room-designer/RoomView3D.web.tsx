import React, { createElement, useEffect, useRef } from 'react';
import { View } from 'react-native';
import * as THREE from 'three';
import { buildThreeRoom, disposeObject, updateWallCutaway } from '@/features/room-designer/three-builder';
import { useOrbitCamera } from './useOrbitCamera';
import type { CameraPresetId, RoomDesign } from '@/types/room-designer';

interface RoomView3DProps {
  design: RoomDesign;
  cameraPreset: CameraPresetId;
}

export function RoomView3D({ design, cameraPreset }: RoomView3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const orbit = useOrbitCamera(design, cameraPreset);
  const orbitRef = useRef(orbit);
  const designRef = useRef(design);
  const presetRef = useRef(cameraPreset);
  const drag = useRef<{ x: number; y: number; pan: boolean } | null>(null);
  orbitRef.current = orbit;
  designRef.current = design;
  presetRef.current = cameraPreset;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor('#0F172A', 1);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0F172A');
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);
    let root = buildThreeRoom(designRef.current, presetRef.current);
    scene.add(root);
    let builtKey = JSON.stringify({
      id: designRef.current.id,
      updatedAt: designRef.current.updatedAt,
      items: designRef.current.items,
      openings: designRef.current.openings,
      finishes: [designRef.current.wallColor, designRef.current.floorColor, designRef.current.lengthM, designRef.current.widthM],
      preset: presetRef.current,
    });

    const resize = () => {
      const width = canvas.clientWidth || 320;
      const height = canvas.clientHeight || 280;
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
    };
    resize();

    let frame = 0;
    const tick = () => {
      const current = designRef.current;
      const nextKey = JSON.stringify({
        id: current.id,
        updatedAt: current.updatedAt,
        items: current.items,
        openings: current.openings,
        finishes: [current.wallColor, current.floorColor, current.lengthM, current.widthM],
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
      renderer.render(scene, camera);
      frame = requestAnimationFrame(tick);
    };
    tick();

    const onPointerDown = (event: PointerEvent) => {
      drag.current = { x: event.clientX, y: event.clientY, pan: event.shiftKey || event.button === 1 };
      canvas.setPointerCapture(event.pointerId);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!drag.current) return;
      const dx = event.clientX - drag.current.x;
      const dy = event.clientY - drag.current.y;
      drag.current = { ...drag.current, x: event.clientX, y: event.clientY };
      if (drag.current.pan) orbitRef.current.pan(dx, dy);
      else orbitRef.current.orbit(dx, dy);
    };
    const onPointerUp = () => {
      drag.current = null;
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

    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', resize);
      scene.remove(root);
      disposeObject(root);
      renderer.dispose();
    };
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: '#0F172A', borderRadius: 16, overflow: 'hidden' }} testID="room-view-3d">
      {createElement('canvas', {
        ref: canvasRef,
        style: { width: '100%', height: '100%', display: 'block', touchAction: 'none' },
      })}
    </View>
  );
}
