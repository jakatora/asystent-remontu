import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { detailCamera } from '@/features/room-designer/detail-camera';
import { wallForAttachedItem } from '@/features/room-designer/placement';
import {
  cartesianToSpherical,
  cameraFacingWall,
  sphericalToCartesian,
} from '@/features/room-designer/camera';
import {
  CAMERA_TRANSITION_MS,
  easeInOut,
  lerp,
  lerpVec3,
} from '@/features/room-designer/camera-transition';
import type { CameraPresetId, RoomDesign } from '@/types/room-designer';

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let alive = true;
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      const media = window.matchMedia('(prefers-reduced-motion: reduce)');
      setReduced(media.matches);
      const onChange = () => setReduced(media.matches);
      media.addEventListener?.('change', onChange);
      return () => media.removeEventListener?.('change', onChange);
    }
    AccessibilityInfo.isReduceMotionEnabled?.()
      .then((value) => {
        if (alive) setReduced(Boolean(value));
      })
      .catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', (value) => {
      if (alive) setReduced(Boolean(value));
    });
    return () => {
      alive = false;
      sub?.remove?.();
    };
  }, []);
  return reduced;
}

export function useOrbitCamera(
  design: RoomDesign,
  preset: CameraPresetId,
  selected?: string | null,
  detail = false,
  focusWall?: import('@/types/room-designer').WallId,
  aspect = 1.45,
  draggingRef?: { current: boolean }
) {
  const item =
    (detail || preset === 'isometric') && selected ? design.items.find((i) => i.id === selected) : undefined;
  const wall = item ? wallForAttachedItem(item) : focusWall ?? null;
  const focused = detail ? item : undefined;
  const pose = useMemo(
    () => (focused ? detailCamera(focused, design.heightM) : cameraFacingWall(preset, design, wall, aspect)),
    [preset, design.lengthM, design.widthM, design.heightM, design.shape, design.cutout, design.niche, design.items, wall, focused, aspect]
  );
  const spherical = useMemo(
    () => cartesianToSpherical(pose.position, pose.target, detail ? 0.12 : preset === 'interior' ? 0.35 : 0.8),
    [pose, detail, preset]
  );

  const [theta, setTheta] = useState(spherical.theta);
  const [phi, setPhi] = useState(spherical.phi);
  const [radius, setRadius] = useState(spherical.radius);
  const [target, setTarget] = useState<[number, number, number]>([...pose.target]);
  const [fov, setFov] = useState(pose.fov);
  const [animating, setAnimating] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const poseKey = [
    focused?.id,
    preset,
    design.lengthM,
    design.widthM,
    design.heightM,
    design.shape,
    wall,
  ].join('/');
  // Pose coordinates follow canvas aspect. Opening the materials panel changes that
  // aspect, and a finish click must not snap the orbit back to the preset.
  const lastPreset = useRef(poseKey);
  const live = useRef({ theta, phi, radius, target, fov });
  live.current = { theta, phi, radius, target, fov };
  const frame = useRef(0);
  const poseRef = useRef(pose);
  const sphericalRef = useRef(spherical);
  const reducedRef = useRef(reducedMotion);
  poseRef.current = pose;
  sphericalRef.current = spherical;
  reducedRef.current = reducedMotion;

  const snapToPose = useCallback(() => {
    const nextPose = poseRef.current;
    const nextSpherical = sphericalRef.current;
    setTheta(nextSpherical.theta);
    setPhi(nextSpherical.phi);
    setRadius(nextSpherical.radius);
    setTarget([...nextPose.target]);
    setFov(nextPose.fov);
    setAnimating(false);
  }, []);

  useEffect(() => {
    if (lastPreset.current === poseKey) return;
    lastPreset.current = poseKey;
    if (frame.current) cancelAnimationFrame(frame.current);
    const destination = poseRef.current;
    const dragging = Boolean(draggingRef?.current);
    if (reducedRef.current || dragging) {
      snapToPose();
      return;
    }
    const from = { ...live.current, target: [...live.current.target] as [number, number, number] };
    // Fly in a straight line. Lerping spherical angles around a moving target
    // swings the lens through a wall when the preset changes from outside to inside.
    const fromPosition = sphericalToCartesian(from.target, from.radius, from.theta, from.phi, true, Math.PI - 0.08);
    const started = performance.now();
    setAnimating(true);
    const tick = (now: number) => {
      if (draggingRef?.current) {
        snapToPose();
        frame.current = 0;
        return;
      }
      const t = easeInOut((now - started) / CAMERA_TRANSITION_MS);
      const nextTarget = lerpVec3(from.target, destination.target, t);
      const nextPosition = lerpVec3(fromPosition, destination.position, t);
      const next = cartesianToSpherical(nextPosition, nextTarget, 0.12);
      setTheta(next.theta);
      setPhi(next.phi);
      setRadius(next.radius);
      setTarget(nextTarget);
      setFov(lerp(from.fov, destination.fov, t));
      if (t < 1) frame.current = requestAnimationFrame(tick);
      else {
        frame.current = 0;
        setAnimating(false);
      }
    };
    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current) cancelAnimationFrame(frame.current);
    };
    // A phone canvas resize changes the pose object without changing the preset.
    // Restarting from that render cancelled the flight and left the top plan half zoomed.
  }, [poseKey, draggingRef, snapToPose]);

  const allowUp = animating || (preset === 'ceiling' && !detail);
  const maxPhi = animating
    ? Math.PI - 0.08
    : allowUp
      ? Math.PI - 0.08
      : preset === 'interior' && !detail
        ? Math.PI / 2 + 0.32
        : Math.PI / 2 - 0.08;
  const position = useMemo(
    () => sphericalToCartesian(target, radius, theta, phi, allowUp, maxPhi),
    [target, radius, theta, phi, allowUp, maxPhi]
  );

  const stopAnimation = () => {
    if (frame.current) {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    }
    setAnimating(false);
  };

  const orbit = useCallback((dx: number, dy: number) => {
    stopAnimation();
    // Top plan stays straight down. A drag on empty floor pans instead of tilting the walls.
    if (preset === 'top' && !detail) {
      setTarget((value) => [value[0] - dx * 0.01, value[1], value[2] - dy * 0.01]);
      return;
    }
    setTheta((value) => value - dx * 0.008);
    setPhi((value) => Math.min(maxPhi, Math.max(0.08, value + dy * 0.008)));
  }, [detail, maxPhi, preset]);

  const zoom = useCallback(
    (delta: number) => {
      stopAnimation();
      setRadius((value) =>
        detail
          ? Math.max(0.12, Math.min(60, value * Math.exp(delta * 0.16)))
          : Math.min(60, Math.max(preset === 'interior' ? 0.4 : 1.4, value + delta))
      );
    },
    [detail, preset]
  );

  const pan = useCallback((dx: number, dy: number) => {
    stopAnimation();
    setTarget((value) => [value[0] - dx * 0.01, value[1], value[2] - dy * 0.01]);
  }, []);

  const reset = useCallback(() => {
    stopAnimation();
    const next = cartesianToSpherical(pose.position, pose.target, detail ? 0.12 : preset === 'interior' ? 0.35 : 0.8);
    setTheta(next.theta);
    setPhi(next.phi);
    setRadius(next.radius);
    setTarget([...pose.target]);
    setFov(pose.fov);
  }, [pose, detail, preset]);

  return { detail: !!focused, position, target, fov, orbit, zoom, pan, reset };
}
