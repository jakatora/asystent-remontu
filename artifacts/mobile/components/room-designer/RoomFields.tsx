import React, { useState } from 'react';
import { TextInput, View } from 'react-native';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';
import type { RoomDesign } from '@/types/room-designer';
import { MIN_ROOM_M, MAX_ROOM_M, MIN_HEIGHT_M, MAX_HEIGHT_M } from '@/features/room-designer/geometry';
import type { EditorAction } from '@/features/room-designer/reducer';
import { parseDecimal } from '@/features/room-designer/products';
import { Action } from './ShopSearch';
import { WALL_IDS, WALL_LABELS_PL } from '@/features/room-designer/walls';

type Props = { design: RoomDesign; dispatch: (a: EditorAction) => void };
export function OutlineFields({ design, dispatch }: Props) {
  const cut = design.shape === 'l' ? design.cutout : undefined;
  const recess = design.shape === 'niche' ? design.niche : undefined;
  const [corner, chooseCorner] = useState(cut?.corner ?? 'se');
  const [wall, chooseWall] = useState(recess?.wall ?? 'north');
  const along = wall === 'north' || wall === 'south' ? design.lengthM : design.widthM;
  const initial = cut
    ? [Math.min(cut.lengthM, design.lengthM - 0.8), Math.min(cut.widthM, design.widthM - 0.8)]
    : recess
      ? [
          Math.min(recess.widthM, along - 0.6),
          recess.depthM,
          Math.min(recess.offsetM, along - Math.min(recess.widthM, along - 0.6) - 0.2),
        ]
      : [];
  const [values, set] = useState(initial.map((n) => String(Math.round(n * 100) / 100).replace('.', ',')));
  if (!cut && !recess) return null;
  const a = parseDecimal(
    values[0],
    cut ? Math.min(0.6, design.lengthM - 0.8) : 0.5,
    cut ? design.lengthM - 0.8 + 1e-8 : along - 0.6 + 1e-8
  );
  const b = parseDecimal(
    values[1],
    cut ? Math.min(0.6, design.widthM - 0.8) : 0.35,
    cut ? design.widthM - 0.8 + 1e-8 : 1.2
  );
  const offset = recess && a ? parseDecimal(values[2], 0.2, along - a - 0.2 + 1e-8) : undefined;
  const labels = cut ? ['Długość', 'Szerokość'] : ['Szerokość', 'Głębokość', 'Odsunięcie'];
  return (
    <View style={{ gap: 8 }}>
      <Txt w="semibold" style={{ fontSize: 14, color: Colors.text }}>
        {cut ? 'Wycięcie narożnika' : 'Położenie wnęki'}
      </Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {cut
          ? (['nw', 'ne', 'sw', 'se'] as const).map((id, i) => (
              <Action
                key={id}
                active={corner === id}
                label={['Lewy górny', 'Prawy górny', 'Lewy dolny', 'Prawy dolny'][i]}
                press={() => chooseCorner(id)}
              />
            ))
          : WALL_IDS.map((id) => (
              <Action key={id} active={wall === id} label={WALL_LABELS_PL[id]} press={() => chooseWall(id)} />
            ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {labels.map((label, i) => (
          <View key={label} style={{ flex: 1, minWidth: 0, gap: 5 }}>
            <Txt style={{ fontSize: 12, color: Colors.textSecondary }}>{label} (m)</Txt>
            <TextInput
              testID={'outline-size-' + i}
              accessibilityLabel={label}
              style={{
                minWidth: 0,
                width: '100%',
                borderWidth: 1,
                borderColor: Colors.border,
                borderRadius: 10,
                paddingHorizontal: 9,
                minHeight: 42,
                color: Colors.text,
              }}
              keyboardType="decimal-pad"
              maxLength={6}
              value={values[i]}
              onChangeText={(v) => set(values.map((s, k) => (k === i ? v : s)))}
            />
          </View>
        ))}
      </View>
      {a && b && (cut || offset) ? (
        <Action
          active
          label="Zastosuj kształt"
          press={() =>
            dispatch(
              cut
                ? { type: 'setRoomShape', shape: 'l', cutout: { corner, lengthM: a, widthM: b } }
                : { type: 'setRoomShape', shape: 'niche', niche: { wall, widthM: a, depthM: b, offsetM: offset! } }
            )
          }
        />
      ) : (
        <Txt style={{ fontSize: 13, color: Colors.primaryDark }}>
          {cut
            ? 'Zostaw co najmniej 0,8 m po obu stronach wycięcia.'
            : 'Wpisz głębokość 0,35–1,2 m, szerokość min. 0,5 m i zostaw miejsce po obu stronach wnęki.'}
        </Txt>
      )}
      <Txt style={{ fontSize: 12, color: Colors.textSecondary }}>
        Drzwi i okna znajdują się na najdłuższym odcinku wybranej ściany.
      </Txt>
    </View>
  );
}

export function RoomFields({ design, dispatch }: { design: RoomDesign; dispatch: (a: EditorAction) => void }) {
  const [values, setValues] = useState(
    [design.lengthM, design.widthM, design.heightM].map((n) => n.toString().replace('.', ','))
  );
  const [name, setName] = useState(design.name);
  const [lengthM, widthM, heightM] = values.map((v, i) =>
    parseDecimal(v, i === 2 ? MIN_HEIGHT_M : MIN_ROOM_M, i === 2 ? MAX_HEIGHT_M : MAX_ROOM_M)
  );
  const style = {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: 9,
    minWidth: 0,
    minHeight: 42,
    color: Colors.text,
  };
  return (
    <View style={{ gap: 8 }}>
      <Txt w="semibold" style={{ fontSize: 15, color: Colors.text }}>
        Nazwa i wymiary
      </Txt>
      <TextInput
        value={name}
        onChangeText={setName}
        maxLength={70}
        accessibilityLabel="Nazwa pomieszczenia"
        style={style}
      />
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {['Długość', 'Szerokość', 'Wysokość'].map((label, i) => (
          <View key={label} style={{ flex: 1, minWidth: 0, gap: 5 }}>
            <Txt style={{ fontSize: 12, color: Colors.textSecondary }}>{label} (m)</Txt>
            <TextInput
              accessibilityLabel={label}
              testID={'room-size-' + i}
              style={{ ...style, width: '100%' }}
              keyboardType="decimal-pad"
              maxLength={6}
              value={values[i]}
              onChangeText={(v) => setValues(values.map((s, k) => (k === i ? v : s)))}
            />
          </View>
        ))}
      </View>
      {lengthM && widthM && heightM && name.trim() ? (
        (design.name !== name.trim() ||
          design.lengthM !== lengthM ||
          design.widthM !== widthM ||
          design.heightM !== heightM) && (
          <Action
            active
            label="Zastosuj zmiany"
            press={() => dispatch({ type: 'setDimensions', lengthM, widthM, heightM, name: name.trim() })}
          />
        )
      ) : (
        <Txt style={{ fontSize: 13, color: Colors.primaryDark }}>
          Podaj nazwę, boki od 1,2 do 20 m i wysokość od 2 do 5 m.
        </Txt>
      )}
    </View>
  );
}
