# Pełna kontrola testów API

## Potwierdzony problem

Polecenie `node scripts/test-api.cjs` wyszukiwało testy tylko w
`artifacts/api-server/test`. Pomijało 39 plików w `artifacts/api-server/src`,
obejmujących m.in. kompletne koszyki, odświeżanie produktów, okres ważności
wycen, awarie połączeń oraz podpisany transport między usługami.
Wcześniejszy wynik 549/549 nie obejmował tych 39 plików. Oddzielny test
26 scenariuszy Elmas z poprzedniej zmiany również nie stanowił pełnej kontroli.

Runner obejmuje teraz oba katalogi, wypisuje liczbę wybranych plików i usuwa
powtórzenia argumentów. Nadal używa oddzielnego procesu na plik i co najwyżej
czterech równocześnie. Nie przyjmuje plików spoza tych katalogów ani plików
innych niż `.test.ts`.

## Ujawnione błędy testów

Pierwsze uruchomienie dodatkowych plików: **188/193**, pięć niepowodzeń.
Scenariusze CT17, Knauf Super Finish i TopBoden Optima odtwarzały historyczne
odpowiedzi przy bieżącej dacie. Produkcyjny kod prawidłowo odrzucał wygasłe
ceny. Testy otrzymały lokalny zegar ustawiony na datę zebrania odpowiedzi;
terminów w danych ani reguł produkcyjnych nie zmieniono.

Test rodziny CT17 uwzględnia także nowo dodane oferty Sewera i E-Kowalczyk
jako niedostępne w tym konkretnym odtwarzaniu. Sprawdza dokładne identyfikatory
niepotwierdzonych ofert i dozwolone adresy, zamiast przepuszczać dowolny
adres z danej domeny. Nowy test HTTP potwierdza, że po rzeczywistym terminie
2026-11-15 ceny z tych zapisów nie rozwiązują zapotrzebowania i nie tworzą
pełnej kwoty z dostawą.

Nie zmieniono kodu aplikacji ani usług produkcyjnych. Te poprawki nie wymagają
nowych buildów mobilnych lub wdrożenia backendu. Wynik pełnego uruchomienia
jest zapisany w `G:/Projekty/asystent-remontu-hipper-cables-20261211/all-api-tests.log`:
**743/743**, 159 plików (120 + 39), zero pominiętych i anulowanych, 125 s.
Po uściśleniu typu kontekstu hooka ponownie przeszło 14 scenariuszy trzech
zmienionych plików. Kontrola typów API i mobile, legacy IDs oraz wybór
plików w runnerze przeszły. Test selekcji potwierdził jednokrotne wykonanie
powtórzonej ścieżki oraz odrzucanie zwykłego pliku źródłowego i pliku poza
dozwolonymi katalogami. Dane fixture pozostają niezmienione.

## Odczyty sklepów w tej turze

- ABUD: logi Railway DNS i połączeń dla obu istniejących usług z
  2026-12-11 19:30–19:40 UTC. DNS `www.abud.pl` odpowiada `NOERROR`;
  połączenia TCP do `5.149.162.35:443` pozostają `partial`. Platforma
  nie raportuje `drop_cause`; nie jest to dowód, po której stronie sieci
  dochodzi do zatrzymania. Zachowano wcześniejszy timeout i lokalny HTTP200.
  Nie potwierdzono naprawy ani produkcyjnych cen przewodów.
- HIPPER: bezpośrednia karta przewodu zamiast produktu zwraca stronę
  „Prace administracyjne”. Komunikat potwierdzono też na
  https://hipper.pl/index.html. Sklep informuje o chwilowej niedostępności
  sprzedaży przez swoją stronę; stare wyniki wyszukiwarki nie są aktualną ofertą.
  Nie dodano przewodów na ich podstawie. Zapis HTML i logi sieciowe są
  w powyższym katalogu dowodów.
- BAT: kandydat do dalszego sprawdzenia dla dokładnego EAN 5904617578752:
  https://bat.pl/Przewod-YDYp-3x1.5-50m/777095.
  Niezależne potwierdzenie tożsamości producenta:
  https://media.adeo.com/media/4774947/media.pdf.
  Nie zbadano jeszcze natywnego koszyka i dostawy BAT; źródła nie dodano.

Publikacja Android18/iOS17 i kontrola nowych ofert w interfejsie pozostają
oddzielnymi, nieukończonymi pracami. Trwające ręczne logowanie do Apple
nie zostało jeszcze zakończone zwrotem kontroli nad przeglądarką.
