import { useCallback, useMemo, useRef, useState } from 'react';
import { detailCamera } from '@/features/room-designer/detail-camera';
import { wallForAttachedItem } from '@/features/room-designer/placement';
import {
  cartesianToSpherical,
  cameraFacingWall,
  sphericalToCartesian,
} from '@/features/room-designer/camera';
import type { CameraPresetId, RoomDesign } from '@/types/room-designer';

export function useOrbitCamera(
  design: RoomDesign,
  preset: CameraPresetId,
  selected?: string | null,
  detail = false,
  focusWall?:import('@/types/room-designer').WallId,
  aspect = 1.45
) {
  const item =
    (detail || preset === 'isometric') && selected ? design.items.find((i) => i.id === selected) : undefined;
  const wall = item ? wallForAttachedItem(item) : focusWall ?? null;
  const focused = detail ? item : undefined;
  const pose = useMemo(
    () => (focused ? detailCamera(focused, design.heightM) : cameraFacingWall(preset, design, wall, aspect)),
    [preset, design.lengthM, design.widthM, design.heightM, design.shape, design.cutout, wall, focused, aspect]
  );
  const spherical = useMemo(
    () => cartesianToSpherical(pose.position, pose.target, detail ? 0.12 : 0.8),
    [pose, detail]
  );

  const [theta, setTheta] = useState(spherical.theta);
  const [phi, setPhi] = useState(spherical.phi);
  const [radius, setRadius] = useState(spherical.radius);
  const [target, setTarget] = useState<[number, number, number]>([...pose.target]);
  const poseKey = [
    focused?.id,
    ...pose.position,
    ...pose.target,
    preset,
    design.lengthM,
    design.widthM,
    design.heightM,
    wall,
  ].join('/');
  const lastPreset = useRef(poseKey);

  if (lastPreset.current !== poseKey) {
    lastPreset.current = poseKey;
    setTheta(spherical.theta);
    setPhi(spherical.phi);
    setRadius(spherical.radius);
    setTarget([...pose.target]);
  }

  const allowUp = preset === 'ceiling' && !detail;
  const position = useMemo(
    () => sphericalToCartesian(target, radius, theta, phi, allowUp),
    [target, radius, theta, phi, allowUp]
  );

  const orbit = useCallback((dx: number, dy: number) => {
    setTheta((value) => value - dx * 0.008);
    setPhi((value) => Math.min((allowUp ? Math.PI : Math.PI / 2) - 0.08, Math.max(0.08, value + dy * 0.008)));
  }, [allowUp]);

  const zoom = useCallback(
    (delta: number) => {
      setRadius((value) =>
        detail
          ? Math.max(0.12, Math.min(60, value * Math.exp(delta * 0.16)))
          : Math.min(60, Math.max(1.4, value + delta))
      );
    },
    [detail]
  );

  const pan = useCallback((dx: number, dy: number) => {
    setTarget((value) => [value[0] - dx * 0.01, value[1], value[2] - dy * 0.01]);
  }, []);

  const reset = useCallback(() => {
    const next = cartesianToSpherical(pose.position, pose.target, detail ? 0.12 : 0.8);
    setTheta(next.theta);
    setPhi(next.phi);
    setRadius(next.radius);
    setTarget([...pose.target]);
  }, [pose, detail]);

  return { detail: !!focused, position, target, fov: pose.fov, orbit, zoom, pan, reset };
}
