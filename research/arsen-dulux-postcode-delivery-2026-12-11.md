# Arsen: Dulux EasyCare 9 l z dostawą dla kodu — 2026-12-11

## Potwierdzony produkt i koszyk

[Główna karta Arsen](https://www.arsen.pl/produkt/farba-plamoodporna-do-scian-dulux-easycare-nieskazitelna-biel-9-l/)
oraz natywny Store API identyfikują białą farbę Dulux EasyCare 9 l:
EAN **5904078198759**, wewnętrzny SKU **086091**, produkt **6408**.
Cena brutto **258,00 zł za wiadro**, dostępnych **8** wiader. Odczyty natywne
2026-12-11 21:18–21:19 UTC. [Niezależna karta dostawcy PSB](https://www.grupapsb.com.pl/produkt/farba-do-wnetrz-easycare-9-l-nieskazitelna-biel-dulux-5904078198759.html)
potwierdza GTIN, markę, biały wariant i pojemność. Nie używamy jej do wyceny.

Właściwe opakowanie sprawdzają równocześnie widoczny GTIN, tytuł, marka,
formularz zakupu, schema Product z ceną zawierającą VAT i natywny produkt API
z atrybutem `9 l`. Przekierowanie do innego produktu, inny kolor, opakowanie,
waluta, VAT, cena albo stan magazynowy nie zostają przyjęte jako ta oferta.

## Rzeczywista dostawa zamiast hasła „od 0 zł”

Natywny anonimowy koszyk po dodaniu farby domyślnie zaznacza paczkomat. Integracja
wybiera **Kurier (Bezpłatnie)**, metodę `flexible_shipping_single:7`, a następnie
odczytuje koszyk ponownie. Potwierdza dokładny kod, kraj PL, pełną zawartość
paczki, wszystkie ilości, ceny brutto, brak dopłat i dostępny przelew bankowy.

| Wiadra | Kod | Materiały | Wybrany kurier | Razem |
| --- | --- | --- | --- | --- |
| 1 | 00-001 | 258,00 zł | 0,00 zł | 258,00 zł |
| 1 | 30-001 | 258,00 zł | 0,00 zł | 258,00 zł |
| 2 | 00-001 | 516,00 zł | 0,00 zł | 516,00 zł |

To potwierdzenia tych konkretnych koszyków w czasie odczytu, nie stała obietnica
bezpłatnej dostawy. Kwota przychodzi z aktualnej odpowiedzi sklepu i wygasa po
10 minutach. Regresja sprawdza także zmianę odpowiedzi na płatnego kuriera.
Nie dolicza się jednej wysyłki do każdego pokoju. Dla zapotrzebowania 6 l + 3 l
w dwóch pokojach wspólny koszyk zawiera jedno wiadro 9 l.

Jedynymi danymi wysyłanymi do sesji anonimowej są PL, kod pocztowy, ID i liczba
wiader oraz wybrana metoda dostawy. Transport dopuszcza wyłącznie odczyt tego
produktu i koszyka oraz te trzy operacje koszyka. Kontakt, adres, konto,
checkout i zamówienie są odrzucane. Nie złożono zamówienia ani płatności.

Źródła procesu: [regulamin Arsen](https://www.arsen.pl/regulamin/),
[publiczny WooCommerce Store API](https://developer.woocommerce.com/docs/apis/store-api/resources-endpoints/cart/).

## Zdjęcie i wynik dla użytkownika

Obejrzana fotografia Arsen pokazuje kolorowe wiadro 5 l z dopisanym poniżej
kolorem białym. Nie pokazujemy go jako prawidłowego zdjęcia 9 l. Używamy
obejrzanej fotografii **białego wiadra 9 l** z [Lobo, ten sam EAN](https://lobo.pl/dulux-easycare-nieskazitelna-biel-9l).
Oryginalny plik Arsen pozostaje dowodem poza repo; jego adres służy wyłącznie
sprawdzeniu spójności aktualnie przejrzanej karty.

Przed wdrożeniem produkcyjne porównanie jednego wiadra dla 00-001 zwróciło
**311,79 zł z Sewery** (279,89 + 31,90 zł). Nowe lokalne odczyty Arsen dały
258 zł z dostawą. Różnica **53,79 zł** dotyczy tego porównania w chwili odczytu,
nie całego rynku. Wynik publicznego porównania po wdrożeniu wymaga osobnego
potwierdzenia i jest zapisywany w `production.json`.

## Kontrole i granice

Osiem testów obejmuje natywne odpowiedzi, pakowanie, cenę/VAT, zapas, wybór
kuriera, zgodność całej paczki i kodu, opłatę zmienioną po odświeżeniu, izolację
anonimowej sesji oraz rzeczywiste lokalne HTTP koszyka dwóch pokoi. Żądanie
9 wiader kończy się brakiem zapasu przed dodawaniem do koszyka sklepu.

Dowody i wyniki pełnych kontroli: `G:/Projekty/asystent-remontu-arsen-20261211/`.
Fixture projektuje pierwotny główny artykuł i Product schema; zastępuje nagłówki
tokenów sesji wartościami wyłącznie testowymi. Zachowuje odpowiedzi cen i koszyka.

Nowa oferta rozszerza istniejącą referencję, nie zwiększa liczby materiałów
referencyjnych. Kontrola widoku w opublikowanej aplikacji jest nadal do wykonania
po oddaniu kontroli nad przeglądarką; testy API i obejrzenie fotografii nie
zastępują tego sprawdzenia.
