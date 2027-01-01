import type { PlacedItem, RoomDesign } from '@/types/room-designer';
import { bathFor, bathInfo } from './shower-trays';

export type TubProfile = NonNullable<PlacedItem['tubProfile']>;
export const tubLabels: Record<TubProfile, string> = {
  rectangle: 'Prostokąt',
  oval: 'Owal',
  flatBack: 'Prosty tył i zaokrąglony przód',
};
export function tubShape(item: PlacedItem) {
  const shape = bathFor(item)?.shape;
  if (shape === 'oval' || shape === 'rectangle' || shape === 'square')
    return shape === 'oval' ? 'oval' : 'rectangle';
}
export function readTubProfile(item: PlacedItem, raw: unknown): TubProfile | undefined {
  if (item.kind !== 'bathtub' || tubShape(item)) return;
  if (raw === 'rectangle' || raw === 'oval' || raw === 'flatBack') return raw;
}
export function tubProfile(item: PlacedItem): TubProfile {
  return tubShape(item) ?? item.tubProfile ?? 'rectangle';
}
const exp = (shape: TubProfile, front: boolean) =>
  shape === 'oval' ? 2 : shape === 'flatBack' && front ? 2.45 : 12;
export const tubSegments = 72;
// The same top rim in plan and orbit. All obstructions use the full outer rectangle.
export function tubRing(shape: TubProfile, width: number, depth: number, inset = 0): [number, number][] {
  const rx = Math.max(0.001, width / 2 - inset),
    rz = Math.max(0.001, depth / 2 - inset);
  return Array.from({ length: tubSegments }, (_, i) => {
    const angle = (i / tubSegments) * Math.PI * 2;
    const power = 2 / exp(shape, i < tubSegments / 2);
    const coord = (v: number) => (Math.abs(v) < 1e-8 ? 0 : Math.sign(v) * Math.pow(Math.abs(v), power));
    return [rx * coord(Math.cos(angle)), rz * coord(Math.sin(angle))];
  });
}
export function tubPath(shape: TubProfile, w: number, d: number, inset = 0) {
  return (
    'M ' +
    tubRing(shape, w, d, inset)
      .map(([x, y]) => x.toFixed(2) + ' ' + y.toFixed(2))
      .join(' L ') +
    ' Z'
  );
}
export const tubRim = (w: number, d: number) => Math.min(0.062, Math.min(w, d) * 0.11);
export function tubTapZ(item: PlacedItem, x: number) {
  const { widthM: w, depthM: d } = item;
  const n = exp(tubProfile(item), false);
  const mid = tubRim(w, d) * 0.5;
  return -(d / 2 - mid) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / (w / 2 - mid), n)), 1 / n);
}

export function tubNotes(room: RoomDesign) {
  return room.items
    .filter((t) => t.kind === 'bathtub')
    .flatMap((item) => {
      const b = bathFor(item);
      const detail = bathInfo(b);
      if (!detail && !item.tubProfile) return [];
      return [
        [
          item.model?.name ?? item.name,
          [item.widthM, item.depthM, item.heightM]
            .map((n) => String(Math.round(n * 1000) / 10).replace('.', ','))
            .join(' × ') + ' cm',
          detail,
          item.tubProfile ? 'Własny obrys poglądowy · ' + tubLabels[item.tubProfile] : '',
          b?.siphon === false ? 'Zaplanuj osobny syfon.' : '',
          b?.support === false ? 'Sprawdź, jaki stelaż jest potrzebny.' : '',
        ]
          .filter(Boolean)
          .join(' · '),
      ];
    });
}
