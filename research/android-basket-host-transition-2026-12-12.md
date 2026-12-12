# Otwarcie katalogu w pustym koszyku — 2026-12-12

Podpisany Android26, pełne QA GitHub Actions 48945116735, 2026-12-12 07:21:44 UTC:
po przycisku „Dodaj produkt do koszyka” natywny proces zakończył się wyjątkiem
`RetryableMountingLayerException: Unable to find viewState for tag 850`.
Nie jest to błąd wyszukiwarki ani brak oferty. Zrzut błędu przedstawia launcher Androida.

Dowód w android-native-logcat.txt: INSERT [850]->[852], UPDATE PADDING [850]
top/right/bottom/left 44 px (16 dp + border), bez poprzedniego CREATE [850].
Odpowiada to przejściu BasketExtrasSection od root View bez stylu (compact)
do root View z obramowaniem i paddingiem. Nowe elementy formularza mają CREATE.
Brak animacji layout/enter/exit w tym poddrzewie aplikacji.

Kandydat naprawy: oddzielne klucze natywnego korzenia compact/section wymuszają
utworzenie nowego drzewa hostów przy zmianie trybu, zamiast konwersji wcześniej
spłaszczonego korzenia. Stan formularza pozostaje w funkcji komponentu.
Brak zmian cen, przechowywania koszyka, zależności i ustawień optymalizatora.

Weryfikacja wymagana: powtarzane otwarcie/anulowanie formularza w pustym koszyku,
następnie rzeczywisty zakupowy flow Arsen/BAT/Gliwice na podpisanym APK,
pełna regresja i wizualna kontrola. Sam build/typecheck nie potwierdza naprawy.

Kontekst upstream (inny reproducer i RN; nie dowód przyczyny w naszej aplikacji):
https://github.com/react/react-native/issues/57690 — problemy montowania przy
zmianach spłaszczonego drzewa. Nie stosujemy globalnego patcha ignorującego wyjątek.

Dowody lokalne: G:/Projekty/asystent-remontu-android-record-fix-proof-20261212/
android-qa-48945116735/work/asystent-remontu/asystent-remontu/android-native-logcat.txt
