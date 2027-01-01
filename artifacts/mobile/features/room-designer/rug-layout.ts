import type { RoomDesign, PlacedItem } from '@/types/room-designer';
import { roomOutline, pointInRoom } from './room-shape';
import { clamp, itemFootprint } from './geometry';
import { searchTerms } from './search';

// Rectangular envelopes are conservative for ovals. Dividing the orthogonal
// room along its vertices also catches a long edge straddling a recess.
export function rugZones(room: RoomDesign) {
  const points = roomOutline(room);
  const axis = (key: 'x' | 'y') => [...new Set(points.map((p) => p[key]))].sort((a, b) => a - b);
  const xs = axis('x'),
    ys = axis('y');
  const zones: { x: number; y: number; w: number; d: number }[] = [];
  for (let i = 0; i < xs.length - 1; i++)
    for (let j = i + 1; j < xs.length; j++)
      for (let k = 0; k < ys.length - 1; k++)
        for (let l = k + 1; l < ys.length; l++) {
          let valid = true;
          for (let a = i; a < j; a++)
            for (let b = k; b < l; b++) {
              if (!pointInRoom((xs[a] + xs[a + 1]) / 2, (ys[b] + ys[b + 1]) / 2, points, 0)) valid = false;
            }
          if (valid) zones.push({ x: xs[i], y: ys[k], w: xs[j] - xs[i], d: ys[l] - ys[k] });
        }
  return zones;
}
type Zone = ReturnType<typeof rugZones>[number];
export function fitsRug(zones: Zone[], widthCm: number | null, depthCm: number | null) {
  if (!widthCm || !depthCm) return false;
  const w = widthCm / 100,
    d = depthCm / 100;
  return zones.some((z) => (w <= z.w + 1e-8 && d <= z.d + 1e-8) || (d <= z.w + 1e-8 && w <= z.d + 1e-8));
}
export function locateRug(zones: Zone[], item: PlacedItem, allowRotation = true) {
  const { x, y } = item;
  for (const angle of allowRotation ? [0, 90] : [0]) {
    const candidate = { ...item, rotationDeg: (item.rotationDeg + angle) % 360 };
    const { width: w, depth: d } = itemFootprint(candidate);
    let cost = Infinity;
    let best: PlacedItem | undefined;
    for (const z of zones) {
      if (w > z.w + 1e-8 || d > z.d + 1e-8) continue;
      const px = clamp(x, z.x + w / 2, z.x + z.w - w / 2),
        py = clamp(y, z.y + d / 2, z.y + z.d - d / 2);
      const delta = Math.hypot(x - px, y - py);
      if (delta < cost) {
        best = { ...candidate, x: px, y: py };
        cost = delta;
      }
    }
    if (best) return best;
  }
}
export function rugColour(text?: string) {
  const words = searchTerms(text ?? '');
  const shades: [RegExp, string][] = [
    [/^czarn|^black/, '#35353A'],
    [/^antracyt|^grafit/, '#4E5359'],
    [/^bial|^white/, '#F2F1EE'],
    [/^granat|^navy/, '#3A5174'],
    [/^turkus|^morski/, '#458E94'],
    [/^niebies|^blue|^blekit/, '#799EC5'],
    [/^zielen|^zielon|^green|^oliw/, '#779170'],
    [/^szar|^grey|^gray/, '#9FA2A7'],
    [/^bezow|^beige|^taupe/, '#CFB89B'],
    [/^rozow|^pink/, '#D59B9B'],
    [/^fiolet|^lila/, '#9983AD'],
    [/^rud|^terakot|^pomarancz/, '#B25D3C'],
    [/^czerw|^bord|^red$/, '#9B4440'],
    [/^zolt|^zlot|^musztard/, '#D4A848'],
    [/^braz|^brown|^czekol/, '#815D4D'],
    [/^krem|^ecru/, '#E7DCCD'],
  ];
  return shades.find(([test]) => words.some((w) => test.test(w)))?.[1] ?? '#C4B5A0';
}
export function rugContains(item: PlacedItem, x: number, y: number) {
  const rad = (item.rotationDeg * Math.PI) / 180,
    dx = x - item.x,
    dy = y - item.y;
  const u = (2 * (dx * Math.cos(rad) - dy * Math.sin(rad))) / item.widthM;
  const v = (2 * (dx * Math.sin(rad) + dy * Math.cos(rad))) / item.depthM;
  return curvedRug(item) ? u * u + v * v <= 1 : Math.abs(u) <= 1 && Math.abs(v) <= 1;
}
export function rugSurface(item: PlacedItem) {
  const body = item.materials?.body ?? item.color;
  const rgb = parseInt(body.slice(1), 16);
  const lum = (rgb >> 16) * 0.299 + ((rgb >> 8) & 255) * 0.587 + (rgb & 255) * 0.114;
  const accent = item.materials?.accent ?? (lum < 142 ? '#E7E5E4' : '#475569');
  const stripes = item.model?.rug?.stripes;
  const bands: { width: number; depth: number; offset: number }[] = [];
  if (stripes) {
    const depth = item.depthM / 20;
    for (let index = -4; index <= 4; index++) {
      const offset = (index * item.depthM) / 10;
      // Inset rectangular stripes to stay inside the ellipse at their outer corners.
      const y = (Math.abs(offset) + depth / 2) / (item.depthM / 2);
      const width = item.widthM * (curvedRug(item) ? Math.sqrt(1 - y * y) : 1);
      bands.push({ width, depth, offset });
    }
  }
  return { body, accent, bands };
}
export function rugMeasurement(item: PlacedItem) {
  const rug = item.model?.rug;
  if (item.kind !== 'rug' || !rug) return;
  const cm = (n: number) => String(Math.round(n * 1000) / 10).replace('.', ',');
  const footprint =
    rug.shape === 'round'
      ? 'Ø ' + cm(item.widthM) + ' cm'
      : cm(item.widthM) + ' × ' + cm(item.depthM) + ' cm' + (rug.shape === 'oval' ? ' · owal' : '');
  return (
    footprint +
    (rug.visualHeight
      ? ' · sprawdź grubość'
      : ' · grubość ' + String(Math.round(item.heightM * 10000) / 10).replace('.', ',') + ' mm')
  );
}
export function curvedRug(item: PlacedItem) {
  return item.kind === 'rug' && (item.model?.rug?.shape === 'round' || item.model?.rug?.shape === 'oval');
}
