# Dodatkowy magazyn dla wieszaka ES 60/75 — 2026-12-12

Poprawne wycofanie oferty ES 60/75 z Katowic ujawniło brak porównywania dostępnego towaru z innego magazynu tego samego sklepu. Odczyty natywnych kart w osobnych anonimowych sesjach: Katowice i Sosnowiec bez towaru; Gliwice i Tarnowskie Góry z ceną 1,38 zł/szt. Nie użyto ogólnego JSON-LD sklepu jako dowodu stanu konkretnego oddziału.

Dodano osobną ofertę `sewera-rigips-hanger-es6075-gliwice`, EAN 5905637101074, jedna sztuka, wysyłka z Gliwic (id 3). Dotychczasowy identyfikator i historia Katowic pozostają bez zmian. Osobny identyfikator pozwala zachować różne stany, historię cen i podział dostaw. Nie dodano na tym etapie Tarnowskich Gór bez sprawdzenia ich koszyka.

Źródło: https://sklep.sewera.pl/wieszak-es-6075-prosty-rigips-p13734

Oryginalna karta Gliwic SHA-256 59251aa3e77ec7a5d38c5dc7d53e7b06c093e556376501f5d6942b215a814fef. Fixture zachowuje oryginalny JSON-LD, oznaczenie magazynu i główny element produktu, bez cookies i danych klienta.

Bezpośredni checkout publicznego sklepu 2026-12-12T02:28:31–36Z potwierdził: 1 szt. do 00-001 = 1,38 zł materiałów +19,90 zł dostawy =21,28 zł; 29 szt. do 30-001 =40,02 zł materiałów +38,90 zł dostawy =78,92 zł. To dwa historyczne odczyty konkretnych koszyków, nie stałe taryfy. Nie wysłano zamówienia ani danych klienta. Potwierdzenie wdrożonej usługi i rzeczywistego UI pozostaje osobnym etapem.

Trzy nowe testy obejmują dokładną tożsamość/magazyn, równoległe izolowane sesje tego samego URL oraz HTTP koszyka używające dostępnego oddziału przy wycofaniu Katowic. Ostatni test celowo nie potwierdza dostawy i wymaga best=null. Dwa wcześniejsze testy braku ofert rozszerzono o kontrolowany brak także w nowym oddziale; nie zmieniono kryteriów pełnej kwoty, historii ani ważności.

Dowody robocze: `G:/Projekty/asystent-remontu-live-clock-release-20261212/alternate-sewera-branches.json`, `gliwice-live.json`, `gliwice-targeted-first.log`. Pełna regresja i wdrożenie w toku. Mobile i źródło przygotowywanych buildów Android21/iOS20 nie są zmieniane przez tę poprawkę backendu.
