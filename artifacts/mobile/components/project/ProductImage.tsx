import React, { useState } from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { useLanguage } from '@/context/LanguageContext';

export function ProductImage({ uri, uris, name, size = 64 }: { uri?: string; uris?: readonly string[]; name: string; size?: number }) {
  const { t } = useLanguage();
  const [failedUris, setFailedUris] = useState<string[]>([]);
  const photo = [uri, ...(uris ?? [])].find(value => value && !failedUris.includes(value));
  return (
    <View style={{ width: size, height: size, flexShrink: 0, borderRadius: 12, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      {photo ? (
        <Image key={photo} source={{ uri: photo }} style={{ width: size - 8, height: size - 8 }} contentFit="contain" cachePolicy="memory-disk" accessibilityLabel={t('upgrade.product.photo', { name })} onError={() => setFailedUris(previous => previous.includes(photo) ? previous : [...previous, photo])} />
      ) : <Feather name="package" size={26} color={Colors.textSecondary} />}
    </View>
  );
}
