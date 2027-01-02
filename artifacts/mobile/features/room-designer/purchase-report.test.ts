import { describe, it, expect } from 'vitest';
import { createRoomDesign } from './factory';
import { getFinishProduct } from './finish-catalog';
import { buildRoomCostHtml, buildRoomCostSummary, purchaseKey } from './cost-export';
import { printShoppingOnly, shopListText } from './estimate-print';
import { barcodeSvg } from './product-barcode';
import { purchaseFacts, withoutRepeatedCode } from './purchase-report';
import { estimateRoomCost, formatPln } from './room-cost';
import { buildOrders, shoppingText, asMoney } from './room-orders';
import type { ShoppingItem } from '@/types/domain';

const at = Date.parse('2027-01-02T09:00:00Z');
const sku = '5901750727344';
const tile = 'tile:store:castorama:' + sku;
const finish = getFinishProduct(tile)!;
const kitchen = {
  ...createRoomDesign({
    roomType: 'kuchnia',
    lengthM: 3.6,
    widthM: 3,
    heightM: 2.6,
    withStarterLayout: false,
  }),
  items: [],
  openings: [],
  id: 'kitchen',
  name: 'Kuchnia',
  floorFinish: 'tiles' as const,
  floorMaterialId: tile,
};
const second = { ...kitchen, id: 'other', name: 'Aneks' };
const cfg = { shareTools: false, pickup: false, postcode: '30-001' };
const text = (cart: ReturnType<typeof buildOrders>) => shoppingText(cart, cfg);

describe('Cost estimate and shopping sheet', () => {
  it('uses the unit, actual packaging and observed price of the selected tile in all formats', () => {
    const cost = estimateRoomCost(kitchen);
    expect(printShoppingOnly(cost, kitchen.name)).toContain('116,91\u00a0zł');
    for (const raw of [
      buildRoomCostSummary(kitchen),
      buildRoomCostHtml(kitchen),
      shopListText(cost, kitchen.name),
      printShoppingOnly(cost, kitchen.name),
      text(buildOrders([kitchen], cfg, [], [], at)),
    ]) {
      const result = raw.replace(/\u00a0/g, ' ');
      expect(result).toContain('EAN ' + sku);
      expect(result).toContain('Cena z 02.01.2027');
      expect(result).toContain('1,44 m² w opakowaniu · 4 szt. · łącznie 12,96 m²');
      expect(result).toContain(
        'Drożej o 12,99 zł / opak. · 116,91 zł więcej za 9 opak. · było 142,53 zł (01.01.2027)'
      );
      expect(result).toContain('1399,68 zł');
      expect(result).not.toContain('30-001');
    }
    const selected = {
      finishId: tile,
      unit: 'opak.',
      quantity: 9,
      url: finish.sourceUrl,
      observedPLN: finish.packagePricePLN,
    };
    for (const change of [
      { quantity: 0.1 },
      { quantity: 0 },
      { unit: 'szt.' },
      { observedPLN: 3 },
      { url: 'https://example.com' },
      { finishId: 'solace-black-60' },
    ]) {
      expect(purchaseFacts({ ...selected, ...change })).toMatchObject({ history: '', date: '' });
    }
  });

  it('keeps only product costs on the standalone page and excludes owned items and labor', () => {
    const room = { ...kitchen, includeLabor: true, ownedItemIds: ['supply-adhesive'] };
    const cost = estimateRoomCost(room);
    expect(cost.laborTotalPLN).toBeGreaterThan(0);
    expect(buildRoomCostHtml(room)).toContain(formatPln(cost.totalPLN));
    expect(buildRoomCostHtml(room)).toContain('Klej Atlas');
    for (const list of [printShoppingOnly(cost, room.name), shopListText(cost, room.name)]) {
      expect(list).toContain(formatPln(cost.materialsTotalPLN));
      expect(list).toContain('Brak ceny');
      expect(list).not.toMatch(/Klej Atlas|<img |Układanie/);
      expect(list).not.toContain(formatPln(cost.totalPLN));
    }
  });

  it('keeps a discontinued item for budgeting only and removes its link, history and barcode', () => {
    const id = 'tile:store:castorama:5063022022509';
    const old = { ...kitchen, floorMaterialId: id, priceOverrides: { [id]: 56 } };
    const cost = estimateRoomCost(old);
    for (const copy of [
      buildRoomCostSummary(old),
      buildRoomCostHtml(old),
      printShoppingOnly(cost, old.name),
      shopListText(cost, old.name),
    ]) {
      expect(copy).toContain('Oferta wycofana');
      expect(copy).not.toContain(getFinishProduct(id)!.sourceUrl);
      expect(copy).not.toMatch(/EAN 5063022022509|Drożej|Taniej/);
      // The active silicone still has a barcode. The retired tile must not.
      if (copy.includes('<article>')) {
        const rows = copy.match(/<article>[\s\S]*?<\/article>/g)!;
        const oldRow = rows.find((row) => row.includes('5063022022509'));
        expect(oldRow).toContain('Oferta wycofana');
        expect(oldRow).not.toContain('class="barcode"');
        expect(rows.find((row) => row.includes('EAN 5411183157064'))).toContain('class="barcode"');
      }
      expect(copy).toContain('56,00 zł');
    }
  });

  it('renders only the captured preview and validated store cards, with plain user-entered names', () => {
    const room = {
      ...kitchen,
      name: '</title><script>1</script>',
      goods: [
        {
          id: 'tool:123',
          name: 'Pędzel <A>',
          quantity: 2,
          unit: 'szt.',
          kind: 'tool' as const,
          price: 8,
          url: 'https://example.org/a?user=private',
        },
      ],
    };
    const html = buildRoomCostHtml(room, 'https://example.org/image');
    for (const report of [html, printShoppingOnly(estimateRoomCost(room), room.name)]) {
      expect(report).toContain('Pędzel &lt;A&gt;');
      expect(report).toContain('&lt;/title&gt;&lt;script&gt;');
      expect(report).not.toMatch(/<script>|example\.org|<img /);
      expect(report).toContain('href="' + finish.sourceUrl + '"');
    }
    expect(buildRoomCostHtml(kitchen, 'data:,')).not.toContain('<img ');
    expect(buildRoomCostHtml(kitchen, 'data:image/png;base64,AAAA')).toContain('alt="Widok pomieszczenia"');
  });

  it('shows a missing quote rather than a free shopping basket when all remaining prices are missing', () => {
    const cost = estimateRoomCost(kitchen);
    const missing = cost.lines.filter((l) => l.missing);
    expect(missing).toHaveLength(1);
    const unpriced = { ...cost, lines: missing, totalPLN: 0, materialsTotalPLN: 0 };
    for (const list of [printShoppingOnly(unpriced, 'Pokój'), shopListText(unpriced, 'Pokój')]) {
      expect(list).toContain('Brak wyceny');
      expect(list).not.toContain('0,00 zł');
    }
    const original = buildOrders([kitchen], cfg, [], [], at);
    const pending = text(
      buildOrders(
        [kitchen],
        cfg,
        [],
        original.lines.filter((l) => l.amount != null).map((l) => l.key),
        at
      )
    );
    expect(pending).toContain('Brak wyceny produktów');
    expect(pending).not.toMatch(/0,00 zł|Szacunek z dostawą/);
  });

  it('does not turn a store identifier or a mistyped EAN into a barcode', () => {
    for (const value of [undefined, '151995', '0000000000000', '5901750727345', '<script>'])
      expect(barcodeSvg(value)).toBe('');
    expect(barcodeSvg(sku)).toContain('viewBox="0 0 113 69"');
    expect(barcodeSvg(sku)).toContain('M11 0h1v69h-1Z');
    expect(barcodeSvg(sku)).toContain('M105 0h1v69h-1Z');
  });
});

describe('Sharing combined shopping from multiple rooms', () => {
  it('computes price movement on the final 17 cartons once, independently from savings on 18 separate ones', () => {
    const cart = buildOrders([kitchen, second], cfg, [], [], at);
    const line = cart.lines.find((l) => l.sku === sku)!;
    expect(line).toMatchObject({ quantity: 17, separate: 18, amount: 264384, saving: 15552 });
    const message = text(cart);
    expect(message).toContain('155,52 zł / opak.');
    expect(message).toContain('220,83 zł więcej za 17 opak.');
    expect(message).toContain('Osobno 18 opak. · razem o 155,52 zł mniej.');
    expect(message).toContain('Suma częściowa bez dostawy');
    expect(message).not.toMatch(/Dostawa · 0,00 zł|Szacunek z dostawą|30-001/);
    const remaining = text(buildOrders([kitchen, second], cfg, [], [line.key], at));
    expect(remaining).not.toContain(sku);
    expect(remaining).not.toContain('220,83 zł');
  });

  it('does not attribute manually entered, conflicting or partially covered amounts to a price update', () => {
    const manual = { ...second, priceOverrides: { [tile]: 155.52 } };
    for (const r of [
      buildRoomCostSummary(manual),
      buildRoomCostHtml(manual),
      text(buildOrders([manual, kitchen], cfg, [], [], at)),
    ]) {
      expect(r).not.toMatch(/116,91 zł więcej|Drożej|Cena z 02.01.2027/);
      expect(r).toContain('EAN ' + sku);
    }
    const mismatch = text(
      buildOrders([kitchen, { ...second, priceOverrides: { [tile]: 160 } }], cfg, [], [], at)
    );
    expect(mismatch).toContain('Różne ceny tego produktu');
    expect(mismatch).not.toContain('Drożej');
    const linked = { ...kitchen, projectId: 'project' };
    const row = estimateRoomCost(linked).lines.find((l) => l.editableKey === tile)!;
    const paid: ShoppingItem = {
      id: 'row',
      name: row.name,
      materialId: 'designer:kitchen:' + purchaseKey(row).materialId,
      projectId: 'project',
      unit: row.unit,
      quantity: 1,
      estimatedPrice: 155.52,
      owned: false,
      purchased: true,
      itemType: 'material',
      tier: 'standard',
      createdAt: '2027-01-02',
    };
    const leftover = text(buildOrders([linked], cfg, [paid], [], at));
    expect(leftover).toContain('8 opak.');
    expect(leftover).not.toContain('Drożej');
    const edited = text(
      buildOrders([linked], cfg, [{ ...paid, purchased: false, customQuantity: 3, customPrice: 300 }], [], at)
    );
    expect(edited).toContain('3 opak. · 300,00 zł');
    expect(edited).not.toMatch(/155,52 zł|Drożej/);
  });

  it('ties delivery to a single store subtotal and never promises the same tariff after expiry', () => {
    const one = { ...kitchen, floorMaterialId: 'solace-black-60' };
    const items = buildOrders([one], cfg, [], [], at);
    const excluded = items.lines.filter((l) => l.store !== 'merkurymarket').map((l) => l.key);
    const cart = buildOrders([one], cfg, [], excluded, at);
    // The verified article is distinct from the numerical ID in the web link.
    expect(text(cart)).toContain('Kod 3513539');
    expect(text(cart)).not.toContain('Nr karty 151995');
    expect(text(cart)).not.toContain('EAN 3513539');
    expect(withoutRepeatedCode('Merkury Market · Kod 3513539 · 4 szt. w paczce', 'Kod 3513539')).toBe(
      'Merkury Market · 4 szt. w paczce'
    );
    expect(withoutRepeatedCode('Castorama · ' + sku + ' · 4 szt. w paczce', 'EAN ' + sku)).toBe(
      'Castorama · 4 szt. w paczce'
    );
    expect(cart.shipping).toBe(4500);
    expect(text(cart)).toContain('Razem z dostawą · ' + asMoney(cart.total + 4500));
    expect(text(cart)).toContain('Szacunek z dostawą · ' + asMoney(cart.total + 4500));
    const later = buildOrders([one], cfg, [], excluded, Date.parse('2028-03-01T10:00:00Z'));
    expect(text(later)).not.toMatch(/Razem z dostawą|Szacunek z dostawą|45,00 zł/);
    expect(text(later)).toContain('Dostawa do potwierdzenia');
    const pickup = { ...cfg, pickup: true };
    const local = shoppingText(buildOrders([one], pickup, [], excluded, at), pickup);
    expect(local).toContain('Do odbioru · ' + asMoney(cart.total));
    expect(local).not.toContain('z dostawą');
  });
});
