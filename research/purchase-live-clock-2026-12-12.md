# Aktualna ważność wyceny — 2026-12-12

W podpisanym Androidzie 1.3.0 (20) świeża, niepełna odpowiedź koszyka potrafiła od razu pokazać „Wycena wygasła”. Surowa odpowiedź produkcyjnego API i funkcja purchaseSummary zwracały poprawnie partial. Problem odtworzono dopiero na rzeczywistym kodzie po produkcyjnej transformacji Expo/Babel z supportsReactCompiler: true: React Compiler zapamiętywał Date.now() pomiędzy renderami. Nowy observedAt był przez to późniejszy od zegara zatrzymanego na poprzednim renderze. Błąd znikał dopiero po kolejnym tyknięciu stanu zegara (15 s).

PurchaseOverview i ProjectPurchaseSummary mają lokalną dyrektywę use no memo. Pozostawiono kontrolę przyszłych dat, wygaśnięcia, braków i sum bez zmian. Kompilator nadal działa w pozostałej aplikacji. Usunięcie lokalnego obejścia wymaga przejścia testu kompilowanego kodu.

Źródło rozwiązania: https://react.dev/reference/react-compiler/directives/use-no-memo

Test scripts/test-purchase-clock-compiler.cjs używa produkcyjnego presetu Expo Android/Hermes, rzeczywistych komponentów i funkcji podsumowania. Bez uruchamiania efektów/timera renderuje pusty stan, nową wycenę niepełną i kompletną, przejście terminu ważności pomiędzy tyknięciami oraz przyszły nieprawidłowy observedAt. Przed poprawką 0/2, po zmianie 2/2. Testy mobile 695/695, typy bibliotek i mobile PASS. Kwoty testowe są syntetyczne, nie stanowią dowodu ceny sklepu.

Przygotowano wersję 1.3.0 Android21/iOS20 oraz dwa natywne scenariusze z ręcznie dodaną pozycją bez oferty. Scenariusze sprawdzają czytelny stan niepełnego koszyka bez zależności od konkretnego sklepu. Nie zastępują deterministycznego testu czasu pierwszego renderowania. Buildy, pełna akceptacja Android/iOS i ocena rzeczywistych ekranów są jeszcze do wykonania. Nie publikować informacji o sprawdzeniu nowego builda przed ich ukończeniem.
