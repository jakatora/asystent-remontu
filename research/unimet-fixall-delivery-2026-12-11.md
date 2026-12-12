# Unimet — przywrócona oferta Fix All i wycena dostawy

Sprawdzone 2026-12-11, 20:12 UTC. Rozszerzenie istniejącego produktu, bez zmiany jego EAN, wariantu ani jednostki.

- Karta produktu: https://www.unimet.pl/uszczelniacze-59/259045-uszczelniacz-hybrydowy-fix-all-high-tack-bialy-290ml-5411183045620.html
- Poprzedni adres `/uszczelniacze-58/` zwraca 301 do tej samej karty w kategorii 59. Zaktualizowano przypięty adres; nie rozszerzano uprawnień do dowolnych przekierowań.
- Soudal Fix All High Tack biały 290 ml, EAN 5411183045620, id 259045, SKU `SIL FIX 290`. Cena brutto 31,50 PLN, minimum 1 sztuka; karta i koszyk zgodne. Stan w odpowiedzi koszyka: 184 sztuki. Wartości są obserwacją z tego sprawdzenia, nie stałą ceną ani gwarantowanym stanem.
- Zdjęcie: https://www.unimet.pl/2244944-large_default/uszczelniacz-hybrydowy-fix-all-high-tack-bialy-290ml.webp
- Formularz/wycena sklepu: https://www.unimet.pl/module/supercheckout/supercheckout
- Publiczny skrypt definiujący `loadCarriers`, `updateCarrier`, `loadCart`, `loadPayment`: https://www.unimet.pl/themes/AngarTheme/assets/cache/bottom-a6482b2292.js

## Rzeczywiste koszyki

| Koszyk | Kod pocztowy | Materiały | Dostawa | Razem |
|---|---|---:|---:|---:|
| Fix All 1 × 290 ml | 30-001 | 31,50 PLN | 19,99 PLN | 51,49 PLN |
| Fix All 2 × 290 ml | 00-001 | 63,00 PLN | 19,99 PLN | 82,99 PLN |
| 25 narożników Budmat 2,5 m + Fix All 290 ml | 30-001 | 190,25 PLN | niepotwierdzona | brak oferty z dostawą |

Sam klej: sklep zwraca 12 metod, w tym tańszy paczkomat i odbiór osobisty. Najtańsza sprawdzona dostawa pod adres to `389 / KURIER STD`, 19,99 PLN, przelew tradycyjny. Kwota potwierdzona w końcowym koszyku, podsumowaniu HTML i kwocie do zapłaty. Nie składano zamówienia, nie podawano danych kontaktowych ani pełnego adresu.

Mieszany koszyk: sklep zwraca **wyłącznie odbiór osobisty 387**, dlatego aplikacja zwraca `no_home_delivery`. Nie dodaje kosztów osobnych przesyłek i nie uznaje odbioru za darmową dostawę. Oba produkty mogą być sprawdzane we wspólnym koszyku, ale nie oznacza to dostępności transportu każdej kombinacji.

## Kontrole i ograniczenia

Weryfikowane są każde EAN/SKU, wariant, minimum zakupowe, liczba opakowań, dostępny stan, cena brutto i sumy. Zniżki, zmiany ilości lub ceny, inny produkt, niepotwierdzony przewoźnik i zmiana końcowej kwoty unieważniają wycenę. Wycena jest związana z pełnym koszykiem i kodem pocztowym, wygasa po 10 minutach.

Fixture `unimet-fixall-delivery-20261211.json` zawiera odpowiedzi rzeczywistego sklepu dla trzech scenariuszy. HTML ograniczono do używanych sekcji, anonimowe tokeny zastąpiono; ciasteczka i nagłówki sesji nie są zapisywane. Zachowano wcześniejsze testy 25/26 narożników.

Dokumentacja wcześniejszej identyfikacji produktu i źródeł: `retail-expansion.test.ts`, katalog referencyjny. To poprawka integracji istniejącej oferty, nie deklaracja obsługi wszystkich produktów Unimet.

Kontrola nowego wyniku w interfejsie aplikacji pozostaje do wykonania po zwrocie kontroli nad przeglądarką. Bez zmian ekranów i zamrożonych buildów Android 18 / iOS 17.


## Domknięcie kontroli interfejsu — 2026-12-12

GitHub Actions 48904041144: SUCCESS, ten sam podpisany Android 1.3.0 (20), bez podmiany aplikacji, wstrzykiwania cen ani atrap API. Sprawdzono rzeczywisty koszyk z kodem 00-001 i rozwiniętą fotografią produktu; kwoty podsumowania są zgodne ze szczegółami. Obejrzano rzeczywiste zrzuty 1080×2400 z emulatora Android 36 / 16 KB. Kontrola natywna i wizualna zakończona. Szczegóły: [zbiorczy raport](catalogue-native-and-store-followup-2026-12-12.md). Aktualizacja sklepowa pozostaje osobnym krokiem.
