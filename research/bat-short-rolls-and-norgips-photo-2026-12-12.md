# Krótkie rolki AKS i zdjęcie łącznika Norgips — 2026-12-12

## Tożsamość i rzeczywiste odczyty

Karty BAT pobrano publicznym GET 2026-12-11T23:34:41.788Z (12 grudnia w Warszawie). Dane dotyczą całych rolek, a zapotrzebowanie użytkownika pozostaje w metrach. Nie zastępujemy automatycznie innych długości ani przekrojów.

| Produkt | EAN | Cena brutto pełnej rolki | Zapas rolek |
| --- | --- | --- | --- |
| [AKS 777094, YDYp 3×1,5, 25 m](https://bat.pl/Przewod-YDYp-3x1.5-25m/777094) | 5904617578769 | 139,00 zł | 6 |
| [AKS 777214, YDYp 3×1,5, 5 m](https://bat.pl/Przewod-YDYp-3x1.5-5m/777214) | 5901602190944 | 29,90 zł | 5 |

Drugie niezależne źródło: strona 1 [deklaracji producenta AKS 015/2025](https://media.adeo.com/media/4774947/media.pdf), pobrana i obejrzana 2026-12-11T23:40:15Z. Tabela potwierdza oba kody, długości, przekrój i EAN. SHA256 PDF: a53aa2784c7a2f474668e732c3664d1a741ae60083046006a5ed5fbbda34057b. Poprzednie referencje oraz dokumentacja wave148/149 pozostają ważne dla identyfikacji, ale historyczne ceny nie są nowymi odczytami.

Nowe źródła korzystają z istniejącego ścisłego parsera BAT: główna karta Product, marka, EAN, SKU, UUID formularza, widoczna cena brutto i waluta, VAT, minimum, krok, maksimum oraz możliwość zakupu muszą być zgodne. Nie zmieniono parsera ani nie osłabiono walidacji. Cena nie jest wpisana na stałe do aplikacji.

BAT nadal wymaga danych klienta przed wyceną transportu. Sam kod pocztowy nie daje potwierdzonej dostawy: pozostaje `customer_details_required`, koszt nieznany i brak pełnego zwycięskiego koszyka. Nie wysłano danych klienta, nie zakładano konta ani nie składano zamówienia.

## Fotografie

- 25 m: obejrzane zdjęcie z dokładnej karty BAT, URL zawiera EAN 5904617578769. HTTP200, SHA256 d3258698941714972370a2d644ad71f08d22c5b1f3d82a34233e29991f4a3da1.
- 5 m: BAT używa zdjęcia o nazwie 3×2,5/100 m. Nadpisanie pochodzi z [dokładnej karty ABUD 3×1,5/5 m](https://www.abud.pl/product-pol-65373-Przewod-elektryczny-3x1-5mm2-YDYP-5m-Bialy-AKS-Zielonka.html). Obraz obejrzano, HTTP200, SHA256 1be461a1f62b3cbee35fbe2ed217cdd4315beb33bc365d0866d27bbfbac23e53. Lokalny wpis aplikacji już używał tej fotografii.
- Norgips, EAN 5907651696468: [karta dokładnego kartonu 100 sztuk](https://allegro.pl/produkt/lacznik-krzyzowy-norgips-100-szt-f65ea73a-f936-4760-9d40-9dde977d2c47), potwierdzenie kodu 3446/EAN/100 sztuk w [katalogu producenta 2026, strona21](https://norgips.pl/media/repository/1/1827/b97f005d39bb4ca8aa069b96b5e4dbc5/Katalog_produkt%C3%B3w_NORGIPS_2026.pdf#page=21). Obraz obejrzany, HTTP200, SHA256 76f50f4e507ef5c4cddfb9c5372895c2093ab1bfedd2d476af5dfea89804c8fd. Zmieniono tylko adres zdjęcia, bez ceny, ilości, zapasu czy specyfikacji. Zdjęcie przedstawia pojedynczy element, jednostką zakupu pozostaje karton100.

## Zakres i dowody

Dwa nowe źródła dla istniejących referencji oraz dwa lokalne wpisy zdjęć. Bez nowych zależności, migracji, identyfikatorów prac, uprawnień telefonu i zmian zamrożonego kandydata Android20/iOS19 (96ebbb8). API dostarcza fotografie do tego kandydata.

Dowody i pełne odpowiedzi: `G:/Projekty/asystent-remontu-keyboard-release-20261212`. Testy korzystają z zachowanych głównych kart BAT w `bat-short-cables-20261212.json`; nie zmieniają dat zapisanych odczytów. Kontrolują sumowanie dwóch pomieszczeń, pełne rolki, przekroczenie zapasu, niezgodną tożsamość i brak fałszywej darmowej dostawy. Publikacja i kontrola rzeczywistego interfejsu wymagają oddzielnego potwierdzenia po wdrożeniu.

## Walidacja przed publikacją

763/763 testy API,695/695 aplikacji i1080/1080 backendu PASS, bez pominięć. Typy API/mobile i legacyID PASS. Pierwsze uruchomienia wykryły oczekiwanie starej domeny zdjęcia25m i brak oddzielnego źródła tożsamości zdjęciaNorgips; uzupełniono oczekiwany BAT i identitySourceUrl HIPPER, po czym powtórzono pełne zestawy. Ostatni wygenerowany moduł identyczny z testowanym. Ceny z faktycznych kart, ilości z obmiarów, dostawa nieznana nie staje się0zł. Dowód działania po wdrożeniu i nativeUI pozostają oddzielnym etapem.
