import { cartonContents, checkPaintSeller, productCondition, sellerFor } from './cartons';
import { getFinishProduct, saleUnit } from './finish-catalog';
import { storeArticle } from './catalog-references';
import { barcode } from './local-shop';
import { checkPackCodes } from './pack-labels';
import { isMuralName } from './paper-size';
import { parseProductLink } from './product-link';
import { retailBySku } from './retail-cabinets';
import { sinkOffer } from './reviewed-sinks';
import { formatPlDate, formatPln, type CostLine } from './room-cost';
import { checkRugSeller } from './rug-cards';
import { stores, type Store } from './store-finishes';
import { paintPriceChange } from './paint-price';
import { tilePriceChange } from './tile-offers';
import { isWithdrawn } from './withdrawn-products';

// The shop, the actual marketplace seller and offers with an unknown seller
// must stay separate, including on paper.
export function orderSeller({
  store,
  sku,
  url,
  name,
}: {
  store?: Store;
  sku?: string;
  url?: string;
  name: string;
}) {
  const seller = sellerFor(url);
  const verifySeller =
    !seller &&
    (retailBySku(store, sku)?.verifySeller ||
      sinkOffer(store, sku)?.verifySeller ||
      checkPaintSeller(store, sku) ||
      checkRugSeller(store, sku, name) ||
      (store === 'leroymerlin' && (isMuralName(name) || /\btapeta\b/i.test(name))));
  const label = store
    ? stores[store] + (seller ? ' · ' + seller : verifySeller ? ' · sprawdź sprzedawcę' : '')
    : 'Bez wybranego sklepu';
  return { seller, verifySeller, label };
}

export function measuredFinish(line: CostLine) {
  return line.packDemand && !line.supply ? line.editableKey : undefined;
}

export function verifiedPrice(line: CostLine) {
  return line.priceKind === 'zweryfikowana' && !line.missing && !line.owned;
}

const decimal = (n: number) => String(Number(n.toFixed(5))).replace('.', ',');

type Selection = {
  url?: string;
  unit: string;
  quantity: number;
  finishId?: string;
  // Only for unmodified prices of measured finishes. Expressed in zlotys.
  observedPLN?: number;
};

export function purchaseFacts({ url, unit, quantity, finishId, observedPLN }: Selection) {
  const card = url ? parseProductLink(url) : undefined;
  const retired = isWithdrawn(url);
  const finish = getFinishProduct(finishId);
  const pack = finish && finish.sourceUrl === url && saleUnit(finish) === unit ? finish : undefined;
  const matched = !retired && !!card && (!finishId || !!pack);
  const codes = matched ? checkPackCodes(card.url) : undefined;
  const ean = matched && !codes ? (pack?.tileEan ?? pack?.packEan ?? barcode(card.url)) : undefined;
  const article = pack?.tileArticle ?? (matched ? storeArticle(card.url) : undefined);
  const code = [
    article
      ? 'Kod ' + article
      : card && /^\d+$/.test(card.sku) && card.sku !== ean
        ? 'Nr karty ' + card.sku
        : '',
    codes ?? (ean ? (ean.length === 13 || ean.length === 8 ? 'EAN ' : 'GTIN ') + ean : ''),
  ]
    .filter(Boolean)
    .join(' · ');
  const measured = pack && Number.isSafeInteger(quantity) && quantity > 0;
  let contents = unit === 'opak.' ? cartonContents(url, quantity) : undefined;
  if (measured && pack) {
    if (unit === 'opak.' && pack.packageM2 > 0) {
      contents =
        decimal(pack.packageM2) +
        ' m² w opakowaniu' +
        (pack.piecesPerPack ? ' · ' + pack.piecesPerPack + ' szt.' : '') +
        (quantity > 1 ? ' · łącznie ' + decimal(pack.packageM2 * quantity) + ' m²' : '');
    } else if (unit === 'pusz.' && pack.canLiters) {
      contents =
        decimal(pack.canLiters) +
        ' l w puszce' +
        (quantity > 1 ? ' · łącznie ' + decimal(pack.canLiters * quantity) + ' l' : '');
    } else if (unit === 'rol.' && pack.roll) {
      contents = 'Rolka ' + decimal(pack.roll.widthM) + ' × ' + decimal(pack.roll.lengthM) + ' m';
    }
  }
  const dated =
    !retired &&
    measured &&
    pack &&
    pack.priceKind === 'zweryfikowana' &&
    observedPLN != null &&
    observedPLN === pack.packagePricePLN
      ? pack.fetchedAt
      : undefined;
  const change = dated && (tilePriceChange(url, unit, observedPLN, quantity) ?? paintPriceChange(url, unit, observedPLN, quantity));
  let history = '';
  if (change) {
    const more = change.delta > 0;
    history =
      (more ? 'Drożej o ' : 'Taniej o ') +
      formatPln(Math.abs(change.delta) / 100) +
      ' / ' + unit +
      (quantity > 1
        ? ' · ' +
          formatPln(Math.abs(change.total) / 100) +
          (more ? ' więcej' : ' mniej') +
          ' za ' +
          quantity +
          ' ' + unit
        : '') +
      ' · było ' +
      formatPln(change.priorValue) +
      ' (' +
      formatPlDate(change.priorAt) +
      ')';
  }
  return {
    code,
    ean: ean || undefined,
    contents,
    history,
    retired,
    lower: !!change && change.delta < 0,
    date: dated ? 'Cena z ' + formatPlDate(dated) : '',
    link: retired ? undefined : card?.url,
  };
}

// The expanded line shows a selectable product reference. A number already
// present as its own segment in the catalog note should only be shown once.
export function withoutRepeatedCode(note: string, code?: string) {
  if (!code) return note;
  const labels = code.split(' · ');
  const bare = labels.map((l) => l.replace(/^(EAN|GTIN|Kod|Nr karty) /, ''));
  return note
    .split(' · ')
    .filter((s) => !labels.includes(s) && !bare.includes(s))
    .join(' · ');
}

export function estimateFacts(line: CostLine) {
  const card = line.url ? parseProductLink(line.url) : undefined;
  const { seller, label } = orderSeller({ ...card, url: line.url, name: line.name });
  const facts = purchaseFacts({
    ...line,
    finishId: measuredFinish(line),
    observedPLN: verifiedPrice(line) ? line.unitPricePLN : undefined,
  });
  const shop = label + (seller ? ' · tylko online' : '');
  return {
    ...facts,
    shop,
    store: card ? shop : '',
    warning: [line.placementReview?.text, line.owned || (seller && !facts.retired) ? '' : productCondition(line.url)]
      .filter(Boolean).join(' '),
  };
}
