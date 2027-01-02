import { tubTapZ } from './tub-profile';
import { isWithdrawn } from './withdrawn-products';
import type { PlacedItem, RoomDesign, RoomGood } from '@/types/room-designer';
import {
  bathTap,
  bathTapId,
  bathTapPurchase,
  bathTapInfo,
  mountLabel,
  canFitTap,
  tapCm,
  type BathTap,
  type TapMount,
} from './bath-tap-products';
import { basinCard, basinBase, basinKind } from './basin';
import { itemBaseYM } from './placement';
import { footprintInsideRoom, itemAabb, aabbOverlap } from './geometry';

export type TapChoice = NonNullable<PlacedItem['bathTap']>;
export function hasMixer(item: PlacedItem) {
  return (
    basinCard(item)?.tapIncluded === true || /z baterią|baterią w zestawie/i.test(item.model?.name ?? '')
  );
}
export function mixerTargetIssue(item: PlacedItem, t: BathTap) {
  if (t.target !== item.kind) return 'Wybierz baterię do tego rodzaju wyposażenia.';
  if (hasMixer(item)) return 'Ten produkt zawiera baterię. Drugiej nie doliczamy.';
  if (item.kind === 'shower' && /hydromasaż|panel prysznicowy/i.test(item.model?.name ?? ''))
    return 'Kabina z panelem wymaga sprawdzenia armatury w zestawie.';
}
export function tapMounts(t: BathTap): TapMount[] {
  if (t.mount) return [t.mount];
  if (t.target === 'shower') return ['wall'];
  if (t.target === 'bathtub') return ['wall', 'deck', 'floor'];
  return ['deck', 'wall'];
}
export function withMeasurements(t: BathTap, c: Partial<TapChoice>): BathTap {
  return {
    ...t,
    heightMm: t.heightMm ?? c.heightMm,
    reachMm: t.reachMm ?? c.reachMm,
    spoutMm: c.mount === 'wall' ? undefined : (t.spoutMm ?? c.spoutMm),
  };
}
export function mixerMeasurements(t: BathTap, c: Partial<TapChoice>) {
  const p = withMeasurements(t, c);
  return [
    t.heightMm == null && p.heightMm ? 'wys. ' + tapCm(p.heightMm) : '',
    t.reachMm == null && p.reachMm ? 'zasięg ' + tapCm(p.reachMm) : '',
    t.spoutMm == null && p.spoutMm ? 'pod wylewką ' + tapCm(p.spoutMm) : '',
  ]
    .filter(Boolean)
    .join(' · ');
}
export function measureProblem(t: BathTap, c: Partial<TapChoice>) {
  const v = withMeasurements(t, c);
  for (const [x, min, max] of [
    [v.heightMm, 25, 2000],
    [v.reachMm, 10, 1000],
    [v.spoutMm, 10, 2000],
  ] as const) {
    if (x != null && (!Number.isInteger(x) || x < min || x > max))
      return 'Wpisz wymiar od ' + tapCm(min) + ' do ' + tapCm(max) + ' z dokładnością do 1 mm.';
  }
  if (v.heightMm && v.spoutMm && v.spoutMm > v.heightMm) return 'Wylot nie może być wyżej niż cała bateria.';
}
export function readBathTap(raw: unknown, item: PlacedItem): TapChoice | undefined {
  if (!canFitTap(item) || !raw || typeof raw !== 'object') return;
  const { key, mount, offset, wallCm } = raw as Partial<TapChoice>;
  const t = bathTap(key);
  if (
    !t ||
    !key ||
    !mount ||
    mixerTargetIssue(item, t) ||
    !tapMounts(t).includes(mount) ||
    !(offset === -1 || offset === 0 || offset === 1)
  )
    return;
  const restored = raw as Partial<TapChoice>;
  if (measureProblem(t, restored)) return;
  const manual = {
    heightMm: t.heightMm == null ? restored.heightMm : undefined,
    reachMm: t.reachMm == null && t.target !== 'shower' ? restored.reachMm : undefined,
    spoutMm: t.spoutMm == null && mount !== 'wall' && t.target !== 'shower' ? restored.spoutMm : undefined,
  };
  if (mount === 'wall') {
    if (wallCm == null || !Number.isFinite(wallCm) || wallCm <= 0 || wallCm > 2000) return;
    return { key, mount, offset, wallCm, ...manual };
  }
  return { key, mount, offset, ...manual };
}
export function rimM(item: PlacedItem) {
  return item.kind === 'shower' ? (item.showerBase?.liftCm ?? 0) / 100 : basinBase(item) + item.heightM;
}
export function proposedAxis(item: PlacedItem) {
  return Math.round((rimM(item) + (item.kind === 'shower' ? 1.1 : 0.18)) * 1000) / 10;
}
// Coordinates in metres relative to the fixture base. Unlisted dimensions
// affect the illustrative mesh only, never the estimate or a hard fit test.
export function mixerGeometry(item: PlacedItem, t: BathTap, choice: TapChoice) {
  t = withMeasurements(t, choice);
  const wall = choice.mount === 'wall',
    floor = choice.mount === 'floor';
  const onWorktop = basinKind(item) === 'counter' && choice.mount === 'deck';
  const x = choice.offset * item.widthM * 0.29;
  const z =
    item.kind === 'bathtub' && choice.mount === 'deck'
      ? tubTapZ(item, x)
      : -item.depthM / 2 + (floor ? -0.065 : wall ? 0.009 : Math.min(0.045, item.depthM * 0.12));
  const h = t.heightMm ? t.heightMm / 1000 : floor ? 1 : wall ? 0.08 : onWorktop ? item.heightM + 0.12 : 0.17;
  const y = wall
    ? (choice.wallCm ?? proposedAxis(item)) / 100 - basinBase(item)
    : floor || onWorktop
      ? 0
      : item.heightM;
  const reach =
    item.kind === 'shower'
      ? 0
      : t.reachMm
        ? t.reachMm / 1000
        : Math.min(item.depthM * 0.37, item.kind === 'bathtub' ? 0.2 : 0.145);
  const outlet = wall ? y : y + (t.spoutMm ? t.spoutMm / 1000 : h * 0.78);
  return { x, z, y, h, reach, outlet, wall, floor, onWorktop };
}
export function tapFit(room: RoomDesign, item: PlacedItem, t: BathTap, choice: TapChoice) {
  const warnings: string[] = [];
  if (isWithdrawn(t.sourceUrl)) return { problem: 'Bateria wycofana ze sprzedaży. Wybierz inny model.', warnings };
  const issue = mixerTargetIssue(item, t);
  if (issue) return { problem: issue, warnings };
  const inputError = measureProblem(t, choice);
  if (inputError) return { problem: inputError, warnings };
  if (!readBathTap(choice, item) || choice.key !== bathTapId(t))
    return { problem: 'Sprawdź montaż i wpisz wysokość osi baterii w cm.', warnings };
  t = withMeasurements(t, choice);
  const { x, z, y, h, reach, wall, floor, onWorktop } = mixerGeometry(item, t, choice);
  const fromFloor = basinBase(item) + y;
  const top = fromFloor + (wall ? h / 2 : h);
  const rim = rimM(item);
  if ((t.heightMm ? top : fromFloor) > room.heightM + 0.00001)
    return { problem: 'Bateria wystaje ponad sufit. Sprawdź wysokość.', warnings };
  if (wall && fromFloor <= rim)
    return {
      problem:
        item.kind === 'shower'
          ? 'Oś baterii musi być nad brodzikiem.'
          : 'Oś baterii musi być nad górną krawędzią misy.',
      warnings,
    };
  if (wall && item.kind === 'shower' && fromFloor >= item.heightM)
    return { problem: 'Oś baterii znajduje się ponad kabiną.', warnings };
  if ((onWorktop || floor) && (t.spoutMm ?? t.heightMm ?? Infinity) / 1000 + fromFloor <= rim)
    return { problem: 'Wylewka nie sięgnie ponad krawędź misy. Wybierz wyższą baterię.', warnings };
  if (t.reachMm && reach + z > item.depthM / 2)
    return { problem: 'Zasięg wylewki przekracza głębokość misy.', warnings };
  const a = (item.rotationDeg * Math.PI) / 180;
  const box = {
    ...item,
    widthM: wall ? 0.16 : 0.06,
    depthM: 0.05,
    x: item.x + x * Math.cos(a) + z * Math.sin(a),
    y: item.y + z * Math.cos(a) - x * Math.sin(a),
  };
  if (floor && !footprintInsideRoom(room, box))
    return { problem: 'Za wanną brakuje miejsca na baterię podłogową. Odsuń wannę od ściany.', warnings };
  const collision = room.items.find((other) => {
    if (other.id === item.id || other.kind === 'rug') return false;
    const base = itemBaseYM(other, room.heightM);
    return (
      base < top &&
      base + other.heightM > fromFloor - (wall ? h / 2 : 0) &&
      aabbOverlap(itemAabb(other), itemAabb(box), 0.001)
    );
  });
  if (collision)
    warnings.push(
      'Możliwa kolizja z elementem „' + collision.name + '”. Zmień położenie lub sprawdź wymiary.'
    );
  if (wall) {
    const behind = { ...box, x: box.x - 0.065 * Math.sin(a), y: box.y - 0.065 * Math.cos(a) };
    if (footprintInsideRoom(room, behind))
      warnings.push('Za baterią jest odstęp od ściany. Sprawdź położenie przyłączy.');
  }
  if (item.kind === 'bathtub' && choice.mount === 'deck')
    warnings.push('Sprawdź na rysunku wanny szerokość rantu i miejsce na otwory.');
  if (onWorktop && !t.spoutMm) warnings.push('Sprawdź, czy wylot jest powyżej krawędzi misy nablatowej.');
  if (item.kind !== 'shower' && t.reachMm == null) warnings.push('Zasięg wylewki wymaga sprawdzenia.');
  if (!t.heightMm) warnings.push('Brak wysokości produktu. Bryła baterii jest poglądowa.');
  if (item.model && item.kind === 'washbasin' && basinCard(item)?.tapIncluded == null)
    warnings.push('Sprawdź, czy do umywalki dołączono baterię.');
  return { problem: undefined, warnings };
}
export function fitBathTap(
  room: RoomDesign,
  id: string,
  choice?: TapChoice,
  price?: number
): Partial<RoomDesign> | undefined {
  const item = room.items.find((t) => t.id === id);
  if (!item || !canFitTap(item)) return;
  if (
    price != null &&
    (!Number.isFinite(price) || price <= 0 || price > 999999.99 || Number(price.toFixed(2)) !== price)
  )
    return;
  const t = bathTap(choice?.key);
  if (choice ? !t || tapFit(room, item, t, choice).problem : !item.bathTap) return;
  let goods = room.goods,
    priceOverrides = room.priceOverrides;
  const prior = choice && goods?.find((g) => g.id === choice.key && g.unit === 'szt.' && g.quantity >= 1);
  if (t && prior && prior.id !== item.bathTap?.key) {
    goods = goods
      ?.map((g) => (g === prior ? { ...g, quantity: g.quantity - 1 } : g))
      .filter((g) => g.quantity > 0);
    if (prior.price != null && priceOverrides?.[prior.id] == null && prior.price !== t.value)
      priceOverrides = { ...priceOverrides, [prior.id]: prior.price };
  }
  if (t && choice && price != null) priceOverrides = { ...priceOverrides, [choice.key]: price };
  return {
    items: room.items.map((i) =>
      i === item ? { ...i, bathTap: choice ? readBathTap(choice, i) : undefined } : i
    ),
    goods,
    priceOverrides,
  };
}
export function purchasesWithBathTaps(room: RoomDesign, goods: readonly RoomGood[]) {
  const rows = new Map(goods.map((g) => [g.id, g]));
  for (const item of room.items) {
    const t = bathTap(item.bathTap?.key);
    if (!t || item.kind !== t.target) continue;
    const g = bathTapPurchase(t),
      old = rows.get(g.id);
    rows.set(g.id, old ? { ...old, quantity: old.quantity + 1 } : g);
  }
  return [...rows.values()];
}
export function mixerNotes(room: RoomDesign) {
  return room.items.flatMap((item) => {
    const c = item.bathTap,
      t = bathTap(c?.key);
    if (!c || !t) return [];
    const { problem, warnings } = tapFit(room, item, t, c);
    return [
      [
        item.model?.name ?? item.name,
        t.name,
        bathTapInfo(t),
        mixerMeasurements(t, c) ? 'Własne wymiary · ' + mixerMeasurements(t, c) : '',
        !t.mount ? mountLabel(c.mount) : '',
        c.wallCm ? 'Oś nad podłogą ' + tapCm(c.wallCm * 10) : '',
        c.offset === -1 ? 'Po lewej' : c.offset === 1 ? 'Po prawej' : 'Na środku',
        problem,
        ...warnings,
        'Sprawdź przyłącza i rysunek techniczny przed zakupem.',
      ]
        .filter(Boolean)
        .join(' · '),
    ];
  });
}
