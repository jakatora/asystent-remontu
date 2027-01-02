import type { RoomDesign } from '@/types/room-designer';
import {
  applianceByUrl,
  applianceCurrent,
  applianceSpec,
  otherAppliance,
  type Appliance,
} from './appliance-catalog';
import type { Option } from './basket-options';
import { asShopGood, barcode } from './local-shop';
import { parseProductLink } from './product-link';
import type { CostLine } from './room-cost';
import { stores } from './store-finishes';

function listed(c: Appliance) {
  const ref = parseProductLink(c.sourceUrl);
  return ref && asShopGood(ref);
}

function label(c: Appliance, quantity: number) {
  return [stores[c.store], applianceSpec(c)?.seller, quantity + ' szt.'].filter(Boolean).join(' · ');
}

// The EAN identifies the device, not the checkout line. Only change the
// purchase source for an unambiguous original order. Never refit a placed item.
export function applianceChoices(
  d: RoomDesign,
  lines: readonly CostLine[],
  eligible: ReadonlySet<string> | undefined,
  now: number,
  canOrder: (url: string) => boolean
): Option[] {
  const swaps = lines.flatMap((line) => {
    const from = applianceByUrl(line.url);
    const code = applianceSpec(from)?.ean;
    if (
      !from ||
      !code ||
      (eligible && !eligible.has(code)) ||
      line.owned ||
      line.missing ||
      line.unit !== 'szt.' ||
      line.unitPricePLN !== from.value ||
      line.name !== from.name ||
      !Number.isSafeInteger(line.quantity) ||
      line.quantity < 1 ||
      barcode(line.url) !== code ||
      !applianceCurrent(from, now) ||
      !canOrder(from.sourceUrl)
    )
      return [];
    const to = otherAppliance(from);
    if (
      !to ||
      barcode(to.sourceUrl) !== code ||
      !applianceCurrent(to, now) ||
      from.fetchedAt !== to.fetchedAt ||
      !canOrder(to.sourceUrl)
    )
      return [];
    const current = listed(from),
      target = listed(to);
    if (
      !current ||
      !target ||
      [line.id, current.id, target.id].some(
        (id) => d.priceOverrides?.[id] != null || d.ownedItemIds?.includes(id)
      ) ||
      lines.some((l) => l !== line && (barcode(l.url) === code || l.id === current.id || l.id === target.id))
    )
      return [];
    const placed = d.items.find((i) => i.id === line.id);
    let apply: Option['apply'];
    if (placed) {
      const m = placed.model;
      if (
        placed.kind !== from.kind ||
        !m ||
        m.url !== from.sourceUrl ||
        m.name !== from.name ||
        m.price !== from.value ||
        m.fetchedAt !== from.fetchedAt ||
        line.priceKind !== 'zweryfikowana' ||
        line.quantity !== 1
      )
        return [];
      apply = (room) => ({
        ...room,
        items: room.items.map((i) =>
          i.id !== placed.id
            ? i
            : {
                ...i,
                model: {
                  ...m,
                  url: to.sourceUrl,
                  name: to.name,
                  image: to.image,
                  price: to.value,
                  fetchedAt: to.fetchedAt,
                },
              }
        ),
      });
    } else {
      const g = d.goods?.find((g) => g.id === line.id);
      if (
        !g ||
        g.id !== current.id ||
        g.kind !== current.kind ||
        g.store !== current.store ||
        g.name !== current.name ||
        g.price !== current.price ||
        g.unit !== current.unit ||
        g.quantity !== line.quantity ||
        g.url !== from.sourceUrl ||
        target.price !== to.value ||
        target.kind !== g.kind ||
        target.unit !== g.unit
      )
        return [];
      apply = (room) => ({
        ...room,
        goods: room.goods!.map((entry) => (entry.id !== g.id ? entry : { ...target, quantity: g.quantity })),
      });
    }
    const change = {
      name:
        (from.kind === 'washer' ? 'Pralka ' : from.kind === 'stove' ? 'Kuchenka ' : 'Lodówka ') +
        applianceSpec(from)!.sameModel +
        ' · ten sam model',
      code,
      before: label(from, line.quantity),
      after: label(to, line.quantity),
      current: Math.round(from.value * 100) * line.quantity,
      proposed: Math.round(to.value * 100) * line.quantity,
    };
    return [{ change, apply, code, to: to.store }];
  });
  const result = new Map<string, Option>();
  function include(moved: typeof swaps) {
    if (!moved.length) return;
    const key = 'agd:' + moved.map((m) => m.code).join(',');
    result.set(key, {
      key,
      ...(swaps.length > 3 ? { sampled: true } : {}),
      changes: moved.map((m) => m.change),
      apply: (room) => moved.reduce((d, m) => m.apply(d), room),
    });
  }
  // Check all combinations in a typical room. Bound the group for large lists.
  if (swaps.length <= 3) {
    for (let mask = 1; mask < 1 << swaps.length; mask++) include(swaps.filter((_, i) => mask & (1 << i)));
  } else {
    include(swaps.filter(({ change: c }) => c.proposed < c.current));
    for (const store of new Set(swaps.map((s) => s.to))) include(swaps.filter((s) => s.to === store));
  }
  return [...result.values()];
}
