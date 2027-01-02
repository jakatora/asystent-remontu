import { reviewedFixtures as FIXTURES } from './reviewed-cabinets';
import { PARTIAL_FIXTURES } from '@/data/designer-partial-models';
import { HEAT_CARDS } from '@/data/designer-radiators';
import { appliances } from './appliance-catalog';
import { BED_MODELS } from '@/data/designer-bedroom';
import { fullRadiators, partialRadiators } from './radiators';
import type { FixtureCard, PartialFixtureCard } from './fixture-products';

// A later technical sheet supersedes the older partial listing for the same store and article.
const key = (p: PartialFixtureCard) => p.store + ':' + p.sku;
const revised = new Set([...BED_MODELS, ...appliances, ...HEAT_CARDS].map(key));
export const roomFixtures: readonly FixtureCard[] = [
  ...FIXTURES.filter((p) => !revised.has(key(p))),
  ...BED_MODELS,
  ...fullRadiators,
  ...appliances,
];
export const incompleteFixtures: readonly PartialFixtureCard[] = [
  ...PARTIAL_FIXTURES.filter((p) => !revised.has(key(p))),
  ...partialRadiators,
];
