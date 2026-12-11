# Koszyk: klawiatura i odczytywanie przycisku produktów

## Potwierdzony problem

Na iPhone 14 Plus / iOS 26 klawiatura numeryczna kodu pocztowego pozostawała otwarta podczas przechodzenia do cen i zdjęć. Widać ją w rzeczywistych zrzutach z Codemagic 6b1c7a79195f200098ab0c50. Kolejna próba 6b1c7dd3b382e6c9f01a462f potwierdziła, że zwykłe Maestro hideKeyboard nie potrafi zamknąć tego układu. Zachowano obie porażki; nie zastąpiono ich zielonym wynikiem z samych asercji elementów.

Przycisk produktów w iOS miał ponadto złożoną etykietę dostępności z glifem ikony przed tekstem. Ceny Arsen i BAT oraz poprawne oznaczenie nieznanej dostawy BAT przeszły wcześniejsze kontrole. Ten problem dotyczy obsługi i czytelności widoku.

## Zmiana

- Koszyk zamyka klawiaturę podczas zwykłego przeciągnięcia listy (`keyboardDismissMode="on-drag"`).
- Przycisk otwierający szczegóły porównania usuwa fokus i zamyka klawiaturę przed przewinięciem do szczegółów.
- Przycisk rozwijania produktów otrzymuje jawną, dwujęzyczną etykietę bez ozdobnej ikony, zachowując stan rozwinięcia.
- Nowy pakiet ma numery Android 20 / iOS 19 przy wersji 1.3.0. Zawiera też dziewięć wcześniej zweryfikowanych lokalnych adresów zdjęć, ponieważ bazuje na zintegrowanym źródle katalogu.

Źródła API: https://reactnative.dev/docs/0.81/scrollview#keyboarddismissmode oraz https://reactnative.dev/docs/0.81/keyboard#dismiss. Źródło polecenia testowego: https://docs.maestro.dev/reference/commands-available/presskey.

## Weryfikacja przed publikacją

Natywny scenariusz iOS ma przewinąć listę po wpisaniu kodu, bez sztucznego hideKeyboard. Sprawdza brak widocznego UIKeyboardLayoutStar Preview przy podsumowaniu i fotografii. Po testach należy faktycznie obejrzeć podsumowanie, rozwinięte produkty i ich zdjęcia. Nie zmieniono kalkulacji, ilości, cen, reguł dostawy, migracji ani zależności.

Stan początkowy: poprawka przygotowana, wymagany nowy build i kontrola wyglądu; starszy Android 19 przeszedł testy, ale nie zawiera tej poprawki. Nie uruchamiać podpisanego iOS 18 po supersedowaniu tym kandydatem.
