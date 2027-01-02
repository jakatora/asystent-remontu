# Projektowanie wnętrz

Stan na 2027-01-02. Funkcje z gałęzi `cursor/room-interior-designer-1ffa` (f386f844) dołączono do kodu wydania c623b67. Migracja 015 tworzy tabelę `room_designs`. Starsze dane aplikacji pozostają w bazie.

## Praca z pokojem

W gotowej kuchni w kształcie L cztery krzesła stoją po dwóch stronach stołu. Na planie 2D niebieskie pole za krzesłem pokazuje miejsce na odsunięcie go od stołu. Aplikacja sprawdza, czy strefa pozostaje wolna od przeszkód i nie wchodzi w przejście przy drzwiach. Dla mebli ustawionych pod kątem innym niż wielokrotność 90° pozostaje zwykła kontrola przestrzeni z przodu. W gotowej łazience drzwi znajdują się między umywalką a pralką. Te zmiany układu dotyczą nowych aranżacji. Zapisane pokoje zachowują swoje wymiary, meble i położenie drzwi.

1. Na stronie startowej wybierz **Projektowanie wnętrz** i rodzaj pomieszczenia lub gotową aranżację.
2. Ustaw nazwę, wymiary, kształt i opcjonalnie powiązanie z istniejącym remontem. W zakładce **Pokój** zmienisz również położenie wnęki, wycięcie narożnika, drzwi i okna. Otwory leżą na najdłuższym odcinku wybranej ściany.
3. W **Meblach** dodaj wyposażenie i wybierz **Wybierz model**. Możesz wyszukać konkretny model, wybrać sklep lub wkleić link. Sprawdź szerokość, głębokość i wysokość w centymetrach i zatwierdź przyciskiem **Zastosuj na planie**. Jeśli produkt jest już na liście, jedna sztuka zostanie przeniesiona do wyposażenia. **Zmień model** pozwala edytować lub odłączyć produkt. Widok 3D przedstawia uproszczoną bryłę, a zdjęcie na karcie i liście zakupów przedstawia produkt sklepu.
4. W **Materiałach** wybierz podłogę, wszystkie ściany albo jedną stronę. Wpisz „czarna płytka”, „czarne płytki 60 x 60” lub numer produktu. Karty z gotowymi parametrami pozwalają zastosować wykończenie jednym dotknięciem. Przy innych wynikach sprawdź przeznaczenie produktu i podaj rzeczywiste wymiary oraz metraż paczki. Pozycję bez wymiarów możesz dodać w sztukach do zakupów.
5. Jeśli brakuje modelu, do pola wyszukiwania możesz wkleić link do karty w jednej z czterech sieci. Aplikacja rozpoznaje standardowe adresy produktów i usuwa parametry śledzące. Dla nieznanych kart podpowiada nazwę z adresu bez potwierdzania oferty. Sprawdź przeznaczenie produktu. W opcji **Ustaw wymiary** wybierz płytki, panele, farbę lub tapetę i uzupełnij dane z opakowania. Produkty bez obmiaru dodasz przez **Do zakupów**. Obsługa linku działa też bez dostępu do katalogu online.
6. W **Materiałach → Produkty** są inne materiały i narzędzia. Dla obsługiwanych narzędzi przycisk **Sprawdź cenę** pobiera oferty zgodne z identyfikatorem i opakowaniem. Cena podana ręcznie ma pierwszeństwo.
7. **Zakupy** pokazują obmiar, zapas, pełne paczki lub puszki, ceny i brakujące wyceny. Można włączyć szacunek robocizny i przygotować wydruk. Powiązany projekt pozwala przenieść pozycje do listy remontu. Aktualizacja jest transakcyjna i osobna dla każdego pokoju. Zachowuje zakupy oznaczone jako kupione, posiadane i ręczne korekty. Robocizna nie jest pozycją zakupową.

## Przesuwanie mebli i cofanie zmian

Wybierz **2D** i przeciągnij mebel palcem lub myszą. Możesz go złapać również za napis. Czerwone oznaczenie sygnalizuje konflikt z wyposażeniem lub brak miejsca. Jeżeli po przesunięciu układ jest gorszy, użyj **Cofnij**. Jedno naciśnięcie przywraca położenie sprzed całego ruchu. **Ponów** odtwarza pozycję końcową. Na komputerze działają również **Ctrl+Z** i **Ctrl+Shift+Z**.

Historia obowiązuje w otwartym edytorze. Po ponownym otwarciu projektu zobaczysz zapisane położenie mebli. Historia cofania zaczyna się wtedy od nowa.

## Wzory płytek ze zdjęć

1. W łazience wybierz **Materiały → Podłoga**, wpisz „czarna płytka” lub „Kazan Gold Black” i naciśnij **Przymierz wzór**. Na ścianach sprawdź np. glazurę Scarlet o kodzie 5902610514098. Wybór strony w przymiarce wszystkich ścian zmienia oglądany fragment. Przycisk zapisu podaje, gdzie znajdzie się materiał.
2. Przełączaj **Zdjęcie sklepu** i **Plan docinek**. Przyjrzyj się krawędziom i otworom. Wybierz kierunek, przesunięcie rzędów, początek układania, szerokość i kolor fugi. Kierunek i siatka są wspólne dla ścian. Podłoga ma odrębne ustawienia. Obrót i powiększenie zdjęcia dotyczą jednego produktu w całym pokoju. Nie zmieniają wymiarów, ilości ani kosztu.
3. Na dole zobaczysz powierzchnię, ilość z zapasem i koszt samego produktu, jeśli znana jest cena. Zamknij okno bez zmian lub zastosuj wybór i obejrzyj pomieszczenie w 3D. Jedno cofnięcie przywraca poprzedni materiał i układ. Transport sprawdzisz we wspólnych zakupach.

Powielamy jedną próbkę. Użylenie, rozkład dekorów i odcień partii mogą być różne. Przy braku zdjęcia pozostaje schemat docinek i kolor poglądowy w 3D. W przeglądarce zdjęcia Merkury Market widać w przymiarce, a w 3D zastępuje je przybliżony wzór. Do użycia zdjęć na tej powierzchni WebGL potrzebowałby zgody serwera na odczyt przez przeglądarkę.

## Wzór i wykończenie materiału

W **Materiałach** wybierz **Podłoga** lub **Ściany**. Po wpisaniu „czarna płytka” otwórz **Filtry** i wybierz **Marmur** oraz **Połysk**. Liczba obok opcji pokazuje, ile materiałów zostanie po jej wybraniu z uwzględnieniem pozostałych kryteriów. Po zamknięciu filtrów dotknij wybranego wzoru lub wykończenia, żeby usunąć tylko to ograniczenie.

Możesz też wpisać „panele z efektem kamienia”, „czarna płytka matowa”, „gres z połyskiem” lub „farba półmatowa”. Opis widać na liście, w porównaniu próbek, przy wyborze zamiennika i po ponownym otwarciu projektu. Półmat, satyna i półpoler mają oddzielne filtry. Wyszukiwanie „mat i połysk” dotyczy płytek łączących oba wykończenia.

**Zakres filtrów** obejmuje materiały z obmiarem. Jeśli sklep nie podaje połysku panelu, panel nadal można znaleźć po wzorze lub nazwie. Brak etykiety oznacza, że w klasyfikacji brakuje danych albo pasującego określenia. Dodatkowe oferty online są wyszukiwane po nazwach sklepów i produktów. Przed zakupem sprawdź próbkę w świetle swojego pomieszczenia.

## Wyszukiwanie płytek po wymiarze

W łazience wejdź w **Materiały → Podłoga**, wpisz „czarne płytki do łazienki” i wybierz jeden z popularnych formatów. Wyszukiwarka przyjmuje również „czarna płytka 60 na 120 cm”, „120×60”, „60/120”, „600x1200 mm” i „0,6 × 1,2 m” jako różne zapisy wymiaru przy nazwie płytki. Kolejność boków nie zmienia listy dopasowań. Kierunek układania ustawiasz osobno. Zamiana boków nie dotyczy mebli, okien ani drzwi.

Wyniki obejmują wymiar z nazwy handlowej i wymiar z danych technicznych. W katalogu z 2027-01-01 wyszukiwanie czarnej płytki 60 × 120 cm na podłogę łazienki daje 54 wyniki. Filtr **Tylko dokładny wymiar** pozostawia 51 z wymiarem 60 × 120 cm w karcie. Ukrywa też dalsze wyniki bez zweryfikowanych parametrów. Przy rozbieżności karta wyświetla wymiar do obmiaru, na przykład 59,7 × 119,7 cm w przypadku [Atlet GoodHome](https://www.castorama.pl/gres-morozoodporny-atlet-goodhome-60-x-120-cm-czarny-1-43-m2/5063022738301_CAPL.prd). **Usuń wymiar** przywraca pozostałe słowa i zachowuje wybór sklepu.

## Mozaiki na sztuki i płytki na paczki

W kuchni otwórz **Materiały** i wyszukaj czarną mozaikę [Paradyż Altea](https://www.castorama.pl/mozaika-prasowana-altea-ceramika-paradyz-29-8-x-29-8-cm-nero/3663602238423_CAPL.prd) po numerze 3663602238423. Dla podłogi o powierzchni 10,80 m² z zapasem 10% potrzeba 11,88 m². Jeden arkusz ma 29,8 × 29,8 cm, co daje 0,088804 m² z wymiarów. Aplikacja zaokrągla wynik do 134 sztuk. Przy cenie 27,98 zł za sztukę z 2027-01-01 wartość pozycji wynosi 3 749,32 zł. Przed zakupem sprawdź powierzchnię krycia podaną na arkuszu. Stawka sklepu za m² może być oparta na innym zaokrągleniu. Do kosztu trafiają sztuki razy cena sztuki.

Dla [Sabaudii](https://www.castorama.pl/glazura-sabaudia-32-8-x-89-8-cm-black-1-77-m2/5900199215627_CAPL.prd) na ścianę jednostką zakupu jest paczka 1,77 m². Gdy sklep nie podaje liczby płytek w kartonie, obmiar korzysta z powierzchni paczki. **Zakupy → Oblicz ilość** przenosi pozycję na plan i zastępuje wcześniejszą ręcznie wybraną ilość.

Przy produktach bez kompletu danych wybierz **Ustaw parametry**. Dla płytki [SILK](https://www.leroymerlin.pl/produkty/plytki-hydrauliczne-cementowe-silk-zlamana-biel-20-x-20-cm-opakowanie-24-sztuki-0-96-m2-91904427.html) przycisk **Wstaw z nazwy** wpisuje wymiary 20 × 20 cm i 0,96 m² za 24 płytki. Bez jednostki obok wymiarów użyj **Przyjmij w cm** tylko po sprawdzeniu etykiety. Przyciski **Za paczkę**, **Za sztukę** i **Za m²** zależą od formy sprzedaży. Zmiana podstawy ceny czyści pole. Kwotę za m² aplikacja przelicza na bieżąco i zaokrągla do grosza za całą jednostkę zakupu.

## Oszczędności na płytkach

Wybierz pokój i otwórz **Materiały**. Zastosuj płytkę z ceną, np. Solace Black 60 × 60 cm. Wybierz powierzchnię, wpisz „czarna płytka” i naciśnij **Tylko tańsze**. Na początku listy zobaczysz największą oszczędność na płytkach w tym pokoju. Aby wrócić do wszystkich wyników, naciśnij **Domyślnie**.

- Zielona kwota pokazuje, o ile spadnie koszt płytek po zmianie. Szara kwota na zwykłej liście oznacza dopłatę. **Najniższy koszt** sortuje po cenie materiału na wskazaną powierzchnię.
- Przykład z 2027-01-01. Na podłogę 3,20 × 2,20 m przy zapasie 10% potrzeba 6 paczek Solace za 941,76 zł. Po wybraniu [Color Vibe](https://www.leroymerlin.pl/produkty/gres-szkliwiony-color-vibe-graphite-mat-59-8x59-8-gat-i-cersanit-78157343.html) potrzeba 8 paczek za 769,52 zł. Różnica wynosi 172,24 zł.
- Jeśli ten sam wzór pokrywa też północną ścianę, potrzeba łącznie 11 paczek Solace. Zmieniając samą ścianę, oszczędzasz cenę 5 paczek poprzedniego wzoru pomniejszoną o koszt dodatkowych paczek nowego wzoru. Aplikacja uwzględnia otwory, wybrany fragment ściany, zapas i ceny wpisane przez użytkownika.

Porównanie dotyczy samych okładzin. Klej, fuga, robocizna, transport i wspólne zamówienia z innych pokoi mogą zmienić końcowy koszt remontu. Gdy brakuje ceny, na liście jest ręcznie dodana pozycja tego produktu lub zmieniasz farbę na płytki, aplikacja pomija porównanie. Cena z dnia odczytu może się zmienić.

## Opakowania Merkury Market i przesyłki z Leroy Merlin

W **Materiałach → Produkty** wpisz nazwę, numer artykułu z etykiety, numer karty lub link. Na przykład w kuchni po wpisaniu **3513431** pojawi się [mozaika Diamand Black](https://www.merkurymarket.pl/produkt/mozaika-diamand-black-small-mms-1843-3030,163338.html). Pojedynczy arkusz kosztował 16,90 zł, a najmniejsza dostępna paczka 22 sztuk kosztowała 371,80 zł według karty z 2027-01-01.

1. Wybierz **Ustaw parametry**. Jeśli sprzedawca podaje wymiary, ale pomija metraż, sprawdź krycie na etykiecie. Dla arkusza prostokątnego możesz wybrać **Przyjmij z wymiarów**. Zmiana wymiarów usuwa taki szacunek. Przy elementach nieregularnych wpisz powierzchnię krycia podaną przez producenta.
2. Przy wymiarach 30 × 30 cm i 22 arkuszach szacunek wynosi 1,98 m² na paczkę. Do pokrycia 32,12 m² ścian z 10% zapasu potrzeba 18 paczek. W **Zakupach → Ściany** zobaczysz 396 sztuk i 6 692,40 zł za materiał. Fuga, klej i transport są osobnymi kosztami.
3. **Sprawdź cenę paczki** lub **Sprawdź cenę sztuki** porównuje zgodne jednostki. Nową cenę można zapisać osobno. Jeśli sklep podaje różne metraże, projektant pokazuje wartości z tabeli i koszyka, a obmiar pozostaje zablokowany.

W **Zakupach z pokoi** rozpoznane oferty partnerów Leroy Merlin mają oddzielne grupy. Jeśli przy karcie widzisz **Tylko online**, koszt przesyłki wymaga potwierdzenia u sprzedawcy również po wybraniu odbioru własnego. Przy brakującej stawce zobaczysz sumę częściową.

## Przeglądanie bez wpisywania nazwy

W **Materiały → Produkty** pozostaw wyszukiwarkę pustą. Wybierz **Przeglądaj kategorie** lub stuknij nazwę sklepu. W czternastu działach dostępne są karty zapisane w aplikacji. Wybierz na przykład **Narzędzia → Pomiary** i wpisz w polu działu „poziomice 600 mm MAAN” lub kod 5907776919527. Użyj **Tylko z ceną**, aby pominąć pozycje bez wyceny. Rosnące sortowanie ceny dotyczy jednej jednostki sprzedaży, np. sztuki. Używa ceny widocznej w projekcie. Paczki mogą mieć różną zawartość. Do porównania kosztu pokrycia podłogi lub ścian służy obmiar. Tryb **Narzędzia → Narzędzia ze sklepów** zawiera rozpoznane narzędzia.

Po wybraniu **Do zakupów** naciśnij **Ilość** i wpisz liczbę całkowitą od 1 do 9999. Na karcie zobaczysz wartość pozycji przed zapisem. Narzędzia możesz współdzielić przy łączeniu kilku pokoi. Taśmy, folie, kleje i pozostałe materiały zużywalne są sumowane.

### Wyszukiwanie po numerze na etykiecie

W **Katalogu online** wpisz od 6 do 14 cyfr. Nie musisz wybierać działu. Wcześniejszy wybór sklepu pozostaje aktywny. Wyczyść numer, aby wrócić do kategorii. Do wyszukiwania po nazwie służy pole **Nazwa, kod lub link**.

- Wpisz **Kod sklepu 3513539** lub **Nr karty 151995**, aby znaleźć gres Solace Black w Merkury Market. Ten sam produkt ma dwa różne oznaczenia.
- Wklej **EAN 4 003992 570830**, aby zobaczyć panele Dąb Lugano w Castoramie i Bricomarché. Sprawdź datę ceny, zawartość paczki i dostawę przed porównaniem kwot.
- Gdy na karcie widnieją dwa kody EAN, aplikacja wyszukuje ją po obu numerach. Porównaj kod z opakowaniem. Na wydruku pozostaną oba numery bez kodu kreskowego.

Na pierwszej stronie przy wyszukiwaniu po numerze aplikacja uzupełnia wyniki o pasujące karty z pamięci, jeśli sklep nie odpowie lub indeks nie ma jeszcze nowego kodu. Przy błędzie wybierz **Ponów**. Zdjęcia spoza pamięci podręcznej wymagają połączenia. Wyszukiwanie po nazwie łączy źródła według sklepu i SKU. Indeks v12 obejmuje 3 018 kart Bricomarché. W działach pozostało 3 015 kart z tego indeksu po odjęciu trzech archiwalnych. Osobno dodaliśmy klej VOX 290 ml.

Zestawienie działów z 2027-01-02, po odjęciu powtórzeń w obrębie sklepu oraz pozycji oznaczonych jako wycofane. To osobne podsumowanie lokalnego katalogu. Nie dodawaj go do wielkości indeksu.

| Sieć | W działach | Z ceną | Z adresem zdjęcia | Dodatkowe wyniki płytek |
| --- | ---: | ---: | ---: | ---: |
| Castorama | 2 721 | 2 458 | 2 586 | 0 |
| Leroy Merlin | 5 283 | 4 987 | 5 272 | 313 |
| Merkury Market | 13 801 | 13 766 | 13 797 | 0 |
| Bricomarché | 3 016 | 1 385 | 2 831 | 0 |
| Łącznie | 24 821 | 22 596 | 24 486 | 313 |

W łazience liczba dostępnych kart jest mniejsza ze względu na wymagania pomieszczeń mokrych. W **Płytki → Więcej płytek** bez filtra ceny są dodatkowe karty z nazwą wskazującą na okładzinę. Dla 313 z nich są dostępne adresy zdjęć. Nazwa nie potwierdza parametrów technicznych. Wybierz **Ustaw parametry**, sprawdź przeznaczenie produktu i uzupełnij dane z opakowania. Zmiana powierzchni zachowuje wprowadzone wymiary. Dla glazury i opisów wyłącznie ściennych pomijamy obmiar podłogi. Wykładziny, naklejki, osprzęt i tapety z motywem mozaiki nie powinny trafiać do tej sekcji. Wyszukiwanie działa również w szerszym indeksie i może zwrócić samą kartę do zakupów.

- Dotknij miniatury z podpisem **Zdjęcie**, aby zobaczyć większy obraz i nazwę produktu bez zmiany projektu. Wybór materiału jest osobną czynnością. Podczas pobierania widać wskaźnik, a przy braku zdjęcia wzór poglądowy lub ikonę.
- **Na podłogę** lub **Na wszystkie ściany** stosuje wybrany materiał do obmiaru. Żeby zmienić pojedynczą ścianę, najpierw zaznacz jej kierunek w **Ściany**. Przycisk na karcie pokaże nazwę tej ściany. Materiały oznaczone do suchych pomieszczeń nie mają tych akcji w łazience.
- Przy przenoszeniu odświeżonej ceny paczki do obmiaru aplikacja sprawdza sklep, SKU, jednostkę i metraż. Nie zastępuje ręcznych korekt.
- **Wstaw na plan** otwiera wymiary wybranego modelu. Domyślna opcja **Dodaj osobno** zachowuje istniejące wyposażenie. Można też wskazać podobny element do zastąpienia, w tym wannę zamiast prysznica albo odwrotnie. Umieszczenie przy ścianie uwzględnia okna i drzwi. Sprawdź dostęp do przyłączy. Gdy model się nie mieści, stan pokoju i zakupów pozostaje bez zmian. Udana zamiana aktualizuje obie listy i można ją cofnąć jednym krokiem.

## Katalog online

W **Materiały → Produkty → Katalog online** wybierz dział lub wpisz rodzaj, na przykład „plafony”. Działy związane z wybranym pokojem są wyżej na liście. Są tu skróty do 140 rodzajów produktów w 13 działach. Pełna wyszukiwarka w zakładce **Produkty** obsługuje także pozostałe nazwy.

1. Wybierz **Płytki → Czarne płytki**. Na 2027-01-01 indeks zawierał 376 pasujących nazw w czterech sieciach. Wyniki mogą obejmować akcesoria. Liczba dopasowań nie potwierdza stanu magazynowego ani możliwości ułożenia produktu na podłodze.
2. Zawęź wyniki według sklepu, koloru, rozmiaru lub numeru produktu. Na stronie jest do 12 kart dobieranych kolejno z poszczególnych sieci. Najpierw widać karty z ceną i zdjęciem. Każdy sklep pamięta swoją pozycję. Gdy jeden sklep nie odpowiada, możesz oglądać pozostałe, użyć **Ponów** lub wrócić do zapisanych kart.
3. Dla produktów rozpoznanych po samej nazwie sprawdź sposób rozliczenia. Po dodaniu do zakupów kliknij **Ilość** i wybierz **Materiał** lub **Narzędzie**. Narzędzia można później współdzielić między pokojami.

## Własna cena paczki

W **Materiałach** wybierz **Podłoga** lub **Ściany**. Przy płytce bez potwierdzonej ceny naciśnij **Wpisz cenę paczki**. Możesz to zrobić w wynikach wyszukiwania przed wyborem wzoru albo na karcie już użytej płytki. Kwota dotyczy jednego pokoju.

- Dla [Toronto Super Black](https://www.bricomarche.pl/gres-szkliwiony-toronto-super-black-60-x-60-cm-egen) możesz podać cenę paczki lub metra kwadratowego. Aplikacja zaokrągla cenę każdej paczki do groszy i mnoży ją przez potrzebną liczbę opakowań.
- Jeśli sklep podaje cenę jednej płytki, jak przy [dekorze Lumiere](https://www.castorama.pl/gres-lumiere-60-x-120-cm-classic-leaf-dekor/5063022515650_CAPL.prd), sprawdź liczbę sztuk w opakowaniu i wybierz **Za sztukę**. Przy rozbieżnych danych, jak dla [Puro](https://www.castorama.pl/gres-mrozoodporny-szkliwiony-puro-60-x-120-cm-black-lapato-1-44-m2/5902767924603_CAPL.prd), potwierdź metraż i cenę pełnej paczki.
- **Wstaw** wypełnia pole. Dopiero **Zapisz cenę paczki** zmienia porównanie, filtry i koszt zastosowanej płytki. Aby wrócić do wcześniejszej wyceny, użyj **Zmień cenę** i **Usuń moją cenę**. Usunięcie możesz cofnąć.

## Porównanie wykończeń przed zakupem

W **Materiałach** wybierz **Podłoga** lub **Ściany**, wpisz nazwę i wybierz **Z dostawą**. Po podaniu kodu i ewentualnym wyborze miejscowości na początku listy zobaczysz najniższe sumy za potrzebne opakowania i transport. Lista dotyczy zakupu jednego materiału z zapasem na wskazaną powierzchnię. Oferty z nieznanym kosztem wysyłki są niżej. Przycisk **Najniższy koszt** porównuje same materiały.

W **Porównaj w pokoju** możesz przełączyć wycenę dostawy. Przy każdej próbce widać koszt oddzielnego zakupu tego materiału na cały pokój. Niżej **Pokaż dostawy** rozbija zakupy do pokoju według sprzedawców. Aplikacja łączy paczki, pomija rzeczy już posiadane i sprawdza progi bezpłatnej dostawy. Wskaże najtańszy wariant z transportem dopiero po uzyskaniu pełnych wycen. Brakujące kwoty pozostają opisane przy sumie częściowej.

1. Wybierz **Materiały → Podłoga** lub **Ściany** i na karcie dotknij **Porównaj w pokoju**. Można zachować po trzy próbki dla podłogi i dla ścian. Zmiana filtra sklepu ani ponowne otwarcie pokoju nie usuwa zapisanych próbek.
2. **Dodaj próbkę** wraca do listy, gdzie możesz wskazać następny materiał. Przy czwartej propozycji wybierasz kartę A, B lub C do zastąpienia. Wymiana lub usunięcie próbki nie zmienia zastosowanego materiału.
3. Przełączaj próbki i **Przed zmianą**, obracaj pokój lub wybierz **Z góry**. Dla ścian możesz zobaczyć rysunek od frontu z zakresem płytek i otworami. Przy nieregularnym obrysie rysunek pokazuje najdłuższy odcinek. Kolor i wzór w 3D są poglądowe. Dotknij zdjęcia wybranej karty, by obejrzeć fotografię ze sklepu.
4. Koszt materiału uwzględnia wszystkie jego zastosowania w pokoju. Opis przy zdjęciu podaje ilość dla wybranej powierzchni. Różnice kwot dotyczą całego pokoju, w tym wspólnych paczek, materiałów pomocniczych i własnych cen. Bez włączonej dostawy można porównać warianty, jeśli każda próbka ma cenę i dodatni obmiar, a pozostałe pozycje bez ceny są identyczne. Po włączeniu dostawy potrzebne są pełne wyceny zakupów i transportu. Oba tryby pomijają robociznę.
5. Dopiero **Zastosuj** przenosi wybraną opcję na plan i do zakupów. Wspólny koszt z transportem sprawdź w **Zakupach z pokoi**.

## Układ i docinki płytek

W **Materiały** wybierz płytkę na podłogę albo ścianę. Otwórz **Układ i docinki płytek** nad nazwą wybranego produktu. Porównaj start od krawędzi i od środka, obróć format prostokątny o 90° lub przesuń kolejne rzędy o ½ albo ⅓. Wybierz szerokość fugi od 0 do 12 mm i jeden z czterech kolorów. Przy 0 mm obmiar pomija szerokość spoiny. Na wizualizacji granice pozostają widoczne.

- Zielone pola to całe płytki. Pomarańczowe są prostokątnymi docinkami. Stuknij wymiar pod rysunkiem, aby podświetlić pasujące pola. Fiolet oznacza kształty przy otworach i narożnikach, które należy sprawdzić w pomieszczeniu.
- Dla docinek prostokątnych poniżej 5 cm aplikacja pokazuje ostrzeżenie. Jeśli zmiana początku układu zwiększa minimalną szerokość bez dodatkowych nietypowych pól, pokazuje też wynik porównania. Na odcinku 242 cm przy płytce 60 cm bez fugi alternatywą dla paska 2 cm są dwa skrajne pasy po 31 cm.
- Plan uwzględnia wnęki, narożniki, strefy, okna i drzwi. Odcinki ścian mają własne rysunki. Liczby dotyczą wszystkich odcinków wybranej strony. Ustawienia podłogi są oddzielne. Ściany z płytkami mają wspólną fugę, kierunek, przesunięcie i sposób centrowania.
- **Zastosuj układ** zapisuje zmiany jako jeden krok historii. Zamknięcie krzyżykiem odrzuca podgląd. W **Zakupy → Eksportuj kosztorys** pojawia się schemat z wymiarami i liczbą pól.

Wymiary są nominalne. Nie uwzględniają luzu obwodowego, szerokości cięcia, krzywizn ani ponownego użycia odpadów. Liczby pól nie przeliczamy na kartony. Liczbę kartonów wyznacza metraż netto z zapasem. Dla siatki przekraczającej limit 6 000 pól obliczeniowych pozostaje obmiar bez szczegółowego rysunku.

### Kolor i zużycie fugi

**Mozaika** ma spoiny również wewnątrz arkusza. W **Układ i docinki płytek** wpisz całkowite zużycie fugi w kg/m² z etykiety, wybierz kolor i naciśnij **Zastosuj układ**. Dla przykładowego zużycia 1,2 kg/m² na 10,80 m² potrzeba 12,96 kg, czyli 7 paczek po 2 kg. Wartość jest zapamiętana dla wybranej mozaiki osobno na podłodze i na ścianach. Ściany z tym samym produktem mają wspólne ustawienie. Bez podanego zużycia w zakupach pozostaje pozycja bez wyceny. Można tam wpisać koszt fugi za m².

Plan 2D i docinki pokazują granice arkuszy. Drobny wzór w 3D jest poglądowy. Zmiana odstępu między arkuszami wpływa na rysunek. Jeśli zmienia też zużycie, zaktualizuj pole kg/m². Przy doborze kleju sprawdź zużycie dla mozaiki na opakowaniu i dostosuj je w zakupach.

Dla **pozostałych płytek** przy szerokości od 1 do 12 mm ustaw głębokość spoiny dla podłogi i osobno dla ścian. Początkowe 7,5 mm to przykład z [karty technicznej Atlas, strona 6](https://www.atlas.com.pl/wp-content/uploads/2026/08/atlas_fuga_ceramiczna_plik_karta-techniczna.pdf#page=6). Głębokość trzeba dopasować do projektu. Obliczenie szacunkowe uwzględnia pole netto, oba wymiary płytki, szerokość i głębokość spoiny oraz gęstość 1 650 kg/m³. Gdy nie określono szerokości, pozostaje wcześniejszy szacunek 0,4 kg/m² i przykładowa fuga popielata.

Wybrane kolory odpowiadają kartom Castoramy dla opakowań 2 kg. Warianty to [biała 001](https://www.castorama.pl/fuga-ceramiczna-atlas-001-biala-2-kg/5905400572254_CAPL.prd), [jasnobeżowa 019](https://www.castorama.pl/fuga-ceramiczna-atlas-019-jasnobezowy-2-kg/5905400572308_CAPL.prd), [szara 035](https://www.castorama.pl/fuga-ceramiczna-atlas-035-szary-2-kg/5905400572452_CAPL.prd) i [grafitowa 037](https://www.castorama.pl/fuga-ceramiczna-atlas-037-grafitowy-2-kg/5905400572506_CAPL.prd). Zużycie tego samego koloru sumujemy przed zaokrągleniem. Różne kolory tworzą osobne pozycje w kosztorysie i zakupach. Odcienie na ekranie są orientacyjne.

## Płytki na części ściany

Nowa łazienka z domyślnymi ustawieniami zaczyna z podłogą z płytek bez ceny i modelu. Zapisane pokoje i jawnie wybrane style zachowują poprzednie ustawienia.

1. W **Materiałach → Ściany** wybierz stronę i płytkę. Otwórz **Zasięg płytek**. Możesz użyć całej ściany, wysokości 120 lub 180 cm albo pasa nad blatem od 90 do 150 cm. Dla wszystkich stron zmiana obejmuje wyłącznie ściany wykończone płytkami.
2. **Własny zakres** przyjmuje dolną i górną krawędź w centymetrach od podłogi. Na pojedynczej ścianie opcja **Fragment** pozwala podać również początek i koniec mierzone od lewej lub od góry planu. W pomieszczeniu z wnęką lub wycięciem fragment i otwory leżą na najdłuższym odcinku. Przy pełnej szerokości obmiar obejmuje także krótsze odcinki z tej samej strony.
3. **Dobierz farbę** pozwala wykończyć pozostałą część ściany. Jeżeli wcześniej wybrano farbę na całą ścianę, wraca ona poza pasem płytek. Identyczną farbę w pokoju sumujemy przed zaokrągleniem do puszek. Brak produktu lub ceny nie oznacza bezpłatnego malowania.
4. Wymiary na rysunku i wydruku dotyczą powierzchni netto. Odliczamy część otworów, która przecina daną strefę, łącznie z przypadkami nakładania się otworów. Do zamówienia doliczamy zapas. Rysunek jest poglądowy, nie zastępuje planu cięcia. Po zmniejszeniu pokoju pole wykraczające poza ścianę jest przycinane, a ustawienia pozostają zapisane.

Scenariusz `QA_ZONES=1` sprawdza pole przecinające okno, błędne wymiary, wybór farby, ponowne otwarcie, powrót do pełnej ściany oraz eksport rysunku i kosztorysu. Dla szerokości 1140 px zapisuje również PDF A4.

## Drzwi i okna

W **Pokój → Drzwi i okna** otwórz istniejący otwór albo dodaj nowy. Możesz też stuknąć otwór na rzucie 2D lub wybrać produkt w **Materiały → Produkty → Drzwi i okna**. Przy kilku otworach wskaż, w którym chcesz zastosować model. Przed zapisem sprawdź zaznaczony otwór na widoku ściany. Podawaj wymiary w centymetrach z dokładnością do milimetra. Dla ścian poziomych mierz od lewej strony planu, dla pionowych od góry.

- Filtry sklepu, strony zawiasów, ceny i wymiarów działają łącznie. Wpisz np. „białe drzwi 80 lewe”, numer produktu, kod kreskowy lub wklej adres karty. **Od najtańszych** porównuje sztuki bez transportu. Sprawdź, czy podana cena obejmuje ościeżnicę.
- [Drzwi Wanda z Bricomarché](https://www.bricomarche.pl/skrzydlo-wewnetrzne-wanda-kasztan-cosico-pokoj-80-l) mają nominalny rozmiar 80 i skrzydło 84,4 × 203,5 cm. [Wariant Vinci Nero z Leroy Merlin](https://www.leroymerlin.pl/produkty/drzwi-wewnetrzne-80-lewe-lazienkowe-dab-burgund-artens-vinci-nero-90042090.html) ma 84,4 × 203 cm. Wymiary produktu są oddzielone od otworu w ścianie. To otwór pomniejsza powierzchnię wykończenia.
- [Okno Merkury Market](https://www.merkurymarket.pl/produkt/okno-1200x1000-biale,108512.html) mierzy 120 × 100 cm i wymaga minimum 123 × 103 cm. **Wpisz minimalny otwór** zmienia wymiary w edytorze. Stosuj tę opcję przy planowaniu otworu, a dla istniejącego zachowaj rzeczywisty pomiar. Dla pozostałych modeli, np. [ACO z Castoramy](https://www.castorama.pl/okno-gospodarcze-aco-pcv-60-x-40-cm-antracyt/5900280617828_CAPL.prd), bez potwierdzonego minimum porównujemy tylko wymiar produktu. Filtr **Nie większe niż otwór** i blokada za małych otworów korzystają z tych samych wymiarów. Przed zakupem sprawdź luz montażowy i instrukcję producenta.
- Łuk na planie pokazuje orientacyjny zasięg drzwi do środka. Czerwony łuk sygnalizuje możliwą kolizję z meblem. Sprawdzamy prostokąt obrysu na podłodze, pomijając wysokość, inne skrzydła i wyposażenie ścienne. Strzałka na zewnątrz oznacza kierunek bez sprawdzania przestrzeni za ścianą. Dla obu kierunków sprawdzamy też pas 50 cm od wejścia w głąb pokoju. Jest to wskazówka przy ustawianiu mebli. Kolory i przeszklenia na podglądzie są poglądowe.
- Jeśli jedna sztuka była wcześniej dodana do zakupów, projektant przypisze ją do otworu. Dodatkowe sztuki zostaną na liście. Zmiana modelu lub usunięcie otworu aktualizuje obmiar i zakupy. Układ i ostrzeżenia są też na wydruku.

## Zabudowa kuchenna

W kuchni, salonie lub pokoju typu „Inne” otwórz **Meble → Zabudowa kuchenna**. Wybierz rząd do edycji albo zacznij od szafek dolnych i słupków lub szafek górnych. W przykładowej kuchni możesz zastąpić umowny blok konkretnymi szafkami.

1. Wybierz **Zmień**. Wskaż ścianę i odcinek. Odległość mierzymy od lewej krawędzi ściany, patrząc na nią z wnętrza pokoju. Dla górnych szafek podaj też odległość dolnej krawędzi od podłogi.
2. **Zestawy** proponują zwykłe szafki z ceną w ramach jednego sklepu i serii. Muszą zgadzać się kolory, głębokość i wysokość. Pierwszeństwo ma wykorzystanie szerokości, potem niższa cena. **Szafki** pozwalają wybrać pojedyncze modele, także pod zlew i sprzęt AGD. Wpisz „Brick” lub „PARMA 60”.
3. W **Rzędzie** obejrzyj widok ściany, przesuń szafki strzałkami, zamień model lub go usuń. Jeśli na odcinku 230 cm stoją trzy szafki po 80 cm, po wybraniu **Zamień** zobaczysz modele do 70 cm. Po zamianie jednej na 60 cm zostanie 10 cm zapasu.
4. Zapisz rząd. Każdy element można potem przesuwać osobno w 2D. Możesz cofnąć całą operację jednym ruchem. Po rozdzieleniu rzędu edytor sprawdzi położenie pozostałych elementów. Wydruk zawiera zakresy montażu i wymiary każdej szafki.

Podpowiedzi wolnych miejsc korzystają ze wstępnej głębokości i wysokości 60 × 85 cm dla dołu i 35 × 72 cm dla góry. Przed zapisem aplikacja sprawdza konkretne bryły względem okien, drzwi, sufitu, obrysu pomieszczenia i pozostałych mebli. Rząd mieści do 24 szafek. Kolory i detale brył są poglądowe. Sprawdź wymagane luzy, przyłącza i zgodność okuć w dokumentacji producenta.

Suma dotyczy samych wybranych produktów. Sprawdź, czy trzeba dokupić blat, zlew, sprzęt, cokół lub inne akcesoria. Dostawa i montaż nie wchodzą w tę kwotę. Brak ceny pojawi się w podsumowaniu. Uzupełnisz ją w kosztorysie. Przeniesienie szafki z listy na plan zachowuje Twoją cenę i oznaczenie **Mam już**. Jeśli masz dwie sztuki, a ustawisz trzy, we wspólnych zakupach pojawi się jedna do kupienia.

## Blaty kuchenne

1. W **Meble → Zabudowa kuchenna → Dobierz blat do szafek** sprawdź odcinki nad dolnymi szafkami. Obmiar uwzględnia rzeczywistą szerokość szafek, przerwy, różnice wysokości i głębokość przy zlewie. Wysokie słupki, górne szafki i modele z opisem „z blatem” są pomijane. Bez ustawień zlewu przyjmujemy głębokość co najmniej 60 cm.
2. Wpisz „czarny blat” albo kod, np. 5601782. Możesz określić grubość w milimetrach i wybrać sklep. Po wybraniu **Pokaż podział i pozostałe fragmenty** zobaczysz, ile pełnych blatów potrzeba, jak podzielić je na odcinki i ile materiału pozostanie. Ten sam produkt znajdziesz też w **Materiały → Produkty → Kuchnia → Blaty**.
3. Wybierz **Z dostawą**. Po podaniu kodu porównasz koszt samych blatów albo dopłatę do zakupów w tym samym sklepie. Wyceny niepełne są na końcu. Jeżeli obie kwoty są znane, przy zamianie widzisz różnicę względem dotychczasowej liczby sztuk i ceny z projektu.
4. Po wybraniu **Dodaj do zakupów** wybrany model i liczba sztuk są w kosztorysie. Wróć przez **Sprawdź lub zmień blat**. Po zmianie szafek projektant przelicza obmiar i informuje o brakach lub nadmiarze. Zmiana produktu lub ilości wymaga potwierdzenia. Możesz ją cofnąć. Przy kilku różnych blatach na liście lub pozycji oznaczonej jako posiadana sprawdź zakupy ręcznie.

**Przykład z 2027-01-02.** Nad trzema szafkami Valorous po 80 cm potrzeba 240 cm blatu. Z [blatu K205 Beton czarny](https://www.merkurymarket.pl/produkt/blat-kuchenny-roboczy-k205-beton-czarny-3040x600x28mm,237979.html) o długości 304 cm po jednym cięciu zostaje ok. 63,7 cm. Dla 00-002 sam blat z przesyłką kosztował 348,95 zł. Zamówiony z szafkami zwiększał kwotę z 866 zł do 1 115,95 zł. Dostawa całego zestawu pozostawała na poziomie 99 zł. Zamiana na [Dąb Cremona](https://www.merkurymarket.pl/produkt/blat-kuchenny-roboczy-2738-dab-cremona-3040x600x38mm,237976.html) zwiększała koszt o 50 zł.

**Założenia obmiaru.** Jeden model dla wszystkich prostych odcinków. Każdy odcinek mieści się w jednym kawałku. Liczymy 3 mm na cięcie, zachowujemy przednią krawędź i nie odejmujemy otworów od długości. Dla większych układów podział może zużyć więcej sztuk niż najlepszy możliwy układ. Sprawdź łączenia w narożnikach, głębokość, naddatki, grubość, obrzeża, szablon zlewu i czy zestaw zawiera już blat. Ceny nie obejmują usług. Wybór aktualizuje zakupy i wydruk. Widoki 2D i 3D oraz obliczenia luzu nad baterią zachowują dotychczasowe uproszczenia.

## Zlew i blat

W **Meble → Zlewozmywak i szafka** wybierz szafkę pod zlew na planie, dodaj jedną szafkę lub zastąp przykładową zabudowę proponowanym zestawem. Możesz też zacząć od **Materiały → Produkty**, wyszukać np. „95484807” i wybrać **Dobierz do szafki**.

1. Wpisz „czarny zlew” albo kod sklepu. Wybierz sklep i ewentualnie ogranicz wyniki do ofert z ceną. Przy niewielu wynikach wyłącz filtr dopasowania, aby zobaczyć również powody odrzucenia modelu.
2. Wpisz głębokość blatu. Dla zlewozmywaka z ociekaczem sprawdź stronę na rysunku, patrząc od przodu. Jeśli ociekacz wystaje poza szafkę, pod wystającą częścią musi być ciąg sąsiednich szafek na tej samej wysokości. Sprawdź w sklepie, czy model pozwala na taki montaż.
3. Zapisz i obejrzyj rząd w 2D i 3D. Na wydruku znajdziesz także wymiary blatu nad przyległymi szafkami, bez naddatków. Po przesunięciu szafki sprawdź ponownie ostrzeżenia w kosztorysie.

Przykład z 2027-01-01. Trzy szafki Valorous o szerokości 80 cm każda kosztowały razem 767 zł. [Zlew Ryga 58 × 50 cm](https://www.leroymerlin.pl/produkty/zlewozmywak-czarny-58x50cm-zlew-kuchenny-1-komorowy-syfon-nablatowy-do-szafki-od-60cm-ryga-primagran-95484807.html) za 699,99 zł wymaga szafki od 60 cm. Suma za rząd i zlew wynosiła 1 466,99 zł. Projekt przenosi jedną sztukę z listy zakupów na plan i zachowuje ręcznie ustawioną cenę.

Blat na rysunku jest poglądowy. W sekcji **Zabudowa kuchenna** dobierzesz blat i porównasz koszty dostawy. Wycięcia oraz montaż wyceń osobno. Sprawdź szablon wycięcia, luzy, miejsce na syfon i baterię oraz otwieranie okna. Brak podanej minimalnej szerokości szafki oznacza konieczność sprawdzenia jej u producenta. Model narożny można dopisać do zakupów, ale nie osadzić w prostym rzędzie.

### Ile kosztują szafki z dostawą

W **Zestawach** i **Szafkach** włącz **Z dostawą** i wpisz kod pocztowy. Kod jest wspólny dla projektu. Najpierw porównujemy wykorzystanie długości ściany, a przy tej samej długości koszt z dostawą wśród wycenionych propozycji. Wyszukiwarka przyjmuje też kod sklepu. W zakładce **Rząd** zobaczysz, ile zapłacisz po zamianie szafki. Rzeczy już posiadane pomijamy. Do ceny dolicz osobno blat, wyposażenie i montaż.

Przykłady z 2027-01-02 dla Merkury Market

- [Valorous D80 pod zlew](https://www.merkurymarket.pl/produkt/szafka-kuchenna-valorous-d80-2d-zlew-czarnywotan,238042.html) ma kod 7327940. Jedna sztuka z wysyłką kosztuje 243,99 zł. Z dwiema [szafkami D80 2D1S](https://www.merkurymarket.pl/produkt/szafka-kuchenna-valorous-d80-2d1s-czarnywotan,238043.html) tworzy rząd 240 cm za 767 zł. Pod kod 00-002 wspólna przesyłka kosztowała 99 zł, razem **866 zł**. Dla 30-001 szacunek lokalny to **812 zł**.
- Trzy [szafki Langen D80](https://www.merkurymarket.pl/produkt/szafka-kuchenna-langen-d80-dab-artisan,156121.html) kosztowały razem 867 zł. Pod kod 00-002 sklep wycenił jeden koszyk z dostawą na 966 zł. Przy trzech zamówieniach po 14,99 zł za wysyłkę wychodzi **911,97 zł**. Dla 30-001 samochód sklepu kosztuje 45 zł, więc rozdzielenie zakupów daje już tylko 3 gr oszczędności.

Kwoty za oddzielne zamówienia są szacunkowe. Przed zakupem sprawdź warunki dostawy w sklepie. W **Zakupach** aplikacja ponownie liczy koszt z innymi produktami od tego samego sprzedawcy.

### Ile kosztuje zlew z szafkami i dostawą

1. Wybierz szafkę albo rząd szafek pod zlew. Filtry **Z baterią** i **Z syfonem** sprawdzają zawartość zestawu. Oznaczenie „kpl.” samo w sobie nie oznacza, że w cenę wliczono baterię.
2. Włącz **Z dostawą** i podaj kod pocztowy. Widok **Sam zlew** porównuje koszt pojedynczego zakupu. Jeśli dla wybranej zabudowy są pełne wyceny z Merkury Market, przełącz na **Z szafkami** lub **Z szafką**. Zobaczysz dopasowane zestawy od najtańszego. Możesz uwzględnić też wybraną osobno baterię. Pozycje, które już masz, nie podnoszą ceny.
3. Wybierz **Przymierz do szafki**. Podgląd zamówienia obejmuje również inne zakupy do tego pomieszczenia u tego samego sprzedawcy. Rozwiń **Co obejmuje cena?**, aby sprawdzić produkty i ilości. Pole **Twoja cena zlewu** pozwala zapisać np. kwotę z lokalnej oferty. Na dole widać wartość edytowanych produktów bez transportu.

**Przykład z 2027-01-02 dla kodu 30-001.** Przy rzędzie trzech szafek Valorous za 767 zł najtańszym z 231 dopasowanych zestawów z wyceną był [zlew N-140 z syfonem](https://www.merkurymarket.pl/produkt/zlewozmywak-stalowy-jednokomorowy-n-140-1k-435760-wpuszczanysyfon,31495.html) za 129 zł. Z dostawą za 45 zł koszt całości wyniósł **941 zł**. Bateria, blat i montaż są osobno.

Pod kod 00-002 te same szafki z N-140 kosztowały w jednym koszyku 1 025 zł. Osobna wysyłka zlewu za 24,99 zł i szafek za 99 zł obniża szacunek do **1 019,99 zł**. Różnica wynosi 5,01 zł.

Przy [Go-Max z baterią i syfonem](https://www.merkurymarket.pl/produkt/zlew-go-max-bezowy-77x44x17-5-bateria-syfon,140666.html) za 519 zł sklep potwierdził kuriera za 129 zł dla całego zestawu. Wspólne zamówienie to **1 415 zł**, o 45 zł mniej niż dwa osobne zamówienia dla 30-001.

## Baterie kuchenne

1. Po wyborze zlewu naciśnij **Dobierz baterię**. Wpisz „czarna bateria”, serię, EAN albo kod sklepu, np. 1200866. Aby ukryć modele bez ceny za sztukę, wybierz **Tylko z ceną**. Filtr **Pasuje wysokością** sprawdzi miejsce nad zlewem i pominie modele bez podanego wymiaru.
2. Jeśli sklep nie podaje wysokości, wpisz całkowitą wysokość w centymetrach z karty technicznej. Wartość dotyczy tylko tej instalacji. Zasięg wylewki jest innym parametrem. Gdy go brakuje, podgląd pokazuje szacowany kształt i ostrzeżenie.
3. Sprawdź luz nad baterią i otwieranie okna. Przy obliczaniu luzu przyjęto blat 2,5 cm i rant 0,8 cm. Rysunki w 2D i 3D są poglądowe. Przed zakupem sprawdź położenie otworu, grubość blatu i wymagania montażowe.
4. Jeżeli bateria jest w zestawie, wybierz **Zostaw tylko zestaw**. Możesz też zacząć od **Dobierz do zlewu** w produktach lub zakupach. Zapis przenosi jedną sztukę z listy na plan i zachowuje własną cenę. Zmiana szafki w edytorze pozostawia zamontowany zestaw w poprzedniej szafce.
5. Włącz **Z dostawą** i wpisz kod pocztowy. Najpierw zobaczysz najniższe sumy za jedną baterię z dostawą. Pozostałe oferty wymagają potwierdzenia kosztu wysyłki lub ceny. Przy ofercie bez ceny za sztukę możesz wpisać własną w złotych. Po zapisaniu będzie obowiązywać dla tego modelu w pomieszczeniu.
6. Gdy kupujesz kilka rzeczy w tym samym sklepie, po wyborze baterii rozwiń przycisk „Co obejmuje cena?”. Zobaczysz produkty, ilości i ich koszt w zamówieniu u tego sprzedawcy. Na dole pozostaje wartość edytowanego zestawu bez dostawy. W **Zakupach** możesz przeliczyć koszyk dla pozostałych pomieszczeń i zaznaczyć kupione produkty.

**Przykład z 2027-01-02.** Dla kodu 30-001 sama [bateria Kongo](https://www.merkurymarket.pl/produkt/bateria-zlewozmywakowa-stojaca-kongo-k005-0,131764.html) kosztowała 209 zł, a z kurierem 223,99 zł. Z trzema szafkami Valorous za 767 zł produkty kosztowały 976 zł. Dostawa całego zamówienia kosztowała według cennika 45 zł, co dało **1 021 zł**. Zlew od innego sprzedawcy ma osobną wycenę.

Przykład z 2027-01-01. Do zestawu szafek i zlewu za 1 466,99 zł dodano [baterię GoodHome Gevuina](https://www.castorama.pl/bateria-zlewozmywakowa-goodhome-gevuina-ruchoma-wylewka-czarna/3663602482017_CAPL.prd) za 308 zł. Razem to 1 774,99 zł przed doliczeniem blatu, usług i dostawy. Po ponownym otwarciu edytora zobaczysz wartość zlewu i baterii 1 007,99 zł. Szafki są już na planie i pozostają w kosztorysie pokoju.

## Baterie łazienkowe i zbliżenie w 3D

1. Zaznacz umywalkę, wannę lub prysznic i wybierz **Dobierz baterię**. Wyszukaj nazwę, kolor, kod albo wybierz sklep. Na przykład [czarna GoodHome Cavally L](https://www.castorama.pl/bateria-umywalkowa-goodhome-cavally-l-czarna/3663602320203_CAPL.prd) ma kod 3663602320203, a [Start](https://www.merkurymarket.pl/produkt/bateria-umywalkowa-23550002-start,124463.html) znajdziesz jako 1200676.
2. Ustaw stronę i sposób montażu. Dane wprowadzaj w centymetrach, a przy montażu ściennym mierz wysokość osi od podłogi. Przy brakach możesz wpisać własny pomiar i cenę. Program ostrzega o kolizjach i zatrzymuje zapis przy wykrytej niezgodności. Sprawdź instrukcję, rozstaw otworów, zasięg i przyłącza przed zakupem.
3. Naciśnij **Zbliż w 3D**, aby obejrzeć zaznaczony element. Przeciąganie obraca widok. **Cały pokój** przywraca poprzedni tryb. Obrys, kolor i bryła są poglądowe. Zdjęcie i szczegóły oferty otworzysz z karty produktu.
4. **Edytuj baterię** pozwala zmienić model lub położenie. Jeżeli bateria była już na liście zakupów, program przenosi jedną sztukę na plan. Cena własna uwzględnia wszystkie sztuki tego samego produktu w pokoju.

## Dobór lodówki do kuchni

1. Na planie **2D** dotknij lodówki i wybierz **Wybierz model**. Wpisz „czarna lodówka 344 l”. Zaznacz interesujące Cię cechy, np. szerokość do 60 cm, pełny No Frost lub odwracalne drzwi.
2. **Tylko bez przesuwania** sprawdza obrys, wysokość i obecne ustawienie urządzenia. Przed zakupem sprawdź w instrukcji wymagane odstępy na wentylację. Zostaw miejsce na otwieranie drzwi i wysuwanie szuflad.
3. Na karcie **Ten sam model** zobaczysz różnicę cen bez transportu. Dotknij nazwy drugiego sklepu, aby przełączyć ofertę. Porównanie dotyczy 9 par z tym samym oznaczeniem producenta, wymiarami i pojemnością. Przed zastosowaniem sprawdź w dolnym pasku zmianę kosztu pokoju.
4. W **Meble → Modele ze sklepów** włącz porównanie cen i dostawę, wpisz kod pocztowy. Po wybraniu modelu zdecyduj, czy dodać drugą lodówkę, czy zastąpić poprzednią. W **Zakupach** aplikacja przeliczy dostawę dla wszystkich pozycji każdego sprzedawcy.

Przykład z 2027-01-02. Samsung RB33B612EBN kosztował [2 299 zł w Leroy Merlin](https://www.leroymerlin.pl/produkty/lodowka-wolnostojaca-rb-33b612ebn-samsung-61824492.html) i [2 162 zł u ELEKTROHOME w Castoramie](https://www.castorama.pl/departments/ch-odziarko-zamra-arka-samsung-rb33b612ebn-1szt-/8806094505641_CAPL.prd). Różnica wyniosła 137 zł przed doliczeniem dostawy. Leroy Merlin podawał wysyłkę od 99 zł. To kwota minimalna, którą pomijamy w sumie. ELEKTROHOME oznaczył wysyłkę jednej sztuki jako bezpłatną.

W katalogu są 52 oferty lodówek wolnostojących ze zdjęciami i wymiarami, w tym 34 z Leroy Merlin i 18 z Castoramy. Osiem ofert pochodzi od partnerów Castoramy. Siedem ma oznaczenie darmowej dostawy. Aplikacja uwzględnia je przez 30 dni od odczytu przy rozpoznanym kodzie, zgodnej cenie i jednej sztuce w zamówieniu tego sprzedawcy. Większy lub mieszany koszyk wymaga potwierdzenia.

Daty dotyczą odczytu kart, częściowo z pamięci podręcznej. Sprawdź dostępność i warunki transportu u sprzedawcy. Dla modelu [Bosch KGN49LBCF](https://www.bosch-home.pl/pl/product/chlodzenie-i-zamrazanie/chlodziarko-zamrazarki/freestandingfridgefreezerswithfreezeratbottom/KGN49LBCF) informacja o zamianie strony drzwi pochodzi od producenta, ponieważ sklepy podają różne dane. Nadal brakuje zweryfikowanych lodówek kuchennych Bricomarché i Merkury Market oraz modeli do zabudowy.

## Dobór pralki do łazienki

1. Na planie **2D** dotknij pralki i wybierz **Wybierz model**. Jeśli masz już przypisany produkt, użyj **Zmień model**. Możesz też zacząć od **Meble → Modele ze sklepów**.
2. Wpisz „pralka slim 7 kg” albo „czarna pralka 8kg”. Przy wymianie możesz wybrać załadunek od 6 do 9 kg i włączyć **Tylko bez przesuwania**. W trybie **Bez dostawy** lista pokazuje ceny za sztukę od najniższej.
3. Filtr sprawdza obrys w obecnym miejscu i zachowuje obrót. Porównaj wymiary z miejscem na węże i otwieranie drzwiczek. Przy wymianie zobaczysz, o ile zmieni się koszt pokoju bez dostawy. Własną cenę możesz wpisać przed zatwierdzeniem.
4. Wybierz **Zastosuj na planie**. Jeśli wybrany model jest już na liście zakupów, jedna sztuka przechodzi z listy na plan. Oznaczenie **Mam już** dotyczy tej sztuki. Zmiana modelu na inny, którego nie masz, uwzględni jego zakup.

W dniu 2027-01-02 sprawdzono 34 oferty, w tym 22 z Leroy Merlin i 12 z Castoramy. Są to pralki wolnostojące ładowane od przodu. Przykładami są [Kernau 8 kg](https://www.leroymerlin.pl/produkty/pralka-wolnostojaca-kfwm-8423-1-ir-d-steam-kernau-98729130.html) oraz [Beko Slim 7 kg](https://www.castorama.pl/pralka-beko-slim-bm1wfu37225ww-7-kg/8690842670428_CAPL.prd). Ceny i zdjęcia pochodzą z kart sklepów. Data oznacza odczyt, część kart Leroy Merlin pochodziła z pamięci podręcznej. Sprawdź bieżącą cenę i dostępność przed zakupem.

W czterech modelach pralek Beko o ładowności 7 kg przyjmujemy głębokość 49,6 cm z wystającymi elementami. [Producent wyjaśnia różnicę między głębokością blatu a urządzenia](https://www.beko.com/pl-pl/Blog/Pranie/pralki-slim-od-beko-jak-wybrac-model-do-malej-lazienki-lub-kuchni). Jeśli masz zapisany płytszy obrys, otwórz ten sam model i wybierz **Ustaw 49,6 cm**. Sprawdź położenie przed zatwierdzeniem. Węże wymagają dodatkowego miejsca.

Leroy Merlin podawał dla tych pralek dostawę od 99 zł. To stawka początkowa. Aplikacja wyświetla ją przez 30 dni od odczytu i pomija przy podliczaniu dostawy do konkretnego kodu. Dla dwóch bezpośrednich ofert Castoramy transport wymaga potwierdzenia. W pozostałych 10 ofertach ELEKTROHOME oznaczył wysyłkę jednej sztuki jako bezpłatną. W tej grupie brakuje zweryfikowanych modeli Bricomarché i Merkury Market.

Dla sześciu modeli Candy sprawdzono wymiary w kartach producenta, np. [EY26SB7-S](https://www.candy-home.com/pl_PL/pralki-ladowane-od-frontu/31020944/ey-26sb7-s/). Dla pralek Bosch [WAN2823GPL](https://media3.bsh-group.com/Documents/specsheet/pl-PL/WAN2823GPL.pdf) i [WAN2405GPL](https://media3.bosch-home.com/Documents/specsheet/pl-PL/WAN2405GPL.pdf) przyjęto większe wymiary z rysunków montażowych. Zamknięta pralka zajmuje 63,3 cm głębokości. Na otwarcie drzwiczek potrzeba łącznie 106,3 cm od tyłu urządzenia.

## Kuchenka wolnostojąca

1. W **Kuchnia → 2D → Meble** otwórz produkty i wpisz „kuchenka indukcyjna 60 cm”. Wyszukiwarka rozróżnia „60 cm” szerokości i „60 l” pojemności piekarnika. Wybierz **Ustaw w pokoju**. W oknie **Zmień model** można też wybrać rodzaj płyty i piekarnika, szerokość 50 lub 60 cm oraz **Tylko bez przesuwania**.
2. Przy zmniejszeniu obrysu aplikacja ostrzega, że urządzenie może się nie zmieścić. Przycisk **Przywróć** wpisze wymiary producenta. Sprawdź osobno wymagania dotyczące przyłączy, odstępów i otwierania piekarnika.
3. W początkowym układzie kuchni 3,60 × 3,00 m model 60 cm ogranicza dostęp do szafek. Wybierz **Przesuń zabudowę o 30 cm w lewo**, obejrzyj rzut i zatwierdź przyciskiem **Zastosuj obie zmiany**. Jedno cofnięcie przywraca poprzedni układ. Propozycja dotyczy pojedynczej zabudowy przy północnej ścianie bez wybranego modelu, zlewu i własnej ceny. Model 50 cm w tej kuchni mieści się bez przesuwania szafek.

W zestawieniu z 2027-01-02 jest 46 modeli Amica, Beko i Gorenje. Każdy ma zdjęcie, cenę, EAN oraz wymiary. Na 62 oferty przypada 58 z potwierdzoną pojemnością piekarnika. Dla Bricomarché i Merkury Market w tej części katalogu brakuje zweryfikowanych kuchenek z piekarnikiem. Nie wliczamy samych płyt, sprzętu turystycznego ani ofert ze sprzecznym EAN. Dla artykułów 86909763 i 86909765 przyjęto wymiary producenta.

Przykładowo [Gorenje GEIT6C60XPG](https://pl.gorenje.com/produkty/gotowanie-i-pieczenie/kuchnie/COOKER-FI6A4D-GPK42-GEIT6C60XPG-GOR/p/000000000000741273) kosztowała u ELEKTROHOME [2 498 zł w Castoramie](https://www.castorama.pl/departments/kuchnia-z-p-yt-indukcyjn-gorenje-geit6c60xpg-1szt-/3838782650338_CAPL.prd) i [2 750 zł w Leroy Merlin](https://www.leroymerlin.pl/produkty/kuchnia-z-plyta-indukcyjna-gorenje-geit6c60xpg-71502881.html). Różnica to **252 zł za produkt**. W 31 ofertach Castoramy sprzedawcy podali darmową wysyłkę jednej sztuki. W Leroy Merlin 17 ofert miało stawkę od 99 zł, a 14 informowało o możliwości bezpłatnej wysyłki. Obie stawki minimalne wymagają potwierdzenia dla zamówienia.

## Ten sam sprzęt w dwóch sklepach

1. W wyborze modelu na planie **2D** wpisz nazwę albo kod EAN. Dla 16 kuchenek, 10 pralek i 9 lodówek można przełączać oferty Leroy Merlin i Castoramy. Sprawdzamy kod producenta, EAN, wymiary i parametry urządzenia.
2. Włącz **Z dostawą** i wpisz kod pocztowy. Jeśli pojawi się kilka miejscowości, wybierz właściwą. Najpierw zobaczysz oferty z wycenioną wysyłką jednej sztuki. Stawki „od” pozostają poza sumą.
3. W **Zakupy → Porównaj koszyki** sprawdź, czy zmiana sklepu obniży koszt. Aplikacja przelicza wspólne zamówienie u każdego sprzedawcy. Jeśli kilka urządzeń ma darmową wysyłkę tylko przy zakupie jednej sztuki, koszt całej przesyłki wymaga potwierdzenia.
4. Przejrzyj zmiany przed wyborem **Zastosuj w pokoju**. Zmiana sklepu zachowa położenie, obrót i wymiary urządzenia. Możesz ją cofnąć. Porównanie kilku pokoi służy do sprawdzania cen.

W zakładce **Meble → Modele ze sklepów** aplikacja proponuje **Zastąp**, gdy w pokoju jest jedno standardowe urządzenie tego rodzaju bez przypisanego modelu i wybrany sprzęt mieści się na jego miejscu. Sprawdź różnicę w kosztach i potwierdź **Zastąp na planie**. Jeśli potrzebujesz dwóch urządzeń, wybierz **Dodaj drugą**. Przed wstawieniem sprawdź, czy zostanie miejsce na dostęp do pozostałego wyposażenia.

Pralka Beko BM3WFSU37215WBDC, EAN 8690842651458, kosztowała 2027-01-02 [2 149 zł w Leroy Merlin](https://www.leroymerlin.pl/produkty/pralka-wolnostojaca-bm3wfsu37215wbdc-beko-93554189.html) i [1 474 zł u ELEKTROHOME w Castoramie](https://www.castorama.pl/departments/pralka-beko-bm3wfsu37215wbdc-7kg-energyspin-steamcure-1szt-/8690842651458_CAPL.prd). Różnica wyniosła 675 zł przed doliczeniem transportu. Przy [Candy EY26SB7-S za 1 019 zł](https://www.leroymerlin.pl/produkty/pralka-wolnostojaca-ey26sb7-s-6kg-candy-76593303.html) sklep podawał wysyłkę od 99 zł. [Oferta za 1 029 zł](https://www.castorama.pl/departments/pralka-candy-ey26sb7-s-prowash-100-1szt-/8059019115603_CAPL.prd) obejmowała już dostawę jednej sztuki.

Porównanie koszyków pomija m.in. urządzenia już kupione, własne ceny i powtórzone pozycje tego samego modelu w pokoju. Dla AGD uwzględnia pary ofert sprawdzone tego samego dnia przez 30 dni od odczytu. Gdy w pokoju są ponad trzy urządzenia do porównania, sprawdza tańsze produkty i warianty skupiające zakupy w jednym sklepie. Takie porównanie jest oznaczone jako częściowe.

### Czy warto dopłacić za produkt z dostawą?

W przykładzie z pralką Candy różnica w cenie urządzenia wynosi 10 zł. Gdy wysyłka z Leroy Merlin kosztuje dokładnie 10 zł, obie oferty wychodzą po 1 029 zł. Powyżej tej kwoty korzystniejszy jest zakup jednej sztuki w Castoramie. Przy wysyłce za 99 zł zapłacilibyśmy w Leroy Merlin 1 118 zł, czyli o 89 zł więcej.

W sekcji **Jak to liczymy?** sprawdzisz ceny i opłaty przed zmianą i po niej. Szczegóły dla każdego sprzedawcy znajdziesz w **Pokaż podział**. Aplikacja przelicza całe zmienione zamówienia. Jeśli brakuje ceny płytek w innym, identycznym w obu wariantach zamówieniu, nadal możesz porównać pralki. Suma całego koszyka pozostanie częściowa. Stawka „od 99 zł” służy wyłącznie do przykładu dla pojedynczej oferty. Sprawdź ostateczny koszt u sprzedawcy.

### Budżet na pozostałe zakupy

1. W **Zakupach** otwórz **Porównaj koszyki** lub **Sprawdź koszt zakupów**. Wybierz pokoje, włącz dostawę, jeśli jej potrzebujesz, i naciśnij **Sprawdź budżet na zakupy**. Limit dotyczy bieżącego porównania i wybranych pokoi. Pomija robociznę oraz odhaczone zakupy.
2. Przy niepełnej wycenie w sekcji **Co trzeba sprawdzić?** zobaczysz brakujące pozycje z ilościami i listę dostaw do potwierdzenia. W trybie **Z dostawą** wycenione przesyłki pomniejszają dostępną kwotę.
3. Dla jednego pokoju wybierz **Uzupełnij brakujące ceny**. Dobierz produkt lub wpisz cenę. Zatwierdź wycenę albo wybierz **Wróć bez zmian**. Zachowasz wpisany limit i miejsce dostawy.

Przy limicie 3 000 zł i sumie częściowej 2 842,91 zł na brakujące zakupy zostaje 157,09 zł. Jeśli po uzupełnieniu cen podłogi i ścian produkty kosztują 3 274,23 zł, już przed transportem brakuje 274,23 zł.

## Wanna i wolne miejsce w łazience

- Przy wannach bez potwierdzonego prostokątnego lub owalnego obrysu wybierz **Obrys wanny**. Przykładowo [Glamour 170 × 75 cm](https://www.merkurymarket.pl/produkt/wanna-wolnostojaca-glamour-170x75x58-white,235531.html) ma kod 1801232. Wybór owalu zmienia rysunek i model 3D. Aplikacja zachowuje pełny prostokąt do kontroli odstępów i oznacza własny obrys na wydruku.
- Jeśli po zamianie wanny na kabinę brakuje miejsca przed pralką, wybierz **Pokaż na planie**. Gdy projektant znajdzie lepsze położenie pojedynczego elementu, naciśnij **Zobacz propozycję**. Porównaj **Teraz** i **Po zmianie**, sprawdź dostęp do przyłączy i wybierz **Zastosuj propozycję**. Zmianę można cofnąć. Funkcja nie przenosi całej zabudowy ani instalacji.

## Dobór brodzika i planowanie strefy prysznica

1. W łazience otwórz **Meble → Modele ze sklepów**. Wpisz „Beloya 90” albo numer produktu. Wybierz **Ustaw w pokoju**. W małej łazience możesz zastąpić istniejącą wannę. Ścianka walk-in wymaga wpisania głębokości strefy natrysku. Jej wysokość nie określa tej głębokości.
2. Zaznacz kabinę i stuknij **Dobierz brodzik**. Lista pokazuje produkty o takich samych wymiarach podstawy i kształcie. Wyszukaj nazwę, kolor lub numer. Przy modelu sprzedawanym z brodzikiem możesz sprawdzić zawartość zestawu. Drugiego brodzika aplikacja nie doliczy.
3. Wybierz **Sprawdź zestaw**. Jeśli dane są zgodne, aplikacja podpowie wysokość całego brodzika. Przy montażu wpuszczanym wprowadź wysokość z rysunku montażowego. Po zatwierdzeniu zobaczysz zestaw w 2D i 3D. Aby zmienić lub usunąć brodzik, zaznacz prysznic i użyj **Edytuj brodzik**.
4. **Zakupy → Wyposażenie** zawiera kabinę i oddzielnie kupowany brodzik. Jeśli brodzik był już na ręcznej liście, jedna sztuka przechodzi na plan. Wydruk podaje wysokość zestawu i informacje o odpływie, o ile są znane.

**Przykład z 2027-01-01.** [GoodHome Beloya 90 cm](https://www.castorama.pl/kabina-prysznicowa-kwadratowa-goodhome-beloya-90-x-90-x-195-cm-chrom-szklo-lustrzane/3663602317166_CAPL.prd) za 798 zł i [Dommel 90 × 90 cm](https://www.castorama.pl/brodzik-akrylowy-dommel-kwadratowy-90-x-90-x-15-cm/5063022090607_CAPL.prd) za 358 zł kosztowały łącznie 1 156 zł bez transportu, syfonu i montażu. Zestaw ma 210 cm, jeśli cały brodzik wystaje nad posadzkę. Do sufitu na wysokości 260 cm zostaje 50 cm.

Kontur łuku jest poglądowy. Do kolizji liczymy pełny prostokąt. Zgodność podstawy nie gwarantuje prawidłowego montażu. Przed zakupem sprawdź promień łuku, tolerancję profili, szerokość rantu, otwieranie drzwi i miejsce na odpływ. W zestawach oznaczonych jako komplet wysokość kabiny odczytujemy z karty bez doliczania kolejnego podwyższenia.

**Merkury Market.** Wyszukaj [kabinę Point](https://www.merkurymarket.pl/produkt/kabina-prysznicowa-point-90x90x190-brushed-gold,238311.html) po kodzie 3101117 i dobierz [brodzik Tako](https://www.merkurymarket.pl/produkt/brodzik-kwadratowy-tako-90x90x16-cm,233207.html) 3101181. W projekcie o wysokości 260 cm zostanie 54 cm do sufitu przy pełnych 16 cm brodzika. Na 2027-01-01 ceny obu kart dawały łącznie 1 498 zł, bez syfonu, transportu i montażu. Gdy opis i tabela podają różne wysokości, pole pozostaje puste, dopóki samodzielnie nie wpiszesz wymiaru po montażu.

## Umywalki i szafki

1. Otwórz **Meble → Modele ze sklepów → Szafka z umywalką** w łazience. Wpisz nazwę, numer albo „szafka wisząca z umywalką”. Wybierz **Ustaw w pokoju**. Możesz dodać nowy element lub zastąpić umywalkę z gotowego układu.
2. Sprawdź wymiary całego produktu i cenę. Jeśli sklep podaje wymiary misy, sprawdź szerokość i głębokość zestawu z szafką i wpisz brakującą wysokość. Przy produkcie spoza katalogu modeli wybierz rodzaj umywalki lub szafki.
3. Dla zestawu wiszącego wybierz **Ustaw dokładnie**. Podaj odległość od lewej krawędzi ściany, patrząc na nią od środka, i wysokość dolnej krawędzi nad podłogą. Dla misy nablatowej podajesz wysokość blatu. Początkowa górna krawędź na 85 cm to przykład do zmiany. Sprawdź instrukcję wybranego modelu oraz położenie odpływu i przyłączy.
4. Jeśli brakuje miejsca, projektant szuka wolnego ustawienia na tej samej lub innej ścianie. **Przenieś** zmienia położenie na podglądzie z zachowaniem wysokości. Zapisz wybór przyciskiem **Zastąp na planie** lub **Zastosuj na planie**. Do korekty służy **Montaż**.
5. Otwórz **Zakupy** i sprawdź wymiary montażu w wydruku. Szafka i umywalka sprzedawane w jednym zestawie tworzą jedną pozycję. Przy samej misie nablatowej widoczny w 3D blat jest poglądowy. Dobierz go osobno. Sprawdź też, czy oferta obejmuje baterię i syfon.

## Gniazdka i włączniki

1. Wybierz **Meble → Gniazdka i włączniki**. Lista podręczna obejmuje 33 gniazdka i 22 włączniki ze zdjęciami i cenami z kart sklepów. Wpisz np. „gniazdko czarne” albo „włącznik krzyżowy”. Możesz też zacząć od **Materiały → Produkty**, znaleźć osprzęt i wybrać **Umieść na ścianie**.
2. Utwórz nowy punkt lub wybierz istniejący. Patrząc na ścianę z wnętrza pokoju, podaj w centymetrach odległość środka punktu od lewej krawędzi i od podłogi. Na podglądzie sprawdź drzwi, okna i zajęte miejsca. W razie kolizji zmień położenie.
3. Na planie wybierz **Montaż**, żeby skorygować położenie, lub **Zmień osprzęt**, żeby wybrać inny model. Kiedy dwa punkty leżą jeden nad drugim, symbol z liczbą pozwala przełączać się między nimi według wysokości.
4. W **Zakupy → Instalacje** sprawdź ceny. Jeśli wcześniej dodałeś egzemplarz do zakupów, przeniesienie go na plan zmniejszy ręcznie wpisaną liczbę o jeden. Ukrycie warstwy nie usuwa kosztu wybranego produktu. Wydruk pokazuje ścianę i obie odległości do środka.

Symbole są poglądowe. Rozmieszczenie, wymiary, dopasowanie ramek i dobór osprzętu potwierdź z elektrykiem. Pozostałe produkty, np. ramki, listwy i złącza meblowe, można kupować bez umieszczania na ścianie.

## Montaż na ścianach

1. W łazience wybierz **Materiały → Produkty**, wpisz **3663602941934** i użyj **Wstaw na plan** przy lustrze Dunnet z Castoramy. Sprawdź wymiary, w tym głębokość wraz z ramą, półką i mocowaniem. Pole przyjmuje centymetry z przecinkiem, np. 0,4 cm dla 4 mm.
2. Użyj **Ustaw dokładnie** i **Nad umywalką** albo wybierz ścianę. Skrót pojawia się, jeśli lustro można wyśrodkować nad stojącą przy ścianie umywalką. W pomieszczeniu z wnęką kilka odcinków może mieć ten sam kierunek. Rozróżniają je numery i długości.
3. Na rysunku patrzysz na ścianę z wnętrza pokoju. **Od lewej** to odległość od lewego końca ściany do lewej krawędzi przedmiotu. **Od podłogi** oznacza wysokość dolnej krawędzi. Przed zatwierdzeniem sprawdź górną krawędź, odstęp od sufitu i ewentualne kolizje z oknem, drzwiami lub innym meblem.
4. Wybierz **Zastosuj na planie**. Aby zmienić wysokość, zaznacz produkt i naciśnij **Montaż**. Podgląd izometryczny pokazuje ścianę zaznaczonego elementu. Zmiana wysokości nie dodaje kolejnej pozycji do zakupów. Wymiary montażu znajdziesz też w eksporcie kosztorysu.

Tak samo ustawisz szafkę wiszącą, telewizor ścienny, grzejnik łazienkowy i okap. Podgląd pokazuje gabaryty. Przed wierceniem potwierdź punkty mocowania na miejscu i w instrukcji producenta.

## Oświetlenie

W **Materiały → Produkty** wpisz „czarna lampa sufitowa 2700 lm” albo numer **237490**. Wybierz **Wstaw na plan**. Wysokość lampy sufitowej obejmuje zawieszenie. Edytor oblicza odległość dolnej krawędzi od podłogi. Przy suficie na 260 cm i plafonie o wysokości 5 cm zostaje 255 cm. Wysokość można podać od 1 cm, także z przecinkiem.

W widoku **3D → Wieczór** przełączaj lampy, aby porównać ustawienia. Na telefonie otwórz **Światło i kadr**. Przesuń listę na bok, jeśli jest więcej lamp. Wyłączenie światła pozostawia produkt w zakupach. Zmianę można cofnąć i zachować razem z projektem.

Dostępnych jest 206 modeli z trzema wymiarami oraz 45 wymagających uzupełnienia. Uproszczone bryły oddają wymiary, a zdjęcie pokazuje wygląd produktu. Strumień świetlny w lumenach, temperaturę barwową i stopień ochrony aplikacja pokazuje tylko dla potwierdzonych danych. Podgląd daje orientacyjny obraz barwy i jasności. Nie wylicza natężenia światła w luksach ani nie potwierdza możliwości montażu w danej strefie łazienki.

## Fototapety na wybranej ścianie

1. Wejdź w **Materiały → Ściany → Fototapety**. Wybierz ścianę i wpisz np. „las”, „marmur” albo 87899680. Wymiary pomieszczenia decydują o tym, które komplety przechodzą filtr **Mieści się na ścianie**. Filtr sprawdza brzegi, okna i drzwi widać po wybraniu wzoru. Sortowanie obejmuje wczytane wyniki i porównuje ceny za komplet bez dostawy.
2. Stuknij **Przymierz**. Sprawdź położenie motywu względem otworów, wybierz wyrównanie w poziomie i pionie. Na nieregularnej ścianie można zagospodarować najdłuższy ciągły odcinek. Kolor na rzucie wyznacza zasięg wzoru, a widok 3D pokazuje powierzchnię po odjęciu otworów. Własny kolor możesz wybrać po wyłączeniu zdjęcia.
3. Jeżeli nazwa sugeruje rozmiar, porównaj go z kartą sklepu. W razie potrzeby zamień boki lub popraw wymiary gotowego obrazu w cm. Potwierdź, że jedna sztuka obejmuje cały obraz. Zgoda na docinki dotyczy konkretnego położenia. Sprawdź też wymiar po zmianie okien, drzwi lub kształtu pokoju.
4. Domyślnie podłoże nadal jest w kosztorysie. Na ścianie malowanej w całości możesz odjąć od farby wyłącznie pokryty fragment. Obmiar fototapety nie obejmuje kleju, zapasu montażowego ani robocizny. W łazience potwierdź odporność na wilgoć.
5. Użyj **Nałóż na ścianę**. Zakupy obejmują po jednym komplecie na każdą tak wykończoną ścianę. Jeśli produkt już jest na liście ręcznej, aplikacja wykorzysta z niej jedną sztukę. Cena własna dotyczy tego samego produktu w całym pokoju. **Edytuj wzór** pozwala zmienić ustawienia, przenieść wzór na wolną ścianę albo go usunąć. Wydruk pokazuje schemat, zakres docinek i lewy dolny róg po docięciu.

## Dywany w salonie i sypialni

1. Wybierz **Meble → Dywany**. Wpisz „czarny 230 na 160”. Działa również „160 × 230”. Włącz **Mieści się**, aby ograniczyć wyniki do potwierdzonych wymiarów pasujących do obrysu pokoju. Filtr uwzględnia obrót o 90° i podział pokoju w kształcie litery L. Dla owalu sprawdza prostokąt opisany na dywanie.
2. **Z ceną od najtańszych** porządkuje oferty według ceny sklepu za sztukę bez transportu. W **Szukaj online** znajdziesz również karty bez podanej ceny lub wymiaru. Sprawdź propozycję odczytaną z tytułu. Dla koła wystarczy średnica.
3. Naciśnij **Przymierz w pokoju**. Wybierz środek pokoju albo wyśrodkuj dywan pod konkretnym meblem. Sprawdź ułożenie na rzucie. Jeśli dywan trzeba odsunąć od ściany, zobaczysz informację o przesunięciu. Prostokąt, owal, koło, kolory i pasy służą do przymiarki. Dokładny wzór sprawdź na powiększonym zdjęciu.
4. Grubość całkowitą wpisz w milimetrach. Przy braku danych wizualizacja używa 10 mm. Wysokość runa opisuje tylko włos. Sprawdź prześwit pod drzwiami i uwzględnij podkład.
5. Zatwierdź wymianę lub dodaj kolejny dywan. Przeniesienie sztuki z zakupów na plan pomniejsza liczbę sztuk na liście. Cofnięcie przywraca poprzedni stan. Gdy dywan jest zakryty, wróć do **Meble → Dywany** i wybierz **Edytuj ułożenie**.

W **Zakupy z pokoi i dostawa** dywany Leroy Merlin z niepotwierdzonym sprzedawcą trafiają do oddzielnej grupy. Sprawdź koszt wysyłki i możliwość odbioru przy każdej ofercie.

## Meble wprost z katalogu

Wybierz **Meble → Modele ze sklepów → Ceny i dostawa**. Włącz **Z dostawą** i wpisz kod pocztowy. Jeśli pod jednym kodem jest kilka miejscowości, wybierz strefę. Możesz też wybrać **Bez dostawy**, aby porównać same ceny.

Na początku listy zobaczysz najniższe sumy za jedną sztukę z dostawą. Pod każdą sumą sprawdzisz cenę produktu i koszt transportu. Modele z nieznanym kosztem wysyłki są niżej. Po zmianie ceny w podglądzie aplikacja przeliczy sumę. W **Zakupach** połączy produkty od tego samego sprzedawcy z wybranych pokoi i ponownie obliczy koszt dostawy.

1. Wyszukaj model po nazwie lub numerze, wklej odnośnik albo wybierz sklep. W kuchni skróty prowadzą do szafek dolnych i górnych, słupków, zlewozmywaków i stołów. Wyłącz **Ceny i dostawa**, aby zobaczyć również karty bez ceny oraz wyniki online.
2. Na karcie sprawdź szerokość, głębokość i wysokość w cm. Znak „–” oznacza brak parametru. Przy wyniku online spoza lokalnego zestawu można zmienić typ mebla. Jeśli tytuł zawiera trzy wymiary z jednostką, potwierdź kolejność liczb po sprawdzeniu karty. Sam tytuł nie przesądza, który wymiar opisuje wysokość. Przy dwóch wymiarach z jednostką, np. dla lustra Leroy Merlin 44830884, wybierz **Szer. × wys.** albo **Wys. × szer.**. Uzupełnij głębokość z karty. Podobne podpowiedzi obejmują grzejniki i wanny. Podpowiedź nie zmieni wcześniej wpisanych liczb. Przymiarka dywanu ma osobne pole na grubość w milimetrach.
3. Wybierz ścianę albo pozostaw ustawienie automatyczne. Projektant szuka wolnego odcinka z uwzględnieniem wnęk, wysokości okien, drzwi i innych przedmiotów. Preferuje wolną przestrzeń przed frontami oraz wyrównanie szafek. Uproszczone bryły nie odwzorowują dokładnego ruchu drzwi i szuflad. Przed zakupem sprawdź luz montażowy, przyłącza i wymagania producenta. Wymiary zabudowy nie obejmują dodatkowego blatu, nóżek i akcesoriów poza wymiarami na karcie.
4. Na planie liczba w kółku wskazuje nakładające się rzuty, np. szafkę górną nad dolną. Wybierz jedną i użyj **Wybierz** z nazwą drugiej na przesuwanym pasku. Kolor frontu i korpusu możesz zmieniać osobno. Wizualizacja rozpoznaje wybrane oznaczenia otwartych półek, drzwi i szuflad w nazwie. Układ i kolory są poglądowe. Zmiana koloru podglądu nie zmienia produktu w zakupach.
5. **Zmień model → Edytuj model** pozwala poprawić wymiary lub cenę. Dla obsługiwanych produktów Merkury Market po sprawdzeniu karty widać różnicę względem wpisanej ceny. Zatwierdzenie nowych danych wymaga wyboru proponowanej wartości i zastosowania na planie.
6. Gdy zabraknie miejsca przed meblem, jego obrys wyjdzie poza pokój lub elementy się nałożą, naciśnij **Pokaż na planie**. Widok 2D wskaże mebel do poprawy. Jeśli problem dotyczy kilku elementów, użyj **Następny**. Komunikat zniknie po usunięciu przyczyny.

### Jak sprawdzić, czy mebel się zmieści

Przy regulowanym fotelu aplikacja pokazuje wysokość całego mebla. Jeśli karta podaje oba końce zakresu, można wybrać **Najniżej** albo **Najwyżej**. Filtr uwzględnia najniższe ustawienie. Rozmiary dotyczą zewnętrznego obrysu.

- Wybierz **Maks. wymiary** i wpisz w centymetrach tylko te limity, które Cię interesują. Przykładowo szerokość wnęki można podać z przecinkiem. W wynikach pozostają lokalne karty z potwierdzonymi danymi dla wybranych osi. **Usuń limit** przywraca również oferty bez wymiarów.
- Wklej link produktu lub wybierz go z listy. Gdy wklejony adres nie ma miniatury, aplikacja sprawdza sklep i numer produktu w indeksie. Wybierz zdjęcie, aby je powiększyć. Przy nowym modelu spoza lokalnego zestawu wybrane karty Merkury Market automatycznie uzupełniają dostępne pola. Jeśli zaczniesz pisać przed odpowiedzią sklepu, wpisane lub celowo wyczyszczone pola pozostaną bez zmian. **Sprawdź dane** pozwala ponowić odczyt. Czas realizacji podawany przez sklep nie obejmuje gwarancji dostawy pod wskazany adres.
- Pomarańczowy prostokąt na rzucie pokazuje położenie po zatwierdzeniu. Przed zakupem sprawdź drzwi, dostęp do szuflad i przejścia. Rzut pokazuje uproszczone bryły. Po wybraniu innej ściany, zamianie elementu albo zmianie rozmiaru propozycja miejsca może się zmienić.
- Przy [stole ST28 z Merkury Market](https://www.merkurymarket.pl/produkt/stol-rozkladany-st28-160200x80cm-dab-wotan,106564.html) wybierz **Złożony** lub **Rozłożony**. W pozycji złożonej przerywany obrys sprawdza większy blat w tym samym miejscu bez przesuwania pozostałych mebli. Zakładamy symetryczne rozłożenie. Dwa ustawienia są dostępne, gdy sklep jednoznacznie podaje obie długości. W zakupach pozostaje jeden stół.
- Po odświeżeniu strony przeglądarka może odzyskać ostatnią zmianę sprzed automatycznego zapisu, jeżeli lokalna pamięć jest dostępna. Aplikacja używa tylko nowszej kopii tego samego pokoju. Na telefonie przy przejściu do tła wykonywana jest dodatkowa próba zapisu.

## Grzejnik pod oknem lub na wybranej ścianie

1. W pokoju otwórz **Meble → Grzejniki**. Wpisz np. „czarny grzejnik łazienkowy”, „kaloryfer 120 na 60” lub numer produktu. **Sklep i rozstaw** zawęża wyniki do jednej sieci i podanej wartości w mm. Przycisk **Z głębokością** pokazuje tylko modele z trzema wymiarami.
2. Jeśli masz okno na planie, wybierz **Pod oknem**. Przy kilku oknach wskaż właściwe. Ustaw odległość dolnej krawędzi od podłogi i minimalne miejsce do parapetu. Dla okna 120 cm z parapetem 90 cm oraz wpisanych odstępów 10 i 7,5 cm zostaje 120 × 72,5 cm. To przykład planowania. Wymagania montażowe sprawdź w instrukcji konkretnego produktu.
3. Lista jest uporządkowana według ceny za sztukę bez transportu. Karta pokazuje sklep, datę odczytu, zdjęcie i dostępne parametry. Przy braku głębokości wynik jest wstępny. **Ustaw pod oknem** wyśrodkuje wybrany model. **Wróć do modeli** pozwala zmienić wybór bez utraty filtrów.
4. W polu **Od ściany** wpisz całkowity wymiar z uchwytami. Domyślna wartość, jeśli jest dostępna, odpowiada głębokości korpusu. Sprawdź widok ściany od frontu. Przy kolizji z oknem lub meblem popraw położenie. Po zatwierdzeniu użyj **Montaż** albo **Zbliż w 3D**. Produkt i cena trafią do zakupów razem z pokojem.

Bryła 3D pokazuje gabaryty i orientacyjny wygląd. Potwierdź zgodność przyłączy i warunki pomiaru mocy u producenta. Wartość **ΔT50** oznaczamy osobno. Samo dopasowanie do miejsca nie określa wymaganej mocy grzejnika.

## Sypialnia i zakupy do łóżka

1. Wybierz **Sypialnia**. W gotowym układzie szafa stoi naprzeciwko łóżka. W **Meble → Modele ze sklepów** wyszukaj „łóżko 160 na 200 Tao”. Rozmiar 160 × 200 cm dotyczy materaca. Do sprawdzenia miejsca w pokoju służy **Maks. wymiary**. Dla tej ramy limit szerokości 160 cm jest za mały, a 167 cm wystarczy.
2. Wybierz **Ustaw w pokoju**. Jeżeli wstawiasz model w miejsce przykładowego łóżka, użyj **Zastąp · Łóżko**. Po zastosowaniu wybierz **Materac i stelaż**. Ten przycisk znajdziesz również w zakładce **Meble**.
3. Dla własnej ramy zmierz wewnętrzną szerokość i długość. Wpisz je w centymetrach. Przy gotowym modelu sprawdź, co jest w cenie. Opcja **Mam już** usuwa potrzebę zakupu jednej części przy tym łóżku.
4. **Dobierz najtańsze brakujące części** wybiera najtańszy dostępny w lokalnym katalogu materac lub stelaż zgodny z rozmiarem, wyłącznie gdy sklep potwierdził brak tej części w zestawie. Po podaniu kodu i wyborze **Z dostawą** przycisk **Dobierz części z dostawą** uwzględnia progi dostawy, części przypisane wcześniej i te oznaczone jako własne. Możesz zmienić propozycję, filtrować sklep i wpisać nazwę, numer albo twardość podaną przez sklep. Dopiero **Zapisz zestaw** aktualizuje pokój.
5. Przy materacu lub stelażu w **Materiały → Produkty** oraz w dodatkowych zakupach wybierz **Dobierz do łóżka**. Zapis przenosi jedną sztukę z listy i zachowuje wpisaną cenę. Pozostałe sztuki i akcesoria innych łóżek są nadal sumowane.
6. **Zbliż w 3D** pokazuje łóżko i wybrane części. W tym widoku mebel, który zasłania wybrany obiekt, może na chwilę zniknąć. **Cały pokój** przywraca widok. Zapis i cofnięcie dotyczą całego zestawu.

**Porównanie pełnych zestawów**. Wpisz „łóżko 160 na 200” i włącz **Najtańsze zestawy łóżek**. Aplikacja sortuje sumę za łóżko i brakujące części z uwzględnieniem cen z projektu. Filtr sklepu dotyczy łóżka. Sprawdź sprzedawców, a potem wybierz **Ustaw zestaw**. Ekran potwierdzenia podaje nazwy części, kwoty i daty. **Wstaw cały zestaw** umieszcza go na planie. Możesz cofnąć całą operację jednym ruchem. Porównanie pomija modele o nieznanym wyposażeniu.

**Z dostawą**. Wpisz swój kod pocztowy. Dla kodu obejmującego kilka miejscowości wskaż strefę. Na początku listy widzisz pełne kwoty dla jednego zestawu. Pod ceną jest koszt transportu. Na końcu znajdują się oferty wymagające potwierdzenia stawki. Wybierz **Bez dostawy**, by porównać same produkty. Wspólne zakupy przeliczają dostawę dla wszystkich pokoi. Zmiana ceny przy kolejnym imporcie jest widoczna przy łóżku lub części. Sprawdź również cenę zapisaną wcześniej w projekcie.

Zgodność rozmiaru nie gwarantuje dopasowania okuć, mocowania i nośności. Stelaż nominalnie 160 × 200 cm może mieć mniejsze wymiary rzeczywiste. Przed zakupem sprawdź instrukcję ramy, wysokość materaca i zakres dostawy. Gdy opis nie potwierdza zawartości kompletu, aplikacja prosi o sprawdzenie i pomija automatyczny dobór.

## Malowanie sufitu

1. Wybierz **Materiały → Sufit**. Możesz też wybrać **Na sufit** przy odpowiedniej farbie na liście ścian, produktów lub zakupów. Wyszukaj „biała farba 9 l”, „Dulux Idealny” lub kod koloru, np. „H0912”. W łazience aplikacja pokazuje tylko warianty z potwierdzonym zastosowaniem.
2. Jeśli malujesz już ściany, zobacz sekcję **Farby z Twoich ścian**. Obmiar łączy powierzchnie pokrywane tą samą farbą z tej samej karty sklepu. Odejmuje otwory od ścian, uwzględnia wnęki i wycięcia w rzucie sufitu oraz dolicza zapas. Gdy wystarczy farba ze ścian, dodatkowy koszt wynosi 0 zł.
3. Porównaj koszt dodatkowych puszek. Każda opcja zakłada jeden rozmiar opakowania. Warianty tej samej serii i odcienia mają osobne przyciski. Dla salonu o powierzchni 20,80 m² i farby Dulux Idealny Sufit przykładowy wybór to 1 × 9 l z [Bricomarché](https://www.bricomarche.pl/farba-dulux-idealny-sufit-9-l), 1 × 9 l z [Castoramy](https://www.castorama.pl/farba-dulux-idealny-sufit-white-9-l/5904078206898_CAPL.prd) albo 2 × 3 l z [Castoramy](https://www.castorama.pl/farba-dulux-idealny-sufit-biala-3-l/5904078206904_CAPL.prd). Sprawdź datę ceny. Dostawa jest liczona osobno w zakupach.
4. Wybierz **Zobacz na suficie w 3D**. Widok od góry nadal pokazuje meble. Do podglądu sufitu możesz wrócić przez **Światło i kadr → Na sufit**. Zestawienie barw w oknie wyboru to szkic poglądowy. Przed zakupem sprawdź fizyczną próbkę w swoim świetle.
5. W zakładce **Zakupy** wybierz nazwę farby, aby zmienić kolor albo usunąć malowanie sufitu. Kolor ścian pozostanie bez zmian. Ręczna cena i zakup przechodzą na obmiar tylko dla zgodnego produktu i jednostki. Każdą zmianę można cofnąć.

## Malowanie, tapetowanie i panele

- Wybierz powierzchnię, następnie kategorię lub wpisz nazwę, np. „panele winylowe Verde”, „tapeta 234144” albo „biała farba 10 l”. Sklep można też wpisać w zapytaniu, np. „pędzel płaski Brico”.
- Przy farbie obmiar uwzględnia powierzchnię netto, liczbę warstw, deklarowaną wydajność i 10% zapasu. Liczba puszek wynika z zużycia przed zaokrągleniem litrów do wyświetlenia. Dla części farb Śnieżka Barwy Natury używane są [parametry serii producenta](https://www.sniezka.pl/produkt/sniezka-barwy-natury/160-gorska-sciezka). Chłonne podłoże może zwiększyć zużycie.
- Przy tapetach szerokość każdego odcinka ściany jest przeliczana na całe pionowe pasy. Na docięcie każdego pasa przewidziano 10 cm. Aplikacja uwzględnia powtarzalność i przesunięcie wzoru, przewiduje rezerwę na dopasowanie początku rolki i łączy pasy tego samego produktu przed zakupem całych rolek. Powierzchnia jest podana netto, a liczba pasów zachowawczo pomija odzysk materiału przy otworach. Układ poziomy i wykorzystanie ścinków wymagają oddzielnego planu.
- Przy panelach obmiar uwzględnia opakowanie lub sztukę. Dla jodełki przyjęto 15% zapasu, dla pozostałych paneli 10%. Wykrycie zintegrowanego podkładu w nazwie eliminuje oddzielny podkład. Wzór, słoje i odcień na planie są poglądowe. Do oceny wyglądu użyj zdjęcia i próbki produktu.
- Nowe karty wykończeń bez potwierdzonego zastosowania w łazience są dostępne jako gotowe materiały w pozostałych pomieszczeniach. Przy ręcznym wpisie sprawdź przeznaczenie samodzielnie.
- Jeśli ten sam produkt ze sklepu był wcześniej dodany ręcznie, wybór **Zastąp ilość obmiarem** na gotowej karcie zastępuje wpis automatycznym wyliczeniem. Ręczna cena przechodzi przy zgodnych jednostkach, o ile nie ma już ceny przypisanej do wykończenia. Można cofnąć całą operację.

### Ten sam produkt w innym sklepie

W **Materiałach** wybierz podłogę albo ściany. Wpisz numer z etykiety, np. `4 003992 570830`, lub wklej `EAN: 4003992570830`. Wybierz ofertę, a potem rozwiń **Ten sam EAN**. Zobaczysz drugą cenę, ilość i datę odczytu. Przycisk **Wybierz** zmienia sklep dla wskazanej powierzchni. Ręczna cena pozostaje przypisana do swojej oferty.

- Dla podłogi 3,60 × 3,00 m z zapasem 10% potrzeba siedmiu paczek [Dąb Lugano w Bricomarché](https://www.bricomarche.pl/panel-podlogowy-dab-lugano-ac5-8mm) lub [tego samego panelu w Castoramie](https://www.castorama.pl/panele-podlogowe-laminowane-wodoodporne-classen-dab-lugano-ac5-1-973-m2/4003992570830_CAPL.prd). Każda zawiera 8 sztuk i wystarcza na 1,973 m². W Bricomarché przeliczenie z ceny za m² z 2027-01-01 daje około 759,50 zł. W Castoramie 7 × 98,61 zł z 2027-01-02 daje 690,27 zł. Szacowana różnica za materiały wynosi 69,23 zł.
- Wybierz **Z dostawą** i wpisz kod pocztowy. Rozwiń **Szczegóły koszyka**, żeby sprawdzić, których dostaw lub cen brakuje. Porównanie całych kwot z dostawą wymaga obu kompletnych wycen.
- [Beckers Light Grey 2,5 l w Bricomarché](https://www.bricomarche.pl/farba-lateksowa-beckers-designer-colour-light-grey-2-5-l) kosztował 107 zł za puszkę 2027-01-02. [Castorama](https://www.castorama.pl/farba-kolorowa-beckers-designer-light-grey-2-5-l/5902829026870_CAPL.prd) podawała 124 zł za puszkę. Dwie puszki kosztują odpowiednio 214 zł i 248 zł bez dostawy.
- Karty [Sigurd Wood Brown](https://www.bricomarche.pl/gres-szkliwiony-toronto-super-black-60-x-60-cm-egen), [Silver Peak Grey](https://www.bricomarche.pl/gres-szkliwiony-silver-peak-grey-matt-59-8-x-59-8-cm-gat-i) i [Uranos](https://www.bricomarche.pl/gres-szkliwiony-uranos-sgr89-1-60-x-60-cm-gat-i-antracytowy-stargres) zawierają po dwa kody. Każdy z nich prowadzi do produktu. Porównaj numer z etykietą, bo aplikacja nie wybierze za Ciebie jednego kodu do druku.

Ceny z 2027-01-02 w Bricomarché obejmują też [Jedynkę Perfekcyjną Plus 10 l](https://www.bricomarche.pl/farba-lateksowa-perfekcyjna-plus-10-l-jedynka) za 94,99 zł i [Premium White 10 l](https://www.bricomarche.pl/farba-lateksowa-premium-white-10-l) za 167 zł. Do obmiaru przyjmujemy kwotę za całe opakowanie. Karty [Tweed Grey](https://www.bricomarche.pl/gres-szkliwiony-tweed-grey-60-x-60-cm-egen), [Reflex Extra](https://www.bricomarche.pl/farba-lateksowa-wewnetrzna-reflex-extra-10-l-franspol) i [Patos Oak](https://www.bricomarche.pl/panel-expedition-4v-patos-oak-ac5-8-mm) sklep oznaczył jako archiwalne. Zostają w starych projektach do zamiany. Dostępność [Blonze Grey](https://www.bricomarche.pl/gres-szkliwiony-blonze-grey-60-x-60-cm-egen) wymaga sprawdzenia.

Weryfikacja etykiet z 2027-01-02 objęła 30 kart Bricomarché. Dla sześciu farb i jednego modelu paneli znaleźliśmy drugą ofertę zgodną z kodem i parametrami opakowania. W `designer-pack-labels.ts` są odnośniki do źródeł. Przed aktualizacją sprawdź pojemność, wydajność i warstwy albo wymiary, liczbę sztuk i pokrycie. Scenariusz `QA_PACK_LABELS=1` sprawdza zamianę, dostawę, ponowne otwarcie pokoju i listę do druku.

## Jak czytać koszty

**Najniższy koszt** porównuje nakład na aktualnie wybraną powierzchnię, z zapasem i zaokrągleniem do pełnych opakowań. Wyniki bez ceny trafiają na koniec. Po zastosowaniu produktu sekcja **W całym pokoju** łączy powierzchnie pokryte tym samym materiałem i zaokrągla liczbę opakowań dopiero po zsumowaniu. Dlatego liczba paczek może być niższa od sumy oddzielnych wycen.

W przypadku obsługiwanych produktów Merkury Market przyciski **Sprawdź cenę paczki** i **Sprawdź dane** odczytują dane z karty. Wynik może pochodzić z pamięci podręcznej z ostatnich sześciu godzin. Dla tej samej paczki wyświetla się różnica względem kosztorysu. Nową cenę lub wymiary trzeba przyjąć. Bez potwierdzenia jednostki lub przy sprzecznych danych aplikacja nie podmienia ceny. Ceny z pozostałych sieci w katalogu wykończeń i modeli to datowane odczyty. Dla nieznanych cen można podać własne kwoty.

### Lista do sklepu i wydruk kosztorysu

W **Zakupy → Drukuj listę do sklepu** dostaniesz listę z kosztorysu jednego pokoju, pogrupowaną według sklepów i sprzedawców. Działa także w widoku 2D. Pomija robociznę i pozycje oznaczone w pokoju jako posiadane. Nie uwzględnia transportu, zakupów odhaczonych w innych miejscach ani zmian ilości na wspólnej liście.

- **W przeglądarce** wybierz **Drukuj / PDF**. Zaznaczenia na kopii nie zmieniają kwot ani stanu projektu. Jeśli przeglądarka zablokuje nowe okno, możesz skopiować tekst. W oknie **Eksportuj kosztorys** przełączysz też widok między kosztorysem a listą **Do sklepu**. Drukuje się tylko wybrany widok.
- **Na telefonie** przycisk wydruku listy korzysta z systemowej obsługi drukowania. Jeśli wydruk się nie otworzy, możesz udostępnić tekst listy.
- **Do zamiany** zbiera wycofane oferty ze starszych projektów. Ich zapisane kwoty nadal wchodzą do kosztorysu. Nie pokazujemy do nich linku ani kodu kreskowego. Brakujące ceny pomijamy w sumie częściowej.

Na wydruku porównaj kod i zawartość paczki z etykietą. W lokalnym katalogu z 2027-01-02 można wydrukować kod EAN-13 dla 3 693 kart, w tym 954 z Castoramy i 2 739 z Bricomarché. Po pominięciu powtórzeń zostaje 3 561 kodów. Obejmują m.in. narzędzia, meble, blaty i 849 wykończeń z obmiarem. Numer karty sklepu i kod artykułu to oddzielne identyfikatory. Przykładowo [Solace Black](https://www.merkurymarket.pl/produkt/gres-solace-black-high-glossy-rekt-6060,151995.html) ma kod artykułu 3513539 i numer karty 151995. Ten sam EAN w dwóch sklepach nie wystarczy do potwierdzenia tych samych wymiarów i zawartości paczki.

**Zakupy z pokoi i dostawa** służą do wyliczenia wydatków, które jeszcze Cię czekają. Po wybraniu pokoi skopiuj lub udostępnij listę. Znajdziesz w niej ilości, ceny, koszt dostawy według grup sprzedawców oraz oszczędność na wspólnych opakowaniach. Kod pocztowy pozostaje poza treścią. Brak wyceny dostawy wymaga potwierdzenia w sklepie.

Dla porównywalnych odczytów ceny tej samej paczki różnica dotyczy ilości do kupienia. Jeśli dwa pokoje wymagają po 9 kartonów, a po połączeniu wystarczy 17, podwyżka o 12,99 zł za karton zwiększa koszt o 220,83 zł. Oszczędność na jednym kartonie widać osobno. Po wpisaniu własnej ceny, korekcie w zakupach remontu lub przy sprzecznych stawkach nie pokazujemy takiej różnicy.

Test `QA_PURCHASE_REPORT=1` obejmuje eksport, odhaczanie w kopii, zablokowane okno i kopiowanie koszyka po zakupie. `QA_WITHDRAWN=1` sprawdza ofertę wycofaną w kosztorysie, na wydruku i we wspólnych zakupach.

## Uzupełnianie wyceny

W **Zakupach** otwórz **Uzupełnij wycenę**. Przycisk pojawia się, gdy w kosztorysie brakuje ceny. W nowym pokoju zwykle trzeba wybrać podłogę i wykończenie ścian. Możesz też rozwinąć taką pozycję w kosztorysie i nacisnąć **Dobierz produkt z katalogu**.

1. Wskaż powierzchnię. Wpisz np. „czarna płytka” i opcjonalnie wybierz sklep. Zobaczysz produkty z ceną i danymi do obmiaru. Wyniki uwzględniają zapas, całe opakowania i wspólne zakupy tego samego produktu w pokoju. **Kolor 3D** oznacza przybliżony odcień z projektu, gdy brakuje zdjęcia.
2. Przy **Z dostawą** wpisz kod pocztowy. Na liście produktów porównujesz oddzielną przesyłkę danego produktu. W podsumowaniu możesz sprawdzić pozostałe zakupy dla pokoju. Rozwiń **Szczegóły koszyka**, żeby sprawdzić dostawy poszczególnych sprzedawców. Jeśli którejś kwoty brakuje, suma jest częściowa.
3. Jeśli masz własną ofertę, wybierz **Wpisz własną cenę**. Sprawdź jednostkę. Dla powierzchni bez przypisanego produktu wpisujesz cenę za m², a aplikacja dolicza 10% zapasu. Na przykład 13,38 m² z zapasem przy stawce 12,34 zł/m² daje 165,11 zł. Zero oznacza świadome wpisanie bezpłatnej pozycji.
4. Sprawdź koszt przed i po zmianach, w tym dodatkowe materiały, np. grunt. **Cofnij wybór** usuwa ostatnią propozycję. **Zastosuj w pokoju** nanosi wszystkie decyzje na projekt. Możesz je potem cofnąć jednym ruchem. Zamknięcie okna przed zastosowaniem odrzuca propozycje.

Wybór produktu zmienia wygląd powierzchni. Własna cena zachowuje projekt. Przy różnych kolorach ścian wybierz produkty osobno w **Materiałach**. Dostępność i aktualną cenę potwierdź w sklepie. Kosztorys ma charakter orientacyjny. Wspólne zamówienie do kilku pomieszczeń sprawdzisz w **Zakupach z pokoi**.

Scenariusze `QA_ESTIMATE=lazienka` i `QA_ESTIMATE=pokoj` sprawdzają oba sposoby wyceny, dostawę, anulowanie, zastosowanie, cofnięcie, ponowienie i zgodność kwot po ponownym otwarciu projektu.

### Lamele i płytki imitujące cegłę

W pokoju z jednakowymi ścianami bez wybranego produktu naciśnij **Wszystkie ściany**. Możesz przejść między **Farbami**, **Lamelami**, **Cegiełkami** i zakładką **Gipsowe**. Wpisz „czarne lamele”, „lamele dębowe”, „Linerio”, „cegiełka” lub numer produktu, np. 98733932. Dla jednej ściany użyj **Materiały → Ściany** i wybierz kierunek. Szybka zmiana rodzaju wykończenia omija łazienki, osobne kolory ścian, fototapety i strefy płytek.

Katalog obejmuje 89 ofert paneli lamelowych ze zdjęciem. Dla 82 z nich dostępna jest cena za sztukę. Wśród nich znajdziesz [dąb na filcu z Leroy Merlin](https://www.leroymerlin.pl/produkty/panele-scienne-3d-lamel-na-filcu-slim-270x30-cm-dab-6-lameli-98733932.html), [czarny panel z Castoramy](https://www.castorama.pl/panel-lamelowy-scienny-na-filcu-mdf-40-x-260-cm-czarny/5906295190073_CAPL.prd), [Stegu Linea Slim z Bricomarché](https://www.bricomarche.pl/lamele-scienne-stegu-linea-slim-265-x-15-cm-granatowo-czarny) i [czarny mat z Merkury Market](https://www.merkurymarket.pl/produkt/panel-lamelowy-3d-mdfhdf-czarny-mat-41x190x2750,150634.html). Źródła i daty odczytu zapisano w `designer-slat-panels.ts`. Ceny i dostępność mogą się zmienić.

- Do pokoju o wymiarach 380 × 320 cm i wysokości 270 cm potrzeba 48 paneli o wymiarach 30 × 270 cm (13 + 11 + 13 + 11). Obmiar zaokrągla każdy odcinek osobno, również przy wnękach. Nie odejmuje okien i drzwi ani nie dodaje kolejnych 10% zapasu.
- Gdy panel jest za krótki, aplikacja pokazuje konieczność łączenia, długość docinek i liczbę dodatkowych paneli. Na cięcie przyjmuje 3 mm. Przed zakupem sprawdź szerokość krycia i dopuszczalność łączenia u producenta.
- **Cegiełki** obejmują 35 płytek dekoracyjnych, w tym cztery gipsowe i [Loft Brick Chili](https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-loft-brick-chili-245658,9963.html). Wybór przypisuje płytkę i przelicza całe opakowania. Nie ma tu cegły do murowania.
- Dla 49 paneli bez sprawdzonego sposobu montażu aplikacja prosi o koszt mocowania w zł/m² ściany po odjęciu otworów. Wpisz 0, jeśli masz już komplet. Robociznę dla okładzin dekoracyjnych wyceń osobno.

#### Jak od wyszukania lameli przejść do obmiaru?

1. W projekcie łazienki otwórz **Materiały → Produkty**. Wpisz „lamele do łazienki”, „czarne lamele do lazienki” albo kod z etykiety, np. `5905952304563`. Lokalna wyszukiwarka rozpoznaje 40 ofert z czterech sklepów, w tym 9 z czernią w nazwie lub kolorze.
2. Przy produkcie naciśnij **Wybierz ścianę i oblicz**. Wskaż stronę pomieszczenia. Zobaczysz ilość paneli na wszystkie ściany z tym samym modelem i osobno ilość kleju do pomieszczenia. Jeśli panel był już na liście, obmiar zastąpi wpisaną ręcznie liczbę sztuk.
3. Dla 7 ofert Bricomarché, np. [S-Line Black](https://www.bricomarche.pl/panel-lamelowy-linerio-s-line-2650-x-122-x-12-mm-black-vox) i [M-Line White](https://www.bricomarche.pl/panel-lamelowy-linerio-m-line-2650-x-122-x-12-mm-white-vox), możesz przepisać cenę za sztukę z etykiety. Przy pustym polu aplikacja zachowa ilość i oznaczenie **Brak ceny**. Taka pozycja wymaga uzupełnienia przed porównaniem pełnych kosztów.
4. Sprawdź, czy ściana jest poza zasięgiem wody. Po potwierdzeniu wybierz **Zastosuj na ścianie**. Po otwarciu zapisanego projektu karta produktu pokaże Twoją stawkę w wierszu **W projekcie**. Cena sklepowa pozostanie osobną informacją.

W trzech parach lameli VOX Linerio aplikacja rozpoznaje ten sam panel po EAN, wymiarach i kolorze. Przykładem jest S-Line Black, EAN 5905952304563, w [Bricomarché](https://www.bricomarche.pl/panel-lamelowy-linerio-s-line-2650-x-122-x-12-mm-black-vox) i [Castoramie](https://www.castorama.pl/panel-lamelowy-scienny-vox-linerio-s-line-kompozyt-265-x-12-2-cm-czarny/5905952304563_CAPL.prd). Po wskazaniu jednej ściany rozwiń **Ten sam EAN**. Gdy znasz cenę w obu sklepach, zobaczysz różnicę za potrzebną liczbę paneli. Jeśli brakuje ceny drugiej oferty, uzupełnij ją na jej karcie. W łazience ponownie potwierdź położenie poza strefą mokrą.

Wyszukiwarka przygotowuje lokalne dane partiami, dzięki czemu w trakcie odczytu można poprawić zapytanie. Dla 82 zapytań sprawdzono trzy listy wyników przed zmianą i po niej. W żadnej z nich nie ubyło produktów. „Czarna płytka” nadal zwraca 269 pozycji w lokalnym katalogu produktów.

#### Lamele na ścianie w łazience

W **Materiałach** wybierz **Ściany** i jedną stronę pomieszczenia, np. **Wschód**. Wpisz „czarne lamele do łazienki”, „Linerio” lub numer produktu. Możesz porównać próbki i zobaczyć, ile paneli oraz kleju potrzeba. Zastosowanie lameli wymaga potwierdzenia, że ściana pozostaje sucha.

[Instrukcja VOX, strona 2](https://api-bw.vox.pl/file/product/category/instruction/VOX-Instrukcja-monta%C5%BCu-Linerio-52024.pdf#page=2) dopuszcza Linerio w pomieszczeniach wilgotnych poza miejscami bezpośrednio narażonymi na wodę. Zweryfikowano 40 ofert S-Line, M-Line i L-Line o wymiarach 12,2 × 265 cm z Leroy Merlin, Castoramy, Merkury Market i Bricomarché.

- Aplikacja pomija ściany przy wannie, prysznicu i kuchence. Sprawdza też narożniki i wnęki. Próg 35 cm służy wyłącznie do wykrywania bliskości na planie. Nie określa bezpiecznej odległości od wody ani źródła ciepła.
- Przy umywalce lub zlewie sprawdź, czy woda dosięga paneli. Jeśli tak, wybierz inne wykończenie. Wyszukując „lamele pod prysznic”, możesz przejść do płytek ściennych.
- Po przesunięciu wanny pod wykończoną ścianę zobaczysz ostrzeżenie w kosztorysie, koszyku i na wydruku. Wybrany materiał i obmiar zostają w projekcie. Próbki wracają do porównania po wskazaniu odpowiedniej ściany.

**Przykład z 2027-01-02.** W domyślnej łazience na wschodnią ścianę 220 × 260 cm potrzeba 19 paneli i szacunkowo 5 kartuszy kleju. [Linerio S-Line Mocca, kod 5600275](https://www.merkurymarket.pl/produkt/panel-lamelowy-vox-linerio-s-line-mocca-12x122x2650mm,106004.html) kosztował 89,95 zł za sztukę. Same panele kosztowały 1 709,05 zł. Dla kodu 00-002 z [dostawą kurierską przy przelewie tradycyjnym](https://www.merkurymarket.pl/koszyk/) suma wynosiła 1 958,05 zł. Dla 30-001 z [transportem lokalnym](https://www.merkurymarket.pl/koszty-dostawy/) wynosiła 1 754,05 zł. Obie kwoty dotyczą tylko paneli z dostawą. Klej jest osobną pozycją.

#### Jak dobrać listwy do lameli?

1. Na ścianie z wybranym panelem rozwiń **Listwy do lameli**. Sprawdź serię i kolor. Wybierz odcinki i zaznacz tylko wolne krawędzie. Listwy lewe i prawe mają różne szerokości. Na górę i dół służy profil uniwersalny dobrany do grubości panelu.
2. Przy wysokości większej niż 265 cm ustal sposób łączenia boków. Aplikacja pomija wtedy listwy pionowe. Każdy odcinek poziomy liczy osobno, zaokrąglając w górę do pełnych sztuk. Sprawdź wymiar po złożeniu zgodnie z [instrukcją VOX](https://api-bw.vox.pl/file/product/category/instruction/VOX-Instrukcja-monta%C5%BCu-Linerio-52024.pdf#page=3). Projektant zachowuje pełny obmiar paneli. Narożniki oraz obramowania drzwi i okien zmierz osobno.
3. Porównaj sklepy. **Z dostawą** uwzględnia wszystkie panele wybranego modelu oraz listwy z zaznaczonych krawędzi. Wybierz sklep i dodaj potrzebne sztuki. W **Zakupach** sprawdź cały koszyk pokoju, w tym klej i zapasy.
4. Projektant uwzględnia już dodane listwy tego samego rodzaju, serii i koloru także z innego sklepu. Pozostają na liście po zmianie projektu. Po zmianie wymiarów, krawędzi lub paneli skoryguj liczbę sztuk w **Materiałach → Produkty**. Listwę znajdziesz również po kodzie 5600284 lub po wpisaniu „lewa listwa do lameli mocca”.

**Przykład z 2027-01-02.** Na ścianie 220 × 260 cm z 19 panelami S-Line Mocca oba boki są odsłonięte. W Castoramie [lewa listwa](https://www.castorama.pl/listwa-lewa-vox-linerio-s-line-mocca-2-65-m2/5905952270493_CAPL.prd) i [prawa listwa](https://www.castorama.pl/listwa-prawa-vox-linerio-s-line-mocca-2-65-m2/5905952270523_CAPL.prd) kosztowały razem 74,96 zł. W Merkury Market [lewa](https://www.merkurymarket.pl/produkt/listwa-wykonczeniowa-lewa-linerio-s-line-mocca-2-65m,106062.html) i [prawa](https://www.merkurymarket.pl/produkt/listwa-wykonczeniowa-prawa-linerio-s-line-mocca-2-65m,106063.html) kosztowały razem 79,90 zł. Różnica 4,94 zł dotyczy samych listew. Przy zakupie w dwóch sklepach aplikacja pokazuje dostawę paneli i listew osobno. Dopóki brakuje wyceny z Castoramy, nie można rozstrzygnąć, gdzie cały zestaw będzie tańszy.

| Zakup paneli i obu listew w Merkury Market | Produkty | Dostawa | Razem bez kleju |
| --- | ---: | ---: | ---: |
| 00-002, [kurier przy przelewie tradycyjnym](https://www.merkurymarket.pl/koszyk/) | 1 788,95 zł | 249,00 zł | 2 037,95 zł |
| 30-001, [transport lokalny](https://www.merkurymarket.pl/koszty-dostawy/) | 1 788,95 zł | 45,00 zł | 1 833,95 zł |

**Zakres danych z 2027-01-02**

- Do 31 ofert paneli z czterech sieci można dobrać co najmniej jeden rodzaj listwy. Z 55 kart ze zdjęciami 40 pochodzi z Merkury Market, 7 z Castoramy i 8 z Bricomarché. Ceny są dostępne dla 47 kart. W Bricomarché trzeba potwierdzić ją lokalnie, np. dla [prawej listwy S-Line Mocca](https://www.bricomarche.pl/listwa-linerio-s-line-prawa-2650-x-35-x-12-mm-mocca-vox). Nie kopiujemy ceny z innej sieci.
- Brakuje potwierdzonych dopasowań dla Black i Natural Black oraz profili z Leroy Merlin o jednoznacznej serii. Pomijamy trzy listwy L-Line z Castoramy z rozbieżnością grubości 12 i 21 mm względem instrukcji VOX.
- W Merkury Market sprawdzono 17 koszyków z parą listew oraz 119 z parą i panelami w liczbie 19, 22, 23, 27, 32, 41 lub 45 sztuk. Inne ilości, listwy poziome i dodatkowe zakupy mogą wymagać potwierdzenia kosztu dostawy. Kod pocztowy pozostaje na urządzeniu.

Do sprawdzenia kolejnych wycen służy `node scripts/designer-handle-delivery.mjs --trims obserwacje.json`. Import wymaga zgodności serii, koloru, wymiarów, stron, kodów, liczby sztuk, cen i sumy brutto z wybranym kurierem. Uruchom `scripts/designer-smoke.cjs` z `QA_TRIMS=1`, aby sprawdzić wymiary, wybór krawędzi na dwóch ścianach i ponowne otwarcie projektu. Dodaj `QA_TRIMS_ONLINE=1` dla wyszukiwarki online albo `QA_TRIMS_TALL=1` dla ściany 310 × 270 cm.

#### Ile kosztuje dostawa lameli?

W **Materiałach** wybierz ścianę, wpisz „Modern Line” lub kod produktu, a potem wybierz **Z dostawą** i podaj kod pocztowy. Jeśli kod obejmuje kilka stref, wybierz miejscowość. Zobaczysz koszt paneli z dostawą, a przy ofertach Merkury Market także termin realizacji zamówienia. Termin realizacji nie określa dnia przyjazdu kuriera.

Przykłady dla [Modern Line Slim Natural, kod 5600817](https://www.merkurymarket.pl/produkt/panel-lamelowy-modern-line-slim-natural-12x122x2650mm,170305.html) według [koszyka Merkury Market](https://www.merkurymarket.pl/koszyk/) i [cennika transportu](https://www.merkurymarket.pl/koszty-dostawy/) z 2027-01-02. Cena jednego panelu wynosiła 69,95 zł. Wyceny dotyczą przelewu tradycyjnego, bez wniesienia i montażu.

| Ściana o wysokości 270 cm | Kod pocztowy | Sztuki z docinkami | Dostawa | Razem z dostawą |
|---|---|---:|---:|---:|
| 380 cm | 00-002 | 33 | 99,99 zł | 2 408,34 zł |
| 380 cm | 30-001 | 33 | 0 zł lokalnie | 2 308,35 zł |
| 700 cm | 00-002 | 60 | 199,98 zł za dwie wysyłki | 4 396,98 zł |

**Przy 60 sztukach można zaoszczędzić 49,02 zł.** Za jeden transport sklep policzył 249 zł. Osobne zamówienia na 27 i 33 sztuki kosztowały po 99,99 zł za dostawę. Aby uzyskać tę kwotę, trzeba złożyć dwa zamówienia. Przed zakupem sprawdź obie kwoty w sklepie i możliwość otrzymania paneli z tej samej partii.

- Dla 29 modeli Merkury Market zapisano 314 wycen, w tym 53 bez opłaty. Aplikacja sprawdza model, cenę i liczbę sztuk. Porównuje kuriera z dostępnym transportem lokalnym. Zmiana liczby sztuk może zmienić stawkę. Brak wyceny konkretnego koszyka nie oznacza bezpłatnej dostawy.
- **Zakupy** sumują ten sam produkt z kilku pomieszczeń i pomijają rzeczy już kupione. Dla dwóch różnych modeli można zobaczyć koszt dwóch odrębnych zamówień, jeśli oba mają wycenę. Przy jednym modelu aplikacja proponuje podział, gdy zna także cenę jednej wysyłki i podział jest tańszy.
- Dla 17 modeli Leroy Merlin widać stawkę początkową, np. [od 99 zł za dostawę Linerio Natural Black](https://www.leroymerlin.pl/produkty/panele-scienne-3d-lamel-pcv-linerio-m-line-natural-black-3-lamele-vox-91044206.html) lub [od 229 zł za dostawę białego Linerio](https://www.leroymerlin.pl/produkty/panele-lamele-scienne-winylowe-pcv-wodoodporne-do-lazienki-linerio-m-line-bialy-vox-85233536.html). Kwoty „od” nie wchodzą do sumy ani do rankingu z dostawą.
- Projektant wylicza dostawę lameli na urządzeniu, bez przesyłania kodu pocztowego do sklepu. Wyceny kuriera wymagają ważnego cennika oraz danych nie starszych niż 30 dni. Nietypowe ilości, dostawa powyżej 180 sztuk jednego modelu i zamówienia łączone z innym asortymentem mogą wymagać potwierdzenia.

#### Ile kleju potrzeba do lameli Linerio?

Dla 40 ofert VOX o wymiarach 12,2 × 265 cm z serii S-Line, M-Line i L-Line obmiar uwzględnia klej. Dla 33 z nich dostępna jest także cena paneli. Lista ofert porównuje same panele. W **Porównaj w pokoju** zobaczysz też koszt kleju do wszystkich takich ścian. Opłaty za transport sprawdź w podsumowaniu. Dopóki brakuje wyceny dostawy któregoś sklepu, aplikacja pokazuje sumę częściową.

Przykład z 2027-01-02 dla pokoju 380 × 320 × 270 cm

- [Linerio M-Line Natural Black z Leroy Merlin](https://www.leroymerlin.pl/produkty/panele-scienne-3d-lamel-pcv-linerio-m-line-natural-black-3-lamele-vox-91044206.html) kosztuje 83,99 zł za sztukę. Na cztery ściany wychodzi 118 pasów i 3 panele na docinki po 5 cm. Za 121 sztuk zapłacisz według tej ceny 10 162,79 zł.
- Obliczenie zakłada dwie pionowe spoiny o średnicy 4 mm na każdy pas. Razem to 118 × 2 × 2,7 m, czyli 637,2 m. Przy wydajności ok. 22 m z kartusza potrzeba 29 opakowań [kleju VOX 290 ml z Bricomarché](https://www.bricomarche.pl/klej-montazowy-uniwersalny-290-ml-vox). Przy cenie 44,99 zł za opakowanie klej kosztuje 1 304,71 zł. **Panele z klejem kosztują 11 467,50 zł** przed dostawą, bez listew i robocizny.
- Dla samej ściany północnej o długości 380 cm wystarczą według obmiaru 33 panele z docinkami i 8 kartuszy. Zmiana liczby ścian przelicza wspólną ilość kleju. W **Zakupach z pokoi** niepełne kartusze na tych samych warunkach cenowych łączą się przed zaokrągleniem.
- W **Zakupy → Materiały montażowe i inne** rozwiń klej, aby wpisać własną cenę lub wybrać **Mam już**. Jeśli klej był na liście, kosztorys zachowa większą z ilości wpisanej i wyliczonej. Wcześniejsza stawka mocowania za m² ma pierwszeństwo. W **Narzędziach do pracy** znajdziesz opcjonalny [wyciskacz Condor](https://www.bricomarche.pl/wyciskacz-do-mas-plastycznych-szkieletowy-condor). Przed zakupem sprawdź dopasowanie do kartusza.

To szacunek na podstawie [rysunku 2 w instrukcji VOX](https://api-bw.vox.pl/file/product/category/instruction/VOX-Instrukcja-monta%C5%BCu-Linerio-52024.pdf#page=6), [wymiarów profili](https://media2.castorama.pl/is/content/CastoramaPL/5905952290439_SDS_PL_CPpdf) i [wydajności kleju](https://vox.pl/product/klej-montazowy-20325). Zużycie zależy od podłoża, sposobu nakładania i otworów. Seria XS-Line Micro ma inny przebieg spoiny, więc koszt jej mocowania podajesz samodzielnie.

Do testów użyj `QA_SLATS=1` z `QA_ESTIMATE=pokoj` dla całego pomieszczenia lub z `QA_SAMPLES=1` dla porównania na jednej ścianie. Dodaj `QA_VOX=1`, aby sprawdzić klej.

#### Płytki gipsowe Stegu

W zakładce **Gipsowe** wpisz „kamień dekoracyjny”, „Parma” lub 63167394. Możesz też szukać „biała cegiełka z fugą” i „cegła bez fugi”. Są trzy modele z gotową fugą (Panama 1, Parma 1 i Villa Verde 1) i cztery układane na styk (Brickal 1, City 1, Hampton 1 i Savona 1). Plan docinek i kosztorys pomijają dodatkową fugę. Przy różnych okładzinach na ścianach podgląd zdjęcia lub 3D może jeszcze pokazywać odstęp z ustawień ceramiki. Te produkty są do suchych ścian wewnętrznych. Aplikacja pomija je na podłodze i w łazience.

Przykład z 2027-01-02 dla pokoju 380 × 320 × 270 cm z oknem i drzwiami

- Ściany mają 34,28 m² po zaokrągleniu. Do płytek doliczamy 10% zapasu. Dla [Parmy 1](https://www.leroymerlin.pl/produkty/cegla-dekoracyjna-gipsowa-na-sciane-stegu-parma-1-plytki-z-fuga-opakowanie-0-5-m2-30-szt-bialy-z-biala-fuga-63167394.html) wychodzi 76 opakowań po 0,5 m² w cenie 56,21 zł za paczkę. Same płytki kosztują 4 271,96 zł. Obmiar korzysta z powierzchni opakowania zadeklarowanej na karcie. Sprawdź liczbę docinek, zanim kupisz materiał.
- Na tę powierzchnię bez zapasu szacujemy 23 opakowania [kleju Powerelastik 5 kg](https://www.leroymerlin.pl/produkty/klej-do-plytek-i-kamienia-dekoracyjnego-stegu-powerelastik-gotowy-do-uzycia-wewnatrz-i-na-zewnatrz-5-kg-63438208.html), jedno opakowanie [gruntu 5 l](https://www.leroymerlin.pl/produkty/grunt-uniwersalny-stegu-pod-plytki-kamien-dekoracyjny-tapety-i-farby-wewnatrz-i-na-zewnatrz-5-l-63073879.html) i pięć opakowań [impregnatu Żywy Kolor 2 l](https://www.leroymerlin.pl/produkty/impregnat-do-kamienia-i-cegly-stegu-zywy-kolor-uniwersalny-plytki-betonowe-klinkier-dachowki-2-l-63431857.html). Kosztują łącznie 1 653,47 zł. **Płytki z materiałami do montażu kosztują 5 925,43 zł**, bez robocizny, narzędzi i dostawy. Dla [kamienia City 1](https://www.leroymerlin.pl/produkty/kamien-dekoracyjny-gipsowy-na-sciane-stegu-city-1-plytki-do-wnetrz-opakowanie-0-4-m2-8-szt-bialy-64809311.html) te same ściany kosztują 4 471,17 zł na tych samych warunkach.
- W **Porównaj w pokoju** zobaczysz, ile materiałów potrzeba po zmianie jednej ściany. Dla północnej ściany z oknem wychodzi 19 opakowań Parmy 1 za 1 067,99 zł i materiały do montażu za 484,54 zł. Przycisk **Jak liczymy zużycie?** pokazuje założenia. Wspólny koszyk łączy zapotrzebowanie na te same produkty przed zaokrągleniem.
- W **Narzędziach do pracy** znajdziesz pędzel i dwie piły płatnice z Castoramy, [400 mm](https://www.castorama.pl/pila-platnica-16-400-mm/3663602820000_CAPL.prd) i [450 mm](https://www.castorama.pl/pila-platnica-magnusson-11tpi-18-450-mm/3663602494331_CAPL.prd). Dodaj tylko potrzebne narzędzia. Do wyceny nie trafiają automatycznie.
- W sklepie Leroy Merlin sprzedawcą i nadawcą dziesięciu produktów jest Stegu. Wysyłka od 99,90 zł dla pojedynczej oferty nie określa dostawy całego zamówienia. Po podaniu kodu pocztowego sprawdź status w podsumowaniu. Dopóki sklep nie potwierdzi opłaty, pozostaje suma częściowa.

Szacunek dotyczy przygotowanego, suchego podłoża mineralnego. Przyjęto ok. 1,5 m² z opakowania według [producenta kleju](https://stegu.pl/produkt/klej-powerelastik/). Sklep podaje do 2,5 m². [Grunt](https://stegu.pl/produkt/grunt/) wystarcza do 50 m², a [impregnat](https://stegu.pl/produkt/zywy-kolor-do-kamienia/) na 8–10 m² z opakowania przy jednej warstwie. Przyjęto 8 m². Sprawdź chłonność, etykiety, zmianę koloru na próbce oraz [instrukcję dla gotowej fugi](https://stegu.pl/porady/instrukcje-montazu/instrukcja-montazu-plytek-gipsowych-ceglopodobnych-z-gotowa-fuga/) lub [montażu na styk](https://stegu.pl/porady/instrukcje-montazu/instrukcja-montazu-plytek-gipsowych-bez-fugowania/). Własne ceny i opcja **Mam już** są w **Zakupy → Materiały montażowe i inne**.

Karty o zmiennej długości elementów lub sprzecznych danych o paczce pozostają poza automatycznym obmiarem, m.in. Istria 66632912 i Montreal 64808942. Nie łączymy ofert innych sklepów na podstawie podobnej nazwy. Dane i źródła są w `designer-stegu.ts`. W testach użyj `QA_GYPSUM=1` z `QA_ESTIMATE=pokoj` albo `QA_SAMPLES=1`.

#### Jak wycenić klinkier z fugą?

Wpisz „płytka klinkierowa” w zakładce **Cegiełki**. Znajdziesz 31 modeli ściennych z Merkury Market o wymiarach 245 × 65 mm. Wymiary i ceny opakowań sprawdzono 2027-01-02. Dla 19 modeli o grubości 6,5 mm paczka zawiera 32 sztuki na 0,5 m². Dla 12 modeli o grubości 8 mm paczka zawiera 38 sztuk na 0,6 m².

1. Przy jednakowych ścianach w suchym pokoju znajdź [Loft Brick Chili](https://www.merkurymarket.pl/produkt/plytka-ceglopodobna-loft-brick-chili-245658,9963.html) po numerze **9963**. W **Uzupełnij wycenę** zobaczysz dwa warianty. **Tylko płytki** pozostawia do wpisania koszt materiałów montażowych za m². **Wybierz z fugą 8 mm** wpisuje przykładową spoinę o szerokości 8 mm i głębokości 5 mm. Własna stawka, również zerowa, ma pierwszeństwo.
2. Przy wyborze jednej ściany otwórz **Materiały → Ściany**, wskaż ścianę i zastosuj płytkę. W planie docinek możesz obrócić płytkę o 90° i ustawić spoinę. Zmiany dotyczą wszystkich ścian z fugą. Dobierz parametry do zaleceń producenta. Przy zerowej szerokości lub głębokości większej niż grubość płytki koszt montażu wymaga wpisania stawki. Przed fugowaniem sprawdź na próbce, czy fuga nie przebarwia płytki.
3. Naciśnij **Jak liczymy zużycie?**, aby sprawdzić ilości dla całego pokoju. W przykładzie ściany po odjęciu okien i drzwi mają 34,275 m². Po dodaniu 10% zapasu na płytki potrzeba 63 paczek po 49,79 zł. Płytki kosztują 3 136,77 zł.

| Materiały z Leroy Merlin | Zakup dla przykładowej spoiny | Kwota |
| --- | ---: | ---: |
| [Flexo Ultrament 25 kg](https://www.leroymerlin.pl/produkty/klej-do-klinkieru-flexo-25-kg-ultrament-43954400.html) | 4 × 74,49 zł | 297,96 zł |
| [Atlas Uni-Grunt 5 l](https://www.leroymerlin.pl/produkty/grunt-gleboko-penetrujacy-uni-grunt-5l-atlas-40515811.html) | 2 × 42,49 zł | 84,98 zł |
| [Atlas Szary 035 5 kg](https://www.leroymerlin.pl/produkty/fuga-ceramiczna-atlas-szary-035-5-kg-82616792.html) | 9 × 81,49 zł | 733,41 zł |
| **Klej, grunt i fuga razem** | | **1 116,35 zł** |

**Płytki i materiały kosztują 4 253,12 zł** przed doliczeniem dostawy, narzędzi i robocizny. Ceny pochodzą z kart produktów z 2027-01-01 i 2027-01-02. Dostępność i cenę potwierdź w sklepie. Kwoty dostawy „od” przy pojedynczych produktach nie określają opłaty za całe zamówienie pod dany kod. Bez potwierdzenia aplikacja pokazuje sumę częściową.

Przyjęto suchą, chłonną ścianę mineralną. [Producent kleju](https://ultrament.pl/produkty/flexo-klej/) podaje około 0,41 m² na kilogram. Dla gruntu przyjęto dolną granicę wydajności z karty sklepu, czyli 25 m² z 5 l. Sprawdź podłoże i potrzebę gruntowania. Masa fugi wynika ze [wzoru Atlas na stronie 6](https://www.atlas.com.pl/wp-content/uploads/2026/08/atlas_fuga_ceramiczna_plik_karta-techniczna.pdf#page=6), z uwzględnieniem wymiarów płytki i spoiny.

Do wyboru są cztery kolory. Koszyk dobiera najtańszą kombinację [2 kg](https://www.leroymerlin.pl/produkty/fuga-ceramiczna-atlas-szary-035-2-kg-82616759.html) i 5 kg w danym kolorze u tego sprzedawcy, przed dostawą. Sumuje zużycie między pokojami, zachowując zakupy, własne ceny i ręczne ilości.

Źródła i grubości płytek znajdują się w `designer-clinker.ts`. W testach użyj `QA_CLINKER=1` z `QA_ESTIMATE=pokoj` albo `QA_SAMPLES=1`.

### Pokrycie wyceny powierzchni na 2027-01-02

| Sklep | Produkty z obmiarem | Wycenione i sprawdzone w projekcie | Z adresem zdjęcia wśród wycenionych |
|---|---:|---:|---:|
| Castorama | 765 | 754 | 749 |
| Leroy Merlin | 3 128 | 3 127 | 3 116 |
| Merkury Market | 1 260 | 1 259 | 1 258 |
| Bricomarché | 172 | 9 | 9 |
| **Razem** | **5 325** | **5 149** | **5 132** |

Zestawienie obejmuje lokalny katalog wykończeń. W Bricomarché 163 produkty z obmiarem nadal wymagają potwierdzenia ceny. Podczas kontroli 2027-01-02 na 161 dostępnych kartach, w tym na 7 kartach Linerio, nie było widocznej ceny produktu. Dwóch kart nie udało się odczytać. Darmowy odbiór nie określa ceny towaru. W łazience można użyć paneli z 40 ofert Linerio na pojedynczej ścianie po sprawdzeniu warunków. Nadal brakuje m.in. zweryfikowanych tapet do łazienki. Jeśli brakuje odpowiedniej oferty, można podać własną stawkę.

W katalogu `artifacts/mobile` polecenie `pnpm exec tsx --tsconfig tsconfig.json scripts/check-designer-estimate.ts` porównuje ilości, ceny i karty produktów przed zapisem i po otwarciu projektu. Test objął 10 019 kombinacji produktu, powierzchni i rodzaju pomieszczenia. Osobno sprawdzono 1 335 wariantów obmiaru lameli i kwot w koszyku dla pięciu wysokości i trzech kształtów pomieszczeń. Dodatkowe 63 warianty sprawdzają płytki gipsowe, materiały do montażu i osobne zamówienie u sprzedawcy. Kolejne 372 warianty obejmują 31 płytek klinkierowych, trzy kształty pomieszczeń i cztery ustawienia spoiny. Test niezależnie porównuje koszt kombinacji opakowań po ponownym otwarciu projektu. Dodatkowo audyt sprawdza 314 wycen wysyłki lameli, w tym siedem tańszych po podziale, oraz 174 wyceny wynikające z wymiarów ścian pokoju. Dla łazienek weryfikuje 360 wariantów po zapisie i odczycie, w tym 153 z dostawą Merkury Market. Test działa na zapisanych danych. Bieżące stany magazynowe, działanie linków do zdjęć i pełny asortyment sklepów wymagają oddzielnej weryfikacji.

## Porównanie koszyków w jednym lub kilku pomieszczeniach

Wybierz **Zakupy → Porównaj koszyki**. Przycisk pojawi się, gdy dla pozycji w pokoju dostępny jest inny sklep lub zestaw opakowań albo można dołączyć inne pomieszczenie. Aplikacja porównuje koszyk pokoju bez robocizny. Pozostałe produkty zachowują swoje ceny i ilości.

1. Wybierz **Z dostawą** i podaj kod pocztowy. Jeśli kod obejmuje kilka miejscowości, wybierz właściwą. W trybie **Bez dostawy** porównasz same produkty.
2. Otwórz **Pokaż podział** i **Produkty i ceny**. Zobaczysz ilości, ceny i podział na sprzedawców. Pozycje bez wskazanego sklepu mają osobną grupę. Suma częściowa pomija produkty bez ceny.
3. Porównaj propozycje. Aplikacja sprawdza aktualny wybór oraz najtańsze opakowania kleju Atlas Plus, folii CL 51 i białego silikonu Soudal w poszczególnych sklepach. Dla wybranych farb i paneli sprawdza także oferty z tym samym kodem EAN i zgodnym opakowaniem.
4. **Zastosuj w pokoju** zmienia wyłącznie pokazane pozycje. Jedno cofnięcie przywraca wcześniejszy wybór. W połączonym projekcie po zmianie wybierz **Aktualizuj zakupy remontu**. Do odhaczania wspólnych zakupów służy **Zakupy z pokoi i dostawa**.

**Przykład.** Dwie puszki Beckers Light Grey kosztują w Bricomarché o 34 zł mniej niż w Castoramie według odczytów z 2027-01-02. Jeśli pozostałe produkty zamawiasz w Castoramie, podział na dwa sklepy opłaci się, gdy łączna dostawa podrożeje o mniej niż 34 zł. Przy równej różnicy oba warianty kosztują tyle samo.

Porównanie uwzględnia wyłącznie sprawdzone odpowiedniki. Pomija zamiany zmieniające odhaczone zakupy pokoju, własne ceny i ręczne ilości. Jeżeli tylko część wariantów ma pełną wycenę, zobaczysz liczbę wycen i najniższą sumę w tej grupie. Brakująca dostawa wymaga potwierdzenia. [Warunki Bricomarché](https://www.bricomarche.pl/dostawa) zależą m.in. od wymiarów i masy przesyłki. Bezpłatny odbiór w sklepie nie oznacza bezpłatnej dostawy.

Scenariusz `QA_BASKET=1` obejmuje porównanie opakowań, ceny w podziale na sklepy, dostawę do Krakowa, cofanie zmiany, ponowne otwarcie pokoju i zakup części materiałów. Scenariusz `QA_PACK_LABELS=1` sprawdza też próg opłacalności drugiego sklepu.

### Wspólny koszyk kilku pomieszczeń

1. Otwórz **Zakupy → Porównaj koszyki → Dodaj inne pomieszczenia**. Zaznacz pokoje lub wybierz **Wszystkie**. Bieżący projekt pozostaje w porównaniu. Dla każdego pokoju wybierasz jeden wariant.
2. Jeśli użyjesz tej samej wiertarki w kilku pokojach, zaznacz **Użyję tych samych narzędzi w kilku pokojach**. Dla identycznego narzędzia wystarczy największa liczba sztuk potrzebnych w jednym pokoju. Materiały liczymy według łącznego zapotrzebowania wszędzie tam, gdzie można dzielić opakowania.
3. Wybierz **Z dostawą** i wpisz kod pocztowy. Sprawdź, ile wariantów ma pełną wycenę. Przy dużej liczbie kombinacji aplikacja oznaczy ograniczone porównanie. Ceny z transportem można porównywać tylko dla w pełni wycenionych wariantów.
4. Rozwiń **Zmiany w pokojach**, żeby zobaczyć oddzielne obmiary. W **Pokaż podział → Produkty i ceny** znajdziesz ostateczne ilości dla każdego sklepu. Odhaczenia i własne ceny z listy dotyczą konkretnego zestawu pokoi i ilości.
5. Użyj **Kopiuj listę zakupów** w przeglądarce lub **Udostępnij listę zakupów** na telefonie. Lista zawiera sklepy, ilości i dostępne linki do produktów. Pomija kod pocztowy i odhaczone zakupy. Porównanie kilku pokoi zachowuje wszystkie zapisane projekty.

**Przykład z 2027-01-02.** W dwóch łazienkach po odhaczeniu pozostałych zakupów wystarczyły dwa worki kleju Atlas Plus po 20 kg i jeden 5 kg. W [koszyku Merkury Market](https://www.merkurymarket.pl/koszyk/) materiały kosztowały 162,97 zł. Z [dostawą](https://www.merkurymarket.pl/koszty-dostawy/) dla kodu 30-001 wyszło 207,97 zł, a dla 00-002 było to 281,97 zł. Tylko jeden z dziewięciu wariantów miał pełną wycenę. Pozostałe wymagają potwierdzenia kosztu dostawy.

Scenariusz `QA_EAN_DELIVERY=1` sprawdza te kwoty po zmianie kodu i treść listy. Z dodatkową flagą `QA_EAN_LIMIT=1` sprawdza trzy pomieszczenia i przerwanie obliczeń po zmianie wyboru.

### Narzędzia i dodatkowe materiały

Po dodaniu produktów w **Materiały → Produkty** otwórz **Zakupy → Porównaj koszyki**. Na dzień 2027-01-02 sprawdziliśmy 74 pary ofert Bricomarché i Castoramy dostępnych dla osobno dodanych pozycji. Porównanie wymaga zgodności EAN, zawartości opakowania i daty odczytu ceny. Aplikacja zachowuje liczbę sztuk. Pomija pozycje zamontowane na planie, odhaczone, oznaczone jako posiadane i te z własną ceną.

W 35 sprawdzonych parach oznaczenia „opak.” i „szt.” dotyczą jednego pojemnika tej samej wielkości. Zobaczysz jednostkę sklepu i zawartość, np. 2 opakowania po 15 kg. Dla innej gramatury lub wielopaku aplikacja pomija taką zamianę.

W każdym z dwóch testowych pokoi dodaliśmy dwa opakowania folii Atlas 15 kg z [Bricomarché](https://www.bricomarche.pl/folia-w-plynie-szybkoschnaca-15-kg-atlas) oraz dwa silikony Atlas 022 po 280 ml z [Castoramy](https://www.castorama.pl/silikon-atlas-022-orzechowy-280-ml/5905400277180_CAPL.prd). Po wybraniu [folii w Castoramie](https://www.castorama.pl/folia-w-plynie-atlas-szybkoschnaca-15-kg/5905400514506_CAPL.prd) i [silikonu w Bricomarché](https://www.bricomarche.pl/silikon-sanitarny-silton-s-022-orzechowy-280-ml-atlas) różnica wynosi 171,96 zł za produkty, według odczytów z 2027-01-01. Dostawa wymaga osobnego potwierdzenia. Scenariusz `QA_EAN_ROOMS=1` sprawdza te wyliczenia. Dodanie `QA_EAN_SHARED=1` uruchamia test wspólnej młotowiertarki.

Oprócz obecnej listy program sprawdza najniższe ceny jednostkowe oraz przeniesienie pasujących produktów do jednego z dwóch sklepów. Pozwala to porównać koszt ograniczenia liczby sklepów także przy długiej liście. Inne produkty mogą nadal wymagać osobnego zamówienia.

W scenariuszu `QA_BASKET_GOODS=1` dwie młotowiertarki DeWalt (EAN 5035048546925) i nożyce Top Tools (EAN 5902062010339) dają łącznie 190,99 zł różnicy w cenie produktów według odczytów z 2027-01-01. Test wykonuje zamianę w obu kierunkach, cofa ją i sprawdza zapisane ilości po otwarciu projektu.

### Dostawa kleju Atlas Plus

Dnia 2027-01-02 sprawdziliśmy w [koszyku Merkury Market](https://www.merkurymarket.pl/koszyk/) 19 zestawów worków [20 kg](https://www.merkurymarket.pl/produkt/klej-do-plytek-atlas-plus-s1-20kg,59114.html) i [5 kg](https://www.merkurymarket.pl/produkt/atlas-plus-klej-odksztalcalny-c2te-s1-5kg,59115.html) z dostawą kurierską na terenie Polski przy płatności przelewem. Odczyty obejmują 1–8 dużych worków, 1–4 małe oraz 1–7 dużych z jednym małym. Po podaniu kodu pocztowego aplikacja wybiera niższą z dostępnych kwot transportu krajowego i lokalnego.

- Dla jednego dużego i jednego małego worka w przykładzie z kodem 00-002 produkty kosztują 98,98 zł, a dostawa 119 zł. W Krakowie przy kodzie 30-001 lokalna dostawa kosztuje 45 zł. Daje to odpowiednio 217,98 zł i 143,98 zł.
- Przy zapotrzebowaniu na 9,44 kg i kodzie 00-002 dwa małe worki z dostawą kosztują 84,97 zł, o 98,02 zł mniej niż duży worek z dostawą. Podpowiedź wskazuje produkt w sklepie. Decyzja o zamianie przy zakupie pozostaje po stronie użytkownika, a zapisany obmiar i liczba worków w kosztorysie pozostają bez zmian.

Stawki krajowe dotyczą dokładnego składu zamówienia, ilości i cen. Dodatkowy produkt w tej samej przesyłce wymaga nowej wyceny. Aplikacja sprawdza ważność odczytów i taryfy lokalnej przez maksymalnie 30 dni. Dostępność i cenę końcową potwierdź w sklepie. Importer `scripts/designer-handle-delivery.mjs --adhesives` weryfikuje pozycje, wybraną metodę transportu i sumę brutto. Podpowiedź sprawdza scenariusz `QA_BASKET=1` z `QA_SMALL_BAGS=1`.

#### Jak zamówić płytki z klejem?

1. Wybierz płytki na podłogę lub ściany. Wejdź w **Zakupy → Dobierz opakowania → Klej**. W sekcji **Płytki i klej · Merkury Market** włącz **Z dostawą**. Wpisz kod pocztowy i w razie potrzeby wskaż miejscowość.
2. Sprawdź liczbę opakowań, koszt kleju Atlas Plus i transportu. Kwota u góry obejmuje płytki z tego sklepu i klej do pokoju. Zielony tekst pokazuje, ile zaoszczędzisz względem dwóch osobnych zamówień tych produktów z Merkury Market.
3. Rozwiń **Klej z innego sklepu?**. Zobaczysz, kiedy oddzielny zakup kleju w innym sklepie się opłaci. Koszt płytek wraz z ich dostawą jest już wliczony.
4. Użyj **Wybierz klej do zestawu** albo wybierz inny sklep. Przycisk **Zastosuj klej** pokazuje cenę wybranych worków. Po zapisaniu sprawdź w koszyku pozostałe produkty i odhacz to, co już masz.

**Przykłady z 2027-01-02.** Ceny brutto dla łazienki 2,2 × 2,6 m o wysokości 2,6 m. W dwóch ostatnich przykładach wykończono także ściany.

| Płytki | Klej | Towar | Z dostawą 00-002 | Z dostawą 30-001 |
| --- | --- | ---: | ---: | ---: |
| 5 opak. [Vertigo](https://www.merkurymarket.pl/produkt/gres-patchwork-vertigo-black-29-829-8,69448.html) | 20 kg + 5 kg | 577,12 zł | 696,12 zł | 622,12 zł |
| 5 opak. [Solace](https://www.merkurymarket.pl/produkt/gres-solace-black-high-glossy-rekt-6060,151995.html) | 2 × 20 kg | 912,78 zł | 1031,78 zł | 957,78 zł |
| 5 opak. Solace i 17 opak. [Maxigen](https://www.merkurymarket.pl/produkt/gres-maxigen-black-high-glossy-rekt-6060,108329.html) | 6 × 20 kg | 3369,49 zł | 3488,49 zł | 3369,49 zł |
| 12 opak. [Kenya](https://www.merkurymarket.pl/produkt/gres-kenya-negro-grande-pol-rekt-80160,113663.html) | 8 × 20 kg | 6960,05 zł | 6960,05 zł | 6960,05 zł |

**Przykład z Castoramą.** Dla kodu 00-002 płytki Vertigo z dostawą kosztują 597,14 zł. Po doliczeniu 63,98 zł za [worek 25 kg](https://www.castorama.pl/klej-wysokoelastyczny-atlas-plus-odksztalcalny-25-kg/5905400658866_CAPL.prd) według ceny z 2027-01-01 suma wynosi 661,12 zł przed dostawą kleju. Zakup w dwóch sklepach będzie tańszy, jeśli za transport kleju zapłacisz mniej niż 35 zł. Przy 35 zł koszty się zrównają.

**Zakres danych.** Dnia 2027-01-02 w [koszyku Merkury Market](https://www.merkurymarket.pl/koszyk/) sprawdzono 286 zestawów obejmujących 81 modeli płytek i worki Atlas Plus przy przelewie tradycyjnym. Aplikacja porównuje koszt przesyłki krajowej z [transportem lokalnym](https://www.merkurymarket.pl/koszty-dostawy/) i osobnymi dostawami. Odczyty obowiązują maksymalnie 30 dni. Dostawa krajowa wymaga zgodności produktów, liczby opakowań i cen. Gdy znamy wyłącznie koszt dwóch przesyłek, zobaczysz **Dwa zamówienia**. Własne ceny i ręcznie dodane worki mogą wyłączyć podpowiedź. Brak wyceny oznacza konieczność potwierdzenia kwoty w sklepie.

Dane można sprawdzić poleceniem `node scripts/designer-tile-delivery.mjs --with-adhesive obserwacje.json --preview`. Import sprawdza ceny kleju, numery produktów, liczbę opakowań i sumę brutto. Jeśli istnieje też osobna wycena płytek, obie karty muszą mieć zgodne ceny i daty. Kosztu wysyłki zestawu z klejem nie przenosimy na same płytki. Testy interfejsu korzystają z `QA_FINISH_DELIVERY=1` i zmiennej `QA_TILE_KIT` z wartością `floor`, `patch`, `walls`, `other`, `split` lub `free`.

#### Jak porównać płytki na podłogę i ściany?

1. Otwórz łazienkę i wejdź w **Materiały → Łącz wzory · Merkury Market**. Możesz obejrzeć propozycje bez zmiany projektu.
2. Włącz **Z dostawą**. Wpisz kod pocztowy. Jeżeli kod obejmuje kilka miejscowości, wybierz właściwą. Do czasu wskazania strefy zobaczysz tylko cenę produktów.
3. Porównaj **Wszystkie** albo wybierz **Jeden wzór**. Użyj opcji **Zachowaj podłogę** lub **Zachowaj ściany**, jeżeli wybrany wzór ma pozostać. Ta druga opcja wymaga jednego wzoru na ścianach.
4. Szukaj po nazwie, formacie lub numerze sklepu. Wpisz np. „Vertigo Carmen”, „60 × 60” albo „69448 12586”. Jeśli zestaw z nieznanym kosztem przewozu może być tańszy, użyj **Porównaj bez wyceny dostawy**.
5. Naciśnij **Wybierz ten zestaw**, sprawdź liczbę opakowań i potwierdź przez **Zastosuj w łazience**. Jeden krok **Cofnij** przywraca poprzednią podłogę, osobne wykończenia ścian i klej. Po ponownym otwarciu projektu sprawdź **Zakupy**.

**Przykład z 2027-01-02** dla łazienki 2,2 × 2,6 m o wysokości 2,6 m z domyślnymi otworami. Na ściany przypada 21,44 m². Oba warianty obejmują 6 worków [Atlas Plus po 20 kg](https://www.merkurymarket.pl/produkt/klej-do-plytek-atlas-plus-s1-20kg,59114.html) za 383,94 zł.

| Podłoga i ściany | Płytki | Razem z klejem | Z dostawą 00-002 | Z dostawą 30-001 |
| --- | ---: | ---: | ---: | ---: |
| 5 opak. [Vertigo](https://www.merkurymarket.pl/produkt/gres-patchwork-vertigo-black-29-829-8,69448.html) i 15 opak. [Carmen](https://www.merkurymarket.pl/produkt/glazura-carmen-nero-2550,12586.html) | 2055,21 zł | 2439,15 zł | 2558,15 zł | 2439,15 zł |
| 20 opak. [Terakota Carmen](https://www.merkurymarket.pl/produkt/terakota-carmen-nero-29-529-5,12590.html) | 2097,00 zł | 2480,94 zł | 2599,94 zł | 2480,94 zł |

Różnica wynosi **41,79 zł**. Tyle samo co Vertigo kosztuje tu [Naomi](https://www.merkurymarket.pl/produkt/gres-patchwork-naomi-black-29-829-8,69449.html). Dla kodu 00-002 mamy pełne kwoty dla 121 z 816 kombinacji. Najtańszy z pozostałych 695 zestawów kosztuje 2629,48 zł jeszcze przed doliczeniem dostawy. Dla każdego z 24 zachowanych wzorów podłogi da się wskazać najtańszy zestaw z dostawą. Na przykład [Kenya 80 × 160](https://www.merkurymarket.pl/produkt/gres-kenya-negro-grande-pol-rekt-80160,113663.html) na podłodze i glazura Carmen na ścianach kosztują wraz z klejem i przewozem 3692,04 zł. Dla 30-001 [taryfa lokalna](https://www.merkurymarket.pl/koszty-dostawy/) pozwala porównać wszystkie 816. Po zmianie wymiarów, otworów, zużycia kleju lub zasięgu płytek liczba wycen może się zmienić.

Porównanie obejmuje 24 wzory podłogowe i 34 ścienne spośród czarnych płytek w Merkury Market. Nie obejmuje innych sklepów, fug, robocizny ani pozostałego wyposażenia. Jeśli kupujesz płytki na jedną powierzchnię, wpisz „czarna płytka” w katalogu i wybierz **Płytki z klejem**. Zmianę sklepu dla kleju potwierdzisz osobno. Własne ceny, posiadany klej lub produkty już dodane do zakupów mogą ograniczyć wybór.

Testy w przeglądarce uruchamia się z `QA_FINISH_DELIVERY=1` i zmienną `QA_KIT_RANK` o wartości `direct`, `pair`, `same`, `keep`, `floor`, `walls`, `shared` albo `accent`.

#### Jak porównać jeden wzór w czterech sklepach?

1. Otwórz łazienkę i wybierz **Materiały → Jeden wzór · 4 sklepy**. Porównanie obejmuje płytki na podłogę i wszystkie ściany oraz klej z tej samej sieci. Fuga, pozostałe zakupy i robocizna są poza tą kwotą.
2. Wpisz „czarna płytka”, nazwę, format lub numer produktu. **Wyczyść** pokazuje wszystkie pasujące wzory. Dotknij sklepu, żeby zawęzić wyniki. Wybierz **Sprawdź płytki i klej**, aby zobaczyć zdjęcia, wielkości worków, ceny i daty odczytu.
3. Włącz **Z dostawą** i wpisz kod. Gdy strefa jest niejednoznaczna, wskaż miejscowość. Kwoty przy sklepach to najniższe ceny produktów. Osobno widać najniższą potwierdzoną kwotę za produkty z dostawą i próg, poniżej którego może wygrać inny zestaw.
4. Wybierz **Sprawdź, co zmieści się w budżecie** i wpisz kwotę. Pod podsumowaniem możesz wyświetlić tylko zestawy **W budżecie z dostawą** lub **Do sprawdzenia**. Te drugie wymagają potwierdzenia ceny albo kosztu przewozu. Limit działa do zamknięcia porównania.
5. Przy braku ceny wpisz kwotę za całe opakowanie i wybierz **Przelicz z tą ceną**. Zapiszesz ją dopiero po wybraniu wzoru i potwierdzeniu zmiany w łazience. **Cofnij** przywraca poprzedni projekt wraz z cenami.

**Przykład z 2027-01-02.** W tej samej łazience dla kodu 00-002 hasło „czarna płytka” daje 61 propozycji. W 56 znamy cenę materiałów, w 24 także dostawę. Porównujemy koszty pokrycia tych samych powierzchni różnymi produktami.

| Sklep i płytki | Opakowania | Klej Atlas Plus | Razem bez dostawy |
| --- | ---: | --- | ---: |
| Castorama [Atlet](https://www.castorama.pl/gres-mrozoodporny-szkliwiony-atlet-goodhome-60-x-60-cm-black-1-78-m2/5063022738295_CAPL.prd) | 17 | [5 × 25 kg](https://www.castorama.pl/klej-wysokoelastyczny-atlas-plus-odksztalcalny-25-kg/5905400658866_CAPL.prd) | 1681,60 zł |
| Merkury Market [Carmen](https://www.merkurymarket.pl/produkt/terakota-carmen-nero-29-529-5,12590.html) | 20 | 6 × 20 kg | 2480,94 zł |
| Leroy Merlin [Blush](https://www.leroymerlin.pl/produkty/gres-szkliwiony-blush-black-59-7x59-7-86273195.html) | 21 | [2 × 25 kg](https://www.leroymerlin.pl/produkty/zaprawa-klejowa-plus-25-kg-atlas-45634631.html) i [3 × 20 kg](https://www.leroymerlin.pl/produkty/zaprawa-klejowa-plus-s1-20-kg-atlas-45884272.html) | 2723,78 zł |
| Bricomarché [Toronto](https://www.bricomarche.pl/gres-szkliwiony-toronto-super-black-60-x-60-cm-egen) | 21 | [6 × 20 kg](https://www.bricomarche.pl/klej-plus-nowy-20-kg-atlas) | 389,82 zł za sam klej, brak ceny płytek |

Z dostawą **Carmen kosztuje 2599,94 zł**. Atlet będzie tańszy, jeśli dostawa kosztuje mniej niż 918,34 zł. Przy limicie 2000 zł na przewóz zestawu Atlet zostaje 318,40 zł. Dla Toronto limit to 76,67 zł za opakowanie przed doliczeniem dostawy. Przy 76,68 zł za opakowanie całość przekroczy limit o 10 gr jeszcze przed wysyłką. Przy nietypowym formacie sprawdź orientacyjne zużycie w szczegółach.

**Zakres i luki.** Bez wpisanego hasła w tym przykładzie są 733 oferty z czterech sieci, w tym 644 z cenami produktów. Do wyboru kwalifikują się opakowania ze zdjęciem i metrażem dopuszczone na obie powierzchnie w łazience. Pomijamy m.in. wycofane modele i oferty sprzedawców zewnętrznych. Dla 00-002 mamy 66 pełnych wycen, dla 30-001 mamy ich 305. Pozostałe wymagają weryfikacji. Nie doliczamy cen wysyłki „od” podanych dla pojedynczej paczki. Szczegóły przewozu podają [Castorama](https://www.castorama.pl/informacje/faq/transport), [Bricomarché](https://www.bricomarche.pl/dostawa) i [Leroy Merlin](https://www.leroymerlin.pl/pomoc/w-trakcie-zakupow/). W zakładce **Zakupy** koszt przewozu jest wyliczany ponownie dla całego zamówienia.

Dla [Atlas Plus](https://www.atlas.com.pl/produkt/atlas-plus/) w Leroy Merlin odczytano 64,99 zł za worek 25 lub 20 kg i 40,99 zł za [5 kg](https://www.leroymerlin.pl/produkty/zaprawa-klejowa-plus-s1-5-kg-atlas-45884286.html). Wyszukiwarka obejmuje zapytania „klej do płytek Atlas Plus” i „klej do gresu”. Test interfejsu korzysta z `QA_SEARCH_PANELS=1` i `QA_SEARCH_ATLAS=1`. Porównanie sprawdzają `QA_FINISH_DELIVERY=1` i `QA_PATTERN_SHOP` o wartości `castorama`, `leroy`, `brico`, `unknown`, `market`, `budget` lub `expired`. Ten ostatni wariant sprawdza utratę ważności kosztów dostawy dla daty 2027-02-03. Dla zdjęć kleju włącz `QA_TILE_PHOTOS=1`.

#### Jak dobrać inne płytki na ściany?

1. W łazience przejdź do **Materiały → Jeden wzór · 4 sklepy**. Znajdź podłogę, np. po numerze `5063022738295`, i wybierz **Dobierz inne płytki na ściany**. Jeśli masz już wybraną podłogę, użyj od razu **Dobierz ściany do podłogi**. Ten skrót działa też dla płytek wyłącznie podłogowych, np. Toronto z Leroy Merlin (`82800797`).
2. Wyszukaj drugi wzór w tej samej sieci. **Sprawdź płytki i klej** pokazuje oba produkty, powierzchnie po zaokrągleniu do pełnych opakowań i liczbę worków. Różnicę względem jednego wzoru liczymy z transportem, gdy znamy obie wyceny dostawy. Dla płytek wyłącznie podłogowych nie ma takiego porównania.
3. Jeśli brakuje obu cen, budżet pokazuje kwotę na wszystkie płytki po odjęciu kleju. Wpisz cenę opakowania podłogi u góry lub cenę opakowania na ściany przy wyniku i wybierz **Przelicz z tą ceną**. Zobaczysz, ile może kosztować opakowanie drugiego wzoru. Zostaw też środki na nieznaną dostawę.
4. Sprawdź podsumowanie i potwierdź zmianę. Drugi wzór pokryje wszystkie ściany. **Cofnij** przywraca poprzedni wybór płytek, kleju i własne ceny. Po ponownym otwarciu łazienki sprawdź oba wzory w **Zakupach**.

Przykłady z 2027-01-02 dla domyślnej łazienki 2,2 × 2,6 m o wysokości 2,6 m i kodu 00-002. Kwoty obejmują płytki i klej. Różnica odnosi się do ułożenia wzoru podłogowego również na ścianach.

| Sieć | Podłoga | Ściany | Koszt zestawu | Różnica |
|---|---|---|---:|---:|
| Castorama | 4 × [Atlet](https://www.castorama.pl/gres-mrozoodporny-szkliwiony-atlet-goodhome-60-x-60-cm-black-1-78-m2/5063022738295_CAPL.prd) | 16 × [Tallia](https://www.castorama.pl/glazura-tallia-25-x-40-cm-bezowa-1-5-m2/5902627437120_CAPL.prd) | 1032,00 zł bez dostawy | 649,60 zł mniej |
| Leroy Merlin | 5 × [Blush Black](https://www.leroymerlin.pl/produkty/gres-szkliwiony-blush-black-59-7x59-7-86273195.html) | 22 × [Glazura Biała](https://www.leroymerlin.pl/produkty/glazura-biala-matowa-20x50-ceramika-color-96989539.html) | 1653,34 zł bez dostawy | 1070,44 zł mniej |
| Merkury Market | 4 × [Sigurd Wood Brown](https://www.merkurymarket.pl/produkt/gres-sigurd-wood-brown-3060,155950.html) | 18 × [Homme white](https://www.merkurymarket.pl/produkt/glazura-homme-white-2536,18208.html) | 1779,66 zł z dostawą | 112,59 zł więcej |

Sam Sigurd Wood Brown na obie powierzchnie wymaga 19 opakowań. Sklep rozlicza 30,78 m² po 39,90 zł, czyli 1228,12 zł. Z pięcioma workami po 20 kg i przewozem za 119 zł daje to 1667,07 zł. Przy dwóch wzorach z tabeli trzeba sześciu worków. Koszt przewozu dotyczy dokładnego składu zamówienia. Zmiana wymiarów, cen lub dodanie sprzętu może wymagać nowej wyceny.

**Zakres sprawdzenia.** Dostępne są 1182 modele na podłogę i 1518 na ściany. Na obie powierzchnie nadają się 733 modele. Test zapisu i odczytu objął 2693 pary oraz 733 pojedyncze wzory dla dwóch kodów. Każdy produkt pojawił się w teście co najmniej raz. Część produktów wymaga podania lokalnej ceny, m.in. oba wzory przy połączeniu Toronto i Marton Gris z Bricomarché.

Z katalogu `artifacts/mobile` uruchom `pnpm exec tsx --tsconfig tsconfig.json scripts/check-designer-tiles.ts`. W teście interfejsu ustaw `QA_FINISH_DELIVERY=1` i wybierz dla `QA_PATTERN_WALL` jeden z wariantów `castorama`, `leroy`, `market`, `wood`, `brico` lub `existing`.

#### Jak znaleźć najtańszą parę różnych płytek?

W łazience przejdź do **Materiały → Dwa wzory · 4 sklepy**. Każdy zestaw obejmuje dwa różne modele w jednym sklepie oraz klej Atlas Plus. Fuga, robocizna i pozostałe zakupy są poza tym porównaniem.

1. Wpisz osobno, czego szukasz na podłogę i na ściany, np. „czarna płytka” i „biała płytka”. Możesz też wpisać format, nazwę albo numer produktu. **Zamień miejscami** odwraca oba filtry. Puste pole dopuszcza dowolny wzór.
2. Włącz **Z dostawą** i podaj swój kod. Przy kilku strefach pod tym samym kodem wybierz miejscowość. Zobaczysz osobno najniższą sumę z wycenioną dostawą i najtańsze produkty. Gdy nie znamy kosztu przewozu tańszych produktów, wyświetlimy, poniżej jakiej kwoty za przewóz taki zakup będzie korzystniejszy.
3. Wybierz ofertę, żeby zobaczyć zdjęcia, opakowania i koszt. Naciśnij **Sprawdź płytki i klej**. Jeśli w sklepie brakuje potrzebnej liczby opakowań, pomiń model z podłogi lub ścian. Aplikacja przeliczy pozostałe pary. Żeby uwzględnić go ponownie, wybierz **Przywróć**. Pominięcia nie zmieniają zapisanych projektów.
4. **Porównaj inne ściany do tej podłogi** zachowuje podłogę i listę pominiętych modeli. **Wróć do dwóch wzorów** odtwarza poprzednie wyszukiwanie. Cenę brakującego opakowania możesz podać przed wyborem. Dopiero **Zastosuj w łazience** zapisuje oba wzory, klej i ewentualne własne ceny. Jedno cofnięcie przywraca cały poprzedni wybór.

W łazience 2,20 × 2,60 m o wysokości 2,60 m z początkowym układem, dla czarnej podłogi i białych ścian znaleziono 13 054 pary. Dla 12 851 par znamy ceny produktów. Dla kodu 00-002 dostępne są 2 wyceny z dostawą oraz osobno 871 szacunków DPD. Po zmianie kodu na 30-001 liczba wycen z dostawą rośnie do 2711. Poniżej są przykłady z 2027-01-02. Wszystkie kwoty za produkty zawierają klej.

| Sklep | Podłoga i ściany | Produkty | Dostawa dla 00-002 |
|---|---|---:|---|
| Castorama | [Antao](https://www.castorama.pl/gres-mrozoodporny-techniczny-antao-cerrad-30-x-30-cm-black-1-35-m2/5902683179576_CAPL.prd) i [Marika](https://www.castorama.pl/glazura-marika-29-x-89-cm-biala-struktura-1-29-m2/5901771060017_CAPL.prd) | 1031,87 zł | DPD ok. 179 zł, razem ok. 1210,87 zł |
| Leroy Merlin | [Blush Black](https://www.leroymerlin.pl/produkty/gres-szkliwiony-blush-black-59-7x59-7-86273195.html) i [Biała Matowa](https://www.leroymerlin.pl/produkty/glazura-biala-matowa-20x50-ceramika-color-96989539.html) | 1653,34 zł | Do sprawdzenia w koszyku sklepu |
| Merkury Market | [Vertigo Black](https://www.merkurymarket.pl/produkt/gres-patchwork-vertigo-black-29-829-8,69448.html) i [Homme white](https://www.merkurymarket.pl/produkt/glazura-homme-white-2536,18208.html) | 1880,25 zł | Kurier 119 zł, razem 1999,25 zł |
| Bricomarché | 100 możliwych par | Brak lokalnych cen płytek | Zależy od sklepu i adresu |

Dla 30-001 te same płytki Merkury Market z klejem i transportem lokalnym kosztują 1925,25 zł. Łączną kwotę 1999,25 zł z przesyłką krajową potwierdzono w [koszyku Merkury Market](https://www.merkurymarket.pl/koszyk/) dla pięciu opakowań Vertigo, osiemnastu Homme i sześciu worków [Atlas Plus 20 kg](https://www.merkurymarket.pl/produkt/klej-do-plytek-atlas-plus-s1-20kg,59114.html) przy przelewie tradycyjnym. Koszt wysyłki dla innych ilości wymaga osobnego sprawdzenia. W **Zakupach** dostawa uwzględnia pozostałe pozycje u tego sprzedawcy.

**Granice porównania.** Wyniki dotyczą ofert w katalogu. Ceny i dostępność mogą się zmienić. Szacunki z [cennika Castoramy](https://www.castorama.pl/informacje/zamow-z-dostawa) pokazujemy osobno. [Leroy Merlin](https://www.leroymerlin.pl/pomoc/w-trakcie-zakupow/) podaje ostateczną kwotę w koszyku. [Bricomarché](https://www.bricomarche.pl/dostawa) uzależnia lokalny transport m.in. od odległości od wybranej placówki. Po samym kodzie nie można potwierdzić stawki. Przykład bez ceny pozostaje poza rankingiem.

Bez filtrów w tej łazience jest 530 156 możliwych par, w tym 518 487 z cenami produktów. Dla 00-002 uzyskano 138 wycen z transportem, dla 30-001 uzyskano 147 925. Osobno są 62 162 szacunki DPD. Program oblicza liczbę opakowań dla każdej powierzchni, sumuje zużycie kleju przed zaokrągleniem do worków i przelicza dostawę dla zestawu. Każdą propozycję do wyświetlenia sprawdza jeszcze raz w koszyku projektu.

Test w `artifacts/mobile` uruchom poleceniem `pnpm exec tsx --tsconfig tsconfig.json scripts/check-designer-pairs.ts`. Weryfikuje liczbę par bez filtrów, porównuje wynik z pełnym wyliczeniem 26 108 koszyków dla czarnej podłogi i białych ścian oraz sprawdza zapis i odczyt wybranych zestawów. W teście przeglądarkowym ustaw `QA_FINISH_DELIVERY=1` i `QA_PATTERN_PAIRS` na `national`, `postal`, `brico`, `exact` albo `all`.

#### Jak sprawdzić orientacyjny koszt DPD w Castoramie?

W łazience wybierz **Materiały → Jeden wzór · 4 sklepy**, zostaw „czarna płytka”, włącz **Z dostawą** i wpisz 00-002. Obok 24 zestawów z potwierdzoną dostawą są osobno **Szacunki DPD** dla 11 zestawów. Przycisk **Pokaż szacunki DPD** sortuje je według kosztu produktów z przewozem. Gdy wychodzą dwie stawki, najpierw porównujemy wyższą sumę.

Dla domyślnej łazienki z 2027-01-02 sprawdzono poniższe warianty. Kwoty w dwóch ostatnich kolumnach są orientacyjne.

| Zakup w Castoramie | Produkty | Masa produktów | DPD | Razem |
|---|---:|---:|---:|---:|
| [Atlet](https://www.castorama.pl/gres-mrozoodporny-szkliwiony-atlet-goodhome-60-x-60-cm-black-1-78-m2/5063022738295_CAPL.prd) tylko na podłogę, 4 opakowania bez kleju | 320,40 zł | 114 kg | 99 zł | 419,40 zł |
| Atlet na obu powierzchniach, z klejem | 1681,60 zł | 609,5 kg | 179 zł | 1860,60 zł |
| Atlet i [Tallia](https://www.castorama.pl/glazura-tallia-25-x-40-cm-bezowa-1-5-m2/5902627437120_CAPL.prd) z klejem | 1032,00 zł | 490 kg | 149 zł | 1181,00 zł |
| Ten sam zestaw z fugą, silikonem i folią w płynie | 1527,86 zł | ok. 512 kg | 179 zł | 1706,86 zł |

Wybierz **Skąd ten szacunek?**, aby otworzyć [cennik Castoramy](https://www.castorama.pl/informacje/zamow-z-dostawa). Aplikacja sumuje masę pełnych opakowań i stosuje przedziały powyżej 30 kg do 700 kg dla jednej przesyłki. Na wspólnej granicy pokazuje obie stawki. Opakowania transportowe i paleta mogą zmienić koszt. Kod pocztowy pozwala rozpoznać strefę. Szacunek DPD zależy od masy i nie jest indywidualną wyceną dla adresu. Dostępność usługi i ostateczną kwotę trzeba potwierdzić w sklepie. Szacunki są poza rankingiem potwierdzonych ofert i sumą końcową. Po 30 dniach wymagamy nowego odczytu.

**Zakupy** przeliczają masę dla całej grupy, pomijając odhaczone pozycje. Jedna nieznana masa wyłącza szacunek. [Grunt 5 l](https://www.castorama.pl/departments/grunt-g-boko-penetruj-cy-akrylowy-dragon-5l/5903649007612_CAPL.prd) wysyła osobno DRAGON. Dla jednej sztuki w cenie 69,99 zł karta podaje bezpłatną wysyłkę. Produkt jest dostępny wyłącznie online. Dla [silikonu Soudal](https://www.obi.pl/p/3246998/soudal-silikon-sanitarny-280-ml-bialy) dwie karty z tym samym EAN podają różne masy. Wyliczenie uwzględnia zakres od [336 g](https://onninen.pl/produkt/SOUDAL-Silikon-sanitarny-280ml-bialy-137515%2C223355) do 420 g.

**Zakres i ceny.** Dla 407 modeli płytek oraz 3 worków Atlas Plus powiązano masę z ofertą. W przykładowej łazience dla jednego wzoru bez filtra tekstowego uzyskano 137 szacunków DPD. Po wybraniu Atlet na podłogę jest 428 innych wzorów ściennych, w tym 252 z szacunkiem. Weryfikacja 480 kart płytek wyłączyła z porównania 6 wycofanych ofert, 10 dostępnych tylko stacjonarnie i 6 wymagających potwierdzenia dostępności. Zapisy starszych projektów zachowują geometrię wycofanych produktów.

Od 2027-01-01 do 2027-01-02 zmieniło się 29 sprawdzonych cen opakowań. Podrożało 25, potaniały 4. Przykładowo [Rava](https://www.castorama.pl/gres-rava-goodhome-30-x-30-cm-brown-1-35-m2/5063022581655_CAPL.prd) podrożała o 2,70 zł za opakowanie, czyli o 62,10 zł za 23 opakowania. [Birr](https://www.castorama.pl/glazura-birr-25-x-40-cm-white-1-5-m2/5063022639226_CAPL.prd) potaniała o 15 zł za opakowanie, czyli o 240 zł za 16 opakowań.

W katalogu `artifacts/mobile` sprawdź nową partię poleceniem `pnpm exec tsx --tsconfig tsconfig.json scripts/import-cast-pack.ts obserwacje.json --preview`. Import odrzuca m.in. niezgodne kody, jednostki i metraż. Skrajne wartości masy wymagają ręcznej kontroli. Testy interfejsu korzystają z `QA_FINISH_DELIVERY=1` i zmiennej `QA_CAST_DPD` z wartością `kit`, `walls`, `prices`, `surface` lub `expired`.

### Gotowe układy

Przy domyślnych wymiarach osiem typów pomieszczeń w trzech kształtach przechodzi kontrolę kolizji, miejsca z przodu i przejścia przez drzwi. Zmiany dotyczą nowo tworzonych projektów. Po wprowadzeniu własnych wymiarów nadal mogą pojawić się wskazówki o potrzebie przesunięcia mebli. Scenariusz `QA_STARTER=pokoj-l` sprawdza pokój w kształcie litery L na planie i w podglądzie po ponownym otwarciu.

## Opakowania i narzędzia

W **Zakupy → Dobierz opakowania** wybierz materiał. Porównanie obejmuje 16 ofert trzech konkretnych produktów z 2027-01-01. Pokażemy tylko materiały wynikające z obmiaru pokoju. Kwoty dotyczą całej potrzebnej ilości przed dostawą. Na karcie sprawdzisz opakowania, cenę każdego rozmiaru, nadwyżkę i link do produktu. **Zastosuj** zapamiętuje sklep. Po zmianie wymiarów aplikacja ponownie dobierze w nim najtańszy zestaw. **Stały rozmiar** zachowuje jeden rozmiar opakowania. Możesz również oznaczyć całą ilość jako posiadaną.

- **Klej Atlas Plus**. W **Obliczenia i zużycie** sprawdzisz powierzchnie i formaty płytek. Dla równego podłoża korzystamy z [tabeli Atlas](https://www.atlas.com.pl/produkt/atlas-plus/). Doliczamy 10% zapasu. Dla formatu większego niż 60 × 60 cm, z krótszym bokiem co najmniej 60 cm, oraz dla wymienionych przykładów wielkich formatów przyjmujemy szacunek producenta dla metody kombinowanej. Dla wymiarów spoza tabeli pokazujemy szacunek 25 kg na 7 m². Możesz podać własne zużycie w kg/m² dla wszystkich płytek.
- **Folia w płynie Ceresit CL 51**. Według [karty technicznej Ceresit](https://datasheets.tdx.henkel.com/CERESIT-CL-51-pl_PL.pdf) przyjmujemy około 1,1 kg/m² łącznie dla dwóch warstw. Wariant stref mokrych liczymy z podłogi i odcinków ścian oddalonych do 35 cm od wanny lub prysznica. Przyjmujemy wysokość odpowiednio 1,2 lub 2 m. Uwzględniamy obrót, wnęki, nakładanie odcinków i otwory. To założenia do wyceny. Sprawdź rzeczywisty zakres uszczelnienia.
- **Biały silikon sanitarny Soudal**. Szacujemy liczbę kartuszy 280 ml według obwodu z 10% zapasu. Założenie 12 m na kartusz zależy od przekroju spoiny.

W **Zakupy → Narzędzia do pracy** dobierzesz m.in. miarę, pacę do kleju i wyciskacz. Przyciski **Dodaj** i **Mam już** zmieniają kosztorys od razu. Przy nakładających się pozycjach ręcznych i obmiarze tego samego opakowania przyjmujemy większą ilość. Przed zastąpieniem ręcznie dodanych opakowań aplikacja wymienia je i prosi o potwierdzenie. Edycję można cofnąć.

### Zestaw do malowania

W **Zakupy → Narzędzia do pracy → Zestaw do malowania** wybierz **Cały pokój** lub **Tylko sufit**. Zaznacz, czy potrzebujesz wałka z kuwetą i pędzla, folii, taśmy i osobnego pędzla do gruntowania. Opcjonalnie dodaj białą farbę lub wybierz dowolny kolor w Materiałach. W **Pędzel do gruntowania** możesz też porównać 10 ławkowców ze zdjęciami i cenami. Znajdziesz je również po wpisaniu „pędzelek do gruntowania”.

**Jak liczymy ilości**

- Na sufit przyjmujemy jeden obwód. Przy malowaniu całego pokoju doliczamy krawędź podłogi z progami oraz ramy okien i drzwi bez ponownego liczenia progów. Dodajemy 10% zapasu taśmy. W przykładowym salonie wychodzi (2 × 18,4 m + 10,2 m) × 1,1 = 51,7 m. Na sam sufit wystarczy 20,24 m.
- Dla folii sprawdzamy dwa kierunki układania całych arkuszy 4 × 5 m z zakładką 10 cm. Osłaniamy prostokąt obejmujący cały obrys, także wnęki. Meble zabezpiecz osobno.
- Uwzględniamy rozpoznane akcesoria z listy pokoju, oznaczenie **Mam już** i skład kompletu. W salonie 5,2 × 4 m potrzebne są dwa arkusze. [Girpaint 25 cm](https://www.merkurymarket.pl/produkt/zestaw-malarski-zolty-25-cm-girpaint,215102.html) ma już jeden, więc do kompletu dochodzi tylko [jeden arkusz](https://www.merkurymarket.pl/produkt/folia-malarska-cienka-standard,43539.html) i [dwie rolki po 40 m](https://www.merkurymarket.pl/produkt/painter-tasma-malarska-zolta-25mm-x-40m,80252.html). [Dexter](https://www.leroymerlin.pl/produkty/zestaw-malarski-do-scian-i-sufitow-7-szt-z-kuweta-dexter-82800777.html) zawiera też 25 m taśmy. Do niego wystarczy dokupić jedną rolkę 50 m i jeden arkusz.
- Dodanie zestawu można cofnąć jednym krokiem. Zapisujemy w pokoju konkretne ilości i podane ceny. Po zmianie wymiarów otwórz zestaw ponownie, żeby sprawdzić braki. Opcje obliczeń są tymczasowe. Kompletów z folią lub taśmą nie dzielimy pomiędzy pokojami jako narzędzi wielokrotnego użytku.

**Porównanie samych akcesoriów dla salonu z 2 stycznia 2027 r.** Przy kodzie 00-002 i pełnym zakresie bez osobnego ławkowca aplikacja pokazuje następujące warianty.

| Sklep | Produkty | Dostawa i porównanie |
| --- | ---: | --- |
| Merkury Market | 45,46 zł | Kurier 14,99 zł, razem 60,45 zł |
| Castorama | 52,92 zł | Taniej od powyższej oferty przy dostawie poniżej 7,53 zł |
| Leroy Merlin | 58,27 zł | Taniej przy dostawie poniżej 2,18 zł |
| Bricomarché | Do uzupełnienia | Potwierdź cztery ceny w swoim sklepie i sprawdź dostawę |

Porównanie akcesoriów obejmuje 47 kart ze zdjęciami, w tym 43 z ceną. Skład i szerokość narzędzi mogą się różnić. Sprawdź zgodność z farbą i podłożem. Wysyłkę sprawdzono w [koszyku Merkury Market](https://www.merkurymarket.pl/koszyk/) dla 38 konkretnych kombinacji przy przelewie tradycyjnym. Wycena wymaga zgodności produktów, liczby sztuk, cen i jednostek, rozpoznania miejsca dostawy oraz ważności danych. Cennik z 1 stycznia 2027 r. obowiązuje w aplikacji przez 30 dni. Po dołączeniu innych zakupów aplikacja przelicza wysyłkę całego zamówienia. Brak wyceny wymaga potwierdzenia kosztu w sklepie.

#### Biała farba razem z akcesoriami

Zaznacz **Biała farba**. Aplikacja odejmie otwory, połączy powierzchnie do pomalowania tą samą farbą i policzy dwie warstwy z 10% zapasu. Zaokrągli wynik w górę do 0,1 l i dobierze całe puszki. Zestaw nie zastępuje wybranych produktów, indywidualnych wykończeń ścian ani własnej ceny malowania ścian. **Zastosuj** zapisuje farbę przy powierzchniach i akcesoria na liście zakupów. Całą operację można cofnąć jednym ruchem. Po zmianie wymiarów sprawdź akcesoria ponownie.

Na początku widać najtańsze puszki w przeliczeniu na malowaną powierzchnię w danym sklepie. W **Zmień farbę** wyszukasz inny produkt po nazwie lub numerze. Do porównania sufitu w suchym pokoju wybrano 45 produktów z czterech sieci, z czego 44 mają zdjęcia. Przy [Luxens 10 l](https://www.leroymerlin.pl/produkty/farba-luxens-lateksowa-bialy-10-l-82648374.html) widzisz podpisaną próbkę koloru. Na ściany pomijamy trzy warianty przeznaczone tylko na sufit. W łazience dostępne są [Dekoral Łazienka & Kuchnia 5 l](https://www.merkurymarket.pl/produkt/dekoral-lazienka-kuchnia-biala-5l,41216.html) i [10 l](https://www.merkurymarket.pl/produkt/dekoral-lazienka-kuchnia-biala-10l,75014.html). Sprawdź odcień, zalecenia producenta i chłonność podłoża.

**Przykład z 2 stycznia 2027 r. dla kodu 30-001.** W salonie na 46,16 m² ścian i 20,80 m² sufitu potrzeba 10,6 l przy wydajności do 14 m²/l. Jedna puszka [Dekoral 11 l](https://www.merkurymarket.pl/produkt/dekoral-farba-odporna-na-zmywanie-10l10,108326.html) za 79,99 zł i akcesoria za 45,46 zł dają 125,45 zł. Z [transportem miejskim](https://www.merkurymarket.pl/koszty-dostawy/) w Krakowie to **170,45 zł**. Po dodaniu zestawu do przykładowej łazienki oba pokoje razem kosztują **305,42 zł** z jedną dostawą. Kwoty obejmują malowanie bez robocizny i bez osobnego ławkowca. Nie znamy kosztu dostawy pozostałych sieci dla tego zestawu.

W [koszyku Merkury Market](https://www.merkurymarket.pl/koszyk/) sprawdziliśmy 59 kombinacji z farbą. Sklep wyświetlił opłatę 45 zł w 20 miastach. Sumę do zapłaty potwierdziliśmy przy wyborze Krakowa i przelewu tradycyjnego. Inny skład, cena lub liczba sztuk, nieustalona miejscowość albo nieważny cennik wymagają ponownego potwierdzenia. Przy [Ultra Biel 1 l](https://www.merkurymarket.pl/produkt/farba-akrylowa-ultra-biel-1l,68948.html) sklep zaproponował tylko odbiór. [Źródła i ograniczenia wycen](../research/designer-white-paints.md).

## Z zakupów na plan

1. W **Materiały → Produkty** wpisz nazwę, numer albo adres karty sklepu. Wybierz **Do zakupów**. Przyciski **−** i **+** zmieniają ilość, a dotknięcie **Ilość** pozwala wpisać ją ręcznie.
2. W **Zakupy → Dodatkowe produkty** wybierz **Oblicz ilość**. Dla materiałów z potwierdzonymi parametrami wystarczy wybrać powierzchnię. Zależnie od zastosowania możesz wskazać podłogę, wszystkie ściany lub jedną stronę pokoju. Dla pozostałych pozycji sprawdź wymiary, pokrycie i cenę na opakowaniu.
3. Sprawdź powierzchnię, zapas, liczbę opakowań i koszt. Przy zmianie jednostki, np. ze sztuki na rolkę, wpisz cenę nowej jednostki lub potwierdź pozostawienie kosztorysu bez tej ceny. Wybierz **Zastąp ilość obmiarem**. Edycję można cofnąć.
4. W przypadku wyposażenia użyj **Wstaw na plan**, a przy zlewie **Dobierz do szafki**. Drzwi i okna mają własny wybór otworu. Dostępne czynności zależą od danych produktu.

Jeśli przy zweryfikowanym kartonie brakuje ceny, **Cena z etykiety** pozwala wpisać stawkę za m² albo za karton. Po zmianie jednostki pole się czyści. Aplikacja zaokrągla koszt jednego kartonu do grosza przed pomnożeniem go przez liczbę opakowań. Własna cena jest zapisywana w tym pokoju. Bez niej nadal można obliczyć ilość. Przykładem jest [Kazan Gold Black](https://www.bricomarche.pl/gres-szkliwiony-kazan-gold-black-60-x-120-cm-grit-granula-egen), dla którego przy sprawdzaniu 2027-01-01 dostępne były parametry opakowania 1,44 m² bez potwierdzonej ceny.

Przykład z 2027-01-01. Podłoga 3,20 × 2,20 m ma 7,04 m². Z zapasem 10% wymaga 6 kartonów MARIE SHOW po 1,43 m². Koszt całej podłogi wynosi 1 037,34 zł przy cenie 172,89 zł za karton. Po oznaczeniu dwóch kartonów jako kupionych na liście remontu i ponownej synchronizacji pozostają cztery za 691,56 zł. Rozliczenie sprawdza projekt, pokój, sklep, numer produktu i jednostkę. Zmiana ilości na planie nie usuwa opłaconych zakupów.

Wspólne zakupy uwzględniają również wyposażenie przenoszone po jednej sztuce. Gdy kupisz dwie jednakowe szafki, możesz wstawić obie na plan albo jedną z nich zostawić na liście. Dopiero trzecia wymaga dokupienia. Jeśli zmienisz model lub sklep, nowy wybór jest rozliczany oddzielnie. Cena i ilość opłaconych pozycji pozostają w historii.

## Zakupy z pokoi

Otwórz **Zakupy z pokoi** na liście wnętrz, w zakładce Zakupy w edytorze lub z koszyka całego remontu. Wybierz kilka pokoi. Z jednej grupy wariantów możesz zaznaczyć tylko jeden. Wspólna lista dotyczy konkretnych produktów i wykończeń z wybranych wnętrz. Porównanie zamienników dla prac remontowych jest osobnym widokiem. Nie sumuj obu wycen, jeśli zawierają te same zakupy.

- Wybierz ten sam sklep w doborze opakowań kilku pomieszczeń. Dla tej samej receptury można wtedy dobrać inny rozmiar opakowania, gdy to obniża łączną cenę. Na przykład dwie podłogi po 5,72 m² wymagają razem ok. 12,58 kg CL 51. W Bricomarché opakowanie 15 kg kosztowało 299 zł, a dwa zestawy po 5 kg i 2 kg kosztowały 391,98 zł według kart z 2027-01-01. Zamiana nie dotyczy rozliczonych pozycji ani ręcznie zmienionych ilości lub cen.
- Dla zgodnego produktu, ceny, jednostki i parametrów paczki najpierw sumujemy zapotrzebowanie z zapasem. Zaokrąglamy dopiero końcową liczbę opakowań. Różne ceny są widoczne osobno. Przy dzieleniu narzędzi między pokojami przyjmujemy największą wymaganą liczbę sztuk. Bez zaznaczenia tej opcji liczymy je osobno.
- Uwzględniamy ilości kupione i posiadane w powiązanym remoncie oraz ręczne poprawki. Po zwiększeniu obmiaru z pięciu kupionych paczek do ośmiu kolejne przekazanie do remontu dodaje trzy brakujące. Nowy model mebla nie dziedziczy statusu poprzedniego produktu.
- Odhaczenia i własne ceny na wspólnej liście są lokalne i dotyczą wybranych pozycji i ilości. Odhaczenie usuwa pozycję z kwoty pozostałej do wydania. Nie zmienia kosztorysu ani zakupów w powiązanym remoncie. Możesz skopiować lub udostępnić pozostałe produkty wraz z adresami kart. Kod pocztowy nie trafia do treści eksportu.
- Wybierz odbiór własny albo wpisz kod pocztowy. Przy kodzie obejmującym kilka stref wskaż miejscowość. Strefa jest ustalana lokalnie. Aplikacja zapamiętuje kod na urządzeniu do kolejnych porównań i zakupów w remoncie. Wyceny są liczone osobno dla każdego koszyka.

Szacunek transportu dla zamówienia z [Merkury Market](https://www.merkurymarket.pl/koszty-dostawy/) opiera się na odczycie z 2027-01-01. Obejmuje wybrane miasta ze stawką 45 zł i bezpłatną dostawą po przekroczeniu progu oraz obsługiwane strefy wojewódzkie ze stawką 99 zł. Dla 418 produktów do sypialni potwierdzono ofertę regionalną. Dla 417 z nich potwierdzono również krajowego kuriera wielkogabarytowego. Opłata za każdą sztukę to 99 zł dla 320 kart i 169 zł dla 97 kart. Wniesienie, pobranie i usługi dodatkowe są poza wyceną. Po 30 dniach stawki automatycznie wygasają. Potwierdź kwotę w sklepie. W przypadku [Castoramy](https://www.castorama.pl/informacje/faq/transport), [Leroy Merlin](https://www.leroymerlin.pl/pomoc/w-trakcie-zakupow/) i [Bricomarché](https://www.bricomarche.pl/dostawa) potrzebna jest wycena konkretnego zamówienia. Wyjątek stanowi 115 kart sypialni w Castoramie z jednoznaczną darmową dostawą, gdy każda pozycja zamówienia danego sprzedawcy ma takie oznaczenie. Brak ceny lub wyceny transportu oznacza sumę częściową.

Mapa kodów pochodzi z [GeoNames](https://download.geonames.org/export/zip/PL.zip), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Skrypt `python scripts/designer-postcodes.py ścieżka/do/PL.zip` sprowadza dane do przypisania kodów do stref. W użytej wersji 20 384 kody obejmują 2658 przypisań jednoznacznych w obsługiwanych strefach i 44 wymagające wyboru. Pozostałe kody są poza zasięgiem szacunku.

## Pokrycie danych

| Źródło | Karty w indeksie | Karty w lokalnej wyszukiwarce płytek | Zakres |
| --- | ---: | ---: | --- |
| [Leroy Merlin](https://www.leroymerlin.pl/sitemap-index.xml) | 2 252 746 | 6 665 | 46 plików i uzupełnienia, także marketplace |
| [Merkury Market](https://www.merkurymarket.pl/sitemap.xml) | 97 022 | 957 | 10 plików |
| [Castorama](https://www.castorama.pl/static/customsitemapindex.xml) | 50 167 | 1 040 | 1 z 13 plików i uzupełnienia, kolejne pliki zwracały HTTP 503 |
| [Bricomarché](https://www.bricomarche.pl/plytki-i-gresy/gresy/gres-szkliwiony) | 3 018 | 176 | Wybrane odnośniki do kart, pełny spis niedostępny (HTTP 403) |
| Łącznie | 2 402 953 | 8 838 | 8 351 odnośników do zdjęć w lokalnym zestawie |

Każdy rekord dotyczy karty jednego sklepu. Różne sklepy mogą oferować ten sam model. Typ płytki w indeksie jest przybliżony na podstawie tytułu. Zdjęcia wymagają połączenia i mogą być niedostępne. Niezależnie od wyszukiwarki kart w aplikacji dostępne są zestawy z parametrami do projektowania. Nie należy dodawać ich liczebności do rozmiaru indeksu.

| Zestaw | Pozycje | Z ceną | Z adresem zdjęcia |
| --- | ---: | ---: | ---: |
| Wykończenia po połączeniu danych według karty | 5 325 | 5 149 | 5 308 |
| Fototapety w kompletach | 181 | 180 | 181 |
| Płytki z częściowymi danymi o jednostce zakupu | 1 055 | 800 | 1 055 |
| Wyposażenie z trzema wymiarami, 24 typy | 3 161 | 3 019 | 3 129 |
| W tym łóżka z wymiarem miejsca do spania | 349 | 349 | 349 |
| Materace i stelaże do łóżek | 532 | 532 | 532 |
| Sypialnia, sprawdź wymiary przed zakupem | 88 | 88 | 88 |
| Wyposażenie wymagające uzupełnienia wymiarów | 882 | 797 | 871 |
| Dywany, w tym 6 324 z potwierdzonym rozmiarem | 6 803 | 6 662 | 6 746 |
| Osobne brodziki, w tym 110 z wysokością do sprawdzenia | 523 | 458 | 493 |
| Wyposażenie łazienki z Merkury Market tylko do zakupów | 47 | 47 | 47 |
| Baterie łazienkowe | 1 523 | 1 484 | 1 519 |
| W tym szafki z umywalką z obu grup wyposażenia | 179 | 173 | 179 |
| Zlewozmywaki | 264 | 254 | 264 |
| Baterie kuchenne | 534 | 418 | 534 |
| Drzwi wewnętrzne | 416 | 401 | 416 |
| Okna, w tym 84 ze znanym minimalnym otworem | 116 | 116 | 116 |
| Lokalne karty Bricomarché ze 154 kategorii | 2 791 | 1 240 | 2 581 |
| Karty Castoramy powiązane z Bricomarché po kodzie produktu | 121 | 121 | 121 |

Zestawy częściowo się pokrywają. Dodatkowe karty pochodzą z publicznych kategorii Bricomarché, między innymi [pędzli i wałków](https://www.bricomarche.pl/farby-i-lakiery/akcesoria-do-malowania/pedzle-i-walki) i [klejów do płytek](https://www.bricomarche.pl/plytki-i-gresy/kleje-do-plytek). Przechowywane są nazwa, adres produktu i kategorii, opcjonalny adres zdjęcia w `data/designer-links.json` oraz oddzielnie cena, sklep, jednostka, źródło i data w `data/designer-shop-prices.ts`. Wyszukanie działa też przy awarii usługi. Do indeksu v2 trafiły także dodatkowe karty z aplikacji. Cena z karty może się różnić od ceny w wybranym sklepie.

Wśród lokalnych kart Bricomarché 2 618 zawiera sprawdzony numer EAN. Można wyszukać go w polu produktów. Listy lokalne otwierają się w czasie oczekiwania na odpowiedź serwera. Nowe kategorie obejmują m.in. narzędzia glazurnicze, oświetlenie, armaturę i meble łazienkowe. Karty z niepełnymi wymiarami nie tworzą automatycznie wymiarowego modelu.

W lokalnym katalogu 132 kody EAN występują w więcej niż jednej sieci. Dla 80 dostępne są co najmniej dwie ceny. Dla 79 par w Bricomarché i Castoramie potwierdziliśmy zgodność opakowania i daty odczytu. W tej grupie 74 pary można zamieniać w porównaniu dodatkowych zakupów. Pozostałe pięć par aplikacja uwzględnia przy doborze materiałów montażowych.

Przykładem produktu z dwóch sklepów jest słupek Claso z kodem 5902115748943 w [Bricomarché](https://www.bricomarche.pl/slupek-claso-bialy-dsm) i [Castoramie](https://www.castorama.pl/slupek-lazienkowy-wysoki-cersanit-claso-bialy/5902115748943_CAPL.prd). Przy dwóch sztukach obie karty pokazują 46 zł różnicy bez transportu. Przycisk **Zmień sklep** zamienia całą pozycję ręcznie dodaną do zakupów, zachowując ilość. Jedno cofnięcie przywraca poprzedni wybór. Jeśli tańsza karta już jest w zakupach, przycisk nie tworzy duplikatu. Różnicy nie wyliczamy, jeśli brakuje potwierdzenia równoważności opakowań, użytkownik skorygował cenę albo produkt został wycofany.

Po wklejeniu znanego adresu wycofanej karty aplikacja szuka w innym sklepie produktu z potwierdzonym kodem EAN. Dołączenie go do listy zawsze wymaga decyzji użytkownika. Weryfikacja obejmuje wybrane karty. Nie ma gwarancji stanu magazynowego. Daty w danych oznaczają dzień odczytu, także z kopii publicznej karty.

Import lokalnych kart Brico uruchom poleceniem `node scripts/designer-brico-cards.mjs obserwacje.json zdjecia.json`. Pierwszy plik zawiera tablicę obserwacji z polami `name`, `sourceUrl`, `category`, opcjonalnie `image`, `ean` oraz `value`, `unit` i `fetchedAt` dla cen w PLN. Drugi plik przypisuje adresy produktów do sprawdzonych adresów obrazów. Import zachowuje wcześniejsze karty i odrzuca sprzeczne ceny z tego samego dnia. Odrębny plik `data/designer-compared.ts` zawiera karty z drugiej sieci oraz wyłączenia. Testy kontrolują zgodność identyfikatorów i różnice w groszach.

Pełne wymiary ma 2 335 modeli Merkury Market, 326 Leroy Merlin, 404 Castoramy i 96 Bricomarché. Wśród nich jest 616 elementów zabudowy kuchennej, w tym 277 szafek dolnych, 261 górnych i 78 słupków. Częściowe wymiary ma 640 kart Merkury Market, 109 Leroy Merlin, 57 Bricomarché i 76 Castoramy. Wśród 4 043 kart wyposażenia jest 4 000 z adresem zdjęcia. Nie przypisujemy wymiarów paczki do bryły. W przypadku 11 kabin przyjęto jednoznaczne trzy wymiary z tytułu produktu, co sygnalizuje opis w aplikacji. Karty z niejednoznacznymi wymiarami i rozpoznane narożne szafki GR/DRL pominięto przy tworzeniu gotowych brył.

Wśród 199 luster 41 ma trzy wymiary. Dla pozostałych 158 sprawdź brakujące dane przed dodaniem na plan. Osobno dostępne są m.in. 24 szafki lustrzane i 28 modeli WC z trzema wymiarami. W przypadku płaskich luster bez ramy i półki za głębokość przyjmujemy grubość lustra podaną przez sklep. Sama grubość tafli nie opisuje obrysu zabudowy ani uchwytów.

Wśród wykończeń jest 940 farb, 391 produktów podłogowych poza kategorią płytek, 74 tapety w rolkach i 66 paneli ściennych. Pierwszy import dostarczył 613 kart spoza ceramiki, w tym 541 z Merkury Market. Import tapet dodał 12 rolek z Leroy Merlin. Część pokrywa się z wcześniejszą bazą. 79 kart pominięto z powodu danych rolki lub wzoru, dwie z powodu wymiarów. Przy rozbieżności ceny za metr z ceną paczki pozostaje bezpośrednia cena opakowania.

Na karcie [Gres Stoneline Outdoor Light Grey 30/60](https://www.merkurymarket.pl/produkt/gres-stoneline-outdoor-light-grey-3060,219528.html) sklep używał zastępczej grafiki. W aplikacji taki produkt ma podgląd wzoru. Przy imporcie ceny i parametrów bez nowego zdjęcia generatory zachowują poprzedni adres dla tej samej karty.

Po aktualizacji dostępnych jest 3 746 kart płytek z potwierdzonym przeznaczeniem, wymiarami i pokryciem sztuki lub paczki. Cenę mają 3 597 z nich, a odnośnik do zdjęcia 3 740. Ceny zakupu pochodzą z kart produktów. Przykładowe wyszukiwanie „czarna płytka” dla łazienki zwraca 156 gotowych wykończeń podłogi i 129 ściany. Niektóre pasują do obu powierzchni. Osobne listy obejmują 260 materiałów i 284 narzędzia z bazy aplikacji. Indeks nie stanowi gwarancji kompletności, dostępności ani najniższej ceny. Brak ceny oznacza sumę częściową. Kosztorys pojedynczego wnętrza pomija transport. Wybrane stawki uwzględniają porównanie koszyków w pokoju oraz wspólna lista zakupów.

### Zdjęcia płytek i wzory do przymiarki

Stan z 2027-01-02 po wyłączeniu archiwalnych kart. Można wybrać 3 762 warianty do obmiaru. Cenę opakowania lub sztuki ma 3 614 z nich. Przymiarka ze zdjęciem obejmuje 3 756 pozycji. Pięć zdjęć Castoramy zawiera kod inny niż kod oferty, a jedna karta Merkury Market ma grafikę zastępczą. Te pozycje zachowują schematyczny podgląd.

Z 156 dopasowań na podłogę i 129 na ściany dla „czarnej płytki” w łazience 82 pasują w obu miejscach. Dla 203 dostępnych kart ustawiono kadr startowy. Kadr dla wycofanej glazury Glina pozostaje w zapisanych projektach. W 11 przypadkach wzór pochodzi z dodatkowego zdjęcia tej samej oferty. Na innych kartach można samodzielnie włączyć powtarzanie zdjęcia po sprawdzeniu, co przedstawia.

Dla [mozaiki Genovia](https://www.castorama.pl/mozaika-genovia-colours-30-x-30-cm-czarna/3663602994237_CAPL.prd) rysunek wykorzystuje arkusz 295 × 295 mm, a koszt i ilość bazują na deklaracji 0,09 m² i cenie 24,98 zł za sztukę z 2027-01-01. Fuga między arkuszami i szacowanie zużycia wewnątrz mozaiki to odrębne ustawienia.

### Karty grzejników

Odczyt z 2027-01-01. Poniższe oferty mają wymiary frontu, cenę w PLN i adres zdjęcia. Są już uwzględnione w zestawieniu modeli. Dane zastąpiły 38 wcześniejszych kart z częściowymi wymiarami. Aplikacja nie przyjmuje wymiarów opakowania ani nie przelicza podejrzanych wartości na inną jednostkę.

| Sklep | Karty | Z głębokością | Wymagają pomiaru |
| --- | ---: | ---: | ---: |
| Merkury Market | 579 | 167 | 412 |
| Leroy Merlin | 139 | 67 | 72 |
| Castorama | 129 | 129 | 0 |
| Bricomarché | 18 | 2 | 16 |
| Razem | 865 | 365 | 500 |

Rozstaw jest dostępny dla 631 kart. Moc dla ΔT50 potwierdzono na 131 kartach. Na 654 innych zapisano moc bez oznaczenia ΔT50. 63 oferty Leroy Merlin mają odrębnego sprzedawcę. Zakupy z pokoi uwzględniają sprawdzone stawki regionalne dla 579 grzejników Merkury Market. Dla 220 z nich karta potwierdza również kuriera gabarytowego za 99 zł od sztuki. Wycena zależy od strefy, daty i całej zawartości zamówienia. Jeżeli nie da się ustalić kwoty, aplikacja pozostawia dostawę do sprawdzenia.

### Karty łóżek i wyposażenia sypialni

Stan odczytu 2027-01-01. Wszystkie 969 kart mają cenę w PLN i adres zdjęcia. W tej aktualizacji przybyło 115 ofert Castoramy. Kolumna „Sprawdź” zawiera karty z ceną i zdjęciem do zakupów, wyłączone z automatycznego doboru z powodu niepełnych lub niespójnych danych.

| Sklep | Łóżka | Materace | Stelaże | Sprawdź |
| --- | ---: | ---: | ---: | ---: |
| Merkury Market | 194 | 145 | 79 | 0 |
| Leroy Merlin | 143 | 289 | 1 | 0 |
| Castorama | 12 | 18 | 0 | 88 |
| Bricomarché | 0 | 0 | 0 | 0 |
| Razem | 349 | 452 | 80 | 88 |

Dla 310 z 349 łóżek wiadomo, które części są w cenie. 31 z nich zawiera obie części. Dla 160 × 200 cm są 73 wycenione zestawy, 79 materacy i 12 stelaży. Przy kodach 00-002 i 30-001 da się oszacować dostawę dla 62 z tych zestawów, a we wszystkich rozmiarach dla 191 z 310.

Przykład dla nowego projektu i miejsca do spania 160 × 200 cm. Ceny z kart odczytanych 2027-01-01 mogą się zmienić.

| Wybór | Łóżko | Części | Dostawa | Suma |
| --- | --- | --- | ---: | ---: |
| Najniższa cena produktów | [Leroy Merlin, rama ze stelażem](https://www.leroymerlin.pl/produkty/lozko-metalowe-160x200-dwuosobowe-ze-stelazem-czarne-do-sypialni-70027674.html) 702 zł | [Materac Tebe Max](https://www.castorama.pl/departments/materac-piankowy-tebe-max-160x200-pianka-poliuretanowa-t25-i-profilowana-pianka-1-szt-/5903631115776_CAPL.prd) 479 zł | do ustalenia | 1181 zł bez dostawy |
| Z wyceną do 00-002 | [Cosmo C16](https://www.merkurymarket.pl/produkt/lozko-cosmo-c16-dab-riviera,222997.html) 899 zł | Tebe Max 479 zł | 99 zł | 1477 zł |
| Z wyceną do 30-001 | [Varadero Plus](https://www.merkurymarket.pl/produkt/lozko-varadero-plus-artisangrafit-160x200-11011631,159350.html) 599 zł | Tebe Max 479 zł i [Arco](https://www.merkurymarket.pl/produkt/stelaz-arco-160200,111819.html) 279 zł | 45 zł | 1402 zł |

Zera w tabeli kart oznaczają brak potwierdzonych kart do doboru w tej wersji. Internetowe wyniki mogą zawierać kolejne pozycje o niepełnej specyfikacji. Oddzielni sprzedawcy mają własne zamówienia z kosztami wysyłki do potwierdzenia, o ile oferta nie podaje jednoznacznej stawki.

Przykłady źródeł to [rama Tao Tao](https://www.merkurymarket.pl/produkt/lozko-tao-tao-160-jodelka-scandi,237969.html), [stelaż Arco](https://www.merkurymarket.pl/produkt/stelaz-arco-160200,111819.html), [łóżko z szufladami](https://www.leroymerlin.pl/produkty/lozko-tapicerowane-160x200-cm-z-4-szufladami-i-drewnianym-stelazem-szara-rama-lozka-do-sypialni-z-wezglowiem-z-2-portami-usb-i-2-gniazdkami-71304696.html) i [komplet Bonni Matia](https://www.castorama.pl/departments/-ko-160x200-z-materacem-i-metalowym-stela-em-bonni-matia-szare-1-szt-/5903855109148_CAPL.prd). Oferty Castoramy są zapisane lokalnie i w indeksie serwera v11. Wszystkie adresy ofert znajdują się w `artifacts/mobile/data/designer-bedroom.ts`.

### Karty farb na sufit

Stan na 2027-01-02 po uzupełnieniu białych farb. Do obmiaru sufitu dostępnych jest 947 wariantów, w tym 941 z ceną. W łazience to 281 wariantów, w tym 280 z ceną. Spośród 35 sprawdzonych kart Merkury Market 33 są nowe, dwie aktualizują dotychczasowe dane. [Magnat Ultra Matt 10 l](https://www.merkurymarket.pl/produkt/magnat-ultra-matt-lateksowa-farba-do-scian-i-sufitow-10l,65217.html) kosztował 144,99 zł, o 5 zł mniej za puszkę niż 2027-01-01. Różnicę widać też dla całej kupowanej liczby puszek. Porównanie pomija ręcznie podane ceny i różne pojemności.

Na 2027-01-01 obmiar sufitu obejmuje 902 warianty, z czego 900 ma cenę i 278 nadaje się też do łazienki. W zbiorze jest 68 istniejących wykończeń oraz 834 nowe karty farb. Dwie z tych kart były już na ogólnej liście zakupów. W dziale produktów przybyły więc 832 pozycje. Zbiór zawiera także [Magnat Ultra Matt 5 l](https://www.merkurymarket.pl/produkt/magnat-ultra-matt-lateksowa-farba-do-scian-i-sufitow-5l,83472.html) i [Dekoral 5 l](https://www.castorama.pl/farba-akrylowa-do-wnetrz-dekoral-sciany-i-sufity-snieznobiala-mat-5-l/5904000000709_CAPL.prd).

- Leroy Merlin udostępnia 828 sprawdzonych wariantów Q-Cover od sprzedawcy Q-COVER. Są trzy serie, trzy pojemności i 92 odcienie w serii, w tym 91 kodów z [wzornika producenta](https://www.quality-cover.com/colors/interior_paints) oraz biel bez kodu. [Przykładowa karta H0912](https://www.leroymerlin.pl/produkty/farba-ceramiczna-do-scian-i-sufitow-q-cover-antracyt-h0912-gleboki-mat-10l-99381378.html). Kolory w aplikacji są przybliżone.
- Parametry obmiaru to dwie warstwy i 7 m²/l na każdą według kart producenta dla [farby ceramicznej](https://www.quality-cover.com/farba-ceramiczna), [lateksowej](https://www.quality-cover.com/farba-lateksowa) i [lateksowej Premium](https://www.quality-cover.com/farba-lateksowa-premium). W łazience spośród tych serii dostępna jest ceramiczna. Koszt przesyłki marketplace wymaga potwierdzenia u sprzedawcy.
- Dla dwóch kart Beckers z Bricomarché brak ceny sprzedaży. Bezpłatny odbiór nie określa ceny farby.

### Karty fototapet i tapet w rolkach

Wśród 308 sprawdzanych stron Leroy Merlin 181 miało zgodny tytuł, numer artykułu, sprzedawcę i wymiar fototapety z tabeli, a 12 zawierało potwierdzony wymiar rolki z pasowaniem 0 cm. Ceny z dnia odczytu 2027-01-01 są dostępne dla 180 fototapet i 12 rolek. Koszyk rozdziela sprzedawców. Dla marketplace wysyłka wymaga potwierdzenia.

Po kontroli wizualnej 179 kart ma automatyczny podgląd wzoru, w tym 39 wykorzystuje inne zdjęcie z galerii produktu. Na pozostałych dwóch kartach widać aranżację, dlatego wizualizacja zaczyna się od koloru. Sprzeczne liczby pasów w opisach i tabelach dotyczą dwóch produktów, w tym [Las zielony 400 × 250 cm](https://www.leroymerlin.pl/produkty/fototapeta-las-zielony-400-x-250-cm-sanders-sanders-87899680.html). Liczba pasów pozostaje nieznana. Ceny dotyczą całego obrazu.

W bazie v10 hasła „fototapeta” i „tapeta” występują na 57 650 kartach po usunięciu powtórzeń. Z 43 133 kart ze słowem „fototapeta” parser potrafi podpowiedzieć wymiary w 42 391 tytułach, w tym 16 263 bez podanej jednostki. Z pozostałych 14 517 tytułów 8 549 zawiera podpowiedź dla rolki. Te liczby opisują tekst w indeksie. Nie potwierdzają ani parametrów, ani dostępności. Podpowiedź rolki pozostawia raport i przesunięcie do sprawdzenia.

### Karty dywanów

Dane zebrane 2027-01-01. Rozmiar oznacza oba wymiary powierzchni. Kolumna „Z nazwy” opisuje podpowiedzi wymagające potwierdzenia. Ceny pochodzą z odczytu wybranego wariantu za sztukę. Dla części kart sklep nie podał aktualnej ceny w dostępnych danych.

| Sieć | Karty | Z ceną | Zdjęcie (URL) | Rozmiar | Z nazwy | Grubość |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Merkury Market](https://www.merkurymarket.pl/dywany/) | 6 409 | 6 409 | 6 409 | 5 950 | 392 | 0 |
| [Castorama](https://www.castorama.pl/dywan-andara-kamien-120-x-160-cm/5905549008959_CAPL.prd) | 334 | 239 | 277 | 317 | 1 | 230 |
| [Leroy Merlin](https://www.leroymerlin.pl/produkty/dywan-3d-geometryczny-deep-200-x-290-cm-kremowy-cool-inspire-93873822.html) | 41 | 12 | 41 | 40 | 1 | 40 |
| [Bricomarché](https://www.bricomarche.pl/dywan-super-soft-80-x-120-cm-mietowy) | 19 | 2 | 19 | 17 | 2 | 0 |
| Razem | 6 803 | 6 662 | 6 746 | 6 324 | 396 | 270 |

83 dywany wymagają samodzielnego podania wymiarów. 25 kart Castoramy oznaczonych jako wycofane wykluczono. Odnośniki do zdjęć sprawdzono na próbie 406 adresów. Wyniki słowa „dywan” w indeksie v10 obejmują 45 076 kart przed filtrowaniem, w tym akcesoria, produkty partnerów i pozycje o niepotwierdzonej dostępności. Karty z tabeli stanowią część tego zbioru. Każda zawiera źródło produktu.

### Wyposażenie Merkury Market i baterie łazienkowe

W dniu 2027-01-01 sprawdzono 1 265 kart Merkury Market, których nazwa w indeksie v10 zaczyna się od „wanna”, „kabina” albo „brodzik”. Nie obejmuje to wszystkich zestawów, akcesoriów i produktów o innych nazwach. Wszystkie 1 265 kart mają źródło i adres zdjęcia.

- 521 wanien i 311 kabin. Z tych 832 kart 812 zawiera pełne wymiary, a 810 cenę za sztukę. Wśród kabin 18 ma brodzik w komplecie, 286 go nie ma, a w 7 przypadkach brak potwierdzenia. Starsze dane dla 78 modeli zostały odświeżone.
- 386 oddzielnych brodzików, w tym 379 z ceną. Przy 110 trzeba wpisać wysokość ponad posadzkę, ponieważ nazwa i tabela podają dwie różne liczby. Przykładem jest [B-M/Space S](https://www.merkurymarket.pl/produkt/brodzik-b-mspace-s-90x90x1-5-biew,129076.html).
- 47 kart z ceną i zdjęciem jest dostępnych tylko do zakupów. W 11 przypadkach wymiary różnią się między tytułem i tabelą, w 8 nie zgadza się kształt, w 6 brakuje wymiaru, a przy 22 nie można jednoznacznie dobrać brodzika. Przykładem jest [Oskar Stone Effect](https://www.merkurymarket.pl/produkt/brodzik-kwadratowy-oskar-stone-effect-new-80x80-czarny,181129.html).

Dla czterech sieci w katalogu pozostało 797 baterii umywalkowych, 426 wannowych i 300 natryskowych. Wysokość całkowita jest znana dla 285 modeli. Zasięg, wysokość wylewki i rodzaj mocowania to oddzielne parametry. Brak ceny oznacza, że nie potwierdzono oferty dla jednej sztuki w danej sieci.

| Sklep | Baterie | Z ceną | Z adresem zdjęcia |
| --- | ---: | ---: | ---: |
| Merkury Market | 1 143 | 1 142 | 1 140 |
| Castorama | 248 | 248 | 248 |
| Bricomarché | 49 | 12 | 48 |
| Leroy Merlin | 83 | 82 | 83 |

W odczycie 129 kart Castoramy z 2027-01-02 doszły 122 ceny i 61 zdjęć. Dla 112 ofert sklep pokazywał opcję dodania do koszyka. Przy dziesięciu, m.in. [Seaford](https://www.castorama.pl/bateria-umywalkowa-goodhome-seaford-chrom/3663602663652_CAPL.prd), trzeba potwierdzić dostępność. [Levanna chrom](https://www.castorama.pl/bateria-wannowa-termostatyczna-goodhome-levanna-chrom/5059340725277_CAPL.prd) za 178 zł jest oferowana wyłącznie stacjonarnie. Sześć wycofanych modeli, np. [Vilar chrom](https://www.castorama.pl/bateria-natryskowa-vilar-chrom/5905358211069_CAPL.prd), pozostaje widocznych w zapisanych projektach. Aby uzyskać pełną wycenę zakupów, zastąp taki model lub usuń go z zamówienia.

### Porównanie baterii z dostawą

W **Meble → Dobierz baterię → Z dostawą** wpisz kod pocztowy. Dla kodu przypisanego do kilku stref wybierz miejscowość. Pierwsze wyniki pokazują koszt jednej sztuki z dostawą, potem widać pozostałe oferty według ceny produktu. Po wyborze baterii zobaczysz też kwotę za pozostałe zakupy do tego pokoju u tego samego sprzedawcy wraz z wybraną baterią. Dopiero wspólny koszyk obejmuje wszystkie zaznaczone pomieszczenia.

W kontroli z 2027-01-02 dla kodu 00-002 było 581 wycen z dostawą do umywalki, 315 do wanny i 209 pod prysznic. Najtańsze spośród porównanych ofert przedstawia tabela.

| Zastosowanie | Produkt | Cena jednej sztuki | Z dostawą do domu |
| --- | --- | ---: | ---: |
| Umywalka | [Hapi 1202001](https://www.merkurymarket.pl/produkt/bateria-umywalkowa-stojaca-hapi,3790.html) | 48,99 zł | 63,98 zł |
| Wanna | [Hapi 1202003](https://www.merkurymarket.pl/produkt/bateria-wannowa-scienna-hapi,3791.html) | 84,99 zł | 99,98 zł |
| Prysznic | [Hapi 1202004](https://www.merkurymarket.pl/produkt/bateria-natryskowa-hapi,4327.html) | 66,99 zł | 81,98 zł |

Przykładowo baterie do umywalki i wanny kosztują łącznie 133,98 zł. Ich opakowania ważą razem 0,99 kg. W jednej standardowej paczce wychodzi **148,97 zł z kurierem**, czyli o 14,99 zł mniej niż przy osobnej wysyłce. Potwierdź możliwość spakowania zamówienia razem w sklepie. Zmiana ceny baterii umywalkowej na 49 zł daje 148,98 zł. Po odhaczeniu jednej pozycji program przelicza wysyłkę pozostałych.

- **Merkury Market**. Wśród 1143 sprawdzonych kart 1105 zawierało stawkę krajową dla pojedynczej baterii. Z tego 1085 miało kuriera za 14,99 zł, 19 dostawę wielkogabarytową za 99 zł i jedna wysyłkę bez opłaty. Przy 36 ofertach chwilowo niedostępnych, jednej bez transportu i jednej z ceną zbiorczą nie wyceniamy dostawy. Aplikacja porównuje dostępne stawki krajowe z regionalnymi. Koszt nie obejmuje wniesienia ani pobrania. Odbiór w punkcie nie jest dostawą do domu.
- **Zmiana ceny**. [Neptun Black](https://www.merkurymarket.pl/produkt/bateria-umywalkowa-neptun-black,155673.html) kosztowała 89 zł 2026-12-31 i 127,90 zł 2027-01-02. Przy karcie widać wzrost o 38,90 zł. Cena wpisana ręcznie w projekcie pozostaje oddzielna.
- **Leroy Merlin**. Potwierdzono 42 dodatkowe ceny za sztukę. Dla 41 ofert sieci i jednej oferty partnera widoczna jest stawka początkowa. Przykładowo [Avangarda Invena](https://www.leroymerlin.pl/produkty/bateria-umywalkowa-avangarda-invena-82767549.html) ma wysyłkę od 8,99 zł. Do pełnej sumy potrzebny jest koszt konkretnej przesyłki. Oferty partnerów mają osobne koszyki.
- **39 brakujących cen za sztukę**. [Retro](https://www.merkurymarket.pl/produkt/bateria-natryskowa-scienna-retro-czarna,131161.html) ma w koszyku 12 sztuk za 2998,80 zł, a [Saga od Hydrotermo](https://www.leroymerlin.pl/produkty/bateria-umywalkowa-chrom-saga-3904f-oras-87897457.html) kosztuje 491,66 zł bez wskazanej jednostki. Obie kwoty są informacyjne. W Bricomarché 35 kart z pasującym kodem EAN nie pokazało ceny produktu, a dla dwóch nie udało się potwierdzić danych. Darmowy odbiór nie określa ceny towaru.

Katalog obejmuje część asortymentu. W poprzednim imporcie pominięto m.in. dziesięć kart Merkury Market ze sprzecznym typem produktu. Nie potwierdzono 29 kolejnych kart Merkury Market i jednej karty Castoramy. Dostępność, zdjęcia i ceny mogą zmienić się po dacie sprawdzenia.

### Karty kabin, wanien i brodzików

Z 455 nazw Castoramy i Bricomarché 454 udało się potwierdzić na podstawie identyfikatora. Jedna karta ścianki Kerra Alfa 100 była niedostępna. Dwanaście kolejnych pozycji pominięto z powodu rozbieżnych lub brakujących danych. Stan sprawdzenia na 2027-01-01.

- 201 kabin i ścianek oraz 104 wanny. W tej grupie 218 ma wszystkie trzy wymiary, 87 wymaga uzupełnienia, 159 ma cenę, 262 adres zdjęcia. To 285 nowych modeli i 20 uzupełnionych.
- Wśród 201 kart pryszniców jest 79 ścianek walk-in. W 47 zestawach potwierdzono brodzik, a 57 kabin jest sprzedawanych bez niego. W pozostałych 18 przypadkach trzeba sprawdzić zawartość opakowania.
- Karta 5906508403228 ma sprzeczne informacje o zawartości kompletu. Pomiń ją przy automatycznym doborze do czasu wyjaśnienia. We wszystkich 442 przyjętych rekordach kod i pełny adres zgadzają się z indeksem v10. Nazwy przyjęto z bieżących kart, ponieważ skróty z adresów mogą zawierać stare rozmiary.
- 137 oddzielnych brodzików obejmuje 122 z Castoramy i 15 z Bricomarché. Rozmiar i kształt filtrują listę. Znana różnica promienia wyklucza parę. Nieznana cena pozostaje pusta i powoduje oznaczenie sumy jako częściowej.

### Karty Leroy Merlin i warunki obmiaru

2027-01-01 sprawdzono 1 708 dodatkowych nazw. Udało się powiązać 1 695 z konkretnym artykułem. Spośród nich 627 ma dane do automatycznego obmiaru, a 720 ma częściowe dane. W tej drugiej grupie 250 kart nie ma potwierdzonej ceny. Aplikacja nie wlicza ich do oszczędności. 853 z 1 347 nowych kart dotyczą sprzedaży internetowej przez partnera. Łącznie z wcześniejszymi danymi sieć ma 3 029 kart płytek z pełnymi lub częściowymi parametrami. W wynikach do ręcznego sprawdzenia pozostało 313 nazw. Odfiltrowano m.in. stopnice, cokoły i podkłady do malowania.

Porównanie z indeksem v10 potwierdziło zgodność numeru, nazwy, adresu karty i adresu zdjęcia dla wszystkich 1 347 wpisów. Adresy zdjęć wszystkich 1 708 kandydatów zwracały plik graficzny 2027-01-01. Zdjęcia wymagają połączenia z internetem.

- [Iznik Timur](https://www.leroymerlin.pl/produkty/cerames-plytki-iznik-20-20-cm-timur-opakowanie-12-szt-0-48-m2-plytki-ceramiczne-z-orientalnymi-motywami-94484245.html) to 12 sztuk po 20 × 20 cm w paczce 0,48 m². W łazience testowej na północną ścianę wypada 16 paczek po 255 zł.
- [Acanto V-Ribbed Olive](https://www.leroymerlin.pl/produkty/blyszczaca-plytka-scienna-z-reliefem-zielona-acanto-10x40-cm-v-ribbed-olive-76963217.html) ma metraż i wymiary, ale wymaga sprawdzenia ceny. W przypadku [Antic Off White](https://www.leroymerlin.pl/produkty/plytka-scienna-antic-off-white-glossy-7-5x30-gat-i-79446569.html) wymiary 7,5 × 30 cm i 8 × 30 cm dają różne liczby sztuk w kartonie. Aplikacja wymaga potwierdzenia.
- Skrypt `node scripts/designer-lm-review.mjs part1.json part2.json` przyjmuje tablice obserwacji. Łącz tylko dane tej samej wersji karty. Sprawdź numer artykułu, końcówkę adresu, sprzedawcę, możliwość zamówienia i jednostkę głównej ceny. Ceny z sąsiednich wariantów pomiń. Wzór rekordu i testy graniczne zawiera `scripts/designer-lm-review.test.mjs`.
- Podczas importu data ceny może być wcześniejsza od dnia weryfikacji najwyżej o 7 dni. Obecne odczyty pochodzą z okresu 2026-12-26–2027-01-01. Katalog lokalny nie odświeża ich automatycznie. Pełne pokrycie cen, stanów i wysyłek wymaga aktualnych danych od sprzedawców.

### Weryfikacja Merkury Market i partnerów Leroy Merlin

W dniu 2027-01-01 sprawdzono 791 kart płytek Merkury Market, w tym 159 wcześniej widocznych jedynie na podstawie tytułu. Dla 688 kart są dane do obmiaru, 103 ma częściowe dane. W tej grupie 37 kart ma sprzeczne informacje, w tym 6 z różnym metrażem paczki w tabeli i w formularzu zakupu. Na 70 kartach nie potwierdzono możliwości złożenia zamówienia online. W tych przypadkach projektant pomija automatyczne naliczenie kosztu dostawy. Dane do łazienki wymagają potwierdzenia kategorii łazienkowej.

- [Carmina Nero](https://www.merkurymarket.pl/produkt/glazura-carmina-nero-3060,138237.html) ma 1,8 m² w kartonie według formularza zakupu. Cena za m² i suma za karton potwierdzają metraż. Brak liczby sztuk w tabeli pozostaje jawny.
- [Piano Black](https://www.merkurymarket.pl/produkt/mozaika-piano-black-mat-2929-5,224440.html) ma cenę za sztukę. [Diamand Black](https://www.merkurymarket.pl/produkt/mozaika-diamand-black-small-mms-1843-3030,163338.html) można kupić po 22 sztuki. Zmienionej jednostki sprzedaży nie porównujemy z wcześniejszą ceną.
- W Leroy Merlin uzupełniono 261 ofert, w tym 259 z osobną wysyłką sprzedawcy. 225 ma dane do automatycznego obmiaru. Przykładowe oferty pochodzą od [Mexen PL](https://www.leroymerlin.pl/produkty/mexen-blaze-nero-gres-szkliwiony-rekt-g1-plytka-podlogowo-scienna-120-x-60-cm-carving-tl420-120-060-01-97094202.html) i [Lux Mosaic PL](https://www.leroymerlin.pl/produkty/bauhome-czarna-20x20-cm-plytka-podlogowa-z-efektem-hydrauliki-w-nowoczesnym-stylu-94993749.html). Ceny dotyczą wybranej karty w dniu odczytu. Nie obejmują kosztów transportu.

Do odtworzenia danych służą poniższe polecenia. Pliki z odczytami zawierają tylko pola produktów. Generator Merkury wykorzystuje ten sam moduł odczytu jednostki co serwer obsługujący sprawdzanie cen. Po imporcie trzeba powtórzyć testy i sprawdzić, czy wcześniejsze projekty nadal otwierają się z właściwym materiałem.

```sh
node scripts/designer-merkury.mjs obserwacje 999 index.sqlite --tiles-by-code numery-kart.json
node scripts/designer-merkury-tiles.mjs obserwacje sciezka-do-przetargai/backend
node scripts/designer-lm-offers.mjs lm22-verified.json
```

### Weryfikacja Castoramy

2027-01-01 z 346 dodatkowych odnośników potwierdzono 296 kart z cenami. 130 ma parametry do obmiaru, w tym 20 mozaik na sztuki i 13 kartonów z podaną powierzchnią bez liczby płytek. Przy czterech mozaikach obliczamy pole z wymiarów i pokazujemy uwagę. Ze 166 kart z częściowymi danymi 97 ma sprzeczne informacje. Obmiar jest dla nich zablokowany. Zastosowanie zewnętrzne oraz brak potwierdzenia do pomieszczeń mokrych są sprawdzane oddzielnie. 50 wycofanych kodów pomijamy w wynikach. Dla [mozaiki Anatolia](https://www.castorama.pl/mozaika-szklana-anatolia-wielokolorowy-28-x-28-cm-matowa/3663602321996_CAPL.prd) numer produktu pozwolił odnaleźć nowy adres.

19 produktów oznaczono jako dostępne tylko w sklepie stacjonarnym. Wspólna lista przypomina o ustaleniu transportu. Dla 12 kolejnych sklep podaje cenę, lecz sposób zakupu wymaga potwierdzenia. Zweryfikowano 291 odnośników do zdjęć z pasującym kodem produktu. Pięć pozostałych pominięto z powodu różnic w kodach. Ceny pochodzą z dnia odczytu. Stan magazynowy i koszt transportu zależą od sklepu.

Dla 205 z 313 dodatkowych nazw w Leroy Merlin można podpowiedzieć rozmiar. W 103 przypadkach użytkownik musi potwierdzić założenie o centymetrach. Dla 2 kart nazwa podaje też metraż opakowania i zgodną z nim liczbę sztuk. Nazwy bez przecinków, np. „29 8 x 89 8 cm”, nie stanowią podstawy do wypełnienia pól.

Skrypt `node scripts/designer-cast-tiles.mjs <plik.json>` przyjmuje pełny zestaw sprawdzonych kart. Format danych i kontrole jednostek opisują testy `node --test scripts/designer-cast-tiles.test.mjs`. Generator sprawdza sklep, numer produktu w odnośniku i zdjęciu, jednostkę sprzedaży, metraż oraz spójność cen. Wynik trafia do `designer-cast-tiles.ts`. W indeksie v10 były już wszystkie te kody. Aplikacja dodaje zdjęcia, ceny i ograniczenia lokalnie.

### Kartony z niepełnymi wymiarami

2027-01-01 po weryfikacji 48 kart Leroy Merlin dodano 17 płytek do automatycznego obmiaru. Dla 8 z nich brak potwierdzenia do pomieszczeń wilgotnych, więc nie są dostępne w łazience. Jedną kartę wycofaną pominięto. Dla pozostałych 30 zapisano dostępne dane w `designer-cartons.ts` z numerem produktu, źródłem i datą. Wszystkie 30 ma adres zdjęcia, a 27 ma cenę opakowania. Serwery odpowiedziały poprawnie dla 47 adresów zdjęć z tej partii.

Wśród tych 30 kart sklep wskazuje 12 ściennych, 11 podłogowych i 3 zewnętrzne. Dla 4 nie potwierdzono przeznaczenia. Przeznaczenie zewnętrzne i trzy sprzeczności w danych kartonu wykluczają zastosowanie na planie. W łazience potrzebne jest potwierdzenie do pomieszczeń wilgotnych. W sekcji **Sprawdź parametry** podpowiedzi można porównać z opakowaniem. Zmiana metrażu nie przenosi ceny innego kartonu.

Przykładowo [BLACK GOLDEN](https://www.leroymerlin.pl/produkty/gres-szkliwiony-hiszpanski-emigres-black-golden-lappato-59-6x119-5-gat-i-65964341.html) ma potwierdzone zastosowanie ścienne, karton 1,42 m² za 184,46 zł i rozbieżność formatu w tabeli i nazwie. Na wschodnią ścianę o powierzchni 5,72 m² z zapasem 10% potrzeba 5 kartonów za 922,30 zł. Na dwie takie ściany w dwóch pokojach wspólna lista proponuje 9 kartonów. [Leeds Black](https://www.leroymerlin.pl/produkty/gres-szkliwiony-hiszpanski-realonda-leeds-black-mat-33x33-gat-i-90050028.html) można przypisać do podłogi.

### Wcześniejsze weryfikacje

2027-01-01 w kolejnym sprawdzeniu 53 kart Leroy Merlin uzupełniono 42 płytki, w tym 20 na podłogi i 22 na ściany. Sklep potwierdził zastosowanie w pomieszczeniu wilgotnym, cenę za m², cenę i powierzchnię kartonu. Nie podał liczby sztuk w opakowaniu. Pominięto jedną kartę wycofaną, jedną płytkę tarasową i dziewięć pozycji, dla których nie potwierdzono zgodności danych. Kod 78156284 jest wykluczony także przy wklejeniu adresu.

W całym zbiorze 230 kart ma dokładniejszy wymiar z nazwy i nominalny z tabeli. Dla 3 pozostałych z dwoma formatami przyjęto wymiary potwierdzone tabelą i liczbą sztuk. Przykładowo [MARIE SHOW](https://www.leroymerlin.pl/produkty/gres-szkliwiony-marie-show-black-mat-59-8x119-8-gat-i-cersanit-78158486.html) ma 60 × 120 cm w tabeli i 59,8 × 119,8 cm w nazwie. Na plan trafia dokładniejszy wymiar tylko po dodatkowym sprawdzeniu. Pole `secondFormat` w danych importu musi zgadzać się z nazwą, różnica względem tabeli nie może przekraczać 0,5 cm na bok, a pole powierzchni musi potwierdzić metraż paczki z dokładnością do 0,005 m². W projekcie widać oba wymiary i przypomnienie o sprawdzeniu płytek przed cięciem. Na podłogę 7,04 m² z zapasem 10% potrzeba 6 kartonów po 1,43 m². Po 172,89 zł za karton daje to 1 037,34 zł przed dostawą.

2027-01-01 uzupełniono 621 dalszych kart Leroy Merlin. Każda zawiera cenę kartonu, metraż, wymiary i sprawdzony adres zdjęcia. W 481 przypadkach sklep pominął liczbę sztuk, jak przy [Halcon Barnaby White](https://www.leroymerlin.pl/produkty/gres-szkliwiony-hiszpanski-halcon-barnaby-white-lappato-60x120-gat-i-79347809.html). Przy 86 kartach brakuje potwierdzenia do pomieszczeń mokrych. Te pozycje nie są podpowiadane do łazienki. W ostatnim zestawie pominięto osiem niespójnych wycen i jedną kartę bez ceny.

2027-01-01 dodano specyfikacje 404 płytek z Castoramy i 613 z Leroy Merlin. Numery produktów pochodzą z indeksów, a parametry z publicznych kart, np. [Rava GoodHome](https://www.castorama.pl/gres-rava-goodhome-30-x-30-cm-grafit-1-35-m2/5063022581426_CAPL.prd) i [Alchemia Khaki](https://www.leroymerlin.pl/produkty/glazura-alchemia-khaki-struktura-29-8x89-8-paradyz-82806641.html). Sprawdzono adresy zdjęć wszystkich 1 017 pozycji. Część nowo rozpoznanych kart miała już wpis w aplikacji. Wśród nowych obserwacji 517 nie miało wystarczającego potwierdzenia do pomieszczeń mokrych, a 5 miało wyraźne ograniczenie. Te pozycje pomijamy w gotowych propozycjach do łazienki. Weryfikacja obejmuje odczyt publicznych danych, również ze zbuforowanych stron. Filtr wyklucza 21 dalszych kart ze statusem wycofania w Castoramie, także po wklejeniu adresu z innym opisem tego samego kodu.

Do pełnego pokrycia potrzebne są kompletne dane produktowe sieci z aktualizacjami, przeznaczeniem, powierzchnią paczki, EAN, ofertą, datą, stanem lokalnym i zgodą na wykorzystanie zdjęć. Dla Castoramy i Bricomarché potrzebny jest również pełny wykaz kart. Zmiany asortymentu wymagają odświeżenia indeksu. Importy nie uruchamiają się automatycznie.

Możliwym źródłem danych jest [program Castorama PL w Admitad](https://www.admitad.com/store/offers/castorama-pl/). Sieć wymienia plik produktowy i wymaga akceptacji zgłoszenia przez Castoramę. Nie ma potwierdzonego dostępu do pliku dla tej aplikacji. Przed importem sprawdź zakres dostępnych danych, aktualność i warunki użycia. Obecny indeks nie korzysta z tego programu.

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

### Rozszerzenie indeksu kartami z aplikacji

Wersja v2 z 2027-01-01 dodała 2 549 kart, uzupełniła 698 brakujących adresów zdjęć i zachowała kursory już istniejących pozycji. Indeks online nie przechowuje cen. W skład wyników mogą wchodzić nieaktualne adresy, które klient odfiltrowuje po kodzie produktu. Walidacja publicznych źródeł wykazała 3 kolejne wycofane produkty. Sprawdzono odpowiedź serwerów dla 1 378 nowych zdjęć Bricomarché i 103 zdjęć porównywanych ofert Castoramy.

Wersja v3 z 2027-01-01 dodała 8 brakujących kart Castoramy i 281 odnośników do zdjęć. Wśród nich jest [Gres Galactic](https://www.castorama.pl/gres-galactic-ceramstic-60-x-60-cm-black-1-44-m2/5907180101051_CAPL.prd). Polecenie `pack` wymaga zainstalowanych zależności projektu, w tym `tsx` z pakietu scripts. Uwzględnia również pierwotne wykończenia i sprawdza, czy żadna karta z lokalnych działów nie została pominięta. Dla tej wersji potwierdzono obecność 7 530 lokalnych par sklep i SKU w nowym indeksie oraz zgodność adresów, kolejności i treści zmienionych rekordów między kopiami lokalną i produkcyjną. Polecenie `merge` wymaga samego Node.js 24.

```powershell
node scripts/designer-extend.mjs pack "$env:QA/karty.json.gz"
node scripts/designer-extend.mjs merge "$env:QA/karty.json.gz" "$env:QA/indeks.sqlite" "$env:QA/indeks-nowy.sqlite"
node scripts/designer-verify.mjs "$env:QA/indeks-nowy.sqlite"
node scripts/designer-pack.mjs "$env:QA/indeks-nowy.sqlite"
node scripts/designer-topics.mjs "$env:QA/indeks-nowy.sqlite"
```

Użyj nowych nazw plików dla pakietu i wyniku. Polecenie merge tworzy oddzielną kopię źródła, sprawdza liczniki i spójność SQLite. Porównaj wyszukiwanie i stronicowanie przed przełączeniem. Aby wrócić do poprzedniego indeksu, ustaw w usłudze poprzednią ścieżkę i wznów wdrożenie tej samej wersji backendu.

### Aktualizacja przyrostowa

Do zbudowania małego pakietu zmian użyj `delta` na kopii indeksu sprzed aktualizacji. Wynik zawiera tylko nowe karty oraz brakujące adresy zdjęć. W wypadku różnic w nazwie adresu przyjmujemy zdjęcie dopiero po odczytaniu tej samej pary sklep i SKU z obu odnośników. Oryginalny adres, pozycja w indeksie i wcześniejsze zdjęcia pozostają bez zmian. Przy braku zmian polecenie nie tworzy pliku. Przed zastosowaniem pakietu sprawdź wersję bazy. Polecenie `merge` wymaga zgodności liczników sklepów i ostatniego identyfikatora oraz wolnego miejsca na osobną bazę.

```powershell
node scripts/designer-extend.mjs delta "$env:QA/karty.json.gz" "$env:QA/indeks.sqlite" "$env:QA/zmiany.gz"
node scripts/designer-extend.mjs merge "$env:QA/zmiany.gz" "$env:QA/indeks.sqlite" "$env:QA/kandydat.sqlite"
node scripts/designer-verify.mjs "$env:QA/kandydat.sqlite"
node scripts/designer-extend.mjs delta "$env:QA/karty.json.gz" "$env:QA/kandydat.sqlite" "$env:QA/kontrola.gz"
```

Kandydat v4 z 2027-01-01 dodaje grunt Dragon 5 l z Castoramy (5903649007612) i 16 brakujących adresów zdjęć. Ponowne porównanie uwzględniło 7 554 karty i wykazało zero brakujących par oraz zero brakujących zdjęć dostępnych w aplikacji. Wersja lokalna ma 2 402 402 karty. Nowe pozycje i zdjęcia są też dostępne z lokalnego katalogu aplikacji.

Kandydat v5 z 2027-01-01 dodaje do v4 jeszcze 13 kart Bricomarché i 2 Castoramy. Indeks lokalny ma 2 402 417 kart. Po scaleniu i weryfikacji powtórne porównanie 7 976 pozycji zwróciło 0 brakujących par i 0 brakujących zdjęć spośród dostępnych w aplikacji. Łączna różnica względem produkcji v3 obejmuje 16 nowych kart i 16 brakujących adresów zdjęć.

Kandydat v6 z 2027-01-01 dodaje do v5 po 9 kart Bricomarché i Castoramy. Lokalna kopia ma 2 402 435 kart. Po dodaniu parametrów kolejnych płytek powtórne porównanie 8 304 pozycji nie wykazało brakujących kart ani zdjęć dostępnych w aplikacji. Różnica względem produkcji v3 obejmuje 34 dodatkowe karty, 16 adresów zdjęć i 5 aliasów.

Kandydat v7 z 2027-01-01 zawiera 2 402 707 kart. Do v6 doszły 272 karty Bricomarché i 23 adresy zdjęć Castoramy. Ponowne porównanie 8 662 pozycji z aplikacji nie wykazało różnic. W porównaniu z produkcją v3 pozostaje 306 nowych kart, 39 adresów zdjęć i 5 aliasów.

Indeksy testowe v8 i v9 z 2027-01-01 zachowują 2 402 707 kart. W v8 doszło 20 adresów zdjęć szafek z umywalką, w v9 zdjęcie Venus. Porównanie 8 825 kart aplikacji z v9 nie wykazało różnic. Względem serwera v3 to 306 dodatkowych kart, 60 nowych adresów zdjęć i 5 aliasów. Ceny i wymiary pochodzą z danych aplikacji.

Spisy [Castoramy](https://www.castorama.pl/static/sitemap_products2.xml) i [Bricomarché](https://www.bricomarche.pl/sitemap/sitemap.xml) ponownie zwróciły odpowiednio HTTP 503 i 403. Z publicznych kategorii Bricomarché zweryfikowano 311 kart kuchennych i akcesoriów, z czego 279 było nowych w wykazie odnośników. Oprócz baterii są tam m.in. okapy i blaty do dodania do zakupów. Część pozycji istniała wcześniej w innych zestawach. Pełne pokrycie wymaga udostępnienia pozostałych spisów lub danych partnerskich.

### Uzupełnienie indeksu do v11

API z 2027-01-01 zawiera 2 402 928 kart. Na bazę v10 nałożono 118 dodatkowych kart Castoramy i 1 182 brakujące adresy zdjęć (1 176 w Castoramie, 6 w Bricomarché), w tym 130 adresów z kart grzejników. Warstwa w pamięci serwera zachowuje kolejność i numery wierszy tak jak pełne scalenie. Działa tylko przy zgodnej dacie, licznikach źródeł i ostatnim numerze wiersza v10. Nie zmienia danych na wolumenie. Po pełnej wymianie pliku na v11 lub nowszy nie doda tych kart po raz drugi.

### Kody produktów w indeksie v12

Od 2027-01-02 API udostępnia 2 402 953 karty. Do wersji v11 z uzupełnionymi zdjęciami grzejników doszło 25 kart blatów i uchwytów Bricomarché oraz 149 adresów zdjęć Castoramy. Dodatkowe 5 613 powiązań numerów z kartami obejmuje 5 468 kodów artykułów Merkury Market i 145 oznaczeń Bricomarché. Dotyczą 5 612 kart, gdyż jedna z nich otrzymała dwa dodatkowe oznaczenia. To uzupełnienie numerów już obecnych w indeksie.

1. Przy odtwarzaniu wydania użyj pakietu `remont-designer-v12.json.gz` z backendu i pełnej kopii `catalog-20270101-v11-heat.sqlite`. Serwer z plikiem v10 nakłada kolejno pakiety v11 i v12 w pamięci. Sprawdza daty i liczniki sklepów oraz ostatni identyfikator. Zachowuje kolejność ofert oraz dotychczasowe zdjęcia.
2. Przy kolejnych aktualizacjach bierz za podstawę pełny plik `catalog-20270102-v12-full.sqlite`. Uruchom `pack`, następnie użyj `supplement` zamiast obu wywołań `delta` z instrukcji powyżej. Polecenie `merge` przenosi dodatkowe numery do tabeli `product_codes`. Ponowny przebieg `supplement` po scaleniu v12 nie wykazał braków wśród 24 467 kart pakietu. Działy aplikacji pomijają dwie wycofane płytki i sześć baterii.
3. Sprawdź obie kopie poleceniem `node scripts/designer-verify.mjs plik.sqlite --all-codes`. Dopasowanie numeru wymaga zgodności sklepu, SKU i adresu karty. W FTS5 ten sam numer może wystąpić w kilku sklepach. Sprawdzaj identyfikatory zwróconych wierszy. Użycie samego warunku `rowid = ?` razem z `MATCH` na tym indeksie może dać fałszywy wynik.
4. Przy zmianie wersji bazowej dostosuj w backendzie `remont-designer-additions.cjs` do rzeczywistego pliku na wolumenie. Zachowaj starsze powiązania numerów. Po wdrożeniu uruchom `QA_ONLINE=1` z `QA_INDEX_CODES=1`, a następnie z `QA_INDEX_V11=1`. Pierwszy test obejmuje wklejanie numeru, wybór sklepu, awarię i ponowienie. Drugi sprawdza m.in. kod łóżka 5903855109148, materac 5903631115776 i zdjęcie gresu 0718472888872.

### Kompaktowy indeks v10

Wersję v10 wdrożono 2027-01-01. W stosunku do v3 doszło 397 kart Bricomarché, 12 Castoramy, 60 odnośników do zdjęć i 5 aliasów. Porównanie 8 928 lokalnych kart z kopią roboczą po scaleniu nie wykazało brakujących pozycji, aliasów ani brakujących zdjęć dostępnych w aplikacji. Indeks udostępnia nazwy i adresy kart, a ceny i wymiary są osobnymi danymi. Sprawdzono czarne płytki z czterech sklepów, nową stronę Bricomarché oraz wyszukiwanie produktu Castoramy po EAN.

Do importu służy pełna wersja z tabelą `products`. Do odczytu przez API można utworzyć nowy plik z widokiem `products`. Poniższe polecenia wymagają Node.js 24 z SQLite i FTS5. Wybierz nową ścieżkę docelową.

```sh
node --test scripts/designer-compact.test.mjs
node scripts/designer-compact.mjs full.sqlite new-compact.sqlite
node scripts/designer-verify.mjs new-compact.sqlite
```

Skrypt nie zastępuje źródła i porównuje każdy rekord, manifest oraz indeks wyszukiwania. W v10 rozmiar spadł z 979 496 960 do 680 992 768 bajtów. Wersja v3 jest dostępna do przywrócenia bez rozpakowywania. Nieużywana kopia v2 jest przechowywana w formacie gzip. Nie uruchamiaj importu w pliku dystrybucyjnym.

Nowe źródła osprzętu to m.in. [gniazda natynkowe](https://www.bricomarche.pl/elektryka/osprzet-elektryczny/gniazda/natynkowe), [podtynkowe](https://www.bricomarche.pl/elektryka/osprzet-elektryczny/gniazda/podtynkowe) i [ramki pojedyncze](https://www.bricomarche.pl/elektryka/osprzet-elektryczny/ramki/pojedyncze). Weryfikacja 2027-01-01 objęła 103 nowe karty ze zdjęciami, w tym 96 z ceną. Przy nieznanej cenie można wpisać własną kwotę lub zachować brak wyceny.

### Kategorie i oprawy oświetleniowe

Po zmianie indeksu uruchom `node scripts/designer-topics.mjs index.sqlite`. Skrypt przelicza zapytania FTS dla każdego sklepu i zapisuje wersję źródeł w `data/designer-topics.json`. Liczniki dotyczą konkretnego wydania indeksu. Zestawy wyników poszczególnych zapytań mogą się pokrywać.

`node scripts/designer-furniture.mjs index.sqlite lights 112 --lighting` pobiera karty z Merkury Market. Przed włączeniem obserwacji sprawdź opisy, jednostki i odnośniki do zdjęć. W próbce z 2027-01-01 udało się potwierdzić co najmniej jeden użyteczny wymiar i cenę lub pełny zestaw wymiarów dla 213 z 230 produktów. Pozostałe 17 pominięto z powodu braków, sprzecznych wymiarów lub niejasnych warunków sprzedaży.

`node scripts/designer-models.mjs lights light-alt.json` dołącza zweryfikowane odczyty z trzech innych sieci. Plik dodatkowy ma postać tablicy obiektów `FixtureCard`. W repozytorium pozostają wynikowe rekordy, ich daty oraz adresy źródłowe. Wśród 38 dodatkowych lamp jest 16 ofert Castoramy, 21 Leroy Merlin i jedna Bricomarché. Pozycje z niespójnymi informacjami pominięto.

### Szafki do projektowania

```powershell
node scripts/designer-merkury.mjs kuchnie 490 indeks.sqlite --kitchen
node scripts/designer-models.mjs kuchnie dodatkowe-szafki.json
```

Dane z 2027-01-01 obejmują 467 kart serii Sycylia, Langen, Linea, Bono i Gardena. Spośród nich 408 ma komplet wymiarów do planu, jedna wymaga potwierdzenia szerokości, a 58 pominięto m.in. z powodu kształtu narożnego, frontu bez korpusu lub sprzecznych oznaczeń. Sprawdzenie adresów zdjęć dla tych 467 produktów i 15 dodatkowych kart powiodło się w dniu importu. Każdy rekord wynikowy ma adres źródła i datę. Plik dodatkowy to tablica kart o strukturze `FixtureCard` z danymi z publicznych kart produktów, np. [PARMA A60](https://www.bricomarche.pl/szafka-kuchenna-wiszaca-parma-a60-2d0s-dsm-biala) i [Solea 60](https://www.castorama.pl/departments/szafka-g-rna-mirjan-24-solea-60-g-90-1f-d-b-artisan-kaszmir-1-szt-/5903211473241_CAPL.prd). Ponowne generowanie zachowuje wcześniejsze karty. Nie podawaj cen zastępczych.

| Sklep | Szafki gotowe do ustawienia | Z ceną |
| --- | ---: | ---: |
| Merkury Market | 535 | 535 |
| Leroy Merlin | 60 | 60 |
| Bricomarché | 13 | 0 |
| Castorama | 8 | 7 |
| Łącznie | 616 | 602 |

Sprzeczne oznaczenia sposobu montażu produktów 156076 i 62400 wykluczają je z gotowych brył. Karty 162285, 238044 i 238047 pozostają do ręcznego uzupełnienia szerokości. Model 227794 w sklepie opisano jako kolumnowy przy wysokości 82 cm, dlatego nie wstawiamy go automatycznie. Ceny i zdjęcia dotyczą konkretnej karty na dzień odczytu. Dostępność magazynową sprawdź w sklepie.

### Weryfikacja dostawy szafek kuchennych

2027-01-02 sprawdzono 535 kart Merkury Market powiązanych z modelami kuchennymi. Na 532 kartach są stawki krajowe i lokalne. Przy modelach 157100, 62378 i 62383 znaleziono jedynie odbiór.

W [koszyku Merkury Market](https://www.merkurymarket.pl/koszyk/) odczytano 14 wycen dla 10 składów zamówienia. Są to sumy brutto z transportem, przy zwykłym przelewie, bez zatwierdzania zamówień. Wspólna opłata jest stosowana wyłącznie przy zgodności kodów, ilości, jednostek i cen. Zmiana zawartości albo ceny wymaga ponownego obliczenia. [Ogólny cennik](https://www.merkurymarket.pl/koszty-dostawy/) nie wystarcza do wyznaczenia jednej stawki dla dowolnej kombinacji. Ważność danych o przewozie wynosi maksymalnie 30 dni.

1. Zapisz listę identyfikatorów modeli w JSON i pobierz karty poleceniem `node scripts/designer-merkury.mjs KATALOG 535 BAZA.sqlite --delivery KODY.json`. Użyj nowego katalogu dla każdej aktualizacji.
2. Dla sprawdzonych zestawów zapisz tablicę obserwacji w `KOSZYKI.json`. Każdy wpis zawiera `store`, `sourceUrl`, `currency`, `fetchedAt`, pary kodu i liczby sztuk w `items`, wybraną opcję transportu w `chosen` oraz tekst od pierwszego produktu do kwoty z VAT w `lines`. Pomiń identyfikatory sesji i dane osobowe.
3. Uruchom `node scripts/designer-cabinet-offers.mjs KATALOG KOSZYKI.json`. Import sprawdza także wymiary, kod handlowy, dostępność oraz kwoty poszczególnych pozycji. Do aplikacji trafiają wyłącznie dane ofert i wyniki porównania. Ponów testy importu i koszyka po każdej aktualizacji.

### Co obejmuje cena szafek

Stan na 2027-01-02. W **Meble → Zabudowa kuchenna** wyszukaj szafkę po nazwie, kodzie handlowym lub numerze części. Przy wybranej szafce możesz wpisać cenę ze sklepu za sztukę. Po zmianie kolejności, zapisaniu i kolejnym otwarciu cena zostaje przy tym samym egzemplarzu. Wyczyść ją, aby wrócić do ceny katalogowej lub oznaczenia braku ceny.

- W 60 zestawach Delinia iD z Leroy Merlin suma części odpowiada cenie szafki. Zestawy zawierają 90 różnych artykułów. W widoku rzędu i na liście zakupów widać zawartość, liczbę sztuk i numery. Do kosztorysu wchodzi cena szafki tylko raz. Przy 57 modelach widać termin dostawy. W jednej ofercie terminy się różniły, w dwóch widać było tylko odbiór. Koszt wymaga sprawdzenia w koszyku sklepu.
- Wśród ośmiu modeli Castoramy pięć ma darmową dostawę według oferty sprzedawcy, w tym trzy od MIRJAN24 i dwa od TYLETEGOTU. Aplikacja rozdziela zamówienia partnerów i sprawdza kod pocztowy, datę, sprzedawcę, produkt, cenę i liczbę sztuk. Dla pozostałych trzech koszt jest nieznany. Przy jednej z tych szafek trzeba też potwierdzić cenę i sprzedawcę.
- Dla 13 modeli Bricomarché rozpoznajemy 19 kodów EAN. Cena zależy od wybranej placówki. Informacja o darmowym odbiorze nie pozwala obliczyć kosztu dostawy.

### Jak dobrać uchwyty i gałki

Po zapisaniu rzędu otwórz **Meble → Zabudowa kuchenna → Dobierz uchwyty i gałki**. Każdy z 60 zestawów Delinia iD wymaga osobnego zakupu uchwytów. Aplikacja proponuje jeden na front, pomija szafki oznaczone jako posiadane i uwzględnia uchwyty z katalogu na liście pomieszczenia. Zmień liczbę, jeśli masz inne plany. Sprawdź rozstaw otworów, wymiary, grubość frontu i wkręty.

Dla trzech [szafek Chester](https://www.leroymerlin.pl/produkty/szafka-kuchenna-kompletna-chester-80-cm-jasne-drewno-3-szuflady-delinia-id-98352710.html) po 80 cm potrzeba przy tym założeniu 9 uchwytów. Dla [modelu Sara 128 mm](https://www.leroymerlin.pl/produkty/uchwyt-meblowy-sara-128-mm-4-szt-srebrny-inspire-84335822.html) wychodzą trzy opakowania po 4 sztuki za 107,97 zł. Zostaną 3 sztuki. Z szafkami za 3956,97 zł daje to 4064,94 zł przed dostawą.

Porównanie uwzględnia koszt pełnych opakowań. Zestawienie obejmuje 263 sprawdzone oferty z ceną i zdjęciem na 2027-01-02. Wyszukiwarka przyjmuje nazwę, kod lub EAN. Rozstaw oznacza odległość między środkami otworów.

| Sklep | Oferty | Wielopaki | Potwierdzony rozstaw |
| --- | ---: | ---: | ---: |
| Merkury Market | 131 | 0 | 75 |
| Castorama | 87 | 69 | 72 |
| Leroy Merlin | 29 | 12 | 14 |
| Bricomarché | 16 | 0 | 0 |
| Łącznie | 263 | 81 | 161 |

Przy 29 produktach Castoramy podano również dopuszczalną grubość frontu. Dla [GoodHome Dukkah](https://www.castorama.pl/uchwyt-meblowy-goodhome-dukkah-257-mm-czarny/5059340482002_CAPL.prd) długość to 257 mm, rozstaw 192 mm, a grubość frontu od 16 do 20 mm. Dla [Domino w Bricomarché](https://www.bricomarche.pl/uchwyt-meblowy-u-d-u3756-128-czarny) liczba 128 w nazwie nie wystarcza do potwierdzenia rozstawu. Cena 10,79 zł za sztukę wymaga potwierdzenia w placówce.

Pominięto 24 ze 111 kart Castoramy. W 12 przypadkach cena za sztukę była niejednoznaczna przy opakowaniu dwóch uchwytów, w 10 brakowało przycisku zakupu, a dwa zdjęcia zawierały inny kod produktu. Spośród 29 sprawdzanych adresów Bricomarché tylko 16 miało potwierdzoną pełną ofertę. Dla Merkury Market i Leroy Merlin pominięto osiem niespójnych kart. Pozostały asortyment sklepów wymaga osobnej weryfikacji.

### Porównanie dostawy uchwytów

Włącz **Z dostawą** i wpisz kod pocztowy. Tryb **Tylko dodawane** porównuje koszt nowych sztuk wraz z osobną dostawą. Gdy w pokoju są już zakupy, tryb **Z listą pokoju** pokazuje, o ile zmieni się łączna kwota do zapłaty w danym sklepie. Wybierz **Pokaż obecną listę**, aby sprawdzić, które pozycje wchodzą do porównania. Inne sklepy pozostają bez zmian. Wspólny koszyk kilku pomieszczeń sprawdź w **Zakupach**.

- Dziewięć [uchwytów 96 mm](https://www.merkurymarket.pl/produkt/uchwyt-meblowy-1-162-96-chrom-mat,78328.html) kosztuje 26,91 zł. Dla kodu 00-002 samodzielny zakup z dostawą to 41,90 zł. Przy dodaniu do rzędu Valorous z jedną szafką 238042 i dwiema 238043 koszyk rośnie z 866,00 do 892,91 zł. Opłata za dostawę pozostaje na poziomie 99 zł.
- Dziewięć sztuk modelu 215332 ma tę samą cenę produktu. Dla tego zestawu można oszacować osobną wysyłkę uchwytów za 14,99 zł i szafek za 99 zł. To 907,90 zł łącznie. Dla kodu 30-001 wspólna dostawa lokalna kosztuje 45 zł, a razem z produktami 838,91 zł.
- Jeśli koszyk zawiera też zlew N-140 i dziewięć uchwytów 78328, dostawa krajowa w dwóch zamówieniach kosztuje 123,99 zł. Przy jednej przesyłce ze sklepu byłoby 129 zł. Różnica wynosi 5,01 zł.

Źródłem stawek jest [koszyk Merkury Market](https://www.merkurymarket.pl/koszyk/) oraz [cennik sklepu](https://www.merkurymarket.pl/koszty-dostawy/). Zebrano 95 wycen dla 90 składów koszyka. Dla ośmiu modeli sprawdzono 82 kombinacje liczby sztuk, a 13 wycen obejmuje różne produkty. Kurier za 14,99 zł przy jednej sztuce dotyczy 130 kart. Stawki dotyczą konkretnego składu, ceny i daty. Nie przenosimy ich na inną liczbę sztuk. Gdy brakuje kwoty, oferta pozostaje widoczna poza porównaniem pełnych kosztów.

### Jak odświeżyć karty sklepowe

1. Zapisz obserwacje 81 kart w pliku JSON. Każda zawiera sklep, adres, identyfikator, datę, nazwę oraz wiersze głównej oferty i specyfikacji. Dla zestawów dołącz zawartość wraz z cenami. Uruchom `node scripts/designer-retail-cabinets.mjs KARTY.json`. Import sprawdza wymiary, sprzedawcę, zgodność części i ceny oraz zachowuje poprzednią różną cenę.
2. Pobierz karty Merkury Market skryptem `designer-merkury.mjs` z opcją `--delivery`. Dla Leroy Merlin i Bricomarché zapisz pozycje z głównej oferty, cenę z jednostką, specyfikację i potwierdzony adres zdjęcia. Dla Castoramy przygotuj plik JSON dla każdego EAN z tytułem, sprzedawcą, widoczną ceną, tabelą specyfikacji i ofertami z danych strukturalnych. Odrzuć zdjęcia bez potwierdzenia kodu produktu lub poprawnej odpowiedzi serwera.
3. Uruchom `node scripts/designer-handles.mjs PRODUKTY_MM.json KARTY_MM OFERTY_LM.json RRRR-MM-DD KARTY_CAST ZDJECIA.json OFERTY_BRICO.json`. Plik zdjęć jest mapą adresów do wyników sprawdzenia. Porównaj liczebność katalogu i sprawdź odrzucone oferty.
4. Uruchom `node scripts/designer-handle-delivery.mjs KOSZYKI.json`. Można podać kilka plików w formacie obserwacji koszyka opisanym przy szafkach. Wybierz zwykły przelew i krajową opcję transportu. Wystarczy podgląd całkowitej kwoty brutto w anonimowym koszyku bez składania zamówienia. Import sprawdza każdą kwotę i odrzuca utratę wcześniejszych wycen.
5. Uruchom `node --test scripts/designer-retail-cabinets.test.mjs scripts/designer-handle-delivery.test.mjs` oraz testy aplikacji. Powtórz odbiór w kreatorze i na liście zakupów.

### Weryfikacja blatów i ich dostawy

Na 2027-01-02 do wyboru jest 265 modeli z ceną za sztukę i sprawdzonym adresem zdjęcia. Wśród nich są 173 z Merkury Market, 57 z Castoramy, 20 z Leroy Merlin i 15 z Bricomarché. Sześć kart Bricomarché występowało już w katalogu lokalnym. Przyrost wynosi 259 unikalnych kart.

- Zweryfikowane przykłady to [dębowy blat Castoramy](https://www.castorama.pl/blat-drewniany-2-7-x-60-x-300-cm-dab/5903246290523_CAPL.prd), [Aluminium z Leroy Merlin](https://www.leroymerlin.pl/produkty/blat-kuchenny-laminowany-aluminium-040l-2-8x62x305-cm-83282281.html) i [Biały kamień z Bricomarché](https://www.bricomarche.pl/blat-bialy-kamien-3050-x-600-x-38-mm-u2r5-juan). Ceny sprawdź w wybranym sklepie. Oferta za metr, brak aktualnej ceny, różne długości w tytule i specyfikacji lub brak potwierdzenia zakupu wykluczają automatyczny dobór.
- Z 200 sprawdzonych kart Merkury Market dla 25 nie potwierdzono przypisania do kategorii, dla dwóch kolejnych zabrakło potwierdzenia dostępności. Do dalszej weryfikacji pozostają m.in. inne rozmiary, oferty na metry, wyroby na zamówienie według wymiarów i warianty sprzedawców zewnętrznych. Katalog lokalny nie stanowi pełnej oferty sieci.
- Dla 107 kart potwierdzono na stronie jedną przesyłkę wielkogabarytową za 99 zł. W [koszyku Merkury Market](https://www.merkurymarket.pl/koszyk/) sprawdzono 16 konkretnych konfiguracji z 10 modelami, w tym 13 z szafkami. Porównujemy je z [dostawą lokalną](https://www.merkurymarket.pl/koszty-dostawy/) i kosztami dwóch niezależnych zamówień. Liczą się kod, ceny, ilości i terminy ważności. Bez potwierdzenia dla danego koszyka koszt pozostaje otwarty. Pozostałe sieci wymagają osobnych stawek dla tych wymiarów.
- Do odtworzenia danych potrzebne są publiczne karty, odczyty cen i zdjęć z tego samego dnia oraz wykaz kategorii. Skrypt `designer-merkury.mjs` przyjmuje listę kodów w trybie `--delivery`. Skrypt `designer-worktops.mjs` sprawdza ofertę, jednostkę, zgodność wymiarów i dostępność zdjęcia. Skrypt `designer-handle-delivery.mjs --worktops` porównuje pozycje i kwotę z VAT po wybraniu konkretnej metody transportu. Obserwacje koszyka są anonimowe i nie zawierają zamówień użytkowników.

### Zlewozmywaki do projektowania

W danych z 2027-01-02 są 264 zlewozmywaki ze zdjęciem i wymiarami, w tym 235 z minimalną szerokością szafki i 255 z ceną. W 23 zestawach potwierdzono baterię, w 256 syfon. Sześć kompletów ma jednostkę „kpl.”. Cztery modele narożne można dodać do zakupów. 24 karty pokrywają się z wcześniejszym zestawem wyposażenia o niepełnych wymiarach.

| Sieć | Modele | Z ceną | Co wiadomo o dostawie |
| --- | ---: | ---: | --- |
| Merkury Market | 238 | 238 | 204 z transportem lokalnym, 34 tylko z kurierem |
| Castorama | 9 | 8 | 8 ofert Primagran, przy jednej trzeba potwierdzić sprzedawcę |
| Leroy Merlin | 8 | 8 | 7 ofert Prima Gran z możliwą bezpłatną wysyłką, jedna własna od 14,99 zł |
| Bricomarché | 9 | 1 | Dostawa i ceny lokalne do potwierdzenia w sklepie |

W Merkury Market dla jednej sztuki lub kompletu 48 kart wskazywało kuriera za 24,99 zł, a 190 kuriera za 129 zł. Dla 12 z nich dostępny był też kurier wielkogabarytowy za 99 zł. Porównujemy najtańsze dostępne opcje dla danego kodu. Cennik i obserwacja muszą być aktualne przez cały czas wyceny. Ważność każdego źródła wynosi 30 dni. Nie sumujemy stawek pojedynczych produktów jako ceny jednej przesyłki.

Względem 2027-01-01 [Pico 2](https://www.merkurymarket.pl/produkt/zlew-granitowy-pico-2-czarny-760x440,226113.html) potaniał z 369 do 298 zł, a [komplet Lars](https://www.merkurymarket.pl/produkt/zlewozmywak-stalowy-lars-75x46x23-akcesoria,194989.html) z 989 do 888 zł. [Kuchinox 60 × 80 cm](https://www.bricomarche.pl/zlewozmywak-1-komorowy-z-ociekaczem-60-x-80-cm-stalowy-kuchinox) uzyskał cenę 189 zł za sztukę. Wymiary modeli Bricomarché pochodzą z nazw, bez potwierdzonego minimum szafki. Odbiór za 0 zł nie daje podstaw do wyceny dostawy do domu.

Z 262 wyników Merkury Market dla „zlew” i „zlewozmywak” pominięto trzy niedziałające adresy (HTTP 404) i 21 kart z brakującymi lub niespójnymi wymiarami. Wykluczenia według kodu dotyczą odczytu z 2027-01-01. Przed kolejnym importem sprawdź je ponownie.

```sh
node scripts/designer-merkury.mjs ZAPISY 275 KATALOG.sqlite --sinks 31499,31498,31497
node scripts/designer-sinks.mjs ZAPISY INNE-SKLEPY.json
```

Plik dodatkowy jest opcjonalny. Zawiera tablicę obiektów `SinkCard` z adresem źródłowym, kodem, datą obserwacji i zweryfikowanymi wymiarami. Import częściowy zachowuje pozostałe karty w `data/designer-sinks.ts`. Opcja `--rebuild` wymaga przekazania wszystkich obserwacji od początku. Po imporcie uruchom testy wymiarów, listy zakupów i powtórz porównanie z indeksem.

Przy odświeżaniu ofert przekaż plik JSON z listą kodów SKU Merkury Market jako ciągów znaków oraz osobną tablicę obserwacji pozostałych sieci. Przykładowe pola dla głównego wariantu produktu zawiera `scripts/designer-sink-offers.test.mjs`. Sprawdź również nazwę sprzedawcy, jednostkę, możliwość zakupu i zawartość zestawu. Skrypt zatrzyma import przy braku obserwacji wymaganej karty lub rozbieżności danych.

```sh
node scripts/designer-merkury.mjs ZAPISY 238 KATALOG.sqlite --delivery SKU-ZLEWOW.json
node scripts/designer-sink-offers.mjs ZAPISY INNE-OFERTY.json
node --test scripts/designer-sink-offers.test.mjs
```

### Płytki z Bricomarché

Zweryfikowano 68 kolejnych kart z wykazu Bricomarché z 2027-01-01. Do automatycznego obmiaru trafiło 49, w tym 9 z potwierdzonym przeznaczeniem do łazienki. Pozostałe 40 można zastosować w innych pomieszczeniach. Karty mają adresy zdjęć. W tej partii nie podano ceny o potwierdzonej jednostce, więc kwoty pozostają do uzupełnienia. Liczba lokalnych kart nie wzrosła, ponieważ uzupełniono istniejące pozycje.

- [METRO BLACK](https://www.bricomarche.pl/plytka-scienna-metro-black-10-x-20-cm-gat-i) ma 10 × 20 cm i 50 sztuk w kartonie o powierzchni 1 m². W kuchni można wybrać ją na ścianę. Na podłogę oraz ścianę w kuchni pasują [ALASKA BLACK](https://www.bricomarche.pl/gres-szkliwiony-alaska-black-60-x-60-cm-rektyfikowany-high-glossy) i [Prime Venus Nero](https://www.bricomarche.pl/gres-szkliwiony-prime-venus-nero-60-x-60-cm-egen), po cztery płytki 60 × 60 cm na 1,44 m².
- [EQUADOR WHITE](https://www.bricomarche.pl/plytka-scienna-equador-white-25-x-40-cm) ma potwierdzone zastosowanie na ścianie w łazience. W kartonie jest 15 sztuk po 25 × 40 cm, razem 1,5 m².
- W przypadku [Taigo silver](https://www.bricomarche.pl/gres-szkliwiony-taigo-silver-60-x-60-cm-rektyfikowany-cerrad) w nazwie widnieje 60 × 60 cm, w tabeli 59,7 × 59,7 cm. Pięć sztuk w wymiarze z tabeli pokrywa w zaokrągleniu deklarowane 1,78 m². Aplikacja używa wymiaru z tabeli i pokazuje obie wartości.

Dla tej partii generator używa `reviewCarton` do sprawdzenia powierzchni paczki z dokładnością do zaokrąglenia do 0,01 m². Pole `roundedTitle` wymaga osobnego sprawdzenia różnic do 0,5 cm na boku. Poza obmiarem pozostało 19 kart, m.in. stopnice, niespójne kartony i gres do zastosowań wyłącznie zewnętrznych. Przy kilku numerach EAN nie przypisano arbitralnie jednego do płytki.

### Baterie ze sklepów

Zestaw z 2027-01-02 obejmuje baterie kuchenne do montażu stojącego. Dla każdej jest adres zdjęcia. Przy 379 pozycjach trzeba podać wysokość całkowitą przed umieszczeniem na planie. Wymiary opakowania służą wyłącznie do oszacowania dostawy.

| Sklep i przykładowa karta | Modele | Z ceną | Z wysokością | Z zasięgiem |
| --- | ---: | ---: | ---: | ---: |
| [Castorama · Gevuina](https://www.castorama.pl/bateria-zlewozmywakowa-goodhome-gevuina-ruchoma-wylewka-czarna/3663602482017_CAPL.prd) | 23 | 23 | 22 | 19 |
| [Leroy Merlin · Boro](https://www.leroymerlin.pl/produkty/bateria-kuchenna-boro-czarna-wylewka-u-34-cm-neo-deante-86223891.html) | 38 | 27 | 36 | 0 |
| [Merkury Market · Rea Fresh High](https://www.merkurymarket.pl/produkt/bateria-kuchenna-rea-fresh-high-czarna,235611.html) | 361 | 361 | 41 | 9 |
| [Bricomarché · MAGIC](https://www.bricomarche.pl/bateria-zlewozmywakowa-z-filtrem-magic-czarna-invena) | 112 | 7 | 56 | 106 |
| Łącznie | 534 | 418 | 155 | 134 |

- Z 387 kart Merkury Market sprawdzonych ze zdjęciami do doboru trafiło 361. Pominięto m.in. baterie ścienne, rozbieżne przeznaczenie, niepotwierdzony montaż i karton z dwiema sztukami. Dla 346 modeli są krajowe wyceny jednej sztuki i terminy realizacji, 6 ma tylko dostępny transport regionalny do domu, a 9 wymaga potwierdzenia dostępności. Dla 234 kart znamy wymiary i masę jednej paczki. Można je łączyć z bateriami łazienkowymi według tych samych zasad.
- Najniższa pełna wycena w tej grupie dla 00-002 to [Hapi](https://www.merkurymarket.pl/produkt/bateria-zlewozmywakowa-stojaca-hapi,18740.html) za 59,99 zł i 14,99 zł kuriera, łącznie 74,98 zł. W dwóch kolejnych odczytach bezpośrednio u sprzedawcy [Rexa Black](https://www.merkurymarket.pl/produkt/bateria-zlewozmywakowa-rexa-black,144554.html) kosztowała 119 zł. Wcześniejsza cena wynosiła 159,90 zł. Zapamiętane kopie strony mogą pokazywać inną kwotę.
- W 11 ofertach partnerów Leroy Merlin brakuje potwierdzenia jednostki sprzedaży. Cena oferty pozostaje widoczna, ale nie zasila automatycznie kosztorysu. Stawka „od” nie daje pełnej wyceny. U każdego sprzedawcy liczymy osobną dostawę. Brakuje też 105 cen Bricomarché. Bezpłatny odbiór w punkcie nie określa ceny produktu ani wysyłki do domu.

```sh
node scripts/designer-taps.mjs baterie.json sprawdzone-zdjecia.json
```

Pierwszy plik zawiera pełną tablicę `TapCard`, drugi mapuje potwierdzone adresy kart na adresy zdjęć. Import sprawdza sklep, SKU, pola liczbowe i adresy zdjęć. Wysokość całkowita i zasięg są niezależne, podane w milimetrach. Testy porównują też adresy, jednostki i ceny z ofertami w dziale kuchennym.

**Aktualizacja z odczytów sklepowych**

```sh
node scripts/designer-merkury.mjs odczyt 387 katalog.sqlite --delivery kody.json
node scripts/designer-kitchen-cards.mjs odczyt zdjecia.json castorama.json wynik
node scripts/designer-taps.mjs wynik/kitchen.json wynik/images.json
node scripts/designer-tap-offers.mjs wynik/observations.json --preview
node scripts/designer-tap-offers.mjs leroy.json --preview
```

W pierwszym poleceniu dopasuj limit do liczby wskazanych kodów. Plik `zdjecia.json` mapuje SKU Merkury Market na zweryfikowane adresy zdjęć. W `castorama.json` użyj tablicy odczytów głównej oferty z nazwą i sprzedawcą lub pustej tablicy. Sprawdź odrzucone karty w `wynik/excluded.json`. Format odczytów Leroy Merlin pokazuje `scripts/designer-kitchen-cards.test.mjs`. Po weryfikacji powtórz dwa ostatnie polecenia bez `--preview` i zatwierdź oba pliki katalogu razem. Aktualizacja wymaga uruchomienia skryptów.

### Zestawy łazienkowe

Dane z 2027-01-01 obejmują 72 zestawy stojące i 107 wiszących. Wszystkie 179 adresów zdjęć zwróciło obraz podczas weryfikacji. W tej grupie jest 31 ofert z jednostką „kpl.” oraz 105 ofert z potwierdzonym brakiem baterii.

| Sklep i przykładowa karta | Zestawy | Pełne wymiary | Z ceną |
| --- | ---: | ---: | ---: |
| [Merkury Market · Bel 60](https://www.merkurymarket.pl/produkt/szafka-z-umywalka-bel-60-cm-dab-zloty,236349.html) | 107 | 107 | 107 |
| [Leroy Merlin · Udine](https://www.leroymerlin.pl/produkty/szafka-z-umywalka-udine-w-kolorze-kaszmir-70108154.html) | 39 | 11 | 39 |
| [Castorama · Cersanit Canta](https://www.castorama.pl/szafka-z-umywalka-cersanit-canta-80-cm-biala/5901771099758_CAPL.prd) | 18 | 18 | 16 |
| [Bricomarché · Iga 60](https://www.bricomarche.pl/zestaw-szafka-z-umywalka-iga-60-cm-biala) | 15 | 15 | 11 |
| Łącznie | 179 | 151 | 173 |

Polecenie `node scripts/designer-merkury.mjs karty-umywalek 109 index.sqlite --vanities` wybiera zestawy bez luster i słupków. Zweryfikuj skład, typ, obrys i jednostkę oferty. Z 109 kart Merkury Market włączono 107. Boston 231601 zastępuje wcześniejszy model zwykłej szafki. Przekaż sprawdzone rekordy z adresami źródeł i zdjęć przez `node scripts/designer-models.mjs katalog-wykończeń zestawy.json`.

W 28 kartach Leroy Merlin pola szerokości i głębokości dotyczą misy. Znacznik `basinDimensions` wymusza wprowadzenie wysokości zestawu. W [Venus 50](https://www.bricomarche.pl/szafka-z-umywalka-venus-50-cm) szerokość misy i szafki się różnią. Karta ma zdjęcie i cenę, ale wymaga ręcznego ustalenia wymiarów. Nie wliczono jej do 179 modeli.

### Źródła wzorów i wykończeń

Stan z 2027-01-02. W katalogu 5 325 wykończeń z obmiarem są też 74 tapety, 89 ofert paneli lamelowych i 7 dekoracyjnych płytek gipsowych. Poniższe liczby dotyczą trzech pozostałych grup.

| Grupa | Dane do wyboru | Luki |
| --- | --- | --- |
| 943 farby | 942 matowe i jedna półmatowa | Kolor może zawierać nazwę materiału. Farba zachowuje jednolite tło. |
| 457 paneli | 453 ze sklasyfikowanym wzorem, w tym 38 betonowych i 3 kamienne | Dla 437 brakuje potwierdzenia wykończenia. Sam wzór drewna nie przesądza o połysku. |
| 3 761 płytek | 3 708 w głównych grupach wykończenia, 27 z matem i połyskiem, 8 z innym opisem sklepu | 18 bez rozpoznanego wykończenia. Dla 1 049 brak jednego z sześciu wzorów, m.in. dla patchworku i lastryka. |

Uzupełnienie obejmuje 56 kart z osobnymi źródłami w `designer-finish-evidence.ts`. W tym 31 z Castoramy, po 11 z Leroy Merlin i Bricomarché oraz 3 z Merkury Market. Przykładowe karty to [półmat Jeger](https://www.leroymerlin.pl/produkty/farba-jeger-extra-white-paint-bialy-10-l-82164716.html), [mat Dulux](https://www.bricomarche.pl/farba-dulux-idealny-sufit-9-l), [Camilia z efektem marmuru](https://www.castorama.pl/glazura-camilia-arte-30-8-x-60-8-cm-white-1-12-m2/5900199163058_CAPL.prd) i [panel Bradford](https://www.merkurymarket.pl/produkt/panel-podlogowy-fornirowany-dab-bradford-8-5mm-veneer-parquet-aqua-o273,107661.html). Dla zidentyfikowanej serii [Śnieżka Barwy Natury](https://www.sniezka.pl/produkt/sniezka-barwy-natury/160-gorska-sciezka) wykorzystujemy dane producenta. W pozostałych przypadkach korzystamy z opisów w katalogu, w tym określenia „Głęboki Mat” w nazwach Q-Cover.

Po sprawdzeniu karty uruchom `node scripts/designer-finish-evidence.mjs obserwacje.json`. Każdy element tablicy musi zawierać `sourceUrl`, `sku`, `store`, `fetchedAt` (data ISO) oraz `finish` lub `look`. Import sprawdza adres, kod i datę. Przy zmianie nazwy, wariantu lub formatu zweryfikuj kartę ponownie. Uzupełnienie pomijamy, gdy źródłowa karta jest nowsza. Cena, opakowanie i dopuszczenie do łazienki pochodzą z dotychczasowych danych.

W `FinishProduct` pola `look` i `surface` zachowują dotychczasowe wartości dla renderera. `gladka` i `inna` są wartościami zastępczymi. `surfaceDetail` rozróżnia m.in. półmat i lappato w grupie `satyna`. Mozaika zachowuje zasady obliczeń dla arkuszy. Schemat zapisu projektu się nie zmienił.

### Ceny płytek i dostępność

Gdy brakuje ceny płytki, na karcie wybranego materiału możesz zobaczyć **Ten sam EAN**. Dotknij ceny drugiego sklepu, aby sprawdzić liczbę opakowań i koszt dla swojego pokoju. Aplikacja sprawdza kod, format, jednostkę sprzedaży, metraż paczki i liczbę sztuk. Cena należy wyłącznie do wskazanego sprzedawcy. Przed zakupem sprawdź odcień i partię.

**Znajdź zamiennik z ceną** pokazuje do trzech propozycji ze zdjęciem. Wybór uwzględnia przeznaczenie, wilgotność pomieszczenia, kolor i wykończenie. Najpierw porównasz ten sam format. Opcja **Inne wymiary** pozwala zmienić rozmiar. Sprawdź wtedy układ i docinki. Mozaiki porównujemy wyłącznie z mozaikami. Dopiero **Zastosuj** zmienia projekt. Możesz cofnąć zmianę.

- **Bez dostawy** pokazuje koszt dokupienia pełnych opakowań z zapasem. Widok uwzględnia paczki przeznaczone już na inne powierzchnie w tym pokoju. Jeśli wystarczą, koszt dodatkowy wyniesie 0 zł.
- **Z dostawą** wykorzystuje zapisany kod pocztowy. Gdy kod obejmuje kilka stref, wybierz miejscowość. Zobaczysz osobno koszt płytek z wysyłką oraz koszt całego pokoju po zmianie. Wspólna wysyłka może obniżyć koszt, jeśli zakupy u danego sprzedawcy przekroczą próg bezpłatnej dostawy.
- **Szczegóły koszyka** pokazują sprzedawców, brakujące ceny i niewycenione dostawy. Jeśli znamy wszystkie koszty, wskazujemy najtańszy z pokazanych wariantów pokoju. Gdy brakuje kwot, oznaczamy niepełne sumy jako częściowe. Wtedy w pierwszej kolejności zobaczysz płytki z wycenioną wysyłką. Koszyk kilku wnętrz znajdziesz w **Zakupach z pokoi**.

#### Płytki z tym samym kodem w dwóch sklepach

Weryfikacja z 2027-01-02 objęła sześć par kart. W tabeli podano ceny za pełne opakowanie w Castoramie i różnicę od 2027-01-01. Karty Bricomarché służą do potwierdzenia kodu i wymiarów. Aplikacja pokazuje również różnicę dla potrzebnej liczby paczek. Pomija ją po wpisaniu własnej ceny.

| Płytka | EAN w Bricomarché | Castorama | Zmiana | Dane paczki i format |
| --- | --- | ---: | ---: | --- |
| London Gold Black | [5901750727344](https://www.bricomarche.pl/gres-szkliwiony-london-gold-black-60-x-60-cm-8-5-mm-rektyfikowany-egen) | [155,52 zł](https://www.castorama.pl/gres-mrozoodporny-london-egen-60-x-60-cm-gold-black-carving-1-44-m2/5901750727344_CAPL.prd) | +12,99 zł | zgodne |
| Marton Gris | [5901750723216](https://www.bricomarche.pl/gres-szkliwiony-marton-gris-60-x-60-cm-egen) | [141,09 zł](https://www.castorama.pl/gres-mrozoodporny-szkliwiony-marton-egen-60-x-60-cm-gris-lapatto-1-44-m2/5901750723216_CAPL.prd) | +11,52 zł | zgodne |
| Morenci Light Grey | [5901771027775](https://www.bricomarche.pl/gres-szkliwiony-morenci-light-grey-matt-29-8-x-59-8-cm-g1-cersanit) | [81,23 zł](https://www.castorama.pl/gres-morenci-cersanit-29-8-x-59-8-cm-jasnoszary-1-25-m2/5901771027775_CAPL.prd) | bez zmian | zgodne |
| Ornamento Natural / Royal | [5901503226292](https://www.bricomarche.pl/gres-szkliwiony-ornamento-natural-60-x-60-cm-gat-1) | [143,96 zł](https://www.castorama.pl/gres-mrozoodporny-szkliwiony-royal-60-x-60-cm-natural-1-8-m2/5901503226292_CAPL.prd) | bez zmian | zgodne |
| Sigurd Wood Honey | [5901503230862](https://www.bricomarche.pl/gres-szkliwiony-rektyfikowany-sigurd-wood-honey-30-x-120-cm) | [169,92 zł](https://www.castorama.pl/gres-mrozoodporny-szkliwiony-sigurd-29-5-x-119-5-cm-wood-honey-1-44-m2/5901503230862_CAPL.prd) | bez zmian | różne wymiary |
| Snow White | [5903943500512](https://www.bricomarche.pl/plytka-scienna-biala-rektyfikowana-snow-white-polysk-30-x-60-cm) | [138,56 zł](https://www.castorama.pl/glazura-30-x-60-cm-biala-blyszczaca-1-8-m2/5903943500512_CAPL.prd) | bez zmian | zgodne |

W przypadku Sigurd jeden sklep podaje 30 × 120 cm, drugi 29,5 × 119,5 cm. Tych ofert nie łączymy. Podobna nazwa również nie wystarcza do dopasowania, np. przy Toronto Super Black.

Jeśli w starszym projekcie użyto wycofanej płytki, zachowujemy jej wymiary, obmiar i cenę wpisaną przez użytkownika. Przy pozycji w zakupach pojawia się informacja o wycofaniu. Wróć do **Materiałów** i wybierz nową płytkę albo odhacz pozycję w zakupach, jeśli produkt został już kupiony. Do tego czasu kwota pozostaje częściowa, również dla odbioru własnego. Skopiowana lista pomija link do niedostępnej oferty.

Dnia 2027-01-01 uzupełniono 12 cen z Leroy Merlin i 9 z Castoramy. Dla każdej oferty sprawdzono kod produktu, główny wariant karty, metraż paczki i liczbę sztuk. Sklep i faktyczny sprzedawca mogą się różnić. Wspólne zakupy rozdzielają przesyłki partnerów HISATU i NEXTERIO. Cztery pozycje Castoramy mają wyłącznie sprzedaż stacjonarną. Dwie wycofane oferty zachowują wymiary i adres zdjęcia dla wcześniejszych projektów.

Bez ceny pozostaje 149 płytek z importów. Dla 137 kart Bricomarché brakuje zweryfikowanej kwoty, dla siedmiu kart niejednoznaczna jest jednostka sprzedaży, a dla pięciu cena za metr nie zgadza się z metrażem i kwotą za paczkę. Nie należy przenosić ceny z sąsiedniego wariantu.

Weryfikacja z 2027-01-02 objęła 12 niejednoznacznych kart. Przez 30 dni dane są widoczne jako wskazówki. Bez potwierdzenia nie trafiają do kosztów. Dla sześciu dekorów można przeliczyć cenę sztuki, a przy [Cotton White](https://www.leroymerlin.pl/produkty/glazura-cotton-white-20x60-cm-artens-82667279.html) konieczna jest cena całego opakowania. W przypadku [Voltor](https://www.castorama.pl/gres-mrozoodporny-szkliwiony-voltor-goodhome-33-x-33-cm-beige-1-415-m2/5036581058395_CAPL.prd) tytuł zawiera 1,415 m², a tabela 1,41 m². Obmiar nadal używa tabeli. Testy `QA_TILE_PRICE=pack`, `shop` i `piece` obejmują zmianę ceny, filtry, zapis, koszyk i cofnięcie.

Źródła i kwoty są w `artifacts/mobile/data/designer-tile-offers.ts`. Po zmianie danych uruchom `pnpm test` w aplikacji mobilnej oraz `scripts/designer-smoke.cjs` z `QA_TILE_OFFERS=1`. Sprawdź sprzedawcę, jednostkę, liczbę opakowań i koszt po ponownym otwarciu projektu.

### Kontrola wzorów płytek

W pliku `artifacts/mobile/data/designer-tile-photos.ts` każdy wpis podaje źródło, identyfikator i adres główny zdjęcia. Zmiana adresu wyłącza automatyczny kadr. Opcjonalne współrzędne oznaczają środek i szerokość detalu w ułamkach obrazu przed obrotem. Przy podmianie karty sprawdź oba kierunki układania i białe marginesy. Projekt przechowuje tylko ustawienia użytkownika. Zdjęcia pozostają na serwerach sklepów.

Uruchom testy aplikacji w katalogu mobilnym przez `pnpm test` oraz `pnpm run typecheck`. Dla testów przeglądarki ustaw `QA_TILE_PHOTO=1` w skrypcie `scripts/designer-smoke.cjs`. Powtórz z dodatkową zmienną `QA_TILE_GALLERY=1`, aby obejrzeć m.in. kadry z galerii, awers próbki cementowej i sprzedaż mozaiki na sztuki.

### Import kart grzejników

Pełny indeks v11 jest bazą do weryfikacji. Pliki robocze przechowuj poza repozytorium. Do odczytu w Merkury Market przygotuj listę identyfikatorów w JSON. Dla pozostałych sieci podaj tablice obiektów z polami `store`, `sku`, `url`, `lines` oraz adresem zdjęcia `image`, gdy brakuje go w indeksie. Wiersze muszą dotyczyć bieżącej oferty oraz jej tabeli parametrów. Przykłady zawiera `scripts/designer-radiators.test.mjs`.

```powershell
node scripts/designer-merkury.mjs mk-radiators32 610 catalog-20270101-v11.sqlite --delivery radiatorIds32.json
node scripts/designer-radiators.mjs catalog-20270101-v11.sqlite mk-radiators32 2027-01-01 artifacts/mobile/data/designer-radiators.ts heat-ca.json heat-lm.json heat-lx.json heat-br.json
node --test scripts/designer-radiators.test.mjs
```

Użyj daty odpowiadającej odczytowi. Sprawdź liczbę kart każdej sieci przed podmianą w aplikacji. W stalowych panelach Merkury Market długość potwierdzona nazwą określa szerokość na ścianie. Karty o sprzecznych wymiarach lub niejednoznacznych cenach nie trafiają do dopasowania. Scenariusz `QA_HEAT=1` sprawdza m.in. wybór okna, zmianę filtrów, konflikt, oba podglądy 3D, koszt po ponownym otwarciu oraz karty czterech sieci.

### Import łóżek, materacy i stelaży

Odczyt danych z 2027-01-01 obejmuje 481 kart Merkury Market, wybrane strony Leroy Merlin i 118 wybranych ofert Castoramy. Dla Merkury Market narzędzie korzysta z lokalnej kopii indeksu. Do Leroy Merlin potrzebny jest JSON z parami numeru artykułu i tablicy wierszy odczytanych z karty. Plik Castoramy zawiera sprawdzone obiekty `BedModel`, `BedPart`, `BedManual` lub wejście do `readCastorama` z adresem oferty, adresem zdjęcia i wierszami karty. Do ponownego odczytu dostaw przygotuj `deliveryIds31.json` z tablicą numerów SKU Merkury Market. Odpowiednie próbki formatów odczytu zawiera `scripts/designer-bedroom.test.mjs`.

```powershell
node scripts/designer-merkury.mjs mk-beds30 480 catalog-20270101-v10.sqlite --beds
node scripts/designer-merkury.mjs mk-beds30 1 catalog-20270101-v10.sqlite --beds 123887
node scripts/designer-merkury.mjs mk-delivery31 418 catalog-20270101-v10.sqlite --delivery deliveryIds31.json
node scripts/designer-bedroom.mjs catalog-20270101-v10.sqlite mk-beds30 lmWithSupports30.json caBedroom31.json 2027-01-01 artifacts/mobile/data/designer-bedroom.ts mk-delivery31
node --test scripts/designer-bedroom.test.mjs scripts/designer-transport.test.mjs
```

Przy nowym odczycie użyj daty i źródeł z tego odczytu. Skrypt odrzuca m.in. niezgodność numeru, nazw i wymiarów, a dane o stelażu obejmują wymiar nominalny i fizyczny. Test `QA_BEDROOM=1` obejmuje wymiary ramy, kompletację, zmianę stelaża, zapis, ponowne otwarcie i przeniesienie materaca z zakupów. Dodaj `QA_BED_QUOTE=1`, aby sprawdzić sortowanie, wybór i zapis gotowych zestawów. Wariant `QA_BEDROOM=1` z `QA_BED_DELIVERY=1` porównuje sprzedawców, próg i stawkę transportu, edycję ceny oraz zapamiętanie strefy po ponownym otwarciu listy.

### Import farb na sufit

Plik wejściowy JSON zawiera dzień odczytu `day`, karty z indeksu `cards`, odczyty wzornika po kodzie `swatches`, obserwacje ze sklepu po SKU `readings` i osobno sprawdzone oferty innych serii `extra`. Importer wymaga zgodności identyfikatora, nazwy, sprzedawcy, pojemności i liczby warstw. Przy spornym odczycie kwoty zostawia brak ceny. URL każdej oferty znajduje się w wygenerowanym pliku.

```powershell
node scripts/designer-ceilings.mjs ceiling29.json artifacts/mobile/data/designer-ceiling-paints.ts
node --test scripts/designer-ceilings.test.mjs
```

Scenariusz `QA_CEILING=1` sprawdza wybór puszek, zapis, ponowne otwarcie salonu, wspólne zużycie ze ścianami i przeniesienie pozycji z zakupów. Dodatkowe `QA_WET_CEILING=1` sprawdza filtrowanie w łazience.

### Import fototapet i rolek

Plik wejściowy jest tablicą kart z polami `store`, `sku`, `url`, `image`, `name`, `age` (wiek odczytu strony) i `info` (wiersze oferty i parametrów). Po obejrzeniu zdjęcia wpisz adres wzoru w `patternUrl`. Jeśli wybierasz inne ujęcie, potwierdź je na tej samej stronie i przekaż również listę `gallery`. Przechowuj plik wejściowy poza repozytorium. Użyj daty faktycznego odczytu.

```powershell
node --experimental-strip-types scripts/designer-murals.mjs mural-reviewed27.json 2027-01-01 artifacts/mobile/data/designer-murals.ts
node --experimental-strip-types --test scripts/designer-murals.test.mjs
```

Skrypt wymaga zgodności identyfikatora, nazwy, adresu, sprzedawcy i jednostki sprzedaży. Wartość liczbowa trafia do katalogu tylko przy zgodnej kwocie w nagłówku i przy zamówieniu. Rozbieżne wymiary oraz rolki bez potwierdzonego zerowego pasowania pozostają do sprawdzenia. W aplikacji obrazy są pobierane z serwera sklepu, bez dołączania ich do pakietu.

### Import dywanów

Użyj pełnej kopii SQLite v10. Pliki pośrednie trzymaj poza repozytorium. Pierwsze polecenie czyta strony publicznej kategorii z przerwami, wznawia zapis z katalogu i zatrzymuje się po odmowie. Do nowego odczytu wybierz nowy katalog.

```powershell
node scripts/designer-rug-pages.mjs mk-rug26
node --experimental-strip-types scripts/designer-rugs.mjs catalog-20270101-v10.sqlite mk-rug26 rug-full26.json 2027-01-01 artifacts/mobile/data/designer-rugs.json
node --experimental-strip-types --test scripts/designer-rugs.test.mjs
```

Dodatkowy plik `rug-full26.json` zawiera tablicę zapisów publicznych kart pozostałych sieci. Pola `store`, `sku`, `name`, `url` i opcjonalne `image` identyfikują kartę. `info` to tekst z podziałem na wiersze z nagłówkiem produktu, ceną, sprzedawcą i tabelą danych. `age` podaje wiek odczytu względem daty przekazanej do importera, np. `today`, `yesterday` albo `3 days ago`. Import pomija cenę starszą niż siedem dni oraz bez daty obserwacji. Nie przechowuj materiałów źródłowych w paczce aplikacji.

### Baterie i wyposażenie łazienki z Merkury Market

- `scripts/designer-merkury.mjs` z opcją `--bath-fixtures` pobiera parametry kart z indeksu. W katalogu wejściowym przechowuj tylko rekordy danego przebiegu, poza repozytorium. `node --no-warnings scripts/designer-mk-bath.mjs baza.sqlite folder modele.json RRRR-MM-DD` tworzy raport z brakami, oddzielnym wykazem brodzików i wynikami do zakupów. Zweryfikuj różnice. Parametr `--publish` zapisuje lokalne pliki brodzików i kart ręcznych po kontroli kompletności. Następnie uruchom `node --experimental-strip-types scripts/designer-models.mjs pusty-folder --replace-bath modele.json`. Pozostałe sklepy zachowują swoje dane.
- `node --experimental-strip-types scripts/designer-bath-taps.mjs baza.sqlite zdjecia.json RRRR-MM-DD baterie1.json baterie2.json` przyjmuje obserwacje ze sprzedawcą, kodem, ceną, tabelą i datą. Sprawdza zgodność z indeksem, rodzaj baterii, czas obserwacji ceny, jednostkę, domenę zdjęcia i dostępność oferty. Kody zdjęć Castoramy i Bricomarché przechowuj w pliku z mapą SKU do zweryfikowanego zdjęcia. Brak danych nie uprawnia do szacowania ceny ani wymiarów.
- Testy importu są w `scripts/designer-mk-bath.test.mjs` i `scripts/designer-bath-taps.test.mjs`. Uruchom je przez Node z opcjami `--experimental-strip-types --test`. Sprawdź także cenę zapisaną na planie po ponownym uruchomieniu, tryb podglądu i kosztorys.

### Import zestawów prysznicowych

1. Zapisz obserwacje jako tablicę JSON z nazwą, adresem karty, kodem produktu, polami technicznymi, cenami i datami. Mapa zweryfikowanych zdjęć przypisuje adresy do kodów. Format pojedynczego odczytu i przypadki odrzucenia zawiera `scripts/designer-bath.test.mjs`.
2. Uruchom `node scripts/designer-bath.mjs bath24.json bathphotos24.json bathmodels24.json 2027-01-01` na kompletnym zbiorze. Powstaje katalog brodzików i plik wejściowy dla modeli. Ceny z ostatnich siedmiu dni wymagają jednostki sztuki i właściwego sprzedawcy lub potwierdzenia oferty online. Data odczytu pozostaje przy cenie.
3. Uruchom `node --experimental-strip-types scripts/designer-models.mjs bath24-source --replace-bath bathmodels24.json`. Używaj `--replace-bath` tylko z pełnym zestawem obserwacji kabin i wanien. Ta opcja usuwa z modeli wcześniejsze wpisy tej grupy, które nie przeszły kolejnej weryfikacji. Katalog źródłowy musi zawierać także wcześniejsze dane innych mebli. Wymiary wanny dotyczą obrysu całego produktu. Głębokość misy nie wyznacza dłuższego boku.
4. Surowe obserwacje są poza repozytorium. Wersjonowane pliki wynikowe zawierają źródła i działają bez ponownego importu. Po zmianie sprawdź ponownie liczniki, ceny i brak powtórzeń adresów.

### Wyposażenie łazienki

`node scripts/designer-furniture.mjs index.sqlite mirror-cards 126 --bathroom` pobiera karty z Merkury Market. Zapis z 2027-01-01 zawiera 126 luster, 24 szafki lustrzane i 40 kompaktów. Sprawdź, czy podano wymiary całego produktu. Odrzuć przeliczniki centymetrowe dla zamówień na wymiar, np. 155289, a także wymiary samego opakowania.

`node scripts/designer-models.mjs mirror-cards mir-alt.json` przetwarza obserwacje i dodatkowe dane z trzech sklepów. Dołączono 29 odczytów Bricomarché, 26 Leroy Merlin i 20 Castoramy. Wymiary lub ceny części produktów pozostały nieznane. Odświeżane rekordy i pozycje z istniejącego katalogu nie są niezależnymi produktami.

### Parametry materiałów i wyposażenia

2027-01-01 zapytania HEAD potwierdziły odpowiedź ze zdjęciem dla wszystkich 1 023 wcześniejszych adresów zdjęć wyposażenia i 265 sprawdzonych kart łazienkowych. Te zbiory częściowo się pokrywają. Sklepy mogą zmieniać te adresy. Obejrzenie przykładów w interfejsie uzupełnia kontrolę dostępności.

Dla nowych obserwacji Castoramy i Leroy Merlin przekaż plik JSON jako kolejny argument `designer-finishes.mjs`. Pola `shop, sku, url, name, image, date` identyfikują kartę i dzień odczytu. Pola `w, h, count, pack, use, area, room, wet` opisują szerokość i długość w cm, liczbę płytek, metraż paczki i deklaracje sklepu. `priceM` i `pricePack` dotyczą tej samej oferty w PLN. Flaga `requireWetProof: true` wymusza sprawdzenie przeznaczenia do łazienki i pomija sprzeczne ceny. Przy braku potwierdzenia pozostaw pole puste. Nie ustalaj danych na podstawie samego adresu.

Jeżeli w karcie Leroy Merlin widnieje metraż paczki i obie zgodne ceny, ale liczba sztuk nie jest podana, przekaż `count: null`, `cartonAreaOnly: true` i `requireWetProof: true`. Odchylenie metrażu od pełnej wielokrotności pola płytki nie może przekraczać 0,5% ani 0,01 m². Wynik kontroli nie uzupełnia liczby sztuk w ofercie. Brak danych o zastosowaniu w łazience wyklucza taką sugestię.

Używaj nowych katalogów obserwacji poza repozytorium. Skrypty pomijają już odczytane karty. Ostatni argument liczbowy ogranicza liczbę odczytów płytek lub pozycji na rodzaj wyposażenia. Import kart Merkury Market wymaga dostępu do publicznych stron sklepu. Po odmowie dostępu nie kontynuuj odczytów.

```powershell
node scripts/designer-merkury.mjs $env:TILES 10
node scripts/designer-finishes.mjs $env:TILES
node scripts/designer-merkury.mjs $env:SURFACES 650 $env:INDEX
node scripts/designer-surfaces.mjs $env:SURFACES
node scripts/designer-furniture.mjs $env:INDEX $env:MODELS 4
node scripts/designer-furniture.mjs $env:INDEX $env:MODELS 16 --living
node scripts/designer-models.mjs $env:MODELS
node scripts/designer-furniture.mjs $env:INDEX $env:ADJUSTABLE 34 --adjustable $env:MODELS
node scripts/designer-models.mjs $env:ADJUSTABLE
node scripts/designer-merkury.mjs $env:FITTINGS 415 $env:INDEX --fixtures
node scripts/designer-models.mjs $env:FITTINGS
```

Generatory zachowują poprzednie rekordy z plików `designer-finishes.ts`, `designer-surfaces.ts` i `designer-models.ts`. Użyj różnych katalogów `TILES`, `SURFACES` i `MODELS`. Każdy odczyt ma adres źródła, datę, identyfikator sklepu i walutę. Opcjonalne kolejne ścieżki po katalogu obserwacji przyjmują tablice JSON z danymi z kart pozostałych sklepów. Pola opisują funkcje `add` w generatorach. Przed aktualizacją sprawdź liczbę pominiętych pozycji, stare karty i spójność jednostek. Nie formatuj wygenerowanych tablic automatycznie, bo generator czyta po jednym rekordzie na linię.

### Drzwi i okna z kart sklepów

`node scripts/designer-openings.mjs openings-lcb.json openings-mk.json` przetwarza tablice odczytów z kart produktów o strukturze `OpeningProduct`. Dołącz obok każdego pliku mapę `checked-<nazwa pliku>` z wynikiem kontroli odnośnika do zdjęcia według adresu karty (`ok` przy potwierdzonym obrazie). Dane wejściowe pozostają poza repozytorium. Parametry i źródła są zachowane w `artifacts/mobile/data/designer-openings.ts`. Import wymaga poprawnych identyfikatorów, źródeł i wymiarów produktu w mm. Minimalny otwór pochodzi z osobnej pozycji specyfikacji. Wykryte sprzeczności cen z tego samego dnia lub powtórzone modele przerywają import. Odczyt z 2027-01-01 zawiera 112 kart Castoramy, 127 Leroy Merlin, 276 Merkury Market i 17 Bricomarché. Dla 15 kart Bricomarché cena pozostaje nieznana.

## Konfiguracja i testy

### Uzupełnianie cen baterii w Castoramie

Do sprawdzania cen baterii służy `node scripts/designer-cast-tap-prices.mjs obserwacje.json --preview`. Wymagane są SKU, dokładny adres, data oraz wiersze głównej oferty od nazwy do nagłówka szczegółów. Zdjęcie musi pochodzić z tej samej karty i zawierać kod produktu. Po weryfikacji pomiń opcję podglądu. Przykłady zawiera `scripts/designer-cast-tap-prices.test.mjs`.

### Uzupełnianie cen i dostaw baterii z Merkury Market i Leroy Merlin

Uruchom `node scripts/designer-tap-offers.mjs obserwacje.json --preview`. Wzory pól dla poszczególnych sklepów są w `scripts/designer-tap-offers.test.mjs`. Z głównej oferty odczytaj identyfikator, adres, tytuł, datę, jednostkę, cenę i dostępność. Dla Merkury Market porównaj cenę z sumą przy przycisku koszyka i odczytaj stawkę krajową dla jednej sztuki. W Leroy Merlin przed listą wariantów sprawdź cenę, a w sekcji zakupu potwierdź sprzedawcę i dostawę do domu. Po sprawdzeniu podglądu zapisz dane bez opcji `--preview`.

W 847 kartach potwierdzono wymiary i masę pojedynczego opakowania. Pole `parcel` wymaga pełnego adresu, SKU i pięciu kolejnych wierszy z sekcji opakowań. Zapisuj tylko dane dla jednej sztuki w jednym opakowaniu. Wymiary montażowe nie służą do obliczeń transportu. Na podstawie [cennika Merkury Market](https://www.merkurymarket.pl/koszty-dostawy/) program sprawdza, czy wszystkie opakowania mieszczą się w jednym rzędzie w kartonie 140 × 60 × 60 cm o masie do 19 kg. Uwzględnia obrót pudełek. Brak wymiarów, sprzeczne dane, przekroczenie limitu albo domieszka innych produktów wykluczają ten szacunek. Nadal możliwy jest transport lokalny zgodnie z cennikiem.

Weryfikacja obejmuje `node --test scripts/designer-tap-offers.test.mjs`, testy mobilne i scenariusze `QA_MIXER=1 QA_MIXER_SHIP=1` oraz `QA_MIXER=1 QA_MIXER_BASKET=1` w `scripts/designer-smoke.cjs`. Stawki z kart i terminy realizacji wygasają po 30 dniach. Wycena wymaga również aktualnego cennika transportu.

Do kolejnego odczytu baterii Merkury Market można wykorzystać istniejący indeks. Plik `kody.json` zawiera tablicę tekstowych SKU, np. `["3790","155673"]`. Użyj nowego folderu na każdą kontrolę. Skrypt nie nadpisuje starszych obserwacji.

```sh
node scripts/designer-merkury.mjs odczyt 2 katalog.sqlite --delivery kody.json
node scripts/designer-tap-offers.mjs odczyt --preview
```

W trybie `--delivery` skrypt sprawdza główną ofertę, dostępność, minimalną liczbę sztuk, kuriera i opakowanie. Odbiór w punkcie nie zastępuje dostawy do domu. Przejrzyj brakujące lub niespójne dane przed ponownym importem. Odczyt jest uruchamiany osobno od aplikacji.

### Dostawy materiałów i porównanie próbek

#### Jak porównać czarne płytki z dostawą?

1. Otwórz **Materiały** w projekcie łazienki. Wybierz podłogę albo ściany, wpisz „czarna płytka”, włącz **Z dostawą** i podaj swój kod pocztowy. Jeśli pod kodem jest kilka stref, wybierz miejscowość.
2. Porównaj kwoty za całe opakowania z zapasem. Dla płytek z wycenioną dostawą widzisz koszt osobnego zamówienia. W **Zakupach** sprawdź, ile zapłacisz za wspólne zamówienie do wszystkich wybranych pomieszczeń.
3. Odhacz to, co już masz. Aplikacja przeliczy dostawę pozostałych pozycji. Jeśli nie zna stawki dla nowego zestawu, pokaże sumę częściową.

Przykłady z 2027-01-02 dla łazienki 2,6 × 2,2 × 2,6 m z domyślnymi otworami. Dla kodów 00-002 i 30-001 udało się policzyć 24 ze 156 wyników na podłogę i 34 ze 130 na ściany. Poniższe ceny dotyczą wyłącznie płytek, bez kleju, wniesienia i montażu.

| Wybór | Płytki | Z dostawą 00-002 | Z dostawą 30-001 |
| --- | ---: | ---: | ---: |
| 5 opak. [Vertigo Black](https://www.merkurymarket.pl/produkt/gres-patchwork-vertigo-black-29-829-8,69448.html) | 478,14 zł | 597,14 zł | 523,14 zł |
| 5 opak. [Solace Black](https://www.merkurymarket.pl/produkt/gres-solace-black-high-glossy-rekt-6060,151995.html) | 784,80 zł | 903,80 zł | 829,80 zł |
| 5 opak. Solace i 17 opak. [Maxigen](https://www.merkurymarket.pl/produkt/gres-maxigen-black-high-glossy-rekt-6060,108329.html) | 2985,55 zł | 3104,55 zł | 2985,55 zł |

**Skąd różnica jednego grosza?** Pięć opakowań Vertigo pokrywa 6,65 m². Sklep mnoży 6,65 m² przez 71,90 zł/m² i zaokrągla całą pozycję do 478,14 zł. Mnożenie wyświetlanej ceny opakowania 95,63 zł przez pięć dałoby 478,15 zł. Własną cenę aplikacja liczy za opakowanie.

**Kiedy warto dokupić paczkę?** Dla podłogi 9 × 5,9 m potrzeba 41 opakowań Solace z zapasem. Przy kodzie 00-002 jedno zamówienie kosztowało 6684,36 zł. Dwa mniejsze z osobnymi dostawami kosztowały 6673,36 zł. Za 42 opakowania z bezpłatną dostawą sklep podał 6592,32 zł, czyli o 81,04 zł mniej. To podpowiedź. W projekcie zostaje 41 opakowań.

#### Źródła i ograniczenia

Dla 34 produktów sprawdzono 338 wycen w [koszyku Merkury Market](https://www.merkurymarket.pl/koszyk/) przy płatności przelewem tradycyjnym. Wśród nich 39 obejmuje dwa różne modele. Aplikacja porównuje kuriera krajowego z [transportem lokalnym](https://www.merkurymarket.pl/koszty-dostawy/). Kurier wymaga zgodności produktów, liczby opakowań, metrażu i kwot. Własna cena wyłącza tę wycenę. Poza sprawdzonymi zestawami pozostaje wycena lokalna, o ile obejmuje daną strefę. Dane tracą ważność po 30 dniach. Przed zakupem sprawdź aktualną cenę i dostępność.

Polecenie `node scripts/designer-tile-delivery.mjs obserwacje.json --preview` sprawdza dane z kart i sumy z koszyka. Format jest w `scripts/designer-tile-delivery.test.mjs`. Do testu interfejsu ustaw `QA_FINISH_DELIVERY=1` i wybierz jeden wariant. `QA_TILE_CHECKOUT=1` sprawdza zamówienie do łazienki, `QA_TILE_SPARE=1` dużą podłogę, a `QA_TILE_GOODS=1` kosztorys i samodzielny wybór liczby paczek.

Na 124 odrębnych kartach Leroy Merlin potwierdzono stawki początkowe dostawy do domu. Wśród nich 63 dotyczą partnerów, w tym 23 wcześniej bez oznaczenia sprzedawcy. Dla 13 możliwa jest bezpłatna wysyłka. Przykładami są [Mexen Blaze](https://www.leroymerlin.pl/produkty/mexen-blaze-nero-gres-szkliwiony-rekt-g1-plytka-podlogowo-scienna-120-x-60-cm-carving-tl420-120-060-01-97094202.html) z dostawą od 119,99 zł i [Georgia Black](https://www.leroymerlin.pl/produkty/gres-szkliwiony-georgia-black-high-glossy-60x120-keros-92719971.html) z możliwą dostawą bez opłaty. Kwota zależy od [warunków konkretnego zamówienia](https://www.leroymerlin.pl/pomoc/w-trakcie-zakupow/). Stawki „od” wygasają po 30 dniach i nigdy nie trafiają do sumy ani do rankingu z dostawą.

Importer `node scripts/designer-lm-delivery.mjs obserwacje.json --preview` wymaga tablicy kart z adresem, SKU, tytułem, datą i wierszami głównej oferty. Przykład zawiera `scripts/designer-lm-delivery.test.mjs`. Usuń opcję podglądu po weryfikacji. W `scripts/designer-smoke.cjs` ustaw `QA_FINISH_DELIVERY=1`. Dodatkowe warianty to `QA_FINISH_WALL=1` i `QA_FINISH_PARTNER=1`.

### Wycena wyposażenia z dostawą

Odczyt z 2027-01-01 UTC objął kolejne 464 produkty Merkury Market. Wśród nich było 296 kabin, 90 szaf, 32 sofy, 16 stołów, 16 komód i 14 łóżek. [Cennik dostawy](https://www.merkurymarket.pl/koszty-dostawy/) porównano z konkretnymi ofertami.

- Dla 449 kart potwierdzono transport regionalny i krajowy za sztukę. Stawka wyniosła 99 zł dla 406 kart, m.in. [kabiny Beta2](https://www.merkurymarket.pl/produkt/kabina-kwadratowa-beta2-90x90195-black,207703.html), oraz 169 zł dla 43 kart, m.in. [kanapy Dello](https://www.merkurymarket.pl/produkt/kanapa-dello-maya-01-bezowy,237287.html). W Zamościu stawkę miejską dodatkowo potwierdzono dla trzech modeli z tej partii. Dla pozostałych stosujemy dostępną wycenę krajową.
- Dla 15 kabin, m.in. [Bravo](https://www.merkurymarket.pl/produkt/kabina-prysznicowa-bravo-100x80x195-black,186661.html), sklep pokazał 119 zł za dostawę jednej sztuki. Koszt zależy od wagi przesyłki. Przy większej liczbie sztuk lub innych produktach w zamówieniu kwota pozostaje do potwierdzenia. Wniesienie i pobranie są poza wyceną.

Zapisz karty poleceniem `node scripts/designer-merkury.mjs KATALOG LIMIT BAZA --delivery IDENTYFIKATORY.json`. Plik JSON zawiera tablicę numerów produktów jako tekst. Sprawdź `node scripts/designer-fixture-delivery.mjs KATALOG --preview`. Porównaj pominięte pozycje, daty i ceny z katalogiem. Po weryfikacji uruchom polecenie bez `--preview`.

Uruchom `node --test scripts/designer-fixture-delivery.test.mjs scripts/designer-bedroom.test.mjs`, testy aplikacji oraz `scripts/designer-smoke.cjs` z `QA_MODEL_DELIVERY=1`. Scenariusz sprawdza sortowanie, brak stawki, kod z dwiema strefami, zmianę ceny, ponowne otwarcie projektu oraz dostawę w zakupach.

### Układ pomieszczeń i zamienniki

Uruchom `scripts/designer-smoke.cjs` z `QA_DINING=l-kitchen` lub `QA_DINING=functional-bath`, żeby sprawdzić rzuty, widoki 3D i ponowne otwarcie projektów. Testy `dining-clearance.test.ts` dodatkowo sprawdzają wszystkie cztery aranżacje oraz przypadki z zastawionymi drzwiami i krzesłami.

Scenariusze `QA_WITHDRAWN=1` z `QA_REPLACEMENTS=ean`, `cart` lub `mosaic` sprawdzają wyszukiwanie po kodzie, zmianę ceny paczki, koszt po ponownym otwarciu, wspólną dostawę i zamianę mozaiki. W teście z 2027-01-02 dla kuchni 3,2 × 2,2 m i kodu 30-001 spośród 149 płytek bez ceny 144 miały zamiennik w tym samym formacie, w tym 125 z wyceną wysyłki. Po dopuszczeniu innych rozmiarów 146 miało co najmniej jedną opcję z dostawą. Dla trzech mozaik koszt wysyłki pozostał do potwierdzenia. Wynik zależy od pomieszczenia, strefy i ważności cennika.

Dodaj do `QA_WITHDRAWN=1` zmienną `QA_REPLACEMENTS` z wartością `alvaro` (wycofana płytka), `black` (brak ceny w Bricomarché), `hex` (brak tego samego formatu) lub `shared` (pas ściany i podłoga). Pierwsze trzy scenariusze sprawdzają powiększenie zdjęcia, anulowanie, zastosowanie, cofnięcie, ponowienie i odtworzenie pokoju. Ostatni sprawdza wykorzystanie zapasu i pozostawienie innych ścian bez zmian.

W kontroli z 2027-01-02 sprawdzono 149 płytek bez ceny i dwie wycofane. Każde dozwolone użycie na podłodze i ścianie liczono osobno. W kuchni znaleziono ten sam format w 265 z 272 przypadków, w łazience w 193 z 200. W obu pomieszczeniach siedem przypadków wymagało wyboru innego formatu. To wyniki dla zapisanych kart produktów, bez potwierdzenia zapasu w konkretnej placówce.

Scenariusz `QA_WITHDRAWN=1` sprawdza odzyskanie projektu z wycofaną płytką w świeżym profilu testowym. Weryfikuje zachowanie materiału, ostrzeżenia przy dostawie i odbiorze oraz usunięcie ostrzeżenia po odhaczeniu produktu.

Scenariusz `QA_ITEM_GESTURE=1` w `scripts/designer-smoke.cjs` sprawdza przeciąganie sofy za etykietę, cofnięcie, ponowienie i zapis. Na szerokościach do 480 px używa symulacji dotyku i przycisków, na większych myszy i skrótów. Pozycję porównuje względem obrysu pokoju, bo komunikaty o kolizjach zmieniają wielkość podglądu.

`QA_ORDERS=1` uruchamia test dwóch pokoi. Obejmuje wspólne paczki, wieloznaczny kod, koszt dostawy, odbiór, uzupełnianie cen, kopiowanie, odhaczanie, ponowne otwarcie i wejście z koszyka remontu. Test cen strefowych dotyczy okresu ważności cennika.

Oddzielny katalog `FITTINGS` zawiera obserwacje wyposażenia. Generator zachowuje także wcześniejsze dane z `designer-partial-models.ts`. Karta z trzema potwierdzonymi wymiarami zastępuje częściową o tym samym adresie. Opcjonalny argument po `$env:FITTINGS` to plik JSON z kolejnymi obserwacjami innych sklepów.

`QA_SAMPLES=1` sprawdza porównanie czterech rzeczywistych ofert w łazience, zmianę próbki, brak ceny, widok od góry, ściany z oknem i drzwiami, przeładowanie i kosztorys po zastosowaniu wybranej płytki.

`QA_FIT=1` uruchamia w `scripts/designer-smoke.cjs` scenariusz salonu. Test wymaga dostępu do serwera i aktualnych kart. Sprawdza granice filtra w centymetrach, regulowany fotel, zdjęcie, rozkładany stół, zachowanie ręcznych zmian przy opóźnionej odpowiedzi oraz natychmiastowe przeładowanie strony po dodaniu drugiego mebla.

Ustawienie `QA_FURNITURE=1` dla testu przeglądarkowego włącza scenariusz kuchni. Obejmuje filtry, odmowę umieszczenia zbyt dużej szafki, dwie warstwy na tej samej ścianie, trwałość po odświeżeniu, zakupy, uzupełnianie parametrów, adres Bricomarché, modele z Castoramy i Leroy Merlin oraz kolejność wymiarów w wyniku online.

- Produkcyjne API udostępnia v12. Wczytuje uzupełnienia do bazy `REMONT_DESIGNER_DB=/data/remont-designer-20270101-v10.sqlite`. Bez zmiennej środowiskowej używa wersjonowanego pliku `/data/remont-designer-20270101-v1.sqlite` na wolumenie Railway. Uruchom proces ponownie po podmianie wersji. Brak indeksu oznacza HTTP 503 i przejście klienta do bazy lokalnej.
- Produkcja korzysta z istniejącej ścieżki `/api/remont/designer/products`. Klient przesyła znormalizowane słowa `terms`, opcjonalny identyfikator sklepu `store` i kursor `after`. Parametr `EXPO_PUBLIC_DESIGNER_URL` może wskazywać pełny adres tego zasobu. Dla lokalnej wersji web Metro przy ustawionym `REMONT_DESIGNER_DB` udostępnia odpowiednik pod `/api/designer/products`.
- W okresie przejściowym, gdy forma słowa zmieniła się od utworzenia indeksu, klient pyta o obie pisownie, łączy wyniki po numerze wiersza i przesuwa kursor za ostatnią wyświetloną kartę. W ten sposób zapytanie „panele winylowe” nadal znajduje odmianę zapisaną w starszym indeksie.
- Wspólny backend PrzetargAI używa tego samego modułu zapytań w `backend/src/services/remont-designer.cjs` i odczytu danych w `remont-product-facts.cjs`. Zapytanie `?store=merkurymarket&facts=151995` działa wyłącznie dla SKU pochodzącego z indeksu. Serwer ustala adres samodzielnie. Przy przebudowie całego modułu `remont-pricing.cjs` zachowaj jedną rejestrację trasy.
- W `artifacts/mobile` uruchom `pnpm run typecheck` i `pnpm test`. Osobne testy API i skrypt `designer-verify.mjs` sprawdzają wyszukiwanie, stronicowanie i brak danych.
- Scenariusz `QA_ONLINE=1` sprawdza typy, stronicowanie, filtrowanie, awarię jednej sieci i ponowienie zapytania, ilość i zapis zakupów. Korzysta z działającego indeksu.
- Scenariusz `QA_INSTALL=1` sprawdza poprawność własnego zużycia kleju, wybór opakowań w dwóch sklepach, dodawanie i oznaczenie posiadanego narzędzia, zapis, ponowne otwarcie i obliczenia w wydruku.
- `QA_MURAL=1` sprawdza ofertę, docinki i otwory, podgląd zdjęcia, zmianę ściany, cenę własną, zapis i ponowne otwarcie, przerwę w połączeniu, podpowiedzi i osobnego sprzedawcę.
- `QA_RUG=1` sprawdza wybór rozmiaru, cenę własną, rzut i 3D, zapis, utratę sieci, ponowienie zapytania i oddzielną grupę ofert bez wskazanego sprzedawcy.
- `QA_MIXER=1` sprawdza przeniesienie baterii, oś ścienną, własny pomiar i cenę, zbliżenie oraz odczyt po zapisie. `QA_MK_BATH=1` przechodzi od karty do zakupów, sprawdza obrys wanny, brodzik z różnymi danymi, zmianę zestawu, propozycję układu i wydruk.
- Scenariusz `QA_TRAY=1` sprawdza przeniesienie brodzika z zakupów na plan, ręczne ustalenie strefy walk-in, wysokość nad podłogą, zamianę wanny, kosztorys po odświeżeniu, wydruk i kabinę półokrągłą z brodzikiem w zestawie.
- Scenariusz `QA_TRANSFER=1` sprawdza produkty z czterech sieci, przejście z zakupów na plan, przeliczenie kartonów, stawkę za m² z etykiety, zmianę jednostki na rolki, ograniczenia zastosowania, cofnięcie, ponowne otwarcie i zapis modelu kabiny. Wymiary rolki i stawki wpisywane z etykiety w teście są danymi przykładowymi.
- Scenariusz `QA_BR_TILES=1` sprawdza przeniesienie płytek ze sklepu na pojedynczą ścianę i podłogę, dwa formaty w tej samej ofercie, brak ceny, ponowną edycję i wydruk.
- Scenariusz `QA_TAPS=1` sprawdza cztery sklepy, wysokość, zasięg, zmianę szafki, zestaw ze zlewem, zapis, koszyk, podgląd 2D i 3D oraz wydruk.
- Scenariusz `QA_SINK=1` sprawdza wybór szafek pod zlew, głębokość blatu, podparcie ociekacza, zmianę sklepu, obie drogi wyboru modelu, ponowne otwarcie projektu i wydruk. Z `QA_SINK_SINGLE=1` sprawdza też brak podparcia obok pojedynczej szafki.
- Scenariusz `QA_SINK=1` z `QA_SINK_DELIVERY=1` porównuje zlew i zestaw z szafkami dla 30-001 oraz 00-002. Sprawdza wspólną i oddzielną dostawę, brak wyceny przy BW6020, wyposażenie zestawu, zmianę ceny za sztukę i komplet oraz zapis własnej ceny po ponownym otwarciu.
- Scenariusz `QA_TAPS=1` z `QA_TAPS_BASKET=1` sprawdza zamówienie Valorous ze zlewem Pico 2 i osobną wysyłką baterii Kongo. Dla 00-002 szacunek to **1 417,99 zł**. Scenariusz sprawdza też listę produktów i ich ilości.
- Scenariusz `QA_ROW=1` z `QA_ROW_RETAIL=1` sprawdza skład zestawu, darmową dostawę partnera, nieznaną stawkę, własną cenę, zmianę kolejności, zapis i usunięcie ceny.
- Scenariusz `QA_ROW=1` z `QA_ROW_TOPS=1` sprawdza cztery sklepy, obmiar, podział blatu, kody dostawy, różnicę przy zamianie, zapis, ponowne otwarcie, wydruk i odhaczenie produktu.
- Scenariusz `QA_ROW=1` z `QA_ROW_HARDWARE=1` porównuje zakup osobno, z szafkami, z dostawą lokalną oraz po zmianie liczby sztuk w zapisanym pokoju.
- Scenariusz `QA_ROW=1` z `QA_ROW_STORES=1` sprawdza wymiary, cenę i liczbę opakowań Castoramy, wyszukiwanie Bricomarché po EAN, nieznaną dostawę i zapis ceny.
- Scenariusz `QA_ROW=1` z `QA_ROW_HANDLES=1` obejmuje dobór uchwytów do dziewięciu frontów, wielopaki, zmianę sklepu, kod produktu, nieprawidłowy rozstaw i ponowne otwarcie.
- Scenariusz `QA_ROW=1` z `QA_ROW_DELIVERY=1` porównuje zamówienia Langen i Valorous, zmienia kod, wyszukuje zamiennik po kodzie 7327940 i po ponownym otwarciu sprawdza cenę rzędu i zapamiętany kod.
- Scenariusz `QA_ROW=1` sprawdza zastąpienie przykładowej zabudowy, zmianę długości, zamianę za szerokiej szafki, przestawienie elementów, kolizję z oknem, widok 3D, ponowną edycję, wydruk, dodanie szafki Bricomarché bez ceny oraz zachowanie własnej ceny po ponownym zapisie.
- Scenariusz `QA_FINISH_PROPERTIES=1` sprawdza filtrowanie czarnej płytki, liczniki, porównanie próbek, powrót z pustej listy, dobór paneli, mat i półmat oraz ponowne otwarcie projektu.
- Scenariusz `QA_TILE_SIZE=1` sprawdza zamianę jednostek i kolejności boków, wybór i usunięcie formatu, wymiar z karty, filtr dokładny, brak wyników oraz zapis wybranej płytki.
- Scenariusz `QA_TILE_SAVINGS=1` sprawdza tańsze wykończenia, współdzielone opakowania, brak tańszych propozycji po zawężeniu wyników, kwotę po zmianie, przywrócenie danych oraz kartę bez ceny. Uruchom też `node --test scripts/designer-lm-review.test.mjs`.
- Scenariusz `QA_MK_TILES=1` sprawdza kod z etykiety, różne jednostki sprzedaży, konflikt metrażu, podpowiedź pola, odświeżanie ceny, ponowne otwarcie pokoju i koszyk z przesyłkami od dwóch sprzedawców.
- Scenariusz `QA_MOSAIC=1` sprawdza mozaikę sprzedawaną na sztuki, niezgodne dane, dostępność stacjonarną i niepotwierdzoną, podpowiedzi z nazwy, przeliczenie z ceny za m², zużycie fugi z etykiety, odtworzenie pokoju, wydruk i oznaczenie zakupu w sklepie stacjonarnym.
- Scenariusz `QA_ELECTRIC=1` sprawdza gniazdko i włącznik, wyszukiwanie po polsku, kolizję z drzwiami i drugim punktem, zmianę położenia, przełączanie punktów, widok 3D, koszt po ponownym otwarciu oraz wydruk.
- Scenariusz `QA_BASIN=1` sprawdza ofertę każdego sklepu, brak wysokości, misę na blacie, szafkę wiszącą i stojącą, kolizję z wanną, przeniesienie przy ograniczonym dostępie do WC, edycję, zapis, ponowne otwarcie i wydruk kosztorysu.
- Scenariusz `QA_MOUNT=1` sprawdza zamianę kolejności wymiarów, wykrycie okna i sufitu, wyrównanie nad umywalką, podgląd 3D, zmianę wysokości po wstawieniu, kosztorys po ponownym otwarciu, wydruk i cienki dywan.
- Scenariusz `QA_LAMPS=1` sprawdza parametry plafonu, odległość od podłogi, wieczorny podgląd, stan przełącznika po odczycie pokoju i cenę na liście zakupów.
- Scenariusz `QA_OPENINGS=1` w `scripts/designer-smoke.cjs` sprawdza wybór z czterech sieci, filtry, zbyt mały otwór, kolizję mebli, zmianę kierunku, zapis, wymianę drzwi i usunięcie okna, zakupy oraz wydruk.
- Scenariusz `QA_CUTS=1` w `scripts/designer-smoke.cjs` sprawdza ofertę 79347809, anulowanie, obrót, fugę, podświetlanie docinek, okno, pas płytek, wydruk, odtworzenie i ostrzeżenie po zmianie wymiaru pokoju.
- Scenariusz `QA_SECTIONS=1` sprawdza działy, EAN, sortowanie, ilość z walidacją i podsumowaniem, pracę po utracie sieci, zmianę sklepu dla dwóch sztuk i powtórne wczytanie projektu.
- Scenariusz `QA_BROWSE=1` dla `scripts/designer-smoke.cjs` sprawdza działy, filtr cen, cztery sklepy online, nawigację, utratę połączenia i ponowienie zapytania. Następnie stosuje Calacata Gold z Bricomarché, wyszukuje czarną płytkę bez sieci, zamienia wannę na kabinę GoodHome Beloya i po ponownym otwarciu sprawdza cenę modelu w wyposażeniu. Opcja `QA_ZONES=1` obejmuje odjęcie części okna od pasa płytek, wycenę farby, wydruk i przywrócenie po zapisie.
- Test przeglądarkowy wymaga Playwright w środowisku testowym oraz lokalnej wersji aplikacji. Przykładowe wywołanie z repozytorium to `node scripts/designer-smoke.cjs http://127.0.0.1:8099/designer G:/Projekty/QA-remont 390 844`. Opcjonalne `QA_BROWSER` wskazuje Chrome, a `QA_CHECK_TOOL_PRICE=1` sprawdza ofertę narzędzia, cenę paczki płytek oraz odczyt wymiarów i ceny kabiny w sieci. Test celowo symuluje też awarię katalogu. Zmienna `QA_SURFACES=1` uruchamia drugi scenariusz z salonem, zamianą dodatkowego zakupu na obmiar, panelami, farbą, tapetami, walidacją i produktami Bricomarché z listy lokalnej. Parametry i cena testowego wpisu ręcznego służą wyłącznie do sprawdzenia formularza.
- Na telefonie **Światło i kadr** rozwija opcje sceny. Otwarty panel edycji zajmuje miejsce planu 2D w trybie podwójnym. Dotknięcie **Oba** przywraca pełny widok planu i bryły.
