import { describe, expect, it } from 'vitest';
import { reviewedReferences, storeArticle } from './catalog-references';
import { filterFinishCatalog } from './finish-catalog';
import { barcode, supplementalHits } from './local-shop';
import { productNumber, topicTokens } from './online-browse';
import { looksLikeLink } from './product-link';
import { purchaseFacts } from './purchase-report';
import { localCodeOffers, searchLocalGoods } from './shop-browser';

const tile = {
  sourceUrl: 'https://www.merkurymarket.pl/produkt/gres-solace-black-high-glossy-rekt-6060,151995.html',
  article: '3513539',
  sku: '151995',
  store: 'merkurymarket',
};

describe('Kody z etykiet w katalogu i na liście zakupów', () => {
  it('wiąże numer z właściwą stroną, sklepem i wariantem', () => {
    const url = tile.sourceUrl;
    expect(storeArticle(url)).toBe('3513539');
    expect(storeArticle(url + '?inne')).toBeUndefined();
    expect(barcode(url)).toBeUndefined();
    for (const change of [
      { sku: '151994' },
      { store: 'castorama' },
      { article: '12345' },
      { article: '5907553800673' },
    ]) {
      expect(reviewedReferences([[{ ...tile, ...change }]])(url)).toBeUndefined();
    }
    const conflict = reviewedReferences([[tile], [{ ...tile, article: '3513540' }, tile]]);
    expect(conflict(url)).toBeUndefined();
    const brico = {
      sourceUrl: 'https://www.bricomarche.pl/panel-podlogowy-dab-lugano-ac5-8mm',
      article: '4003992570830',
      sku: 'panel-podlogowy-dab-lugano-ac5-8mm',
      store: 'bricomarche',
    };
    expect(reviewedReferences([[brico]])(brico.sourceUrl)).toBe(brico.article);
    expect(reviewedReferences([[{ ...brico, article: '4003992570831' }]])(brico.sourceUrl)).toBeUndefined();
  });

  it('odróżnia numer karty, kod artykułu i wymiar', () => {
    for (const q of [
      'Kod sklepu 3513539',
      'Kod artykułu: 3513539',
      'Nr karty 151995',
      'Merkury Market 3513539',
    ]) {
      expect(productNumber(q)).toBe(q.endsWith('151995') ? '151995' : '3513539');
      expect(searchLocalGoods(q).map((g) => g.url)).toEqual([tile.sourceUrl]);
    }
    expect(filterFinishCatalog({ query: 'Kod produktu 3513539' }).map((x) => x.sourceUrl)).toEqual([
      tile.sourceUrl,
    ]);
    expect(searchLocalGoods('3513539', 'castorama')).toEqual([]);
    expect(topicTokens(undefined, 'EAN: 4 003992 570830 Brico')).toEqual(['4003992570830']);
    expect(topicTokens(undefined, 'GTIN-13: 0718472888872')).toEqual(['0718472888872']);
    for (const query of [
      'płytki 60x120',
      'kod 12345',
      'panel 4003992570830',
      '3513539 5001014',
      'blat 600 mm',
    ]) {
      expect(productNumber(query)).toBeUndefined();
      expect(() => topicTokens(undefined, query)).toThrow();
    }
    expect(looksLikeLink('Kod: 3513539')).toBe(false);
  });

  it('wyszukuje i drukuje kod mebla lub akcesorium bez podmiany na EAN', () => {
    for (const [article, sku] of [
      ['5001014', '231600'],
      ['3360627', '134762'],
      ['3514597', '102847'],
    ]) {
      const [good] = searchLocalGoods('Kod sklepu ' + article);
      expect(good.id).toBe('store:merkurymarket:' + sku);
      expect(purchaseFacts(good).code).toBe('Kod ' + article);
      expect(purchaseFacts(good).ean).toBeUndefined();
    }
    expect(supplementalHits('Kod produktu 5001014').map((h) => h.sku)).toEqual(['231600']);
  });

  it('przy błędzie sklepu znajduje zapisane karty tylko z tego źródła', () => {
    expect(localCodeOffers('4003992570830', ['bricomarche']).map((g) => g.id)).toEqual([
      'store:bricomarche:panel-podlogowy-dab-lugano-ac5-8mm',
    ]);
    expect(localCodeOffers('3513539', ['merkurymarket'])[0].url).toBe(tile.sourceUrl);
    expect(localCodeOffers('151995', ['merkurymarket'])[0].url).toBe(tile.sourceUrl);
    expect(localCodeOffers('3513539', ['castorama'])).toEqual([]);
    expect(localCodeOffers('3513539', [])).toEqual([]);
    expect(localCodeOffers('35135', ['merkurymarket'])).toEqual([]);
  });

  it('szuka po kodzie drzwi i obu oznaczeniach szafki, bez zgadywania wersji', () => {
    const [door] = searchLocalGoods('Kod sklepu 4828967');
    expect(door.id).toBe('store:merkurymarket:223046');
    expect(purchaseFacts(door).code).toBe('Kod 4828967');
    for (const ean of ['5906365457419', '5906365463045']) {
      const [unit] = searchLocalGoods(ean);
      expect(unit.id).toBe('store:bricomarche:szafka-kuchenna-a80-wiszaca-2d0s-dsm-bialy');
      expect(purchaseFacts(unit).code).toMatch(/5906365457419 lub 5906365463045/);
      expect(purchaseFacts(unit).ean).toBeUndefined();
      expect(barcode(unit.url)).toBeUndefined();
    }
  });

  it('zachowuje oferty z kilku sklepów i ostrzega o dwóch etykietach jednej karty', () => {
    const both = searchLocalGoods('EAN-13: 4 003992 570830');
    expect(both).toHaveLength(2);
    expect(both.map((g) => barcode(g.url))).toEqual(['4003992570830', '4003992570830']);
    const [dual] = searchLocalGoods('5901503230848 Brico');
    expect(barcode(dual.url)).toBeUndefined();
    expect(purchaseFacts(dual).code).toMatch(/5901503218693 lub 5901503230848/);
    expect(purchaseFacts(dual).ean).toBeUndefined();
  });
});
