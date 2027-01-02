import type { InstallationCard } from './designer-supplies';

import { LABEL_TRIMS, PRICED_TRIMS, type TrimCard } from './designer-linerio-trims';

export const linerioTrims: readonly TrimCard[] = [...PRICED_TRIMS, ...LABEL_TRIMS];
const byUrl = new Map(linerioTrims.map((c) => [c.sourceUrl, c]));
const market = new Map(PRICED_TRIMS.filter((c) => c.store === 'merkurymarket').map((c) => [c.sku, c]));
export function trimByUrl(url?: string) {
  if (url) return byUrl.get(url);
}
export function marketTrim(sku?: string) {
  if (sku) return market.get(sku);
}
export const trimDimension = (c: TrimCard) => '265 cm · ' + c.widthMm + ' × ' + c.depthMm + ' mm';
const trimAliases = new Map(
  linerioTrims.map((c) => {
    const size = c.series === 'SM' ? 'S-Line M-Line' : c.series + '-Line';
    const position =
      c.mode === 'left'
        ? 'lewy bok lewa startowa lewe zakończenie lewa listwa boczna L'
        : c.mode === 'right'
          ? 'prawy bok prawa końcowa prawe zakończenie prawa listwa boczna R'
          : 'góra dół górna dolna uniwersalna pozioma zakończenie U';
    const colour = c.colour === 'natural' ? 'naturalny' : c.colour === 'chocolate' ? 'czekoladowy' : c.colour;
    return [
      c.sourceUrl,
      [
        'listwa listwy wykończeniowe do lameli lamela lamele VOX Linerio',
        size,
        position,
        colour,
        c.article,
        c.ean,
        trimDimension(c),
      ]
        .filter(Boolean)
        .join(' '),
    ];
  })
);

// source: https://www.bricomarche.pl/klej-montazowy-uniwersalny-290-ml-vox
export const LINERIO_GLUE = {
  store: 'bricomarche',
  sku: 'klej-montazowy-uniwersalny-290-ml-vox',
  sourceUrl: 'https://www.bricomarche.pl/klej-montazowy-uniwersalny-290-ml-vox',
  name: 'Klej montażowy uniwersalny 290 ml VOX',
  image:
    'https://api.bricomarche.pl/api/images/gallery_545_400/thumbnails/images/81/819919/klej-montazowy-uniwersalny-290-ml-vox-334670.png',
  ean: '5905952206423',
  unit: 'opak.',
  fetchedAt: '2027-01-02',
  value: 44.99,
  currency: 'PLN',
  group: 'supplies',
  section: 'Kleje, fugi i kliny',
} as const satisfies InstallationCard & { ean: string };

export const linerioTerms = (url?: string) =>
  url === LINERIO_GLUE.sourceUrl
    ? 'klej montażowy do lameli paneli Linerio kartusz'
    : url
      ? (trimAliases.get(url) ?? '')
      : '';
