import type { RoomDesign, RoomGood } from '@/types/room-designer';
import { linerioTrims, trimByUrl } from '@/data/designer-linerio';
import type { TrimCard } from '@/data/designer-linerio-trims';
import { SLAT_CARDS } from '@/data/designer-slat-panels';
import { isLinerioPanel, linerioReview } from './linerio-placement';
import { wallSegments } from './room-shape';
import type { FinishProduct } from './finish-catalog';
import { finishAreas } from './surface-measure';
import { slatQuantity } from './slat-panels';
import { groupDelivery, type Destination } from './designer-delivery';
import { asShopGood } from './local-shop';
import { parseProductLink } from './product-link';
import { isWithdrawn } from './withdrawn-products';
import { inStoreOnly, needsStockCheck } from './cartons';

// source: https://api-bw.vox.pl/file/product/category/instruction/VOX-Instrukcja-monta%C5%BCu-Linerio-52024.pdf#page=3
// source: https://api-bw.vox.pl/file/product/category/instruction/VOX-Instrukcja-monta%C5%BCu-Linerio-52024.pdf#page=7
// The mounting diagram distinguishes left/right end profiles and the
// universal top/bottom trim. The effective cover after fitting isn't
// verified, so don't subtract the nominal widths from the measured wall.
export const trimPositions = ['left', 'right', 'top', 'bottom'] as const;
export type TrimPosition = (typeof trimPositions)[number];
export const trimNames = {
  left: 'Lewy bok',
  right: 'Prawy bok',
  top: 'Góra',
  bottom: 'Dół',
  rail: 'Listwa uniwersalna',
};
export const trimShades = {
  natural: 'Natural',
  mocca: 'Mocca',
  chocolate: 'Chocolate',
  biały: 'biały',
  szary: 'szary',
  antracyt: 'antracyt',
};

const panels = new Map(SLAT_CARDS.map((p) => [p.sourceUrl, p]));
export function trimProfile(p: FinishProduct) {
  const panel = panels.get(p.sourceUrl);
  if (!panel || !isLinerioPanel(p) || isWithdrawn(p.sourceUrl)) return;
  // Use only reviewed SKUs and the manufacturer's colour name, never
  // the approximate preview shade (Natural Black is a different finish).
  const match = panel.name.match(/\bLinerio ([SML])-Line\b/i);
  const shade = panel.name.match(
    /(?:^|\s)(Natural|Mocca|Chocolate|Szary|Grey|Biały|White|Antracyt|Anthracite)(?:\s|$)/i
  );
  if (!match || !shade || /\bblack\b/i.test(panel.name)) return;
  const series = match[1].toUpperCase();
  const raw = shade[1].toLowerCase();
  const colour =
    raw === 'white' ? 'biały' : raw === 'grey' ? 'szary' : raw === 'anthracite' ? 'antracyt' : raw;
  const depth = series === 'L' ? 21 : 12;
  const cards = linerioTrims.filter(
    (c) =>
      c.colour === colour &&
      c.depthMm === depth &&
      (c.series === series || (c.mode === 'rail' && c.series === 'SM' && depth === 12)) &&
      !isWithdrawn(c.sourceUrl) &&
      !needsStockCheck(c.sourceUrl)
  );
  if (!cards.length) return;
  return { panel, series, colour: cards[0].colour, cards };
}

export function trimScope(design: RoomDesign, p: FinishProduct) {
  const profile = trimProfile(p);
  if (!profile) return;
  const group = finishAreas(design).find((g) => g.product?.id === p.id && g.wall > 0);
  if (!group || linerioReview(design, p, group.sides)?.conflict) return;
  const runs = wallSegments(design)
    .filter((s) => group.sides.includes(s.wall))
    .map((s) => ({ wall: s.wall, mm: Math.round(Math.hypot(s.x2 - s.x1, s.y2 - s.y1) * 1000) }))
    .filter((r) => r.mm > 0);
  if (!runs.length) return;
  const height = Math.round(design.heightM * 1000);
  const canEnd = height > 0 && height <= profile.panel.lengthMm;
  const hasRail = profile.cards.some((c) => c.mode === 'rail');
  const available = trimPositions.filter((pos) => (pos === 'left' || pos === 'right' ? canEnd : hasRail));
  const measure = slatQuantity(design, p, group.wall, group.sides, design.priceOverrides?.[p.id]);
  return { ...profile, measure, runs, height, canEnd, hasRail, available };
}

export type TrimScope = NonNullable<ReturnType<typeof trimScope>>;
const cents = (value: number) => Math.round(value * 100);
function item(d: RoomDesign, c: TrimCard, quantity: number) {
  const matches =
    d.goods?.filter((g) => {
      const alt = trimByUrl(g.url);
      return (
        alt &&
        alt.mode === c.mode &&
        alt.series === c.series &&
        alt.colour === c.colour &&
        g.unit === c.unit &&
        g.id === 'store:' + alt.store + ':' + alt.sku &&
        g.kind === 'material'
      );
    }) ?? [];
  const saved = matches.find((g) => g.url === c.sourceUrl);
  const current = saved ?? asShopGood(parseProductLink(c.sourceUrl)!);
  const existing = matches.reduce((n, g) => n + g.quantity, 0);
  const remaining = Math.max(0, quantity - existing);
  const manual = d.priceOverrides?.[current.id];
  const unit = manual ?? current.price;
  const own = d.ownedItemIds?.includes(current.id);
  const edited = manual != null || (saved && saved.price !== c.value);
  const overlap = d.goods?.some((g) => (g.id === current.id || g.url === c.sourceUrl) && g !== saved);
  const next: RoomGood | undefined =
    remaining && !own && !overlap ? { ...current, quantity: (saved?.quantity ?? 0) + remaining } : undefined;
  return {
    card: c,
    quantity,
    unit,
    amount: unit == null ? undefined : cents(unit) * quantity,
    existing,
    remaining,
    own,
    edited,
    next,
  };
}

type Parcel = { sku: string; unit: string; quantity: number; amount: number };
export function trimQuotes(
  d: RoomDesign,
  scope: TrimScope,
  positions: readonly TrimPosition[],
  runIds: readonly number[],
  destination?: Destination
) {
  const { panel, measure } = scope;
  const chosen = scope.available.filter((pos) => positions.includes(pos));
  const selected = scope.runs.filter((_, idx) => runIds.includes(idx));
  const railCount = Number(chosen.includes('top')) + Number(chosen.includes('bottom'));
  const need = {
    left: chosen.includes('left') ? selected.length : 0,
    right: chosen.includes('right') ? selected.length : 0,
    rail: railCount * selected.reduce((sum, r) => sum + Math.ceil(r.mm / panel.lengthMm), 0),
  };
  const types = (['left', 'right', 'rail'] as const).filter((k) => need[k] > 0);
  if (!types.length) return [];
  const goods = measure.totalPLN == null ? undefined : cents(measure.totalPLN);
  const offers = [...new Set(scope.cards.map((c) => c.store))].flatMap((store) => {
    const lines = types.flatMap((mode) => {
      const c = scope.cards.find((x) => x.mode === mode && x.store === store);
      return c ? [item(d, c, need[mode])] : [];
    });
    if (lines.length !== types.length) return [];
    const amount = lines.every((l) => l.amount != null)
      ? lines.reduce((sum, l) => sum + l.amount!, 0)
      : undefined;
    const total = amount != null && goods != null ? amount + goods : undefined;
    const parcels = new Map<typeof panel.store, Parcel[]>();
    if (
      total != null &&
      destination &&
      !lines.some((l) => inStoreOnly(l.card.sourceUrl)) &&
      !inStoreOnly(panel.sourceUrl) &&
      !needsStockCheck(panel.sourceUrl)
    ) {
      parcels.set(
        store,
        lines.map((l) => ({ sku: l.card.sku, unit: l.card.unit, quantity: l.quantity, amount: l.amount! }))
      );
      const same = parcels.get(panel.store) ?? [];
      same.push({ sku: panel.sku, unit: 'szt.', quantity: measure.packages, amount: goods! });
      parcels.set(panel.store, same);
    }
    const charges = destination
      ? [...parcels].map(([shop, items]) => ({
          shop,
          ...groupDelivery(
            shop,
            items.reduce((sum, l) => sum + l.amount, 0),
            false,
            destination,
            items,
            destination.now
          ),
        }))
      : [];
    const shipping =
      charges.length && charges.every((q) => q.grosze != null)
        ? charges.reduce((sum, q) => sum + q.grosze!, 0)
        : undefined;
    const final = shipping != null && total != null ? total + shipping : undefined;
    const width = lines.reduce((sum, l) => sum + (l.card.mode === 'rail' ? 0 : l.card.widthMm), 0);
    return [{ store, lines, amount, goods, total, shipping, final, charges, width }];
  });
  return offers.sort(
    (a, b) => (a.final ?? Infinity) - (b.final ?? Infinity) || (a.amount ?? Infinity) - (b.amount ?? Infinity)
  );
}
