import React, { useState } from 'react';
import { Linking, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Txt } from '@/components/ui/Txt';
import { Colors as C } from '@/constants/colors';
import type { RoomDesign, RoomGood } from '@/types/room-designer';
import { trimDimension } from '@/data/designer-linerio';
import type { FinishProduct } from '@/features/room-designer/finish-catalog';
import {
  trimScope,
  trimQuotes,
  trimNames,
  trimShades,
  type TrimPosition,
  type TrimScope,
} from '@/features/room-designer/linerio-trims';
import { linerioInstructions } from '@/features/room-designer/linerio-placement';
import { formatPlDate, formatPln } from '@/features/room-designer/room-cost';
import { WALL_LABELS_PL } from '@/features/room-designer/walls';
import { stores } from '@/features/room-designer/store-finishes';
import { DeliveryOptions, type DestinationForm } from './DeliveryDestination';
import { Action, Picture } from './ShopSearch';

type Props = {
  design: RoomDesign;
  product: FinishProduct;
  delivery: DestinationForm;
  onGood: (good: RoomGood) => void;
};
const money = (n: number) => formatPln(n / 100).replace(' ', '\u00a0');
const cm = (n: number) => String(n / 10).replace('.', ',') + '\u00a0cm';
const toggle = <T,>(set: T[], value: T) =>
  set.includes(value) ? set.filter((x) => x !== value) : [...set, value];

export function LinerioTrims(props: Props) {
  const [open, expand] = useState(false);
  const scope = trimScope(props.design, props.product);
  if (!scope) return null;
  return (
    <View style={s.box}>
      <TouchableOpacity
        testID="trim-toggle"
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => expand(!open)}
        style={s.header}
      >
        <View style={{ flex: 1 }}>
          <Txt w="semibold" style={s.title}>
            Listwy do lameli
          </Txt>
          <Txt style={s.small}>
            {scope.series}-Line · {trimShades[scope.colour]} · {cm(scope.panel.lengthMm)}
          </Txt>
        </View>
        <Feather name={open ? 'chevron-up' : 'chevron-down'} size={18} color={C.primaryDark} />
      </TouchableOpacity>
      {open && <Selection {...props} scope={scope} key={JSON.stringify([scope.runs, scope.height])} />}
    </View>
  );
}

function Selection({ design, scope, delivery, onGood }: Props & { scope: TrimScope }) {
  const { runs, panel, measure, available, canEnd } = scope;
  const [ids, select] = useState(() => runs.map((_, i) => i));
  const [edges, choose] = useState<TrimPosition[]>(() =>
    canEnd ? ['left', 'right'] : available.includes('top') ? ['top'] : []
  );
  const [shop, change] = useState<string>();
  const [failed, setFailed] = useState(false);
  const offers = trimQuotes(design, scope, edges, ids, delivery.destination);
  const selected = offers.find((o) => o.store === shop) ?? offers[0];
  const known = offers.filter((o) => o.final != null);
  const paid = offers.filter((o) => o.amount != null).sort((a, b) => a.amount! - b.amount!);
  const hasRail = edges.includes('top') || edges.includes('bottom');
  const railJoint = hasRail && runs.some((r, i) => ids.includes(i) && r.mm > panel.lengthMm);
  const follow = async (url: string) => {
    setFailed(false);
    try {
      await Linking.openURL(url);
    } catch {
      setFailed(true);
    }
  };
  const fullCount = measure.packages;
  return (
    <View testID="trim-details" style={s.content}>
      <Txt style={s.body}>
        Zaznacz wolne krawędzie okładziny. Narożniki oraz obramowania drzwi i okien wymagają osobnego pomiaru.
      </Txt>
      {runs.length > 1 && (
        <View style={{ gap: 4 }}>
          <Txt style={s.title} w="semibold">
            Odcinki z tym panelem
          </Txt>
          {runs.map((r, i) => (
            <Check
              key={i}
              id={'trim-run-' + i}
              label={i + 1 + '. ' + WALL_LABELS_PL[r.wall] + ' · ' + cm(r.mm)}
              checked={ids.includes(i)}
              press={() => select(toggle(ids, i))}
            />
          ))}
        </View>
      )}
      {!canEnd && (
        <Txt testID="trim-too-high" style={s.warn}>
          Wysokość {cm(scope.height)} przekracza długość jednej listwy. Ustal sposób łączenia boków przed
          zakupem.
        </Txt>
      )}
      {!scope.hasRail && <Txt style={s.small}>Brak potwierdzonej listwy na górę i dół w tym kolorze.</Txt>}
      {available.length > 0 && (
        <>
          {runs.length > 1 && (
            <Txt style={s.small}>
              Wybór odcinków zmienia liczbę listew. Cenę paneli liczymy dla wszystkich ścian z tym modelem.
            </Txt>
          )}
          <View style={s.row}>
            {available.map((edge) => (
              <Check
                key={edge}
                id={'trim-edge-' + edge}
                checked={edges.includes(edge)}
                label={trimNames[edge]}
                press={() => {
                  choose(toggle(edges, edge));
                  change(undefined);
                }}
              />
            ))}
          </View>
          {!ids.length || !edges.length ? (
            <Txt testID="trim-empty" style={s.body}>
              {ids.length ? 'Wybierz co najmniej jedną krawędź.' : 'Wybierz odcinek okładziny.'}
            </Txt>
          ) : !selected ? (
            <Txt style={s.warn}>Brak pełnego zestawu w jednym sklepie. Sprawdź krawędzie osobno.</Txt>
          ) : (
            <>
              <Txt style={s.small} testID="trim-measure">
                Wysokość · {cm(scope.height)}.{' '}
                {runs.length === 1 ? 'Szerokość · ' + cm(runs[0].mm) + '. ' : ''}
                {selected.width > 0
                  ? 'Listwy boczne przed wsunięciem w panel · ' +
                    selected.width +
                    '\u00a0mm na odcinek. Sprawdź szerokość po złożeniu. Zachowujemy pełny obmiar paneli.'
                  : ''}
              </Txt>
              {hasRail && (
                <Txt style={s.small}>
                  Na każdą poziomą krawędź liczymy pełne listwy, bez wykorzystania resztek z innych odcinków.
                  {railJoint ? ' Potrzebne będzie łączenie.' : ''}
                </Txt>
              )}
              <DeliveryOptions form={delivery} prefix="trim" />
              <Txt w="semibold" style={s.title}>
                Listwy według sklepu
              </Txt>
              {offers.map((o) => (
                <TouchableOpacity
                  key={o.store}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: o === selected }}
                  testID={'trim-shop-' + o.store}
                  style={[s.choice, o === selected && s.current]}
                  onPress={() => change(o.store)}
                >
                  <Feather
                    name={o === selected ? 'check-circle' : 'circle'}
                    size={17}
                    color={o === selected ? C.primaryDark : C.textSecondary}
                  />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Txt w="semibold" style={s.body}>
                      {stores[o.store]} · {o.amount == null ? 'Brak ceny' : money(o.amount)}
                    </Txt>
                    {!!delivery.destination && (
                      <Txt style={o.final == null ? s.warn : s.body}>
                        {o.total == null
                          ? 'Brakuje ceny produktu'
                          : o.final == null
                            ? 'Dostawa do potwierdzenia'
                            : 'Z panelami i dostawą · ' + money(o.final)}
                      </Txt>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
              {delivery.destination && known.length !== offers.length && (
                <Txt style={s.warn} testID="trim-incomplete">
                  Pełna wycena z dostawą · {known.length} z {offers.length}. Pozostałe kwoty wymagają
                  potwierdzenia.
                </Txt>
              )}
              {!delivery.destination && paid.length > 1 && paid[0].amount! < paid[1].amount! && (
                <Txt style={s.body} testID="trim-saving">
                  {stores[paid[0].store]} · {money(paid[1].amount! - paid[0].amount!)} mniej za listwy bez
                  dostawy.
                </Txt>
              )}
              <View testID="trim-summary" style={s.total}>
                <Txt style={s.body}>
                  Panele · {stores[panel.store]} · {fullCount} szt. ·{' '}
                  {selected.goods == null ? 'Brak ceny' : money(selected.goods)}
                </Txt>
                <Txt style={s.body}>
                  Listwy · {stores[selected.store]} ·{' '}
                  {selected.amount == null ? 'Brak ceny' : money(selected.amount)}
                </Txt>
                {selected.charges.length > 1 &&
                  selected.charges.map((q) => (
                    <Txt key={q.shop} style={q.grosze == null ? s.warn : s.body}>
                      Dostawa {q.shop === panel.store ? 'paneli' : 'listew'} ·{' '}
                      {q.grosze == null ? 'do potwierdzenia' : money(q.grosze)}
                    </Txt>
                  ))}
                {selected.shipping != null && selected.charges.length === 1 && (
                  <Txt style={s.body}>Dostawa · {money(selected.shipping)}</Txt>
                )}
                {selected.total != null && (
                  <Txt style={s.title} w="bold">
                    {selected.final == null ? 'Bez dostawy' : 'Z dostawą'} ·{' '}
                    {money(selected.final ?? selected.total)}
                  </Txt>
                )}
                {selected.charges.map((q) =>
                  q.checkoutAt ? (
                    <Txt key={q.shop} style={s.small}>
                      {stores[q.shop]} · {formatPlDate(q.checkoutAt)} · przelew tradycyjny
                    </Txt>
                  ) : null
                )}
                <Txt style={s.small}>
                  Pełny zestaw od zera, bez kleju. W zakupach pokoju sprawdzisz koszt po uwzględnieniu zapasów
                  i pozostałych produktów.
                </Txt>
              </View>
              {selected.lines.map(
                ({ card, quantity, unit, amount, existing, remaining, own, next, edited }) => (
                  <View style={s.product} key={card.sourceUrl} testID={'trim-line-' + card.mode}>
                    <View style={s.header}>
                      <Picture id={'trim-photo-' + card.mode} uri={card.image} title={card.name} />
                      <View style={{ flex: 1, gap: 2 }}>
                        <Txt w="semibold" style={s.body}>
                          {trimNames[card.mode]} · {trimShades[card.colour]}
                        </Txt>
                        <Txt style={s.small}>{trimDimension(card)}</Txt>
                        <Txt style={s.small} selectable>
                          {card.ean ? 'EAN ' + card.ean : 'Kod ' + card.article}
                        </Txt>
                      </View>
                    </View>
                    <Txt style={s.body} w="medium">
                      {quantity} szt.{' '}
                      {amount != null && unit != null
                        ? '× ' + money(Math.round(unit * 100)) + ' = ' + money(amount)
                        : '· Brak ceny'}
                    </Txt>
                    <Txt style={s.small}>
                      {edited
                        ? 'Cena z projektu'
                        : unit == null
                          ? 'Sprawdź cenę w sklepie'
                          : 'Cena z ' + formatPlDate(card.fetchedAt)}
                    </Txt>
                    {!!existing && (
                      <Txt style={s.body} testID={'trim-count-' + card.mode} accessibilityLiveRegion="polite">
                        W projekcie · {existing} szt. z tej serii i w tym kolorze
                      </Txt>
                    )}
                    <View style={s.row}>
                      {next && (
                        <Action
                          active
                          id={'trim-add-' + card.mode}
                          label={'Dodaj ' + remaining + ' szt.'}
                          hint={
                            'Dodaj ' +
                            remaining +
                            ' szt. · ' +
                            trimNames[card.mode] +
                            ' · ' +
                            stores[card.store]
                          }
                          press={() => onGood(next)}
                        />
                      )}
                      <Action
                        id={'trim-link-' + card.mode}
                        label="Sklep ↗"
                        press={() => void follow(card.sourceUrl)}
                      />
                    </View>
                    {!next && !!remaining && (
                      <Txt style={s.warn}>
                        {own ? 'Produkt oznaczono jako posiadany. ' : ''}Sprawdź ilość w zakupach.
                      </Txt>
                    )}
                  </View>
                )
              )}
              <Txt style={s.small}>
                Dodane sztuki zostaną na liście także po zmianie projektu. Ilość zmienisz w zakładce Produkty.
              </Txt>
            </>
          )}
        </>
      )}
      <TouchableOpacity
        testID="trim-manual"
        accessibilityRole="link"
        style={s.manual}
        onPress={() => void follow(linerioInstructions.replace('#page=2', '#page=3'))}
      >
        <Txt w="semibold" style={s.link}>
          Profile i montaż VOX · PDF ↗
        </Txt>
      </TouchableOpacity>
      {failed && <Txt style={s.warn}>Nie udało się otworzyć strony.</Txt>}
    </View>
  );
}
function Check({
  id,
  label,
  checked,
  press,
}: {
  id: string;
  label: string;
  checked: boolean;
  press: () => void;
}) {
  return (
    <TouchableOpacity
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      testID={id}
      onPress={press}
      style={[s.check, checked && s.current]}
    >
      <Feather
        name={checked ? 'check-square' : 'square'}
        size={17}
        color={checked ? C.primaryDark : C.textSecondary}
      />
      <Txt style={[s.body, { flexShrink: 1 }]}>{label}</Txt>
    </TouchableOpacity>
  );
}
const s = StyleSheet.create({
  box: { backgroundColor: C.surface, borderRadius: 12, marginTop: 5 },
  header: { padding: 10, flexDirection: 'row', alignItems: 'center', gap: 9 },
  content: { gap: 9, paddingHorizontal: 10, paddingBottom: 8 },
  body: { color: C.text, fontSize: 13, lineHeight: 19 },
  small: { color: C.textSecondary, fontSize: 13, lineHeight: 18 },
  warn: { color: '#854D0E', fontSize: 13, lineHeight: 18 },
  title: { color: C.text, fontSize: 14, lineHeight: 21 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  choice: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
    padding: 9,
  },
  check: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 10,
  },
  current: { borderColor: C.primary, backgroundColor: C.primaryBg },
  total: { padding: 10, borderRadius: 10, backgroundColor: C.background, gap: 4 },
  product: { gap: 6, borderTopWidth: 1, borderTopColor: C.border, paddingTop: 6 },
  link: { fontSize: 13, color: C.primaryDark },
  manual: { minHeight: 44, justifyContent: 'center' },
});
