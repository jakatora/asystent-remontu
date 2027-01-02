import { STEGU_WALLS } from '@/data/designer-stegu';
import type { FinishProduct } from './finish-catalog';

const pl = (n: number) => String(n).replace('.', ',');
const key = (sku: string) => 'tile:store:leroymerlin:' + sku;
const products = new Map(STEGU_WALLS.map((card) => [key(card.sku), card]));

export function gypsumCard(product?: FinishProduct) {
  if (!product || product.wallFinish !== 'tiles' || product.appliesTo !== 'wall') return;
  const card = products.get(product.id);
  if (
    !card ||
    card.sourceUrl !== product.sourceUrl ||
    card.pack !== product.packageM2 ||
    card.widthMm / 1000 !== product.tileWM ||
    card.heightMm / 1000 !== product.tileHM
  )
    return;
  return card;
}

export function fixedJointNote(product?: FinishProduct) {
  const tile = gypsumCard(product);
  if (!tile) return;
  return tile.kind === 'joint'
    ? 'Gotowa fuga jest częścią płytki. W planie docinek nie doliczamy kolejnej spoiny.'
    : 'Płytki układa się na styk. W planie docinek nie doliczamy spoiny.';
}

// The search tokenizer drops standalone "z" and normalizes "fugi" to "fuga".
// Keep a ready-made joint distinct from a butt joint in every search view.
export function matchesGypsumJoint(p: FinishProduct, raw: string) {
  const card = gypsumCard(p);
  if (!card) return true;
  if (/\bz\s+(?:gotow[ąa]\s+)?fug[ąa]/i.test(raw)) return card.kind === 'joint';
  if (/\bbez\s+fug/i.test(raw)) return card.kind !== 'joint';
  return true;
}

// source: https://stegu.pl/porady/instrukcje-montazu/instrukcja-montazu-plytek-gipsowych-ceglopodobnych-z-gotowa-fuga/
// source: https://stegu.pl/porady/instrukcje-montazu/instrukcja-montazu-plytek-gipsowych-bez-fugowania/
export const GYPSUM_TILES: readonly FinishProduct[] = STEGU_WALLS.map((card) => {
  const stone = card.kind === 'stone';
  const joint = card.kind === 'joint';
  const name = (stone ? 'Kamień gipsowy' : 'Cegła gipsowa') + ' Stegu ' + card.series;
  const type = joint ? 'Gotowa fuga' : 'Bez fugowania';
  return {
    id: key(card.sku),
    namePl: name + ' ' + card.tone + (joint ? ' z fugą' : ''),
    category: 'plytki-scienne',
    appliesTo: 'wall',
    wallFinish: 'tiles',
    colorFamily: card.family,
    color: card.color,
    surface: 'struktura',
    look: stone ? 'kamien' : 'cegielka',
    tileWM: card.widthMm / 1000,
    tileHM: card.heightMm / 1000,
    formatLabel: pl(card.widthMm / 10) + '×' + pl(card.heightMm / 10),
    formatNote: type + ' · ' + card.pieces + ' szt. w paczce',
    packageM2: card.pack,
    piecesPerPack: card.pieces,
    packagePricePLN: card.value,
    pricePerM2: card.priceM2,
    priceKind: 'zweryfikowana',
    wasteRatio: 0.1,
    sourceUrl: card.sourceUrl,
    fetchedAt: card.fetchedAt,
    image: card.image,
    notesPl:
      type +
      ' · ' +
      card.pieces +
      ' szt. w paczce · Do suchych wnętrz. Sprawdź podłoże i zalecenia na opakowaniu.',
    dryOnly: true,
    searchKeywords: [
      card.sku,
      'płytka dekoracyjna dekoracyjny dekoracyjne gips gipsowa gipsowy gipsowe ściana ścienna',
      type,
      joint ? 'z fugą gotową fugą' : 'bez fugi',
      card.family === 'kolor' ? 'czerwona ceglany ceglasta' : '',
      stone ? 'kamień dekoracyjny' : 'cegłopodobna cegiełki cegiełka cegła brick',
    ].join(' '),
    shops: [],
  };
});
