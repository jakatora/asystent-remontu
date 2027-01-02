// From artifacts/mobile: pnpm exec tsx --tsconfig tsconfig.json scripts/check-designer-estimate.ts
// Offline audit only. Never fetch retailer sites or read a user's saved projects.
import { strict as assert } from 'node:assert';
import type { RoomDesign, WallFinish } from '@/types/room-designer';
import { createRoomDesign } from '@/features/room-designer/factory';
import { fillEstimate, gapProducts, gapSurface } from '@/features/room-designer/estimate-gaps';
import { CLINKER_PACKS, CLINKER_THICKNESS_MM } from '@/data/designer-clinker';
import { STEGU_SUPPLIES, STEGU_WALLS } from '@/data/designer-stegu';
import { LINERIO_GLUE } from '@/data/designer-linerio';
import { SLAT_CARDS } from '@/data/designer-slat-panels';
import { PANEL_BASKETS } from '@/data/designer-panel-delivery';
import { quoteFinishShipment } from '@/features/room-designer/finish-delivery';
import { buildOrders } from '@/features/room-designer/room-orders';
import { wallSegments } from '@/features/room-designer/room-shape';
import { quoteSelection } from '@/features/room-designer/surface-measure';
import { createEditorState, currentDesign, reduceEditor } from '@/features/room-designer/reducer';
import {
  FINISH_CATALOG,
  getFinishProduct,
  filterFinishCatalog,
} from '@/features/room-designer/finish-catalog';
import { estimateRoomCost } from '@/features/room-designer/room-cost';
import { parseDesign, serializeDesign } from '@/features/room-designer/serialize';
import { stores, storeFor } from '@/features/room-designer/store-finishes';

const finishes: ('floor' | WallFinish)[] = [
  'floor',
  'tiles',
  'paint',
  'wallpaper',
  'panels',
  'slats',
  'brick',
  'architectural-concrete',
];
const tested = new Set<string>();
let combinations = 0;
for (const roomType of ['lazienka', 'pokoj'] as const) {
  for (const finish of finishes) {
    const base: RoomDesign = {
      ...createRoomDesign({ roomType, withStarterLayout: true }),
      wallFinish: finish === 'floor' ? 'paint' : finish,
    };
    const category = finish === 'floor' ? 'podloga' : 'sciany';
    const line = estimateRoomCost(base).lines.find((l) => l.missing && l.category === category);
    assert(line, roomType + ' ' + finish);
    const surface = gapSurface(base, line);
    assert(surface, line.id);
    const offers = gapProducts(base, surface, '');
    const snapshot = serializeDesign(base);
    if (!offers.length)
      console.log(
        roomType,
        finish,
        category === 'sciany'
          ? '— brak ofert z obmiarem i ceną na wszystkie ściany'
          : '— brak ofert z obmiarem i ceną'
      );
    for (const { product, qty } of offers) {
      const key = roomType + ' / ' + finish + ' / ' + product.id;
      const proposal = fillEstimate(base, [{ lineId: line.id, materialId: product.id }]);
      assert(proposal, key);
      const saved = parseDesign(serializeDesign(proposal.design));
      assert(saved, key);
      const after = estimateRoomCost(saved);
      const lines = after.lines.filter((l) => l.editableKey === product.id);
      assert.equal(lines.length, 1, key);
      assert.equal(lines[0].quantity, qty.packages, key);
      assert.equal(lines[0].totalPLN, qty.totalPLN, key);
      assert.equal(lines[0].url, product.sourceUrl, key);
      assert.equal(after.totalPLN, proposal.cost.totalPLN, key);
      assert(!after.lines.some((l) => l.id === line.id), key);
      tested.add(product.id);
      combinations++;
    }
    assert.equal(serializeDesign(base), snapshot, line.id);
  }
}
console.table(
  Object.entries(stores).map(([id, store]) => {
    const cards = FINISH_CATALOG.filter((p) => storeFor(p.sourceUrl) === id);
    const selected = cards.filter((p) => tested.has(p.id));
    return {
      store,
      measured: cards.length,
      tested: selected.length,
      withImageUrl: selected.filter((p) => p.image).length,
    };
  })
);
console.log('Sprawdzone produkty', tested.size, '· warianty pomieszczeń i powierzchni', combinations);

// Independent check against each retailer's width and length. Count cuts
// iteratively so a change to the closed-form formula cannot validate itself.
let count = 0;
for (const c of SLAT_CARDS) {
  const p = getFinishProduct('finish:store:' + c.store + ':' + c.sku)!;
  for (const shape of ['rect', 'l', 'niche'] as const) {
    for (const heightM of [2.4, 2.65, 2.7, 2.8, 3.2]) {
      const d = createRoomDesign({
        roomType: 'pokoj',
        heightM,
        lengthM: 4.27,
        widthM: 3.88,
        shape,
        withStarterLayout: true,
      });
      const runs = wallSegments(d);
      const columns = runs.reduce(
        (a, r) => a + Math.ceil(Math.round(Math.hypot(r.x2 - r.x1, r.y2 - r.y1) * 1e6) / 1000 / c.widthMm),
        0
      );
      let pieces = columns,
        remainder = Math.round(d.heightM * 1000) - c.lengthMm;
      if (remainder > 0) {
        let per = 1;
        while (per * 3 + (per + 1) * remainder <= c.lengthMm) per++;
        pieces += Math.ceil(columns / per);
      }
      const q = quoteSelection(d, 'wall', 'all', [p], false)[0].qty;
      const estimate = parseDesign(
        serializeDesign({ ...d, wallFinish: 'slats', wallMaterialId: p.id, wallColor: p.color })
      )!;
      const cost = estimateRoomCost(estimate);
      assert.equal(estimate.wallMaterialId, p.id);
      const line = cost.lines.find((l) => l.url === p.sourceUrl)!;
      assert.equal(q.packages, pieces, p.id);
      assert.equal(line.quantity, pieces, p.id);
      const expectedCents = c.value == null ? undefined : Math.round(c.value * 100) * pieces;
      assert.equal(line.missing, c.value == null, p.id);
      assert.equal(line.totalPLN, (expectedCents ?? 0) / 100, p.id);
      assert.equal(q.totalPLN, expectedCents == null ? null : expectedCents / 100, p.id);
      if (c.widthMm === 122 && /Linerio/i.test(c.name)) {
        const glue = cost.lines.find((l) => l.id === 'supply-vox-linerio-290');
        assert.equal(glue?.quantity, Math.ceil((columns * Math.round(d.heightM * 1000)) / 11000), p.id);
        assert(!cost.lines.some((l) => l.id.startsWith('wall-mount-')), p.id);
      } else {
        assert(cost.lines.find((l) => l.id === 'wall-mount-' + p.id)?.missing, p.id);
      }
      const cart = buildOrders([estimate], { pickup: false, postcode: '30-001', shareTools: false });
      const packs = cart.lines.filter((l) => l.url === LINERIO_GLUE.sourceUrl);
      if (c.widthMm === 122 && /Linerio/i.test(c.name)) {
        const needed = Math.ceil((columns * Math.round(d.heightM * 1000)) / 11000);
        assert.equal(packs.length, 1, p.id);
        assert.equal(packs[0].quantity, needed, p.id);
        assert.equal(packs[0].amount, needed * Math.round(LINERIO_GLUE.value * 100), p.id);
      } else assert.equal(packs.length, 0, p.id);
      assert.equal(cart.lines.filter((l) => l.url === p.sourceUrl).length, 1, p.id);
      assert.equal(
        cart.lines.find((l) => l.url === p.sourceUrl)?.amount,
        expectedCents,
        p.id
      );
      count++;
    }
  }
}
console.log('Warianty wysokości i kształtu z lamelami', count);

// Independent check from the wall perimeter and the actual openings, without
// sharing the measurement, rounding or pooling code used by the shopping list.
let gypsum = 0;
for (const c of STEGU_WALLS) {
  const product = getFinishProduct('tile:store:' + c.store + ':' + c.sku)!;
  for (const shape of ['rect', 'l', 'niche'] as const) {
    for (const heightM of [2.4, 2.7, 3.2]) {
      const room = createRoomDesign({
        roomType: 'pokoj',
        heightM,
        lengthM: 4.27,
        widthM: 3.88,
        shape,
        withStarterLayout: true,
      });
      const saved = parseDesign(
        serializeDesign({
          ...room,
          wallFinish: 'tiles',
          wallMaterialId: product.id,
          wallColor: product.color,
        })
      )!;
      const outline = wallSegments(saved).reduce((a, r) => a + Math.hypot(r.x2 - r.x1, r.y2 - r.y1), 0);
      const area = outline * saved.heightM - saved.openings.reduce((a, o) => a + o.widthM * o.heightM, 0);
      const cost = estimateRoomCost(saved);
      const packs = Math.ceil((area * 1.1) / c.pack - 1e-8);
      assert.equal(cost.lines.find((l) => l.url === c.sourceUrl)?.quantity, packs, c.sku);
      let subtotal = Math.round(c.value * 100) * packs;
      for (const supply of STEGU_SUPPLIES) {
        const quantity = Math.ceil(area / { glue: 1.5, primer: 50, seal: 8 }[supply.part] - 1e-8);
        const line = cost.lines.filter((l) => l.url === supply.sourceUrl);
        assert.equal(line.length, 1, c.sku);
        assert.equal(line[0].quantity, quantity, c.sku);
        subtotal += Math.round(supply.value * 100) * quantity;
      }
      const cart = buildOrders([saved], { pickup: false, postcode: '30-001', shareTools: false });
      const seller = cart.orders.find((o) => o.seller === 'Stegu');
      assert.equal(seller?.subtotal, subtotal, c.sku);
      assert.equal(seller?.delivery.reason, 'marketplace', c.sku);
      assert.equal(cart.final, undefined, c.sku);
      gypsum++;
    }
  }
}
console.log('Warianty z płytkami gipsowymi, montażem i dostawą', gypsum);

// Independently enumerate grout combinations in cents, including an exact
// threshold. Check the tile coverage and installation net area after reload.
let clinker = 0;
for (const sku of CLINKER_THICKNESS_MM.keys()) {
  const product = getFinishProduct('tile:store:merkurymarket:' + sku)!;
  for (const shape of ['rect', 'l', 'niche'] as const) {
    const room = createRoomDesign({
      roomType: 'pokoj',
      heightM: 2.7,
      lengthM: 4.27,
      widthM: 3.88,
      shape,
      withStarterLayout: true,
    });
    for (const [jointMm, depthMm, grout] of [
      [1, 3, 'light'],
      [5, 4.5, 'sand'],
      [8, 5, 'grey'],
      [12, 6.5, 'graphite'],
    ] as const) {
      const saved = parseDesign(
        serializeDesign({
          ...room,
          wallFinish: 'tiles',
          wallMaterialId: product.id,
          wallColor: product.color,
          wallTileGrid: { centered: false, jointMm, depthMm, grout },
        })
      )!;
      const outline = wallSegments(saved).reduce((a, r) => a + Math.hypot(r.x2 - r.x1, r.y2 - r.y1), 0);
      const area = outline * saved.heightM - saved.openings.reduce((a, o) => a + o.widthM * o.heightM, 0);
      const cost = estimateRoomCost(saved);
      const packets = Math.ceil((area * 1.1) / product.packageM2! - 1e-8);
      assert.equal(cost.lines.find((l) => l.url === product.sourceUrl)?.quantity, packets, sku);
      const kg = ((area * (245 + 65)) / (245 * 65)) * depthMm * jointMm * 1.65;
      const price = (size: 2 | 5) =>
        Math.round(
          CLINKER_PACKS.find((c) => c.part === 'grout' && c.tone === grout && c.kg === size)!.value * 100
        );
      let expected = Infinity;
      for (let big = 0; big <= Math.ceil(kg / 5); big++) {
        const small = Math.max(0, Math.ceil((kg - 5 * big) / 2 - 1e-8));
        expected = Math.min(expected, small * price(2) + big * price(5));
      }
      let actual = 0,
        nominal = 0;
      const cart = buildOrders([saved], { pickup: false, postcode: '30-001', shareTools: false });
      for (const pack of CLINKER_PACKS) {
        const line = cart.lines.find((l) => l.url === pack.sourceUrl);
        if (pack.part === 'grout') {
          if (!line) continue;
          assert.equal(pack.tone, grout, sku);
          actual += line.amount!;
          nominal += line.quantity * pack.kg;
        } else {
          assert.equal(line?.quantity, Math.ceil(area / (pack.part === 'primer' ? 25 : 10.25) - 1e-8), sku);
        }
      }
      assert.equal(actual, expected, sku);
      assert.ok(nominal >= kg - 1e-8, sku);
      assert.equal(cart.final, undefined, sku);
      clinker++;
    }
  }
}
console.log('Warianty klinkieru, zużycia i kosztu spoin', clinker);

// Enumerate all observed gross prices independently. A split is legitimate
// only if both complete orders for this SKU were individually observed.
const panelDest = { postcode: '00-002', now: Date.parse('2027-01-02T10:00:00Z') };
let cheaper = 0,
  measured = 0;
for (const c of SLAT_CARDS.filter((c) => c.store === 'merkurymarket' && c.maxOrder)) {
  const p = getFinishProduct('finish:store:merkurymarket:' + c.sku)!;
  const entries = PANEL_BASKETS.filter((r) => r.products.length === 1 && r.products[0].sku === c.sku);
  assert.ok(entries.length, c.sku);
  for (const entry of entries) {
    const { quantity, unitPLN } = entry.products[0];
    assert.equal(unitPLN, c.value);
    const full = Math.round(entry.totalPLN * 100);
    let min = full;
    for (const a of entries)
      for (const b of entries) {
        if (a.products[0].quantity + b.products[0].quantity === quantity)
          min = Math.min(min, Math.round(a.totalPLN * 100) + Math.round(b.totalPLN * 100));
      }
    const delivery = quoteFinishShipment(p, quantity, unitPLN * quantity, panelDest);
    assert.equal(delivery.total, min, c.sku + ' × ' + quantity);
    if (min < full) {
      cheaper++;
      assert.equal(delivery.delivery.panelOrders?.length, 2);
      assert.equal(delivery.delivery.comparedCheckout, Math.round(entry.value * 100));
    }
  }
  for (const heightM of [2.6, 2.7]) {
    const d = createRoomDesign({
      roomType: 'pokoj',
      lengthM: 3.8,
      widthM: 3.2,
      heightM,
      withStarterLayout: true,
    });
    for (const side of ['north', 'east', 'all'] as const) {
      const q = quoteSelection(d, 'wall', side, [p], false)[0].qty;
      const order = quoteFinishShipment(p, q.packages, q.totalPLN, panelDest);
      const exact = entries.find((r) => r.products[0].quantity === q.packages);
      assert.ok(exact, c.sku + ' × ' + q.packages + ' ' + side);
      assert.equal(order.total, Math.round(exact.totalPLN * 100), c.sku);
      measured++;
    }
  }
}
console.log(
  'Koszyki lameli',
  PANEL_BASKETS.length,
  'tańsze w dwóch zamówieniach',
  cheaper,
  'wyceny z obmiaru',
  measured
);

// A wall finish is only usable on one explicitly selected wall in a bathroom.
// Replay choosing one or two walls, saving, reopening and combining store lines.
// Expected cuts are independent counts from the 122 mm profile and starter plans.
let wallChoices = 0,
  deliveredWalls = 0;
for (const [shape, east, south] of [
  ['rect', 19, 22],
  ['l', 19, 23],
  ['niche', 23, 22],
] as const) {
  const design = createRoomDesign({ roomType: 'lazienka', shape, withStarterLayout: true });
  const options = filterFinishCatalog({
    roomType: 'lazienka',
    appliesTo: 'wall',
    bathroomWall: { design, wall: 'east' },
    query: 'lamele',
  });
  assert.equal(options.length, 40);
  assert.equal(options.filter(p => p.packagePricePLN != null).length, 33);
  for (const product of options) {
    const select = (room: RoomDesign, wall: 'east' | 'south') =>
      currentDesign(
        reduceEditor(createEditorState(room), { type: 'setWallMaterial', materialId: product.id, wall })
      );
    const first = select(design, 'east');
    for (const [room, expected] of [
      [first, east],
      [select(design, 'south'), south],
      [select(first, 'south'), east + south],
    ] as const) {
      const saved = parseDesign(serializeDesign(room))!;
      const { lines } = estimateRoomCost(saved);
      const panels = lines.find((l) => l.url === product.sourceUrl);
      const adhesive = lines.find((l) => l.id === 'supply-vox-linerio-290');
      assert.equal(panels?.quantity, expected, product.id + ' ' + shape);
      assert.equal(panels.placementReview?.conflict, false);
      assert.equal(adhesive?.quantity, Math.ceil((expected * 2.6) / 11));
      wallChoices++;
      if (!product.id.startsWith('finish:store:merkurymarket:')) continue;
      const sku = product.id.split(':').at(-1);
      const exact = PANEL_BASKETS.find(
        (r) => r.products.length === 1 && r.products[0].sku === sku && r.products[0].quantity === expected
      );
      assert.ok(exact, product.id + ' × ' + expected);
      const basket = buildOrders(
        [saved],
        { postcode: panelDest.postcode, pickup: false, shareTools: false },
        [],
        [],
        panelDest.now
      );
      const order = basket.orders.find((o) => o.store === 'merkurymarket');
      assert.ok(order);
      assert.equal(order.delivery.grosze, Math.round(exact.value * 100));
      assert.equal(order.subtotal + order.delivery.grosze, Math.round(exact.totalPLN * 100));
      deliveredWalls++;
    }
  }
}
assert.equal(deliveredWalls, 17 * 9);
console.log('Lamele w łazienkach', wallChoices, 'w tym z dostawą Merkury Market', deliveredWalls);
