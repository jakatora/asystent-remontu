# Przywrócenie potwierdzonych ofert TopBoden

2026-12-11: produkcyjny monitoring pokazywał 0/10 aktualnych ofert TopBoden i błąd `product_photo_not_confirmed`. Kontrola strony oraz publicznego API wykazała dwie zmiany: główna karta korzysta ze zdjęć `https://pim.decora.pl`, a JSON-LD stosuje dokładną nazwę katalogową zamiast SEO. API nadal zwraca względne ścieżki zdjęć.

Źródła:
- https://topboden.pl/podklad-pod-panele/arbiton-optima-thermo-aquastop-podklady-pod-panele-laminowane
- https://api.topboden.pl/api/product/by-uuid/72ace8a7-643a-4f87-a517-e98e05d476c0
- https://pim.decora.pl/media/cache/gallery/photos/webp/5905167881811_P_02.webp
- https://topboden.pl/dostawa-i-platnosc

Dopuszczono drugi, potwierdzony host zdjęć bez danych logowania w URL oraz dokładną nazwę katalogową w JSON-LD. Kontrola UUID, EAN, jednostki, opakowania, marki, stanu, zwykłej ceny brutto i zgodności obu źródeł pozostaje aktywna. Zdjęcie zwracane jest z głównej karty sklepu. Nie dodano domyślnej dostępności ani ceny historycznej.

16 testów integracji TopBoden PASS, w tym 4 nowe regresje na zanonimizowanych publicznych danych aktualnej karty. Odmowa dla obcej domeny, HTTP, danych logowania, innego EAN, ceny promocyjnej z kodem, EUR, innej nazwy i opakowania. TypeScript API i mobile PASS. Faktyczny odczyt 10/10 źródeł poprawny. Przykład kontroli: Optima Thermo 10 m², 15500 gr + 3999 gr kuriera według krajowej taryfy sklepu. Nie jest to wycena indywidualna dla adresu ani gwarancja najniższej ceny całego rynku.

Pełne `pnpm --filter @workspace/api-server test` nie jest zielone: występują istniejące problemy CJS/ESM, ścieżek fixture i starych oczekiwań. Kontrola Betterial oraz delivery-routes na niezmienionej gałęzi c2a24fb odtworzyła te same błędy. Nie oznaczać całego tego zestawu jako PASS. Do uporządkowania w osobnym zadaniu; nie rozluźniać zasad cen, aby dopasować stare oczekiwania testów.

Artefakty i odczyty: G:/Projekty/asystent-remontu-native-20261211/topboden-live.json, topboden-card.json, pricing-health.json, runtime-diff.json, baseline-api-failures.log. Wszystkie 392 definicje źródeł w wygenerowanym runtime porównano po ID z wdrożonym runtime — identyczne. Pozostałe różnice to formatowanie katalogu i eksport istniejącej funkcji readiness.
