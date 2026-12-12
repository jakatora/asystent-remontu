# Pusty budżet remontu — 2026-12-12

Status: implementacja i regresja gotowe, odbiór natywny i wizualny oczekuje.
Nie wdrożono i nie dodano do zamrożonych buildów Android21/iOS20.

## Potwierdzony problem

Na rzeczywistym zrzucie iOS20 `20-panel-overview.png` panel bez wydatków
i zakupów pokazuje „Przewidywany koszt: 0,00 zł”. Brak danych nie jest
potwierdzeniem zerowego kosztu remontu. Ten sam stan występuje w zestawieniu
wydatków. Zrzuty są w proofroot
`G:/Projekty/asystent-remontu-live-clock-release-20261212/sim-qa`.

## Zmiana

Wspólny silnik zwraca dodatkowe `hasBudgetEntries`, bez zmiany kwot,
kompletności wyceny, rezerwy lub salda. Sam limit i rezerwa nie są wpisem
kosztu. Wydatek lub zamówienie za jawne zero pozostaje wpisem. Archiwizacja
nie usuwa wpisów z budżetu; zapłacone kwoty anulowanych wydatków także pozostają.
Sama anulowana pozycja bez płatności nie tworzy prognozy.

Panel i zestawienie wydatków pokazują „Nie ma jeszcze kosztów” oraz wskazówkę.
Na przeglądzie właściciel lub edytor ma przycisk „Dodaj pierwszy wydatek”.
Tryb offline i zapis w toku blokują go, a czytelnik nie dostaje przycisku edycji.
Ustalony limit i niezerowa rezerwa pozostają widoczne jako ustawienia.
Istniejąca prezentacja pełnych/niepełnych kosztów nie zmienia się po dodaniu danych.

## Weryfikacja

- Pięć nowych regresji: RED0/5 przed zmianą, GREEN5/5 po zmianie.
- Z dotychczasowym silnikiem budżetu:16/16, pełne mobile700/700, brakskip.
- Typy bibliotek współdzielonych i mobile PASS.
- Nie zmieniono zależności, identyfikatorów prac, migracji ani numerów buildów.
- Przygotowano natywne scenariusze Android/iOS: pusty widok, zwykłe dodanie
  wydatku0zł, widoczne podsumowanie0zł; jeszcze niewykonane.
- Wymagany rzeczywisty render obu stanów przed uznaniem za ukończone.

Zastosowano UI/UX Pro Max (`ux: empty state no financial data`, istniejące
kolory i przyciski aplikacji) oraz Money Path Review: obliczenia bez zmian,
archiwizacja i anulowanie nie ukrywają płatności. Dotychczasowy rzeczywisty
zrzut dowodzi problemu; testy jednostkowe nie są odbiorem nowego interfejsu.

## Przygotowanie odbioru — 2026-12-12

W osobnej konfiguracji podniesiono Androida do22 oraz iOS do21 (wersja1.3.0).
Zamrożone źródło poprzedniego wydania Android21/iOS20 pozostaje bez zmian.
Scenariusze pustego budżetu dołączono opcjonalną flagą REMONT_TEST_EMPTY_BUDGET
po pełnej regresji, na świeżej instalacji w jednorazowym emulatorze/symulatorze.
Nie zerują danych prawdziwego użytkownika. Pierwsze zapisanie wydatku0zł
musi przywrócić normalną prognozę0zł. Dodatkowa regresja API776/776 PASS,
ponowne typy mobile i składnia YAML/Bash PASS.

Dwa zrzuty iOS poprzedniego, identycznego pliku zostały uchwycone podczas
przejścia (biała klatka). Nowe scenariusze czekają na koniec animacji i ponownie
sprawdzają widoczny tekst przed zdjęciem materiału oraz po zapisaniu kopii domu.
Kadrowanie podsumowania świeżego koszyka poprawione osobno w scenariuszuQA.
To poprawki odbioru; nie są dowodem nowego renderu. Budowa iOS oczekuje włączenia
rozliczeń Codemagic (odmowa BILLING_NOT_ENABLED przy próbie IPA20).
