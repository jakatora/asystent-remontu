import React, { useMemo, useState } from 'react';
import { ScrollView, Switch, TextInput, TouchableOpacity, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useApp } from '@/context/AppContext';
import { useRoomDesigner } from '@/context/RoomDesignerContext';
import { useLanguage } from '@/context/LanguageContext';
import { Button } from '@/components/ui/Button';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';
import { parseDecimal } from '@/features/room-designer/products';
import { MIN_ROOM_M, MAX_ROOM_M, MIN_HEIGHT_M, MAX_HEIGHT_M } from '@/features/room-designer/geometry';
import { ROOM_TYPE_META } from '@/features/room-designer/catalog';
import type { DesignerRoomType } from '@/types/room-designer';
import type { TranslationKey } from '@/constants/translations';

const ROOM_TYPES: DesignerRoomType[] = [
  'salon',
  'sypialnia',
  'lazienka',
  'kuchnia',
  'przedpokoj',
  'biuro',
  'pokoj',
  'inne',
];

export default function NewDesignScreen() {
  const { t } = useLanguage();
  const { createDesign } = useRoomDesigner();
  const { projects } = useApp();
  const params = useLocalSearchParams<{ projectId?: string; roomType?: DesignerRoomType }>();
  const [projectId, setProjectId] = useState(params.projectId);
  const project = projects.find((entry) => entry.id === projectId);

  const inferredType: DesignerRoomType = useMemo(() => {
    if (params.roomType && ROOM_TYPES.includes(params.roomType)) return params.roomType;
    const name = (project?.roomName ?? '').toLowerCase();
    if (name.includes('kuch')) return 'kuchnia';
    if (name.includes('łaz') || name.includes('laz')) return 'lazienka';
    if (name.includes('syp')) return 'sypialnia';
    if (name.includes('przed') || name.includes('koryt')) return 'przedpokoj';
    if (name.includes('biur') || name.includes('gabin')) return 'biuro';
    if (name.includes('salon')) return 'salon';
    return 'salon';
  }, [project?.roomName, params.roomType]);

  const [roomType, setRoomType] = useState<DesignerRoomType>(inferredType);
  const meta = ROOM_TYPE_META[roomType];
  const [name, setName] = useState(project?.roomName || project?.name || '');
  const [lengthM, setLengthM] = useState(String(project?.roomLength ?? meta.defaultLengthM));
  const [widthM, setWidthM] = useState(String(project?.roomWidth ?? meta.defaultWidthM));
  const [heightM, setHeightM] = useState(String(project?.roomHeight ?? meta.defaultHeightM));
  const [starter, setStarter] = useState(true);
  const [shape, setShape] = useState<'rect' | 'l' | 'niche'>('rect');
  const [saving, setSaving] = useState(false);

  const applyType = (next: DesignerRoomType) => {
    setRoomType(next);
    if (!project?.roomLength) setLengthM(String(ROOM_TYPE_META[next].defaultLengthM));
    if (!project?.roomWidth) setWidthM(String(ROOM_TYPE_META[next].defaultWidthM));
    if (!project?.roomHeight) setHeightM(String(ROOM_TYPE_META[next].defaultHeightM));
  };

  const length = parseDecimal(lengthM, MIN_ROOM_M, MAX_ROOM_M);
  const width = parseDecimal(widthM, MIN_ROOM_M, MAX_ROOM_M);
  const height = parseDecimal(heightM, MIN_HEIGHT_M, MAX_HEIGHT_M);
  const [error, setError] = useState(false);
  const handleCreate = async () => {
    if (!length || !width || !height || saving) return;
    setError(false);
    setSaving(true);
    try {
      const design = await createDesign({
        name: name.trim() || ROOM_TYPE_META[roomType].labelPl,
        roomType,
        lengthM: length,
        widthM: width,
        heightM: height,
        projectId: project?.id,
        withStarterLayout: starter,
        shape,
      });
      router.replace({ pathname: '/designer/[id]', params: { id: design.id } });
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      style={{ flex: 1, backgroundColor: Colors.background }}
      contentContainerStyle={{ width: '100%', maxWidth: 720, alignSelf: 'center', padding: 20, gap: 16 }}
    >
      {projects.length > 0 && (
        <View style={{ gap: 7 }}>
          <Txt w="semibold" style={{ fontSize: 14, color: Colors.text }}>
            Połącz z remontem
          </Txt>
          <ScrollView horizontal contentContainerStyle={{ gap: 8 }}>
            {[undefined, ...projects].map((p) => (
              <TouchableOpacity
                key={p?.id ?? 'none'}
                style={{
                  padding: 10,
                  borderRadius: 10,
                  backgroundColor: projectId === p?.id ? Colors.primary : Colors.surface,
                }}
                onPress={() => {
                  setProjectId(p?.id);
                  if (p?.roomLength) setLengthM(String(p.roomLength));
                  if (p?.roomWidth) setWidthM(String(p.roomWidth));
                  if (p?.roomHeight) setHeightM(String(p.roomHeight));
                }}
              >
                <Txt style={{ fontSize: 13, color: projectId === p?.id ? 'white' : Colors.text }}>
                  {p?.name ?? 'Osobny projekt'}
                </Txt>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
      {project && (
        <View
          style={{
            backgroundColor: Colors.infoBg,
            borderRadius: 14,
            padding: 12,
            borderWidth: 1,
            borderColor: '#BFDBFE',
          }}
        >
          <Txt w="medium" style={{ fontSize: 13, color: Colors.info }}>
            {t('designer.create.fromProject')}
          </Txt>
          <Txt style={{ fontSize: 12, color: Colors.textSecondary, marginTop: 2 }}>{project.name}</Txt>
        </View>
      )}

      <Field
        label={t('designer.create.name')}
        value={name}
        onChangeText={setName}
        placeholder={t('designer.create.namePlaceholder')}
      />

      <Txt w="semibold" style={{ fontSize: 13, color: Colors.textSecondary }}>
        {t('designer.create.type')}
      </Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {ROOM_TYPES.map((type) => {
          const active = type === roomType;
          return (
            <TouchableOpacity
              key={type}
              onPress={() => applyType(type)}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 20,
                backgroundColor: active ? Colors.primary : Colors.surface,
                borderWidth: 1,
                borderColor: active ? Colors.primary : Colors.border,
              }}
            >
              <Txt w="medium" style={{ fontSize: 13, color: active ? '#fff' : Colors.text }}>
                {t(`designer.room.${type}` as TranslationKey)}
              </Txt>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Field
          label={t('designer.create.length')}
          value={lengthM}
          onChangeText={setLengthM}
          keyboardType="decimal-pad"
        />
        <Field label={t('designer.create.width')} value={widthM} onChangeText={setWidthM} keyboardType="decimal-pad" />
        <Field
          label={t('designer.create.height')}
          value={heightM}
          onChangeText={setHeightM}
          keyboardType="decimal-pad"
        />
      </View>

      <Txt w="semibold" style={{ fontSize: 13, color: Colors.textSecondary }}>
        Kształt pomieszczenia
      </Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {(
          [
            ['rect', 'Prostokąt'],
            ['l', 'Litera L'],
            ['niche', 'Wnęka'],
          ] as const
        ).map(([id, label]) => (
          <TouchableOpacity
            key={id}
            onPress={() => setShape(id)}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 20,
              backgroundColor: shape === id ? Colors.primary : Colors.surface,
              borderWidth: 1,
              borderColor: shape === id ? Colors.primary : Colors.border,
            }}
          >
            <Txt w="medium" style={{ fontSize: 13, color: shape === id ? '#fff' : Colors.text }}>
              {label}
            </Txt>
          </TouchableOpacity>
        ))}
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: Colors.surface,
          borderRadius: 14,
          padding: 14,
          borderWidth: 1,
          borderColor: Colors.border,
        }}
      >
        <Txt w="medium" style={{ fontSize: 14, color: Colors.text, flex: 1 }}>
          {t('designer.create.starter')}
        </Txt>
        <Switch testID="designer-starter" accessibilityLabel={t('designer.create.starter')} value={starter} onValueChange={setStarter} trackColor={{ true: Colors.primary }} />
      </View>

      {(!width || !length || !height) && (
        <Txt style={{ color: Colors.primaryDark, fontSize: 14 }}>
          Długość i szerokość od 1,2 do 20 m, wysokość od 2 do 5 m. Wpisz np. 2,6.
        </Txt>
      )}
      {error && (
        <Txt style={{ color: Colors.primaryDark, fontSize: 14 }}>Nie udało się zapisać pokoju. Spróbuj ponownie.</Txt>
      )}
      <Button
        disabled={!width || !length || !height}
        label={t('designer.create.submit')}
        onPress={handleCreate}
        loading={saving}
        fullWidth
        testID="designer-create-submit"
      />
    </ScrollView>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  keyboardType?: 'decimal-pad';
}) {
  return (
    <View style={{ flex: 1, gap: 6 }}>
      <Txt w="medium" style={{ fontSize: 12, color: Colors.textSecondary }}>
        {label}
      </Txt>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.textMuted}
        keyboardType={keyboardType}
        style={{
          backgroundColor: Colors.surface,
          borderWidth: 1,
          borderColor: Colors.border,
          borderRadius: 12,
          paddingHorizontal: 12,
          height: 46,
          minWidth: 0,
          width: '100%',
          color: Colors.text,
          fontFamily: 'Inter_400Regular',
        }}
      />
    </View>
  );
}
