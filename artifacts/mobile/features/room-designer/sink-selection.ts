import type { RoomDesign } from '@/types/room-designer';
import { groupDelivery, type Destination } from './designer-delivery';
import { deliveryLabel } from './cabinet-delivery';
import type { SinkBase } from './sink-bases';
import { tapClearance } from './tap-fit';
import { kitchenTap } from './tap-products';
import { tapPrice } from './kitchen-tap-selection';
import { needsCardStockCheck } from './cartons';
import { quoteModel } from './fixture-delivery';
import { sinkKey, searchSinks, type SinkCard } from './sink-products';
import { sinkFit, sinkSupport } from './sink-layout';
import type { Store } from './store-finishes';

export function listedSinkPrice(room: RoomDesign, card: SinkCard) {
  const id = sinkKey(card);
  return room.priceOverrides?.[id] ?? room.goods?.find((g) => g.id === id)?.price ?? card.value;
}

export function sinkQuote(c: SinkCard, value: number | undefined, destination?: Destination, owned = false) {
  if (value == null || !Number.isFinite(value) || owned || !destination) return;
  return quoteModel({ ...c, kitUnit: c.kit }, value, destination);
}

type Options = {
  room: RoomDesign;
  base: RoomDesign['items'][number];
  depth: number;
  support: ReturnType<typeof sinkSupport>;
  query: string;
  store?: Store;
  fitting: boolean;
  priced: boolean;
  withTap: boolean;
  withSiphon: boolean;
  destination?: Destination;
  cabinets?: SinkBase['cabinets'];
  tapKey?: string;
  tapHeightMm?: number;
  manualTap?: number;
};
export function selectSinks({
  room,
  base,
  depth,
  support,
  query,
  store,
  fitting,
  priced,
  withTap,
  withSiphon,
  destination,
  cabinets,
  tapKey,
  tapHeightMm,
  manualTap,
}: Options) {
  const parcels = cabinets?.slice() ?? [];
  const tap = kitchenTap(tapKey);
  if (tap && tapKey && !room.ownedItemIds?.includes(tapKey)) {
    const price = manualTap ?? tapPrice(room, tap);
    if (
      tap.store !== 'merkurymarket' ||
      needsCardStockCheck(tap) ||
      price == null ||
      !Number.isFinite(price) ||
      price <= 0
    )
      parcels.length = 0;
    else if (parcels.length)
      parcels.push({ sku: tap.sku, unit: 'szt.', quantity: 1, amount: Math.round(price * 100) });
  }
  const fixed = parcels.reduce((sum, line) => sum + line.amount, 0);
  // Compare just the selected run, sink and mixer here. Other items in the
  // room are included after choosing a model, using the full order preview.
  function setPrice(c: SinkCard, value: number | undefined, side: 'right' | 'left') {
    if (
      !destination ||
      !fixed ||
      c.store !== 'merkurymarket' ||
      value == null ||
      value <= 0 ||
      room.ownedItemIds?.includes(sinkKey(c)) ||
      (tapKey && (!tap || tapClearance(room, base, c, depth, side, { tapKey, tapHeightMm })?.problem))
    )
      return;
    const amount = Math.round(value * 100);
    const lines = [...parcels, { sku: c.sku, unit: c.kit ? 'kpl.' : 'szt.', quantity: 1, amount }];
    const fee = groupDelivery(c.store, fixed + amount, false, destination, lines, destination.now);
    if (fee.grosze == null) return;
    return {
      total: fixed + amount + fee.grosze,
      shipping: fee.grosze,
      fixed,
      split: !!fee.split,
      label: deliveryLabel(fee),
      saving: fee.comparedCheckout == null ? undefined : fee.comparedCheckout - fee.grosze,
    };
  }
  return searchSinks(query, store)
    .filter((c) => (!withTap || c.tap === true) && (!withSiphon || c.siphon === true))
    .map((c) => {
      const a = sinkFit(room, base, c, depth, 'right', support);
      const b = a.extra && c.drainer && !a.valid ? sinkFit(room, base, c, depth, 'left', support) : a;
      const value = listedSinkPrice(room, c);
      const quote = sinkQuote(c, value, destination, room.ownedItemIds?.includes(sinkKey(c)));
      const side = b === a ? ('right' as const) : ('left' as const);
      return { c, info: b, side, value, quote, set: b.valid ? setPrice(c, value, side) : undefined };
    })
    .filter((v) => (!fitting || v.info.valid) && (!priced || v.value != null))
    .sort(
      (a, b) =>
        Number(b.info.valid) - Number(a.info.valid) ||
        Number(b.quote?.deliveredTotal != null) - Number(a.quote?.deliveredTotal != null) ||
        (a.quote?.deliveredTotal ?? Infinity) - (b.quote?.deliveredTotal ?? Infinity) ||
        Number(!!b.c.minCm) - Number(!!a.c.minCm) ||
        (a.value ?? Infinity) - (b.value ?? Infinity) ||
        a.c.name.localeCompare(b.c.name, 'pl')
    );
}
export function rankedSinkSets(options: ReturnType<typeof selectSinks>) {
  return options.filter((o) => o.set != null).sort((a, b) => a.set!.total - b.set!.total);
}
