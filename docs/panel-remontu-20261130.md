# Panel remontu — zakres zaakceptowany 2026-11-30

Użytkownik zlecił wdrożenie wszystkich ośmiu propozycji. Zachowujemy istniejące projekty, identyfikatory prac, wyceny sklepów i migracje 001–014. Nowe dane mają własny wersjonowany format. Brak danych nie oznacza zera ani potwierdzenia technicznego.

## Kolejność i odbiór

Stan 2026-12-02: wszystkie osiem modułów poniżej ma implementację. Backend i prawdziwe Firebase/OCR są wdrożone. Przeszło 673 testów funkcji aplikacji, kontrola typów mobile/API, regresje starych identyfikatorów oraz test HTTP ról i konfliktów. Produkcyjny test trzech kont potwierdził uprawnienia, brak podwójnego wydatku, OCR, zgłaszanie, blokowanie i chronioną moderację. Poniższe pola oznaczają końcowy odbiór wydania, dlatego pozostają otwarte do testów natywnych i publikacji. Kontrola wyglądu eksportowanego pliku HTML nie została potwierdzona; pobranie i zawartość zostały sprawdzone.

- [ ] Budżet rzeczywisty: wydatki, zobowiązania i prognoza bez podwójnego liczenia; zdjęcie paragonu → OCR → jawna korekta/zatwierdzenie; brak automatycznego księgowania rozpoznanego tekstu.
- [ ] Plan dnia: zadania połączone z projektami, terminy i zależności, jawne blokady, czas schnięcia z opisem źródła i warunków; odrzucanie cykli.
- [ ] Zakupy na termin: stan zamówienia, wymagany termin, potwierdzenie dostępności/dostawy, opłaty transport/wniesienie, ostrzeżenia o brakujących i wygasłych danych; integracja z istniejącym koszykiem.
- [ ] Zgodność materiałów: reguły z dokumentacją producenta, identyfikacja zastosowania i ograniczeń; wyniki zgodne/niezgodne/wymaga sprawdzenia; brak automatycznego zatwierdzania nieznanego zestawu.
- [ ] Wspólny remont: prawdziwe konta, synchronizacja, zaproszenia, role egzekwowane na serwerze, wersjonowanie i ochrona konfliktów; dodatkowe prace z kwotą/terminem i akceptacją właściciela.
- [ ] Odbiór i usterki: checklisty etapów, zdjęcia, odpowiedzialny, termin, status, eksport raportu; brak deklaracji, że fotografia potwierdza bezpieczeństwo instalacji.
- [ ] Nadwyżki i dokumenty: ilości i jednostki, zużycie w innym pomieszczeniu, warunki/termin zwrotu konkretnego zakupu, paragon/gwarancja/model/kolor; przypomnienia w panelu.
- [ ] Oferty ekip: wspólny zakres, pozycje wliczone/wyłączone/nieznane, kwoty i warunki, porównanie tylko kompletnego zakresu; własne ekipy użytkownika.
- [ ] Kontrola typów, regresje budżetu/terminów/zgodności/uprawnień, realne dwa konta i HTTP, OCR na obrazie testowym, rzeczywiste UI mobilne i desktopowe, kopia/odtworzenie i ponowne otwarcie.
- [ ] Wdrożenie zweryfikowanego WWW/API; mobilne buildy i akceptacja przed publikacją. Zmiany sposobu przetwarzania danych uwzględnione w polityce prywatności i deklaracjach sklepów.

## Zasady danych

Kwoty PLN w całkowitych groszach. Edytowalne dane z walidacją i historią; archiwizacja zamiast nieodwracalnego kasowania rozliczeń. Paragon wymaga zatwierdzenia; kwoty sklepów zachowują własny czas i źródło. Zadania i dokumenty lokalne działają bez konta; udostępnienie wymaga świadomego wyboru i uwierzytelnienia. Sekrety i tokeny nie trafiają do repo ani eksportu projektu. Współdzielony backend Railway pozostaje w użyciu, bez nowego serwera.
