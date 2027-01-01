import type { PlacedItem, RoomDesign } from '@/types/room-designer';
import { HEAT_CARDS } from '@/data/designer-radiators';
import { clampOpening } from './geometry';
import { mainSegment } from './room-shape';
import { cmText, mountLayout, mountSegments } from './wall-mount';
import { heatTerms, type RadiatorCard } from './radiators';
import { productTerms, matchesTerms } from './search';
import { shopQuery, parseDecimal } from './products';
import type { Store } from './store-finishes';

export function windowSpaces(design: RoomDesign) {
  const segments = mountSegments(design);
  return design.openings
    .filter((o) => o.kind === 'window')
    .map((raw, i) => {
      const o = clampOpening(design, raw),
        s = segments.find((w) => w.id === mainSegment(design, o.wall).id)!;
      const start = o.wall === 'south' || o.wall === 'west' ? s.length - o.offsetM - o.widthM : o.offsetM;
      return {
        id: o.id,
        segment: s.id,
        name: s.name + ' · okno ' + (i + 1),
        start,
        width: o.widthM,
        sill: o.sillM,
      };
    });
}
type Space = ReturnType<typeof windowSpaces>[number];
export function centerBelow(space: Space, widthM: number, bottom: string) {
  return { segment: space.segment, left: cmText(space.start + (space.width - widthM) / 2), bottom };
}

const index = HEAT_CARDS.map((p) => ({
  p,
  words: productTerms([p.name, p.sku, p.colour, heatTerms(p.sourceUrl)].join(' ')),
}));
export type HeatFilter = {
  q: string;
  store?: Store;
  type?: 'bath' | 'other';
  space?: Space;
  bottom: string;
  gap: string;
  pitch: string;
  complete: boolean;
};
export function findRadiators(design: RoomDesign, f: HeatFilter) {
  const { space } = f;
  const bottom = parseDecimal(f.bottom, 0, design.heightM * 100);
  const gap = parseDecimal(f.gap, 0, design.heightM * 100);
  const pitch = f.pitch.trim() ? parseDecimal(f.pitch, 1, 4000) : 0;
  if (pitch == null || (space && (bottom == null || gap == null))) return;
  const maxHeight = space ? space.sill * 100 - bottom! - gap! : design.heightM * 100;
  const { tokens, store } = shopQuery(f.q.replace(/(\d)\s+na\s+(?=\d)/gi, '$1x'), f.store);
  const rows = index.flatMap<{ p: RadiatorCard; mount?: ReturnType<typeof centerBelow>; above?: string }>(
    ({ p, words }) => {
      if (
        (store && store !== p.store) ||
        (f.complete && !p.depthCm) ||
        (pitch && pitch !== p.heat.pitchMm) ||
        (f.type && (p.kind === 'towel-radiator') !== (f.type === 'bath')) ||
        !matchesTerms(words, tokens) ||
        p.heightCm > maxHeight + 1e-6
      )
        return [];
      if (!space) return [{ p, mount: undefined, above: undefined }];
      if (p.widthCm > space.width * 100 + 1e-6) return [];
      const mount = centerBelow(space, p.widthCm / 100, f.bottom);
      // Unknown depth: only exclude unavoidable conflicts. The final depth is required and rechecked at placement.
      const item: PlacedItem = {
        id: 'preview-heat',
        kind: p.kind,
        name: p.name,
        widthM: p.widthCm / 100,
        heightM: p.heightCm / 100,
        depthM: (p.depthCm ?? 1) / 100,
        rotationDeg: 0,
        x: 0,
        y: 0,
        color: '#fff',
      };
      const check = mountLayout(design, item, mount);
      return check && !check.error ? [{ p, mount, above: cmText(space.sill - check.top) }] : [];
    }
  );
  return { rows, maxHeight };
}
export function heatSize(p: RadiatorCard) {
  return cmText(p.widthCm / 100) + ' × ' + cmText(p.heightCm / 100) + ' cm';
}
