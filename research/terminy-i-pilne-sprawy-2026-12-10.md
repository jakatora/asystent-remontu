# Terminy i pilne sprawy w panelu remontu

Podsumowanie zbiera zaległości i daty na najbliższe siedem dni: pozostałe płatności, zadania z blokadami, dostawy, usterki do odbioru i zwroty niewykorzystanych materiałów. Cztery pierwsze pozycje są widoczne od razu; resztę można rozwinąć. Kliknięcie prowadzi do właściwej pozycji, a w trybie do odczytu do jej listy.

Kwota przypomnienia to rzeczywista zapisana kwota minus wpłaty, w całkowitych groszach. Archiwizacja nie ukrywa nieopłaconego zobowiązania. Planowane i anulowane wydatki nie są zaległymi płatnościami. Zakończenie albo rozliczenie usuwa przypomnienie. Nie zakładamy prawa do zwrotu ani potwierdzonej dostawy: używamy wyłącznie dat z panelu. Brak daty nie jest zastępowany datą domyślną.

Daty liczone kalendarzowo w Europe/Warsaw, również na granicy zmiany czasu. Otwarty panel odświeża dzień i blokady czasowe co minutę oraz po powrocie do aplikacji.

## Weryfikacja

- 685 testów aplikacji PASS, bez pominięć, w tym 10 scenariuszy przypomnień; TypeScript i zachowanie 682 identyfikatorów PASS.
- Rzeczywisty eksport Expo web: pusty stan, import syntetycznego remontu, sześć przypomnień, rozwijanie listy, przejście do wydatku, dopłata 100,00 zł i rozliczenie, zniknięcie przypomnienia także po przeładowaniu, otwarcie pozycji archiwalnej.
- Obejrzano wygląd 1280×720, 390×844 i 320×740: długie nazwy, rozwinięta lista i formularz wydatku. Motyw aplikacji jest jasny. To kontrola przeglądarki, nie fizycznego telefonu.
- 260/260 adresów istniejących zdjęć katalogowych zwróciło obraz. Nie oznacza to fotografii każdego produktu ani aktualności jego ceny.

Zmiana nie modyfikuje schematu danych ani backendu. Przygotowane wcześniej binaria sklepowe 1.3.0 nie zawierają tej poprawki; wymagany jest kolejny build przed publikacją tej funkcji na Androidzie/iOS. Artefakty kontroli i status wdrożenia WWW: `G:/Projekty/asystent-remontu-terminy-20261210`.
