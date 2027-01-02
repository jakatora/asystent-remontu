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

  if (lastPreset.current !== poseKey) {
    lastPreset.current = poseKey;
    setTheta(spherical.theta);
    setPhi(spherical.phi);
    setRadius(spherical.radius);
    setTarget([...pose.target]);
  }

  const allowUp = preset === 'ceiling' && !detail;
  const maxPhi = allowUp ? Math.PI - 0.08 : preset === 'interior' && !detail ? Math.PI / 2 + 0.32 : Math.PI / 2 - 0.08;
  const position = useMemo(
    () => sphericalToCartesian(target, radius, theta, phi, allowUp, maxPhi),
    [target, radius, theta, phi, allowUp, maxPhi]
  );

  const orbit = useCallback((dx: number, dy: number) => {
    setTheta((value) => value - dx * 0.008);
    setPhi((value) => Math.min(maxPhi, Math.max(0.08, value + dy * 0.008)));
  }, [maxPhi]);

  const zoom = useCallback(
    (delta: number) => {
      setRadius((value) =>
        detail
          ? Math.max(0.12, Math.min(60, value * Math.exp(delta * 0.16)))
          : Math.min(60, Math.max(preset === 'interior' ? 0.4 : 1.4, value + delta))
      );
    },
    [detail, preset]
  );

  const pan = useCallback((dx: number, dy: number) => {
    setTarget((value) => [value[0] - dx * 0.01, value[1], value[2] - dy * 0.01]);
  }, []);

  const reset = useCallback(() => {
    const next = cartesianToSpherical(pose.position, pose.target, detail ? 0.12 : preset === 'interior' ? 0.35 : 0.8);
    setTheta(next.theta);
    setPhi(next.phi);
    setRadius(next.radius);
    setTarget([...pose.target]);
  }, [pose, detail, preset]);

  return { detail: !!focused, position, target, fov: pose.fov, orbit, zoom, pan, reset };
}
