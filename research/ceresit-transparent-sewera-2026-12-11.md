# Ceresit CT17 Transparent 10 l — dostępna oferta i dostawa z właściwego oddziału

## Problem użytkownika

Istniejąca referencja `mat-primer-ceresit-ct17-transparent-10l` nie miała aktywnej ceny: rzeczywisty odczyt Buduj24 zwrócił `retailer_out_of_stock`. Cena w indeksie wyszukiwarki nie została potraktowana jako dostępna oferta.

Dodano źródło Sewery dla tego samego produktu: GTIN **5900089218677**, kod producenta **2100790**, kanister **10 l**, wariant **Transparent**. Nie zmieniono produktów PROFI, opakowań 5 l, materiałów w istniejących projektach ani liczby referencji klienta.

## Potwierdzenie sklepu, oddziału i całego koszyka

Odczyty wykonano 2026-12-11, 19:18–19:22 UTC. Bieżąca cena detaliczna brutto wyniosła **84,59 zł**. Zdjęcie pochodzi z tej samej karty Sewery.

Publiczna karta bez wybranego oddziału wskazywała dostępność, lecz sprawdzenie siedmiu oddziałów potwierdziło zakup jedynie w **Tarnowskich Górach (ID 4)**. Pozostałe sześć kart zwróciło brak towaru. Natywny formularz i koszyk ograniczały zakup do pięciu kanistrów. Oferta jest przypisana do sprawdzonego oddziału; przy każdym odświeżeniu dostawy jego karta i koszyk są sprawdzane ponownie.

| Zestaw | Kod pocztowy | Materiały | Dostawa | Razem |
| --- | --- | ---: | ---: | ---: |
| 1 kanister 10 l | 30-001 | 84,59 zł | 23,90 zł | 108,49 zł |
| 2 kanistry 10 l | 00-001 | 169,18 zł | 23,90 zł | 193,08 zł |
| 2 kanistry + taśma Blue Dolphin 30 mm × 50 m | 30-001 | 183,90 zł | 23,90 zł | 207,80 zł |

Siedem kanistrów zwróciło `insufficient_stock`, limit pięć i brak potwierdzonej kompletnej wyceny. System nie udaje dostępności siedmiu opakowań ani darmowej dostawy. Wspólny koszyk zawiera jedną przesyłkę z tego samego oddziału; nie sumuje dwóch niezależnych opłat za dwa produkty.

Wycenę dostawy potwierdził kalkulator sklepu dla wskazanego kodu; ma ona ważność dziesięć minut. Powyższe liczby są dowodem testu z podanej daty, a nie stałym cennikiem wpisanym do kodu. Nie złożono zamówienia i nie wysłano danych osobowych klienta.

## Weryfikacja

Sześć testów obejmuje rzeczywiste fragmenty kart i odpowiedzi sklepu, dokładny produkt i zdjęcie, przypisanie do oddziału, trzy koszyki z dostawą, przekroczenie zapasu, zmianę ceny oraz pełny endpoint koszyka remontu. Testy celowane przeszły. API i aplikacja mobilna przeszły kontrolę TypeScript; identyfikatory prac pozostały niezmienione. Pełne wyniki regresji i stan wdrożenia zapisuje katalog dowodów.

Dowody: `G:/Projekty/asystent-remontu-ct17-transparent-proof-20261211/`. Pliki `product-capture.json`, `branches.json`, `baskets-live.json` oraz surowe prywatne odpowiedzi dokumentują odczyty. Fixture repozytorium zawiera wyłącznie potrzebne fragmenty i kontrolne skróty odpowiedzi, bez nagłówków sesji.

Kontrola wizualna produkcyjnego widoku tej nowej oferty pozostaje do wykonania po odzyskaniu kontroli nad przeglądarką. Nie oznaczać całego etapu jako ukończonego wyłącznie na podstawie testów.

## Źródła

- [Karta i zdjęcie Sewery](https://sklep.sewera.pl/grunt-gleboko-penetrujacy-ct17-transparent-10l-ceresit-p19739).
- [Katalog producenta Henkel — kod 2100790, 10 l, GTIN](https://dm.henkel-dam.com/is/content/henkel/Cennik-Henkel-ACB_15-08-2025). Katalog potwierdza tożsamość; jego ceny nie są używane jako aktualne ceny sklepowe.
- [Dotychczasowe źródło Buduj24](https://buduj24.pl/produkt/15394,ceresit-grunt-gleboko-penetrujacy-ct17-transparent-10l).
- [Natywny koszyk Sewery](https://sklep.sewera.pl/index.php?page=koszyk) i [formularz wyceny transportu](https://sklep.sewera.pl/zamowienie).


## Domknięcie kontroli interfejsu — 2026-12-12

GitHub Actions 48904041144: SUCCESS, ten sam podpisany Android 1.3.0 (20), bez podmiany aplikacji, wstrzykiwania cen ani atrap API. Sprawdzono rzeczywisty koszyk z kodem 00-001 i rozwiniętą fotografią produktu; kwoty podsumowania są zgodne ze szczegółami. Obejrzano rzeczywiste zrzuty 1080×2400 z emulatora Android 36 / 16 KB. Kontrola natywna i wizualna zakończona. Szczegóły: [zbiorczy raport](catalogue-native-and-store-followup-2026-12-12.md). Aktualizacja sklepowa pozostaje osobnym krokiem.
