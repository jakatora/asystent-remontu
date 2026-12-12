# Ostatnia sztuka umywalki Cersanit Ovida

2026-12-11, 19:48 UTC: publiczna karta i anonimowy koszyk mŁazienka potwierdzają EAN 5901771226987, SKU K36031, cenę brutto 257,00 zł i komunikat „Pospiesz się, została tylko 1 sztuka!”. Istniejący parser rozpoznawał wyłącznie formę mnogą „zostały … sztuki”, przez co odrzucał tę dostępną ofertę jako `insufficient_stock`.

Źródło: https://www.mlazienka.pl/umywalka-505x40-cm-polokragla-scienna-bialy-polysk-k36031-cersanit-ovida-785642.html

Zmiana akceptuje dokładną formę pojedynczą i zachowuje limit jednej sztuki. Nieznany komunikat nadal nie potwierdza dostępności. To naprawa odczytu istniejącego produktu, bez zmiany modelu, katalogu, ceny zapisanej na stałe ani zasad dostawy.

Regresja używa rzeczywistego formularza anonimowego koszyka z 2026-12-11. Przed poprawką test zakupu jednej sztuki odtwarza błąd; osobne testy odrzucają dwie sztuki przy stanie jednej oraz nierozpoznane komunikaty. Nie zapisano nagłówków, cookies, konta ani danych zamówienia. Nie złożono zamówienia.


## Domknięcie kontroli interfejsu — 2026-12-12

GitHub Actions 48904041144: SUCCESS, ten sam podpisany Android 1.3.0 (20), bez podmiany aplikacji, wstrzykiwania cen ani atrap API. Sprawdzono rzeczywisty koszyk z kodem 00-001 i rozwiniętą fotografią produktu; kwoty podsumowania są zgodne ze szczegółami. Obejrzano rzeczywiste zrzuty 1080×2400 z emulatora Android 36 / 16 KB. Kontrola natywna i wizualna zakończona. Szczegóły: [zbiorczy raport](catalogue-native-and-store-followup-2026-12-12.md). Aktualizacja sklepowa pozostaje osobnym krokiem.
