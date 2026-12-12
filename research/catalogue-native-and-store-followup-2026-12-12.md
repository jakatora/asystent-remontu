# Kontrola katalogu i materiałów wydania — 2026-12-12

Paczka aplikacji pozostaje 1.3.0, Android 20 / iOS 19, kod 96ebbb80e535f47fafd31c4ae97c7b8c9e9e8934. Zmiany tego etapu dotyczą testów i materiałów sklepowych.

## Cztery rzeczywiste koszyki

Potwierdzenie API z 2026-12-12T00:13 UTC, kod 00-001. Kwoty są dowodem testu z tego czasu, nie stałym cennikiem.

| Produkt | Sklep | Materiały | Dostawa | Razem | Zakres wyceny |
|---|---|---:|---:|---:|---|
| CT 17 Transparent 10 l | Sewera |84,59 zł |23,90 zł |108,49 zł |kod pocztowy|
| Fix All biały 290 ml | Unimet |31,50 zł |19,99 zł |51,49 zł |kod pocztowy|
| Taśma papierowa Norgips 75 m | Elmas |29,00 zł |50,00 zł |79,00 zł |krajowa PL|
| Ovida K36031 | mŁazienka |257,00 zł |0,00 zł |257,00 zł |krajowa PL, bez wniesienia|

Każda pozycja zachowała dokładny EAN, jednostkę i jedno pełne opakowanie. Sumy i ważność wycen sprawdzono w rzeczywistych odpowiedziach backendu. Nie złożono zamówień ani nie wysłano danych osobowych. Dowody four-live-production.json i prywatne odpowiedzi.

Test natywny 48903301431 wykrył błąd w selektorze testu: CT17 zamiast rzeczywistego CT 17. Rzeczywisty ekran potwierdził obecność właściwego produktu. Poprawiono wyłącznie selektor; kolejne wykonanie 48904041144 na tym samym podpisanym APK 20 zakończyło się SUCCESS: 8/8 przypadków (cztery powitania i cztery koszyki). Obejrzano osiem rzeczywistych zrzutów 1080×2400 z emulatora Android 36 / 16 KB. Zdjęcia, jednostki, ilości, ceny i dostawy są czytelne i zgodne z API. Umywalka pokazuje zapas jednej sztuki oraz brak rezerwacji; Elmas i mŁazienka prawidłowo oznaczają taryfę krajową PL. To test emulatora, nie fizycznego telefonu. Archiwum: 6 693 981 B, SHA256 d138c7d7a516265e2d29a529dfc068923b836d02a24f4b5d61d66cb5b342d0ff.

## Szkic App Store

W przygotowanej wersji 1.3.0 podpiętej do iOS 19 zastąpiono pięć screenshotów z iOS 16 pięcioma niezmienionymi obrazami z iOS 19. Dotychczasowe lokalizacje PL oraz en-US, język obrazów PL. Dziesięć dostarczonych plików 1284×2778 ma stan COMPLETE. Pobrano je z Apple, porównano piksele z natywnymi plikami oraz obejrzano rzeczywisty wynik: ekran startowy, pełny koszyk z dostawą, ceny produktów ze zdjęciem, budżet i wybór rodzaju remontu. Stare obrazy zapisano i sprawdzono przed zastąpieniem. Angielskie screenshoty to oddzielne zadanie lokalizacyjne; nie deklarujemy pełnej lokalizacji obrazów.

To aktualizacja szkicu, bez zgłoszenia do oceny i bez publikacji. Nadal potrzeba zakończyć App Privacy po zwrocie przeglądarki; Google 403 pozostaje bez nowej przesłanki do ponawiania.

## Rozpoznanie brakujących ofert

- [Adamex Norgips 30 mm / 30 m](https://eadamex.pl/tasmy-i-siatki/16585-tasma-akustyczna-piankowa-30mm-30m-norgips-5907651698851.html): rzeczywiste HTTP 200, EAN poprawny, stan 0 w trzech lokalizacjach, OutOfStock.
- [RKMPro ten sam produkt](https://b2b.rkmpro.tools/tasma-akustyczna-norgips-30mm-30m-290339): HTTP 200, poprawny EAN/SKU, stan 0, BackOrder/na zamówienie. Wyświetlana cena 39,05 zł nie jest ofertą potwierdzonego zakupu z zapasu.
- [TaniaPłytka Petro Grey G2](https://taniaplytka.pl/produkty/paradyz-petro-grey-struktura-mat-600x600-2): HTTP 200, właściwy gatunek 2, EAN 5904584161544, 1,44 m², towar niedostępny.
- [MyBudio profil](https://mybudio.eu/pl/profile-do-plyt-gk-i-regipsow-c-5/profile-do-podwieszanego-sufitu-z-gk-c-8/profil-obrysowy-ud-30-gr-05mm-4-mb-p-20): HTTP 200, GTIN 5907738940163, ale opis Hanbud Pruszyński, UD30, 4 m. Referencja aplikacji to Budmat UD27, 3 m. Nie łączyć tych tożsamości.
- [Rodimax GW180](https://rodimax.pl/G%C5%82ad%C5%BA-pod-wa%C5%82ek-GW180-20-kg.html): karta 37 zł i poprawny EAN, ale zakup i dostawa niepotwierdzone. [Regulamin](https://rodimax.pl/regulamin.html) wspomina okres prac technicznych i ograniczenie dostaw do Lubuskiego. Nie dodano integracji ani darmowej dostawy ogólnopolskiej. Faktyczny odnośnik kasy to /karta.html; błędnie zgadnięte /kasa.html 404 nie jest dowodem niedostępności sklepu.

Katalog pozostaje 223/260 referencji z potwierdzoną ceną; 37 bez niej, 63 sklepy, 400 źródeł. Dokumentacja HTTP i skróty odpowiedzi: G:/Projekty/asystent-remontu-keyboard-release-20261212/retail-triage-followup.json. Nowe rozpoznanie nie dodaje niepotwierdzonych cen do aplikacji.
