# Projektowanie wnętrz

Stan na 2027-01-01. Funkcje z gałęzi `cursor/room-interior-designer-1ffa` (f386f844) dołączono do kodu wydania c623b67. Migracja 015 tworzy tabelę `room_designs`. Starsze dane aplikacji pozostają w bazie.

## Praca z pokojem

1. Na stronie startowej wybierz **Projektowanie wnętrz** i rodzaj pomieszczenia lub gotową aranżację.
2. Ustaw nazwę, wymiary, kształt i opcjonalnie powiązanie z istniejącym remontem. W zakładce **Pokój** zmienisz również położenie wnęki, wycięcie narożnika, drzwi i okna. Otwory leżą na najdłuższym odcinku wybranej ściany.
3. W **Meblach** dodaj wyposażenie i wybierz **Wybierz model**. Możesz wyszukać konkretny model, wybrać sklep lub wkleić link. Sprawdź szerokość, głębokość i wysokość w centymetrach i zatwierdź przyciskiem **Zastosuj na planie**. Jeśli produkt jest już na liście, jedna sztuka zostanie przeniesiona do wyposażenia. **Zmień model** pozwala edytować lub odłączyć produkt. Widok 3D przedstawia uproszczoną bryłę, a zdjęcie na karcie i liście zakupów przedstawia produkt sklepu.
4. W **Materiałach** wybierz podłogę, wszystkie ściany albo jedną stronę. Wpisz „czarna płytka”, „czarne płytki 60 x 60” lub numer produktu. Karty z gotowymi parametrami pozwalają zastosować wykończenie jednym dotknięciem. Przy innych wynikach sprawdź przeznaczenie produktu i podaj rzeczywiste wymiary oraz metraż paczki. Pozycję bez wymiarów możesz dodać w sztukach do zakupów.
5. Jeśli brakuje modelu, do pola wyszukiwania możesz wkleić link do karty w jednej z czterech sieci. Aplikacja rozpoznaje standardowe adresy produktów i usuwa parametry śledzące. Dla nieznanych kart podpowiada nazwę z adresu bez potwierdzania oferty. Sprawdź, czy produkt nadaje się na daną powierzchnię, i użyj **Ustaw wymiary** tylko dla płytki. Dla innych produktów wybierz **Do zakupów**. Obsługa linku działa też bez dostępu do katalogu online.
6. W **Materiałach → Produkty** są inne materiały i narzędzia. Dla obsługiwanych narzędzi przycisk **Sprawdź cenę** pobiera oferty zgodne z identyfikatorem i opakowaniem. Cena podana ręcznie ma pierwszeństwo.
7. **Zakupy** pokazują obmiar, zapas, pełne paczki lub puszki, ceny i brakujące wyceny. Można włączyć szacunek robocizny i przygotować wydruk. Powiązany projekt pozwala przenieść pozycje do listy remontu. Aktualizacja jest transakcyjna i osobna dla każdego pokoju. Zachowuje zakupy oznaczone jako kupione, posiadane i ręczne korekty. Robocizna nie jest pozycją zakupową.

## Jak czytać koszty

**Najniższy koszt** porównuje nakład na aktualnie wybraną powierzchnię, z zapasem i zaokrągleniem do pełnych opakowań. Wyniki bez ceny trafiają na koniec. Po zastosowaniu produktu sekcja **W całym pokoju** łączy powierzchnie pokryte tym samym materiałem i zaokrągla liczbę opakowań dopiero po zsumowaniu. Dlatego liczba paczek może być niższa od sumy oddzielnych wycen.

W przypadku obsługiwanych produktów Merkury Market przyciski **Sprawdź cenę paczki** i **Sprawdź dane** odczytują dane z karty. Wynik może pochodzić z pamięci podręcznej z ostatnich sześciu godzin. Dla tej samej paczki wyświetla się różnica względem kosztorysu. Nową cenę lub wymiary trzeba przyjąć. Bez potwierdzenia jednostki lub przy sprzecznych danych aplikacja nie podmienia ceny. Ceny z pozostałych sieci w katalogu wykończeń i modeli to datowane odczyty. Dla nieznanych cen można podać własne kwoty.

## Pokrycie danych

| Źródło | Karty w indeksie | Karty w lokalnej wyszukiwarce płytek | Zakres |
| --- | ---: | ---: | --- |
| [Leroy Merlin](https://www.leroymerlin.pl/sitemap-index.xml) | 2 252 733 | 6 665 | 46 plików, także marketplace |
| [Merkury Market](https://www.merkurymarket.pl/sitemap.xml) | 97 022 | 957 | 10 plików |
| [Castorama](https://www.castorama.pl/static/customsitemapindex.xml) | 50 000 | 1 035 | 1 z 13 plików, kolejne zwracały HTTP 503 |
| [Bricomarché](https://www.bricomarche.pl/plytki-i-gresy/gresy/gres-szkliwiony) | 89 | 89 | Wybrane odnośniki do kart, pełny spis niedostępny (HTTP 403) |
| Łącznie | 2 399 844 | 8 746 | 7 621 odnośników do zdjęć w lokalnym zestawie |

Każdy rekord dotyczy karty jednego sklepu. Różne sklepy mogą oferować ten sam model. Typ płytki w indeksie jest przybliżony na podstawie tytułu. Zdjęcia wymagają połączenia i mogą być niedostępne. Niezależnie od wyszukiwarki kart w aplikacji dostępne są zestawy z parametrami do projektowania. Nie należy dodawać ich liczebności do rozmiaru indeksu.

| Zestaw | Pozycje | Z ceną | Z adresem zdjęcia |
| --- | ---: | ---: | ---: |
| Wykończenia po połączeniu danych według karty | 1 007 | 881 | 1 006 |
| Wyposażenie z trzema wymiarami, 17 typów | 115 | 114 | 115 |

Na karcie [Gres Stoneline Outdoor Light Grey 30/60](https://www.merkurymarket.pl/produkt/gres-stoneline-outdoor-light-grey-3060,219528.html) sklep używał zastępczej grafiki. W aplikacji taki produkt ma podgląd wzoru. Przy imporcie ceny i parametrów bez nowego zdjęcia generatory zachowują poprzedni adres dla tej samej karty.

Wśród wykończeń 970 kart płytek przeszło kontrolę przeznaczenia, wymiarów i pokrycia paczki. Dla 13 kart cenę paczki obliczono ze stawki za m². Przykładowe wyszukiwanie „czarna płytka” dla łazienki zwraca 103 gotowe wykończenia podłogi i 86 ściany. Niektóre pasują do obu powierzchni. Osobne listy obejmują 260 materiałów i 284 narzędzia z bazy aplikacji. Indeks nie stanowi gwarancji kompletności, dostępności ani najniższej ceny. Brak ceny oznacza sumę częściową. Kosztorys wnętrza nie dolicza transportu.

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

### Parametry materiałów i wyposażenia

Używaj nowych katalogów obserwacji poza repozytorium. Skrypty pomijają już odczytane karty. Ostatni argument liczbowy ogranicza liczbę odczytów płytek lub pozycji na rodzaj wyposażenia. Import kart Merkury Market wymaga dostępu do publicznych stron sklepu. Po odmowie dostępu nie kontynuuj odczytów.

```powershell
node scripts/designer-merkury.mjs $env:TILES 10
node scripts/designer-finishes.mjs $env:TILES
node scripts/designer-furniture.mjs $env:INDEX $env:MODELS 4
node scripts/designer-models.mjs $env:MODELS
```

Generatory zachowują poprzednie rekordy z plików `designer-finishes.ts` i `designer-models.ts`. Każdy odczyt ma adres źródła, datę, identyfikator sklepu i walutę. Opcjonalne kolejne ścieżki po katalogu obserwacji przyjmują tablice JSON z danymi z kart pozostałych sklepów. Pola opisują funkcje `add` obu generatorów. Przed aktualizacją sprawdź liczbę pominiętych pozycji, stare karty i spójność jednostek. Nie formatuj wygenerowanych tablic automatycznie, bo generator czyta po jednym rekordzie na linię.

## Konfiguracja i testy

- API używa `REMONT_DESIGNER_DB` lub wersjonowanego pliku `/data/remont-designer-20270101-v1.sqlite` na wolumenie Railway. Uruchom proces ponownie po podmianie wersji. Brak indeksu oznacza HTTP 503 i przejście klienta do bazy lokalnej.
- Produkcja korzysta z istniejącej ścieżki `/api/remont/designer/products`. Klient przesyła znormalizowane słowa `terms`, opcjonalny identyfikator sklepu `store` i kursor `after`. Parametr `EXPO_PUBLIC_DESIGNER_URL` może wskazywać pełny adres tego zasobu. Dla lokalnej wersji web Metro przy ustawionym `REMONT_DESIGNER_DB` udostępnia odpowiednik pod `/api/designer/products`.
- Wspólny backend PrzetargAI używa tego samego modułu zapytań w `backend/src/services/remont-designer.cjs` i odczytu danych w `remont-product-facts.cjs`. Zapytanie `?store=merkurymarket&facts=151995` działa wyłącznie dla SKU pochodzącego z indeksu. Serwer ustala adres samodzielnie. Przy przebudowie całego modułu `remont-pricing.cjs` zachowaj jedną rejestrację trasy.
- W `artifacts/mobile` uruchom `pnpm run typecheck` i `pnpm test`. Osobne testy API i skrypt `designer-verify.mjs` sprawdzają wyszukiwanie, stronicowanie i brak danych.
- Test przeglądarkowy wymaga Playwright w środowisku testowym oraz lokalnej wersji aplikacji. Przykładowe wywołanie z repozytorium to `node scripts/designer-smoke.cjs http://127.0.0.1:8099/designer G:/Projekty/QA-remont 390 844`. Opcjonalne `QA_BROWSER` wskazuje Chrome, a `QA_CHECK_TOOL_PRICE=1` sprawdza ofertę narzędzia, cenę paczki płytek oraz odczyt wymiarów i ceny kabiny w sieci. Test celowo symuluje też awarię katalogu.
- Na telefonie **Światło i kadr** rozwija opcje sceny. Otwarty panel edycji zajmuje miejsce planu 2D w trybie podwójnym. Dotknięcie **Oba** przywraca pełny widok planu i bryły.
