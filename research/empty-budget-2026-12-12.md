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
