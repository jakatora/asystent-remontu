import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import type { RoomDesign } from '@/types/room-designer';
import { Txt } from '@/components/ui/Txt';
import { Colors as C } from '@/constants/colors';
import { formatPln } from '@/features/room-designer/room-cost';
import type { FinishProduct } from '@/features/room-designer/finish-catalog';
import { decimal } from '@/features/room-designer/adhesive';
import { stores } from '@/features/room-designer/store-finishes';
import type { EditorAction } from '@/features/room-designer/reducer';
import { canSelectKit, selectedPatternFloor } from '@/features/room-designer/tile-kit-selection';
import { surfaceArea } from '@/features/room-designer/surface-measure';
import { roomTileKit } from '@/features/room-designer/tile-kit-ranking';
import { finishTileCharge } from '@/features/room-designer/tile-delivery';
import { currentPattern } from '@/features/room-designer/room-pattern';
import { RoomPatternPanel, PatternPrice } from './RoomPatternPanel';
import { TilePairPanel } from './TilePairPanel';
import { TileSetAmount } from './TileSetAmount';
import { Action } from './ShopSearch';
import { useDestination } from './DeliveryDestination';

const money = (n: number) => formatPln(n / 100).replace(' ', '\u00a0');
type AppliedProps = { design: RoomDesign; product?: FinishProduct; dispatch: (a: EditorAction) => void };

// The user may want just the tile. The store for glue changes only after
// a second, explicit choice and stays independently undoable.
export function SelectedTileSet(props: AppliedProps) {
  if (!props.product || !finishTileCharge(props.product, 1)) {
    return props.design.roomType === 'lazienka' &&
      canSelectKit(props.design) &&
      surfaceArea(props.design, 'all', true) > 0 ? (
      <CurrentSet {...props} product={undefined} />
    ) : null;
  }
  return <CurrentSet {...props} />;
}
function CurrentSet({ design, product, dispatch }: AppliedProps) {
  const form = useDestination();
  const { destination } = form;
  const [pairs, show] = React.useState(false);
  const [pattern, compare] = React.useState<'single' | 'floor' | 'pair'>();
  const existing = useMemo(() => selectedPatternFloor(design), [design]);
  const kit = useMemo(
    () => (product ? roomTileKit(design, product, destination) : undefined),
    [design, product, destination]
  );
  const matched = useMemo(
    () => (!kit ? currentPattern(design, destination) : undefined),
    [kit, design, destination]
  );
  const actions =
    design.roomType === 'lazienka' && canSelectKit(design) && surfaceArea(design, 'all', true) > 0 ? (
      <>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          <Action id="pattern-open" label="Jeden wzór · 4 sklepy" press={() => compare('single')} />
          <Action id="pattern-duo-open" label="Dwa wzory · 4 sklepy" press={() => compare('pair')} />
          {existing && (
            <Action id="pattern-existing" label="Dobierz ściany do podłogi" press={() => compare('floor')} />
          )}
          <Action
            id={kit ? 'pair-open' : 'pair-start'}
            label="Łącz wzory · Merkury Market"
            press={() => show(true)}
          />
        </View>
        {pairs && <TilePairPanel form={form} design={design} dispatch={dispatch} close={() => show(false)} />}
        {pattern && (
          <RoomPatternPanel
            form={form}
            design={design}
            dispatch={dispatch}
            initialPair={pattern === 'pair'}
            initialFloor={pattern === 'floor' ? existing : undefined}
            close={() => compare(undefined)}
          />
        )}
      </>
    ) : null;
  if (!kit)
    return (
      actions && (
        <View style={{ gap: 6 }}>
          {matched && (
            <View style={s.panel} testID="pattern-chosen">
              <Txt w="semibold" style={s.best}>
                Wybrano płytki i klej do łazienki
              </Txt>
              {matched.fixed && <Txt style={s.head}>Podłoga · {matched.fixed.product.namePl}</Txt>}
              <Txt style={s.head}>
                {matched.fixed ? 'Ściany · ' : ''}
                {matched.product.namePl}
              </Txt>
              <PatternPrice row={matched} address={!!destination} />
            </View>
          )}
          <Txt w="semibold" style={s.head}>
            Porównaj płytki z klejem
          </Txt>
          {actions}
        </View>
      )
    );
  const delta = kit.pack.cost - kit.current.cost;
  return (
    <View style={s.panel} testID="room-tile-set">
      <Txt w="semibold" style={s.head}>
        Merkury Market{destination ? ' · ' + destination.postcode : ''}
      </Txt>
      <TileSetAmount kit={kit} id="room-tile-set-amount" hasAddress={!!destination} />
      {kit.selected ? (
        <Txt testID="room-set-applied" style={s.best} w="semibold">
          Wybrano płytki i klej z tego zestawu
        </Txt>
      ) : (
        <>
          <Txt style={s.hint} testID="room-set-current">
            Teraz klej · {stores[kit.current.store]} · {money(kit.current.cost)}
          </Txt>
          <Action
            id="room-set-apply"
            label="Wybierz też klej z zestawu"
            active
            press={() => dispatch(kit.action)}
          />
          {delta !== 0 && (
            <Txt style={s.hint}>
              {'Po zmianie ' +
                money(Math.abs(delta)) +
                (delta < 0 ? ' mniej' : ' więcej') +
                ' za klej bez dostawy.'}
            </Txt>
          )}
        </>
      )}
      <Txt style={s.hint}>
        Klej na cały pokój · ok. {decimal(kit.kg)} kg z zapasem. Pozostałe zakupy sprawdzisz w koszyku.
      </Txt>
      {actions}
    </View>
  );
}
const copy = { fontSize: 13, lineHeight: 18, color: C.text };
const s = StyleSheet.create({
  panel: {
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    gap: 5,
    backgroundColor: C.surface,
  },
  head: { ...copy, fontSize: 14, lineHeight: 20 },
  hint: { ...copy, color: C.textSecondary },
  best: { ...copy, color: '#166534' },
});
