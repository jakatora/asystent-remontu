import { matchesGypsumJoint } from './gypsum';
import { FINISH_EVIDENCE } from '@/data/designer-finish-evidence';
import type { FinishLook, FinishProduct, FinishSurface } from './finish-catalog';
import { matchesTerms } from './search';

const evidence = new Map(FINISH_EVIDENCE.map((row) => [row.sourceUrl, row]));
export function finishFacts(item: { sourceUrl: string; fetchedAt: string; store: string; sku: string }) {
  const entry = evidence.get(item.sourceUrl);
  return entry && entry.store === item.store && entry.sku === item.sku && entry.fetchedAt >= item.fetchedAt
    ? entry
    : undefined;
}

// The renderer has five roughness groups. Keep the actual trade finish for
// the label and text search, particularly for półmat vs. półpoler vs. satyna.
type Appearance = Pick<FinishProduct, 'look' | 'surface' | 'surfaceDetail'>;
type Kind = 'tile' | 'paint' | 'floor-panel' | 'wall-panel' | 'wallpaper';
type Description = {
  kind: Kind;
  name: string;
  finish?: string;
  pattern?: string;
  colour?: string;
};

const fold = (v = '') =>
  v
    .toLowerCase()
    .replace(/ł/g, 'l')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

function sheen(value: string): Omit<Appearance, 'look'> {
  if (/\blapp?ato\b/.test(value)) return { surface: 'satyna', surfaceDetail: 'lappato' };
  if (/\bpol[ -]?poler\w*/.test(value)) return { surface: 'satyna', surfaceDetail: 'półpoler' };
  if (/\bpol[ -]?mat\w*/.test(value)) return { surface: 'satyna', surfaceDetail: 'półmat' };
  if (/\bpol[ -]?(?:blyszcz|polysk)\w*/.test(value)) return { surface: 'satyna', surfaceDetail: 'półpołysk' };
  if (/\bsatyn\w*|\bsatin\b/.test(value)) return { surface: 'satyna' };
  const gloss = /\b(?:poler(?:owan[aye])?|polysk\w*|blyszcz\w*|gloss(?:y)?)\b/.test(value);
  const matt = /\b(?:mat|matt|matte|matow[aye])\b/.test(value);
  if (gloss && matt) return { surface: 'inna', surfaceDetail: 'mat i połysk' };
  if (/\bcarving\b/.test(value))
    return { surface: 'struktura', surfaceDetail: matt ? 'mat z carvingiem' : 'struktura (carving)' };
  if (gloss) return { surface: 'polysk' };
  if (matt) return { surface: 'mat' };
  if (/\b(?:struktura|strukturaln\w*|relief\w*)\b/.test(value)) return { surface: 'struktura' };
  if (value === 'sugar' || value === 'grit granula') return { surface: 'inna', surfaceDetail: value };
  if (value === 'powloka szklista') return { surface: 'inna', surfaceDetail: 'powłoka szklista' };
  if (value === 'gladki') return { surface: 'inna', surfaceDetail: 'gładka powierzchnia' };
  return { surface: 'inna' };
}

function patternOf(text: string): FinishLook | undefined {
  if (/\bmozaik\w*\b/.test(text)) return 'mozaika';
  if (/\b(?:marmur\w*|marble|calacatta|calacata|carrara|statuario)\b/.test(text)) return 'marmur';
  if (/\b(?:beton\w*|concrete)\b/.test(text)) return 'beton';
  if (
    /\b(?:drewn\w*|wood|wooden|dab|debu|debow\w*|oak|orzech|jesion|sosna|buk|hikora|wiaz|kasztan|walnut|hickory)\b/.test(
      text
    )
  )
    return 'drewno';
  if (/\b(?:kamien\w*|skaly|stone|lupek|lupka|slate|granit|trawertyn\w*)\b/.test(text)) return 'kamien';
  if (/\b(?:cegl\w*|cegiel\w*|metro|brick)\b/.test(text)) return 'cegielka';
}

export function finishProperties(input: Description): Appearance {
  const title = fold(input.name);
  const panel = input.kind === 'floor-panel' || input.kind === 'wall-panel';
  // A paint shade can be called "Beton" or "Dąb". It is not a pattern.
  // Never infer the shine of vinyl from a design name like "Polished Concrete".
  if (input.kind === 'wallpaper') return { surface: 'inna', look: 'gladka' };
  const listed = fold(input.finish);
  // Smoothness alone does not determine sheen. A named matt tile can also be smooth.
  const named = panel ? title.replace(/\bpolished concrete\b/g, '') : title;
  const coating =
    listed === 'gladki' && sheen(named).surface !== 'inna' ? sheen(named) : sheen(listed || named);
  if (input.kind === 'paint') return { ...coating, look: 'gladka' };
  // Mosaic changes how the app counts sheets and grout. Keep it even
  // if the listed effect for that sheet is e.g. marble or stone.
  if (!panel && /mozaik/.test(title)) return { ...coating, look: 'mozaika' };
  const pattern = fold(input.pattern);
  const decor = panel ? patternOf(fold(input.colour)) : undefined;
  const specific = pattern && !/^(?:inne\/uniwersalne|inna|inny)$/.test(pattern);
  const look = patternOf(pattern) ?? decor ?? (!specific ? patternOf(title) : undefined);
  // 'gladka' and 'inna' are neutral rendering defaults. They do not prove
  // that the surface is smooth or that it has any particular sheen.
  return { ...coating, look: look ?? 'gladka' };
}

const looks: Record<FinishLook, string> = {
  marmur: 'efekt marmuru',
  kamien: 'efekt kamienia',
  beton: 'efekt betonu',
  drewno: 'efekt drewna',
  cegielka: 'cegiełka',
  mozaika: 'mozaika',
  gladka: '',
};
const coatings: Record<FinishSurface, string> = {
  mat: 'mat',
  polysk: 'połysk',
  struktura: 'struktura',
  satyna: 'satyna',
  inna: '',
};
export function finishDescription(item: Appearance) {
  return [looks[item.look], item.surfaceDetail ?? coatings[item.surface]].filter(Boolean).join(' · ');
}

export const SURFACE_NAMES = {
  mat: 'Mat',
  polysk: 'Połysk',
  satyna: 'Satyna',
  polmat: 'Półmat',
  polpoler: 'Półpoler i lappato',
  polpolysk: 'Półpołysk',
  mieszane: 'Mat i połysk',
  struktura: 'Struktura',
} as const;
export const PATTERN_NAMES = {
  drewno: 'Drewno',
  marmur: 'Marmur',
  beton: 'Beton',
  kamien: 'Kamień',
  cegielka: 'Cegiełka',
  mozaika: 'Mozaika',
} as const;
export type SheenFilter = keyof typeof SURFACE_NAMES | 'wszystkie';
export type PatternFilter = keyof typeof PATTERN_NAMES | 'wszystkie';

function coatingOf(item: Appearance) {
  if (item.surfaceDetail === 'mat i połysk') return 'mieszane';
  if (item.surfaceDetail === 'półmat') return 'polmat';
  if (item.surfaceDetail === 'półpoler' || item.surfaceDetail === 'lappato') return 'polpoler';
  if (item.surfaceDetail === 'półpołysk') return 'polpolysk';
  return item.surface;
}

export function similarFinish(a: Appearance, b: Appearance) {
  const coating = coatingOf(a);
  return (
    coating !== 'inna' &&
    coating === coatingOf(b) &&
    (a.look === 'gladka' ? b.look !== 'drewno' && b.look !== 'mozaika' : a.look === b.look)
  );
}

// Each group shows the effect of replacing just that selection. A selection
// remains removable if a new query or a shop filter leaves it with no matches.
export function finishChoices(
  items: readonly FinishProduct[],
  surface: SheenFilter,
  look: PatternFilter,
  countWhen?: (p: FinishProduct) => boolean
) {
  const finishes = new Map<string, number>();
  const patterns = new Map<string, number>();
  const matches: FinishProduct[] = [];
  for (const item of items) {
    const coating = coatingOf(item);
    const fitsSurface = surface === 'wszystkie' || surface === coating;
    const fitsLook = look === 'wszystkie' || look === item.look;
    if (fitsSurface && fitsLook) matches.push(item);
    if (countWhen && !countWhen(item)) continue;
    if (fitsLook) finishes.set(coating, (finishes.get(coating) ?? 0) + 1);
    if (fitsSurface) patterns.set(item.look, (patterns.get(item.look) ?? 0) + 1);
  }
  function options<T extends string>(
    labels: Record<T, string>,
    counts: Map<string, number>,
    selected: string
  ) {
    return (Object.keys(labels) as T[])
      .filter((id) => id === selected || counts.has(id))
      .map((id) => ({
        id,
        label: labels[id],
        count: counts.get(id) ?? 0,
      }));
  }
  return {
    matches,
    finishes: options(SURFACE_NAMES, finishes, surface),
    patterns: options(PATTERN_NAMES, patterns, look),
  };
}

// Resolve Polish inflections only against measured finishes. Product names,
// SKUs and general shop queries keep their original, prefix-based matching.
const effects: [RegExp, FinishLook][] = [
  [/^(?:marmur(?:u|em|ow\w*)?|marmuropodobn\w*)$/, 'marmur'],
  [/^(?:beton(?:u|em|ow\w*)?|betonopodobn\w*|concrete)$/, 'beton'],
  [/^(?:kamien(?:ia|iem|n\w*)?|kamieniopodobn\w*|stone)$/, 'kamien'],
  [/^(?:drewn(?:o|a|em|opodobn\w*)|wood)$/, 'drewno'],
  [/^ceg(?:la|ly|ielk[ai])$/, 'cegielka'],
  [/^mozaik[ai]$/, 'mozaika'],
];

// A copied title may contain a collection name (e.g. "Floral Stone") that
// differs from the technical effect. It must still find its own SKU. The
// independently selected chip, room and installation filters still apply.
const titleKeys = new WeakMap<FinishProduct, string>();
function titleKey(item: FinishProduct) {
  let key = titleKeys.get(item);
  if (!key) {
    key = fold(item.namePl).trim().replace(/\s+/g, ' ');
    titleKeys.set(item, key);
  }
  return key;
}

export function finishQuery(tokens: readonly string[], raw: string) {
  const title = fold(raw).trim().replace(/\s+/g, ' ');
  const words: string[] = [];
  const checks: ((item: Appearance) => boolean)[] = [];
  for (const token of tokens) {
    // "Dąb Kamienny" is the name of an oak design.
    const effect =
      token === 'kamienny' && tokens.includes('dab')
        ? undefined
        : effects.find(([rule]) => rule.test(token))?.[1];
    if (effect) {
      if (/^(?:efekt|efektem|imitacja|imitacje|wzor|wzorem)$/.test(words[words.length - 1] ?? ''))
        words.pop();
      checks.push((p) => p.look === effect);
    } else if ((token === 'mat' || token === 'polysk') && tokens.includes('mat') && tokens.includes('polysk'))
      checks.push((p) => coatingOf(p) === 'mieszane');
    else if (/^(?:mat|macie|matem|matow(?:ym|ych|ej|ego))$/.test(token))
      checks.push((p) => p.surface === 'mat');
    else if (/^(?:polysk(?:u|iem)?|blyszczac\w*|polerowan\w*|gloss)$/.test(token))
      checks.push((p) => p.surface === 'polysk');
    else if (/^satyn(?:a|ie|ow\w*)$/.test(token))
      checks.push((p) => p.surface === 'satyna' && !p.surfaceDetail);
    else if (/^polmat\w*$/.test(token)) checks.push((p) => coatingOf(p) === 'polmat');
    else if (/^polpoler\w*$/.test(token)) checks.push((p) => coatingOf(p) === 'polpoler');
    else if (/^pol(?:polysk|blyszcz)\w*$/.test(token)) checks.push((p) => coatingOf(p) === 'polpolysk');
    else if (/^struktur(?:a|ze|aln\w*)$/.test(token)) checks.push((p) => p.surface === 'struktura');
    else words.push(/^debow(?:e|y|a|ych)$/.test(token) ? 'dab' : token);
  }
  return (item: FinishProduct, terms: readonly string[]) =>
    (checks.every((check) => check(item)) && matchesTerms(terms, words) && matchesGypsumJoint(item,raw)) ||
    (title.length > 0 && titleKey(item) === title);
}
