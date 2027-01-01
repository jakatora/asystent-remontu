import type { TileGrid } from '@/types/room-designer';

// source: https://www.atlas.com.pl/wp-content/uploads/2026/08/atlas_fuga_ceramiczna_plik_karta-techniczna.pdf#page=6
// The 7.5 mm depth is an editable example from the consumption table,
// not a thickness taken from the selected tile's specifications.
export const DEFAULT_DEPTH_MM = 7.5;
export function labelRate(value: string) {
  if (!/^\d{1,2}(?:[.,]\d{1,3})?$/.test(value.trim())) return;
  const n = Number(value.trim().replace(',', '.'));
  if (n > 0 && n <= 50) return n;
}
export function readMosaicRates(value: unknown) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return;
  const rows = Object.entries(value).filter(
    ([id, rate]) =>
      /^[\w:.-]{1,250}$/.test(id) && typeof rate === 'number' && labelRate(String(rate)) === rate
  );
  return rows.length ? (Object.fromEntries(rows.slice(0, 100)) as Record<string, number>) : undefined;
}
export function groutKg(areaM2: number, widthM: number, heightM: number, grid: TileGrid) {
  return (
    ((1 / widthM + 1 / heightM) * areaM2 * (grid.depthMm ?? DEFAULT_DEPTH_MM) * grid.jointMm * 1650) / 1e6
  );
}

export const groutOffers = {
  // source: https://www.castorama.pl/fuga-ceramiczna-atlas-001-biala-2-kg/5905400572254_CAPL.prd
  light: {
    name: 'Fuga ceramiczna Atlas 001 biała 2 kg',
    sourceUrl: 'https://www.castorama.pl/fuga-ceramiczna-atlas-001-biala-2-kg/5905400572254_CAPL.prd',
    fetchedAt: '2027-01-01',
    currency: 'PLN',
    value: 39.98,
  },
  // source: https://www.castorama.pl/fuga-ceramiczna-atlas-037-grafitowy-2-kg/5905400572506_CAPL.prd
  graphite: {
    name: 'Fuga ceramiczna Atlas 037 grafitowy 2 kg',
    sourceUrl: 'https://www.castorama.pl/fuga-ceramiczna-atlas-037-grafitowy-2-kg/5905400572506_CAPL.prd',
    fetchedAt: '2027-01-01',
    currency: 'PLN',
    value: 39.98,
  },
  // source: https://www.castorama.pl/fuga-ceramiczna-atlas-035-szary-2-kg/5905400572452_CAPL.prd
  grey: {
    name: 'Fuga ceramiczna Atlas 035 szary 2 kg',
    sourceUrl: 'https://www.castorama.pl/fuga-ceramiczna-atlas-035-szary-2-kg/5905400572452_CAPL.prd',
    fetchedAt: '2027-01-01',
    currency: 'PLN',
    value: 39.98,
  },
  // source: https://www.castorama.pl/fuga-ceramiczna-atlas-019-jasnobezowy-2-kg/5905400572308_CAPL.prd
  sand: {
    name: 'Fuga ceramiczna Atlas 019 jasnobeżowy 2 kg',
    sourceUrl: 'https://www.castorama.pl/fuga-ceramiczna-atlas-019-jasnobezowy-2-kg/5905400572308_CAPL.prd',
    fetchedAt: '2027-01-01',
    currency: 'PLN',
    value: 39.98,
  },
} as const;
