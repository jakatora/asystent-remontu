import React, { useEffect, useState } from 'react';
import { Image, Linking, Platform, TextInput, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Txt } from '@/components/ui/Txt';
import { Colors } from '@/constants/colors';
import type { RoomDesign, RoomGood, RoomTile } from '@/types/room-designer';
import { packedResults, parseDecimal, searchShops, toGood, type Page } from '@/features/room-designer/products';
import { refreshCatalogProduct, pricingApiBaseUrl } from '@/features/pricing/pricingApi';
import { stores, type Store } from '@/features/room-designer/store-finishes';
import { isTileTitle, productTerms, searchTerms } from '@/features/room-designer/search';
import { FINISH_CATALOG } from '@/features/room-designer/finish-catalog';
import {
  parseCatalogRefreshIdentity,
  type CatalogRefreshOffer,
} from '../../../../lib/pricing-service/src/catalog-refresh';
import { canLookup, fetchProductFacts, type ProductFacts } from '@/features/room-designer/product-facts';
import { formatPln, formatPlDate } from '@/features/room-designer/room-cost';

export const endpoint =
  process.env.EXPO_PUBLIC_DESIGNER_URL ||
  (__DEV__ && Platform.OS === 'web'
    ? '/api/designer/products'
    : pricingApiBaseUrl
      ? pricingApiBaseUrl + '/designer/products'
      : '');
const direct = new Set(FINISH_CATALOG.map((p) => p.sourceUrl));
const small = { fontSize: 13, color: Colors.textSecondary };
const row = { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8, flexWrap: 'wrap' as const };
export function Action({
  label,
  press,
  active = false,
  id,
}: {
  label: string;
  press: () => void;
  active?: boolean;
  id?: string;
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      testID={id}
      onPress={press}
      style={{
        paddingHorizontal: 11,
        minHeight: 38,
        justifyContent: 'center',
        borderRadius: 10,
        backgroundColor: active ? Colors.primary : Colors.primaryBg,
      }}
    >
      <Txt w="semibold" style={{ fontSize: 13, color: active ? '#fff' : Colors.primary }}>
        {label}
      </Txt>
    </TouchableOpacity>
  );
}

export function Picture({ uri, fallback }: { uri?: string; fallback?: React.ReactNode }) {
  const [failed, setFailed] = useState<string>();
  if (!uri || uri === failed) return <>{fallback ?? <Feather name="package" size={30} color={Colors.textMuted} />}</>;
  return (
    <Image
      source={{ uri }}
      resizeMode="contain"
      style={{ width: 68, height: 68, borderRadius: 8 }}
      onError={() => setFailed(uri)}
    />
  );
}

function TileFields({
  good,
  facts,
  onTile,
  target,
}: {
  good: RoomGood;
  facts?: ProductFacts;
  onTile: (tile: RoomTile) => void;
  target: 'floor' | 'wall';
}) {
  const [values, set] = useState(() =>
    facts?.tile && facts.dimensions
      ? [facts.dimensions.widthCm, facts.dimensions.lengthCm, facts.tile.packM2].map((n) =>
          String(n).replace('.', ',')
        )
      : ['', '', '']
  );
  const [color, setColor] = useState(productTerms(good.name).includes('czarn') ? '#202124' : '#BBB5AE');
  const [error, setError] = useState(false);
  return (
    <View style={{ gap: 8 }}>
      <Txt style={small}>Sprawdź przeznaczenie płytki i wpisz dane z opakowania. Kolor na planie jest poglądowy.</Txt>
      <View style={row}>
        {['Szer. (cm)', 'Dł. (cm)', 'Paczka (m²)'].map((label, i) => (
          <View key={label} style={{ flex: 1, minWidth: 74, gap: 4 }}>
            <Txt style={{ ...small, fontSize: 12 }}>{label}</Txt>
            <TextInput
              testID={'tile-value-' + i}
              accessibilityLabel={label}
              value={values[i]}
              keyboardType="decimal-pad"
              maxLength={8}
              style={{ padding: 8, borderRadius: 8, borderWidth: 1, borderColor: Colors.border, color: Colors.text }}
              onChangeText={(v) => set(values.map((old, j) => (j === i ? v : old)))}
            />
          </View>
        ))}
      </View>
      <View style={row}>
        {['#202124', '#575B60', '#BBB5AE', '#F1EEEA', '#DBBF9B', '#936042', '#486A5D', '#4F657E'].map((c) => (
          <TouchableOpacity
            key={c}
            accessibilityLabel={'Kolor ' + c}
            onPress={() => setColor(c)}
            style={{
              backgroundColor: c,
              width: 30,
              height: 30,
              borderRadius: 15,
              borderWidth: color === c ? 3 : 1,
              borderColor: color === c ? Colors.primary : Colors.border,
            }}
          />
        ))}
      </View>
      {error && <Txt style={small}>Podaj wymiary od 1 do 400 cm i metraż od 0,001 do 100 m².</Txt>}
      <Action
        active
        label={target === 'floor' ? 'Zastosuj na podłodze' : 'Zastosuj na ścianie'}
        press={() => {
          const w = parseDecimal(values[0], 1, 400),
            h = parseDecimal(values[1], 1, 400),
            pack = parseDecimal(values[2], 0.001, 100);
          if (!w || !h || !pack || !good.url) {
            setError(true);
            return;
          }
          onTile({
            id: 'tile:' + good.id,
            name: good.name,
            url: good.url,
            image: good.image,
            color,
            widthCm: w,
            heightCm: h,
            packageM2: pack,
            ...(facts?.tile &&
            pack === facts.tile.packM2 &&
            w === facts.dimensions?.widthCm &&
            h === facts.dimensions?.lengthCm
              ? { packagePricePLN: facts.packagePLN, checkedOn: facts.checkedAt.slice(0, 10) }
              : {}),
          });
        }}
      />
    </View>
  );
}

interface Props {
  design: RoomDesign;
  onGood: (good: RoomGood) => void;
  onTile?: (tile: RoomTile) => void;
  chooseModel?: (good: RoomGood) => void;
  target: 'floor' | 'wall';
}
function toolIdentity(good: RoomGood) {
  if (good.kind !== 'tool' || !good.id.startsWith('tool:[')) return;
  try {
    const [identifier, category, packageSize, unit] = JSON.parse(good.id.slice(5));
    if (packageSize !== 1 || !['szt', 'szt.'].includes(unit)) return;
    return parseCatalogRefreshIdentity({
      ...(/^\d{13}$/.test(identifier) ? { ean: identifier } : { productId: identifier }),
      category,
      packageSize,
      unit,
    });
  } catch {
    return;
  }
}

export function GoodsCard({ good, design, onGood, onTile, target, chooseModel }: Props & { good: RoomGood }) {
  const [edit, setEdit] = useState(false);
  const identity = toolIdentity(good);
  const [details, setDetails] = useState<ProductFacts>();
  const canMeasure = !details?.tile || details.tile.appliesTo === 'both' || details.tile.appliesTo === target;
  const [offer, setOffer] = useState<CatalogRefreshOffer>();
  const [refresh, setRefresh] = useState('');
  const saved = design.goods?.find((g) => g.id === good.id);
  const number = saved?.quantity ?? 0;
  const fromShop: RoomGood | undefined =
    details && (details.piecePLN || details.packagePLN)
      ? {
          ...good,
          price: details.piecePLN ?? details.packagePLN,
          unit: details.packagePLN != null ? 'opak.' : 'szt.',
          store: 'Merkury Market · ' + formatPlDate(details.checkedAt.slice(0, 10)),
        }
      : offer
        ? {
            ...good,
            price: offer.priceGrosze / 100,
            url: offer.sourceUrl,
            store: offer.store + ' · ' + new Date(offer.checkedAt).toLocaleDateString('pl-PL'),
          }
        : undefined;
  const shown = saved ?? fromShop ?? good;
  const price = design.priceOverrides?.[good.id] ?? shown.price;
  const busy = refresh === 'Sprawdzam cenę…';
  const loadCard = async () => {
    if (busy || !good.url) return;
    setRefresh('Sprawdzam cenę…');
    try {
      const result = await fetchProductFacts(endpoint, good.url);
      setDetails(result);
      const old = saved?.price;
      const updated = result.piecePLN ?? result.packagePLN;
      const diff =
        old != null && updated != null && saved?.unit === (result.piecePLN ? 'szt.' : 'opak.')
          ? Math.round((updated - old) * 100)
          : 0;
      const message =
        updated == null
          ? 'Nie udało się potwierdzić ceny za sztukę lub opakowanie.'
          : saved
            ? 'Sklep podaje ' +
              formatPln(updated) +
              (result.piecePLN ? ' / szt.' : ' / opak.') +
              (diff ? (diff > 0 ? ' · drożej o ' : ' · taniej o ') + formatPln(Math.abs(diff) / 100) : '')
            : '';
      setRefresh(message);
      if (result.tile && onTile && !number) setEdit(true);
    } catch (e) {
      setRefresh(
        e instanceof Error && e.message === 'busy'
          ? 'Spróbuj ponownie za chwilę.'
          : 'Dane sklepu są teraz niedostępne.'
      );
    }
  };
  const check = async () => {
    if (!identity || busy) return;
    setRefresh('Sprawdzam cenę…');
    setOffer(undefined);
    try {
      const result = await refreshCatalogProduct(identity);
      const best = result.offers
        ?.filter((o) => result.refresh.confirmedOfferIds.includes(o.offerId))
        .sort((a, b) => a.priceGrosze - b.priceGrosze)[0];
      setOffer(best);
      setRefresh(best ? '' : 'Brak potwierdzonej oferty.');
    } catch {
      setRefresh('Nie udało się potwierdzić ceny. Spróbuj później.');
    }
  };
  const inUse = [
    design.floorMaterialId,
    design.wallMaterialId,
    ...Object.values(design.wallMaterialOverrides ?? {}),
  ].includes('tile:' + good.id);
  return (
    <View style={{ gap: 8, padding: 12, borderWidth: 1, borderColor: Colors.border, borderRadius: 12 }}>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <Picture uri={good.image} />
        <View style={{ flex: 1, gap: 4 }}>
          <Txt w="semibold" style={{ color: Colors.text, fontSize: 14 }}>
            {good.name}
          </Txt>
          <Txt style={small}>
            {shown.store ?? (good.kind === 'tool' ? 'Narzędzie' : 'Materiał')} ·{' '}
            {price == null ? 'Brak ceny' : formatPln(price) + ' / ' + shown.unit}
          </Txt>
        </View>
      </View>
      {refresh && <Txt style={small}>{refresh}</Txt>}
      {offer && (
        <Txt style={small}>
          {offer.store} · {formatPln(offer.priceGrosze / 100)}
          {offer.deltaGrosze
            ? ' · ' +
              (offer.deltaGrosze < 0 ? 'taniej o ' : 'drożej o ') +
              formatPln(Math.abs(offer.deltaGrosze) / 100)
            : ''}
        </Txt>
      )}
      <View style={row}>
        {!chooseModel && !busy && canLookup(good.url) && (
          <Action label="Sprawdź dane" press={() => void loadCard()} />
        )}
        {identity && !busy && <Action label="Sprawdź cenę" press={() => void check()} />}
        {fromShop &&
          number > 0 &&
          fromShop.unit === shown.unit &&
          design.priceOverrides?.[good.id] == null &&
          (saved?.price !== fromShop.price || saved?.store !== fromShop.store) && (
            <Action active label="Użyj ceny" press={() => onGood({ ...fromShop, quantity: number })} />
          )}
        {!chooseModel && number > 0 && (
          <>
            <Action label={number === 1 ? 'Usuń' : '−'} press={() => onGood({ ...shown, quantity: number - 1 })} />
            <Txt style={small}>
              {number} {shown.unit}
            </Txt>
          </>
        )}
        {chooseModel && <Action active label="Wybierz model" press={() => chooseModel(good)} />}
        {!chooseModel && !inUse && (
          <Action
            active
            label={number ? '+' : 'Do zakupów'}
            press={() => onGood({ ...shown, quantity: number + 1 })}
          />
        )}
        {inUse && (
          <Txt w="semibold" style={small}>
            W obmiarze
          </Txt>
        )}
        {onTile && !canMeasure && <Txt style={small}>Inne przeznaczenie płytki według sklepu.</Txt>}
        {onTile && canMeasure && !number && (
          <Action label={edit ? 'Anuluj' : 'Ustaw wymiary'} press={() => setEdit(!edit)} />
        )}
        {shown.url && <Action label="Sklep ↗" press={() => void Linking.openURL(shown.url!)} />}
      </View>
      {edit && canMeasure && onTile && !number && (
        <TileFields
          key={details?.checkedAt ?? 'manual'}
          good={good}
          facts={details}
          target={target}
          onTile={(tile) => {
            onTile(tile);
            setEdit(false);
          }}
        />
      )}
    </View>
  );
}

export function ShopSearch({ query, store, ...props }: Props & { query: string; store?: Store }) {
  const [page, setPage] = useState<Page>();
  const [after, setAfter] = useState(0);
  const [status, setStatus] = useState<'load' | 'ok'>('load');
  const [retry, setRetry] = useState(0);
  const [offline, setOffline] = useState(!endpoint);
  const [loaded, setLoaded] = useState<RoomGood[]>([]);
  useEffect(() => {
    if (query.length < 3) return;
    if (offline) {
      setPage(packedResults(query, store, after));
      setStatus('ok');
      return;
    }
    const controller = new AbortController();
    let live = true;
    setStatus('load');
    const timer = setTimeout(() => {
      searchShops(endpoint, query, controller.signal, store, after)
        .then((next) => {
          if (!live) return;
          setPage(next);
          setStatus('ok');
        })
        .catch(() => {
          if (live) {
            setLoaded([]);
            setAfter(0);
            setOffline(true);
          }
        });
    }, 320);
    const timeout = setTimeout(() => controller.abort(), 9000);
    return () => {
      live = false;
      clearTimeout(timer);
      clearTimeout(timeout);
      controller.abort();
    };
  }, [query, store, after, retry, offline]);
  if (query.length < 3) return null;
  if (status === 'load') return <Txt style={small}>Szukam w katalogach sklepów…</Txt>;
  if (!page) return null;
  if (!offline && store && !page.sources.some((s) => s.store === store))
    return <Txt style={small}>{stores[store]} · dostępne są tylko wybrane karty w aplikacji.</Txt>;
  const tilesOnly = searchTerms(query).some((term) =>
    ['plytka', 'glazura', 'gres', 'mozaika', 'terakota'].includes(term)
  );
  const items = page.items
    .filter((hit) => !props.chooseModel || !isTileTitle(hit.name))
    .filter((hit) => !props.onTile || (!direct.has(hit.url) && (!tilesOnly || isTileTitle(hit.name))))
    .map(toGood);
  const shown = Array.from(new Map([...loaded, ...items].map((good) => [good.id, good])).values());
  return (
    <View style={{ gap: 10 }}>
      <Txt w="semibold" style={{ fontSize: 15, color: Colors.text }}>
        Inne wyniki ze sklepów
      </Txt>
      {offline && (
        <View style={row}>
          <Txt style={small}>
            {props.chooseModel
              ? 'Katalog online niedostępny. Możesz wkleić link do produktu.'
              : 'Katalog online niedostępny. Szukam w zapisanych kartach płytek.'}
          </Txt>
          {!!endpoint && (
            <Action
              label="Połącz ponownie"
              press={() => {
                setLoaded([]);
                setAfter(0);
                setOffline(false);
                setRetry(retry + 1);
              }}
            />
          )}
        </View>
      )}
      <Txt style={small}>Wyniki według nazw. Dostępność i parametry wymagają potwierdzenia w sklepie.</Txt>
      {!shown.length && <Txt style={small}>Brak kolejnych wyników. Spróbuj krótszej nazwy.</Txt>}
      {shown.map((good) => (
        <GoodsCard key={good.id} {...props} good={good} onTile={isTileTitle(good.name) ? props.onTile : undefined} />
      ))}
      <View style={row}>
        {after > 0 && (
          <Action
            label="Początek listy"
            press={() => {
              setLoaded([]);
              setAfter(0);
            }}
          />
        )}
        {!!page.after && (
          <Action
            label="Pokaż więcej"
            press={() => {
              setLoaded(shown);
              setAfter(page.after!);
            }}
          />
        )}
      </View>
    </View>
  );
}
