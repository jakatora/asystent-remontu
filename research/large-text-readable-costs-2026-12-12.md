# Czytelność powiększonego tekstu — 12 grudnia 2026

Test podpisanego Androida26 na Android36/16KB z font_scale1.5, 1080×2400/420dpi potwierdził niewygodne łamanie zakresów cen w SummaryRow. Kwoty zajmowały maksymalnie48% wiersza, więc końcowe cyfry przenosiły się do następnej linii. Wybór poziomu materiałów dzielił Standard/Premium w środku słowa; siatka remontów dzieliła Szpachlowanie. Dowody: run48945137124, rzeczywiste ekrany18/47/48/50 w G:/Projekty/asystent-remontu-android-layout-proof-20261212. Dane i obliczenia były prawidłowe.

Zmiana wykorzystuje bieżącą szerokość okna i skalę czcionki. Przy efektywnej szerokości poniżej360 wartości podsumowania dostają całą linię, poziomy materiałów układają się w dwóch rzędach, a kategorie w jednej kolumnie. Ustawienia tekstu użytkownika pozostają respektowane. Kategorie reagują także na zmianę szerokości okna zamiast zachowywać rozmiar z chwili uruchomienia; usunięto limit dwóch linii nazwy.

Osobny błąd scenariusza Maestro: scrollUntilVisible przy przycisku ustawień zaakceptował obcięty obszar y2290–2337. Zrzut awarii pokazywał tylko górną krawędź przycisku. Scenariusz teraz ustawia przycisk na środku przed dotknięciem i przewija do potwierdzenia. Nadal wymaga zapisu oraz zachowania nazwy, budżetu i rezerwy po zimnym starcie. Nie usuwa asercji ani nie ogranicza testu do sukcesu dotknięcia.

Nowa paczka Android27/iOS24. Zależności, migracje, ceny, obmiary i identyfikatory prac bez zmian. Testy i akceptacja26 nie są akceptacją nowego27. Wymagane: typy, podpisany build, natywne scenariusze i wizualna kontrola normalnego tekstu, font1.5 oraz tabletu. iOS tylko przez Codemagic po przywróceniu dostępu do buildów.
