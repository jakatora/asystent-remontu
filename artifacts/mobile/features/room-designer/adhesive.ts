import type { RoomDesign } from '@/types/room-designer';
import { isDecorativeTile, type FinishProduct } from './finish-catalog';
import { finishAreas } from './surface-measure';

// source: https://www.atlas.com.pl/produkt/atlas-plus/ (Zużycie, 2027-01-01)
// [wall kg/m², floor kg/m², wall trowel mm, floor trowel mm]. No
// interpolation for ambiguous sizes or assumptions about nominal sizes.
const rates: Record<string, [number, number, number, number]> = {
  '2x2': [1.5, 1.5, 4, 4],
  '10x10': [1.5, 2.3, 4, 6],
  '15x60': [2.3, 2.9, 6, 8],
  '20x25': [2.3, 2.9, 6, 8],
  '25x40': [2.3, 2.9, 6, 8],
  '30x30': [2.3, 2.9, 6, 8],
  '30x60': [2.9, 3.5, 8, 10],
  '40x40': [2.9, 3.5, 8, 10],
  '50x50': [2.9, 3.5, 8, 10],
  '60x60': [3.5, 4.3, 10, 12],
  '20x90': [2.9, 3.5, 8, 10],
  '25x100': [2.9, 3.5, 8, 10],
  '20x120': [5.1, 5.1, 0, 0],
  '90x90': [5.1, 5.1, 0, 0],
  '100x300': [5.1, 5.1, 0, 0],
};
export const atlasPage = 'https://www.atlas.com.pl/produkt/atlas-plus/';
export const cl51Page = 'https://datasheets.tdx.henkel.com/CERESIT-CL-51-pl_PL.pdf';
export function decimal(n: number, digits = 2) {
  return String(Number(n.toFixed(digits))).replace('.', ',');
}
export function adhesiveRates(w: number, h: number, floor: boolean) {
  const [a, b] = [w, h].map((n) => Math.round(n * 10000) / 100).sort((a, b) => a - b);
  // The large-format row is open-ended. Use it where both sides meet
  // 60 cm and one exceeds it. Narrow plank formats have their own rows.
  const size = rates[a + 'x' + b] ?? (a >= 60 && b > 60 ? rates['90x90'] : undefined);
  return {
    size: a && b ? decimal(a) + ' × ' + decimal(b) + ' cm' : 'bez formatu',
    kg: size ? size[floor ? 1 : 0] : 25 / 7,
    notch: size?.[floor ? 3 : 2],
    combined: size?.[2] === 0,
    fallback: !size,
  };
}
export function adhesiveFor(product: FinishProduct | undefined, floor: boolean) {
  return product?.look === 'mozaika'
    ? adhesiveRates(0, 0, floor)
    : adhesiveRates(product?.tileWM ?? 0, product?.tileHM ?? 0, floor);
}

export const withAdhesiveReserve = (kg: number) => kg * 1.1;

export function adhesiveNeed(d: RoomDesign, custom = d.supplyPlans?.adhesive?.kgPerM2) {
  const parts: {
    label: string;
    area: number;
    rate: number;
    notch?: number;
    combined: boolean;
    fallback: boolean;
  }[] = [];
  for (const { product, finish, floor, wall } of finishAreas(d)) {
    function add(area: number, isFloor: boolean) {
      if (area <= 0) return;
      const mosaic = product?.look === 'mozaika';
      const r = adhesiveFor(product, isFloor);
      parts.push({
        label: (isFloor ? 'Podłoga' : 'Ściany') + ' · ' + (mosaic ? 'mozaika' : r.size),
        area,
        rate: custom ?? r.kg,
        notch: custom == null ? r.notch : undefined,
        combined: custom == null && r.combined,
        fallback: custom == null && r.fallback,
      });
    }
    if (d.floorFinish === 'tiles' || product?.floorFinish === 'tiles') add(floor, true);
    if (!isDecorativeTile(product) && (product?.wallFinish === 'tiles' || (!product && finish === 'tiles'))) add(wall, false);
  }
  const kg = withAdhesiveReserve(parts.reduce((sum, p) => sum + p.area * p.rate, 0));
  const note =
    parts
      .map(
        (p) =>
          p.label +
          ' · ' +
          decimal(p.area) +
          ' m² × ' +
          (p.fallback || p.combined ? 'ok. ' : '') +
          decimal(p.rate) +
          ' kg/m²' +
          (p.notch ? ' · ząb ' + p.notch + ' mm' : p.combined ? ' · metoda kombinowana' : '')
      )
      .join('. ') +
    '. Z zapasem 10% około ' +
    decimal(kg) +
    ' kg. ' +
    (custom != null ? 'Własne zużycie.' : 'Tabela Atlas Plus dla równego podłoża.') +
    (parts.some((p) => p.fallback) ? ' Poza tabelą szacujemy 25 kg na 7 m². Sprawdź zużycie.' : '');
  return { kg, parts, note };
}
