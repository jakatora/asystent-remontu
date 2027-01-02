import type { FixtureCard, PartialFixtureCard } from './fixture-products';
import { HEAT_CARDS } from '@/data/designer-radiators';
import { parseProductLink } from './product-link';

export type HeatSpec = {
  profile: 'ladder' | 'panel' | 'column' | 'vertical';
  brand?: string;
  watts?: number;
  t50W?: number;
  electric?: boolean;
  pitchMm?: number;
  connection?: string;
};
export type RadiatorCard = PartialFixtureCard & {
  kind: 'wall-radiator' | 'towel-radiator';
  widthCm: number;
  heightCm: number;
  value: number;
  image: string;
  heat: HeatSpec;
  seller?: string;
  article?: string;
  regional?: boolean;
  bulkyPLN?: 99 | 169;
};
export const fullRadiators = HEAT_CARDS.filter((p): p is RadiatorCard & FixtureCard => p.depthCm !== null);
export const partialRadiators = HEAT_CARDS.filter((p) => p.depthCm === null);
const byUrl = new Map(HEAT_CARDS.map((p) => [p.sourceUrl, p]));
const byId = new Map(HEAT_CARDS.map((p) => [p.store + ':' + p.sku, p]));

export function radiatorBySku(ref: Pick<RadiatorCard, 'store' | 'sku'>) {
  return byId.get(ref.store + ':' + ref.sku);
}
export function radiatorFor(url?: string) {
  if (!url) return;
  const direct = byUrl.get(url);
  if (direct) return direct;
  const ref = parseProductLink(url);
  return ref ? radiatorBySku(ref) : undefined;
}
export function heatSizeValid(p: RadiatorCard, kind: string, w: number, d: number, h: number) {
  return (
    kind === p.kind &&
    Math.abs(w - p.widthCm) < 0.001 &&
    Math.abs(h - p.heightCm) < 0.001 &&
    d >= 1 &&
    d + 0.001 >= (p.depthCm ?? 1) &&
    d <= 100
  );
}
export function heatTerms(url?: string) {
  const p = url && byUrl.get(url);
  if (!p) return '';
  const { brand, profile, watts, t50W, connection, pitchMm, electric } = p.heat;
  const power = t50W || watts;
  return [
    'grzejnik grzejniki kaloryfer kaloryfery ścienny ogrzewanie',
    profile === 'ladder'
      ? 'drabinkowy łazienkowy drabinka łazienka'
      : profile === 'panel'
        ? 'panelowy płytowy pokojowy'
        : 'dekoracyjny pokojowy',
    profile === 'vertical' ? 'pionowy' : '',
    electric ? 'elektryczny' : '',
    p.article,
    p.seller,
    brand,
    connection,
    pitchMm ? pitchMm + 'mm ' + pitchMm + ' mm' : '',
    power ? power + 'W ' + power + ' W' : '',
    t50W ? 'T50' : '',
    p.widthCm + 'x' + p.heightCm,
    p.heightCm + 'x' + p.widthCm,
  ]
    .filter(Boolean)
    .join(' ');
}
export function heatDescription(h: HeatSpec) {
  return [
    h.electric ? 'Elektryczny' : '',
    h.t50W ? h.t50W + ' W (ΔT50)' : h.watts ? h.watts + ' W' : '',
    h.electric && /^elektryczn[ey]$/i.test(h.connection ?? '') ? '' : h.connection,
    h.pitchMm ? 'Rozstaw ' + String(h.pitchMm).replace('.', ',') + ' mm' : '',
  ]
    .filter(Boolean)
    .join(' · ');
}
