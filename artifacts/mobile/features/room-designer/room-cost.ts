import { goodTileCharge, type TileCharge } from './tile-delivery';
import { worktopNotes } from './worktops';
import { worktopById } from './worktop-index';
import {extraKey,partByKey,partLabel,bedDescription,bedFor,bedSides,purchasesWithBedding,sleepDimensions} from './bed-products';
import { muralNote, muralPurchases, muralsFor } from './mural-layout';
import {rugMeasurement} from './rug-layout';
import {bathTap, bathTapInfo} from './bath-tap-products';
import {bathManual} from './local-shop';
import {purchasesWithBathTaps,tapFit,mixerMeasurements} from './bath-tap-fit';
import { bathFor, bathInfo, purchasesWithTrays, trayInfo, trayProduct } from './shower-trays';
import { kitchenTap } from './tap-products';
import { installedSink, purchasesWithSinks } from './sink-layout';
import { sinkProduct } from './sink-products';
import { openingFit,purchasesWithOpenings } from './opening-products';
import { getLaborRate } from '@/data/prices/labor-rates';
import { applianceDescription } from './appliance-products';
import { fixtureMissing } from './fixture-products';
import { storeLabel } from './store-finishes';
import { computeRoomAreas } from './geometry';
import { trimByUrl } from '@/data/designer-linerio';
import { linerioReview } from './linerio-placement';
import { linerioEligible } from './linerio-glue';
import { clinkerCard, clinkerEligible } from './clinker';
import { fixedGoodId, steguEligible } from './wall-supplies';
import { gypsumCard } from './gypsum';
import { saleUnit, resolveFloorMaterial, isDecorativeTile } from './finish-catalog';
import { getFixturePrice, tierPrice } from './fixture-prices';
import { basinCard, basinDetails } from './basin';
import { estimateSupplies, type SupplyLine } from './supplies';
import { finishAreas, quantityOnSurfaces, usageLabel } from './surface-measure';
import { isInstallationKind } from './placement';
import type { FurnitureKind, PlacedItem, RoomDesign } from '@/types/room-designer';

export type CostCategory = 'podloga' | 'sciany' | 'wykonczenie' | 'wyposazenie' | 'instalacje' | 'robocizna';

export interface CostLine {
  readonly tileCharge?: TileCharge;
  readonly id: string;
  readonly category: CostCategory;
  readonly name: string;
  readonly quantity: number;
  readonly unit: string;
  readonly priceUnit: string;
  readonly unitPricePLN: number;
  readonly totalPLN: number;
  readonly priceKind: 'zweryfikowana' | 'orientacyjna' | 'sprawdz';
  readonly editableKey: string;
  readonly note: string;
  readonly placementReview?: { conflict: boolean; text: string };
  readonly supply?:SupplyLine;
  readonly missing?: boolean;
  readonly owned?: boolean;
  readonly url?: string;
  readonly image?: string;
  /** Before rounding. Only demands with the same physical pack can share a remainder. */
  readonly packDemand?: { readonly packs:number; readonly basis:string };
}

export interface RoomCostEstimate {
  readonly missingCount: number;
  readonly lines: readonly CostLine[];
  readonly byCategory: Record<CostCategory, number>;
  readonly materialsTotalPLN: number;
  readonly laborTotalPLN: number;
  readonly totalPLN: number;
  readonly includeLabor: boolean;
}

const CATEGORIES: readonly CostCategory[] = [
  'podloga',
  'sciany',
  'wykonczenie',
  'wyposazenie',
  'instalacje',
  'robocizna',
];

export function estimateRoomCost(design: RoomDesign): RoomCostEstimate {
  const areas = computeRoomAreas(design);
  const lines: CostLine[] = [];
  const overrides = design.priceOverrides ?? {};

  for (const { floor, wall, ceiling = 0, product, finish, sides } of finishAreas(design)) {
    const category = floor ? 'podloga' : 'sciany';
    if (!product) {
      lines.push(legacyFinishLine(category, finish, floor + wall, overrides[`legacy-${category}-${finish}`]));
      continue;
    }
    const override = overrides[product.id];
    const qty = quantityOnSurfaces(design, product, floor + wall + ceiling, sides);
    const both = floor > 0 && wall > 0;
    const placementReview = linerioReview(design, product, sides);
    lines.push({
      id: (floor ? 'floor-' : 'wall-') + product.id,
      category: both ? 'wykonczenie' : category,
      name: product.namePl + (ceiling ? (wall ? ' · ściany i sufit' : ' · sufit') : both ? ' · podłoga i ściany' : ''),
      quantity: qty.packages,
      unit: saleUnit(product),
      priceUnit: 'zł/' + saleUnit(product),
      unitPricePLN: qty.unitPricePLN ?? 0,
      totalPLN: qty.totalPLN ?? 0,
      ...(qty.tileCharge ? { tileCharge: qty.tileCharge } : {}),
      missing: qty.totalPLN == null,
      priceKind: override != null ? 'orientacyjna' : product.priceKind,
      editableKey: product.id,
      url: product.sourceUrl,
      image: product.image,
      packDemand: {
        packs: qty.packDemand,
        basis: JSON.stringify([product.category, product.tileWM, product.tileHM, product.packageM2, product.canLiters,
          product.roll, qty.stripsPerRoll, product.roll ? design.heightM : undefined]),
      },
      ...(placementReview ? { placementReview } : {}),
      note: (placementReview ? placementReview.text + ' ' : '') + usageLabel(qty) + " · " + product.notesPl,
    });
    // Keep an explicit rate per net m² when the fastening system is
    // unconfirmed or the owner already supplied a rate for this SKU.
    if (wall > 0 && (product.wallFinish === 'slats' || isDecorativeTile(product)) &&
        !linerioEligible(design, product) && !steguEligible(design, product) && !clinkerEligible(design, product)) {
      const key = 'wall-mount-' + product.id;
      const price = overrides[key];
      const quantity = round2(wall);
      const slats = product.wallFinish === 'slats';
      lines.push({
        id: key, editableKey: key, category: 'wykonczenie',
        name: (slats ? 'Mocowanie lameli' : gypsumCard(product) ? 'Materiały do płytek gipsowych' : 'Materiały do montażu cegiełek') + ' · ' + product.namePl,
        quantity, unit: 'm²', priceUnit: 'zł/m²', unitPricePLN: price ?? 0,
        totalPLN: round2(quantity * (price ?? 0)), missing: price == null,
        priceKind: price == null ? 'sprawdz' : 'orientacyjna',
        note: (slats ? 'Sprawdź, czy potrzebujesz kleju lub uchwytów.' : gypsumCard(product) ? 'Sprawdź klej, grunt i impregnat do swojego podłoża.' : clinkerCard(product) ? 'W planie docinek ustaw szerokość i głębokość spoiny lub wpisz koszt montażu za m².' : 'Sprawdź rodzaj kleju i sposób spoinowania u producenta.') +
          ' Podaj koszt materiałów na m² ściany po odjęciu otworów. Robociznę wyceń osobno.',
      });
    }
    if (product.look === 'mozaika') {
      const area = (design.floorTileGrid?.mosaicRates?.[product.id] ? 0 : floor)
        + (design.wallTileGrid?.mosaicRates?.[product.id] ? 0 : wall);
      if (area > 0) {
        const key = 'mosaic-grout-' + product.id;
        const price = overrides[key];
        const quantity = round2(area);
        lines.push({
          id: key, editableKey: key, category:'wykonczenie',
          name: 'Fuga do mozaiki · ' + product.namePl,
          quantity, unit: 'm²', priceUnit: 'zł/m²', unitPricePLN: price ?? 0,
          totalPLN: round2(quantity * (price ?? 0)), missing: price == null,
          priceKind: price == null ? 'sprawdz' : 'orientacyjna',
          note: 'Powierzchnia mozaiki. Wpisz zużycie w kg/m² w sekcji „Układ i docinki płytek” albo podaj koszt fugi za m².',
        });
      }
    }
  }

  const tops=worktopNotes(design);
  const supplies=estimateSupplies(design);
  const automatic=new Set(supplies.map(s=>s.sourceUrl));
  const goods=purchasesWithTrays(design, purchasesWithSinks(design, purchasesWithOpenings(design)));
  for (const good of purchasesWithBedding(design,muralPurchases(design,purchasesWithBathTaps(design,goods)))) {
    const part=partByKey(good.id);
    const pictures=muralsFor(design,good.id).map(w=>muralNote(design,w,design.murals![w]!));
    if(good.url&&automatic.has(good.url))continue;
    const owned=design.ownedItemIds?.includes(good.id);
    const installed=design.openings.filter(o=>o.shopKey===good.id);
    const fitIssue=installed.map(o=>openingFit(o)).find(f=>f?.problem);
    const mixer=bathTap(good.id);
    const tapNotes=mixer?design.items.filter(i=>i.bathTap?.key===good.id).map(i=>{
      const fit=tapFit(design,i,mixer,i.bathTap!);
      return [i.name,mixerMeasurements(mixer,i.bathTap!)?'Własne wymiary · '+mixerMeasurements(mixer,i.bathTap!):'',fit.problem,...fit.warnings].filter(Boolean).join(' · ');
    }):[];
    const tray = trayProduct(good.id);
    const trayCount=tray?design.items.filter(i=>i.showerBase?.key===good.id).length:0;
    const sink = sinkProduct(good.id) ?? kitchenTap(good.id);
    const sinks = sink ? design.items.filter(i=>i.fittedSink?.shopKey===good.id || i.fittedSink?.tapKey===good.id) : [];
    const placementIssue = sinks.map(i=>installedSink(design,i)?.problem).find(Boolean);
    const price = overrides[good.id] ?? good.price;
    const billed = goodTileCharge(good, overrides[good.id]);
    lines.push({
      id: good.id,
      editableKey: good.id,
      category: pictures.length ? 'sciany' : tray || mixer || part ? 'wyposazenie' : 'wykonczenie',
      name: good.name+(owned?' · mam już':''),
      quantity: good.quantity,
      unit: pictures.length?'kpl.':good.unit,
      priceUnit: pictures.length?'zł/kpl.':'zł/' + good.unit,
      unitPricePLN: price ?? 0,
      ...(billed ? { tileCharge: billed } : {}),
      owned, totalPLN: owned ? 0 : billed ? billed.amount / 100 : round2((price ?? 0) * good.quantity),
      missing: !owned && price == null,
      priceKind: price == null ? 'sprawdz' : 'orientacyjna',
      note: [good.store ?? 'Dodano z katalogu',
        trimByUrl(good.url) ? 'Listwa Linerio · po zmianie lameli lub wymiarów sprawdź liczbę i rodzaj listew.' : '',
        worktopById(good.id)&&tops.slice(tops.length>1?1:0).join(' · '),...pictures,part && (sleepDimensions(part)+(part.kind==='support'?' · sprawdź mocowanie':'') ),bathManual.has(good.id)?'Przed zakupem potwierdź wymiary, kształt i skład zestawu.':'',mixer&&bathTapInfo(mixer),mixer&&overrides[good.id]!=null?'Twoja cena':'',tapNotes.length?'Na planie '+tapNotes.length+' szt.':'',...tapNotes,tray&&trayInfo(tray),trayCount?'Pod kabiną '+trayCount+' szt.':'',installed.length?'Na planie '+installed.length+' szt.':'',fitIssue?.note, sinks.length?'W zabudowie '+sinks.length+' szt.':'',sink&&(overrides[good.id]!=null?'Twoja cena':price!=null?sink.fetchedAt.split('-').reverse().join('.'):''),placementIssue].filter(Boolean).join(' · '),
      url: good.url,
      image: good.image,
    });
  }

  for (const item of design.items) {
    if (!design.showInstallations && isInstallationKind(item.kind) && !item.model) continue;
    lines.push(itemCostLine(item, design, overrides));
    const bed=item.kind==='bed' ? bedFor(item.model?.url) : undefined;
    if (bed) for (const side of bedSides) {
      // Only a retailer's explicit exclusion creates an outstanding purchase.
      if (bed.sleep[side]!==false || item.bedding?.[side]) continue;
      const key=extraKey(item,bed,side);
      const owned=design.ownedItemIds?.includes(key);
      if(owned)continue;
      const rate=overrides[key];
      lines.push({id:key,editableKey:key,category:'wyposazenie',quantity:1,unit:'szt.',priceUnit:'zł/szt.',
        name:partLabel(side)+' '+sleepDimensions(bed.sleep)+' · do wyboru',
        unitPricePLN:rate??0,totalPLN:rate??0,missing:rate==null,priceKind:rate==null?'sprawdz':'orientacyjna',
        note:bed.name+' · poza zestawem. Zaznacz łóżko i wybierz „Materac i stelaż”.'});
    }
  }

  for (const supply of supplies) {
    // When a previously added pack becomes measured, never charge it twice.
    // Keep an explicit larger quantity until the user accepts the measurement.
    const extra=design.goods?.find(g=>g.url===supply.sourceUrl);
    const catalogPrice = fixedGoodId(supply.id) && extra?.price === supply.unitPricePLN;
    const savedPrice = extra && (overrides[extra.id] ?? (catalogPrice ? undefined : extra.price));
    const override = overrides[supply.id] ?? savedPrice;
    const unit = override ?? supply.unitPricePLN;
    const quantity = Math.max(supply.quantity,extra?.quantity??0);
    const owned = supply.owned||design.ownedItemIds?.includes(supply.id);
    lines.push({
      supply,owned,
      url: supply.sourceUrl,image:supply.image,
      packDemand: {packs:extra?quantity:supply.packDemand, basis:supply.id},
      id: supply.id,
      category: 'wykonczenie',
      name: supply.name+(owned?' · mam już':''),
      quantity,
      unit: supply.unit,
      priceUnit: supply.unit === 'worek' ? 'zł/worek' : supply.unit === 'szt.' ? 'zł/szt.' : 'zł/opak.',
      unitPricePLN: unit,
      totalPLN: owned ? 0 : round2(quantity * unit),
      priceKind: override != null ? 'orientacyjna' : supply.priceKind,
      editableKey: supply.id,
      note: supply.note +
        (fixedGoodId(supply.id) && override != null ? ' Własna cena za opakowanie.' : '') +
        (extra ? ' Produkt z dodatkowej listy uwzględniono raz. Obmiar · ' + supply.quantity + ' ' + supply.unit + ', wpisano · ' + extra.quantity + ' ' + supply.unit : ''),
    });
  }

  if (design.includeLabor) {
    lines.push(...laborLines(design, areas.floorM2));
  }

  const byCategory = Object.fromEntries(CATEGORIES.map((category) => [category, 0])) as Record<CostCategory, number>;
  for (const line of lines) byCategory[line.category] = round2(byCategory[line.category] + line.totalPLN);
  const laborTotalPLN = byCategory.robocizna;
  const materialsTotalPLN = round2(
    CATEGORIES.filter((c) => c !== 'robocizna').reduce((sum, c) => sum + byCategory[c], 0)
  );
  return {
    lines,
    missingCount: lines.filter((line) => line.missing).length,
    byCategory,
    materialsTotalPLN,
    laborTotalPLN,
    totalPLN: round2(materialsTotalPLN + laborTotalPLN),
    includeLabor: design.includeLabor === true,
  };
}

export function itemUnitPrice(
  item: PlacedItem,
  overrides: Readonly<Record<string, number>> | undefined,
  design?: Pick<RoomDesign, 'fixtureTiers'>
): number {
  if (overrides?.[item.id] != null) return overrides[item.id];
  if (item.model) return item.model.price ?? 0;
  if (overrides?.[`kind:${item.kind}`] != null) return overrides[`kind:${item.kind}`];
  const tiered = tierPrice(item.kind, design?.fixtureTiers?.[item.kind]);
  if (item.kind === 'kitchen-counter') return round2(tiered.price * item.widthM);
  return tiered.price;
}

function itemCostLine(item: PlacedItem, design: RoomDesign, overrides: Readonly<Record<string, number>>): CostLine {
  const ref = getFixturePrice(item.kind);
  const tiered = tierPrice(item.kind, design.fixtureTiers?.[item.kind]);
  const unit = itemUnitPrice(item, overrides, design);
  const edited = overrides[item.id] != null || (!item.model && overrides[`kind:${item.kind}`] != null);
  const owned = design.ownedItemIds?.includes(item.id) === true;
  const name = item.model?.name ?? item.name;
  const basin = basinDetails(item);
  const kit = basinCard(item)?.kitUnit;
  const missing = !owned && fixtureMissing(item, design);
  const manual = edited || !!(item.model && item.model.price != null && !item.model.fetchedAt);
  return {
    id: item.id,
    category: isInstallationKind(item.kind) ? 'instalacje' : 'wyposazenie',
    name: owned ? `${name} · mam już` : name,
    url: item.model?.url,
    image: item.model?.image,
    missing,
    quantity: 1,
    unit: kit ? 'kpl.' : 'szt.',
    priceUnit: kit ? 'zł/kpl.' : 'zł/szt.',
    unitPricePLN: unit,
    owned,
    totalPLN: owned ? 0 : unit,
    priceKind: missing ? 'sprawdz' : manual ? 'orientacyjna' : item.model?.fetchedAt ? 'zweryfikowana' :
      tiered.priceKind === 'orientacyjna' ? 'orientacyjna' : ref.priceKind,
    editableKey: item.id,
    note: owned ? 'Mam już' : item.model
      ? [storeLabel(item.model.url), manual ? 'Twoja cena' : item.model.fetchedAt ? formatPlDate(item.model.fetchedAt) : '', missing ? 'Brak ceny' : '',rugMeasurement(item),(item.kind==='washer'||item.kind==='fridge')&&applianceDescription(item.model.url),item.kind==='bed'&&bedDescription(bedFor(item.model.url)),bathInfo(bathFor(item)),basin?.line,basin?.note].filter(Boolean).join(' · ')
      : edited ? 'Cena poprawiona przez użytkownika' : tiered.note,
  };
}

function legacyFinishLine(category: CostCategory, finish: string, areaM2: number, override?: number): CostLine {
  const unit = override ?? 0;
  // Match the displayed quantity and the room order, which uses unit prices in grosze.
  const quantity = round2(areaM2 * 1.1);
  return {
    missing: override == null,
    id: `legacy-${category}-${finish}`,
    category,
    name: `Wykończenie: ${finishLabel(finish)}`,
    quantity,
    unit: 'm²',
    priceUnit: 'zł/m²',
    unitPricePLN: unit,
    totalPLN: Math.round(quantity * Math.round(unit * 100)) / 100,
    priceKind: 'orientacyjna',
    editableKey: `legacy-${category}-${finish}`,
    note:
      override != null
        ? 'Cena orientacyjna wpisana ręcznie'
        : 'Wybierz produkt z katalogu, aby policzyć koszt. Możesz też wpisać cenę orientacyjną.',
  };
}

function laborLines(design: RoomDesign, floorM2: number): CostLine[] {
  const lines: CostLine[] = [];
  const floor = resolveFloorMaterial(design);
  const floorKey =
    floor?.floorFinish === 'tiles' || design.floorFinish === 'tiles' ? 'floor-tiles' : 'laminate-flooring';
  const floorRate = getLaborRate(floorKey, 'average');
  if (floorRate) {
    const unit = midpoint(floorRate.priceMin, floorRate.priceMax);
    lines.push(laborLine('robocizna-podloga', floorRate.workType, floorM2, unit, floorRate.source));
  }
  for (const [finish, key] of [
    ['tiles', 'wall-tiles-bathroom'],
    ['paint', 'paint-walls'],
  ] as const) {
    const area = finishAreas(design)
      .filter((g) => g.finish === finish && !isDecorativeTile(g.product))
      .reduce((sum, g) => sum + g.wall + (g.ceiling ?? 0), 0);
    const rate = getLaborRate(key, 'average');
    if (area > 0 && rate)
      lines.push(
        laborLine(
          'robocizna-sciany-' + finish,
          rate.workType,
          area,
          midpoint(rate.priceMin, rate.priceMax),
          rate.source
        )
      );
  }
  return lines;
}

function laborLine(id: string, name: string, quantity: number, unitPrice: number, source: string): CostLine {
  return {
    id,
    category: 'robocizna',
    name,
    quantity: round2(quantity),
    unit: 'm²',
    priceUnit: 'zł/m²',
    unitPricePLN: unitPrice,
    totalPLN: round2(quantity * unitPrice),
    priceKind: 'orientacyjna',
    editableKey: id,
    note: `Cena orientacyjna, średnia stawka z cennika aplikacji. Źródło: ${source}`,
  };
}

function finishLabel(finish: string): string {
  if (finish === 'tiles') return 'płytki';
  if (finish === 'paint') return 'farba';
  if (finish === 'wallpaper') return 'tapeta';
  if (finish === 'panels') return 'panele ścienne';
  if (finish === 'slats') return 'lamele';
  if (finish === 'brick') return 'cegła';
  if (finish === 'architectural-concrete') return 'beton';
  if (finish === 'oak-panels') return 'panele dębowe';
  if (finish === 'parquet') return 'parkiet';
  if (finish === 'concrete') return 'beton';
  if (finish === 'carpet') return 'wykładzina';
  return finish;
}

function midpoint(min: number, max: number): number {
  return round2((min + max) / 2);
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

// Prevent narrow product cards from wrapping a unit onto a line of its own.
export function keepUnits(label: string) {
  return label.replace(/(\d) (kg|ml|l|mm|cm|m²|m)(?=\s|[.,]|$)/g, '$1\u00a0$2');
}

export function formatPln(value: number): string {
  return `${formatPlNumber(value, 2)} zł`;
}

export function unitFor(quantity: number, unit: string) {
  if (unit !== 'worek' || quantity === 1) return unit;
  return quantity % 10 >= 2 && quantity % 10 <= 4 && !(quantity % 100 >= 12 && quantity % 100 <= 14)
    ? 'worki'
    : 'worków';
}

export function formatPlNumber(value: number, digits = 2): string {
  return value.toFixed(digits).replace('.', ',');
}

export function formatPlDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  return `${match[3]}.${match[2]}.${match[1]}`;
}

export function categoryLabel(category: CostCategory): string {
  if (category === 'podloga') return 'Podłoga';
  if (category === 'sciany') return 'Ściany i sufit';
  if (category === 'wykonczenie') return 'Materiały montażowe i inne';
  if (category === 'wyposazenie') return 'Wyposażenie';
  if (category === 'instalacje') return 'Instalacje';
  return 'Robocizna';
}

export type { FurnitureKind };
