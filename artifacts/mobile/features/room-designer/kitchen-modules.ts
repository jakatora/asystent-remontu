import { cabinetKeywords } from './retail-cabinets';
import { sinkBaseKind } from './sink-products';
import type { FixtureCard } from './fixture-products';
import { reviewedFixtures as FIXTURES, cabinetOffers } from './reviewed-cabinets';
import type { Store } from './store-finishes';
import { productTerms, matchesTerms } from './search';
import { shopQuery } from './products';
import { parseProductLink } from './product-link';
import { isWithdrawn } from './local-shop';

export type RowLevel = 'lower' | 'upper';
// A draft retains exactly what the user typed. Only a validated amount goes
// to the existing priceOverrides record when the row is saved.
export type RowChoice = { url: string; id?: string; unitPrice?: string };
export type KitchenDraft = {
  level: RowLevel;
  segment: string;
  left: string;
  span: string;
  bottom: string;
  edit: string[];
  parts: RowChoice[];
};

function collection(c: FixtureCard) {
  const title =
    c.series?.trim() ||
    c.name.match(/\b(Chester|Newport|Oxford|Sevilla|Tokyo|Vienne|Solea|Concordia|Klara)\b/i)?.[1];
  return title ? title[0].toLocaleUpperCase('pl-PL') + title.slice(1).toLocaleLowerCase('pl-PL') : undefined;
}
export function seriesName(card: FixtureCard) {
  return collection(card) ?? 'Inne';
}
export const cabinetModules = FIXTURES.filter(
  (c) =>
    ((c.cabinet === 'upper' && c.kind === 'wall-cabinet') ||
      (c.cabinet === 'lower' && c.kind === 'kitchen-counter') ||
      (c.cabinet === 'tower' && c.kind === 'wardrobe')) &&
    c.widthCm > 0 &&
    c.heightCm > 0 &&
    c.depthCm > 0 &&
    !isWithdrawn(c.sourceUrl)
);
const byUrl = new Map(cabinetModules.map((c) => [c.sourceUrl, c]));
const bySku = new Map(cabinetModules.map((c) => [c.store + ':' + c.sku, c]));
export function moduleCard(url: string) {
  const direct = byUrl.get(url);
  if (direct) return direct;
  const product = parseProductLink(url);
  return product && bySku.get(product.store + ':' + product.sku);
}
const searchable = cabinetModules.map((c) => ({
  c,
  terms: productTerms(
    [
      c.name,
      c.sku,
      cabinetOffers.get(c.sourceUrl)?.article,
      cabinetKeywords(c.sourceUrl,true),
      seriesName(c),
      c.cabinet==='lower' && sinkBaseKind(c.name) ? 'pod zlew zlewozmywak' : '',
      c.colour,
      c.caseColour,
      c.cabinet === 'upper' ? 'górna wisząca' : c.cabinet === 'tower' ? 'słupek wysoka' : 'dolna stojąca',
      c.widthCm + ' cm',
    ].join(' ')
  ),
}));
export function modulesFor(level: RowLevel, query = '', filter?: Store) {
  const { store, tokens } = shopQuery(query, filter);
  return searchable
    .filter(
      ({ c, terms }) =>
        (!store || store === c.store) &&
        (c.cabinet === level || (level === 'lower' && c.cabinet === 'tower')) &&
        (!tokens.length || matchesTerms(terms, tokens))
    )
    .map((x) => x.c)
    .sort((a, b) => (a.value ?? Infinity) - (b.value ?? Infinity) || a.name.localeCompare(b.name, 'pl'));
}

export function reuseRowParts(initial: KitchenDraft, parts: RowChoice[]) {
  // Reuse every retained physical unit only once, including its manual cost/ownership.
  const pool = [...initial.parts];
  for (const p of parts)
    if (p.id) {
      const idx = pool.findIndex((o) => o.id === p.id);
      if (idx >= 0) pool.splice(idx, 1);
    }
  const updated = parts.map((part) => {
    if (part.id) return part;
    const idx = pool.findIndex((o) => o.url === part.url);
    return idx >= 0 ? { ...pool.splice(idx, 1)[0], ...part } : part;
  });
  return updated;
}

export function remainingWidth(span: number, used: number, replaceWidth = 0) {
  return Math.max(0, span - used + replaceWidth);
}

export function plainModule(c: FixtureCard) {
  // Suggest only plain wall or base storage. Special units must be chosen by the user.
  if (
    !collection(c) ||
    (c.cabinet === 'upper' && /nad okap|okgr/i.test(c.name)) ||
    !c.colour ||
    c.value == null ||
    c.value <= 0 ||
    c.cabinet === 'tower'
  )
    return false;
  if (
    /zlew|zmywar|piekarn|okap|lodów|chłodz|naroż|zaślep|ociek|otwart|witryn|specjal|szkło|cargo|kuchen[kc]|pod płyt|z blatem|(?:^|[\s\d_-])(?:zl|zł|ku|p|ok|okap|otw|gas|o|oc|zas|pz|gn|nz|nd|gr|dr|dw|z|zmyw)(?:\s|$|[-/])/i.test(
      c.name
    )
  )
    return false;
  // For coded ranges do not infer general storage from an unexplained suffix.
  if (
    c.store === 'merkurymarket' &&
    !/\b[DGW]\d+(?:s\/?\d+)?\s+(?:(?:\d+[ds](?:z|\d+s)?|uchwyt|[lp])\s+)?(?:czarny|biały|biała|white|grey|beige|orzech|dąb|gliniany|grafit|kaszmir|szary|antracyt)/i.test(
      c.name
    )
  )
    return false;
  return c.cabinet === 'lower' ? c.heightCm >= 65 && c.heightCm <= 95 : c.heightCm >= 50;
}
export interface RowOption {
  cards: FixtureCard[];
  cents: number;
  width: number;
  series: string;
}
const better = (a: RowOption, b: RowOption) =>
  b.width - a.width || a.cents - b.cents || a.cards.length - b.cards.length;
export function suggestRows(cards: readonly FixtureCard[], widthM: number, limit = 24) {
  if (!Number.isFinite(widthM) || widthM < 0.05 || widthM > 20 || limit < 1) return [];
  const groups = new Map<string, FixtureCard[]>();
  for (const c of cards) {
    if (!plainModule(c) || c.widthCm > widthM * 100 + 1e-5) continue;
    const key = JSON.stringify([
      c.store,
      collection(c),
      c.cabinet,
      c.colour,
      c.caseColour,
      c.depthCm,
      c.heightCm,
    ]);
    const group = groups.get(key) ?? [];
    group.push(c);
    groups.set(key, group);
  }
  const options: RowOption[] = [];
  const target = Math.floor(widthM * 1000 + 1e-5);
  for (const group of groups.values()) {
    const series = seriesName(group[0]);
    // Dynamic programming in millimetres. Keep the lowest price at every
    // exact width and count; a cheaper prefix may already use all slots.
    let prior = new Map<number, RowOption>([[0, { cards: [], width: 0, cents: 0, series }]]);
    let best: RowOption | undefined;
    for (let n = 0; n < limit && prior.size; n++) {
      const next = new Map<number, RowOption>();
      for (const [w, p] of prior)
        for (const card of group) {
          const width = w + Math.round(card.widthCm * 10);
          if (width > target) continue;
          const cents = p.cents + Math.round(card.value! * 100);
          if ((next.get(width)?.cents ?? Infinity) <= cents) continue;
          const candidate = { series, width: width / 1000, cents, cards: [...p.cards, card] };
          next.set(width, candidate);
          if (!best || better(candidate, best) < 0) best = candidate;
        }
      prior = next;
    }
    if (best) options.push(best);
  }
  return options.sort(better);
}
