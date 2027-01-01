import { useCallback, useMemo, useRef, useState } from 'react';
import { wallForAttachedItem } from '@/features/room-designer/placement';
import {
  cartesianToSpherical,
  cameraFacingWall,
  sphericalToCartesian,
} from '@/features/room-designer/camera';
import type { CameraPresetId, RoomDesign } from '@/types/room-designer';

export function useOrbitCamera(design: RoomDesign, preset: CameraPresetId, selected?: string | null) {
  const item = preset === 'isometric' && selected ? design.items.find((i) => i.id === selected) : undefined;
  const wall = item ? wallForAttachedItem(item) : null;
  const pose = useMemo(
    () => cameraFacingWall(preset, design, wall),
    [preset, design.lengthM, design.widthM, design.heightM, wall]
  );
  const spherical = useMemo(() => cartesianToSpherical(pose.position, pose.target), [pose]);

  const [theta, setTheta] = useState(spherical.theta);
  const [phi, setPhi] = useState(spherical.phi);
  const [radius, setRadius] = useState(spherical.radius);
  const [target, setTarget] = useState<[number, number, number]>([...pose.target]);
  const poseKey = [preset, design.lengthM, design.widthM, design.heightM, wall].join('/');
  const lastPreset = useRef(poseKey);

  if (lastPreset.current !== poseKey) {
    lastPreset.current = poseKey;
    setTheta(spherical.theta);
    setPhi(spherical.phi);
    setRadius(spherical.radius);
    setTarget([...pose.target]);
  }

  const position = useMemo(
    () => sphericalToCartesian(target, radius, theta, phi),
    [target, radius, theta, phi]
  );

  const orbit = useCallback((dx: number, dy: number) => {
    setTheta((value) => value - dx * 0.008);
    setPhi((value) => Math.min(Math.PI / 2 - 0.08, Math.max(0.08, value + dy * 0.008)));
  }, []);

  const zoom = useCallback((delta: number) => {
    setRadius((value) => Math.min(60, Math.max(1.4, value + delta)));
  }, []);

  const pan = useCallback((dx: number, dy: number) => {
    setTarget((value) => [value[0] - dx * 0.01, value[1], value[2] - dy * 0.01]);
  }, []);

  const reset = useCallback(() => {
    const next = cartesianToSpherical(pose.position, pose.target);
    setTheta(next.theta);
    setPhi(next.phi);
    setRadius(next.radius);
    setTarget([...pose.target]);
  }, [pose]);

  return { position, target, fov: pose.fov, orbit, zoom, pan, reset };
}
