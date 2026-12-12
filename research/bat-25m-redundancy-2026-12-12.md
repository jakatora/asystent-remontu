# Dodatkowa oferta AKS 3×2,5 mm² / 25 m — 2026-12-12

Dodano trzecią ofertę dokładnego EAN 5904617578721: BAT SKU777097. Pozostają osobne oferty ABUD i HIPPER; nie zastępujemy innego przekroju ani długości. Karta BAT odczytana 2026-12-12T00:36:11.891Z potwierdziła 199 zł brutto za całą rolkę 25 m, VAT23%, stan jednej rolki i aktywny formularz zakupu z UUID ef1c9f66b2504ebaa099fa0a19e22b18. Cena i zapas są pobierane ponownie, nie zapisane jako stały cennik.

- Sklep: https://bat.pl/Przewod-YDYp-3x2.5-25m/777097
- Tożsamość producenta: https://media.adeo.com/media/4774947/media.pdf — deklaracja015/2025, strona1, kod777097, EAN5904617578721, 25m. Strona obejrzana przy poprzednim etapie krótkich rolek.
- Zdjęcie z tej karty pobrano i obejrzano: https://bat.pl/media/14/34/65/1698409565/Przewod-YDYp-3x2.5-25m-0.webp

Pozostałe 400 źródeł nie zmienia się. Bez zmian UI, lokalnej bazy, zależności i zamrożonych pakietów Android20/iOS19. Dostawa BAT nadal wymaga danych klienta; brak potwierdzonej stawki nie jest zerem i nie daje zwycięskiego pełnego koszyka.

Regresja:764/764 testy API i1080/1080 wspólnego backendu, bez pominięć, typy API/mobile PASS. Test z faktyczną kartą potwierdza wspólne12+13m jako jedną rolkę199zł, odrzucenie26m przekraczających zapas i brak dopasowania przewodu3×1,5. Testy to dowód reguł; aktualne API po wdrożeniu i rzeczywisty ekran są osobnym etapem.

## Pozostałe ustalenia tego etapu

Język English pozostaje świadomie ukryty w LANGUAGES; obie strony App Store już mówią o polskim interfejsie, PLN i polskich sklepach. Odczyt API2026-12-12 potwierdził opis; nie zmieniono metadanych ani nie utworzono fałszywych angielskich obrazów.

Trzy brakujące przewody ABUD mają działające lokalne karty i parser (44,80/416,80/636,90 zł; odczyty00:32UTC), lecz prywatny produkcyjny relay zwrócił retailer_connection_unavailable. Nie przeniesiono lokalnych cen na produkcję ani nie ogłoszono naprawy połączenia. SilverLux odrzucony jako retailer_out_of_stock. Puzik ES60/75/100szt jest niedostępny i ma inny GTIN3894; Sklepdecor taśma50m także niedostępna. Nie dodano tych ofert na podstawie indeksu wyszukiwarki.

Dowody: G:/Projekty/asystent-remontu-keyboard-release-20261212/bat25-*.json, missing-retail-probe.json, abud-relay-probe.json, locale-language-before.json. Aktualna kontrola ma własną gałąź codex/remont-bat-25m-redundancy-20261212; nie nadpisuje wcześniejszych wyników i screenshotów.

## Wdrożenie i rzeczywisty koszyk

Zmiana źródła: `8c750cc47637133d07cf20a0b1e8b257f4f7f00f`. Wspólny backend: `b11762734cf35e4976a32d064d780f36ba6854c0`. Obie gałęzie wysłano do repozytoriów. Railway `971ae691-4ad1-468c-b079-f7652059661d` zakończył wdrożenie statusem SUCCESS. SHA-256 wygenerowanego modułu: `3cb847c15fb6aac5f6a9227f66393697b762d2ff7a63a96087c585b73eddd5af`. Przed wdrożeniem utworzono zaszyfrowany backup `backup-2026-12-12T00-39-18-384Z.db.enc` (99 295 260 B).

Odczyt działającego API z 2026-12-12T00:43:05.417Z potwierdził cenę 199 zł, dokładny EAN, sklep BAT, adres produktu i zdjęcie. Zapotrzebowanie dwóch etapów 12 + 13 m wykorzystuje jedną rolkę 25 m. Zapas wynosi jedną rolkę; 26 m nie otrzymuje kompletnego planu zakupu. Brak stawki transportu daje `needs_delivery_costs`, `customer_details_required` i brak zwycięskiego koszyka, bez dopisania darmowej dostawy. Dwa rzeczywiste odczyty tej oferty miały tę samą cenę: 199 → 199 zł, zmiana 0 zł.

Pokrycie po wdrożeniu: 401 ofert źródłowych, 63 sklepy, 223 z 260 materiałów referencyjnych z potwierdzoną ceną; 37 nadal bez niej. Dodana oferta jest kolejnym sklepem dla istniejącego materiału, więc nie zmniejsza liczby brakujących referencji.

## Kontrola Androida — pierwsza próba

GitHub `48907826428` na niezmienionym podpisanym APK20 zaliczył powitanie, a zatrzymał się na wyszukaniu „Porównaj sklepy”. Obejrzany zrzut awarii pokazywał dodany koszyk i prawidłowe ostrzeżenie o niepotwierdzonej dostawie. Przyczyną był kierunek przewijania w scenariuszu: sekcja sklepów znajduje się poniżej dodatkowych produktów, natomiast formularz kodu pocztowego jest powyżej wyboru sklepu. W QA zmieniono te dwa kierunki. Pakiet aplikacji oraz kod produkcyjny pozostały bez zmian. Archiwum pierwszej próby zachowano: SHA-256 `d35f6434404daa97fc624893a036483cddfd6177c4b77707682e5018f7f0dca6`.

Ponowny scenariusz działa na gałęzi `codex/remont-bat25-native-v2-20261212`, commit `1c08aabcc4b92f483d1b4d0f29f777ed33d55470`, run `48908959700`. Wynik i ocena nowych ekranów są osobnym warunkiem zakończenia kontroli.

## Kontrola Androida — zakończona

GitHub `48908959700` zakończył się SUCCESS: 2/2 scenariusze (powitanie i koszyk BAT), bez pominięć. Sprawdzono dokładnie podpisany APK 1.3.0 (20), SHA-256 `53a4e9ef02f7e13c1d303c6ab04d6720caf9efc3709e1e27dc99306fbe5a39d7`, na emulatorze Android 36 z pamięcią stronicowaną po 16 KB. Archiwum dowodów 2 552 325 B, SHA-256 `810085fb85e9b535939bdfad9067cbc5a4324205a3f058d23b0c6bbfd8d92ade`.

Obejrzano oba rzeczywiste ekrany 1080 × 2400: podsumowanie i rozwiniętą ofertę. Zdjęcie przewodu jest załadowane w planie BAT oraz na karcie produktu. Cena pełnej rolki to 199,00 zł za 25 mb, widoczny zapas to jedno opakowanie z informacją, że nie jest rezerwacją. Podsumowanie wymaga potwierdzonej dostawy; rozwinięcie wyjaśnia, że sam kod pocztowy nie wystarcza do wyceny BAT. Nie pokazuje 0 zł ani pełnego najtańszego koszyka. Tekst, cena i przyciski są czytelne, bez niezamierzonego nakładania elementów.

To test emulatora, nie fizycznego telefonu. Ten etap nie zmienił pakietów mobilnych i nie opublikował nowego wydania w Google Play ani App Store. Cel rozwoju pozostaje aktywny; App Privacy, publikacja przygotowanego weba i domknięcie wydań mobilnych nadal mają własne warunki dostępu.
