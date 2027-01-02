import { applianceByUrl } from './appliance-catalog';
import { kitNote, marketBag } from './tile-adhesive';
import { billedArea, tileCharge, tileShippingNote, type TileCharge } from './tile-delivery';
import { marketPanel } from './panel-availability';
import { clinkerMix } from './clinker';
import { isWithdrawn } from './withdrawn-products';
import { inStoreOnly, needsStockCheck, storeCondition } from './cartons';
import { measuredFinish, orderSeller, purchaseFacts, verifiedPrice } from './purchase-report';
import type { ShoppingItem } from '@/types/domain';
import type { RoomDesign } from '@/types/room-designer';
import { estimateRoomCost, formatPln, unitFor, type CostLine } from './room-cost';
import { parseProductLink } from './product-link';
import type { Store } from './store-finishes';
import { bestPacks, packOffers, supplyOffers, supplyOffer } from './supply-range';
import { packName } from './supplies';
import { pieceCredits } from './piece-credits';
import { purchaseKey } from './cost-export';
import { castAmount, massLabel } from './cast-delivery';
import { groupDelivery, type DeliveryEstimate } from './designer-delivery';
import { cabinetKit, cabinetPackingList } from './retail-cabinets';
import { deliveryLabel } from './cabinet-delivery';

export function pickRooms(rooms: readonly RoomDesign[], ids: readonly string[]) {
  const unique = new Map<string, RoomDesign>();
  for (const id of ids) {
    const room = rooms.find((d) => d.id === id);
    if (room) unique.set(room.variantGroupId || room.id, room);
  }
  return Array.from(unique.values());
}
export function changeRooms(rooms: readonly RoomDesign[], selected: readonly string[], next: string) {
  return pickRooms(
    rooms,
    selected.includes(next) ? selected.filter((id) => id !== next) : [...selected, next]
  ).map((d) => d.id);
}

interface Part {
  outsideOffer?: boolean;
  roomId: string;
  roomName: string;
  lineId: string;
  quantity: number;
  raw: number;
  projectEdit: boolean;
  placementReview?: string;
  adjusted?: boolean;
}
export interface OrderLine {
  outsideOffer?: boolean;
  tileCharge?: TileCharge;
  catalogBag?: boolean;
  pool?: string;
  finishId?: string;
  observedPrice?: boolean;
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
  seller?: string;
  verifySeller?: boolean;
  withdrawn?: boolean;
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
  pool?: string;
  poolSavings?: number;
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
export { unitFor };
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
        (key.alternateId && row.materialId === prefix + key.alternateId) ||
        (key.legacyId &&
          key.modelUrl &&
          row.materialId === prefix + key.legacyId &&
          row.notes?.endsWith(key.modelUrl)))
  );
}

// Pool by formulation and explicitly chosen store. A paid pack, a custom
// price or a manual quantity keeps that room out of size substitutions.
function combinePacks(entries: Candidate[], blocked: Set<string>) {
  const buckets = new Map<string, Candidate[]>();
  for (const e of entries) {
    const s = e.source.supply;
    const key = s?.clinker ? 'clinker:' + s.clinker.tone : s?.family;
    if (
      !key ||
      !s?.shop ||
      !s.demand ||
      s.shop !== e.store ||
      blocked.has(e.part.roomId + ':' + key)
    )
      continue;
    const k = s.shop + ':' + key;
    const group = buckets.get(k) ?? [];
    group.push(e);
    buckets.set(k, group);
  }
  const replaced = new Set<Candidate>();
  const combined: Candidate[] = [];
  for (const [pool, group] of buckets) {
    const reps = [...new Map(group.map((e) => [e.part.roomId, e])).values()];
    if (reps.length < 2) continue;
    const { shop, family, clinker } = reps[0].source.supply!;
    const demand = reps.reduce((t, e) => t + e.source.supply!.demand!, 0);
    const previous = group.reduce((t, e) => t + e.part.quantity * e.price!, 0);
    const pack = clinker ? clinkerMix(demand, clinker.tone) : bestPacks(
      packOffers.filter((o) => o.store === shop && o.family === family),
      demand
    );
    if (pack.cost >= previous) continue;
    group.forEach((e) => replaced.add(e));
    for (const { offer, quantity } of pack.choices) {
      for (const { part, source } of reps) {
        const share = (quantity * source.supply!.demand!) / demand;
        combined.push({
          base: JSON.stringify(['pool', pool, offer.sku]),
          store: shop,
          sku: offer.sku,
          tool: false,
          pool,
          poolSavings: previous - pack.cost,
          price: cents(offer.value),
          source: {
            ...source,
            id: offer.id,
            name: 'family' in offer ? packName(offer.family, offer.size) : offer.name,
            unit: offer.unit,
            url: offer.sourceUrl,
            image: offer.image,
          },
          part: { ...part, lineId: offer.id, quantity: share, raw: share },
        });
      }
    }
  }
  return [...entries.filter((e) => !replaced.has(e)), ...combined];
}

function prepare(
  rooms: readonly RoomDesign[],
  projectRows: readonly ShoppingItem[],
  estimates?: WeakMap<RoomDesign, readonly CostLine[]>
) {
  const entries: Candidate[] = [];
  const blocked = new Set<string>();
  let covered = 0;
  let changed = 0;
  for (const room of rooms) {
    let costLines = estimates?.get(room);
    if (!costLines) {
      costLines = estimateRoomCost(room).lines;
      estimates?.set(room, costLines);
    }
    const credits = room.projectId
      ? pieceCredits(costLines.filter(l => !l.owned && l.category !== 'robocizna' && l.quantity > 0)
          .map(l => ({...purchaseKey(l), unit:l.unit, quantity:l.quantity})),
          projectRows, room.id, room.projectId)
      : undefined;
    for (const line of costLines) {
      if (line.category === 'robocizna' || line.quantity <= 0) continue;
      const tone = line.supply?.clinker?.tone;
      if (tone && (line.owned || line.missing)) blocked.add(room.id + ':clinker:' + tone);
      if (line.owned) {
        covered++;
        continue;
      }
      const matches = room.projectId ? linkedLines(room, line, projectRows) : [];
      const linked = matches.find((row) => !row.purchased && !row.owned);
      const consumed = credits?.get(purchaseKey(line).materialId) ?? matches.reduce(
        (v, row) => (row.purchased || row.owned ? v + (row.customQuantity ?? row.quantity) : v),
        0
      );
      const edit = !!linked && (linked.customPrice != null || linked.customQuantity != null);
      if (tone && (edit || consumed)) blocked.add(room.id + ':clinker:' + tone);
      const projectQuantity = edit ? linked?.customQuantity : undefined;
      const family = line.supply?.family;
      if (
        family &&
        line.supply?.shop &&
        (edit ||
          consumed ||
          line.missing ||
          room.goods?.some((g) => supplyOffer(g.url)?.family === family) ||
          supplyOffers(room, family).some((o) => o.store === line.supply!.shop && o.manual))
      ) {
        blocked.add(room.id + ':' + family);
      }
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
      const device = applianceByUrl(line.url);
      const outsideOffer = device && (edit || consumed > 0 || room.priceOverrides?.[line.id] != null ||
        line.name !== device.name || (good ? good.id !== 'store:'+device.store+':'+device.sku : !verifiedPrice(line)));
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
        part: { roomId: room.id, roomName: room.name, lineId: line.id, quantity, raw, projectEdit: edit,
          ...(line.placementReview ? { placementReview: line.placementReview.text } : {}),
          ...(outsideOffer ? {outsideOffer:true} : {}),
          adjusted: edit || consumed > 0 },
      });
    }
  }
  return { entries: combinePacks(entries, blocked), covered, changed };
}

export function buildOrders(
  input: readonly RoomDesign[],
  settings: OrderSettings,
  projectRows: readonly ShoppingItem[] = [],
  marked: readonly string[] = [],
  now = Date.now(),
  // Only for the lifetime of one comparison of immutable room snapshots.
  // Never reuse prices entered in checkout, check marks or shipping quotes.
  estimates?: WeakMap<RoomDesign, readonly CostLine[]>
) {
  const rooms = pickRooms(
    input,
    input.map((room) => room.id)
  );
  const { entries, covered, changed } = prepare(rooms, projectRows, estimates);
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
  const storesMap = new Map<string, ShopOrder>();
  let total = 0,
    saving = 0,
    shipping = 0,
    missing = 0,
    unknown = 0,
    completed = 0,
    remaining = 0;
  const lines: OrderLine[] = [];
  const pooledSavings = new Map<string, number>();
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
    // Pool packs first. A square-metre rate is rounded once per SKU in the store.
    const charge = fixedTotal == null && effective != null && !entered &&
      entries.every(e => e.source.tileCharge && e.source.url === source.url)
      ? tileCharge(source.url, source.tileCharge?.pack, effective / 100, quantity)
      : undefined;
    const amount = fixedTotal ?? charge?.amount ?? (effective == null ? undefined : Math.round(effective * quantity));
    const saved = effective == null || separate <= quantity
      ? 0
      : charge
        ? Math.max(0, parts.reduce((sum, p) => sum +
            (tileCharge(source.url, charge.pack, effective / 100, p.quantity)?.amount ?? 0), 0) - charge.amount)
        : Math.max(0, Math.round(effective * separate) - Math.round(effective * quantity));
    // Don't print "5 × 95,63" next to a 478,14 total billed as 6,65 m² at 71,90.
    const byArea = charge && effective != null && charge.amount !== effective * quantity;
    const bag = store === 'merkurymarket' ? marketBag(sku) : undefined;
    const catalogBag = bag && fixedTotal == null && !entered &&
      entries.every(e => e.source.url === bag.sourceUrl && e.source.priceKind === 'zweryfikowana' &&
        e.source.supply?.family === 'adhesive' && !e.part.projectEdit);
    const { pool, poolSavings } = entries[0];
    if (pool) pooledSavings.set(pool, poolSavings!);
    const finishId = measuredFinish(source);
    const line: OrderLine = {
      key,
      finishId: finishId && entries.every(e => measuredFinish(e.source) === finishId) ? finishId : undefined,
      observedPrice: !!finishId && entries.every(e => !e.part.adjusted && verifiedPrice(e.source)),
      pool,
      store,
      sku,
      name: source.name.replace(/ · (?:podłoga i ściany|ściany i sufit|sufit)$/, '') +
        (byArea ? ' · ' + billedArea(charge) : ''),
      ...(charge ? { tileCharge: charge } : {}),
      ...(catalogBag ? {catalogBag:true} : {}),
      ...(parts.some(p=>p.outsideOffer) ? {outsideOffer:true} : {}),
      url: store ? source.url : undefined,
      image: source.image,
      price: byArea ? undefined : effective,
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
    // The marketplace hosts multiple sellers. Their packages cannot be
    // pooled into the chain's own shipment or assumed eligible for pickup.
    const { seller, verifySeller, label } = orderSeller(line);
    const groupKey=JSON.stringify([store,seller,verifySeller]);
    const order: ShopOrder = storesMap.get(groupKey) ?? {
      store,seller,verifySeller,
      label,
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
    storesMap.set(groupKey, order);
  }
  for (const [pool, delta] of pooledSavings) {
    if (!lines.some((line) => line.pool === pool && line.done)) saving += delta;
  }
  const orders = Array.from(storesMap.values()).sort(
    (a, b) =>
      Number(!a.store) - Number(!b.store) || b.subtotal - a.subtotal || a.label.localeCompare(b.label, 'pl')
  );
  for (const order of orders) {
    if (!order.pending) continue;
    const pending = order.lines.filter(l=>!l.done);
    const reviews = new Set(pending.flatMap(l => l.parts.flatMap(p =>
      p.placementReview ? [p.roomName + ' · ' + p.placementReview] : []
    )));
    // Saved designs can outlive a store card. Keep their quantities and budget
    // but do not offer delivery or pickup for an item that can no longer be ordered.
    if (pending.some(line => isWithdrawn(line.url))) {
      order.withdrawn = true;
      for (const review of reviews) order.label += '\n' + review;
      order.label += ' · wybierz zamiennik';
      order.delivery = { reason: settings.pickup ? 'pickup' : 'stock' };
      // A discontinued SKU blocks the purchase, not the pickup tariff.
      if (!settings.pickup) unknown++;
      continue;
    }
    order.delivery = order.verifySeller ? {reason:'seller'} : !settings.pickup && pending.some(l=>inStoreOnly(l.url))
        ? {reason:'stationary'}
        : !settings.pickup && pending.some(l=>needsStockCheck(l.url))
          ? {reason:'stock'}
          : groupDelivery(order.store,order.subtotal,order.missing>0,settings,pending,now,order.seller);
    if (order.delivery.combined) order.label += ' · 1 paczka (szacunek)';
    const deliveryNote=deliveryLabel(order.delivery);
    if(deliveryNote) order.label+=' · '+deliveryNote;
    if (order.delivery.freeSingleOnly) order.label += '\nDarmowa wysyłka dotyczy 1 szt. osobno. Sprawdź koszt wspólnej dostawy.';
    if (order.delivery.freeOfferAt) order.label += '\nDarmowa wysyłka wg oferty z ' + order.delivery.freeOfferAt.split('-').reverse().join('.');
    if (order.delivery.paintCityAt) {
      order.label += ' · ' + order.delivery.area + ' · transport miejski' +
        '\nWycena koszyka z ' + order.delivery.paintCityAt.split('-').reverse().join('.') +
        ' · przelew tradycyjny';
    }
    const cast = order.delivery.cast;
    if (cast?.rate) {
      const rate = cast.rate;
      order.label += ' · ok. ' + Math.round(cast.maxGrams / 1000) + ' kg' +
        '\nSzacunek DPD · ' + castAmount(rate.minFee, rate.maxFee) +
        '\nZ dostawą ok. ' + castAmount(rate.lowTotal, rate.highTotal);
    } else if (cast && cast.maxGrams > 700000) {
      order.label += '\n' + massLabel(cast) + ' · poza cennikiem DPD do 700 kg';
    }
    if (order.delivery.tileKit) {
      const kit = order.delivery.tileKit;
      if (kit.splitAt) order.label += ' · ' + kit.splitAt.split('-').reverse().join('.');
      if (order.delivery.checkoutAt || kit.splitAt) order.label += ' · przelew tradycyjny';
      order.label += '\nPłytki i klej z dostawą · ' + asMoney(order.subtotal + order.delivery.grosze!).replace(' ', '\u00a0');
      const note = kitNote(kit);
      if (note) order.label += '\n' + note;
      if (kit.split && order.delivery.comparedCheckout == null) order.label += ' Wspólna wysyłka do potwierdzenia.';
    } else if (order.delivery.tile) {
      const note = tileShippingNote(order.delivery.tile);
      if (order.delivery.tile.split && order.delivery.checkoutAt)
        order.label += ' · ' + order.delivery.checkoutAt.split('-').reverse().join('.');
      order.label += ' · przelew tradycyjny\nRazem z dostawą · ' +
        asMoney(order.subtotal + order.delivery.grosze!).replace(' ', '\u00a0') + (note ? '\n' + note : '');
    } else if (order.delivery.panelOrders) {
      const parts = order.delivery.panelOrders;
      const oneModel = parts.every((p) => p.sku === parts[0].sku);
      const code = (sku: string) => {
        const article = marketPanel(sku)?.article;
        return article ? 'kod ' + article : 'nr ' + sku;
      };
      order.label += '\nPrzelew tradycyjny' + (oneModel ? ' · ' + code(parts[0].sku) : '');
      for (const p of parts) {
        const item = oneModel ? p.quantity + ' szt.' : code(p.sku) + ' (' + p.quantity + ' szt.)';
        order.label += '\n' + item + ' · dostawa ' + asMoney(p.grosze);
      }
    } else if ((order.delivery.panelQuantity || order.delivery.trimBasket || order.delivery.paintBasket) && order.delivery.checkoutAt) {
      order.label += ' · płatność przelewem tradycyjnym';
    }
    const { handleFee, worktopFee, grosze } = order.delivery;
    if(worktopFee!=null && grosze!=null) order.label+=' · wysyłka blatów '+asMoney(worktopFee)+', pozostałych zakupów '+asMoney(grosze-worktopFee);
    if (handleFee != null && grosze != null) {
      order.label += ' · wysyłka uchwytów i gałek ' + asMoney(handleFee) + ', pozostałych zakupów ' + asMoney(grosze-handleFee);
    }
    for (const review of reviews) order.label += '\n' + review;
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
    final: missing || unknown || orders.some(order => order.withdrawn) ? undefined : total + shipping,
  };
}
export type RoomOrders = ReturnType<typeof buildOrders>;

export function pickupNotice(basket:RoomOrders) {
  const retired = basket.orders.some(order => order.withdrawn);
  const online=basket.orders.some(order=>order.pending>0&&order.seller);
  const check=basket.orders.some(order=>order.pending>0&&order.verifySeller);
  if (retired) return 'Zamień wycofane produkty w projekcie. Jeśli już je masz, odhacz je na liście.' +
    (online ? ' Oferty tylko online wymagają osobnej wysyłki.' : '');
  if(online)return 'Oferty tylko online wymagają osobnej wysyłki. Sprawdź koszt u każdego sprzedawcy.'+
    (check?' Przy ofertach bez wskazanego sprzedawcy potwierdź także możliwość odbioru.':'');
  if(basket.unknown||check)return 'Część ofert może wymagać wysyłki. Sprawdź odbiór i koszt u sprzedawcy.';
  return 'Bez kosztów dojazdu. Dostępność odbioru sprawdź w sklepie.';
}

export function shoppingText(basket: RoomOrders, settings: OrderSettings) {
  const text = ['Zakupy do wnętrz', basket.rooms.map((d) => d.name).join(' · ')];
  for (const order of basket.orders) {
    if (!order.pending) continue;
    text.push('', order.label);
    if (order.delivery.cast?.rate) text.push('Masa produktów · ' + massLabel(order.delivery.cast) + '. Potwierdź jedną przesyłkę DPD i cenę w sklepie.');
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
      const facts = purchaseFacts({
        ...line,
        observedPLN: line.observedPrice && line.price != null && !line.conflict && !line.entered ? line.price / 100 : undefined,
      });
      const detail = [
        line.price != null && line.quantity !== 1 ? asMoney(line.price) + ' / ' + line.unit : '',
        facts.date, facts.code,
      ].filter(Boolean);
      if (detail.length) text.push(detail.join(' · '));
      if (facts.contents) text.push(facts.contents);
      if (facts.history) text.push(facts.history);
      if (line.entered) text.push('Cena wpisana do listy.');
      if (line.conflict) text.push('Różne ceny tego produktu. Sprawdź każdą pozycję osobno.');
      if (line.parts.some(p => p.projectEdit)) text.push('Uwzględniono korektę z zakupów remontu.');
      if (basket.rooms.length > 1) {
        const rooms = [...new Map(line.parts.map(p => [p.roomId, p.roomName])).values()];
        text.push((line.sharedTool ? 'Wspólne narzędzie · ' : '') + rooms.join(' · '));
        if (line.saving > 0) text.push('Osobno ' + quantityText(line.separate) + ' ' +
          unitFor(line.separate, line.unit) + ' · razem o ' + asMoney(line.saving) + ' mniej.');
      }
      const condition = storeCondition(line.url);
      if (condition) text.push(condition+'.');
      if (facts.link) text.push(facts.link);
    }
    const kit = cabinetKit(order.lines.filter(l=>!l.done && l.unit==='szt.'));
    if(kit)text.push(...cabinetPackingList(kit));
    if (order.withdrawn) {
      if (!settings.pickup) text.push('Koszt transportu będzie można ustalić po zmianie produktu.');
    } else if(order.verifySeller) text.push('Potwierdź sprzedawcę, możliwość odbioru i koszt wysyłki dla każdej oferty.');
    else if (order.delivery.combined) {
      const { pieces, grams } = order.delivery.combined;
      text.push('Kurier · ' + pieces + ' szt. · ' + String(grams / 1000).replace('.', ',') +
        ' kg · ' + asMoney(order.delivery.grosze!) + '. Potwierdź wspólną wysyłkę w sklepie.');
      if (order.delivery.courierSaving) text.push('O ' + asMoney(order.delivery.courierSaving) +
        ' mniej niż przy osobnej wysyłce każdej sztuki.');
    }
    else if(order.delivery.split) text.push((order.delivery.orders===2?'Dwa zamówienia. ':'')+'Dostawa zlewu · '+asMoney(order.delivery.split.sink)+
      ', pozostałych produktów · '+asMoney(order.delivery.split.rest)+'. Łącznie · '+asMoney(order.delivery.grosze!));
    else if(order.delivery.mixerFee) text.push('Dostawa baterii · '+asMoney(order.delivery.mixerFee)+
      ', pozostałych produktów · '+asMoney(order.delivery.grosze!-order.delivery.mixerFee)+'. Łącznie · '+asMoney(order.delivery.grosze!));
    else if(order.delivery.reason==='free'||order.delivery.freeOfferAt) text.push('Darmowa dostawa wg oferty · '+asMoney(0));
    else if(order.delivery.reason==='bulky') text.push('Kurier wielkogabarytowy · '+asMoney(order.delivery.grosze!));
    else if(order.seller) text.push('Tylko online. Sprawdź koszt wysyłki u sprzedawcy.');
    else if (!settings.pickup)
      text.push(
        order.delivery.reason === 'stationary' ? 'Ustal odbiór lub transport w sklepie.' : order.delivery.grosze == null
          ? 'Dostawa do potwierdzenia'
          : 'Dostawa wg cennika · ' + asMoney(order.delivery.grosze)
      );
    if (order.delivery.comparedCheckout!=null) text.push('O '+asMoney(order.delivery.comparedCheckout-order.delivery.grosze!)+' mniej niż przy jednym zamówieniu.');
    if (order.missing) text.push('Brak ceny w tej grupie · ' + order.missing + ' poz.');
    if (order.pending > order.missing && !order.delivery.tile && !order.delivery.tileKit) {
      const known = !order.withdrawn && !order.missing && order.delivery.grosze != null;
      const title = known ? (settings.pickup ? 'Do odbioru' : 'Razem z dostawą') :
        order.withdrawn ? 'Wartość przed zamianą' : 'Wycenione produkty';
      text.push(title + ' · ' + asMoney(order.subtotal + (known ? order.delivery.grosze! : 0)));
    }
  }
  text.push('', 'Pozostałe zakupy · ' + basket.remaining + ' poz.');
  if (basket.remaining > basket.missing) text.push((basket.missing ? 'Produkty z ceną · ' : 'Produkty · ') + asMoney(basket.total));
  if (basket.saving > 0) text.push('Wspólny zakup produktów · o ' + asMoney(basket.saving) + ' mniej niż osobno.');
  const knownShipping = basket.unknown ? basket.shipping>0 : basket.orders.some(o => o.pending && o.delivery.grosze != null);
  if (!settings.pickup) {
    if (knownShipping)
      text.push((basket.unknown ? 'Wycenione dostawy · ' : 'Dostawa · ') + asMoney(basket.shipping));
    if (basket.unknown) text.push('Grupy bez wyceny dostawy · ' + basket.unknown);
  }
  if (basket.missing) text.push('Brak ceny dla ' + basket.missing + ' poz.');
  if (settings.pickup) text.push('Odbiór własny. '+pickupNotice(basket)+(basket.unknown?' Wysyłka do potwierdzenia.':''));
  else if (basket.final != null) text.push('Szacunek z dostawą · ' + asMoney(basket.final));
  else if (basket.remaining === basket.missing && !basket.shipping) text.push('Brak wyceny produktów. Potwierdź kwoty przed zakupem.');
  else
    text.push(
      (knownShipping ? 'Suma częściowa z wycenioną dostawą · ' : 'Suma częściowa bez dostawy · ') +
        asMoney(basket.total + basket.shipping) +
        '. Sprawdź brakujące kwoty.'
    );
  text.push('Bez robocizny. Ceny i dostępność potwierdź w sklepie.');
  return text.join('\n');
}
