import type { InstallationCard } from './designer-supplies';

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
  url === LINERIO_GLUE.sourceUrl ? 'klej montażowy do lameli paneli Linerio kartusz' : '';
