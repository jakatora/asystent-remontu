# Dokładniejsze porównanie dużego koszyka — 2026-12-12

Problem: `compareAutomaticDeliveryOnce` przełączał każdy koszyk ponad 20 produktów na ograniczony wybór wariantów. Liczba produktów nie mówi jednak, jak wiele wariantów zakupu istnieje: 17 pozycji dostępnych tylko w jednym sklepie nie zwiększa liczby przydziałów pozostałych czterech produktów.

Niezależna kontrola wyliczyła wszystkie 81 przydziałów czterech produktów do trzech sklepów, z dodatkowymi 17 pozycjami u obowiązkowego sprzedawcy. Dla kontrolnych taryf zależnych od zawartości koszyka i progu darmowej wysyłki stary algorytm znalazł 3452 gr; pełne wyliczenie dało 3280 gr. Dwa potrzebne koszyki sklepów nie zostały sprawdzone. To dane syntetyczne testu matematycznego, nie ceny handlowe ani deklarowana oszczędność konkretnego klienta.

Usunięto sam próg 20 produktów. Zostają limity 4096 przydziałów, 80 zapytań o koszyki sklepów, 200 produktów i pozostałe ograniczenia wariantów. Nowy łączny limit 81 920 pozycji we wszystkich przydziałach zachowuje zakres pracy poprzedniego wyszukiwania 4096 × 20. Koszyki o większej złożoności nadal przechodzą do ograniczonego, jawnie oznaczonego porównania. Ponad dziesięć aktywnych sklepów, cięcia na wymiar i pozostałe dotychczasowe warunki nadal uruchamiają odpowiedni ograniczony tryb.

Nie zmieniono cen, EAN-ów, ilości z obmiarów, stawek transportu ani reguł zapasu. Każdy koszt dostawy nadal pochodzi z wyceny dokładnego koszyka sklepu. Nieznana lub wygasła dostawa nie staje się zerem. Wszystkie 401 źródeł katalogu pozostają niezmienione. Zmiana algorytmu jest przeznaczona do backendu; pakiety Android20/iOS19 i interfejs pozostają niezmienione.

## Weryfikacja kodu

- 120 przykładów z niezależnym pełnym wyliczeniem: koszyki czterech i 21 produktów, zmienne stawki zależne od zawartości oraz progi darmowej dostawy. Po poprawce wszystkie wyniki zgodne.
- Kontrolny koszyk 200 produktów z czterema pozycjami mającymi wybór sklepu także pozostaje dokładny. Bardziej złożony przykład zachowuje ograniczenie zapytań i wszystkie 200 wymaganych ilości.
- 255/255 testów biblioteki cen, 764/764 API i 1080/1080 wspólnego backendu; bez pominięć. Typy biblioteki cen, API i mobile poprawne.
- Dwie wcześniejsze asercje wymagające ograniczonego trybu dla prostych 21-produktowych koszyków zmieniono na dokładny tryb. Ich oczekiwane ceny, zapasy, zawartość koszyków i limit zapytań pozostały bez zmian.

Dowody robocze: `G:/Projekty/asystent-remontu-keyboard-release-20261212/delivery-oracle-gap.json`, `delivery-oracle-audit.json`, `exact-large-*-tests.log`. Pierwszy zapis kontrolnego skryptu odrzucił błędnie przygotowane zapytania bez nazwy z kategorią; poprawiono sam skrypt kontrolny przed odtworzeniem właściwej luki. Nie zmieniano filtrów wiarygodności ofert.

## Bieżące ustalenia produkcyjne

Osobny rzeczywisty odczyt dawnego koszyka 16 pozycji, 2026-12-12T01:03:39Z, nie otrzymał pełnej wyceny: LiderzyCen zwrócił `price_changed`, Sewera `product_unavailable`. Nie podano użytkownikowi starego kosztu jako aktualnego. To ograniczenie bieżących ofert, oddzielne od matematycznej poprawki. Dalsza kontrola używa 21 dostępnych w katalogu produktów Sewery, ich rzeczywistych odczytów i kodu testowego 00-001. Wdrożenie i ekrany są osobnym etapem weryfikacji.
