import type { RoomGood } from '@/types/room-designer';

export type DeviceKind = 'outlet' | 'light-switch';
export function isDevice(kind: string): kind is DeviceKind {
  return kind === 'outlet' || kind === 'light-switch';
}

// A matching word anywhere in a name is not enough. Keep plates, adapters,
// furniture sockets and protection devices in shopping, outside the wall plan.
export function deviceKind(name: string): DeviceKind | undefined {
  const s = name
    .toLowerCase()
    .replace(/ł/g, 'l')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  if (
    /\b(silow|meblow|antenow|przenosn|podblatow|nablatow|internetow|komputerow|telefoniczn|glosnikow|przedluz|przemyslow|zabudow|wtyczk|adapter|zaluzj|instalacyjn[ey] nad|nadpradow|roznicow|biegow|samochod|przekaznik|puszka|beben|przewodow|elektryczn[aey] rozdziel|koncow|kran|scisk|rusztowan|rur[ay]|mosiezn|hydraul|ogrodow|na szyn|mobiln|zwisaj|rozdziel|kanalow|rtv|sat\b|rj\d|400 ?v|12 ?v|24 ?v)/.test(
      s
    )
  )
    return;
  if (
    /^(?:inteligentne )?gniazd(?:o|ko) (?:hermetyczne|pojedyncze|podwojne|potrojne|podtynkowe|natynkowe|elektryczne|bryzgoszczelne|usb|2p|z uziemieniem|bez uziemienia|z klapka|230 ?v|simon|do wersji ip44|wtykowe)\b/.test(
      s
    )
  )
    return 'outlet';
  if (
    /^(?:inteligentny )?(?:w|wy)?lacznik (?:podswietlany )?(?:swiatl[oa]|oswietlenia|jednobiegunowy|schodowy|swiecznikowy|krzyzowy|hermetyczny|podtynkowy|natynkowy|pojedynczy|podwojny)\b/.test(
      s
    )
  )
    return 'light-switch';
}
export function deviceFor(g: RoomGood) {
  if (g.url && g.unit === 'szt.' && g.kind === 'material' && g.id.startsWith('store:'))
    return deviceKind(g.name);
}
export function deviceAliases(name: string) {
  const k = deviceKind(name);
  return k === 'outlet'
    ? 'gniazdo gniazdko gniazda'
    : k === 'light-switch'
      ? 'łącznik włącznik wyłącznik włączniki światła'
      : '';
}
