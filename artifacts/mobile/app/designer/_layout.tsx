import { Stack } from 'expo-router';
import { Colors } from '@/constants/colors';
import { useLanguage } from '@/context/LanguageContext';

export default function DesignerLayout() {
  const { t } = useLanguage();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background },
        headerTintColor: Colors.text,
        headerShadowVisible: false,
        headerBackTitle: t('designer.back'),
      }}
    >
      <Stack.Screen name="index" options={{ title: t('designer.title'), headerShown: false }} />
      <Stack.Screen name="orders" options={{ title: 'Zakupy z pokoi' }} />
      <Stack.Screen name="new" options={{ title: t('designer.create.title'), presentation: 'modal' }} />
      <Stack.Screen name="[id]" options={{ title: t('designer.title') }} />
      <Stack.Screen name="compare" options={{ title: t('designer.variant.title') }} />
    </Stack>
  );
}
