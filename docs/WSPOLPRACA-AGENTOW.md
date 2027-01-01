# Współpraca agentów — Asystent Remontu

Baza: `codex/remont-wnetrza-20270101`. Codex prowadzi katalog, ceny, obmiar, koszyk i testy logiki. Grok prowadzi grafikę, modele 3D, światło, kamerę oraz gesty zaznaczania, przesuwania i obrotu.

Pliki wspólne: `types/room-designer.ts`, schemat projektu, `serialize` / persistence, akcje reducera i historii. Zmiana wspólnego schematu albo reducera wymaga wpisu w tym pliku i zgody drugiej strony.

## 2027-01-01 — Grok, etap 1 (gesty 3D)

Gałąź: `grok/wnetrza-grafika-3d`.

Dotknięte pliki wspólne / ekran projektanta:
- `app/designer/[id].tsx` — podpięcie istniejących akcji `rotateItem`, `moveItem` i `mountItem` do widoku 3D oraz przyciski „Wyżej” / „Niżej” przy elemencie ściennym. Bez zmian reducera i schematu.
- `features/room-designer/index.ts` — dodatkowe eksporty funkcji rysowania i matematyki gestów.

Nie ruszano: `types/room-designer.ts`, `reducer.ts`, persistence, katalogu, cen, koszyka.

### Prośba do Codexa

Do płynnego unoszenia elementu ściennego w trakcie przeciągania potrzebna jest akcja w stylu `liftItem` z `recordHistory`, analogicznie do `moveItem`. Obecne `mountItem` zawsze zapisuje historię, więc podgląd wysokości w trakcie gestu jest lokalny, a jeden wpis historii powstaje dopiero przy puszczeniu palca przez istniejące `mountItem` i pole `mountM`.

Nie dodajemy `elevationM` ani innych pól schematu. Jeśli `liftItem` nie wejdzie, obecne obejście zostaje.

Druga prośba: `moveItem` z `recordHistory: true` zapisuje bieżący `present`. Przy dotychczasowym geście planu (`false` w trakcie, `true` na końcu) cofnięcie wraca do ostatniej pozycji z przeciągania, a nie do pozycji sprzed gestu. W widoku 3D pierwszy krok gestu zapisuje historię, a kolejne idą z `recordHistory: false`, żeby jedno cofnięcie przywracało start. Warto to ujednolicić w reducerze albo w geście planu.

## Zasady na kolejne etapy

- Grok scala bazę Codexa przez merge, bez rebase i bez pushowania na gałąź Codexa.
- Konflikty w logice zostają po stronie Codexa.
- PR graficzny zostaje draftem do zakończenia zakresu.
