# Kontrola wydania i ograniczenie uprawnień — 11 grudnia 2026

## Project Summary

- Asystent Remontu / Google Play: Remont Asystent; `pl.asystentremontu.app`.
- Expo SDK 54 / React Native 0.81.5; Android target SDK 36 potwierdzony w APK17.
- Nowa konfiguracja wydania: 1.3.0, Android18 / iOS17. Zamrożony poprzednik: `34ad6bd`.
- Zakres: uprawnienia, nieużywana zależność oraz zgodny z działaniem opis prywatności. Ekrany i logika zakupów bez zmian.

## Critical Issues

### Permissions and APIs — nieużywane uprawnienia lokalizacji

APK17 zawierał ACCESS_FINE_LOCATION i ACCESS_COARSE_LOCATION. W kodzie aplikacji nie ma importu `expo-location`, wywołań pobierania pozycji ani prośby o dostęp do GPS. Wykonawcy i odbiór produktów używają ręcznie wpisanej miejscowości/kodu pocztowego. Google Play wskazuje nową deklarację lokalizacji z terminem 28 stycznia 2027.

Usunięto `expo-location` z zależności i wtyczek, jawne uprawnienia GPS z Androida oraz opis dostępu do lokalizacji z iOS. Android dodatkowo blokuje fine/coarse/background location w scalanym manifeście. Pozostałe wersje zależności w lockfile zachowano. Odczyt kodu pocztowego do dostawy nadal wymaga deklaracji przybliżonej lokalizacji; usunięcie GPS nie usuwa tej kategorii danych.

AAB17, które oczekiwało w kolejce, anulowano przed publikacją. Poprzednie APK17/IPA16 mają pełne funkcjonalne i wizualne QA, lecz nie zawierają tej poprawki uprawnień. Nowe paczki muszą przejść kontrolę rzeczywistych manifestów i ponowne natywne QA przed publikacją.

## Declarations Required in Play Console

Odczytano istniejący formularz w panelu właściwej aplikacji; nie zmieniono odpowiedzi. Jest aktualizowany 2 grudnia 2026 i obejmuje:

- Opcjonalne: e-mail i identyfikatory konta (funkcje / zarządzanie kontem), historia zakupów i inne informacje finansowe, zdjęcia, kod pocztowy i inne treści użytkowników (funkcje).
- Diagnostyka: funkcje, analityka, bezpieczeństwo.
- Udostępnianie kodu i treści koszyka sklepom do wyceny.
- Szyfrowanie podczas przesyłania, konta e-mail/hasło oraz publiczny adres usuwania: https://asystent-remontu-web-production.up.railway.app/usun-konto.

Potwierdzono w kodzie lokalne projekty, opcjonalne Firebase Authentication przez REST, wspólne panele na Railway, JPEG z systemowego pickera, OCR Tesseract na serwerze i zgłoszenia/ blokowanie kontaktów. Dokumenty panelu są zdjęciami, nie uploadem dowolnych plików. Jest usunięcie konta i danych chmurowych w `CloudPanel.tsx` / `cloud.ts` oraz instrukcja publiczna w `server/web-pages.cjs`. Nie wykonywano usunięcia rzeczywistego konta.

App Store nadal wymaga uzupełnienia App Privacy dla współpracy i OCR. Zgłoszenie iOS nie jest gotowe bez tego formularza.

## Warnings

- Google Play wskazuje optymalizację DEX starej wersji14 do lutego2027, zalecenia edge-to-edge i tabletów oraz nieużywaną ścieżkę alpha. Nie zmieniano tych niezależnych ustawień. Po wgraniu nowego AAB należy sprawdzić, które uwagi pozostają aktualne.
- Nie potwierdzono działania na fizycznych telefonach. Poprzednie testy wykonano na emulatorze Android API36/16KB i symulatorze iPhone14Plus/iOS26.5.
- Ten przegląd dotyczy aktualizacji uprawnień i zgodności deklaracji. Nie zastępuje nowego pełnego audytu bezpieczeństwa backendu ani oceny praw do zdjęć sprzedawców.

## Validation

- 692/692 testów mobile, TypeScript oraz 4/4 testy hosta WWW PASS po usunięciu zależności.
- Expo introspection: wszystkie trzy wpisy LOCATION mają `tools:node="remove"`, brak kluczy lokalizacji w wygenerowanym Info.plist.
- Lockfile zmienia wyłącznie trzy sekcje usuniętego `expo-location`; instalacja frozen-lockfile PASS.
- Kolejny wymagany etap: podpisane binaria i natywne QA, rzeczywiste manifesty, publikacja poprawionego tekstu prywatności wraz z kontrolą wyglądu.

## Checklist Summary

- [x] Framework, source i konfiguracja rozpoznane.
- [x] Aktualny wymóg target API36 sprawdzony w oficjalnej dokumentacji.
- [x] Broad media, SMS, all-files, query-all, background location nie występują w sprawdzonym APK17.
- [x] Konta i usuwanie danych oraz formularz Google Play zgodne z nowymi funkcjami.
- [x] Poprawiono nieużywane uprawnienia GPS w źródle.
- [ ] Nowe APK18/IPA17: manifest, testy natywne, wygląd.
- [ ] App Privacy Apple, ostateczne zgłoszenia i publikacja.

## Final Verdict

NEEDS FIXES / VERIFICATION: źródło poprawione; nie publikować starych paczek jako wersji bez GPS. Finalną gotowość potwierdzają dopiero nowe binaria i sklepowe formularze.

Źródła odczytane 11 grudnia 2026: [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469), [usuwanie kont](https://support.google.com/googleplay/android-developer/answer/13327111), [target API](https://developer.android.com/google/play/requirements/target-sdk). Szczegóły deklaracji i terminu lokalizacji odczytano bezpośrednio w Google Play Console dla tej aplikacji.
