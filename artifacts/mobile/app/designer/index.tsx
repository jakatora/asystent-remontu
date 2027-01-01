import React, { useCallback } from 'react';
import { Alert, ScrollView, TouchableOpacity, View, Platform, useWindowDimensions } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useRoomDesigner } from '@/context/RoomDesignerContext';
import { useLanguage } from '@/context/LanguageContext';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';
import { computeRoomAreas } from '@/features/room-designer/geometry';
import { ROOM_TYPE_META } from '@/features/room-designer/catalog';
import Svg, { Rect } from 'react-native-svg';
import { ARRANGEMENT_TEMPLATES, createArrangement, type ArrangementTemplate } from '@/features/room-designer/templates';
import { countInstallations, formatInstallationSummary } from '@/features/room-designer/placement';
import { findVariantSiblings } from '@/features/room-designer/variants';
import { formatDatePL } from '@/shared/lib/date';
import type { TranslationKey } from '@/constants/translations';

export default function DesignerListScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const { t } = useLanguage();
  const { designs, refresh, removeDesign, duplicate, duplicateVariant, createFromArrangement } = useRoomDesigner();

  useFocusEffect(
    useCallback(() => {
      refresh().catch(() => undefined);
    }, [refresh])
  );

  const topPad = Platform.OS === 'web' ? 20 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom + 24;

  const handleDelete = (id: string, name: string) => {
    if (Platform.OS === 'web') {
      if (window.confirm(t('designer.list.deleteBody', { name }))) void removeDesign(id);
      return;
    }
    Alert.alert(t('designer.list.deleteTitle'), t('designer.list.deleteBody', { name }), [
      { text: t('designer.back'), style: 'cancel' },
      {
        text: t('designer.list.delete'),
        style: 'destructive',
        onPress: () => {
          removeDesign(id).catch(() => undefined);
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.background }}
      contentContainerStyle={{ padding: 20, paddingTop: topPad + 8, paddingBottom: bottomPad, alignItems: 'center' }}
    >
      <View style={{ width: '100%', maxWidth: 1080 }}>
        <TouchableOpacity
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          style={{
            alignSelf: 'flex-start',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingVertical: 10,
            marginBottom: 8,
          }}
        >
          <Feather name="arrow-left" size={18} color={Colors.primary} />
          <Txt w="semibold" style={{ color: Colors.primary, fontSize: 14 }}>
            Asystent Remontu
          </Txt>
        </TouchableOpacity>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
            gap: 12,
          }}
        >
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Txt w="bold" style={{ fontSize: 24, color: Colors.text }}>
              {t('designer.title')}
            </Txt>
            <Txt style={{ fontSize: 13, color: Colors.textSecondary, marginTop: 4 }}>{t('designer.subtitle')}</Txt>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/designer/new')}
            style={{
              width: 46,
              height: 46,
              borderRadius: 23,
              backgroundColor: Colors.primary,
              alignItems: 'center',
              justifyContent: 'center',
            }}
            accessibilityLabel={t('designer.new')}
            testID="designer-new-btn"
          >
            <Feather name="plus" size={22} color="#fff" />
          </TouchableOpacity>
        </View>

        {designs.length > 0 && (
          <TouchableOpacity accessibilityRole="button" testID="designer-orders" onPress={()=>router.push('/designer/orders')}
            style={{backgroundColor: Colors.primaryBg, borderRadius:14, padding:14, flexDirection:'row',alignItems:'center',gap:12,marginBottom:20}}>
            <Feather name="shopping-cart" size={22} color={Colors.primary}/>
            <View style={{flex:1,gap:3}}>
              <Txt w="semibold" style={{fontSize:16,color:Colors.primaryDark}}>Zakupy z pokoi</Txt>
              <Txt style={{fontSize:13,lineHeight:18,color:Colors.textSecondary}}>Połącz paczki, sprawdź dostawę i odhaczaj zakupy według sklepu.</Txt>
            </View>
            <Feather name="chevron-right" size={19} color={Colors.primary}/>
          </TouchableOpacity>
        )}
        <Txt w="bold" style={{ fontSize: 16, color: Colors.text, marginBottom: 10 }}>
          Co projektujesz?
        </Txt>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 22 }}>
          {(['lazienka', 'kuchnia', 'salon', 'pokoj', 'sypialnia', 'przedpokoj', 'biuro', 'inne'] as const).map(
            (roomType) => (
              <TouchableOpacity
                key={roomType}
                testID={'start-' + roomType}
                onPress={() => router.push({ pathname: '/designer/new', params: { roomType } })}
                style={{
                  padding: 12,
                  borderRadius: 12,
                  backgroundColor: Colors.surface,
                  borderWidth: 1,
                  borderColor: Colors.border,
                  flexBasis: wide ? '23%' : '46%',
                  flexGrow: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Txt w="semibold" style={{ fontSize: 14, color: Colors.text, flex: 1 }}>
                  {t(('designer.room.' + roomType) as TranslationKey)}
                </Txt>
                <Feather name="chevron-right" size={16} color={Colors.primary} />
              </TouchableOpacity>
            )
          )}
        </View>
        <Txt w="bold" style={{ fontSize: 16, color: Colors.text, marginBottom: 4 }}>
          {t('designer.templates.title')}
        </Txt>
        <Txt style={{ fontSize: 12, color: Colors.textSecondary, marginBottom: 10 }}>
          {t('designer.templates.subtitle')}
        </Txt>
        {wide ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingBottom: 16 }}>
            {ARRANGEMENT_TEMPLATES.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                width="23.5%"
                onPress={() => {
                  createFromArrangement(template.id)
                    .then((design) => router.push({ pathname: '/designer/[id]', params: { id: design.id } }))
                    .catch(() => undefined);
                }}
              />
            ))}
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 10, paddingBottom: 16, paddingRight: 24 }}
          >
            {ARRANGEMENT_TEMPLATES.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                width={196}
                onPress={() => {
                  createFromArrangement(template.id)
                    .then((design) => router.push({ pathname: '/designer/[id]', params: { id: design.id } }))
                    .catch(() => undefined);
                }}
              />
            ))}
          </ScrollView>
        )}

        {designs.length === 0 ? (
          <View
            style={{
              backgroundColor: Colors.surface,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: Colors.border,
              padding: 18,
              gap: 10,
            }}
          >
            <Txt w="bold" style={{ fontSize: 16, color: Colors.text }}>
              {t('designer.empty.title')}
            </Txt>
            <Txt style={{ fontSize: 13, color: Colors.textSecondary, lineHeight: 19 }}>
              {t('designer.empty.description')}
            </Txt>
            <TouchableOpacity
              onPress={() => router.push('/designer/new')}
              style={{
                alignSelf: 'flex-start',
                backgroundColor: Colors.primary,
                borderRadius: 12,
                paddingHorizontal: 14,
                paddingVertical: 10,
              }}
            >
              <Txt w="semibold" style={{ fontSize: 13, color: '#fff' }}>
                {t('designer.empty.cta')}
              </Txt>
            </TouchableOpacity>
          </View>
        ) : (
          designs.map((design) => {
            const areas = computeRoomAreas(design);
            const typeKey = `designer.room.${design.roomType}` as TranslationKey;
            return (
              <View
                key={design.id}
                style={{
                  backgroundColor: Colors.surface,
                  borderRadius: 16,
                  borderWidth: 1,
                  borderColor: Colors.border,
                  padding: 14,
                  marginBottom: 12,
                }}
              >
                <TouchableOpacity
                  onPress={() => router.push({ pathname: '/designer/[id]', params: { id: design.id } })}
                  accessibilityLabel={`${t('designer.list.open')} ${design.name}`}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <View
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 12,
                        backgroundColor: design.floorColor,
                        borderWidth: 1,
                        borderColor: Colors.border,
                      }}
                    />
                    <View style={{ flex: 1 }}>
                      <Txt w="bold" style={{ fontSize: 16, color: Colors.text }}>
                        {design.name}
                      </Txt>
                      <Txt style={{ fontSize: 12, color: Colors.textSecondary, marginTop: 2 }}>
                        {t(typeKey)} · {design.lengthM} × {design.widthM} m · {areas.floorM2} m²
                        {design.variantLabel ? ` · Wariant ${design.variantLabel}` : ''}
                      </Txt>
                      <Txt style={{ fontSize: 11, color: Colors.textMuted, marginTop: 2 }}>
                        {formatInstallationSummary(countInstallations(design.items))}
                      </Txt>
                      <Txt style={{ fontSize: 11, color: Colors.textMuted, marginTop: 2 }}>
                        {t('designer.list.updated', { date: formatDatePL(design.updatedAt) })}
                      </Txt>
                    </View>
                    <Feather name="chevron-right" size={18} color={Colors.textMuted} />
                  </View>
                </TouchableOpacity>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                  <TouchableOpacity
                    onPress={() =>
                      duplicate(design.id).then(
                        (copy) => copy && router.push({ pathname: '/designer/[id]', params: { id: copy.id } })
                      )
                    }
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      borderRadius: 10,
                      backgroundColor: Colors.surfaceAlt,
                    }}
                  >
                    <Txt w="medium" style={{ fontSize: 12, color: Colors.text }}>
                      {t('designer.list.duplicate')}
                    </Txt>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() =>
                      duplicateVariant(design.id).then((variant) => {
                        if (!variant) return;
                        router.push({ pathname: '/designer/compare', params: { a: design.id, b: variant.id } });
                      })
                    }
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      borderRadius: 10,
                      backgroundColor: Colors.primaryBg,
                    }}
                  >
                    <Txt w="medium" style={{ fontSize: 12, color: Colors.primaryDark }}>
                      {t('designer.list.variant')}
                    </Txt>
                  </TouchableOpacity>
                  {findVariantSiblings(designs, design).length > 1 && (
                    <TouchableOpacity
                      onPress={() => {
                        const other = findVariantSiblings(designs, design).find((entry) => entry.id !== design.id);
                        if (other)
                          router.push({ pathname: '/designer/compare', params: { a: design.id, b: other.id } });
                      }}
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 8,
                        borderRadius: 10,
                        backgroundColor: Colors.surfaceAlt,
                      }}
                    >
                      <Txt w="medium" style={{ fontSize: 12, color: Colors.text }}>
                        {t('designer.list.compare')}
                      </Txt>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    onPress={() => handleDelete(design.id, design.name)}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      borderRadius: 10,
                      backgroundColor: Colors.dangerBg,
                    }}
                  >
                    <Txt w="medium" style={{ fontSize: 12, color: Colors.danger }}>
                      {t('designer.list.delete')}
                    </Txt>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

function TemplateCard({
  template,
  width,
  onPress,
}: {
  template: ArrangementTemplate;
  width: number | `${number}%`;
  onPress: () => void;
}) {
  const room = React.useMemo(() => createArrangement(template.id), [template.id]);
  return (
    <TouchableOpacity
      testID={`template-${template.id}`}
      onPress={onPress}
      style={{
        width,
        flexGrow: 1,
        backgroundColor: Colors.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: Colors.border,
        padding: 12,
      }}
    >
      <View style={{ padding: 8, backgroundColor: Colors.background, borderRadius: 10, marginBottom: 10 }}>
        <Svg height={100} width="100%" viewBox={[-0.06, -0.06, room.lengthM + 0.12, room.widthM + 0.12].join(' ')}>
          <Rect
            width={room.lengthM}
            height={room.widthM}
            fill={template.floorColor}
            stroke={Colors.textSecondary}
            strokeWidth={0.06}
          />
          {room.items
            .filter((item) => item.widthM > 0.15 && item.depthM > 0.15)
            .map((item) => (
              <Rect
                key={item.id}
                x={item.x - item.widthM / 2}
                y={item.y - item.depthM / 2}
                width={item.widthM}
                height={item.depthM}
                rx={0.06}
                fill={item.color}
                stroke={Colors.textSecondary}
                strokeWidth={0.024}
                transform={'rotate(' + item.rotationDeg + ' ' + item.x + ' ' + item.y + ')'}
              />
            ))}
        </Svg>
      </View>
      <Txt w="bold" style={{ fontSize: 14, color: Colors.text }}>
        {template.namePl}
      </Txt>
      <Txt style={{ fontSize: 12, color: Colors.textSecondary, marginTop: 3, lineHeight: 16 }}>
        {template.subtitlePl}
      </Txt>
    </TouchableOpacity>
  );
}
