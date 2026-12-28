import React from 'react';
import { View, TouchableOpacity, ScrollView, Image } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Txt } from '@/components/ui/Txt';
import { SummaryHero } from '@/components/ui/SummaryHero';
import { Colors } from '@/constants/colors';
import { Shadows } from '@/constants/design';
import { PHOTO_TYPE_LABELS, PHOTO_TYPE_COLORS, timeAgo } from '@/utils/format';
import type { ProjectPhoto, PhotoType } from '@/types/domain';
import { useLanguage } from '@/context/LanguageContext';

interface PhotosTabProps {
  photos: ProjectPhoto[];
  onAddPhotoMenu: (photoType: PhotoType) => void;
  onDeletePhoto: (photo: ProjectPhoto) => void;
}

export function PhotosTab({ photos, onAddPhotoMenu, onDeletePhoto }: PhotosTabProps) {
  const { t } = useLanguage();
  const beforeCount = photos.filter((p) => p.photoType === 'before').length;
  const duringCount = photos.filter((p) => p.photoType === 'during').length;
  const afterCount = photos.filter((p) => p.photoType === 'after').length;

  return (
    <View style={{ gap: 16, width: '100%', maxWidth: 920, alignSelf: 'center' }}>
      <View style={{ gap: 6 }}>
        <Txt w="bold" style={{ fontSize: 22, color: Colors.text, letterSpacing: -0.3 }}>
          {t('cmp.PhotosTab.title')}
        </Txt>
        <Txt style={{ fontSize: 14, color: Colors.textSecondary, lineHeight: 20 }}>
          {t('cmp.PhotosTab.subtitle')}
        </Txt>
      </View>

      <SummaryHero
        icon="camera"
        eyebrow={t('project.hero.photos.eyebrow')}
        title={photos.length > 0 ? t('project.hero.photos.count', { count: photos.length }) : t('project.hero.photos.emptyCount')}
        subtitle={t('cmp.PhotosTab.subtitle')}
        tone={photos.length > 0 ? 'primary' : 'info'}
        stats={[
          { label: PHOTO_TYPE_LABELS.before, value: String(beforeCount) },
          { label: PHOTO_TYPE_LABELS.during, value: String(duringCount) },
          { label: PHOTO_TYPE_LABELS.after, value: String(afterCount) },
        ]}
      />

      {(['before', 'during', 'after'] as PhotoType[]).map((type) => {
        const typePhotos = photos.filter((p) => p.photoType === type);
        const tc = PHOTO_TYPE_COLORS[type];
        return (
          <View
            key={type}
            style={{
              gap: 12,
              backgroundColor: Colors.surface,
              borderRadius: 18,
              borderWidth: 1,
              borderColor: Colors.border,
              padding: 14,
              ...Shadows.sm,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
                <View style={{ paddingHorizontal: 10, paddingVertical: 6, backgroundColor: tc.bg, borderRadius: 10 }}>
                  <Txt w="semibold" style={{ fontSize: 13, color: tc.color }}>
                    {PHOTO_TYPE_LABELS[type]}
                  </Txt>
                </View>
                <Txt style={{ fontSize: 13, color: Colors.textMuted }}>
                  ({typePhotos.length})
                </Txt>
              </View>
              <TouchableOpacity
                onPress={() => onAddPhotoMenu(type)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  minHeight: 44,
                  paddingHorizontal: 12,
                  backgroundColor: Colors.primaryBg,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: Colors.primaryLight,
                }}
              >
                <Feather name="plus" size={16} color={Colors.primary} />
                <Txt w="semibold" style={{ fontSize: 13, color: Colors.primary }}>{t('cmp.PhotosTab.add')}</Txt>
              </TouchableOpacity>
            </View>

            {typePhotos.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 10, paddingRight: 4 }}
              >
                {typePhotos.map((photo) => (
                  <TouchableOpacity
                    key={photo.id}
                    onLongPress={() => onDeletePhoto(photo)}
                    activeOpacity={0.9}
                  >
                    <Image
                      source={{ uri: photo.uri }}
                      style={{
                        width: 148,
                        height: 148,
                        borderRadius: 14,
                        backgroundColor: Colors.surfaceAlt,
                      }}
                      resizeMode="cover"
                    />
                    <Txt style={{ fontSize: 11, color: Colors.textMuted, marginTop: 6 }}>
                      {timeAgo(photo.createdAt)}
                    </Txt>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            ) : (
              <TouchableOpacity
                onPress={() => onAddPhotoMenu(type)}
                activeOpacity={0.85}
                style={{
                  backgroundColor: Colors.surfaceAlt,
                  borderRadius: 14,
                  paddingVertical: 22,
                  paddingHorizontal: 16,
                  alignItems: 'center',
                  gap: 8,
                  borderWidth: 1,
                  borderColor: Colors.border,
                  borderStyle: 'dashed',
                  minHeight: 120,
                  justifyContent: 'center',
                }}
              >
                <View
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 16,
                    backgroundColor: Colors.primaryBg,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Feather name="camera" size={22} color={Colors.primary} />
                </View>
                <Txt w="semibold" style={{ fontSize: 15, color: Colors.text }}>
                  {t('project.photos.emptyTitle')}
                </Txt>
                <Txt style={{ fontSize: 13, color: Colors.textSecondary, textAlign: 'center', lineHeight: 18 }}>
                  {t('project.photos.emptyBody', { type: PHOTO_TYPE_LABELS[type].toLowerCase() })}
                </Txt>
                <Txt w="semibold" style={{ fontSize: 13, color: Colors.primary, marginTop: 2 }}>
                  {t('project.photos.addCta')}
                </Txt>
              </TouchableOpacity>
            )}
          </View>
        );
      })}

      {photos.length > 0 && (
        <View
          style={{
            flexDirection: 'row',
            gap: 8,
            backgroundColor: Colors.infoBg,
            borderRadius: 12,
            padding: 12,
            alignItems: 'flex-start',
          }}
        >
          <Feather name="info" size={14} color={Colors.info} style={{ marginTop: 1 }} />
          <Txt style={{ flex: 1, fontSize: 12, color: '#1e40af', lineHeight: 17 }}>
            {t('cmp.PhotosTab.deleteHint')}
          </Txt>
        </View>
      )}
    </View>
  );
}
