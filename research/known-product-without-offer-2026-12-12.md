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

Wdrożenie i kontrola rzeczywistego interfejsu tej poprawki są jeszcze do wykonania. Osobno pozostaje wyjaśnienie komunikatu o wygaśnięciu widocznego w podsumowaniu częściowego koszyka; nie uznano samego zrzutu za dowód przyczyny.
