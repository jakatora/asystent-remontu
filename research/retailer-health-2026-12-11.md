# Kronosfera i Elmas — zgodność bieżących kart produktów

Sprawdzenie: 2026-12-11, 18:03 UTC. Publiczne karty i anonimowe kalkulatory koszyka; bez danych klienta i bez złożenia zamówienia.

## Przyczyna

Kronosfera zmieniła etykietę sprzedawcy z „Produkt z oferty” na „Sprzedaje i realizuje”. Sprzedawcą nadal jest Kronospan KO Sp. z.o.o.; model LK100F24-9002, wymiary, cena za sztukę i formularz zakupu pozostają zgodne. Adapter akceptuje obie etykiety, nadal wymaga dokładnego sprzedawcy i produktu.

Elmas nie publikuje już `mpn` w JSON-LD obu taśm. Tożsamość wciąż potwierdzają natywne `_id`, `data-p-id` głównej karty, widoczny EAN, marka, nazwa, adres i rozmiar rolki. Opcjonalne `mpn` musi być zgodne, jeżeli występuje. Brak lub konflikt pozostałych oznaczeń, stanu magazynowego, ceny lub zdjęcia nadal powoduje odrzucenie oferty.

## Odczyt i koszt całego koszyka

| Źródło | Opakowanie | Cena brutto |
|---|---|---|
| [Kronosfera LK100F24 9002](https://kronosfera.pl/k/listwa-przypodlogowa-lk100f24-9002,2068) | 2,4 mb / szt. | 31,99 PLN |
| [Elmas Norgips 50 mm](https://sklep-elmas.pl/p/tasma-akustyczna-samoprzylepna-z-klejem-50x3x30) | rolka 30 m | 22,89 PLN |
| [Elmas Norgips 75 mm](https://sklep-elmas.pl/p/tasma-akustyczna-norgips-3-mm-x-0075-m) | rolka 30 m | 32,00 PLN |

Kronosfera: 2 listwy = 63,98 PLN, dostawa 87,49 PLN, razem 151,47 PLN. Elmas: po jednej rolce obu taśm = 54,89 PLN, kurier InPost 50,00 PLN, razem 104,89 PLN. Są to potwierdzone koszyki krajowe PL (`retailer_basket_national`, ważność 10 minut); sklepy nie przyjmują kodu pocztowego w tych kalkulatorach. Nie oznaczamy ich jako osobnych wycen dla konkretnego kodu ani jako najtańszych koszyków na całym rynku.

Źródła dostawy: [Kronosfera](https://kronosfera.pl/dostawa), [formularz Elmas](https://sklep-elmas.pl/order/form). Stawki wynikają z rzeczywistego odczytu koszyka; nie są zapisanym na stałe cennikiem.

## Regresja

Sanityzowane publiczne fragmenty kart: `artifacts/api-server/test/fixtures/retailer-health-20261211.json`. Anonimowy token formularza zastąpiony stałą testową. Osiem nowych testów obejmuje oba formaty etykiety sprzedawcy, JSON-LD w `@graph`, brak/poprawne/sprzeczne `mpn` oraz odrzucanie zmienionego sprzedawcy, SKU, EAN, opakowania, ceny, zdjęcia, dostępności i niejednoznacznego produktu. Katalog źródeł i reguły wyceny dostawy pozostają bez zmian.
