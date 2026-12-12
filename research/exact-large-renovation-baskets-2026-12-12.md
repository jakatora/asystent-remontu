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

## Wdrożenie i zamknięta kontrola — 2026-12-12

Źródło aa4904539810c830c446ce74f20391f69873371d i backend ac5f0f0c0351f43fdd62a22761dac43b8c5f52a8 zostały wypchnięte. Railway 478d8b67-1a8e-4b28-8839-3a94222d4519 ma status SUCCESS. Przed wdrożeniem wykonano kopię backup-2026-12-12T01-12-42-241Z.db.enc (99 295 260 B). SHA-256 paczki backendu: b5eb15939b45d0a1d7b4920cfbfc86e85bd196fd9db4fed796a376832d7cf16a.

Produkcyjne HTTP przed i po dla identycznych 21 produktów Sewery, kod 00-001: 21 rozpoznanych, zero brakujących, wszystkie ilości zachowane, materiały 224,82 zł. Wskaźnik ograniczonego wyszukiwania zmienił się z true na false. Nie oznacza to potwierdzonej kompletnej ceny zakupu: dostawa pozostała nieznana (requires_separate_dispatch), best=null. Osobny odczyt z rozdzieleniem wysyłek także nie potwierdził transportu, a jego dodatkowe wyszukiwanie było jawnie ograniczone. Żadna nieznana opłata nie stała się zerem.

[Android QA 48911473128](https://github.com/jakatora/asystent-remontu/actions/runs/48911473128) zakończony sukcesem: powitanie i przepływ dodający przez UI 21 materiałów, dwa scenariusze bez pominięć. Sprawdzono rzeczywisty podpisany APK 1.3.0(20), SHA-256 53a4e9ef02f7e13c1d303c6ab04d6720caf9efc3709e1e27dc99306fbe5a39d7, Android36 z pamięcią 16KB. Android nie był przebudowywany. Interfejs Dodatkowe materiały ma inny zestaw 21 pozycji niż HTTP zawierające również narzędzia; oba wejścia zapisano oddzielnie. Narzędzia mają odrębny istniejący wybór w koszyku projektu.

Obejrzano trzy rzeczywiste ekrany: wybór sklepu, podsumowanie i rozwinięte produkty. Na ekranach odczytano 21 z 21 produktów i 470,94 zł materiałów dla odrębnego zestawu użytego w Androidzie. Zdjęcia Atlas SZOP oraz papierów Klingspor są załadowane, nazwy i jednostkowe opakowania są czytelne. Cena materiałów jest oddzielona od niepotwierdzonej dostawy, a podsumowanie nie podaje pełnej ceny zakupu. Odstępy, przyciski i rozwinięta lista są czytelne bez nakładania treści; krawędzie przewiniętego widoku są zwykłymi granicami ekranu. To test emulatora, nie fizycznego telefonu. Dowody: exact-large-production.json, exact-large-native-result.json, exact-large-native-visual.json i exact-large-contact-1.jpg w G:/Projekty/asystent-remontu-keyboard-release-20261212.

Dodatkowa diagnostyka osobnego publicznego koszyka sklepu: dla wieszaka z Sosnowca uzyskano wycenę, natomiast domyślny koszyk pozostałych 20 pozycji w Katowicach zwrócił product_unavailable. Nie rozciągano lokalnego odczytu na produkcję ani na wszystkie warianty podziału, nie zmieniono cen i dostępności bez aktualnych dowodów. Zachowano sewera-large-dispatch-diagnosis.json.

Pakiety Android20/iOS19 i przygotowany nowy build WWW pozostają nieopublikowane. Apple19 jest VALID i przypięty do wersji roboczej; App Privacy wymaga powrotu użytkownika z przekazanego logowania. Ta fala zamyka poprawkę dużych koszyków, nie cały rozwój ani wszystkie brakujące ceny i wyceny dostawy.
