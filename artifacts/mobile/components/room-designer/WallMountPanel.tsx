import {centerBelow,windowSpaces} from '@/features/room-designer/radiator-fit';
import React from 'react';
import { isDevice } from '@/features/room-designer/electric-kind';
import { mountSuggestion } from '@/features/room-designer/model-fit';
import {
  View,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Svg, { Rect, Line, Ellipse } from 'react-native-svg';
import { Feather } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Txt } from '@/components/ui/Txt';
import type { PlacedItem, RoomDesign } from '@/types/room-designer';
import {
  mountLayout,
  centerDescription,
  mountSegments,
  mountAnchors,
  initialMount,
  cmText,
  type MountDraft,
  type MountLayout,
} from '@/features/room-designer/wall-mount';
import { canAdjustMount } from '@/features/room-designer/placement';
import { basinKind } from '@/features/room-designer/basin';
import { matchingCard } from '@/features/room-designer/store-furniture';

const row = {
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  flexWrap: 'wrap' as const,
  gap: 6,
};
const small = { fontSize: 13, lineHeight: 18, color: Colors.textSecondary };
const title = { fontSize: 15, lineHeight: 20, color: Colors.text };
function Button({
  id,
  active,
  label,
  press,
}: {
  id: string;
  active?: boolean;
  label: string;
  press: () => void;
}) {
  return (
    <TouchableOpacity
      testID={id}
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      onPress={press}
      style={{
        borderRadius: 10,
        minHeight: 40,
        justifyContent: 'center',
        paddingHorizontal: 10,
        paddingVertical: 6,
        backgroundColor: active ? Colors.primary : Colors.surface,
        borderWidth: 1,
        borderColor: active ? Colors.primary : Colors.border,
      }}
    >
      <Txt w="semibold" style={{ ...small, color: active ? '#fff' : Colors.text }}>
        {label}
      </Txt>
    </TouchableOpacity>
  );
}
function Elevation({ layout: p, h }: { layout: MountLayout; h: number }) {
  const width = p.wall.length;
  const scale = Math.min(270 / width, 144 / h);
  const x = (a: number) => 140 + (a - width / 2) * scale;
  const y = (a: number) => 77 + (h / 2 - a) * scale;
  const bad = !!p.error;
  const selected = {
    stroke: bad ? '#B42318' : Colors.primary,
    strokeWidth: 2,
    fill: bad ? '#FEE4E2' : '#FFEDD5',
  };
  const oval = p.placed.kind === 'mirror' && p.placed.model && matchingCard(p.placed.model.url)?.mirrorShape;
  const center = isDevice(p.placed.kind);
  const left = Math.max(0, Math.min(p.start, width)),
    top = Math.min(p.top, h),
    base = Math.max(0, Math.min(p.base, h));
  const guideX = center ? Math.min(width, (p.start+p.end)/2) : left;
  const guideY = center ? Math.min(h,(p.base+p.top)/2) : base;
  const w = Math.min(width - left, p.placed.widthM);
  return (
    <View
      style={{
        backgroundColor: '#F7F9FC',
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 12,
        padding: 7,
        gap: 3,
      }}
    >
      <View style={{ ...row, justifyContent: 'space-between' }}>
        <Txt w="semibold" style={small}>
          {p.wall.name} · od frontu
        </Txt>
        <Txt style={small}>
          {cmText(width)} × {cmText(h)} cm
        </Txt>
      </View>
      <Svg width="100%" height={156} viewBox="0 0 280 156">
        <Rect x={x(0)} y={y(h)} width={width * scale} height={h * scale} fill="#fff" stroke="#64748B" />
        {p.other.map((o) => {
          const a = Math.max(0, o.start),
            b = Math.min(width, o.start + o.width),
            bottom = Math.min(h, o.base);
          const ow = (b - a) * scale,
            oh = (Math.min(h, bottom + o.height) - bottom) * scale;
          if (ow <= 0 || oh <= 0) return null;
          const window = o.kind === 'window';
          return (
            <Rect
              key={o.id}
              x={x(a)}
              y={y(bottom) - oh}
              width={ow}
              height={oh}
              rx={1}
              strokeWidth={o.conflict ? 2 : 1}
              stroke={o.conflict ? '#B42318' : window ? '#0284C7' : '#64748B'}
              fill={o.conflict ? '#FECACA' : window ? '#BAE6FD' : '#E2E8F0'}
            />
          );
        })}
        <Line
          x1={x(0)}
          x2={x(guideX)}
          y1={y(guideY)}
          y2={y(guideY)}
          strokeDasharray="3 2"
          stroke={Colors.primary}
        />
        <Line
          x1={x(guideX)}
          x2={x(guideX)}
          y1={y(0)}
          y2={y(guideY)}
          strokeDasharray="3 2"
          stroke={Colors.primary}
        />
        {w > 0 &&
          top > base &&
          (oval ? (
            <Ellipse
              cx={x(left + w / 2)}
              cy={y((base + top) / 2)}
              rx={(w * scale) / 2}
              ry={((top - base) * scale) / 2}
              {...selected}
            />
          ) : (
            <Rect x={x(left)} y={y(top)} width={w * scale} height={(top - base) * scale} {...selected} />
          ))}
      </Svg>
      {p.error ? (
        <Txt
          testID="mount-conflict"
          accessibilityLiveRegion="polite"
          w="semibold"
          style={{ ...small, color: '#A61B1B' }}
        >
          {p.error}
        </Txt>
      ) : (
        <Txt
          testID="mount-readout"
          accessibilityLiveRegion="polite"
          w="semibold"
          style={{ ...small, color: Colors.text }}
        >
          {center?centerDescription(p):<>Dół {cmText(p.base)} cm · góra {cmText(p.top)} cm</>}
        </Txt>
      )}
      {!bad && !center && (
        <Txt style={small}>
          Do sufitu {cmText(h - p.top)} cm{'\n'}Z lewej {cmText(p.start)} cm · z prawej{' '}
          {cmText(width - p.end)} cm
        </Txt>
      )}
    </View>
  );
}

type Props = {
  design: RoomDesign;
  item: PlacedItem;
  draft?: MountDraft;
  onChange: (d?: MountDraft) => void;
  replaceId?: string;
  required?: boolean;
};
export function WallMountPanel({ design, item, draft, onChange, replaceId, required }: Props) {
  const suggestion = React.useMemo(
    () => draft && mountSuggestion(design, item, draft, replaceId),
    [design, item, draft, replaceId]
  );
  if (!canAdjustMount(item)) return null;
  const center=isDevice(item.kind);
  const choices = mountSegments(design);
  const start = draft ?? initialMount(design, item);
  const current = choices.find((s) => s.id === start.segment) ?? choices[0];
  const layout = mountLayout(design, item, start, replaceId);
  const anchors = mountAnchors(design, item, replaceId);
  function middle(s: typeof current) {
    return { ...start, segment: s.id, left: cmText(Math.max(0, (s.length - (center?0:item.widthM)) / 2)) };
  }
  return (
    <View style={{ gap: 9, paddingVertical: 8 }}>
      <View style={{ ...row, justifyContent: 'space-between' }}>
        <Txt w="bold" style={{ ...title, flexShrink: 1 }}>
          {center ? 'Położenie punktu' : required ? (item.model?.name ?? item.name) : item.kind === 'washbasin' ? 'Wysokość i położenie' : 'Montaż na ścianie'}
        </Txt>
        {!required && (
          <Button
            id="mount-mode"
            label={draft ? 'Wróć do wyboru ściany' : 'Ustaw dokładnie'}
            press={() => onChange(draft ? undefined : start)}
          />
        )}
      </View>
      {(item.kind==='wall-radiator'||item.kind==='towel-radiator')&&<View style={row}>
        {windowSpaces(design).map((w,i)=><Button key={w.id} id={'heat-center-'+i} label={'Pod oknem · '+w.name}
         press={()=>onChange(centerBelow(w,item.widthM,start.bottom))}/>)}
      </View>}
      {!!anchors.length && (
        <View style={row}>
          {anchors.map((a, i) => (
            <Button
              key={a.id}
              id={'mount-align-' + i}
              label={
                a.label +
                (anchors.filter((x) => x.label === a.label).length > 1
                  ? ' ' + anchors.slice(0, i + 1).filter((x) => x.label === a.label).length
                  : '') +
                ' · ' +
                a.wall
              }
              active={draft?.segment === a.segment && draft.left === a.left}
              press={() => onChange({ ...start, segment: a.segment, left: a.left })}
            />
          ))}
        </View>
      )}
      {draft && (
        <>
          <Txt style={small}>
            {center ? 'Patrząc na ścianę z pokoju, zmierz odległość do środka punktu od lewej krawędzi i od podłogi.' : 'Patrz na ścianę od strony pokoju. Podaj odległość od jej lewej krawędzi i wysokość dolnej krawędzi produktu nad podłogą.'}
          </Txt>
          <View style={row}>
            {choices.map((s) => (
              <Button
                id={'mount-' + s.id}
                key={s.id}
                label={s.name}
                active={s.id === draft.segment}
                press={() => onChange(middle(s))}
              />
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(['left', 'bottom'] as const).map((f) => {
              const label = f === 'left' ? 'Od lewej (cm)' : basinKind(item)==='counter' ? 'Blat od podłogi (cm)' : 'Od podłogi (cm)';
              return (
                <View key={f} style={{ flex: 1, minWidth: 0, gap: 4 }}>
                  <Txt w="medium" style={small}>
                    {label}
                  </Txt>
                  <TextInput
                    testID={'mount-' + f}
                    keyboardType="decimal-pad"
                    maxLength={8}
                    accessibilityLabel={label}
                    value={draft[f]}
                    onChangeText={(value) => onChange({ ...draft, [f]: value })}
                    style={{
                      fontSize: 16,
                      color: Colors.text,
                      minHeight: 44,
                      borderWidth: 1,
                      borderRadius: 10,
                      borderColor: Colors.border,
                      paddingHorizontal: 9,
                      backgroundColor: Colors.surface,
                    }}
                  />
                </View>
              );
            })}
          </View>
          <View style={row}>
            <Button id="mount-center" label="Wyśrodkuj" press={() => onChange(middle(current))} />
            <Button
              id="mount-preset"
              label="Domyślna wysokość"
              press={() =>
                onChange({ ...draft, bottom: initialMount(design, { ...item, mountM: undefined }).bottom })
              }
            />
          </View>
          {layout ? (
            <>
              <Elevation layout={layout} h={design.heightM} />
              {suggestion && (
                <View style={{ backgroundColor: Colors.primaryBg, padding: 12, borderRadius: 12, gap: 8 }}>
                  {suggestion.front && (
                    <Txt w="semibold" style={{ ...small, color: Colors.text }}>
                      Za mało miejsca z przodu · {suggestion.front}
                    </Txt>
                  )}
                  <Txt style={small}>
                    Wolne miejsce {suggestion.draft.left} cm od lewej krawędzi. Wysokość pozostanie bez zmian.
                  </Txt>
                  <Button id="mount-suggest" label={'Przenieś · ' + suggestion.wall}
                    press={() => onChange(suggestion.draft)} />
                </View>
              )}
            </>
          ) : (
            <Txt style={{ ...small, color: '#A61B1B' }}>
              Wpisz dwie odległości w centymetrach. Możesz użyć przecinka.
            </Txt>
          )}
        </>
      )}
    </View>
  );
}
export function WallMountDialog({
  design,
  item,
  save,
  close,
}: {
  design: RoomDesign;
  item: PlacedItem;
  save: (d: MountDraft) => void;
  close: () => void;
}) {
  const [draft, setDraft] = React.useState(() => initialMount(design, item));
  const plan = mountLayout(design, item, draft);
  const valid = !!plan && !plan.error;
  return (
    <Modal transparent visible onRequestClose={close}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{
          flex: 1,
          paddingHorizontal: 10,
          paddingVertical: 26,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'rgba(15,23,42,0.5)',
        }}
      >
        <View
          style={{
            width: '100%',
            maxWidth: 510,
            maxHeight: '100%',
            backgroundColor: Colors.surface,
            borderRadius: 18,
            padding: 14,
            gap: 8,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Txt w="bold" style={{ ...title, flex: 1 }}>
              Montaż na ścianie
            </Txt>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Zamknij"
              onPress={close}
              style={{ padding: 10 }}
            >
              <Feather name="x" size={19} color={Colors.text} />
            </TouchableOpacity>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" style={{ flexShrink: 1 }}>
            <WallMountPanel
              required
              design={design}
              item={item}
              draft={draft}
              onChange={(d) => d && setDraft(d)}
            />
          </ScrollView>
          <TouchableOpacity
            testID="mount-save"
            accessibilityRole="button"
            disabled={!valid}
            accessibilityState={{ disabled: !valid }}
            onPress={() => save(draft)}
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 12,
              minHeight: 46,
              backgroundColor: valid ? Colors.primary : Colors.surfaceAlt,
            }}
          >
            <Txt w="bold" style={{ ...title, color: valid ? '#fff' : Colors.textSecondary }}>
              Zastosuj położenie
            </Txt>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
