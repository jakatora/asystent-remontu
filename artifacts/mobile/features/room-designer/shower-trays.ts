import type { PlacedItem, RoomDesign, RoomGood } from '@/types/room-designer';
import { FIXTURES } from '@/data/designer-models';
import { PARTIAL_FIXTURES } from '@/data/designer-partial-models';
import { SHOWER_TRAYS } from '@/data/designer-trays';
import { stores } from './store-finishes';
import { productTerms, matchesTerms } from './search';
import { parseProductLink } from './product-link';
import { fitsAtPosition } from './fixture-placement';

export type BathShape = 'square' | 'rectangle' | 'round' | 'pentagon' | 'asymmetric' | 'oval';
export type BathSpec = {
  shape?: BathShape;
  walkIn?: true;
  trayIncluded?: boolean;
  doors?: string;
  side?: 'lewa' | 'prawa';
  radiusCm?: number;
  trayHeightCm?: number;
  fromName?: true;
  article?: string;
  frame?: string;
  style?: 'wall' | 'island' | 'built-in';
  capacityLitres?: number;
  siphon?: boolean;
  support?: boolean;
};
export type ShowerTray = {
  store: 'castorama' | 'bricomarche' | 'merkurymarket';
  article?: string;
  sku: string;
  sourceUrl: string;
  name: string;
  image?: string;
  currency: 'PLN';
  fetchedAt: string;
  value?: number;
  shape: BathShape;
  widthCm: number;
  depthCm: number;
  heightCm: number;
  /** Present only when the name and technical sheet disagree. Never preset the installed lift. */
  titleHeightCm?: number;
  colour?: string;
  siphon?: boolean;
  outletMm?: number;
  radiusCm?: number;
};
type ShowerBase = NonNullable<PlacedItem['showerBase']>;
const baths = new Map(
  [...FIXTURES, ...PARTIAL_FIXTURES].filter((t) => t.bath).map((t) => [t.sourceUrl, t.bath!])
);
export const baseId = (tray: ShowerTray) => 'store:' + tray.store + ':' + tray.sku;
const trays = new Map(SHOWER_TRAYS.map((t) => [baseId(t), t]));
export function trayProduct(key?: string) {
  return key ? trays.get(key) : undefined;
}
export function bathFor(item: Pick<PlacedItem, 'model'>) {
  return item.model && baths.get(item.model.url);
}
export function shapeLabel(shape?: BathShape) {
  return shape
    ? {
        square: 'Kwadrat',
        rectangle: 'Prostokąt',
        round: 'Półkole',
        pentagon: 'Pięciokąt',
        asymmetric: 'Asymetryczna',
        oval: 'Owal',
      }[shape]
    : '';
}
const cm = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',');
export function bathInfo(b?: BathSpec) {
  if (!b) return '';
  return [
    b.walkIn ? 'Ścianka walk-in' : shapeLabel(b.shape),
    b.side,
    b.doors,
    b.frame ? 'Profil ' + b.frame : '',
    b.style === 'island'
      ? 'Wolnostojąca'
      : b.style === 'wall'
        ? 'Przyścienna'
        : b.style === 'built-in'
          ? 'Do zabudowy'
          : '',
    b.capacityLitres ? cm(b.capacityLitres) + ' l' : '',
    b.siphon == null ? '' : b.siphon ? 'Syfon w zestawie' : 'Bez syfonu',
    b.support == null ? '' : b.support ? 'Stelaż w zestawie' : 'Bez stelaża',
    b.trayIncluded === true ? 'Brodzik w zestawie' : b.trayIncluded === false ? 'Bez brodzika' : '',
    b.trayHeightCm ? 'Brodzik ' + cm(b.trayHeightCm) + ' cm' : '',
    b.article ? 'Kod ' + b.article : '',
    b.fromName ? 'Wymiary z nazwy produktu' : '',
  ]
    .filter(Boolean)
    .join(' · ');
}
export function trayInfo(t: ShowerTray) {
  return [
    t.titleHeightCm ? 'Wysokość do sprawdzenia' : '',
    t.siphon == null ? 'Sprawdź, czy syfon jest w zestawie' : t.siphon ? 'Syfon w zestawie' : 'Bez syfonu',
    t.outletMm ? 'odpływ Ø ' + cm(t.outletMm) + '\u00a0mm' : '',
    t.article ? 'Kod ' + t.article : '',
    t.radiusCm ? 'R ' + cm(t.radiusCm) + ' cm' : '',
  ]
    .filter(Boolean)
    .join(' · ');
}
export function traySize(t: ShowerTray) {
  return [t.widthCm, t.depthCm, ...(t.titleHeightCm ? [] : [t.heightCm])].map(cm).join(' × ') + '\u00a0cm';
}
export function liftInput(t?: ShowerTray, item?: PlacedItem) {
  if (!t) return '';
  if (item?.showerBase?.key === baseId(t)) return cm(item.showerBase.liftCm);
  return t.titleHeightCm ? '' : cm(t.heightCm);
}
const liftLimit = (t: ShowerTray) => Math.max(t.heightCm, t.titleHeightCm ?? 0);
export function trayPurchase(t: ShowerTray): RoomGood {
  return {
    kind: 'material',
    id: baseId(t),
    url: t.sourceUrl,
    name: t.name,
    image: t.image,
    price: t.value,
    unit: 'szt.',
    quantity: 1,
    store: stores[t.store] + ' · ' + t.fetchedAt.split('-').reverse().join('.'),
  };
}
export function bathSearch(
  card?: { kind: string; widthCm: number | null; depthCm: number | null; bath?: BathSpec },
  tray?: ShowerTray
) {
  if (!tray && card?.kind !== 'shower' && card?.kind !== 'bathtub') return '';
  const w = tray?.widthCm ?? card?.widthCm,
    d = tray?.depthCm ?? card?.depthCm;
  const sizes = w && d ? [w, d, w + 'x' + d, d + 'x' + w].join(' ') : String(w ?? '');
  return [
    sizes,
    card?.bath?.doors,
    card?.bath?.article,
    card?.bath?.frame,
    card?.bath?.capacityLitres,
    tray?.article,
    card?.kind === 'shower' ? 'kabina prysznicowa prysznic' : '',
    tray?.colour,
  ].join(' ');
}
export function baseMatches(t: ShowerTray, query: string) {
  const key = query.trim().startsWith('https://') && parseProductLink(query.trim());
  if (key) return key.store === t.store && key.sku === t.sku;
  return matchesTerms(
    productTerms(
      [t.name, t.sku, t.colour, shapeLabel(t.shape), stores[t.store], bathSearch(undefined, t)].join(' ')
    ),
    productTerms(query)
  );
}
function shapeIssue(item: PlacedItem, t: ShowerTray) {
  if (item.kind !== 'shower') return 'Wybierz kabinę prysznicową.';
  const info = bathFor(item);
  if (info?.walkIn) return 'Dla otwartej ścianki potwierdź układ i odpływ u producenta.';
  if (
    info?.trayIncluded ||
    (/brodzikiem|(?:niski|wysoki) brodzik\b/i.test(item.model?.name ?? '') && info?.trayIncluded !== false)
  )
    return 'Ta kabina ma już brodzik w zestawie.';
  const [a, b] = [item.widthM * 100, item.depthM * 100].sort((a, b) => a - b);
  const [x, y] = [t.widthCm, t.depthCm].sort((a, b) => a - b);
  if (Math.abs(x - a) > 0.001 || Math.abs(y - b) > 0.001) return 'Inny rozmiar niż kabina.';
  const shape =
    info?.shape ??
    (item.model && /półokrąg|półkolist/i.test(item.model.name)
      ? 'round'
      : item.model && /pięciokąt/i.test(item.model.name)
        ? 'pentagon'
        : a === b
          ? 'square'
          : 'rectangle');
  if (shape !== t.shape) return 'Inny kształt niż kabina.';
  if (t.radiusCm && info?.radiusCm && Math.abs(t.radiusCm - info.radiusCm) > 0.001)
    return 'Inny promień zaokrąglenia niż w kabinie.';
}
export function availableTrays(item: PlacedItem) {
  return SHOWER_TRAYS.filter((t) => !shapeIssue(item, t)).sort(
    (a, b) => (a.value ?? Infinity) - (b.value ?? Infinity) || a.name.localeCompare(b.name, 'pl')
  );
}
export function cabinHeight(item: PlacedItem) {
  return Math.round((item.heightM - (item.showerBase?.liftCm ?? 0) / 100) * 100000) / 100000;
}
// The model form edits the enclosure alone. Preserve the base only if the
// product and footprint stay the same. Both preview and save use this height.
export function sizeWithBase(
  item: PlacedItem | undefined,
  url: string | undefined,
  widthM: number,
  depthM: number,
  heightM: number
) {
  const showerBase =
    item?.showerBase && item.model?.url === url && widthM === item.widthM && depthM === item.depthM
      ? item.showerBase
      : undefined;
  return {
    widthM,
    depthM,
    heightM: showerBase ? Number((heightM + showerBase.liftCm / 100).toFixed(5)) : heightM,
    showerBase,
  };
}
export function readBase(raw: unknown, item: PlacedItem): ShowerBase | undefined {
  if (!raw || typeof raw !== 'object') return;
  const { key, liftCm } = raw as Partial<ShowerBase>;
  const t = trayProduct(key);
  if (
    !t ||
    !key ||
    shapeIssue(item, t) ||
    typeof liftCm !== 'number' ||
    !Number.isFinite(liftCm) ||
    liftCm < 0 ||
    liftCm > liftLimit(t) ||
    item.heightM - liftCm / 100 < 0.2
  )
    return;
  return { key, liftCm };
}
export function showerAxisIssue(item: PlacedItem, liftCm: number) {
  const axis = item.bathTap?.mount === 'wall' ? item.bathTap.wallCm : undefined;
  if (axis == null) return;
  if (axis <= liftCm) return 'Bateria będzie poniżej górnej krawędzi brodzika. Najpierw podnieś oś baterii.';
  if (axis >= Number((cabinHeight(item) * 100 + liftCm).toFixed(3)))
    return 'Bateria będzie ponad kabiną. Najpierw obniż oś baterii.';
}
export function trayFit(room: RoomDesign, item: PlacedItem, t: ShowerTray, liftCm: number) {
  const heightM = Number((cabinHeight(item) + liftCm / 100).toFixed(5));
  const changed = { ...item, heightM, showerBase: { key: baseId(t), liftCm } };
  const problem =
    shapeIssue(item, t) ??
    (!Number.isFinite(liftCm) || liftCm < 0 || liftCm > liftLimit(t)
      ? 'Podaj wysokość od 0 do ' + cm(liftLimit(t)) + ' cm.'
      : heightM > room.heightM + 0.00001
        ? 'Kabina z brodzikiem przekracza wysokość pokoju.'
        : !fitsAtPosition(room, changed)
          ? 'Sprawdź położenie kabiny. Po podniesieniu koliduje z wyposażeniem lub otworem.'
          : showerAxisIssue(item, liftCm));
  return { changed, problem };
}
export function fitTray(room: RoomDesign, id: string, choice?: ShowerBase): Partial<RoomDesign> | undefined {
  const item = room.items.find((t) => t.id === id);
  if (!item || item.kind !== 'shower') return;
  if (choice === undefined) {
    if (!item.showerBase || showerAxisIssue(item, 0)) return;
    return {
      items: room.items.map((t) =>
        t === item ? { ...t, showerBase: undefined, heightM: cabinHeight(t) } : t
      ),
    };
  }
  const tray = trayProduct(choice.key);
  if (!tray) return;
  const { changed, problem } = trayFit(room, item, tray, choice.liftCm);
  if (problem) return;
  let goods = room.goods,
    priceOverrides = room.priceOverrides;
  const prior = goods?.find((g) => g.id === choice.key && g.unit === 'szt.' && g.quantity >= 1);
  if (prior && choice.key !== item.showerBase?.key) {
    goods = goods
      ?.map((g) => (g === prior ? { ...g, quantity: g.quantity - 1 } : g))
      .filter((g) => g.quantity > 0);
    if (prior.price != null && priceOverrides?.[prior.id] == null && prior.price !== tray.value)
      priceOverrides = { ...priceOverrides, [prior.id]: prior.price };
  }
  return { items: room.items.map((t) => (t === item ? changed : t)), goods, priceOverrides };
}
export function purchasesWithTrays(room: RoomDesign, goods: readonly RoomGood[]) {
  const rows = new Map(goods.map((g) => [g.id, g]));
  for (const item of room.items) {
    const tray = trayProduct(item.showerBase?.key);
    if (!tray || item.kind !== 'shower') continue;
    const good = trayPurchase(tray),
      prev = rows.get(good.id);
    rows.set(good.id, prev ? { ...prev, quantity: prev.quantity + 1 } : good);
  }
  return [...rows.values()];
}

// The curved corner is illustrative. Collision tests deliberately keep the
// full outer rectangle, even where the glass is curved or chamfered.
export function showerOutline(item: PlacedItem) {
  const x = item.widthM / 2,
    z = item.depthM / 2;
  const shape = bathFor(item)?.shape;
  const r = Math.min(x, z) * 1.32;
  const corners: [number, number][] = [
    [-x, -z],
    [x, -z],
  ];
  if (shape === 'round' || shape === 'pentagon') {
    const n = shape === 'round' ? 12 : 1;
    for (let i = 0; i <= n; i++) {
      const a = (i * Math.PI) / (2 * n);
      corners.push([x - r + r * Math.cos(a), z - r + r * Math.sin(a)]);
    }
  } else corners.push([x, z]);
  corners.push([-x, z]);
  return corners;
}

export function showerNotes(room: RoomDesign) {
  return room.items.flatMap((item) => {
    if (item.kind !== 'shower') return [];
    const tray = trayProduct(item.showerBase?.key);
    const detail = bathInfo(bathFor(item));
    if (!tray && !detail) return [];
    return [
      [
        item.model?.name ?? item.name,
        detail,
        tray && tray.name,
        tray && traySize(tray),
        tray && trayInfo(tray),
        tray && item.showerBase
          ? 'Nad podłogą ' +
            cm(item.showerBase.liftCm) +
            ' cm. Wysokość zestawu ' +
            cm(item.heightM * 100) +
            ' cm.'
          : '',
        tray ? 'Przed zakupem sprawdź rysunki montażowe, promień narożnika i miejsce na odpływ.' : '',
      ]
        .filter(Boolean)
        .join(' · '),
    ];
  });
}
