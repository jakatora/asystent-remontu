import React, { useEffect, useCallback, useMemo, useRef, useState } from 'react';
import { AppState, View, TextInput } from 'react-native';
import { useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Txt } from '@/components/ui/Txt';
import { Colors as C } from '@/constants/colors';
import {
  DELIVERY_POSTCODE_KEY,
  parseSharedPostcode,
  serializeSharedPostcode,
} from '@/features/pricing/deliveryPostcode';
import {
  localZone,
  postcodeAreas,
  zoneLabel,
  tariffChecked,
  tariffValid,
} from '@/features/room-designer/designer-delivery';
import type { BedQuote } from '@/features/room-designer/bed-products';
import { formatPln, formatPlDate } from '@/features/room-designer/room-cost';
import { Action } from './ShopSearch';
let writes = Promise.resolve();
// A room editor may keep its own delivery form mounted under a price modal.
// Keep the postcode in sync without resetting another panel's shipping mode.
const addressListeners = new Set<(zip: string, area?: string) => void>();
export function useDestination() {
  const [postcode, setCode] = useState('');
  const [area, select] = useState<string>();
  const [error, warn] = useState(false);
  const [now, tick] = useState(Date.now);
  const [enabled, enable] = useState<boolean>();
  const seq = useRef(0);
  const receive = useCallback((zip: string, choice?: string) => {
    seq.current++;
    setCode(zip);
    select(choice);
    warn(false);
  }, []);
  useFocusEffect(
    useCallback(() => {
      let active = true;
      const id = ++seq.current;
      addressListeners.add(receive);
      writes
        .then(() => AsyncStorage.getItem(DELIVERY_POSTCODE_KEY))
        .then((raw) => {
          if (!active || id !== seq.current) return;
          const zip = parseSharedPostcode(raw) ?? '';
          setCode(zip);
          const z = zip && raw ? JSON.parse(raw).area : undefined;
          select(typeof z === 'string' && postcodeAreas(zip).includes(z) ? z : undefined);
        })
        .catch(() => {
          if (active && id === seq.current) warn(true);
        });
      return () => {
        active = false;
        addressListeners.delete(receive);
      };
    }, [receive])
  );
  useEffect(() => {
    const update = () => tick(Date.now());
    const sub = AppState.addEventListener('change', update);
    const timer = setInterval(update, 60000);
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, []);
  function persist(zip: string, choice?: string) {
    const id = ++seq.current;
    setCode(zip);
    select(choice);
    for (const listener of addressListeners) if (listener !== receive) listener(zip, choice);
    const data = serializeSharedPostcode(postcodeAreas(zip).length ? zip : undefined)!;
    const raw = choice ? JSON.stringify({ ...JSON.parse(data), area: choice }) : data;
    writes = writes
      .then(() => AsyncStorage.setItem(DELIVERY_POSTCODE_KEY, raw))
      .then(() => {
        if (seq.current === id) warn(false);
      })
      .catch(() => {
        if (seq.current === id) warn(true);
      });
  }
  const edit = (text: string) => {
    const d = text.replace(/\D/g, '').slice(0, 5);
    persist(d.slice(0, 2) + (d.length > 2 ? '-' + d.slice(2) : ''));
  };
  const zones = postcodeAreas(postcode),
    zone = localZone(postcode, area);
  const active = enabled ?? !!postcode;
  const destination = useMemo(
    () => (active && zone ? { postcode, area, now } : undefined),
    [postcode, area, now, active, zone]
  );
  return {
    postcode,
    area,
    error,
    edit,
    zones,
    zone,
    active,
    enable,
    destination,
    choose: (z: string) => persist(postcode, z),
  };
}
export type DestinationForm = ReturnType<typeof useDestination>;
const small = { fontSize: 13, lineHeight: 18, color: C.textSecondary };
const wrap = {
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  flexWrap: 'wrap' as const,
  gap: 8,
};
export function DeliveryOptions({
  form,
  prefix = 'kit',
  hideMode = false,
}: {
  form: DestinationForm;
  prefix?: string;
  hideMode?: boolean;
}) {
  const { active, enable, postcode, edit, zone, zones, choose, error, destination } = form;
  return (
    <View style={{ gap: 9, padding: 12, borderRadius: 14, backgroundColor: C.primaryBg }}>
      {!hideMode && (
        <View style={wrap}>
          <Action id={prefix + '-ship'} label="Z dostawą" active={active} press={() => enable(true)} />
          <Action id={prefix + '-no-ship'} label="Bez dostawy" active={!active} press={() => enable(false)} />
        </View>
      )}
      {active && (
        <>
          <View style={wrap}>
            <TextInput
              testID={prefix + '-zip'}
              accessibilityLabel="Kod pocztowy dostawy"
              value={postcode}
              placeholder="00-000"
              placeholderTextColor={C.textMuted}
              onChangeText={edit}
              maxLength={6}
              keyboardType="number-pad"
              style={{
                width: 100,
                minHeight: 46,
                backgroundColor: C.surface,
                color: C.text,
                fontSize: 17,
                padding: 10,
                borderRadius: 10,
                borderColor: C.border,
                borderWidth: 1,
              }}
            />
            <Txt style={{ ...small, flex: 1, color: C.text }}>
              {zone
                ? zone === 'inne'
                  ? 'Dostawa krajowa'
                  : zoneLabel(zone)
                : postcode.length < 6
                  ? 'Kod pocztowy dostawy'
                  : zones.length
                    ? 'Wybierz miejscowość'
                    : 'Nie rozpoznano kodu'}
            </Txt>
          </View>
          {zones.length > 1 && (
            <View style={wrap}>
              {zones.map((z) => (
                <Action
                  key={z}
                  id={prefix + '-area-' + z}
                  label={zoneLabel(z, true)}
                  active={zone === z}
                  press={() => choose(z)}
                />
              ))}
            </View>
          )}
          <Txt style={small}>
            {!destination
              ? 'Do czasu wyboru miejsca pokazujemy ceny produktów.'
              : !tariffValid(destination.now)
                ? 'Cennik dostawy wymaga aktualizacji.'
                : prefix === 'basket'
                  ? (zone === 'inne' ? '' : 'Taryfa lokalna z ' + formatPlDate(tariffChecked) + '. ') +
                    'Dostawa bez wniesienia.'
                  : zone === 'inne'
                    ? 'W zakupach przeliczymy dostawę bez wniesienia dla całego zamówienia.'
                    : 'Taryfa lokalna z ' +
                      formatPlDate(tariffChecked) +
                      '. W zakupach przeliczymy dostawę bez wniesienia dla całego zamówienia.'}
          </Txt>
          {error && <Txt style={small}>Nie udało się zapamiętać kodu na urządzeniu.</Txt>}
        </>
      )}
    </View>
  );
}
export { PriceChange } from './ShopSearch';
export function DeliverySummary({
  quote,
  details = false,
  linesOnly = false,
}: {
  quote?: Pick<BedQuote, 'destination' | 'parcels' | 'shipping' | 'deliveredTotal'>;
  details?: boolean;
  linesOnly?: boolean;
}) {
  if (!quote?.destination) return null;
  return (
    <View style={{ gap: 4 }}>
      {details &&
        quote.parcels?.map(({ label, fee }) => (
          <Txt key={label} style={small}>
            {label} ·{' '}
            {fee.grosze == null
              ? 'dostawa do potwierdzenia'
              : (fee.reason === 'bulky'
                  ? 'kurier wielkogabarytowy'
                  : fee.freeOfferAt || fee.reason === 'free'
                    ? 'dostawa wg oferty'
                    : fee.reason === 'courier'
                      ? 'kurier'
                      : 'transport sklepu') +
                ' ' +
                formatPln(fee.grosze / 100).replace(' ', '\u00a0')}
          </Txt>
        ))}
      {!linesOnly && (
        <Txt
          testID={details ? 'kit-delivery-total' : undefined}
          style={{ ...small, color: quote.shipping == null ? C.textSecondary : C.primaryDark }}
          w="semibold"
        >
          {quote.shipping == null
            ? 'Koszt dostawy do potwierdzenia'
            : details
              ? 'Z dostawą · ' + formatPln(quote.deliveredTotal!)
              : quote.shipping === 0
                ? 'Dostawa bez opłaty'
                : 'W tym dostawa ' + formatPln(quote.shipping)}
        </Txt>
      )}
    </View>
  );
}
