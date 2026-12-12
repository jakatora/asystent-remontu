# Cena i dostępność z magazynu używanego do wysyłki — 2026-12-12

Podczas rzeczywistej kontroli dużego koszyka ogólny odczyt [wieszaka Rigips ES 60/75](https://sklep.sewera.pl/wieszak-es-6075-prosty-rigips-p13734), EAN 5905637101074, zwracał ofertę 1,38 zł i dostępność. Po wybraniu przypisanego magazynu Katowice karta pokazywała 0 sztuk. Checkout odrzucał produkt, lecz odświeżanie katalogu bez wybranego oddziału nadal potwierdzało ogólną ofertę. Pozostałe 19 kart z kontrolowanego koszyka w Katowicach zostało odczytanych poprawnie.

`readRetailSource` dla dziesięciu zatwierdzonych źródeł Sewery z `dispatchDepartment` wybiera teraz ten sam oddział co checkout. Każdy odczyt ma osobną anonimową sesję, limit czasu i żądań. Potwierdza odpowiedź na wybór magazynu i jednoznaczną etykietę oddziału na karcie. Błąd wyboru, zmieniona tożsamość lub zerowy stan nie uruchamiają odczytu ogólnej dostępności jako alternatywy. Nie złożono zamówienia ani nie przesłano danych klienta.

Dotychczasowe wycofywanie niedostępnych ofert działa również przy tym odczycie: stara dodatnia obserwacja nie wygrywa wyceny po potwierdzonym zerowym stanie. Nie zmieniono 401 źródeł katalogu, przypisanych magazynów, cen zapisanych w źródłach, EAN-ów, opakowań ani kodu aplikacji mobilnej. Źródła bez przypisanego oddziału zachowują dotychczasowe zachowanie; ich faktyczny magazyn nadal sprawdza checkout.

## Dowody i testy

- Pięć nowych testów obejmuje rzeczywistą kartę z zerowym stanem pomimo dodatniego JSON-LD, rozdzielenie równoległych sesji, błędne/niejednoznaczne etykiety, niedozwoloną zmianę magazynu oraz HTTP całego koszyka wycofujące wcześniejszą ofertę.
- 17/17 testów ukierunkowanych z dotychczasowymi scenariuszami CT17. Ich transport odtwarza istniejące nagranie wyboru oddziału i karty produktu; ceny, opakowania i wyceny dostawy pozostały bez zmian. Celowo niedostępny sklep w testach rodzin CT17 odmawia teraz już przy wyborze magazynu.
- Typy bibliotek, API i mobile poprawne. Świeży worktree wymagał najpierw wygenerowania istniejących deklaracji bibliotek, także `renovation-core`; nie zmieniano typów w celu ukrycia błędów.
- Rzeczywisty odczyt wszystkich dziesięciu źródeł zakończony 2026-12-12T01:35:15.960Z: dziewięć ofert potwierdzonych we właściwych magazynach, ES60/75 w Katowicach odrzucony jako niedostępny. To odczyt z lokalnego środowiska, oddzielny od testu wdrożonej usługi.
- Pierwsza pełna regresja: 764/768 PASS, cztery błędy dotyczyły starych zapisów transportu CT17 bez wyboru oddziału. Po ich aktualizacji i dodaniu testu HTTP: **769/769 API oraz 1080/1080 wspólnego backendu PASS**, bez pominięć. Pierwsze próby nowych testów poprawiono w zakresie pustego nagłówka Cookie oraz publicznej odpowiedzi nierozpoznanej pozycji; walidacja produkcyjna nie została osłabiona.

Dowody robocze: `G:/Projekty/asystent-remontu-keyboard-release-20261212/sewera-source-scope-gap.json`, `sewera-large-cards-diagnosis.json`, `sewera-branch-live-sources.json`, `sewera-branch-targeted-tests.log`. Oryginalna karta ma SHA-256 `1de1210cc820a628a9404793bf188509d2d77ed5cffe6d74c059d383b746a405`. W fixture zachowano oryginalny JSON-LD, element wyboru oddziału i główną kartę produktu, pomijając pozostałe fragmenty strony.

Wdrożenie i późniejsza kontrola wyglądu są odrębnymi etapami. Nie oznaczono tej poprawki jako opublikowanej przed ich zakończeniem. Poprzednia poprawka dokładniejszego porównywania dużych koszyków jest już wdrożona i ma zamknięty test Android48911473128.
