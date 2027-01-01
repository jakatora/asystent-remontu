import { isMuralName } from './paper-size';
import type { RoomGood, RoomTile } from '@/types/room-designer';
import { parseDecimal } from './products';
import { ceramicCandidate, productTerms } from './search';

export type SurfaceKind = NonNullable<RoomTile['kind']>;
export const titles: Record<SurfaceKind, string> = {
  tile: 'Płytki',
  'floor-panel': 'Panele podłogowe',
  'wall-panel': 'Panele ścienne',
  paint: 'Farba',
  wallpaper: 'Tapeta',
};
export function kindFor(name: string, target: 'floor' | 'wall'): SurfaceKind | undefined {
  if (isMuralName(name) || /foto[ -]?tapet|naklejk/i.test(name)) return;
  const terms = productTerms(name);
  if (ceramicCandidate(name)) {
    const wallOnly =
      terms.includes('glazura') || (terms.includes('scien') && !terms.some((w) => w.startsWith('podlog')));
    return target === 'floor' && wallOnly ? undefined : 'tile';
  }
  if (
    terms.some((t) =>
      [
        'klej',
        'montazu',
        'zestaw',
        'czyszczenia',
        'walek',
        'pedzel',
        'grunt',
        'narzedzia',
        'sufitowy',
        'grzejnik',
        'elewacyjna',
        'fasadowa',
        'tester',
        'podklad',
        'probka',
        'listwa',
      ].includes(t)
    )
  )
    return;
  if (target === 'wall' && terms.includes('farba')) return 'paint';
  if (target === 'wall' && terms.includes('tapeta')) return 'wallpaper';
  if (terms.includes('panel')) {
    if (
      target === 'floor' &&
      (terms.includes('podlog') || terms.some((t) => /^(winyl|laminow|lvt|spc)/.test(t)))
    )
      return 'floor-panel';
    if (target === 'wall' && terms.includes('scien')) return 'wall-panel';
  }
}
export function fits(kind: SurfaceKind, target: 'floor' | 'wall') {
  return kind === 'tile' || (target === 'floor' ? kind === 'floor-panel' : kind !== 'floor-panel');
}
export function validSurface(t: Partial<RoomTile>) {
  const { kind, canLiters, coats, coverageM2PerLiter, repeatCm = 0, shiftCm = 0, widthCm, heightCm } = t;
  const range = (n: unknown, min: number, max: number): n is number =>
    typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max;
  if (t.soldByPiece != null && (t.soldByPiece !== true || (kind != null && kind !== 'tile'))) return false;
  if (!range(t.packageM2, 0.001, 10000)) return false;
  if (kind == null || kind === 'tile')
    return range(widthCm, 1, 400) && range(heightCm, 1, 400) && t.packageM2 <= 100;
  if (kind === 'floor-panel' || kind === 'wall-panel')
    return range(widthCm, 1, 400) && range(heightCm, 1, 500) && t.packageM2 <= 100;
  if (kind === 'wallpaper')
    return (
      range(widthCm, 15, 200) &&
      range(heightCm, 700, 10000) &&
      range(repeatCm, 0, 150) &&
      range(shiftCm, 0, 150) &&
      (!shiftCm || shiftCm < repeatCm)
    );
  return (
    kind === 'paint' &&
    range(canLiters, 0.05, 50) &&
    range(coats, 1, 5) &&
    Number.isInteger(coats) &&
    range(coverageM2PerLiter, 0.1, 40)
  );
}

export function buildSurface(
  good: RoomGood,
  kind: SurfaceKind,
  values: string[],
  unitPrice: string,
  color: string,
  soldByPiece = false
): { error: string } | { product: RoomTile } {
  if (!good.url) return { error: 'Brak adresu karty sklepu.' };
  const parsed = values.map((v) => parseDecimal(v, 0, 10000));
  const [a, b, c, d] = parsed;
  const price = unitPrice.trim() ? parseDecimal(unitPrice, 0.01, 999999.99) : undefined;
  if (unitPrice.trim() && (!price || !/^\d+(?:[.,]\d{1,2})?$/.test(unitPrice.trim())))
    return { error: 'Podaj dodatnią cenę w złotych, maksymalnie dwa miejsca po przecinku.' };
  const common = {
    id: 'tile:' + good.id,
    kind,
    name: good.name,
    url: good.url,
    image: good.image,
    color,
    packagePricePLN: price,
  };
  if (a == null || b == null || c == null)
    return { error: 'Uzupełnij wszystkie wymiary lub parametry produktu.' };
  if (kind === 'paint') {
    const product = {
      ...common,
      widthCm: 1,
      heightCm: 1,
      coverageM2PerLiter: b,
      coats: c,
      canLiters: a,
      packageM2: (a * b) / c,
    };
    return validSurface(product)
      ? { product }
      : { error: 'Sprawdź pojemność do 50 l, wydajność do 40 m²/l i liczbę warstw od 1 do 5.' };
  }
  if (kind === 'wallpaper') {
    const product = {
      ...common,
      widthCm: a,
      heightCm: Math.round(b * 10000) / 100,
      packageM2: (a * b) / 100,
      repeatCm: c,
      shiftCm: d,
    };
    return d != null && validSurface(product)
      ? { product }
      : { error: 'Sprawdź szerokość 15–200 cm, długość 7–100 m i przesunięcie mniejsze od raportu wzoru.' };
  }
  const product = { ...common, widthCm: a, heightCm: b, packageM2: c, soldByPiece: soldByPiece && kind==='tile' ? true as const : undefined };
  return validSurface(product)
    ? { product }
    : {
        error:
          kind === 'tile'
            ? 'Podaj wymiary od 1 do 400 cm i metraż od 0,001 do 100 m².'
            : 'Sprawdź szerokość do 400 cm, długość do 500 cm i metraż opakowania do 100 m².',
      };
}
