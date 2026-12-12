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
