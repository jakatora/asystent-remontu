# Rozpoznany produkt bez aktualnej oferty

## Problem potwierdzony 2026-12-12

Produkcyjny koszyk dla wieszaka Rigips ES60/75 EAN5905637101074 poprawnie wykluczał niedostępny towar, ale zwracał `reason: no-product`. Android20 pokazywał „Nie znaleziono produktu w katalogu”, choć użytkownik właśnie wybrał ten produkt z katalogu, a serwer miał jego wcześniejszy zweryfikowany odczyt. Dowód: `sewera-branch-production-unavailable-private.json` oraz ekran błędu kroku029 z Android QA48914450362 w `G:/Projekty/asystent-remontu-keyboard-release-20261212`.

## Zmiana

Katalog zachowuje tożsamość produktów z zaakceptowanych obserwacji. Wycofanie oferty lub wygaśnięcie jej ważności usuwa wyłącznie ofertę. Koszyk zwraca `no-offer`; istniejący klient pokazuje właściwy komunikat o braku oferty. Metadane źródła z aktywną ofertą nadal mają pierwszeństwo, także gdy ten sam artykuł ma różne rozmiary opakowań. Nieznany produkt nadal zwraca `no-product`.

Historia, oryginalny czas odczytu i cena pozostają bez zmian. Brakujące pozycje nie są doliczane do sumy; `best` pozostaje null. Nie dodano żadnych cen, źródeł, zdjęć ani zmian klienta. Potwierdzanie dostępności i wycen dostawy pozostaje obowiązkowe.

## Dowody lokalne

- Przed zmianą dwa testy HTTP odtwarzały błędne `no-product`; przypadek naprawdę nieznanego materiału przechodził. Zachowano `known-product-red-tests.log`.
- Test HTTP z rzeczywistą kartą zerowego stanu Sewery sprawdza poprawny komunikat, brak pełnej kwoty, brak żądań dostawy, zachowanie historii oraz odtworzenie cache po restarcie.
- Test wygaśnięcia ceny nie pozwala wykorzystać poprzedniej kwoty. Osobny przypadek sprawdza pierwszeństwo aktywnego 50-paku Matiw nad wygasłym pojedynczym arkuszem tego samego artykułu; jego ceny są syntetycznymi danymi testowymi, nie ofertą sklepu.
- API773/773, backend1080/1080, bez pominięć. Typy bibliotek/API/mobile PASS. Logi `known-product-api-tests.log`, `known-product-backend-tests.log`, `known-product-types.log`.

Osobno pozostaje wyjaśnienie komunikatu o wygaśnięciu widocznego w podsumowaniu częściowego koszyka; nie uznano samego zrzutu za dowód przyczyny.

## Wdrożenie i kontrola Android — 2026-12-12

Source d74212cd0667007516f89fdc48769b15878aa059 i backend ded9119f57a4d6e0108b09f6cfa3df8fdd0eab16 PUSHED. Railwayf0c04f7c-5928-44f0-9cb0-8529b793f9ec SUCCESS, backup backup-2026-12-12T01-59-53-803Z.db.enc 99 295 260B. BundleSHA76d0cfe1d6688daab98e347b7f71c5cafe05a639e8e4e9ad743992eafcdb6162.

Produkcja02:01:13UTC: trzy rzeczywiste HTTP przypadki unavailable/available/mixed PASS. Niedostępny ES75 ma no-offer,1brak,bestnull. ES125 miał1,75zł materiałów+19,90zł transportu z Sosnowca=21,65zł, wycena terminowa. Wspólny koszyk nadal1brak,bestnull. Nie podmieniono braku produktu na darmową ofertę ani nie zmieniono dat/historycznej ceny. To zapis odczytów, nie stały cennik.

[Android QA48917362484](https://github.com/jakatora/asystent-remontu/actions/runs/48917362484) SUCCESS2/2; trzy rzeczywiste ekrany obejrzane. Ten sam APK1.3.0(20), SHA53a4e9ef02f7e13c1d303c6ab04d6720caf9efc3709e1e27dc99306fbe5a39d7, Android36/16KB, bez przebudowania. Obejrzano trzy rzeczywiste ekrany Android 36/16KB z podpisanego APK20: katalog bez potwierdzonej oferty, ostrzeżenie o brakującej pozycji oraz kartę Brak dostępnej oferty. Zdjęcie, nazwa, EAN i potrzebna ilość są widoczne. Tekst i przyciski czytelne, bez nakładania. Zrzuty przedstawiają różne pozycje przewinięcia, nie przycięty układ. Brak produktu nie jest doliczany jako zero. Nie pokazano pełnej ceny niepełnego zestawu. Test v2 dotyczy jednej niedostępnej pozycji; dostępną oraz mieszaną sprawdzono osobno przez produkcyjne HTTP. Test na emulatorze, nie fizycznym telefonie. Dowody known-product-production.json, known-product-native-v2-result.json i known-product-native-v2-visual.json.

Kontrola funkcji purchaseSummary na trzech zapisanych odpowiedziach oraz nowym HTTP z domyślnymi opcjami UI zwróciła partial/complete/partial/partial z prawidłową ważnością. Nie rozluźniono warunków ważności cen. Przyczyna komunikatu o wygaśnięciu została później odtworzona w rzeczywistym kodzie po kompilacji Expo: React Compiler zapamiętuje Date.now(), co może oznaczyć nową odpowiedź jako wygasłą przed kolejnym tyknięciem zegara. Osobna poprawka dwóch komponentów jest w toku; test skompilowanego kodu przed zmianą 0/2, po zmianie 2/2. Nie jest to jeszcze potwierdzenie nowego builda natywnego. Pierwsza próba Android48916550887 zakończyła się błędem testu odświeżania po przesunięciu układu; artefakt i wynik FAIL zachowane. V2 zawężono do nowego zachowania no-offer.

Nowe pakiety sklepowe Android20/iOS19 i przygotowany nowy build WWW pozostają nieopublikowane; App Privacy czeka na zwrot przeglądarki po logowaniu. Cel dalszego rozwoju pozostaje aktywny.
