# Projektowanie wnętrz

Stan na 2027-01-01. Funkcje z gałęzi `cursor/room-interior-designer-1ffa` (f386f844) dołączono do kodu wydania c623b67. Migracja 015 tworzy tabelę `room_designs`. Starsze dane aplikacji pozostają w bazie.

## Praca z pokojem

1. Na stronie startowej wybierz **Projektowanie wnętrz** i rodzaj pomieszczenia lub gotową aranżację.
2. Ustaw nazwę, wymiary, kształt i opcjonalnie powiązanie z istniejącym remontem. W zakładce **Pokój** zmienisz również położenie wnęki, wycięcie narożnika, drzwi i okna. Otwory leżą na najdłuższym odcinku wybranej ściany.
3. W **Meblach** wyszukaj wyposażenie i ustaw je na planie. Widok 3D pokazuje poglądowy układ, kolor, format i wzór. Modele mebli są ogólne.
4. W **Materiałach** wybierz podłogę, wszystkie ściany albo jedną stronę. Wpisz „czarna płytka”, „czarne płytki 60 x 60” lub numer produktu. Karty z gotowymi parametrami pozwalają zastosować wykończenie jednym dotknięciem. Przy innych wynikach sprawdź przeznaczenie produktu i podaj rzeczywiste wymiary oraz metraż paczki. Pozycję bez wymiarów możesz dodać w sztukach do zakupów.
5. Jeśli brakuje modelu, do pola wyszukiwania możesz wkleić link do karty w jednej z czterech sieci. Aplikacja rozpoznaje standardowe adresy produktów i usuwa parametry śledzące. Dla nieznanych kart podpowiada nazwę z adresu bez potwierdzania oferty. Sprawdź, czy produkt nadaje się na daną powierzchnię, i użyj **Ustaw wymiary** tylko dla płytki. Dla innych produktów wybierz **Do zakupów**. Obsługa linku działa też bez dostępu do katalogu online.
6. W **Materiałach → Produkty** są inne materiały i narzędzia. Dla obsługiwanych narzędzi przycisk **Sprawdź cenę** pobiera oferty zgodne z identyfikatorem i opakowaniem. Cena podana ręcznie ma pierwszeństwo.
7. **Zakupy** pokazują obmiar, zapas, pełne paczki lub puszki, ceny i brakujące wyceny. Można włączyć szacunek robocizny i przygotować wydruk. Powiązany projekt pozwala przenieść pozycje do listy remontu. Aktualizacja jest transakcyjna i osobna dla każdego pokoju. Zachowuje zakupy oznaczone jako kupione, posiadane i ręczne korekty. Robocizna nie jest pozycją zakupową.

## Pokrycie danych

| Źródło | Karty w indeksie | Karty w lokalnej wyszukiwarce płytek | Zakres |
| --- | ---: | ---: | --- |
| [Leroy Merlin](https://www.leroymerlin.pl/sitemap-index.xml) | 2 252 733 | 6 665 | 46 plików, także marketplace |
| [Merkury Market](https://www.merkurymarket.pl/sitemap.xml) | 97 022 | 957 | 10 plików |
| [Castorama](https://www.castorama.pl/static/customsitemapindex.xml) | 50 000 | 1 035 | 1 z 13 plików, kolejne zwracały HTTP 503 |
| [Bricomarché](https://www.bricomarche.pl/plytki-i-gresy/gresy/gres-szkliwiony) | 89 | 89 | Wybrane odnośniki do kart, pełny spis niedostępny (HTTP 403) |
| Łącznie | 2 399 844 | 8 746 | 7 621 odnośników do zdjęć w lokalnym zestawie |

Każdy rekord dotyczy karty jednego sklepu. Różne sklepy mogą oferować ten sam model. Typ płytki w indeksie jest przybliżony na podstawie tytułu. Zdjęcia wymagają połączenia i mogą być niedostępne. 48 wykończeń zawiera dane do obliczeń, w tym 41 z ceną zapisaną w katalogu. Osobne listy obejmują 260 materiałów i 284 narzędzia z bazy aplikacji. Indeks nie stanowi gwarancji kompletności, dostępności ani najniższej ceny. Brak ceny oznacza sumę częściową. Kosztorys wnętrza nie dolicza transportu.

Do pełnego pokrycia potrzebne są kompletne dane produktowe sieci z aktualizacjami, przeznaczeniem, powierzchnią paczki, EAN, ofertą, datą, stanem lokalnym i zgodą na wykorzystanie zdjęć. Dla Castoramy i Bricomarché potrzebny jest również pełny wykaz kart. Zmiany asortymentu wymagają odświeżenia indeksu. Importy nie uruchamiają się automatycznie.

## Odtworzenie katalogu

Wymagany Node.js 24 z SQLite FTS5. Wykonuj polecenia z katalogu repozytorium i użyj nowej lokalizacji poza repozytorium na każdy zrzut. Ustaw zmienne środowiskowe `MAPS` i `INDEX` na katalog XML i nowy plik SQLite. Nie nadpisuj działającej bazy.

```powershell
node scripts/designer-download.cjs $env:MAPS
node scripts/designer-brico.mjs $env:MAPS
node scripts/designer-index.mjs $env:MAPS $env:INDEX
node scripts/designer-verify.mjs $env:INDEX
node scripts/designer-pack.mjs $env:INDEX
```

Skrypt pobierania zgłasza kod błędu także dla niepełnego zestawu. Sprawdź każdy brak i porównaj liczniki z poprzednią wersją przed użyciem wyniku. Nie zastępuj pełniejszego indeksu niepełnym. Dodatkowe oficjalne spisy kart Bricomarché mogą trafić do podkatalogu `bricomarche` w numerowanych plikach XML od 1. Plik 0 jest zarezerwowany dla sprawdzonych kart. Zestaw offline jest generowany jako `artifacts/mobile/data/designer-tiles.json`. Nie dodawaj XML ani SQLite do Git.

## Konfiguracja i testy

- API używa `REMONT_DESIGNER_DB` lub wersjonowanego pliku `/data/remont-designer-20270101-v1.sqlite` na wolumenie Railway. Uruchom proces ponownie po podmianie wersji. Brak indeksu oznacza HTTP 503 i przejście klienta do bazy lokalnej.
- Produkcja korzysta z istniejącej ścieżki `/api/remont/designer/products`. Klient przesyła znormalizowane słowa `terms`, opcjonalny identyfikator sklepu `store` i kursor `after`. Parametr `EXPO_PUBLIC_DESIGNER_URL` może wskazywać pełny adres tego zasobu. Dla lokalnej wersji web Metro przy ustawionym `REMONT_DESIGNER_DB` udostępnia odpowiednik pod `/api/designer/products`.
- Wspólny backend PrzetargAI używa tego samego modułu zapytań w `backend/src/services/remont-designer.cjs`. Przy przebudowie całego modułu `remont-pricing.cjs` zachowaj jedną rejestrację trasy.
- W `artifacts/mobile` uruchom `pnpm run typecheck` i `pnpm test`. Osobne testy API i skrypt `designer-verify.mjs` sprawdzają wyszukiwanie, stronicowanie i brak danych.
- Test przeglądarkowy wymaga Playwright w środowisku testowym oraz lokalnej wersji aplikacji. Przykładowe wywołanie z repozytorium to `node scripts/designer-smoke.cjs http://127.0.0.1:8099/designer G:/Projekty/QA-remont 390 844`. Opcjonalne `QA_BROWSER` wskazuje Chrome, a `QA_CHECK_TOOL_PRICE=1` sprawdza ofertę narzędzia w sieci.
