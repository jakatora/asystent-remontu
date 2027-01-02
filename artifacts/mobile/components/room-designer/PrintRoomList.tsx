import React, { useRef, useState } from 'react';
import { Platform, Share, TouchableOpacity, View } from 'react-native';
import * as Print from 'expo-print';
import { Feather } from '@expo/vector-icons';
import { Txt } from '@/components/ui/Txt';
import { Colors as C } from '@/constants/colors';
import { printShoppingOnly, shopListText } from '@/features/room-designer/estimate-print';
import type { RoomCostEstimate } from '@/features/room-designer/room-cost';

// A shopping sheet must also work in 2D and without a WebGL snapshot.
export function PrintRoomList({ cost, name }: { cost: RoomCostEstimate; name: string }) {
  const running = useRef(false);
  const [busy, setBusy] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [notice, setNotice] = useState('');
  const web = Platform.OS === 'web';
  async function print() {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setFallback(false);
    setNotice('');
    let tab: Window | null = null;
    try {
      const html = printShoppingOnly(cost, name);
      if (web) {
        tab = window.open('', '_blank');
        if (!tab) throw new Error('popup');
        tab.opener = null;
        tab.document.write(html);
        tab.document.close();
      } else {
        await Print.printAsync({ html });
      }
    } catch {
      tab?.close();
      setFallback(true);
      setNotice(
        web
          ? 'Nie udało się otworzyć wydruku. Zezwól na nowe okno lub skopiuj listę.'
          : 'Nie otwarto wydruku. Możesz udostępnić listę jako tekst.'
      );
    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  async function send() {
    try {
      const message = shopListText(cost, name);
      if (web) {
        await navigator.clipboard.writeText(message);
        setNotice('Skopiowano listę tego pokoju.');
      } else await Share.share({ title: 'Lista do sklepu', message });
    } catch {
      setNotice('Nie udało się udostępnić listy. Spróbuj ponownie.');
    }
  }
  if (!cost.lines.some((l) => l.category !== 'robocizna' && !l.owned && l.quantity > 0)) return null;
  return (
    <View style={{ gap: 6 }}>
      <TouchableOpacity
        testID="room-list-print"
        accessibilityRole="button"
        disabled={busy}
        onPress={() => void print()}
        style={{
          flexDirection: 'row',
          gap: 10,
          alignItems: 'center',
          paddingHorizontal: 12,
          paddingVertical: 10,
          borderRadius: 10,
          backgroundColor: C.surfaceAlt,
        }}
      >
        <Feather name="printer" size={18} color={C.primaryDark} />
        <View style={{ flex: 1, gap: 2 }}>
          <Txt w="semibold" style={{ fontSize: 14, lineHeight: 19, color: C.primaryDark }}>
            {busy ? 'Przygotowuję listę…' : 'Drukuj listę do sklepu'}
          </Txt>
          <Txt style={{ fontSize: 13, lineHeight: 18, color: C.textSecondary }}>
            Ten pokój · bez dostawy i robocizny
          </Txt>
        </View>
      </TouchableOpacity>
      {!!notice && (
        <Txt accessibilityLiveRegion="polite" style={{ fontSize: 13, lineHeight: 19, color: C.text }}>
          {notice}
        </Txt>
      )}
      {fallback && (
        <TouchableOpacity
          testID="room-list-text"
          accessibilityRole="button"
          onPress={() => void send()}
          style={{ minHeight: 44, justifyContent: 'center' }}
        >
          <Txt w="semibold" style={{ color: C.primaryDark, fontSize: 14 }}>
            {web ? 'Kopiuj listę tego pokoju' : 'Udostępnij listę tego pokoju'}
          </Txt>
        </TouchableOpacity>
      )}
    </View>
  );
}
