# Nazwy czynności w panelu remontu — 2026-12-12

Rzeczywisty ekran tworzenia wydatku w Androidzie 21 pokazywał nagłówek
„Edytuj: wydatki”, a pusty plan prac miał ogólne „Dodaj pozycję”. Dowody:
pełny odbiór 48922105372, zrzuty 21-panel-expenses-form i 24-panel-tasks.

Każda sekcja ma teraz nazwę dodawanej rzeczy oraz nagłówek edycji w liczbie
pojedynczej. Pusty plan zachęca do zaplanowania pierwszego zadania, a przycisk
ma nazwę „Dodaj zadanie”. Pozostałe sekcje używają odpowiednio wydatku,
zamówienia, usterki, odbioru, materiału, dokumentu, pracy do wyceny, oferty,
dodatkowej pracy i układu materiałów.

Tryb formularza wynika z istniejącego zapisu `baseRecord`, który już służył
do ochrony przed konfliktem zmian. Brak zapisanego rekordu (`null`) oznacza
dodawanie, również dla formularza przygotowanego z paragonu, zdjęcia czy
zamówienia. Nie wystarczy samo przekazanie obiektu formularza, ponieważ może
on zawierać dane nowej pozycji. Logika zapisu, obliczeń, ról i konfliktów oraz
identyfikatory elementów interfejsu nie zostały zmienione.

Walidacja źródeł: 706 istniejących testów aplikacji, kontrola typów bibliotek
i aplikacji, kontrola 66 identyfikatorów prac, składnia obu przepływów YAML
i `git diff --check` przeszły. Nie dodano testów jednostkowych powtarzających
stałe tekstowe. Rozszerzono normalny przebieg natywny o utworzenie i ponowne
otwarcie wydatku oraz zadania, z osobnymi obrazami nagłówków.

Nowe przepływy nie zostały jeszcze wykonane. Kontrola rzeczywistego wyglądu
i publikacja tej zmiany pozostają do wykonania. Przygotowano nowe numery
Android 24 / iOS 23. Rozszerzony przebieg zawiera również zrzuty pustych
stanów wszystkich pozostałych sekcji i ich formularzy (55–71); dokumenty
obejmuje na tym etapie tylko pusty stan, bez wyboru zdjęcia.
Już zbudowany Android 23 ze źródła e1cdc88d99d6726170242556d967c43e474b98f5
nie zawiera tej poprawki.
