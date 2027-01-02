import type { RoomDesign } from '@/types/room-designer';
import type { Destination } from './designer-delivery';
import { FINISH_CATALOG, type FinishProduct } from './finish-catalog';
import { createEditorState, currentDesign, reduceEditor, type EditorAction } from './reducer';
import { roomTileKit, type RoomTileKit } from './tile-kit-ranking';
import { matchesTerms, productTerms, searchTerms } from './search';
import { tileRequest, tileSizeOf } from './tile-query';
import { finishTileCharge, hasSingleTileBasket } from './tile-delivery';

export type PairScope = 'all' | 'same' | 'floor' | 'wall';
export type TilePair = {
  floor: FinishProduct;
  wall: FinishProduct;
  kit: RoomTileKit;
  action: Extract<EditorAction, { type: 'applyTilePair' }>;
};
let catalogue: FinishProduct[] | undefined;
export function pairTiles(): readonly FinishProduct[] {
  if (!catalogue)
    catalogue = FINISH_CATALOG.filter((p) => {
      const charge = !p.dryOnly && finishTileCharge(p, 1);
      return charge && hasSingleTileBasket(charge.sku);
    });
  return catalogue;
}

// A fresh calculation is invalidated on a change of room, address or scope.
// No test of the price of an individual carton can replace a full preview.
export function tilePairSearch(base: RoomDesign, scope: PairScope, destination?: Destination) {
  const tiles = pairTiles();
  const floors = tiles.filter(
    (p) =>
      p.floorFinish === 'tiles' &&
      p.appliesTo !== 'wall' &&
      (scope !== 'floor' || base.floorMaterialId === p.id)
  );
  const walls = tiles.filter(
    (p) =>
      p.wallFinish === 'tiles' &&
      p.appliesTo !== 'floor' &&
      (scope !== 'wall' || base.wallMaterialId === p.id)
  );
  const editor = createEditorState(base);
  function* variants() {
    if (
      scope === 'wall' &&
      (Object.keys(base.wallOverrides ?? {}).length || Object.keys(base.wallMaterialOverrides ?? {}).length)
    )
      return;
    for (const floor of floors)
      for (const wall of walls) {
        if (scope === 'same' && floor.id !== wall.id) continue;
        const action: TilePair['action'] = {
          type: 'applyTilePair',
          base,
          floorId: floor.id,
          wallId: wall.id,
        };
        const next = reduceEditor(editor, action);
        const kit = next === editor ? undefined : roomTileKit(currentDesign(next), wall, destination);
        const floorSku = finishTileCharge(floor, 1)!.sku;
        yield kit && kit.cartons.some((c) => c.sku === floorSku) ? { floor, wall, action, kit } : undefined;
      }
  }
  return variants();
}
const terms = new WeakMap<FinishProduct, string[]>();
function keywords(p: FinishProduct) {
  const recorded = terms.get(p);
  if (recorded) return recorded;
  const sku = finishTileCharge(p, 1)?.sku;
  const values = productTerms(
    [
      p.namePl,
      p.searchKeywords,
      p.surfaceDetail,
      p.colorFamily,
      p.surface,
      p.look,
      p.tileArticle,
      sku,
      p.tileEan,
      p.packEan,
      tileSizeOf(p),
    ]
      .filter(Boolean)
      .join(' ')
  );
  terms.set(p, values);
  return values;
}

// The query can name both patterns, even when they are different products.
// Combine the indexed terms, never the prices of independently chosen cards.
export function filterTilePairs(rows: readonly TilePair[], input: string) {
  const text = input.trim();
  if (!text) return rows;
  const tile = tileRequest('płytka ' + text, true);
  const query = searchTerms(tile?.size ? tile.query : text);
  return rows.filter((pair) => matchesTerms([...keywords(pair.floor), ...keywords(pair.wall)], query));
}

export function rankPairs(results: readonly TilePair[]) {
  const listing = [...results].sort(
    (a, b) =>
      (a.kit.total ?? Infinity) - (b.kit.total ?? Infinity) ||
      a.kit.subtotal - b.kit.subtotal ||
      Number(a.floor.id !== a.wall.id) - Number(b.floor.id !== b.wall.id)
  );
  const best = listing[0]?.kit.total;
  const complete = listing.filter((p) => p.kit.total != null).length;
  // For incomplete orders the subtotal is a lower bound, never a quote.
  const contenders =
    best == null ? undefined : listing.filter((p) => p.kit.total == null && p.kit.subtotal < best).length;
  return { listing, best, complete, contenders };
}
