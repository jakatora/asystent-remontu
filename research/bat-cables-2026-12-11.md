# Przewody AKS 50 m w BAT — 2026-12-11

## Zakres i dowód źródłowy

Dodano drugi sklep dla dwóch istniejących referencji AKS. Identyczność wymaga
EAN, kodu producenta, przekroju i długości pełnego kręgu. Cena nie oznacza metra.

| Produkt | EAN / kod | Cena brutto kręgu | Stan odczytany w formularzu | Odczyt UTC |
| --- | --- | --- | --- | --- |
| YDYp 3×1,5, 50 m | 5904617578752 / 777095 | 269,00 zł | 3 | 2026-12-11 20:48:45 |
| YDYp 3×2,5, 50 m | 5904617578714 / 777098 | 399,00 zł | 6 | 2026-12-11 20:50:20 |

Źródła:

- [BAT 777095](https://bat.pl/Przewod-YDYp-3x1.5-50m/777095)
- [BAT 777098](https://bat.pl/Przewod-YDYp-3x2.5-50m/777098)
- [Deklaracja AKS 015/2025: identyfikatory fabryczne i długości](https://media.adeo.com/media/4774947/media.pdf)
- [OBI 5538087: ten sam EAN 5904617578714, 50 m](https://www.obi.pl/p/5538087/aks-zielonka-przewod-ydyp-3x2-5-mm2-450-750-v-50-m)

Parser wymaga jednego głównego produktu, zgodnego widocznego EAN i kodu,
producenta, URL, ceny brutto w PLN za sztukę oraz natywnego formularza dokładnie
tego wariantu. Sprawdza dodatni stan, ilości całkowite i aktywny przycisk zakupu.
Zmiana tożsamości albo zasad pakowania wyłącza potwierdzenie oferty. Zapytania
produkcyjne są tylko odczytem karty produktu; nie składają zamówienia.

## Dostawa pozostaje niepotwierdzona

Rzeczywisty anonimowy koszyk BAT sprawdzono 2026-12-11 20:55:45 UTC: dwa kręgi
(po jednym z każdego przekroju) kosztowały 668,00 zł brutto. Sklep wyraźnie
wyłączył dostawę z tej sumy. Przejście do potwierdzenia kieruje do formularza
danych klienta (`/checkout/register`). Nie przesłano danych klienta ani zamówienia.

[Reguły wysyłki BAT](https://bat.pl/Dla-kupujacych/Wysylka/) i reklamowany próg
200 zł nie są wyceną transportu tego koszyka. BAT nie jest reklamowany jako
sklep z automatyczną wyceną dla kodu pocztowego. Zwraca `customer_details_required`;
porównanie pozostawia koszt dostawy i pełny koszt jako nieznane, bez zwycięzcy.

Dla dwóch pomieszczeń wymagających 30 m i 20 m pierwszego przewodu wspólny koszyk
potrzebuje jednego kręgu. Dodanie 50 m drugiego przekroju daje 668,00 zł za
materiały; niezależne zaokrąglanie etapów dawałoby 937,00 zł. Oszczędność
269,00 zł wynika wyłącznie ze wspólnego opakowania, nie z potwierdzonej dostawy.

## Kontrola zdjęć

Obie fotografie BAT pobrano i obejrzano. Na zdjęciu produktu 777098 widnieje
oznaczenie **3×1,5 mm²**, dlatego nie używamy go dla przewodu 3×2,5. Zastępuje je
obejrzana fotografia OBI z karty tego samego EAN i długości 50 m:
`https://bilder.obi.pl/1ff7fd8a-dbec-49cd-b032-83a0d31720df/prZZ1500/image.jpeg`.
Serwer zwrócił JPEG 180×180, wystarczający do małej miniatury, nie do szczegółowego
powiększenia. Zmiana lub usunięcie zatwierdzonego adresu jest odrzucane.
Starszy adres zdjęcia ABUD był w tej kontroli niedostępny sieciowo.

Pliki dowodowe poza repo: `G:/Projekty/asystent-remontu-bat-20261211/`.
`cable-1.webp` i `cable-1-label.png` zachowują błędną fotografię sklepu;
`correct-3x25-50m.jpeg` i `correct-photo.json` dokumentują zamiennik.
Fixture zawiera tylko oryginalne odczytywane fragmenty głównej karty,
bez cookies i danych klienta; zachowuje daty rzeczywistych odczytów.

## Weryfikacja

Sześć testów BAT obejmuje rozróżnianie wariantów, ceny brutto, stany magazynowe,
odrzucanie zmienionej tożsamości, zdjęcie i rzeczywiste lokalne HTTP porównania
dwóch pomieszczeń. Nadmiar ponad magazyn nie daje pełnego koszyka. Brak wyceny
transportu nie zamienia się w bezpłatną dostawę.

Wyniki pełnych kontroli, commitów i wdrożenia zapisuje `release-prepared.json`
oraz `production.json` w katalogu dowodowym. Wygląd nowej oferty w działającej
aplikacji pozostaje do sprawdzenia po zwrocie kontroli nad przeglądarką; samo
obejrzenie zdjęć ani test API nie stanowią potwierdzenia tego widoku.
