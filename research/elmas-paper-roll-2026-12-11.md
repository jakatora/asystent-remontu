# Elmas — papierowa taśma Norgips 50 mm × 75 m

Potwierdzenie z 2026-12-11, 20:27 UTC. Uzupełnienie istniejącej referencji `mat-gypsum-paper-norgips-50x75`, bez zmiany jej tożsamości i obmiarów.

## Tożsamość i zakup

- [Karta producenta Norgips](https://norgips.pl/media/repository/0/304/793e46e823a042c6a1efcca4205e36eb/NORGIPS_PL_KT_akcesoria_tasma_papierowa.pdf) potwierdza GTIN **5907651699933**, szerokość 50 mm, długość 75 m i karton zbiorczy 20 rolek.
- [Główna karta Elmas](https://sklep-elmas.pl/p/tasma-spoinowa-papierowa-norgips-50x75mb-g-k) i [natywny produkt sklepu](https://sklep-elmas.pl/api/public/p/6a69c663869b9bc4c79538f1?lang=pl&id=1) potwierdzają ten sam kod, markę Norgips, pojedynczą rolkę, opis wymiarów i cenę brutto **29 PLN**. Dostępne wtedy 40 rolek, rezerwacje 0, bez preorder. Jest to obserwacja, a nie wpisana na stałe cena.
- Źródło aplikacji `elmas-norgips-paper-50x75`, opakowanie 75 m, minimum 1 rolka. Nie ma wymogu zakupu kartonu 20 sztuk.
- [Zdjęcie produktu](https://sklep-elmas.pl/upload/b8fe9ebe4a529f14e90fb4a85db1.jpg) pobrano i obejrzano: papierowa taśma w rolce z opakowaniem Norgips. To zdjęcie konkretnej oferty, nie grafika generowana.

## Rzeczywista dostawa pełnego koszyka

Publiczny kalkulator [Elmas](https://sklep-elmas.pl/order/form), wywoływany także przez [kod sklepu](https://sklep-elmas.pl/scripts/core.js), dostaje komplet pozycji i kraj PL. Nie obsługuje osobnej wyceny kodu pocztowego, dlatego wynik zachowuje `retailer_basket_national`, `destinationScope: PL`, bez udawanego przypisania do postcode.

| Koszyk | Materiały | InPost Kurier | Razem |
|---|---:|---:|---:|
| 1 rolka papierowa 75 m | 29,00 PLN | 50,00 PLN | 79,00 PLN |
| 7 rolek papierowych | 203,00 PLN | 0,00 PLN | 203,00 PLN |
| Papierowa + akustyczna 50 mm + akustyczna 75 mm, po 1 rolce | 83,89 PLN | 50,00 PLN | 133,89 PLN |

Wybrana dostawa pod adres i płatność Przelewy24 są ponownie potwierdzane przez kalkulator. Tańszy paczkomat, etykieta „bezpłatnie” na karcie i niepotwierdzona opłata nie zastępują kuriera. Nie składano zamówienia ani nie wysyłano danych osobowych.

Wariant papierowy nie ma pola wagi. Skrypt sklepu przekazuje `weight: variant.weight`, a JSON pomija `undefined`. Adapter zachowuje ten brak dokładnie tak samo, nie podstawia zera ani wagi innej taśmy. Weryfikuje natywną kategorię „Ściany i elewacje”; taśmy akustyczne zachowują własną kategorię „Taśmy montażowe” i wagi 0,3/0,4 kg. Zmiana tych danych unieważnia wycenę, zamiast używać starego zestawu metadanych.

## Testy i ograniczenia

Fixture `elmas-paper-20261211.json` zawiera odpowiedzi realnych kart, produktów i trzech koszyków. Usunięto nieużywaną część HTML; nagłówki sesji/ciasteczka nie są zapisywane. Regresje sprawdzają jednostkę, pełną rolkę, karton, kod/markę/zdjęcie, zmienioną wagę/kategorię, stan, cenę oraz wyłączonego kuriera i rozbieżną opłatę. Rzeczywisty Express łączy 35 m i 40 m papieru z dwóch pomieszczeń w jedną rolkę, zachowuje oba obmiary i wycenia wspólny transport z dwiema taśmami akustycznymi.

Starsze 26 scenariuszy Elmas uruchamia się oddzielnie z `src/lib`: taśmy akustyczne, mieszane koszyki, próg bezpłatnej dostawy i ważność krajowej pamięci wycen. Są poza katalogiem `test`, który przegląda `scripts/test-api.cjs`; nie traktować pełnej serii API jako wykonania tych 26 testów.

Druga badana [taśma 30 mm × 30 m](https://sklep-elmas.pl/p/tasma-izol.-akustyczna-30mm-30mb) ma EAN Norgips 5907651698851, ale natywną markę **Criss**. Nie dodano jej do dostępnych ofert Norgips. Nadal wymaga wyjaśnienia tożsamości.

Nowa cena i dostawa są zmianą serwerową. Zamrożone paczki Android18/iOS17 pozostają bez zmian. Kontrola nowej oferty w rzeczywistym interfejsie aplikacji czeka na zwrot przeglądarki; samo obejrzenie zdjęcia i test Express jej nie zastępują.


## Domknięcie kontroli interfejsu — 2026-12-12

GitHub Actions 48904041144: SUCCESS, ten sam podpisany Android 1.3.0 (20), bez podmiany aplikacji, wstrzykiwania cen ani atrap API. Sprawdzono rzeczywisty koszyk z kodem 00-001 i rozwiniętą fotografią produktu; kwoty podsumowania są zgodne ze szczegółami. Obejrzano rzeczywiste zrzuty 1080×2400 z emulatora Android 36 / 16 KB. Kontrola natywna i wizualna zakończona. Szczegóły: [zbiorczy raport](catalogue-native-and-store-followup-2026-12-12.md). Aktualizacja sklepowa pozostaje osobnym krokiem.
