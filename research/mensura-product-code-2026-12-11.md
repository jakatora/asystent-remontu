# Mensura — przywrócenie zestawu Wolfcraft 6931000

Sprawdzenie 2026-12-11, 18:15 UTC. [Główna karta](https://www.mensura.pl/zestaw-do-ukladania-paneli-wolfcraft-6931000) i [publiczny odczyt produktu](https://www.mensura.pl/webapi/front/pl_PL/products/PLN/17167) potwierdzają nowy wewnętrzny kod sklepu `WF6931000_`. Poprzedni kod `WF6931000` nie jest już bieżący. Nadal zgodne są model 6931000, EAN 4006885693104, marka Wolfcraft, produkt 17167, stan magazynowy 19590, jednostka sztuki i zestaw 22 elementów: łyżka, dobijak, 20 klinów.

Zmieniono wyłącznie dokładny kod sklepu w istniejącej definicji źródła. Nie dodano normalizacji przyrostków ani dopasowania podobnych modeli. Testy odrzucają dawny kod oraz inne przyrostki i numer modelu.

Aktualna potwierdzona cena brutto jednego zestawu: **52,20 PLN**. Natywny [koszyk](https://www.mensura.pl/pl/basket) potwierdził kuriera GLS za **13,99 PLN** przy płatności przelewem, łącznie **66,19 PLN**. Koszyk krajowy PL, bez osobnej wyceny kodu pocztowego. Nie użyto niższej ceny netto 42,44 PLN ani tańszego odbioru w punkcie. Nie złożono zamówienia.

Fixture `mensura-20261211.json` zawiera jedynie publiczne dane produktu oraz pozycje, kwoty i sposoby dostawy z anonimowego koszyka. Pominięto adresy, dane użytkownika, komentarz, pola zamówienia i identyfikatory sesji. Dawny fixture pozostaje bez zmian jako historyczny zapis; obecne testy oferty i dostawy Mensury korzystają z nowego odczytu. Odczyt Arbitona w tym samym zestawie testów nie zmienił się.
