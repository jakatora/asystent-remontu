# Współpraca agentów — Asystent Remontu

Baza: `codex/remont-wnetrza-20270101`. Codex prowadzi katalog, ceny, obmiar, koszyk i testy logiki. Grok prowadzi grafikę, modele 3D, światło, kamerę oraz gesty zaznaczania, przesuwania i obrotu.

Pliki wspólne: `types/room-designer.ts`, schemat projektu, `serialize` / persistence, akcje reducera i historii. Zmiana wspólnego schematu albo reducera wymaga wpisu w tym pliku i zgody drugiej strony.

## 2027-01-01 — Grok, etap 1 (gesty 3D)

Gałąź: `grok/wnetrza-grafika-3d`.

Dotknięte pliki wspólne / ekran projektanta:
- `app/designer/[id].tsx` — podpięcie istniejących akcji `rotateItem`, `moveItem` i `mountItem` do widoku 3D oraz przyciski „Wyżej” / „Niżej” przy elemencie ściennym. Bez zmian reducera i schematu.
- `features/room-designer/index.ts` — dodatkowe eksporty funkcji rysowania i matematyki gestów.

Nie ruszano: `types/room-designer.ts`, `reducer.ts`, persistence, katalogu, cen, koszyka.

### Prośba do Codexa

Do płynnego unoszenia elementu ściennego w trakcie przeciągania potrzebna jest akcja w stylu `liftItem` z `recordHistory`, analogicznie do `moveItem`. Obecne `mountItem` zawsze zapisuje historię, więc podgląd wysokości w trakcie gestu jest lokalny, a jeden wpis historii powstaje dopiero przy puszczeniu palca przez istniejące `mountItem` i pole `mountM`.

Nie dodajemy `elevationM` ani innych pól schematu. Jeśli `liftItem` nie wejdzie, obecne obejście zostaje.

Druga prośba: `moveItem` z `recordHistory: true` zapisuje bieżący `present`. Przy dotychczasowym geście planu (`false` w trakcie, `true` na końcu) cofnięcie wraca do ostatniej pozycji z przeciągania, a nie do pozycji sprzed gestu. W widoku 3D pierwszy krok gestu zapisuje historię, a kolejne idą z `recordHistory: false`, żeby jedno cofnięcie przywracało start. Warto to ujednolicić w reducerze albo w geście planu.

## 2027-01-01 — Grok, gest historii 3D po `9503cbf`

Scalono `codex/remont-wnetrza-20270101` (`9503cbf`) do `grok/wnetrza-grafika-3d`. Reducera nie zmieniano.

Widok 3D:
- każdy krok przesunięcia i obrotu idzie z `recordHistory: false`, a koniec gestu zamyka jeden wpis;
- przekątny ruch TV wysyła `moveItem` z `baseM` tylko gdy `canAdjustMount(item)`;
- `wall-light-point` przesuwa się po ścianie bez `baseM`;
- przyciski 15°/90° kończą się `finishItemGesture`, bez powtarzania kąta;
- anulowanie gestu wysyła `cancelItemGesture`;
- przyciski „Wyżej” / „Niżej” używają `liftItem`.

Sprawdzenie na żywo w salonie:
- TV: start `x 2.700`, `y 0.040`, dół `0.820` → po ruchu `x 4.300`, `y 0.040`, dół `1.960`. Jedno cofnięcie przywraca obie wartości, jedno ponowienie też. Zapis i ponowne otwarcie zachowują `x 4.300` i dół `1.960`.
- Sofa: `2.700, 3.600` → `2.300, 0.700` z kolizją. Jedno cofnięcie i jedno ponowienie przywracają cały ruch.
- Punkt świetlny ścienny: `y 2.100` → `2.500`, dół zostaje `1.770`.

## 2027-01-01 — Grok, etap 2 (grafika 3D)

Gałąź: `grok/wnetrza-grafika-3d`.

Dotknięte pliki graficzne: `camera.ts`, `useOrbitCamera.ts`, `RoomView3D.tsx`, `RoomView3D.web.tsx`, `furniture-models.ts`, `three-builder.ts`, `textures.ts`, `tub-mesh.ts`, `round6.test.ts`, `app/designer/[id].tsx` (pasek narzędzi w widoku 3D).

Nie ruszano: `types/room-designer.ts`, `reducer.ts`, persistence, katalogu, cen, koszyka, szablonów.

### Łazienka — szablon, nie model

W `functional-bath` pralka stoi na `(1.50, 2.10)`, a WC na `(2.10, 2.07)`. Przy szerokościach 0,60 m i 0,40 m zostaje około 10 cm przerwy. `collidingIds` jest puste, więc nachodzenie z etapu 1 wynikało z brył modeli. Szablonu nie zmieniano. Jeśli Codex chce luźniejszy układ, to zmiana danych szablonu po jego stronie.

Etap 2: kadrowanie izometryczne, modele łazienki i kuchni, lampa na przewodzie, roślina z liśćmi, ACES i miękkie cienie. W widoku 3D obrót i unoszenie zostają na pasku przy modelu. Dolny pasek nie powtarza tych przycisków ani strzałek przesunięcia. Na planie 2D te przyciski zostają.

Kuchnia w szablonie `l-kitchen` pokazuje ostrzeżenie „brakuje miejsca z przodu” dla blatów, stołu i krzeseł. `collidingIds` jest puste. To odstępy z pozycji szablonu, nie modele. Szablonu nie zmieniano.

## 2027-01-01 — Grok, etap 3 (grafika 3D)

Gałąź: `grok/wnetrza-grafika-3d`. Scalono `codex/remont-wnetrza-20270101` (`681d7799`). Reducera, schematu i szablonów nie zmieniano.

Dotknięte pliki graficzne: `furniture-models.ts`, `three-builder.ts`, `RoomView3D.web.tsx`, `stage3-graphics.test.ts`.

### Kuchnia — szablon, nie model

W `l-kitchen` stół stał na `(1.70, 2.10)`, blat prep na `(3.70, 2.00)` z obrotem 270°, a krzesło od strony blatu na `(2.80, 2.10)`. `findClearanceIssues` zgłaszało wtedy `front`. Codex poprawił układ w `91e87981`. Szablonu nie zmieniano po stronie grafiki.

Łazienka w `functional-bath` nadal zostawia około 10 cm między pralką a WC. Lustro jest już w szablonie nad umywalką. Szablonu nie zmieniano.

## 2027-01-01 — Grok, etap 4 (grafika 3D)

Gałąź: `grok/wnetrza-grafika-3d`. Scalono `codex/remont-wnetrza-20270101` (`91e87981`). Reducera, schematu i szablonów nie zmieniano.

Dotknięte pliki graficzne: `furniture-models.ts`, `three-builder.ts`, `RoomView3D.tsx`, `RoomView3D.web.tsx`, `stage4-graphics.test.ts`.

### Kuchnia — szablon, nie model

Po `91e87981` w `l-kitchen` szafka wisząca stoi na `(1.20, 0.12)`, a blat cook na `(2.15, 0.36)`. Szafka jest nad lewą częścią ciągu, nie na środku blatu. Okap stoi na `(2.15, 0.12)` nad płytą. Stół jest na `(1.50, 2.20)`. Szablonu nie przesuwano. Fartuch z płytek dochodzi do spodu szafki wiszącej na tej samej ścianie.

Po `91e87981` pralka stoi na `(1.80, 2.08)`, a WC na `(2.40, 2.05)`. Zostaje około 10 cm przerwy. Cień na podłodze pokazuje tę przerwę. Szablonu nie zmieniano. Szablon ma kabinę prysznicową.

## 2027-01-01 — Grok, etap 5 (grafika 3D)

Gałąź: `grok/wnetrza-grafika-3d`. Baza `codex/remont-wnetrza-20270101` (`91e87981`) była już scalona. Reducera, schematu i szablonów nie zmieniano.

Dotknięte pliki: `app/designer/[id].tsx` (wysokość widoku 3D na wąskim telefonie), `camera.ts`, `furniture-models.ts`, `three-builder.ts`, `fabric-textures.ts`, `RoomView3D.web.tsx`, `stage5-graphics.test.ts`.

- Telefon w pionie: płótno 3D ma proporcję około 4:5, więc karta kosztu i przyciski są wyżej. Szczypanie i obrót kamery zostają.
- Dywan używa wspólnej tekstury tkaniny w każdym widoku i trybie światła.
- Wieczorem abażur ma wewnętrzną poświatę i jaśniejszą krawędź. Wyłączona lampa zostaje ciemna.
- Okap jest wyśrodkowany nad płytą. Szafka wisząca jest skracana tylko gdy bryły nachodzą. Krzesła mają cienkie siedzisko, zaokrąglone oparcie i cienkie nogi.
- Sofa i fotel mają splot tkaniny.
- Płytki podłogi są scalone w jedną siatkę. Tekstury tkaniny są współdzielone i nie są zwalniane przy zmianie pokoju.

## 2027-01-02 — Grok, etap 6 (grafika 3D)

Gałąź: `grok/wnetrza-grafika-3d`. Scalono `codex/remont-wnetrza-20270101` (`f3219fac`). Reducera, schematu i szablonów nie zmieniano.

Dotknięte pliki: `camera.ts`, `useOrbitCamera.ts`, `RoomView3D.tsx`, `RoomView3D.web.tsx`, `three-builder.ts`, `furniture-models.ts`, `textures.ts`, `app/designer/[id].tsx`, `stage6-graphics.test.ts`.

- Wieczorem abażur lampy podłogowej ma jedną bryłę z wewnętrzną poświatą. Tylna ścianka przezroczystego klosza nie rysuje drugiego cienia.
- Widok „Z wnętrza” stoi na wysokości oczu około 1,6 m w wolnej podłodze i patrzy na główną ścianę. Płaszczyzna bliska kamery to 0,08 m.
- Fartuch kuchenny idzie ciągłym pasem nad blatem: do spodu szafki wiszącej albo około 60 cm tam, gdzie szafki nie ma.
- Blaty stołu i stolika mają drobny rysunek drewna, inny niż deski podłogi.
- Na wąskim telefonie pokój w izometrii wypełnia około 90% szerokości płótna, a wysokość płótna jest przycięta do rzutu pokoju.

Sofa przesunęła się z `2.700, 3.600` na `2.900, 3.750`. Jedno cofnięcie przywróciło start. „Obróć 90°” i cofnięcie obrotu też działają.

## 2027-01-02 — Grok, etap 7 (grafika 3D)

Gałąź: `grok/wnetrza-grafika-3d`. Scalono `codex/remont-wnetrza-20270101` (`fb5c7556`). Reducera po stronie grafiki, schematu i szablonów nie zmieniano. Merge przyniósł zmiany Codexa w `reducer.ts` i katalogu cen.

Dotknięte pliki: `camera.ts`, `furniture-models.ts`, `textures.ts`, `three-builder.ts`, `stage7-graphics.test.ts`.

- Widok z wnętrza, z narożnika i sufitu ma matowy sufit. Wieczorem jest cieplejszy i ciemniejszy. W izometrii i z góry sufit zostaje schowany. Lampa sufitowa i przewód dochodzą do płaszczyzny sufitu.
- Ściany prostokątnego pokoju zachodzą na siebie w narożniku, więc wieczorem nie widać przerywanej jasnej kreski. Szafka RTV i telewizor mają ciemnoszary satynowy materiał z jaśniejszą krawędzią.
- Widok „Z wnętrza” ma pole widzenia 68–70° i stoi bliżej przeciwległej ściany. W kuchni widać cały ciąg blatu, lodówkę i stół.
- Łóżko ma zaokrągloną kołdrę z fałdą i obszyciem, materiałowy zagłówek i miękkie poduszki. Szafka nocna ma linię szuflady i gałkę.
- Farba na ścianie ma drobny szum wałka. W dzień i w studio okno kładzie miękką plamę światła na podłodze.

Sofa przesunęła się z `2.700, 3.600` na `0.430, 1.900`. Jedno cofnięcie przywróciło start. „Obróć 90°” ustawiło sofę na 270°, a cofnięcie wróciło do 180°.

## 2027-01-02 — Grok, etap 8 (grafika 3D)

Gałąź: `grok/wnetrza-grafika-3d`. Scalono `codex/remont-wnetrza-20270101` (`06df1649`). Reducera, schematu, szablonów, katalogu i cen nie zmieniano.

Dotknięte pliki: `camera.ts`, `fabric-textures.ts`, `furniture-models.ts`, `textures.ts`, `three-builder.ts`, `material-swatch.ts`, `index.ts`, `stage8-graphics.test.ts`.

- Pościel i zagłówek mają drobniejszy, słabszy splot z mipmapami. Szafa w sypialni ma drewniane drzwi z płycinami, ramą i klamką na rozecie. Widok z wnętrza często patrzy na bok szafy, więc ta ścianka też ma płyciny. Drzwi pokoju zostają na modelu z ościeżnicą, skrzydłem i klamką na rozecie.
- Płytki ścienne dostają mipmapy, anizotropię i szerszą fugę, żeby linia nie falowała przy ostrym kącie.
- Lampa sufitowa ma widoczną rozetę, przewód i miękką plamę światła na suficie. Abażur nie jest już płaskim krążkiem. W salonie lampa wisi za dotychczasowym stanowiskiem kamery, więc widok z wnętrza odsuwa się w bok, zostając poza meblami.
- Krzesło w widoku z wnętrza korzysta z tego samego smukłego modelu: cienkie siedzisko, ażurowe oparcie i nogi.

### Łazienka — układ szablonu, nie model

W `functional-bath` kabina stoi na `(2.20, 0.45)` i ma 0,90 × 0,90 m. Okno jest na ścianie wschodniej, od 0,18 m, szerokość 0,90 m, parapet 0,90 m. Bryła kabiny nachodzi na otwór okna. Grafika zostawia szybę kabiny przezroczystą i chowa listwy, które wchodzą w okno, żeby szyba okna była widoczna. Szablonu nie przesuwano. Jeśli kabina ma stać obok okna, to zmiana pozycji w szablonie po stronie Codexa.

Grzejnik drabinkowy stoi na `(2.74, 1.40)` przy tej samej ścianie. Widok pilnuje, żeby rurki zostały przed licem ściany i przed parapetem.

### Podgląd materiału — punkt podpięcia

`renderFinishSwatch` w `features/room-designer/material-swatch.ts` zwraca zapisany `data:image/png` z tej samej tekstury co widok 3D. Panel `FinishCatalogPanel.tsx` zostaje po stronie Codexa. Miniatura `PatternThumb` może pokazać `<Image source={{ uri: renderFinishSwatch({ target, finish, color, product }) }} />` zamiast płaskiego koloru. Katalogu i cen nie ruszano.

## 2027-01-02 — Grok, etap 9 (grafika 3D)

Gałąź: `grok/wnetrza-grafika-3d`. Scalono `codex/remont-wnetrza-20270101` (`9c29575a`, zawiera `06df1649`). Reducera, schematu, szablonów, katalogu i cen nie zmieniano.

- Lampa sufitowa zostaje jedynym zwisem. Punkt świetlny z instalacji to mała rozeta na suficie, bez przewodu i abażura. Gdy lampa stoi na tym punkcie, rozeta jest schowana.
- Liście rośliny są wydłużone, lekko wygięte, dwubarwne i mają łodyżkę.
- Podgląd materiału używa prawdziwego wymiaru płytki, cienkiej fugi i słabej różnicy tonu. Na próbce jest miękkie światło.
- Ścieżka Android (`expo-gl`) ogranicza anizotropię do możliwości kontekstu. Gdy nie ma sRGB, tekstura zostaje w przestrzeni liniowej. Cienie zostają na PCF. Na WebGL1 tekstura o boku innym niż potęga dwójki traci mipmapy, a bez `OES_texture_npot` także powtarzanie. Zdjęcia płytek i murali przechodzą przez ten sam filtr po wczytaniu.

## 2027-01-02 — Grok, etap 10 (grafika 3D)

Gałąź: `grok/wnetrza-grafika-3d`. Scalono `codex/remont-wnetrza-20270101` (`10d1d6a9`). Reducera, schematu, szablonów, katalogu i cen nie zmieniano.

- Roślina ma 5 łodyg i 20 liści. Każdy liść siedzi na krótkim ogonku, korona jest gęstsza u góry, liście lekko opadają, a w doniczce jest krążek ziemi. Łodygi i ogonki są scalone, liście są instancjonowane.
- Wieczorem ciepłe światło półkuli jest wyższe, żeby deski i meble zostały czytelne poza plamami lamp. Sam wzrost o 30% z 0,028 zostawiał podłogę prawie czarną.
- Próbka materiału ma bardzo lekki cień przy krawędzi i ostry, najbliższy piksel. Duży format pokazuje 2–3 płytki, żeby fuga była widoczna. Fuga o szerokości 1 px wcześniej nie trafiała w siatkę rysowania linii, więc próbka płytki podłogowej była rozmyta.
- Widok izometryczny nadal chowa sufit.

## 2027-01-02 — Grok, etap 11 (grafika 3D)

Gałąź: `grok/wnetrza-grafika-3d`. Scalono `codex/remont-wnetrza-20270101` (`b437cd33`). Szablonów, katalogu i cen nie zmieniano. Reducera po stronie grafiki nie ruszano; zmiana w `reducer.ts` przyszła z bazy Codexa.

### Łazienka — orientacja modelu jest poprawna, układ zostaje w szablonie

Widok izometryczny chowa ścianę południową i wschodnią. WC i pralka stoją przy ścianie południowej, więc spłuczka i tył pralki są od strony kamery, a bryły wyglądają jak ustawione na środku podłogi. To pozycja z szablonu po `91e87981`, nie odwrócony model.

Oś modelu: front mebla to lokalne `+Z`, tył i spłuczka WC to lokalne `-Z`. Obrót `rotationDeg` idzie wokół Y. Pozycja w szablonie jest przed dociągnięciem `snapItemToWall`.

| Element | Id przy tworzeniu układu | Szablon x, y, obrót | Po dociągnięciu x, y, obrót | Co jest przy ścianie |
|---|---|---|---|---|
| WC | nadawane przy `createArrangement` | `2.40, 2.05, 180` | `2.40, 2.07, 180` | spłuczka przy ścianie południowej, `z ≈ 2.30` |
| Pralka | j.w. | `1.80, 2.08, 180` | `1.80, 2.10, 180` | tył przy ścianie południowej, drzwi w stronę pokoju |
| Umywalka | j.w. | `0.32, 2.02, 90` | `0.23, 2.10, 90` | tył i bateria przy ścianie zachodniej |
| Wanna | j.w. | `0.95, 0.46, 0` | `0.85, 0.50, 0` | bateria przy ścianie północnej |

Sugerowane wartości: bez zmian. Obecny obrót już ustawia spłuczkę, tył pralki, umywalkę i baterię wanny do najbliższej ściany. Przesunięcie WC albo pralki na ścianę wschodnią albo północną byłoby zmianą układu po stronie Codexa, nie poprawką orientacji modelu. Id nie są stałe w pliku szablonu.

Kuchnia `l-kitchen`: blat cook po dociągnięciu stoi na `(2.10, 0.30)` z obrotem `0`, front w stronę pokoju. Blat prep stoi na `(3.70, 2.00)` z obrotem `270`, front w stronę pokoju, tył przy schowanej ścianie wschodniej. Szablonu nie zmieniano. Model dostał tylną płytę z ramą i wysuniętą krawędź blatu, żeby ten tył nie wyglądał jak biały blok.

## 2027-01-02 — Grok, etap 12 (grafika 3D)

Gałąź: `grok/wnetrza-grafika-3d`. Scalono `codex/remont-wnetrza-20270101` (`7c32f12b`). Katalogu, cen i szablonów nie zmieniano.

Ekran TV zostaje prawie czarny i błyszczący w każdym trybie światła. Szafka RTV wraca do ciemnego satyny. Wcześniejsze jasnoszare materiały miały utrzymać czytelność wieczorem i przez to wyglądały jak pusta płyta.

Ciemna płytka zostaje ciemna także na ścianie. Jasna nakładka AO na ścianie miała krycie 0,58 i na czarnym gresie dawała szarą płytę. Przy ciemnym wykończeniu nakładka jest ciemna i słabsza, a jaśniejsza fuga zostaje widoczna. Czarne zdjęcie produktu, jak Toronto Super Black, dostaje szerszą fugę przy domyślnym układzie bez szerokości spoiny, bo linia 2 mm znika w oddali i ściana wygląda jak jedna płyta. Wybrana szerokość fugi zostaje bez zmian.

Wykończenia 3D czytają `surface` i `look` z katalogu. Część farb i paneli ze sklepu ma `surface: inna` oraz `look: gladka`. Wtedy renderer odczytuje połysk, satynę, mat, marmur, beton i drewno z nazwy produktu. Katalogu nie poprawiano.

### Prośba do Codexa

Przydałyby się stałe pola `surface` (`mat` / `satyna` / `polysk` / `struktura`) i `look` (`marmur` / `beton` / `kamien` / `drewno` / `gladka`) na każdej farbie, panelu i płytce, także w `retail-surfaces.ts`. Dziś renderer uzupełnia brak z nazwy.

## 2027-01-02 — Grok, etap 13 (grafika 3D)

Gałąź potomna od `grok/wnetrza-grafika-3d` po scaleniu PR #6. Katalogu, cen i szablonów nie zmieniano.

Marmur nie jest już jedną falistą kreską na płytkę. Żyły idą z szumu w przestrzeni ściany albo podłogi, więc przechodzą przez fugę, a baza ma lekką chmurę. Na jasnym marmurze żyła jest ciemniejsza, żeby po świetle nie znikała w bieli. Polerowany marmur dostaje cienką warstwę clear-coat.

Fuga ciemnej płytki jest szara i ma 2,5 mm przy domyślnym układzie. Przy prawie czarnym licu samo 30% rozjaśnienia znika w świetle wnętrza, więc spoina zostaje przy jasności około 146, nadal daleko od dawnej białej kratki. Wybrana szerokość spoiny zostaje bez zmian. Beton ma miękkie, większe cętki i drobne ziarno zamiast osobnych kropek. Próbka drewna pokazuje cztery deski z przesuniętymi końcami.

Otwarcie panelu materiałów zmienia proporcje płótna. Kamera nie wraca wtedy do pozycji startowej, więc wybór wykończenia nie przesuwa widoku.

## 2027-01-02 — Grok, etap 14 (grafika 3D)

Gałąź potomna od `grok/wnetrza-grafika-3d` po scaleniu PR #7. Katalogu, cen i szablonów nie zmieniano.

Marmur wraca do kamienia. Calacata ma ciepłą, prawie białą bazę i kilka cienkich, długich żył szaro-złotych w jednym kierunku. Lomero zostaje matem z drobnymi miękkimi żyłami. Solace Black ma czarną bazę i cienkie białoszare żyły. Szerokie chmury z etapu 13 wyglądały jak dym albo chrom. Kamień ma metalness 0. Połysk dostaje roughness około 0,2 i słaby clear-coat. Mat ma roughness około 0,7 i bez połysku.

Pod sofą, łóżkiem, szafką i WC leży miękki cień kontaktowy z tekstury bloba, w izometrii i we wnętrzu. Twardy dysk albo sam cień kierunkowy zostawiał meble jakby uniesione nad podłogą.

## 2027-01-02 — Grok, etap 15 (grafika 3D)

Gałąź potomna od `grok/wnetrza-grafika-3d` po scaleniu PR #8. Najpierw scalono `codex/remont-wnetrza-20270101` (`4ac48e5d`). Katalogu, cen i szablonów nie zmieniano.

Cień kontaktowy mnoży podłogę neutralną szarością. Wcześniejszy niebieskawy blob brał kolor z nieba. Krzesło dostaje cztery małe kropki pod nogami. We wnętrzu cień jest ciemniejszy, bo podłoga jest widziana pod ostrym kątem.

Przełączenie Izometryczny 3D / Z góry 2D / Z narożnika / Z wnętrza trwa około 400 ms z ease-in-out i leci po prostej. Dopóki kamera jest jeszcze na zewnątrz, ściany od strony obiektywu zostają schowane, żeby kadr nie wypełniła zewnętrzna strona ściany. Przy `prefers-reduced-motion` i w trakcie przeciągania kamera skacze od razu.

Zaznaczenie to cienka jasna obwódka po sylwetce modelu z ciemną poświatą, żeby było widać i na Toronto Super Black, i na Calacacie.

### Punkt styku: zdjęcie pokoju

Renderer ma helper `renderWebRoomStill` / `renderOffscreenRoomStill` / `prepareRoomStill` w `features/room-designer/room-still.ts`. Widok 3D wystawia go przez istniejące `captureRef`: PNG data URI bieżącego kadru, 2× na webie i na Androidzie, wyższa mapa cienia, bez obwódki zaznaczenia. Przycisk zapisu zdjęcia i eksport kosztorysu w `app/designer/[id].tsx` zostają po stronie Codexa. Jeśli Codex chce wyższej jakości, wystarczy dalej wołać `captureRef.current()`.

## 2027-01-02 — Grok, etap 16 (grafika 3D)

Gałąź potomna od `grok/wnetrza-grafika-3d` po scaleniu PR #9. Najpierw sprawdzono `codex/remont-wnetrza-20270101` (`4ac48e5d`) — baza była już w gałęzi. Katalogu, cen i szablonów nie zmieniano. PR #4 zostaje szkicem.

Sufit w świetle dziennym brał chłodny kolor ziemi półkuli (`#94A3B8`) i wychodził łupkowo-niebieski. Odbicie od podłogi jest ciepłe, a niepomalowany sufit ma cieplejszą emisję, więc czyta się jako złamana biel, trochę ciemniejsza od ścian.

Deski Andante miały zbyt gęsty rysunek i znikały na styku. Ziarno jest rzadsze, spoiny szersze, a przy zdjęciu 2× anizotropia drewna spada, żeby mipmapa nie trzymała najostrzejszego poziomu.

Szafka RTV zostaje ciemna, ale satynowa, z jaśniejszą krawędzią i uchwytami. Ekran TV dostaje słaby gradient odbicia.

Nakładka AO na ścianie była wsunięta o 12 cm i miała jeden segment w poziomie, więc przy narożniku zostawał ciemniejszy pionowy pas. Nakładka idzie prawie na całą szerokość i miękko gaśnie przy krawędzi.

Zdjęcie pokoju ma preset realizmu tylko w helperze still: mapa cienia 4096, szerszy miękki PCF, lekka ekspozycja i winieta. Widok na żywo zostaje bez tej korekty. Pełnego PCSS nie dokładano — na telefonie jest za drogi.

### Punkt styku: zdjęcie pokoju

Bez zmian API. Nadal `captureRef.current()`. Preset realizmu włącza się sam przy tym wywołaniu.

## 2027-01-02 — Grok, etap 17 (grafika 3D)

Gałąź potomna od `grok/wnetrza-grafika-3d` po scaleniu PR #10. Najpierw scalono `codex/remont-wnetrza-20270101` (`e491c72d`). Katalogu, cen i szablonów nie zmieniano. PR #4 zostaje szkicem.

Spoiny desek z etapu 16 były za ciemne i za szerokie. Zostaje jedna kreska, tylko trochę ciemniejsza od deski, z widocznym przesunięciem końców. Zdjęcie 2× nie obniża już anizotropii drewna.

Biała glazura dostaje fugę 2 mm w jasnej szarości `#D5D1CB`. Wcześniejszy inset kilku pikseli robił z fugi ciemną kratę, mocniej widoczną na zdjęciu niż w widoku na żywo. Ten sam rysunek idzie na fartuch kuchenny.

Zdjęcie na webie rysuje własną mapę środowiska. Mapa z żywego kontekstu WebGL nie działa w drugim rendererze, więc chromowany grzejnik wychodził czarny. Drabinka jest jaśniejsza, bardziej metalowa i ma cieńsze rurki.

Fartuch powstaje tylko przy blacie stojącym przy ścianie. W `l-kitchen` szary blok na prawej ścianie to fartuch blatu prep na ścianie wschodniej, nie osobny mebel. Szablonu nie zmieniano.

Widok „Z góry 2D” dostaje łuki otwarcia drzwi i podwójną linię okna. Drzwi w szablonach nie mają jeszcze `swing` ani `hinges`, więc nakładka 3D przyjmuje domyślnie otwarcie do środka na lewym zawiasie. Zakładka planu 2D rysuje `components/room-designer/FloorPlanCanvas.tsx`. Ten plik obsługuje też przeciąganie, kolizje i zaznaczanie, więc zostaje po stronie Codexa. Propozycja: grubszy mur z kreskowaniem, symbole mebli z góry (poduszki sofy, łóżko z poduszkami, WC, umywalka, wanna, palniki płyty) zamiast samych prostokątów i lekki tint podłogi, bez zmiany gestów. Na obecnym planie sofa, fotel, WC i pralka są prostokątami z etykietą; wanna i prysznic mają już własny obrys.

## 2027-01-02 — Grok, etap 18 (grafika 3D)

Gałąź potomna od `grok/wnetrza-grafika-3d` po scaleniu PR #11. Po otwarciu PR #12 baza Codexa przesunęła się na `e6bde1d3` (wydruk listy zakupów). Scalono ją merge, bez konfliktu z plikami planu z góry. Katalogu, cen i szablonów nie zmieniano. PR #4 zostaje szkicem.

Widok „Z góry 2D” używa kamery ortograficznej, patrzy prosto w dół i mieści pokój z małym marginesem. Ściany są ciemnym przekrojem na wysokości 1,2 m, z przerwą w miejscu drzwi i okna. Drzwi 3D są schowane: zostaje szczelina, cienkie skrzydło pod 90° i łuk otwarcia. Szafki wiszące i okap są przerywanym obrysem, żeby było widać blat, zlew i płytę. Lampy sufitowe zastępuje znak okręgu z krzyżem. Przy dwóch ścianach są wymiary długości i szerokości z danych pokoju. Przeciąganie, obrót i cofanie w tym widoku zostają. Na telefonie zmiana wysokości płótna nie przerywa już lotu kamery, więc plan dochodzi do pełnego kadru i etykieta szerokości zostaje w całości.

Zakładki planu 2D nie ruszano.

## 2027-01-02 — Grok, etap 19 (grafika 3D)

Gałąź potomna od `grok/wnetrza-grafika-3d` po scaleniu PR #12. Baza Codexa `e6bde1d3` była już w tej gałęzi, więc merge nie wniósł nowych commitów. Katalogu, cen i szablonów nie zmieniano. PR #4 zostaje szkicem.

Wymiary planu z góry są podpisane czcionką Inter, z polskim przecinkiem (`4,20 m`), poza murem, z linią wymiarową i kreskami końcowymi. Każdy odcinek ściany jest ciemnym przekrojem o grubości 10 cm; przerwa zostaje tylko przy drzwiach i oknie. Okno ma trzy cienkie linie w grubości muru. Na telefonie pokój razem z etykietami zajmuje około 92% szerokości płótna. Meble przy ścianie kończą się na wewnętrznej płaszczyźnie muru. Gniazda i włączniki mają małe, stałe znaki. Zmiana kadru Izo / Góra / Wnętrze nie przebudowuje już sceny. Przeciąganie, obrót i cofanie w widoku z góry zostają.

Zakładki planu 2D nie ruszano.

## 2027-01-02 — Grok, etap 20 (grafika 3D)

Gałąź potomna od `grok/wnetrza-grafika-3d` po scaleniu PR #13. Najpierw scalono `codex/remont-wnetrza-20270101` (`5507daed`). Katalogu, cen i szablonów nie zmieniano. PR #4 zostaje szkicem.

W widoku z góry światła nie rzucają już cieni w bok. Zostają tylko cienie kontaktowe pod meblami, więc znikają duchy krzeseł. Cienkie kreski przez kuchnię to boki płytek 60 cm w szczelinie fugi: krzesła stoją na spoinach 1,80 m i 2,40 m. W planie bryły płytek są schowane, a podłoga ma kolor pomieszczenia, więc kreski nie biegną przez stół i krzesła. Blaty mają wypełnienie i obrys, zlew i płyta zostają. Lodówka jest bryłą z łukiem drzwi i podpisem LOD. Etykiety wymiarów mają glify co najmniej 12 px na niskim płótnie, a linie wymiarowe grubieją razem z nimi. Gniazda, włączniki i punkty świetlne stoją tuż wewnątrz lica ściany. Płótno 3D dopasowuje bufor do układu przy przełączaniu 2D / 3D / Oba. Przeciąganie, obrót i cofanie w widoku z góry zostają.

Zakładki planu 2D nie ruszano.

## Zasady na kolejne etapy



- Grok scala bazę Codexa przez merge, bez rebase i bez pushowania na gałąź Codexa.
- Konflikty w logice zostają po stronie Codexa.
- PR graficzny zostaje draftem do zakończenia zakresu.
