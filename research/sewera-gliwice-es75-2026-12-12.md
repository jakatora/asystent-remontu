# Dodatkowy magazyn dla wieszaka ES 60/75 — 2026-12-12

Poprawne wycofanie oferty ES 60/75 z Katowic ujawniło brak porównywania dostępnego towaru z innego magazynu tego samego sklepu. Odczyty natywnych kart w osobnych anonimowych sesjach: Katowice i Sosnowiec bez towaru; Gliwice i Tarnowskie Góry z ceną 1,38 zł/szt. Nie użyto ogólnego JSON-LD sklepu jako dowodu stanu konkretnego oddziału.

Dodano osobną ofertę `sewera-rigips-hanger-es6075-gliwice`, EAN 5905637101074, jedna sztuka, wysyłka z Gliwic (id 3). Dotychczasowy identyfikator i historia Katowic pozostają bez zmian. Osobny identyfikator pozwala zachować różne stany, historię cen i podział dostaw. Nie dodano na tym etapie Tarnowskich Gór bez sprawdzenia ich koszyka.

Źródło: https://sklep.sewera.pl/wieszak-es-6075-prosty-rigips-p13734

Oryginalna karta Gliwic SHA-256 59251aa3e77ec7a5d38c5dc7d53e7b06c093e556376501f5d6942b215a814fef. Fixture zachowuje oryginalny JSON-LD, oznaczenie magazynu i główny element produktu, bez cookies i danych klienta.

Bezpośredni checkout publicznego sklepu 2026-12-12T02:28:31–36Z potwierdził: 1 szt. do 00-001 = 1,38 zł materiałów +19,90 zł dostawy =21,28 zł; 29 szt. do 30-001 =40,02 zł materiałów +38,90 zł dostawy =78,92 zł. To dwa historyczne odczyty konkretnych koszyków, nie stałe taryfy. Nie wysłano zamówienia ani danych klienta. Potwierdzenie wdrożonej usługi i rzeczywistego UI pozostaje osobnym etapem.

Trzy nowe testy obejmują dokładną tożsamość/magazyn, równoległe izolowane sesje tego samego URL oraz HTTP koszyka używające dostępnego oddziału przy wycofaniu Katowic. Ostatni test celowo nie potwierdza dostawy i wymaga best=null. Dwa wcześniejsze testy braku ofert rozszerzono o kontrolowany brak także w nowym oddziale; nie zmieniono kryteriów pełnej kwoty, historii ani ważności.

Dowody robocze: `G:/Projekty/asystent-remontu-live-clock-release-20261212/alternate-sewera-branches.json`, `gliwice-live.json`, `gliwice-targeted-first.log`. Pełna regresja i wdrożenie w toku. Mobile i źródło przygotowywanych buildów Android21/iOS20 nie są zmieniane przez tę poprawkę backendu.

## Odbiór wdrożenia — 2026-12-12

Zmiana ukończona i dostępna na backendzie produkcyjnym. Źródło aplikacji `30c97968f1fc15238bb63dd0e4e987694c53c14b`, backend `106aa04aef158bc3230e50fac2484f03492630bc`. Railway `0c3ce9dd-2611-460a-95f0-7199379da21e` zakończony SUCCESS. API 776/776, backend 1080/1080, typy API/mobile PASS. Kopia bazy przed wdrożeniem: `backup-2026-12-12T02-35-39-600Z.db.enc`, 99 295 260 bajtów.

Odczyty produkcyjne o 02:37:52 UTC: pojedynczy ES75 z Gliwic 21,28 zł, 29 sztuk 78,92 zł; zestaw ES75 z Gliwic i ES125 z Sosnowca 42,93 zł, z dwoma osobnymi transportami po 19,90 zł. Niedostępne Katowice nie wracają do rankingu. To wyniki konkretnych koszyków w chwili testu, a nie obietnica stałych cen.

Pełny odbiór Androida `48922105372` PASS 16/16 oraz trzy weryfikacje kopii danych. Testowany podpisany APK 1.3.0 (21), źródło `7f27e8e30a18e31d541ee3274daeededc3e4280c`, SHA-256 `224c1a1da1abdbf68804bb64b0cc85cacc904174a5923c0a8d49d9927cd0b61a`. Nowe dane serwera działają bez nowej zmiany interfejsu. Obejrzano rzeczywiste ekrany 41–43: zdjęcie i EAN produktu, 1,38 zł + 19,90 zł = 21,28 zł, oznaczenie wysyłki z Gliwic. Android 36, emulator 1080×2400, strony pamięci 16 KB; nie test na fizycznym telefonie.

Dowody: `gliwice-production.json`, `android-qa-result.json` i `android-visual-review.json` w katalogu powyżej. Pierwszy pełny przebieg zatrzymał się na błędnym założeniu testu BAT (najtańsza cena materiałów należała do innego sklepu); zachowany jako `android-attempt1`. Powtórka jawnie wybierała BAT, zachowując wszystkie kontrole cen i dostaw. Nie pominięto nieudanego wyniku ani kontroli katalogu Gliwic.
