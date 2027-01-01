import type { ShoppingItem } from '@/types/domain';
import type { RoomDesign } from '@/types/room-designer';
import { estimateRoomCost, formatPln, type CostLine } from './room-cost';
import { parseProductLink } from './product-link';
import { stores, type Store } from './store-finishes';
import { purchaseKey } from './cost-export';
import { estimateDelivery, type DeliveryEstimate } from './designer-delivery';

export function pickRooms(rooms: readonly RoomDesign[], ids: readonly string[]) {
  const unique = new Map<string, RoomDesign>();
  for (const id of ids) {
    const room = rooms.find((d) => d.id === id);
    if (room) unique.set(room.variantGroupId || room.id, room);
  }
  return Array.from(unique.values());
}
export function changeRooms(rooms: readonly RoomDesign[], selected: readonly string[], next: string) {
  return pickRooms(rooms, selected.includes(next) ? selected.filter((id) => id !== next) : [...selected, next]).map(
    (d) => d.id
  );
}

interface Part {
  roomId: string;
  roomName: string;
  lineId: string;
  quantity: number;
  raw: number;
  projectEdit: boolean;
}
export interface OrderLine {
  key: string;
  name: string;
  url?: string;
  image?: string;
  store?: Store;
  sku?: string;
  unit: string;
  quantity: number;
  separate: number;
  price?: number;
  amount?: number;
  saving: number;
  parts: Part[];
  sharedTool: boolean;
  entered: boolean;
  conflict: boolean;
  done: boolean;
}
export interface ShopOrder {
  store?: Store;
  label: string;
  lines: OrderLine[];
  subtotal: number;
  missing: number;
  pending: number;
  delivery: DeliveryEstimate;
}
export interface OrderSettings {
  postcode: string;
  area?: string;
  pickup: boolean;
  shareTools: boolean;
  prices?: Readonly<Record<string, number>>;
}
interface Candidate {
  base: string;
  source: CostLine;
  part: Part;
  store?: Store;
  sku?: string;
  price?: number;
  fixedTotal?: number;
  tool: boolean;
}
export const asMoney = (grosze: number) => formatPln(grosze / 100);
export const quantityText = (n: number) => String(Number(n.toFixed(3))).replace('.', ',');
export function unitFor(quantity: number, unit: string) {
  if (unit !== 'worek' || quantity === 1) return unit;
  return quantity % 10 >= 2 && quantity % 10 <= 4 && !(quantity % 100 >= 12 && quantity % 100 <= 14)
    ? 'worki'
    : 'worków';
}
const cents = (n: number) => Math.round(n * 100);
const rounded = (n: number) => Math.round(n * 1e8) / 1e8;
function linkedLines(design: RoomDesign, line: CostLine, rows: readonly ShoppingItem[]) {
  const prefix = 'designer:' + design.id + ':';
  const key = purchaseKey(line);
  return rows.filter(
    (row) =>
      row.projectId === design.projectId &&
      row.unit === line.unit &&
      (row.materialId === prefix + key.materialId ||
        (key.legacyId &&
          key.modelUrl &&
          row.materialId === prefix + key.legacyId &&
          row.notes?.endsWith(key.modelUrl)))
  );
}

function prepare(rooms: readonly RoomDesign[], projectRows: readonly ShoppingItem[]) {
  const entries: Candidate[] = [];
  let covered = 0;
  let changed = 0;
  for (const room of rooms) {
    for (const line of estimateRoomCost(room).lines) {
      if (line.category === 'robocizna' || line.quantity <= 0) continue;
      if (line.owned) {
        covered++;
        continue;
      }
      const matches = room.projectId ? linkedLines(room, line, projectRows) : [];
      const linked = matches.find((row) => !row.purchased && !row.owned);
      const consumed = matches.reduce(
        (v, row) => (row.purchased || row.owned ? v + (row.customQuantity ?? row.quantity) : v),
        0
      );
      const edit = !!linked && (linked.customPrice != null || linked.customQuantity != null);
      const projectQuantity = edit ? linked?.customQuantity : undefined;
      if (consumed >= line.quantity) {
        covered++;
        continue;
      }
      const quantity = projectQuantity ?? rounded(line.quantity - consumed);
      if (quantity <= 0) {
        if (edit) changed++;
        continue;
      }
      const total = edit ? linked?.customPrice : undefined; // Shopping stores a whole-line price.
      if (edit || consumed > 0) changed++;
      const packing = line.packDemand;
      const raw = edit ? quantity : Math.max(0, (packing?.packs ?? line.quantity) - consumed);
      const product = line.url ? parseProductLink(line.url) : undefined;
      const good = room.goods?.find((g) => g.id === line.id);
      const tool = good?.kind === 'tool';
      const identity = product
        ? [product.store, product.sku]
        : line.id.startsWith('supply-')
          ? [line.id, line.url]
          : good && /^(tool|material):/.test(good.id)
            ? [good.id, good.name, good.url]
            : [room.id, line.id];
      const base = JSON.stringify([identity, line.unit, packing?.basis ?? '', tool]);
      entries.push({
        base,
        tool,
        source: line,
        store: product?.store,
        sku: product?.sku,
        price: line.missing || total != null ? undefined : cents(line.unitPricePLN),
        fixedTotal: total != null ? cents(total) : undefined,
        part: { roomId: room.id, roomName: room.name, lineId: line.id, quantity, raw, projectEdit: edit },
      });
    }
  }
  return { entries, covered, changed };
}

export function buildOrders(
  input: readonly RoomDesign[],
  settings: OrderSettings,
  projectRows: readonly ShoppingItem[] = [],
  marked: readonly string[] = [],
  now = Date.now()
) {
  const rooms = pickRooms(
    input,
    input.map((room) => room.id)
  );
  const { entries, covered, changed } = prepare(rooms, projectRows);
  const groups = new Map<string, Candidate[]>();
  const prices = new Map<string, Set<number | undefined>>();
  for (const entry of entries) {
    const { base, price, part } = entry;
    const key = JSON.stringify([base, price, part.projectEdit ? [part.roomId, part.lineId] : null]);
    const priceSet = prices.get(base) ?? new Set();
    priceSet.add(price);
    prices.set(base, priceSet);
    const group = groups.get(key) ?? [];
    group.push(entry);
    groups.set(key, group);
  }
  const done = new Set(marked);
  const storesMap = new Map<Store | undefined, ShopOrder>();
  let total = 0,
    saving = 0,
    shipping = 0,
    missing = 0,
    unknown = 0,
    completed = 0,
    remaining = 0;
  const lines: OrderLine[] = [];
  for (const entries of groups.values()) {
    const { source, base, store, sku, tool, price, fixedTotal } = entries[0];
    const parts = entries.map((e) => e.part);
    const separate = rounded(parts.reduce((v, p) => v + p.quantity, 0));
    const sharedTool = tool && settings.shareTools && parts.length > 1;
    const quantity = sharedTool
      ? Math.max(...parts.map((p) => p.quantity))
      : source.packDemand && parts.length > 1
        ? Math.max(1, Math.ceil(parts.reduce((v, p) => v + p.raw, 0) - 1e-9))
        : separate;
    // The local check mark applies to this exact selection and quantity. A change of SKU,
    // a larger room or another set of projects cannot silently hide an outstanding purchase.
    const key = JSON.stringify([
      base,
      quantity,
      parts.map((p) => JSON.stringify([p.roomId, p.lineId, p.quantity])).sort(),
    ]);
    const manual = settings.prices?.[key];
    const entered =
      price == null &&
      fixedTotal == null &&
      Number.isSafeInteger(manual) &&
      manual != null &&
      manual >= 0 &&
      manual < 1e10;
    const effective = entered ? manual : price;
    const amount = fixedTotal ?? (effective == null ? undefined : Math.round(effective * quantity));
    const saved =
      effective != null ? Math.max(0, Math.round(effective * separate) - Math.round(effective * quantity)) : 0;
    const line: OrderLine = {
      key,
      store,
      sku,
      name: source.name.replace(/ · podłoga i ściany$/, ''),
      url: store ? source.url : undefined,
      image: source.image,
      price: effective,
      amount,
      entered,
      quantity,
      unit: source.unit,
      parts,
      separate,
      sharedTool,
      saving: saved,
      conflict: (prices.get(base)?.size ?? 0) > 1,
      done: done.has(key),
    };
    lines.push(line);
    const order: ShopOrder = storesMap.get(store) ?? {
      store,
      label: store ? stores[store] : 'Bez wybranego sklepu',
      lines: [],
      subtotal: 0,
      missing: 0,
      pending: 0,
      delivery: { reason: 'other' },
    };
    order.lines.push(line);
    if (line.done) completed++;
    else {
      order.pending++;
      remaining++;
      if (amount == null) {
        order.missing++;
        missing++;
      } else {
        order.subtotal += amount;
        total += amount;
        saving += saved;
      }
    }
    storesMap.set(store, order);
  }
  const orders = Array.from(storesMap.values()).sort(
    (a, b) => Number(!a.store) - Number(!b.store) || b.subtotal - a.subtotal || a.label.localeCompare(b.label, 'pl')
  );
  for (const order of orders) {
    if (!order.pending) continue;
    order.delivery = estimateDelivery(
      order.store,
      order.subtotal,
      order.missing > 0,
      settings.postcode,
      settings.area,
      settings.pickup,
      now
    );
    if (order.delivery.grosze == null) unknown++;
    else shipping += order.delivery.grosze;
  }
  return {
    rooms,
    orders,
    lines,
    covered,
    changed,
    total,
    saving,
    shipping,
    missing,
    unknown,
    completed,
    remaining,
    final: missing || unknown ? undefined : total + shipping,
  };
}
export type RoomOrders = ReturnType<typeof buildOrders>;

export function shoppingText(basket: RoomOrders, settings: OrderSettings) {
  const text = ['Zakupy do wnętrz', basket.rooms.map((d) => d.name).join(' · ')];
  for (const order of basket.orders) {
    if (!order.pending) continue;
    text.push('', order.label);
    for (const line of order.lines) {
      if (line.done) continue;
      text.push(
        '• ' +
          line.name +
          ' — ' +
          quantityText(line.quantity) +
          ' ' +
          unitFor(line.quantity, line.unit) +
          ' · ' +
          (line.amount == null ? 'brak ceny' : asMoney(line.amount))
      );
      if (line.entered) text.push('Cena wpisana do listy.');
      if (line.url) text.push(line.url);
    }
    if (!settings.pickup)
      text.push(
        order.delivery.grosze == null
          ? 'Dostawa do potwierdzenia'
          : 'Dostawa wg cennika · ' + asMoney(order.delivery.grosze)
      );
  }
  text.push('', (basket.missing ? 'Produkty z ceną · ' : 'Produkty · ') + asMoney(basket.total));
  if (basket.missing) text.push('Brak ceny dla ' + basket.missing + ' poz.');
  if (settings.pickup) text.push('Odbiór własny. Bez kosztów dojazdu.');
  else if (basket.final != null) text.push('Szacunek z dostawą · ' + asMoney(basket.final));
  else
    text.push(
      'Suma częściowa z rozpoznaną dostawą · ' +
        asMoney(basket.total + basket.shipping) +
        '. Sprawdź brakujące kwoty.'
    );
  text.push('Bez robocizny. Ceny i dostępność potwierdź w sklepie.');
  return text.join('\n');
}
