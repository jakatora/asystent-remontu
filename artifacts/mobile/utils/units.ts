import { pluralize } from '@/utils/format';

const UNIT_FORMS: Record<string, readonly [string, string, string]> = {
  litr: ['litr', 'litry', 'litrów'],
  l: ['l', 'l', 'l'],
  rolka: ['rolka', 'rolki', 'rolek'],
  szt: ['szt.', 'szt.', 'szt.'],
  'szt.': ['szt.', 'szt.', 'szt.'],
  kartusz: ['kartusz', 'kartusze', 'kartuszy'],
  kartusze: ['kartusz', 'kartusze', 'kartuszy'],
  arkusz: ['arkusz', 'arkusze', 'arkuszy'],
  arkusze: ['arkusz', 'arkusze', 'arkuszy'],
  warstwa: ['warstwa', 'warstwy', 'warstw'],
  warstwy: ['warstwa', 'warstwy', 'warstw'],
  zestaw: ['zestaw', 'zestawy', 'zestawów'],
  kpl: ['kpl.', 'kpl.', 'kpl.'],
  kg: ['kg', 'kg', 'kg'],
  m: ['m', 'm', 'm'],
  'm²': ['m²', 'm²', 'm²'],
  mb: ['mb', 'mb', 'mb'],
  'm.b.': ['mb', 'mb', 'mb'],
  cm: ['cm', 'cm', 'cm'],
};

function formatQuantityNumber(quantity: number): string {
  if (!isFinite(quantity)) return '0';
  if (Number.isInteger(quantity)) return String(quantity);
  return quantity.toFixed(quantity < 10 ? 1 : 0).replace('.', ',');
}

export function formatUnitLabel(quantity: number, unit: string): string {
  const forms = UNIT_FORMS[unit] ?? UNIT_FORMS[unit.trim()] ?? null;
  if (!forms) return unit;
  if (!Number.isInteger(quantity)) return forms[2];
  return pluralize(quantity, forms[0], forms[1], forms[2]);
}

export function formatQuantityWithUnit(quantity: number, unit: string): string {
  return `${formatQuantityNumber(quantity)} ${formatUnitLabel(quantity, unit)}`;
}

/** Largest-remainder rounding so displayed shares always sum to 100. */
export function largestRemainderPercents(values: number[]): number[] {
  const total = values.reduce((sum, value) => sum + Math.max(0, value), 0);
  if (total <= 0) return values.map(() => 0);

  const raw = values.map((value) => (Math.max(0, value) / total) * 100);
  const floors = raw.map((value) => Math.floor(value));
  let leftover = 100 - floors.reduce((sum, value) => sum + value, 0);
  const order = raw
    .map((value, index) => ({ index, frac: value - Math.floor(value) }))
    .sort((a, b) => b.frac - a.frac);

  const result = [...floors];
  for (let i = 0; i < leftover; i += 1) {
    result[order[i % order.length].index] += 1;
  }
  return result;
}
