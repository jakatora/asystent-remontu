# Czytelne kwoty i brak fałszywego zera — 2026-12-12

Status: implementacja i regresja gotowe, odbiór natywny/wizualny oczekuje.
Nie wdrożono; nie zmieniono zamrożonych źródeł Android21 ani Android22.

Na rzeczywistym ekranie `17-wizard-saved-project.png` iOS20 koszt referencyjny
jest zapisany jako `507.84 PLN`, podczas gdy potwierdzone ceny sklepów używają
`507,84 zł`. Starszy wspólny formatter dodatkowo zamieniał NaN i nieskończoność
na tekst zerowego kosztu. To potwierdzony błąd funkcji; nie stwierdzono, że
konkretny użytkownik zapisał taki nieprawidłowy koszt w projekcie.

`formatCurrency` przyjmuje wyłącznie skończoną liczbę; brak lub błędna kwota
daje „—”, świadome zero pozostaje `0,00 zł`. Formatowanie Intl jest zgodne
z formatowaniem groszy w porównaniu sklepów. Wszystkie istniejące widoki używające
wspólnego formattera oraz udostępniana lista przekazują aktualny język.
Referencyjne stawki materiałów i robocizny korzystają z tej samej funkcji.
Nie zmieniono obliczeń, zapisanych kwot, zaokrąglania silnika ani cenników.

Polski jest jedynym językiem udostępnionym obecnie w ustawieniach aplikacji.
Obsługę EN w formatterze utrzymano i sprawdzono jednostkowo, bez odblokowywania
ukrytego języka lub deklarowania testu angielskiego interfejsu na telefonie.

Przed zmianą formattera cztery z pięciu nowych testów zawiodły, jeden kontrolny
test obliczeń przeszedł. Po zmianie wszystkie pięć przeszło; dodano również
kontrolę języka i braku kwoty w rzeczywistym helperze udostępnianej listy.
Pełna regresja mobile706/706, zero pominiętych; typy bibliotek i mobile PASS,
66identyfikatorów prac bez zmian. Dowody w
`G:/Projekty/asystent-remontu-live-clock-release-20261212/price-format-*.log`.

Money Path Review: zmiana dotyczy prezentacji wartości, bez płatności, zwrotów,
webhooków, dostępu do kont i obliczania należności. Nieprawidłowa wartość nie
może wyglądać jak darmowy zakup. Testy importują produkcyjne funkcje. Do zamknięcia
pozostaje nowy natywny build i obejrzenie tekstów, zakresów cen i kart referencyjnych.

Do osobnego odbioru przygotowano Android23/iOS22. Scenariusz tworzenia projektu
sprawdzi polski format kosztu, zakresu kosztorysu i stawek jednostkowych oraz
zapisze ekrany47–50. Suma kosztorysu ma etykietę nad kwotą, żeby zakres cen
nie konkurował z nią o szerokość. Wiersze cen materiałów i robocizny mają
ograniczoną szerokość kolumn i mogą się zawijać. Te układy wymagają obejrzenia.
Numery buildów21/20i22/21 oraz ich źródła pozostają niezmienione.
Angielski formatter pozostaje testowany jednostkowo; w UI dostępny jest tylkoPL.
