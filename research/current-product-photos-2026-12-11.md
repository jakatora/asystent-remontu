# Aktualne zdjęcia produktów w aplikacji

## Potwierdzony problem

`getProductPhoto` wybierał zawsze adres zapisany w paczce przed `imageUrl` z API. Korekta fotografii na serwerze nie docierała więc do istniejącego widoku porównania. Na przykład produkt `remont-5904617578714` otrzymuje aktualnie poprawne zdjęcie OBI z API, ale APK18 wybiera adres ABUD zapisany w październiku. Odczyt tego adresu w środowisku roboczym 2026-12-11 21:35 UTC zakończył się błędem połączenia. Nie oznacza to niedostępności ABUD dla wszystkich użytkowników.

## Zmiana

Aktualny adres HTTPS z API ma pierwszeństwo, jeżeli kanoniczny identyfikator serwera dokładnie pasuje do przejrzanego EAN albo konkretnego identyfikatora SKU. Jawny EAN pozostaje nadrzędny wobec starego ID i linku sklepu. Brak nowej fotografii pozostawia zdjęcie lokalnego katalogu. W kosztorysie oraz porównaniu dostaw błąd pobrania aktualnej fotografii uruchamia próbę załadowania przejrzanego zdjęcia tej samej tożsamości; sprzeczna fotografia nigdy nie trafia do listy zastępczej. Zmienione są też dwie lokalne miniatury kręgów AKS 50 m, aby wyszukiwanie produktu nie zależało od starego hosta ABUD.

Nie zmieniono cen, kodów EAN, jednostek, długości, przekrojów, źródeł tożsamości ani doboru ilości. Nie dodano plików graficznych do paczki.

## Źródła i kontrola fotografii

- AKS 777095, EAN 5904617578752, 3×1,5 mm² / 50 m: https://bat.pl/Przewod-YDYp-3x1.5-50m/777095 . Zdjęcie https://bat.pl/media/e8/48/4d/1701344199/Przew%C3%B3d-YDYp-3x1.5---50m_0.webp . Rzeczywista fotografia została obejrzana przy integracji BAT.
- AKS 777098, EAN 5904617578714, 3×2,5 mm² / 50 m: https://www.obi.pl/p/5538087/aks-zielonka-przewod-ydyp-3x2-5-mm2-450-750-v-50-m . Karta odczytana przez web 2026-12-11 potwierdza EAN, markę, przekrój, 50 m i fotografię. Bezpośredni lokalny GET karty wcześniej zwracał 404; nie importujemy stąd ceny ani dostawy. Zdjęcie https://bilder.obi.pl/1ff7fd8a-dbec-49cd-b032-83a0d31720df/prZZ1500/image.jpeg obejrzane, 180×180, nadaje się do miniatury.
- Niezależne potwierdzenie przewodu 777098: https://bat.pl/Przewod-YDYp-3x2.5-50m/777098 . Fotografia natywna BAT ma nadruk 3×1,5, dlatego celowo nie jest używana dla 3×2,5.
- Deklaracja producenta przewodów: https://media.adeo.com/media/4774947/media.pdf .
- Przykład nowszej fotografii z API: Dulux EasyCare białe 9 l, EAN 5904078198759, https://lobo.pl/environment/cache/images/productGfx_58351_500_500/DULUX-EASYCARE-NIESKAZITELNA-BIEL-9L.webp . Wcześniejsza miniatura Castorama nadal działa; test sprawdza pierwszeństwo korekty serwera dla tego samego EAN.

## Weryfikacja

Testy obejmują zmianę zdjęcia po wydaniu paczki, kanoniczny produkt bez jawnego EAN, zgodny EAN, SKU oraz odrzucenie podmiany przy sprzecznych identyfikatorach lub adresie HTTP. Zachowano sprawdzenie ośmiu kodów AKS, ich różnych długości i zużycia w metrach; dwa z nich używają teraz innych przejrzanych hostów zdjęć.

Kontrola wyrenderowanego interfejsu tej poprawki nadal wymaga nowej paczki/eksportu i osobnego sprawdzenia. Test rozpoczęty na APK18 diagnozuje wersję przed poprawką; nie potwierdza nowego kodu.
