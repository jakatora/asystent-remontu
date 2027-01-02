import type { FinishProduct } from './finish-catalog';
import { storeFor } from './store-finishes';
import { isLinerioPanel } from './linerio-placement';
import { SLAT_CARDS } from '@/data/designer-slat-panels';

const slatByUrl = new Map(SLAT_CARDS.map((card) => [card.sourceUrl, card]));
function exactPanel(p: FinishProduct) {
  const card = slatByUrl.get(p.sourceUrl);
  return (
    isLinerioPanel(p) &&
    p.category === 'panele-scienne' &&
    p.appliesTo === 'wall' &&
    p.soldByPiece === true &&
    p.piecesPerPack === 1 &&
    !!card &&
    card.ean === p.packEan &&
    (card.widthMm * card.lengthMm) / 1e6 === p.packageM2
  );
}

export function matchingPack(a: FinishProduct, b: FinishProduct) {
  if (
    !a.packEan ||
    a.packEan !== b.packEan ||
    a.otherEan ||
    b.otherEan ||
    a.category !== b.category ||
    a.appliesTo !== b.appliesTo ||
    !storeFor(a.sourceUrl) ||
    !storeFor(b.sourceUrl) ||
    storeFor(a.sourceUrl) === storeFor(b.sourceUrl) ||
    a.roll ||
    b.roll ||
    a.packageM2 <= 0 ||
    a.packageM2 !== b.packageM2 ||
    a.wasteRatio !== b.wasteRatio
  )
    return false;
  if (a.soldByPiece || b.soldByPiece) return exactPanel(a) && exactPanel(b) && a.color === b.color;
  if (a.category === 'farby') {
    return (
      !!a.canLiters &&
      a.canLiters === b.canLiters &&
      !!a.coats &&
      a.coats === b.coats &&
      !!a.coverageM2PerLiter &&
      a.coverageM2PerLiter === b.coverageM2PerLiter
    );
  }
  return (
    a.category === 'podlogi' &&
    a.tileWM > 0 &&
    a.tileWM === b.tileWM &&
    a.tileHM > 0 &&
    a.tileHM === b.tileHM &&
    !!a.piecesPerPack &&
    a.piecesPerPack === b.piecesPerPack
  );
}
