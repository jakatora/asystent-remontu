# Ustawienia remontu: kopia i równoległa edycja

## Potwierdzone problemy

1. Po przywróceniu kopii panel zawierał nowe dane, ale formularz ustawień zachowywał starą nazwę, limit, rezerwę i projekty. Kolejny zapis mógł cofnąć wartości z kopii.
2. Formularz nie pamiętał rewizji, z której pochodził. Po odświeżeniu panelu zapisywał stare pola z aktualną rewizją, omijając ochronę przed konfliktem. Rzeczywisty test dwóch okien odtworzył utratę rezerwy 850 zł i zastąpienie jej zerem.

## Poprawka

- Formularz przechowuje identyfikator remontu, rewizję i obraz ustawień z chwili rozpoczęcia edycji.
- Zapis przekazuje tę rewizję do istniejącej kontroli SQLite/API. Odświeżenie danych nie zmienia podstawy edycji formularza.
- Jeżeli zmieniono ustawienia, formularz zachowuje wpisane pola, pokazuje aktualny limit i rezerwę oraz wstrzymuje zapis. Wczytanie aktualnych danych jest jawną akcją.
- Jeżeli zmieniły się tylko inne pozycje, użytkownik może zachować wpisane ustawienia i kontynuować na nowej rewizji.
- Przywrócenie kopii od razu aktualizuje formularz na podstawie faktycznie zapisanej wersji.
- Nieaktualny komunikat „Zapisano zmiany” znika przy edycji i konflikcie.

## Weryfikacja

692 testy PASS/0skip, TypeScript PASS, 682 identyfikatory zachowane. Siedem nowych scenariuszy obejmuje rzeczywistą SQLite, konflikt po odświeżeniu i przed nim, kopię z projektami i kwotami, zachowanie innych pozycji, inną tożsamość remontu, grosze i niedostępny projekt.

W rzeczywistym eksporcie Expo web sprawdzono: przywrócenie limitu 25 432,10 zł i rezerwy 1234,56 zł, natychmiastowy zapis bez cofnięcia wartości, konflikt dwóch kart przy limicie 30 000 zł i rezerwie 850/900/950 zł, zachowanie niezapisanego szkicu, świadome wczytanie aktualnych danych oraz zachowanie szkicu po zakończeniu zadania w drugiej karcie. Komunikaty konfliktu obejrzano przy 1280×720 i 390×844.

Testy dotyczą przeglądarki i SQLite. Zmiana wykorzystuje ten sam numer rewizji w istniejącym API, ale nie jest to nowy test na fizycznym telefonie ani pełny test dwóch kont w chmurze. Gotowe wcześniej APK15/IPA14 nie zawierają poprawki. Artefakty: `G:/Projekty/asystent-remontu-ustawienia-20261210`.
