import React from 'react';
import { Linking, Modal, ScrollView, TouchableOpacity, View } from 'react-native';
import type { RoomDesign, WallId } from '@/types/room-designer';
import { Txt } from '@/components/ui/Txt';
import { Colors as C } from '@/constants/colors';
import type { FinishProduct } from '@/features/room-designer/finish-catalog';
import {
  linerioInstructions,
  linerioLimit,
  linerioWall,
  remainingWalls,
} from '@/features/room-designer/linerio-placement';
import { WALL_LABELS_PL } from '@/features/room-designer/walls';
import { Action } from './ShopSearch';
import { FinishPhoto } from './FinishPhoto';

const small = { color: C.text, fontSize: 13, lineHeight: 19 };
const warning = '#854D0E';
type Side = { design: RoomDesign; wall: WallId | 'all' };

export function BathroomPanelGuide({ design, wall, chooseWall }: Side & { chooseWall: () => void }) {
  const { block, basin } = linerioWall(design, wall);
  const other = block ? remainingWalls(design) : '';
  return (
    <View
      testID="bathroom-panels"
      style={{ padding: 11, gap: 5, borderRadius: 12, backgroundColor: block ? '#FFF7ED' : '#F1F5F9' }}
    >
      <Txt w="semibold" style={{ ...small, color: block ? warning : C.text }}>
        {block ?? linerioLimit}
      </Txt>
      {block ? (
        <>
          <Txt style={small}>
            {linerioLimit}
            {other ? ' Sprawdź ściany · ' + other + '.' : ' Przy tym układzie wybierz np. płytki.'}
          </Txt>
          {!!other && (
            <View style={{ alignItems: 'flex-start' }}>
              <Action id="panel-choose-wall" label="Wróć do wyboru ściany" press={chooseWall} />
            </View>
          )}
        </>
      ) : basin ? (
        <Txt style={small}>W pobliżu jest {basin}. Sprawdź, czy woda nie zachlapie paneli.</Txt>
      ) : null}
    </View>
  );
}

export function ConfirmBathroomPanel({
  design,
  wall,
  product,
  close,
  accept,
}: Side & {
  product: FinishProduct;
  close: () => void;
  accept: () => void;
}) {
  const { basin, block } = linerioWall(design, wall);
  return (
    <Modal transparent visible animationType="fade" onRequestClose={close}>
      <View
        style={{
          flex: 1,
          paddingHorizontal: 14,
          paddingVertical: 32,
          backgroundColor: 'rgba(15,23,42,0.5)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          testID="panel-check"
          style={{
            width: '100%',
            maxWidth: 422,
            maxHeight: '100%',
            backgroundColor: C.surface,
            borderRadius: 18,
            padding: 16,
            gap: 12,
          }}
        >
          <Txt w="bold" style={{ fontSize: 18, lineHeight: 23, color: C.text }}>
            Czy ściana pozostaje sucha?
          </Txt>
          <ScrollView contentContainerStyle={{ gap: 10 }} style={{ flexShrink: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <FinishPhoto product={product} />
              <View style={{ flex: 1, gap: 4 }}>
                {wall !== 'all' && (
                  <Txt w="semibold" style={{ ...small, color: C.primaryDark }}>
                    Łazienka · {WALL_LABELS_PL[wall]}
                  </Txt>
                )}
                <Txt w="semibold" style={small}>
                  {product.namePl}
                </Txt>
              </View>
            </View>
            <Txt style={{ ...small, fontSize: 14, lineHeight: 20 }}>
              Lamele Linerio można stosować w wilgotnym pomieszczeniu, ale woda nie może na nie padać.
            </Txt>
            <View style={{ padding: 10, borderRadius: 10, backgroundColor: '#FFF7ED' }}>
              <Txt style={{ ...small, color: warning }}>
                {block ??
                  (basin
                    ? 'W pobliżu jest ' +
                      basin +
                      '. Jeśli ściana jest zachlapywana, wybierz inne wykończenie.'
                    : 'Sprawdź całą ścianę, także narożniki. Jeśli docierają tam krople wody, wybierz inne wykończenie.')}
              </Txt>
            </View>
            <TouchableOpacity
              accessibilityRole="link"
              testID="panel-instructions"
              style={{ minHeight: 40, justifyContent: 'center' }}
              onPress={() => void Linking.openURL(linerioInstructions)}
            >
              <Txt w="semibold" style={{ ...small, color: C.primaryDark }}>
                Instrukcja VOX · PDF ↗
              </Txt>
            </TouchableOpacity>
          </ScrollView>
          <View style={{ gap: 4 }}>
            {!block && (
              <TouchableOpacity
                accessibilityRole="button"
                testID="panel-confirm"
                style={{
                  backgroundColor: C.primaryDark,
                  borderRadius: 12,
                  minHeight: 46,
                  padding: 10,
                  justifyContent: 'center',
                }}
                onPress={accept}
              >
                <Txt
                  w="semibold"
                  style={{ color: '#FFFFFF', fontSize: 14, lineHeight: 20, textAlign: 'center' }}
                >
                  Tak, zastosuj na tej ścianie
                </Txt>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              accessibilityRole="button"
              testID="panel-cancel"
              style={{ minHeight: 42, justifyContent: 'center' }}
              onPress={close}
            >
              <Txt w="semibold" style={{ color: C.text, fontSize: 14, textAlign: 'center' }}>
                Wróć bez zmian
              </Txt>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
