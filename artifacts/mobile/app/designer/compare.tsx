import React, { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useRoomDesigner } from '@/context/RoomDesignerContext';
import { useLanguage } from '@/context/LanguageContext';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';
import { compareDesign } from '@/features/room-designer/variants';
import { formatInstallationSummary } from '@/features/room-designer/placement';
import { FLOOR_FINISHES, WALL_FINISHES } from '@/features/room-designer/presets';
import type { RoomDesign } from '@/types/room-designer';

export default function DesignerCompareScreen() {
  const { a, b } = useLocalSearchParams<{ a?: string; b?: string }>();
  const { t } = useLanguage();
  const { getDesign } = useRoomDesigner();
  const [left, setLeft] = useState<RoomDesign | null>(null);
  const [right, setRight] = useState<RoomDesign | null>(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([a ? getDesign(a) : Promise.resolve(null), b ? getDesign(b) : Promise.resolve(null)]).then(
      ([first, second]) => {
        if (!mounted) return;
        setLeft(first);
        setRight(second);
      }
    );
    return () => {
      mounted = false;
    };
  }, [a, b, getDesign]);

  const leftCmp = left ? compareDesign(left) : null;
  const rightCmp = right ? compareDesign(right) : null;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.background }}
      contentContainerStyle={{ padding: 16, gap: 12 }}
    >
      <Stack.Screen options={{ title: t('designer.variant.title') }} />
      {!left || !right || !leftCmp || !rightCmp ? (
        <Txt style={{ fontSize: 14, color: Colors.textSecondary }}>{t('designer.variant.missing')}</Txt>
      ) : (
        <>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <VariantHeader design={left} />
            <VariantHeader design={right} />
          </View>
          <CompareRow
            label={t('designer.variant.area')}
            left={`${leftCmp.floorM2} m²`}
            right={`${rightCmp.floorM2} m²`}
          />
          <CompareRow
            label={t('designer.variant.walls')}
            left={`${leftCmp.netWallM2} m²`}
            right={`${rightCmp.netWallM2} m²`}
          />
          <CompareRow
            label={t('designer.variant.items')}
            left={`${leftCmp.itemCount}`}
            right={`${rightCmp.itemCount}`}
          />
          <CompareRow
            label={t('designer.variant.furniture')}
            left={`${leftCmp.furnitureCount}`}
            right={`${rightCmp.furnitureCount}`}
          />
          <CompareRow
            label={t('designer.variant.finish')}
            left={`${finishLabel(WALL_FINISHES, leftCmp.wallFinish)} · ${finishLabel(FLOOR_FINISHES, leftCmp.floorFinish)}`}
            right={`${finishLabel(WALL_FINISHES, rightCmp.wallFinish)} · ${finishLabel(FLOOR_FINISHES, rightCmp.floorFinish)}`}
          />
          <View
            style={{
              backgroundColor: Colors.surface,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: Colors.border,
              padding: 12,
              gap: 8,
            }}
          >
            <Txt w="semibold" style={{ fontSize: 12, color: Colors.textMuted }}>
              Paleta: ściana · podłoga
            </Txt>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Swatch color={leftCmp.wallColor} floor={leftCmp.floorColor} />
              <Swatch color={rightCmp.wallColor} floor={rightCmp.floorColor} />
            </View>
          </View>
          <CompareRow
            label={t('designer.variant.paint')}
            left={`${leftCmp.paintLiters} l`}
            right={`${rightCmp.paintLiters} l`}
          />
          <CompareRow
            label={t('designer.variant.flooring')}
            left={`${leftCmp.flooringM2} m²`}
            right={`${rightCmp.flooringM2} m²`}
          />
          <CompareRow
            label={t('designer.variant.install')}
            left={formatInstallationSummary(leftCmp.installations)}
            right={formatInstallationSummary(rightCmp.installations)}
          />
        </>
      )}
    </ScrollView>
  );
}

function finishLabel(list: readonly { id: string; labelPl: string }[], id: string): string {
  if (id === 'paint') return 'Farba';
  return list.find((entry) => entry.id === id)?.labelPl ?? id;
}

function VariantHeader({ design }: { design: RoomDesign }) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: Colors.surface,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: Colors.border,
        padding: 12,
      }}
    >
      <Txt w="bold" style={{ fontSize: 14, color: Colors.text }} numberOfLines={2}>
        {design.name}
      </Txt>
      <Txt style={{ fontSize: 12, color: Colors.textSecondary, marginTop: 4 }}>
        {design.lengthM} × {design.widthM} m
      </Txt>
    </View>
  );
}

function CompareRow({ label, left, right }: { label: string; left: string; right: string }) {
  return (
    <View
      style={{
        backgroundColor: Colors.surface,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: Colors.border,
        padding: 12,
        gap: 8,
      }}
    >
      <Txt w="semibold" style={{ fontSize: 12, color: Colors.textMuted }}>
        {label}
      </Txt>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Txt w="semibold" style={{ flex: 1, fontSize: 13, color: Colors.text }}>
          {left}
        </Txt>
        <Txt w="semibold" style={{ flex: 1, fontSize: 13, color: Colors.text }}>
          {right}
        </Txt>
      </View>
    </View>
  );
}

function Swatch({ color, floor }: { color: string; floor: string }) {
  return (
    <View style={{ flex: 1, flexDirection: 'row', gap: 8 }}>
      <View
        style={{
          flex: 1,
          height: 28,
          borderRadius: 8,
          backgroundColor: color,
          borderWidth: 1,
          borderColor: Colors.border,
        }}
      />
      <View
        style={{
          flex: 1,
          height: 28,
          borderRadius: 8,
          backgroundColor: floor,
          borderWidth: 1,
          borderColor: Colors.border,
        }}
      />
    </View>
  );
}
