import * as THREE from 'three';
import type { PlacedItem } from '@/types/room-designer';
import type { SinkCard } from './sink-products';
import { tapDrawing, tapSize } from './tap-fit';
import { kitchenTap, tapFinish } from './tap-products';

// Illustrative profile. The crown is at the selected height and the outlet uses
// the measured reach when supplied. No drilling template is inferred here.
export function buildKitchenTap(item: PlacedItem, sink: SinkCard) {
  const spec = item.fittedSink;
  if (!spec) return;
  const tap = kitchenTap(spec.tapKey);
  const mm = tap ? tapSize(tap, spec.tapHeightMm) : undefined;
  if (!tap || !mm || sink.tap) return;
  const { x, z, reach } = tapDrawing(sink, item.widthM, spec.side, tap);
  const root = new THREE.Group();
  root.name = 'kitchen-tap';
  root.position.set(x, 0.008, z);
  const h = mm / 1000,
    r = 0.0105;
  const metal = new THREE.MeshStandardMaterial({ color: tapFinish(tap), metalness: 0.53, roughness: 0.29 });
  const stem = Math.min(h * 0.52, 0.105);
  function pipe(name: string, radius: number, height: number, y: number, offset = 0) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 20), metal);
    m.position.set(0, y, offset);
    m.name = name;
    root.add(m);
    return m;
  }
  pipe('tap-base', 0.024, 0.007, 0.0035);
  pipe('tap-body', 0.018, stem, stem / 2);
  const pivot = pipe('tap-handle', 0.012, 0.034, stem * 0.7);
  pivot.rotation.z = Math.PI / 2;
  pivot.position.x = 0.018;
  const lever = pipe('tap-lever', 0.0045, stem * 0.78, stem * 0.97);
  lever.rotation.x = -0.3;
  lever.position.x = 0.03;
  const y = h - r;
  const end = h < 0.205 ? h * 0.71 : h * 0.65;
  const V = (a: number, b: number) => new THREE.Vector3(0, a, b);
  const curve = new THREE.CurvePath<THREE.Vector3>();
  curve.add(new THREE.LineCurve3(V(stem * 0.83, 0), V(Math.max(stem * 0.94, y * 0.6), 0)));
  const start = Math.max(stem * 0.94, y * 0.6);
  curve.add(new THREE.CubicBezierCurve3(V(start, 0), V(y, 0), V(y, reach * 0.19), V(y, reach / 2)));
  curve.add(new THREE.CubicBezierCurve3(V(y, reach / 2), V(y, reach * 0.86), V(y, reach), V(end, reach)));
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, r, 12, false), metal);
  tube.name = 'tap-spout';
  root.add(tube);
  pipe(
    'tap-outlet',
    /wyciągan/i.test(tap.spout ?? '') ? 0.0155 : 0.0125,
    Math.min(0.026, h * 0.16),
    end,
    reach
  );
  return root;
}
