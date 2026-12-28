# Postacie, mechaniki i dźwięki

Zbiorczy opis wszystkich postaci w grze Pixel Fight: kim są, co robią ich ciosy, jakie dźwięki im towarzyszą i gdzie to zmienić w kodzie. Stan na 28.12.2026.

**Spis treści**

1. [Jak czytać ten plik](#1-jak-czytać-ten-plik)
2. [Porównanie postaci](#2-porównanie-postaci)
3. [Mechaniki wspólne](#3-mechaniki-wspólne)
4. [Vaelis](#4-vaelis--rycerz-burzy)
5. [Nekros](#5-nekros--żniwiarz-dusz)
6. [Ankhar](#6-ankhar--strażnik-piasków)
7. [Kage](#7-kage--ostrze-zmierzchu)
8. [Morgrath](#8-morgrath--władca-pożogi)
9. [Isvara](#9-isvara--królowa-zimy)
10. [Zhaira](#10-zhaira--jadowa-żmija)
11. [Gorvald](#11-gorvald--kowal-gór)
12. [Orryn](#12-orryn--pan-godzin)
13. [Gdzie co zmienić](#13-gdzie-co-zmienić)
14. [Jak dodać nową postać](#14-jak-dodać-nową-postać)
15. [Rzeczy, o których warto wiedzieć](#15-rzeczy-o-których-warto-wiedzieć)
16. [Wyniki testów](#16-wyniki-testów)
17. [Pomysły na później](#17-pomysły-na-później)

---

## 1. Jak czytać ten plik

- **Klatka** to 1/60 sekundy, więc 60 klatek = 1 sekunda.
- **Obrażenia** to punkty życia, które realnie znikają przy pierwszym trafieniu (każdy ma 100). Są zmierzone w grze, czyli uwzględniają już siłę postaci. Wartość wpisana w kodzie (`dmg`) jest inna: `obrażenia = dmg × 0,92 × siła postaci`.
- **Start** to klatka, od której cios może trafić. **Całość** to czas trwania ruchu.
- **Dźwięki** to nazwy plików z folderu `assets/sounds`, bez końcówki `.wav`. Znak „+” oznacza, że pliki grają razem. Skąd pochodzi każdy plik, pokazuje `assets/sounds/LISTA.md`. Autor gry stworzył od zera dwadzieścia sześć dźwięków: `prad`, `piorun`, `fala-blyskawic`, `szarza-blyskawic`, `wznoszacy-grom`, `wybuch-gromu`, `smok-burzy`, `miecz-z-nieba`, `zamach-lekki-gorvald`, `zamach-ciezki-gorvald`, `kowadlo`, `dzwon` i czternaście dźwięków Orryna: `zamach-lekki-orryn`, `zamach-ciezki-orryn`, `ostrze-orryn`, `krok-orryn`, `mechanizm`, `zebatka`, `cofniecie`, `zatrzymana-chwila`, `wahadlo`, `echo`, `kurant`, `wielkie-tryby`, `kukulka` i `rdza`.
- **Nazwa w kodzie** pozwala znaleźć dany ruch wyszukiwarką w folderze `js`.

Każda postać ma w kodzie i w plikach dźwiękowych tę samą nazwę co w grze, tylko małymi literami: `vaelis`, `nekros`, `ankhar`, `kage`, `morgrath`, `isvara`, `zhaira`, `gorvald`, `orryn`. Ruchy to nazwa z literą na końcu, np. `vaelisS`, a dźwięki to nazwa po myślniku, np. `krok-vaelis`.

---

## 2. Porównanie postaci

|                                                      | Vaelis                     | Nekros                   | Ankhar                  | Kage                            | Morgrath              | Isvara | Zhaira | Gorvald | Orryn |
| ---------------------------------------------------- | -------------------------- | ------------------------ | ----------------------- | ------------------------------- | --------------------- |---|---|---|---|
| Żywioł                                             | błyskawice                | dusze                    | piasek                  | płatki wiśni                  | ogień                | lód | jad | kamień i żelazo | czas |
| Broń                                                | miecz                      | kosa                     | włócznia              | katana                          | ognisty miecz         | lodowa halabarda | dwa sztylety | wielki młot | ostrze ze wskazówki zegara |
| Mnożnik siły (`pw`)                              | 0,95                       | 0,98                     | 1,00                    | 0,94                            | 1,08                  | 1,04 | 0,94 | 1,10 | 1,00 |
| Mnożnik chodu (`spd`)                             | 1,12                       | 1,04                     | 1,02                    | 1,16                            | 0,98                  | 1,03 | 1,18 | 0,90 | 1,00 |
| Paski na ekranie wyboru (siła / szybkość / magia) | 3 / 5 / 5                  | 3 / 4 / 5                | 4 / 3 / 3               | 2 / 5 / 4                       | 4 / 3 / 4             | 3 / 3 / 5 | 1 / 5 / 3 | 5 / 1 / 2 | 2 / 3 / 5 |
| Samoczynne ładowanie mocy (z paska magii)           | ×1,08                     | ×1,08                   | ×0,93                  | ×1,00                          | ×1,00                | ×1,08 | ×0,93 | ×0,87 | ×1,08 |
| Moc: sam przycisk                                    | fala błyskawic            | wracająca kosa          | trąba piaskowa         | trzy shurikeny                  | kula ognia            | lodowa włócznia | krótki, szybki strzał jadem | głaz rzucany łukiem | zębatka, która staje i wiruje |
| Moc: do przodu                                       | szarża z pchnięciem      | teleport za plecy        | przejście pod piaskiem | szarża z opóźnionym cięciem | szarża z wybuchem    | ślizg pod pociskami | podwójne pchnięcie | chwyt, którego nie da się zablokować | skok z cięciem i powrotem |
| Moc: w dół                                         | wybuch wokół siebie      | ręce z ziemi, leczą    | ruchome piaski          | kontra                          | słupy ognia          | kolce z ziemi | kałuża jadu | fala skał po ziemi w obie strony | krąg, który zatrzymuje pociski i spowalnia |
| Moc: w powietrzu                                     | piorun z nieba             | wirująca kosa           | trzy włócznie z góry | shurikeny w dół               | nurkowanie            | trzy sople w dół | skos z odbiciem od rywala | pionowy spadek | wahadło pod sobą |
| Moc: do tyłu                                        | wyskok z cięciem w górę | duch, który goni rywala | bicz, który przyciąga | odskok i klon-pułapka          | bomba rzucana łukiem | ściana z lodu | odskok i skóra-pułapka | kamienna skóra | cień, który powtarza następną moc |
| Superatak 1                                          | Grom Ostateczny            | Ostatnie Żniwa          | Gniew Pustyni           | Taniec Ostrzy                   | Piekielny Wyrok       | Oddech Zimy | Sto Ukąszeń | Młot Przodków | Dwunasta |
| Superatak 2                                          | Smok Burzy                 | Król Umarłych          | Oko Słońca            | Deszcz Ostrzy                   | Upadek Gwiazdy        | Lodowy Olbrzym | Matka Węży | Przebudzenie Góry | Wielki Zegar |
| Superatak 3                                          | Prędkość Gromu          | Dziki Gon                | Pięści Anubisa        | Dziewięć Ogonów              | Lot Feniksa           | Taniec na Lodzie | Splot | Kuźnia | Cofnięty Czas |
| Finisher 1                                           | Sąd Burzy                 | Wyrwana Dusza            | Waga Dusz               | Kwiat Wiśni                    | Serce Pożogi         | Lodowa Rzeźba | Kamienny Wzrok | Wykuty | Starość |
| Finisher 2                                           | Tysiąc Cięć             | Brama Otchłani          | Grobowiec               | Księżyc Cieni                 | Gniew Zaćmienia      | Pod Taflą | Jama Węży | Zawalony Tunel | Zatrzymany |
| Finisher 3 | Niebiańska Kuźnia | Własny Grób | Plaga Skarabeuszy | Teatr Cieni | Żywy Pomnik | Kula Śnieżna | Wylinka | Dłoń Góry | Kukułka |
| Finisher 4 | Ostatni Pojedynek | Marionetka | Klepsydra | Tysiąc Żurawi | Smocza Paszcza | Zimowy Walc | Pocałunek Żmii | Dzwon Podziemi | Północ |

Isvara, Zhaira, Gorvald i Orryn mają też własne zasady: Szron (rozdział 9), Truciznę (rozdział 10), Chwyt i pancerz (rozdział 11) oraz Echo (rozdział 12).

Gorvald dostaje też 90% obrażeń (`tough` w `CHARS`). Na ekranie wyboru celowo tego nie widać.

Pasek magii działa naprawdę: im wyższy, tym szybciej moc ładuje się sama (tabela `MAGIC` w `js/moves.js`). Paski siły i szybkości to tylko obrazek, a o prawdziwych wartościach decydują `pw` i `spd`.

---

## 3. Mechaniki wspólne

### 3.1. Sterowanie

| Akcja                  | Klawiatura | Pad                 |
| ---------------------- | ---------- | ------------------- |
| Ruch, skok, kucnięcie | A D, W, S  | krzyżak lub gałka |
| Cios lekki             | F          | X                   |
| Cios ciężki          | G          | Y                   |
| Moc specjalna          | H          | B                   |
| Blok                   | R          | LB                  |
| Unik                   | T          | RB                  |
| Wyrwanie się          | R + T      | LB + RB             |
| Superatak              | Y          | A                   |
| Pauza                  | Esc        | Start               |

**Telefon i tablet.** Gra sama wykrywa ekran dotykowy i zamiast klawiatury daje dotyk. Zawsze gra się z botem.

- Lewy kciuk: gałka pojawia się tam, gdzie dotkniesz. Góra to skok, dół to kucnięcie.
- Prawy kciuk: X, Y, B i A jak na padzie, a nad nimi BLOK i UNIK. Dotknięcie między BLOKIEM a UNIKIEM wciska oba naraz (wyrwanie się).
- B gaśnie, gdy brakuje mocy, a A świeci przy pełnym pasku.
- Pauza: znak pod zegarem albo sam zegar.
- Po naciśnięciu przycisku na podłączonym padzie steruje pad i przyciski znikają z ekranu. Dotknięcie ekranu przywraca dotyk.
- Uruchamianie: https://wojciechnosalgit.github.io/PixelFight/

Klawiatura ma jeden układ, więc obsługuje jednego gracza. Drugi gracz potrzebuje pada, inaczej jego miejsce zajmuje bot. W menu działają też strzałki i Enter, a na padzie A zatwierdza i B cofa. LT i RT są wolne.

Wyjście z trwającej walki („Wybór postaci” i „Zakończ mecz” w pauzie) wymaga potwierdzenia: TAK albo NIE. Zaznaczone jest NIE, a Esc lub B wraca do pauzy.

W grze pokazuje to okno „Sterowanie” z zakładkami Klawiatura i Pad. Wciśnięte klawisze i przyciski zapalają się tam na rysunku.

### 3.2. Zwykłe ciosy

Wszystkie postacie mają ten sam zestaw. Różnią się siłą, a Nekros i Ankhar mają własny trzeci cios lekki.

| Cios                 | Jak wykonać     | Nazwa w kodzie | Start / całość | Co robi                                                           |
| -------------------- | ---------------- | -------------- | ----------------- | ----------------------------------------------------------------- |
| Lekki 1              | lekki            | `L1`         | 6 / 21            | Początek serii                                                   |
| Lekki 2              | lekki, lekki     | `L2`         | 6 / 21            | Drugi cios serii                                                  |
| Lekki 3              | lekki ×3        | `L3`         | 9 / 40            | Pchnięcie, odrzuca; długi powrót (Nekros: 10 / 42)               |
| Ciężki             | ciężki         | `H`          | 15 / 40           | Mocny, wolny, odrzuca, mocno osłabia gardę                      |
| Podcięcie           | dół + ciężki | `sweep`      | 11 / 32           | Przewraca                                                         |
| Podrzut              | dół + lekki    | `launch`     | 9 / 36            | Wybija w górę; skok po trafieniu pozwala bić dalej w powietrzu |
| Lekki z powietrza    | lekki w skoku    | `aL`         | 5 / 24            | Szybki cios w locie                                               |
| Ciężki z powietrza | ciężki w skoku | `aH`         | 10 / do ziemi     | Spada ostrzem w dół, rani też przy lądowaniu                  |

**Obrażenia zwykłych ciosów**

| Cios                 | Vaelis | Nekros | Ankhar | Kage | Morgrath | Isvara | Zhaira | Gorvald | Orryn |
| -------------------- | ------ | ------ | ------ | ---- | -------- |---|---|---|---|
| Lekki 1 i 2          | 2,1    | 2,2    | 2,2    | 2,1  | 2,4      | 2,3 | 2,1 | 2,4 | 2,2 |
| Lekki 3              | 4,5    | 4,7    | 4,8    | 4,5  | 5,2      | 5,0 | 4,5 | 5,3 | 4,8 |
| Ciężki             | 9,6    | 9,9    | 10,1   | 9,5  | 10,9     | 10,5 | 9,5 | 11,1 | 10,1 |
| Podcięcie           | 6,1    | 6,3    | 6,4    | 6,1  | 7,0      | 6,7 | 6,1 | 7,1 | 6,4 |
| Podrzut              | 7,0    | 7,2    | 7,4    | 6,9  | 7,9      | 7,7 | 6,9 | 8,1 | 7,4 |
| Lekki z powietrza    | 5,2    | 5,4    | 5,5    | 5,2  | 6,0      | 5,7 | 5,2 | 6,1 | 5,5 |
| Ciężki z powietrza | 8,7    | 9,0    | 9,2    | 8,6  | 9,9      | 9,6 | 8,6 | 10,1 | 9,2 |

**Dźwięki zwykłych ciosów.** W miejsce `…` wchodzi nazwa postaci, np. `zamach-lekki-kage`.

| Moment                                                      | Pliki                                            |
| ----------------------------------------------------------- | ------------------------------------------------ |
| Zamach: wszystkie ciosy oprócz ciężkiego z ziemi         | `bron/zamach-lekki-…`                         |
| Zamach: ciężki z ziemi                                    | `bron/zamach-ciezki-…`                        |
| Trafienie: lekki 1, lekki 2, podcięcie, lekki z powietrza  | `walka/trafienie-lekkie` + `bron/ostrze-…`  |
| Trafienie: lekki 3, ciężki, podrzut, ciężki z powietrza | `walka/trafienie-ciezkie` + `bron/ostrze-…` |
| Uderzenie w ziemię po ciężkim z powietrza                | `walka/trafienie-ciezkie`                      |

### 3.3. Łączenie ciosów (combo)

- Seria lekkich: lekki 1 → lekki 2 → lekki 3. Kolejny cios wychodzi tylko po czystym trafieniu: pudło i blok przerywają serię.
- Po trzecim lekkim trafiony odzyskuje kontrolę ok. 6 klatek przed atakującym, więc samo klepanie lekkiego się nie zapętla. Serię warto skończyć ciężkim ciosem, mocą albo superatakiem.
- Po trafieniu zwykłym ciosem można go przerwać mocą specjalną albo superatakiem. Lekkie ciosy można też przerwać ciężkim.
- Mocy specjalnej nie da się przerwać innym ciosem.
- Każde kolejne trafienie w combo zadaje o 10% mniej niż poprzednie.
- Cios, który trafi najwyżej 10 klatek po odzyskaniu kontroli, nadal należy do tego samego combo, o ile trafiony nie zdążył zaatakować, skoczyć ani zrobić uniku.
- Pierwsze 5 trafień combo ogłusza w pełni, każde następne o 12 punktów procentowych krócej (najmniej 30%). Dzięki temu rywal zawsze w końcu się uwolni.
- Podbity przeciwnik spada coraz szybciej z każdym trafieniem w powietrzu, więc combo nie może trwać bez końca.
- Dźwięk: `sygnaly/combo`, od drugiego trafienia, za każdym razem wyżej.

### 3.4. Obrona i ruch

| Mechanika                   | Jak działa                                                                                                                                                                                                                                                                                                                                                                                | Dźwięk                                              |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| Blok                        | Działa tylko od przodu. Zwykły cios nie zabiera życia, moc zabiera 1,6, ale nigdy ostatniego punktu                                                                                                                                                                                                                                                                                     | `walka/blok`                                        |
| Garda                       | Pasek 100 punktów, pełny świeci na złoto. Zwykły cios zabiera 13, ciężki 34, moce 8–40. Odnawia się, gdy nie blokujesz. Po zablokowaniu lekkiego ciosu broniący się może oddać ok. 6 klatek wcześniej niż atakujący                                                                                                                                                                                                                                                                                      |                                                       |
| Złamana garda              | Przy zerze postać jest ogłuszona na 78 klatek (1,3 s)                                                                                                                                                                                                                                                                                                                                    | `walka/garda-zlamana`                               |
| Parada                      | Blok wciśnięty najwyżej 8 klatek przed ciosem. Ogłusza atakującego na 34 klatki, odbija pociski, daje 15 mocy                                                                                                                                                                                                                                                                         | `walka/parada`                                      |
| Starcie ostrzy              | Dwa ciosy bronią trafiają na siebie: obaj odskakują i dostają po 6 mocy                                                                                                                                                                                                                                                                                                                | `walka/starcie-ostrzy`                              |
| Zderzenie pocisków         | Oba wybuchają                                                                                                                                                                                                                                                                                                                                                                             | `magia/wybuch` + `magia/wybuch-bas`               |
| Unik                        | Przez 9 klatek nic nie trafia; raz także w powietrzu                                                                                                                                                                                                                                                                                                                                      | `ruch/unik`                                         |
| Skok / lądowanie           |                                                                                                                                                                                                                                                                                                                                                                                            | `ruch/skok` / `ruch/ladowanie` + `ruch/krok-…` |
| Chodzenie                   |                                                                                                                                                                                                                                                                                                                                                                                            | `ruch/krok-…`                                      |
| Upadek                      | Podbity przeciwnik odbija się od ziemi, potem leży                                                                                                                                                                                                                                                                                                                                       | `ruch/ladowanie` (także przy odbiciu)              |
| Uderzenie o ścianę        | Mocno odrzucony odbija się od krawędzi areny                                                                                                                                                                                                                                                                                                                                             | `walka/trafienie-ciezkie`                           |
| Odepchnięcie przy ścianie | Gdy ściana zatrzyma trafionego lub blokującego, o tyle samo cofa się ten, kto uderzył z bliska. Pociski nie odpychają strzelającego                                                                                                                                                                                                                                                  |                                                       |
| Wyrwanie się               | Blok i unik wciśnięte naraz, koszt 40 mocy (dwie kreski paska). Odrzuca rywala stojącego bliżej niż 110 pikseli, nie zadaje obrażeń, kasuje jego pociski w pobliżu i przez 26 klatek chroni przed ciosami. Działa też w trakcie obrywania i w powietrzu; wtedy wystarczy wcisnąć unik przy trzymanym bloku. Nie działa po złamaniu gardy, na leżąco i w trakcie superataku | `magia/krag-gromow` + `magia/wybuch-bas`          |
| Wstawanie                   | Leżącego nie da się trafić, wstający jest chroniony                                                                                                                                                                                                                                                                                                                                   |                                                       |
| Chwyt (tylko Gorvald) | Omija blok. Ratuje skok, unik, kontra Kage albo szybki cios przed złapaniem. Nie łapie w powietrzu, na leżąco, przy wstawaniu ani przez 12 klatek po otrzymaniu ciosu, więc nie da się go wpleść w serię | `magia/chwyt` |
| Pancerz (tylko Gorvald) | W trakcie ciężkiego ciosu z ziemi znosi jeden lekki cios. Obrażenia wchodzą, ale zamach trwa dalej. Drugi lekki, ciężki, moc i superatak przerywają go normalnie | `magia/kamien` |
| Spowolnienie (tylko Orryn) | W kręgu Zatrzymanej Chwili rywal chodzi, skacze i atakuje o połowę wolniej, a nad głową ma mały zegar. Blok działa normalnie. Mija od razu po wyjściu z kręgu | `magia/zatrzymana-chwila` |

### 3.5. Moc i superatak

- Walkę zaczyna się z 30 mocy na 100. Każda runda znów zaczyna się od 30, niezależnie od tego, ile mocy zostało.
- Moc rośnie sama (ok. 2,7 na sekundę, przy magii 5 o 8% szybciej, przy magii 3 o 7% wolniej), za zadane i otrzymane obrażenia, za parady i starcia.
- Każda postać ma pięć mocy: sam przycisk, do przodu (w stronę rywala), do tyłu, w dół i w skoku.
- Moc specjalna kosztuje 20 (Echo Orryna 10), superatak wymaga pełnego paska i zużywa go całego.
- Każda postać ma trzy superataki. Gra losuje je z puli: wylosowany odpada, następny jest losowany z pozostałych, a gdy pula się skończy, wszystko zaczyna się od nowa. Każdy gracz ma własną pulę, osobną dla każdej postaci. Pula przechodzi do kolejnych rund i meczów, a odświeżenie strony ją zeruje. Wszystkie trzy zadają tyle samo obrażeń.
- **Superatak 1** to szarża lub cios z bliska i pięć czarnych kadrów z cięciem (Orryn ma zamiast nich dwanaście cięć na tarczy zegara).
- **Superatak 2** to fala mocy, która biegnie po ziemi na ok. 300 pikseli. Można ją przeskoczyć. Po trafieniu zaczyna się wielkie przyzwanie na cały ekran, a życie schodzi na jego końcu.
- **Superatak 3** zaczyna się taką samą falą mocy. Po trafieniu następuje szybka scena w ruchu: seria ciosów z wielu stron, a kamera goni akcję. Życie też schodzi na końcu.
- Superataku nie da się sparować ani skontrować. Można go zablokować tylko z pełnym paskiem gardy (świeci wtedy na złoto), a garda i tak pęka. Gdy brakuje choćby odrobiny, superatak przechodzi przez blok. Zostaje unik, skok, odsunięcie się albo wyrwanie się.
- Rozpędzonego superataku nic nie przerwie: do chwili uderzenia atakującego nie ruszają ciosy, moce ani pociski. W tym czasie rywal nie może odpalić swojego: pojawia się napis „RYWAL PIERWSZY”, a jego moc zostaje. Gdy superatak chybi, rywal może od razu odpowiedzieć własnym.
- Superatak nie wystartuje, gdy rywal leży, wstaje albo jest jeszcze chroniony tuż po wstaniu. Pojawia się napis „RYWAL LEŻY”, a moc zostaje.
- Gdy superatak nie wejdzie, napis mówi dlaczego: „UNIK!”, „PUDŁO!” albo „GARDA ZŁAMANA!”.
- Dźwięki: `sygnaly/superatak-gotowy` przy pełnym pasku, `sygnaly/brak-mocy` przy próbie bez mocy.

**Przebieg dźwięków superataku 1:**

| Moment                             | Pliki                                                                                                           |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Zatrzymanie czasu, krąg           | `magia/ladowanie-mocy`                                                                                        |
| Dwa błyski mocy                   | 2× dźwięk żywiołu postaci (u Vaelisa `magia/piorun`)                                                     |
| Start ataku                        | `bron/zamach-ciezki-…` + dźwięk żywiołu, zaraz potem `ruch/unik`                                       |
| Pięć czarnych kadrów z cięciem | 5× **kadr cięcia** (opis niżej)                                                                        |
| Wybuch na końcu                   | `magia/wybuch` + `magia/wybuch-bas` + dźwięk żywiołu + `walka/trafienie-ciezkie` + `bron/ostrze-…` |

**Przebieg dźwięków superataków 2 i 3:** początek jest taki sam (krąg i dwa błyski mocy). Fala po ziemi to `wybuch` + `wybuch-bas` + dźwięk żywiołu, a każde trafienie w trakcie sceny to `trafienie-lekkie` lub `trafienie-ciezkie` + `ostrze-…`. Na końcu gra wybuch jak w superataku 1. Pozostałe dźwięki są opisane przy postaciach.

**Kadr cięcia** to czarny ekran z samymi konturami. Zawsze gra `bron/ciecie` + `walka/trafienie-ciezkie` + `bron/ostrze-…`. Pojawia się także w finisherach.

### 3.6. Finishery

Po ostatnim potrzebnym zwycięstwie pojawia się napis „DOBIJ GO!” i zwycięzca ma 9 sekund na wybór jednego z czterech finisherów:

| Przycisk | Klawiatura | Pad i telefon | Finisher |
|---|---|---|---|
| Moc | H | B | 1 |
| Cios ciężki | G | Y | 2 |
| Cios lekki | F | X | 3 |
| Superatak | Y | A | 4 |

Nazwy czterech finisherów i ich przyciski są wypisane pod napisem. Wybór działa dopiero wtedy, gdy ta lista się pokaże (po sekundzie), żeby ciosy wciskane jeszcze z ostatniej serii nie odpaliły finishera przypadkiem. Pasek mocy nie jest potrzebny. Bot losuje z czterech.

**Wspólne dźwięki każdego finishera:**

| Moment                        | Pliki                                                                               |
| ----------------------------- | ----------------------------------------------------------------------------------- |
| Napis „DOBIJ GO!”           | `sygnaly/gong`, potem trzy razy `sygnaly/bicie-serca`                          |
| Start finishera               | `sygnaly/gong`                                                                    |
| Doskok, gdy rywal stoi daleko | `ruch/unik`                                                                       |
| Napis z nazwą finishera      | `sygnaly/gong`, chwilę później dźwięk żywiołu (u Vaelisa `magia/piorun`) |

W rozpiskach postaci te cztery momenty są pominięte.

### 3.7. Pozostałe dźwięki meczu

| Moment                              | Pliki                                                              |
| ----------------------------------- | ------------------------------------------------------------------ |
| Przedstawienie postaci przed walką | dźwięk żywiołu (u Vaelisa `magia/piorun`)                    |
| Początek rundy, koniec czasu       | `sygnaly/gong`                                                   |
| „WALCZ!”                          | `walka/starcie-ostrzy`                                           |
| K.O.                                | `magia/wybuch` + `magia/wybuch-bas`                            |
| Mało życia                        | `sygnaly/bicie-serca` (trzy uderzenia przy spadku poniżej 25 i znów poniżej 12)        |
| Zegar                               | `sygnaly/tykanie` (10–4 s), `sygnaly/tykanie-koniec` (3–1 s) |

### 3.8. Kampania i Trening

Dwa tryby dla jednego gracza, dostępne z menu głównego. Zwykły pojedynek i gra online działają bez nich tak samo jak wcześniej.

**Kampania.** Wspinasz się na wieżę (w kodzie `Tower`). Walczysz po kolei z ośmioma rywalami (losowa kolejność, każdy na swojej arenie, ostatni zawsze Orryn, strażnik wieży), a na szczycie czeka Twój Cień: mroczna wersja Twojej postaci. Walka na piętrze trwa do dwóch wygranych rund, a z Cieniem do trzech.

| Trudność | Próby | Boty na piętrach | Twój Cień |
|---|---|---|---|
| Łatwa | 5 | 1–6 łatwy, 7–8 normalny | bot normalny, dostaje 95% obrażeń |
| Normalna | 3 | 1–2 łatwy, 3–7 normalny, 8 trudny | bot trudny, siła +5%, dostaje 90% obrażeń |
| Trudna | 2 | 1–2 normalny, 3–8 trudny | bot trudny, siła +15%, dostaje 80% obrażeń |

- Przegrana albo poddanie piętra zabiera jedną próbę. Po ostatniej Wieża zaczyna się od nowa. Remis powtarza rundę i nic nie kosztuje.
- Postęp zapisuje się sam po każdym piętrze. „Zapisz i wyjdź” (na wieży i w pauzie) wraca do menu bez utraty próby, a przerwane piętro zaczyna się od nowa.
- Można mieć do sześciu zapisanych kampanii naraz, także kilka tą samą postacią. Gdy jest jakiś zapis, w menu zamiast „Kampania” są „Wczytaj kampanię” (lista zapisów, od ostatnio granej) i „Nowa kampania”. Zapis znika po zdobyciu wieży, po utracie ostatniej próby albo przez „Usuń zapis”. Gdy nie ma miejsca, „Nowa kampania” prosi o usunięcie jednego.
- **Postacie odblokowuje się po kolei**, ale tylko w kampanii. W zwykłej walce, treningu i online dostępni są wszyscy. Na start są Vaelis, Kage i Ankhar. Przejście wieży uwalnia następną postać: Vaelis → Isvara → Gorvald, Kage → Zhaira → Morgrath, Ankhar → Nekros. Orryn dochodzi po zdobyciu wieży ośmioma innymi postaciami.
- Nagrody: poziom łatwy daje postać, normalny postać i **złotą zbroję**, a trudny postać, złotą i **mroczną**. Zbroja zmienia tylko wygląd i jest tej postaci, która zdobyła wieżę. Nagrodę widać pod trudnością i na ekranie wieży, już zdobyta jest szara. Zbroję wybiera się w wierszu „Zbroja” na ekranie wyboru; online zbroje są zawsze zwykłe.
- Twój Cień czeka na arenie Twojej postaci. Orryn nie ma własnej, więc walczy z nim w Mieście Zaćmienia.
- **Historia:** każda postać ma własny wstęp, rozmowy przed walką i po wygranej z każdym rywalem, rozmowę z Cieniem i zakończenie. Enter / A pokazuje następną kwestię, a Esc / B pomija całą rozmowę (na telefonie dotknięcie ekranu i przycisk „Pomiń”). Po przegranej rozmowa przed walką już się nie powtarza.
- Gwiazdka na portrecie oznacza zdobytą Wieżę, czerwona: na poziomie trudnym.
- Zapis leży w przeglądarce (`localStorage`, klucz `pixelfight-wieza`). Wyczyszczenie danych przeglądarki go usuwa.

**Trening.** Walka bez końca i bez zegara: nikt nie ginie, a życie wraca chwilę po serii. Na ekranie widać obrażenia ostatniego ciosu, całej serii i rekord, a na komputerze także ostatnio naciśnięte przyciski. W pauzie ustawia się:

| Opcja | Wartości |
|---|---|
| Rywal | stoi, kuca, skacze, blokuje, paruje, bije, używa mocy, superatak, bot łatwy, normalny, trudny |
| Moc | zwykła, bez końca |
| Superatak | losowy albo jeden z trzech |
| Zasięg ciosów | ukryty, widoczny (niebieska ramka: tu można trafić, czerwona: cios trafia) |
| Przyciski | ukryte, widoczne |

„Finishery” od razu ustawia chwilę „DOBIJ GO!”. Klawisz Backspace ustawia obie postacie od nowa.

---

## 4. Vaelis — Rycerz Burzy

**Kim jest:** szybki rycerz w srebrnej zbroi z błękitną peleryną i pióropuszem na hełmie. Walczy mieczem i błyskawicami. Drugi kolor: zielony.

**Styl gry:** szybki i wszechstronny. Szybko skraca dystans, a wybuch wokół siebie chroni go, gdy ktoś podejdzie za blisko.

**Dźwięki stałe**

| Rola                    | Plik                                                         |
| ----------------------- | ------------------------------------------------------------ |
| Zamach lekki / ciężki | `bron/zamach-lekki-vaelis` / `bron/zamach-ciezki-vaelis` |
| Broń przy trafieniu    | `bron/ostrze-vaelis`                                       |
| Kroki                   | `ruch/krok-vaelis`                                         |
| Żywioł                | `magia/prad`; duże pioruny `magia/piorun`               |

Dźwięki błyskawic Vaelisa (`prad`, `piorun`, `fala-blyskawic`, `szarza-blyskawic`, `wznoszacy-grom`, `wybuch-gromu`, `smok-burzy`) oraz `miecz-z-nieba` stworzył autor gry.

### Moce specjalne

| Moc                            | Nazwa w kodzie                | Obrażenia | Start / całość | Co robi                                                                                                                                  |
| ------------------------------ | ----------------------------- | ---------- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Fala błyskawic (sam przycisk) | `vaelisS`, `Game.shoot`   | 7,9        | 15 / 38           | Szybki pocisk. Odrzuca, nie przewraca                                                                                                    |
| Szarża (do przodu)            | `vaelisF`                   | 9,6        | 11 / 42           | Błyskawiczne pchnięcie przez pół ekranu, przebiega przez rywala                                                                      |
| Wybuch gromu (w dół)         | `vaelisD`, `Game.nova`    | 10,5       | 16 / 48           | Pioruny dookoła, trafia z obu stron                                                                                                     |
| Piorun z nieba (w powietrzu)   | `vaelisA`, `Game.skyBolt` | 9,6        | 28 / 40           | Zawisa w locie, piorun uderza tam, gdzie zmierza rywal                                                                                   |
| Wznoszący Grom (do tyłu)     | `vaelisB`                   | 8,7        | 8 / do ziemi      | Wyskakuje z cięciem w górę i wybija rywala. Po trafieniu można bić dalej w powietrzu, po pudle ląduje ciężko i jest odsłonięty |

| Moc             | Na starcie                          | W trakcie                             | Przy trafieniu                                                                     |
| --------------- | ----------------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------- |
| Fala błyskawic | `zamach-ciezki-vaelis` + `prad` | `fala-blyskawic` (wystrzał)        | `prad` + `trafienie-ciezkie` + `ostrze-vaelis` + `wybuch` + `wybuch-bas` |
| Szarża         | `zamach-ciezki-vaelis` + `prad` | `unik` + `szarza-blyskawic`       | `prad` + `trafienie-ciezkie` + `ostrze-vaelis`                               |
| Wybuch gromu    | `zamach-ciezki-vaelis` + `prad` | `wybuch-gromu` | `prad` + `trafienie-ciezkie` + `ostrze-vaelis`                               |
| Piorun z nieba  | `zamach-ciezki-vaelis` + `prad` | `piorun`                            | `prad` + `trafienie-ciezkie` + `ostrze-vaelis`                               |
| Wznoszący Grom | `zamach-ciezki-vaelis` + `prad` | `wznoszacy-grom`                    | `prad` + `trafienie-ciezkie` + `ostrze-vaelis`                               |

### Superatak 1: Grom Ostateczny (`vaelisU`)

Długa szarża przez ponad pół areny, 26,2 obrażeń. Dźwięki według wspólnego przebiegu z punktu 3.5, żywioł `magia/prad`.

### Superatak 2: Smok Burzy (`vaelisV`, scena `+vaelis`)

Fala po ziemi i przyzwanie, 26,2 obrażeń.

| Co się dzieje                          | Dźwięki                                 |
| --------------------------------------- | ----------------------------------------- |
| Nadciągają chmury i deszcz            | `piorun` + `gong`                     |
| Piorun uderza w miecz                   | `piorun`                                |
| Smok z błyskawic przelatuje nad areną | `smok-burzy` + `szarza-blyskawic` |
| Oplata rywala i razi go prądem         | 9 trafień, co trzecie z `prad`         |
| Odlatuje w chmury                       | `ladowanie-mocy`                        |
| Spada na rywala z nieba                 | `piorun` + `wybuch-gromu`, 5 trafień  |

### Superatak 3: Prędkość Gromu (`vaelisW`, scena `+vaelis3`)

Fala po ziemi i szybka scena w ruchu, 26,2 obrażeń.

| Co się dzieje                                    | Dźwięki                                                  |
| ------------------------------------------------- | ---------------------------------------------------------- |
| Szarża wybija rywala w powietrze                 | `szarza-blyskawic` + `piorun`                          |
| Vaelis ściga go jako błyskawica, coraz szybciej | 19 trafień, na zmianę `prad` i `zamach-lekki-vaelis` |
| Miecz zmienia się w olbrzymie ostrze             | `ladowanie-mocy` + `wybuch-gromu` + `piorun`          |
| Wbija rywala w ziemię                            | `szarza-blyskawic`, potem `piorun` + `wybuch`        |
| Pioruny rozchodzą się na boki                   | `prad`                                                   |

### Finisher 1: Sąd Burzy (`vaelis0`)

| Co się dzieje                      | Dźwięki                           |
| ----------------------------------- | ----------------------------------- |
| Unosi miecz i zbiera moc            | `ladowanie-mocy`                  |
| Trzy pioruny uderzają w miecz      | 3× `piorun`                      |
| Przebiega przez rywala              | `unik` + `zamach-ciezki-vaelis` |
| Cięcia na czarnym tle              | 3× kadr cięcia                    |
| Cisza, klęka plecami do rywala     | `bicie-serca`                     |
| Rywal rozsuwa się na pół         | `ciecie`                          |
| Pioruny rozrywają górną połowę | `piorun`                          |
| Dolna połowa się rozpada          | `roztrzaskanie`                   |

### Finisher 2: Tysiąc Cięć (`vaelis1`)

| Co się dzieje                          | Dźwięki                                                                          |
| --------------------------------------- | ---------------------------------------------------------------------------------- |
| Zbiera moc                              | `ladowanie-mocy`                                                                 |
| Znika                                   | `prad`                                                                           |
| 17 cięć z teleportów, coraz szybciej | na zmianę `ciecie` i `trafienie-lekkie`, 2× kadr cięcia                     |
| Rywal zamarza                           | `prad`, potem `bicie-serca`                                                    |
| Lód pęka                              | `roztrzaskanie` + `wybuch` + `wybuch-bas`, na koniec znów `roztrzaskanie` |

### Finisher 3: Niebiańska Kuźnia (`vaelis2`)

| Co się dzieje | Dźwięki |
|---|---|
| Zbiera moc, nadciągają chmury | `ladowanie-mocy` + `piorun` |
| Cztery uderzenia: z każdym piorunem rośnie w niebie kawałek olbrzymiego miecza | 4× `piorun` + `starcie-ostrzy` + `parada` |
| Miecz obraca się sztychem w dół nad rywalem | `gong`, `zamach-ciezki-vaelis`, potem `bicie-serca` |
| Spada i przygważdża rywala | kadr cięcia, `wybuch` + `miecz-z-nieba` |
| Vaelis wskakuje na jelec i opiera się o rękojeść: cisza | `skok`, `ladowanie`, `bicie-serca` |
| Pioruny schodzą po mieczu, rywal wybucha | `piorun`, `wybuch` + `roztrzaskanie` + `wybuch-gromu` |

### Finisher 4: Ostatni Pojedynek (`vaelis3`)

| Co się dzieje | Dźwięki |
|---|---|
| Obaj odchodzą na dwa końce, zaczyna padać | `piorun` |
| Zbliżenie na jednego, potem na drugiego | `bicie-serca` |
| Jedno minięcie w świetle błyskawicy | `piorun` + `unik` + `starcie-ostrzy` + `ciecie` |
| Cisza. Obaj zastygają po cięciu, plecami do siebie | — |
| Rywal prostuje się, jakby wygrał, i dopiero wtedy widać cięcie | `bicie-serca`, potem `ciecie` |
| Sześć piorunów naraz rozrywa go na strzępy | `piorun` + `wybuch` + `wybuch-gromu` + `roztrzaskanie` |

---

## 5. Nekros — Żniwiarz Dusz

**Kim jest:** szkielet w ciemnozielonym płaszczu z kosą i zieloną poświatą dusz. Drugi kolor: fioletowy.

**Styl gry:** podstępny. Pojawia się za plecami, atakuje z daleka i jako jedyny potrafi się leczyć.

**Dźwięki stałe**

| Rola                    | Plik                                                         |
| ----------------------- | ------------------------------------------------------------ |
| Zamach lekki / ciężki | `bron/zamach-lekki-nekros` / `bron/zamach-ciezki-nekros` |
| Broń przy trafieniu    | `bron/ostrze-nekros`                                       |
| Kroki                   | `ruch/krok-nekros`                                         |
| Żywioł                | `magia/dusza`                                              |

**Własny zwykły cios:** trzeci lekki (`nekrosL3`) to szerokie cięcie kosą zamiast pchnięcia. Start 10, całość 32.

### Moce specjalne

| Moc                            | Nazwa w kodzie               | Obrażenia                    | Start / całość | Co robi                                                                                                                              |
| ------------------------------ | ---------------------------- | ----------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Wracająca kosa (sam przycisk) | `nekrosS`, `Game.shoot`  | 6,3 za trafienie, 12,6 za oba | 15 / 40           | Kosa leci, zawraca i może trafić drugi raz                                                                                         |
| Teleport (do przodu)           | `nekrosF`                  | 9,9                           | 21 / 50           | Znika na 9 klatek i tnie zza pleców rywala. Znikniętego nie da się trafić                                                        |
| Ręce z ziemi (w dół)        | `nekrosD`, `Game.hands`  | 9,0                           | 36 / 46           | Chwyta rywala z dowolnej odległości i leczy Nekrosa o 60% obrażeń (5,4)                                                          |
| Wirująca kosa (w powietrzu)   | `nekrosA`                  | 9,9                           | 7 / 40            | Obrót z kosą w locie, trafia z obu stron                                                                                           |
| Głodna Dusza (do tyłu)       | `nekrosB`, `Game.hunter` | 6,3                           | 16 / 40           | Duch sam goni rywala przez ok. 3 sekundy. Można go zablokować, odbić paradą albo rozbić ciosem lub pociskiem. Naraz tylko jeden |

| Moc             | Na starcie                           | W trakcie                                                                  | Przy trafieniu                                                               |
| --------------- | ------------------------------------ | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Wracająca kosa | `zamach-ciezki-nekros` + `dusza` | `rzut-kosa` (wyrzut), potem co 14 klatek `zamach-lekki-nekros`         | `dusza` + `trafienie-ciezkie` + `ostrze-nekros`                        |
| Teleport        | `zamach-ciezki-nekros` + `dusza` | `teleport` (zniknięcie), `dusza` (pojawienie się)                    | `dusza` + `trafienie-ciezkie` + `ostrze-nekros`                        |
| Ręce z ziemi   | `zamach-ciezki-nekros` + `dusza` | `rece-z-ziemi` (wezwanie), potem `dusza` + `wybuch` + `wybuch-bas` | `dusza` + `trafienie-ciezkie` + `ostrze-nekros`                        |
| Wirująca kosa  | `zamach-ciezki-nekros` + `dusza` | `wirujaca-kosa`                                                          | `dusza` + `trafienie-ciezkie` + `ostrze-nekros`                        |
| Głodna Dusza   | `zamach-ciezki-nekros` + `dusza` | `glodna-dusza`                                                           | `dusza` + `trafienie-ciezkie` + `ostrze-nekros` + `ugryzienie-duszy` |

### Superatak 1: Ostatnie Żniwa (`nekrosU`)

Długa szarża z kosą i smugą dusz, 27,0 obrażeń. Dźwięki według punktu 3.5, żywioł `magia/dusza`.

### Superatak 2: Król Umarłych (`nekrosV`, scena `+nekros`)

Fala po ziemi i przyzwanie, 27,0 obrażeń.

| Co się dzieje              | Dźwięki                                                 |
| --------------------------- | --------------------------------------------------------- |
| Z ziemi wyrastają ręce    | `gong` + `rece-z-ziemi`                               |
| Wstaje olbrzymi żniwiarz   | `ladowanie-mocy`                                        |
| Przez ekran pędzą czaszki | `dusza` + `teleport`, 9 trafień                      |
| Trzy cięcia wielkiej kosy  | 3× `rzut-kosa` + `zamach-ciezki-nekros` + `ciecie` |
| Dusze uchodzą z rywala     | `bicie-serca`                                           |

### Superatak 3: Dziki Gon (`nekrosW`, scena `+nekros3`)

Fala po ziemi i szybka scena w ruchu, 27,0 obrażeń.

| Co się dzieje                                                         | Dźwięki                                                                                                 |
| ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Nekros wzywa jeźdźców                                               | `gong` + `rece-z-ziemi`, potem `dusza` + `teleport`                                               |
| Trzy fale widmowych jeźdźców, każda z innej strony niż poprzednia | 18 trafień, `zamach-ciezki-nekros` lub `dusza`, a na początku drugiej i trzeciej fali `rzut-kosa` |
| Nekros dosiada olbrzymiego konia                                       | `ladowanie-mocy` + `wybuch`, potem `bicie-serca`                                                    |
| Cięcie kosą w galopie                                                | `rzut-kosa`, potem `ciecie`                                                                           |
| Niesie rywala przez arenę i ciska nim o ziemię                       | `roztrzaskanie` + `dusza`                                                                             |

### Finisher 1: Wyrwana Dusza (`nekros0`)

| Co się dzieje                            | Dźwięki                      |
| ----------------------------------------- | ------------------------------ |
| Wyciąga rękę i zbiera moc              | `ladowanie-mocy`             |
| Rywal unosi się, dusza wychodzi z ciała | kilka razy `dusza`           |
| Zamach kosą                              | `zamach-ciezki-nekros`       |
| Kosa przecina duszę                      | 2× kadr cięcia, `ciecie`   |
| Dusza się rozpada                        | `roztrzaskanie` + `dusza`  |
| Puste ciało spada i klęka               | `ladowanie`, `bicie-serca` |
| Ciało rozsypuje się w pył              | `garda-zlamana`              |

### Finisher 2: Brama Otchłani (`nekros1`)

| Co się dzieje                       | Dźwięki                                |
| ------------------------------------ | ---------------------------------------- |
| Zbiera moc                           | `ladowanie-mocy`                       |
| Uderza w ziemię, otwiera się krąg | `wybuch` + `wybuch-bas` + `dusza`  |
| Wyrastają ręce i wielka czaszka    | `ogien` + `gong`                     |
| Ręce chwytają rywala               | kadr cięcia                             |
| Cztery szarpnięcia w głąb         | 4× `trafienie-ciezkie` + `dusza`    |
| Cisza                                | `bicie-serca`                          |
| Brama się zatrzaskuje               | `wybuch` + `wybuch-bas` + `piorun` |

### Finisher 3: Własny Grób (`nekros2`)

| Co się dzieje | Dźwięki |
|---|---|
| Wbija kosę, z ziemi wyrasta nagrobek | `ladowanie-mocy`, `wybuch`, `rece-z-ziemi` + `sarkofag` |
| Na kamieniu litera po literze pojawia się imię rywala | `tykanie-koniec` na każdą literę |
| Kościotrupy wciągają go pod ziemię | `rece-z-ziemi`, 3× `trafienie-ciezkie`, kadr cięcia, `sarkofag` |
| Nekros kładzie na grobie różę i odchodzi | `bicie-serca` + `dusza` |
| Z ziemi wystrzeliwuje ręka | `garda-zlamana` + `rece-z-ziemi` |
| Nekros, nawet się nie oglądając, uderza kosą: grób wybucha, kamień pęka | `wybuch` + `gong` + `roztrzaskanie` |

### Finisher 4: Marionetka (`nekros3`)

| Co się dzieje | Dźwięki |
|---|---|
| Z góry wysuwa się ręka śmierci z krzyżakiem, nici łapią rywala | `dusza`, `glodna-dusza`, `bicz-pustyni` |
| Rywal tańczy, Nekros dyryguje | pozytywka grana przez grę + `tykanie` |
| Widmowa kosa przecina nici jedna po drugiej, za każdym razem opada jedna kończyna | 4× `rzut-kosa` + `ciecie` |
| Zostaje nić, na której wisi głowa: cisza i ostatnie cięcie | `bicie-serca`, kadr cięcia |
| Ciało rozpada się na części, głowa toczy się pod nogi Nekrosa | `garda-zlamana`, `ladowanie`, `tykanie-koniec` |
| Uderzenie kosą zamienia wszystko w dusze | `wybuch` + `roztrzaskanie` + `gong` |

---

## 6. Ankhar — Strażnik Piasków

**Kim jest:** wojownik z głową szakala, w ciemnej zbroi ze złotem i turkusową peleryną. Walczy włócznią i piaskiem. Drugi kolor: biała zbroja z czerwienią i turkusową mocą.

**Styl gry:** kontroluje pole walki. Unieruchamia rywala, podrzuca go i dobija; ma najdłuższe pchnięcie w grze.

**Dźwięki stałe**

| Rola                    | Plik                                                         |
| ----------------------- | ------------------------------------------------------------ |
| Zamach lekki / ciężki | `bron/zamach-lekki-ankhar` / `bron/zamach-ciezki-ankhar` |
| Broń przy trafieniu    | `bron/ostrze-ankhar`                                       |
| Kroki                   | `ruch/krok-ankhar`                                         |
| Żywioł                | `magia/piasek`                                             |

**Własny zwykły cios:** trzeci lekki (`ankharL3`) sięga dalej niż u innych: 78 pikseli zamiast 70.

### Moce specjalne

| Moc                                 | Nazwa w kodzie                  | Obrażenia | Start / całość | Co robi                                                                                                        |
| ----------------------------------- | ------------------------------- | ---------- | ----------------- | -------------------------------------------------------------------------------------------------------------- |
| Trąba piaskowa (sam przycisk)      | `ankharS`, `Game.whirl`     | 8,3        | 16 / 42           | Wolny pocisk przy ziemi, wysoko podrzuca. Znika po 85 klatkach                                                 |
| Przejście pod piaskiem (do przodu) | `ankharF`                     | 10,1       | 19 / 50           | Znika na 12 klatek, wyskakuje przy rywalu i wybija go w górę. Ukrytego nie da się trafić                   |
| Ruchome piaski (w dół)            | `ankharD`, `Game.quicksand` | 5,5        | 38 / 44           | Unieruchamia na 56 klatek (ok. 0,9 s) z dowolnej odległości                                                  |
| Włócznie z nieba (w powietrzu)    | `ankharA`, `Game.spears`    | 9,2        | 26 / 40           | Trzy włócznie wokół rywala, jedna po drugiej; trafić może tylko jedna                                    |
| Bicz Pustyni (do tyłu)             | `ankharB`                     | 5,1        | 14 / 46           | Sięga 250 pikseli i przyciąga rywala pod włócznię; zdąży się go trafić serią. Można go przeskoczyć |

| Moc                     | Na starcie                            | W trakcie                                      | Przy trafieniu                                         |
| ----------------------- | ------------------------------------- | ---------------------------------------------- | ------------------------------------------------------ |
| Trąba piaskowa         | `zamach-ciezki-ankhar` + `piasek` | `wir-piasku`                                 | `piasek` + `trafienie-ciezkie` + `ostrze-ankhar` |
| Przejście pod piaskiem | `zamach-ciezki-ankhar` + `piasek` | `unik` (zanurzenie), `piasek` (wynurzenie) | `piasek` + `trafienie-ciezkie` + `ostrze-ankhar` |
| Ruchome piaski          | `zamach-ciezki-ankhar` + `piasek` | `piasek`                                     | `piasek` + `trafienie-lekkie` + `ostrze-ankhar`  |
| Włócznie z nieba      | `zamach-ciezki-ankhar` + `piasek` | 3× `wlocznia-z-piasku`                      | `piasek` + `trafienie-ciezkie` + `ostrze-ankhar` |
| Bicz Pustyni            | `zamach-ciezki-ankhar` + `piasek` | `bicz-pustyni`                               | `piasek` + `trafienie-lekkie` + `ostrze-ankhar`  |

### Superatak 1: Gniew Pustyni (`ankharU`, `Game.dune`)

Szarża z potężnym cięciem, 28,5 obrażeń. Dźwięki według punktu 3.5, żywioł `magia/piasek`. Po ostatnim cięciu (a także po chybieniu i bloku) przetacza się fala piachu: `piasek` + `wir-piasku` + `wybuch` + `wybuch-bas`.

### Superatak 2: Oko Słońca (`ankharV`, scena `+ankhar`)

Fala po ziemi i przyzwanie, 28,5 obrażeń.

| Co się dzieje                         | Dźwięki                                       |
| -------------------------------------- | ----------------------------------------------- |
| Wyrastają piramidy, wschodzi słońce | `gong` + `wir-piasku`                       |
| Spadają cztery obeliski               | 4× `sarkofag` + `wybuch` + `wybuch-bas`  |
| Oko się otwiera                       | `ladowanie-mocy`                              |
| Obeliski zasilają słońce            | `wlocznia-z-piasku`, potem `bicie-serca`    |
| Promień spada na rywala               | `waga-dusz` + `ogien`, w trakcie `piasek` |
| Obeliski wybuchają                    | `roztrzaskanie`                               |

### Superatak 3: Pięści Anubisa (`ankharW`, scena `+ankhar3`)

Fala po ziemi i szybka scena w ruchu, 28,5 obrażeń.

| Co się dzieje                           | Dźwięki                                                             |
| ---------------------------------------- | --------------------------------------------------------------------- |
| Z piasku wyrasta głowa Anubisa          | `gong` + `wir-piasku`, potem `ladowanie-mocy`                   |
| Grad 38 pięści z piasku, coraz szybszy | na zmianę `wybuch` i `piasek`                                    |
| Dwie wielkie pięści zgniatają rywala  | `waga-dusz`, potem `sarkofag` + `wybuch`                        |
| Największa pięść spada z góry       | `bicie-serca`, `nurkowanie`, potem `wybuch` + `roztrzaskanie` |

### Finisher 1: Waga Dusz (`ankhar0`)

| Co się dzieje                       | Dźwięki                                              |
| ------------------------------------ | ------------------------------------------------------ |
| Wbija włócznię i zbiera moc       | `ladowanie-mocy`                                     |
| Z piasku wyrasta wielka waga         | `gong`                                               |
| Serce wylatuje z rywala na szalę    | `trafienie-ciezkie` + `ostrze-ankhar`              |
| Serce bije naprzeciw pióra          | `bicie-serca`                                        |
| Szale się wahają                   | `waga-dusz`, `bicie-serca`                         |
| Serce przeważa, napis „WINNY!”    | `waga-dusz` + `wybuch` + `wybuch-bas`            |
| Rywal klęka i zmienia się w piasek | `piasek`                                             |
| Uderzenie włócznią rozsypuje go   | `trafienie-ciezkie` + `ostrze-ankhar` + `piasek` |

### Finisher 2: Grobowiec (`ankhar1`)

| Co się dzieje                      | Dźwięki                           |
| ----------------------------------- | ----------------------------------- |
| Wyciąga rękę i zbiera moc        | `ladowanie-mocy`                  |
| Trąba piaskowa unosi rywala        | `wir-piasku`                      |
| Za nim wyrasta otwarty sarkofag     | `gong`                            |
| Rywal opada do środka              | `bicie-serca`                     |
| Wieko się zatrzaskuje              | `sarkofag`                        |
| Sześć włóczni przebija sarkofag | 6× `wlocznia-z-piasku`           |
| Kontury rywala w środku            | kadr cięcia, potem `bicie-serca` |
| Sarkofag tonie w piasku             | `piasek` + `wir-piasku`         |
| Ostatni wybuch piachu               | `wybuch` + `wybuch-bas`         |

### Finisher 3: Plaga Skarabeuszy (`ankhar2`)

| Co się dzieje | Dźwięki |
|---|---|
| Uderza włócznią w ziemię, słychać szelest | `ladowanie-mocy`, `wybuch` + `piasek`, `tykanie` |
| Czarna fala skarabeuszy oblepia rywala | `gniazdo` + `wir-piasku`, na zmianę `gniazdo` i `ciecia-klona` |
| Odpełzają. W zbroi nikogo już nie ma | `piasek`, potem `bicie-serca` |
| Pusta zbroja zaczyna się trząść | na zmianę `blok` i `tykanie-koniec` |
| Rozrywa ją olbrzymi złoty skarabeusz na tle słońca | kadr cięcia, `wybuch` + `roztrzaskanie` + `sarkofag`, potem `gong` |

### Finisher 4: Klepsydra (`ankhar3`)

| Co się dzieje | Dźwięki |
|---|---|
| Z ziemi wyrasta wielka klepsydra z rywalem w środku | `sarkofag`, `gong` + `waga-dusz` |
| Rywal wali w szkło | 3× `blok` |
| Przesypuje się od stóp do głowy | `piasek` + `wir-piasku`, `tykanie` coraz głośniej |
| Ankhar odwraca klepsydrę, a piasek układa się z powrotem w rywala | `waga-dusz` + `sarkofag`, `piasek`, `tykanie` |
| Rozbija ją jednym ciosem | `zamach-ciezki-ankhar`, `pekajacy-lod`, kadr cięcia, `roztrzaskanie` + `wybuch` |

---

## 7. Kage — Ostrze Zmierzchu

**Kim jest:** samuraj w fioletowej zbroi z różową poświatą i płatkami wiśni. Walczy kataną. Drugi kolor: biało-złoty.

**Styl gry:** najszybszy, ale najsłabszy pojedynczym ciosem. Nagradza wyczucie: karze atakujących kontrą.

**Dźwięki stałe**

| Rola                    | Plik                                                     |
| ----------------------- | -------------------------------------------------------- |
| Zamach lekki / ciężki | `bron/zamach-lekki-kage` / `bron/zamach-ciezki-kage` |
| Broń przy trafieniu    | `bron/ostrze-kage`                                     |
| Kroki                   | `ruch/krok-kage`                                       |
| Żywioł                | `bron/ciecie`                                          |

### Moce specjalne

| Moc                             | Nazwa w kodzie             | Obrażenia      | Start / całość | Co robi                                                                                                                                                                         |
| ------------------------------- | -------------------------- | --------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shurikeny (sam przycisk)        | `kageS`, `Game.stars`  | 9,4 za trzy     | 12 / 34           | Wachlarz trzech najszybszych pocisków; z daleka trafia zwykle jeden                                                                                                            |
| Iaido (do przodu)               | `kageF`                  | 9,6 (2,6 + 7,0) | 9 / 48            | Błyskawiczne przejście przez rywala, prawdziwe cięcie dochodzi po chwili                                                                                                     |
| Kontra (w dół)                | `kageD`, potem `kageC` | 11,2 (shuriken 3,5) | 3 / 44            | Od 3. do 30. klatki przyjmuje cios, znika i tnie zza pleców. Od razu wylatuje też wokół niego 10 shurikenów (`Game.starRing`), które po chwili wracają. Sięgają na 118 px. Rywal trafiony nimi w trakcie ciosu wręcz sam uruchamia kontrę, a w innym wypadku traci 3,5; cała obręcz trafia raz. Nie działa na superatak                                                                                          |
| Shurikeny z góry (w powietrzu) | `kageA`, `Game.stars`  | 9,4 za trzy     | 11 / 36           | Zawisa i rzuca trzy shurikeny skośnie w dół                                                                                                                                  |
| Klon Cienia (do tyłu)          | `kageB`, `Game.clone`  | 6,9             | 4 / 34            | Odskakuje i zostawia klona na 2 sekundy. Kto go dotknie lub uderzy z bliska, obrywa serią cięć. Pociski przelatują przez klona, a superatak go zdmuchuje. Naraz tylko jeden |

| Moc                     | Na starcie                          | W trakcie                                                                                                        | Przy trafieniu                                                                                                               |
| ----------------------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Shurikeny (obie wersje) | `zamach-ciezki-kage` + `ciecie` | `shurikeny` (rzut)                                                                                             | każdy: `ciecie` + `trafienie-lekkie` + `ostrze-kage`                                                                  |
| Iaido                   | `zamach-ciezki-kage` + `ciecie` | `unik` + `iaido`                                                                                             | najpierw `ciecie` + `trafienie-lekkie` + `ostrze-kage`, po chwili `ciecie` + `trafienie-ciezkie` + `ostrze-kage` |
| Kontra                  | `zamach-ciezki-kage` + `ciecie` | `kontra` (przyjęcie pozycji), `shurikeny` (wylot), `parada` (przyjęcie ciosu), `zamach-ciezki-kage` + `ciecie` (odpowiedź) | `ciecie` + `trafienie-ciezkie` + `ostrze-kage`                                                                         |
| Klon Cienia             | `zamach-ciezki-kage` + `ciecie` | `klon-cienia` (odskok), `ciecia-klona` (wybuch klona)                                                        | `ciecie` + `trafienie-ciezkie` + `ostrze-kage`                                                                         |

### Superatak 1: Taniec Ostrzy (`kageU`)

Najszybsza szarża w grze, w chmurze płatków, 25,9 obrażeń. Dźwięki według punktu 3.5, żywioł `bron/ciecie`.

### Superatak 2: Deszcz Ostrzy (`kageV`, scena `+kage`)

Fala po ziemi i przyzwanie, 25,9 obrażeń.

| Co się dzieje                                             | Dźwięki                                        |
| ---------------------------------------------------------- | ------------------------------------------------ |
| Wyrasta brama torii, w powietrzu pojawiają się 62 katany | `gong` + `kontra`, potem `ladowanie-mocy`  |
| Kage daje znak cięciem                                    | `iaido` + `unik`                             |
| Ostrza spadają na rywala                                  | na zmianę `zamach-lekki-kage` i `shurikeny` |
| Cisza, Kage chowa miecz                                    | `bicie-serca`, potem `parada`                |
| Wszystkie ostrza rozbłyskują cięciami                   | `ciecie` + `roztrzaskanie`                   |

### Superatak 3: Dziewięć Ogonów (`kageW`, scena `+kage3`)

Fala po ziemi i szybka scena w ruchu, 25,9 obrażeń.

| Co się dzieje                            | Dźwięki                                                                   |
| ----------------------------------------- | --------------------------------------------------------------------------- |
| Za Kage pojawia się olbrzymi duch lisa   | `gong` + `kontra`, potem `ladowanie-mocy`                             |
| Lis skacze po rywalu z boku na bok        | 8 skoków, na zmianę `iaido` i `unik`, przy trafieniu `ciecie`       |
| Dziewięć ogonów spada jak włócznie   | `kontra`, potem na zmianę `zamach-ciezki-kage` i `wlocznia-z-piasku` |
| Lis znika w górze, Kage chowa miecz      | `teleport`, potem `bicie-serca`                                         |
| Lis spada, a Kage tnie w tej samej chwili | `iaido`, potem `ciecie` + `roztrzaskanie`                             |

### Finisher 1: Kwiat Wiśni (`kage0`)

| Co się dzieje                         | Dźwięki                        |
| -------------------------------------- | -------------------------------- |
| Przyczaja się, padają płatki wiśni | `dusza` |
| Unosi miecz, płatki wirują i wsiąkają w ostrze, które rozjaśnia się od rękojeści po czubek | `ladowanie-mocy` |
| Ostrze naładowane: za Kage rozkwita wielki kwiat wiśni | `iaido` |
| Kwiat gaśnie, Kage wraca do przyczajenia z jarzącym się mieczem | `bicie-serca` |
| Jedno błyskawiczne cięcie            | `unik`, kadr cięcia           |
| Długa cisza                           | brak                             |
| Chowa miecz do pochwy, blask gaśnie | `parada`                       |
| Rywal rozpada się w płatki           | `ciecie` + `roztrzaskanie`   |

### Finisher 2: Księżyc Cieni (`kage1`)

| Co się dzieje                           | Dźwięki                                     |
| ---------------------------------------- | --------------------------------------------- |
| Zbiera moc                               | `ladowanie-mocy`                            |
| Znika w płatkach, wschodzi księżyc    | `dusza`                                     |
| Pojawiają się cztery klony             | `gong`                                      |
| Klony atakują razem                     | `unik` + `zamach-ciezki-kage`             |
| Cięcia na krzyż                        | 3× kadr cięcia, `wybuch` + `wybuch-bas` |
| Kage klęka, rywal dzieli się na cztery | `bicie-serca` + `ciecie`                  |
| Części rozpadają się w płatki       | `roztrzaskanie`                             |

### Finisher 3: Teatr Cieni (`kage2`)

| Co się dzieje | Dźwięki |
|---|---|
| Zasuwają się papierowe drzwi, widać już tylko sylwetki | `dusza`, `slizg`, `blok` + `sarkofag` |
| Rywal tnie pustkę, a cień staje za jego plecami | `tykanie-koniec`, `zamach-ciezki-vaelis`, `teleport`, `bicie-serca` |
| Jedno cięcie, czerwień na papierze | `iaido` + `ciecie` |
| Klik pochwy i sylwetka się rozsuwa | `parada` |
| Cięcie idzie dalej i rozcina cały ekran na pół | `iaido` + `ciecie`, potem `roztrzaskanie` + `wybuch` |

### Finisher 4: Tysiąc Żurawi (`kage3`)

| Co się dzieje | Dźwięki |
|---|---|
| Rywal zamienia się w papier | `dusza`, `zrzucona-skora`, `bicie-serca` |
| Składa się zgięcie po zgięciu w żurawia | `zrzucona-skora` + `tykanie` na każde zgięcie |
| Odlatuje na tle różowego księżyca z całym stadem | `zamach-lekki-kage`, `teleport` i cicha melodia grana przez grę |
| Kage skacze przez księżyc i tnie | `skok` + `unik`, `iaido`, kadr cięcia |
| Klik pochwy: żuraw i stado wybuchają skrawkami | `parada`, potem `roztrzaskanie` + `wybuch` + `ciecie` |

---

## 8. Morgrath — Władca Pożogi

**Kim jest:** potężny wojownik w miedzianej zbroi ze złotą koroną, czerwoną peleryną i ognistym mieczem. Drugi kolor: fioletowy.

**Styl gry:** najsilniejszy i najwolniejszy. Mało ciosów, ale każdy boli.

**Dźwięki stałe**

| Rola                    | Plik                                                             |
| ----------------------- | ---------------------------------------------------------------- |
| Zamach lekki / ciężki | `bron/zamach-lekki-morgrath` / `bron/zamach-ciezki-morgrath` |
| Broń przy trafieniu    | `bron/ostrze-morgrath`                                         |
| Kroki                   | `ruch/krok-morgrath`                                           |
| Żywioł                | `magia/ogien`                                                  |

### Moce specjalne

| Moc                         | Nazwa w kodzie                  | Obrażenia | Start / całość | Co robi                                                                                                                                       |
| --------------------------- | ------------------------------- | ---------- | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Kula ognia (sam przycisk)   | `morgrathS`, `Game.shoot`   | 10,9       | 16 / 40           | Wolniejsza niż fala Vaelisa, ale mocniejsza i przewraca                                                                                      |
| Ognista szarża (do przodu) | `morgrathF`                   | 12,9       | 14 / 46           | Doskok z zamachem i wybuchem, najmocniej odrzuca                                                                                              |
| Słupy ognia (w dół)      | `morgrathD`, `Game.pillars` | 10,9       | 20 / 54           | Cztery słupy idą po ziemi do przodu; trafić może tylko jeden                                                                              |
| Nurkowanie (w powietrzu)    | `morgrathA`                   | 11,9       | 9 / do ziemi      | Spada skośnie na rywala i wybucha przy lądowaniu                                                                                            |
| Żarowa Bomba (do tyłu)    | `morgrathB`, `Game.lob`     | 7,0        | 15 / 42           | Leci łukiem nad pociskami w miejsce, gdzie stoi rywal (90–220 pikseli), i wybucha ok. 0,2 s po upadku. Trafia do ok. 75 pikseli w każdą stronę od miejsca upadku. Można ją zablokować albo odejść |

| Moc             | Na starcie                             | W trakcie                                                                 | Przy trafieniu                                                                        |
| --------------- | -------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Kula ognia      | `zamach-ciezki-morgrath` + `ogien` | `kula-ognia` (wystrzał)                                                | `ogien` + `trafienie-ciezkie` + `ostrze-morgrath` + `wybuch` + `wybuch-bas` |
| Ognista szarża | `zamach-ciezki-morgrath` + `ogien` | `unik` + `ognista-szarza`, potem `wybuch` + `wybuch-bas`          | `ogien` + `trafienie-ciezkie` + `ostrze-morgrath`                               |
| Słupy ognia    | `zamach-ciezki-morgrath` + `ogien` | `wybuch` + `wybuch-bas`, potem 4× `slup-ognia`                     | `ogien` + `trafienie-ciezkie` + `ostrze-morgrath`                               |
| Nurkowanie      | `zamach-ciezki-morgrath` + `ogien` | `nurkowanie`, potem `wybuch` + `wybuch-bas` (lądowanie)            | `ogien` + `trafienie-ciezkie` + `ostrze-morgrath`                               |
| Żarowa Bomba   | `zamach-ciezki-morgrath` + `ogien` | `rzut-bomby`, `ladowanie` (upadek), `zarowa-bomba` + `wybuch-bas` | `ogien` + `trafienie-ciezkie` + `ostrze-morgrath`                               |

### Superatak 1: Piekielny Wyrok (`morgrathU`, `Game.inferno`)

Szarża z ogromnym cięciem, 31,8 obrażeń. Dźwięki według punktu 3.5, żywioł `magia/ogien`. Po ostatnim cięciu (a także po chybieniu i bloku) wokół wybuchają słupy ognia: `wybuch` + `wybuch-bas` + kilka razy `slup-ognia`.

### Superatak 2: Upadek Gwiazdy (`morgrathV`, scena `+morgrath`)

Fala po ziemi i przyzwanie, 31,8 obrażeń.

| Co się dzieje                         | Dźwięki                                                                       |
| -------------------------------------- | ------------------------------------------------------------------------------- |
| Niebo czerwienieje                     | `gong` + `ladowanie-mocy`, potem `ogien`                                  |
| Deszcz 36 meteorów                    | `kula-ognia`, przy uderzeniach `slup-ognia` lub `wybuch` + `wybuch-bas` |
| Nadlatuje ogromny meteor               | `bicie-serca` + `nurkowanie`, potem `ognista-szarza`                      |
| Uderzenie i kula ognia na pół ekranu | `wybuch` + `wybuch-bas` + `roztrzaskanie` + `ogien`                     |

### Superatak 3: Lot Feniksa (`morgrathW`, scena `+morgrath3`)

Fala po ziemi i szybka scena w ruchu, 31,8 obrażeń.

| Co się dzieje                          | Dźwięki                                                                |
| --------------------------------------- | ------------------------------------------------------------------------ |
| Morgrath zmienia się w ognistego ptaka | `gong` + `ladowanie-mocy`, potem `kula-ognia` + `ognista-szarza` |
| Dwa razy przelatuje przez rywala        | `ognista-szarza`, przy trafieniu `wybuch` + `ogien`                |
| Za trzecim razem porywa go w powietrze  | `gong`, potem trafienia z `ogien`                                    |
| Spada z nim z chmur                     | `bicie-serca`, `nurkowanie`, potem `wybuch` + `roztrzaskanie`    |
| Ściany ognia rozchodzą się na boki   | `slup-ognia`                                                           |

### Finisher 1: Serce Pożogi (`morgrath0`)

| Co się dzieje              | Dźwięki                                     |
| --------------------------- | --------------------------------------------- |
| Zapala miecz                | `ogien`                                     |
| Doskakuje i przebija rywala | `unik`, kadr cięcia, `trafienie-ciezkie` |
| Unosi go na mieczu          | `ladowanie-mocy`                            |
| Ogień pełznie po ostrzu   | 4× `ogien`                                 |
| Rywal wybucha od środka    | kadr cięcia, `wybuch` + `wybuch-bas`     |

### Finisher 2: Gniew Zaćmienia (`morgrath1`)

| Co się dzieje                          | Dźwięki                                |
| --------------------------------------- | ---------------------------------------- |
| Unosi płonący miecz                   | `ogien` + `ladowanie-mocy`           |
| Zaćmienie na niebie się zapala        | `gong`, potem `ogien`                |
| Nad rywalem pojawia się ogromne ostrze | `bicie-serca`                          |
| Ostrze spada                            | `zamach-ciezki-morgrath`, kadr cięcia |
| Wybuch                                  | `wybuch` + `wybuch-bas` + `piorun` |
| Zwęglony rywal stoi w dymie            | `bicie-serca`                          |
| Rozsypuje się w popiół               | `garda-zlamana`                        |

### Finisher 3: Żywy Pomnik (`morgrath2`)

| Co się dzieje | Dźwięki |
|---|---|
| Z góry zjeżdża tygiel na łańcuchach | `ladowanie-mocy`, `waga-dusz`, `tykanie-koniec` |
| Zalewa rywala płynnym metalem | `sarkofag`, `rzut-bomby`, na zmianę `zarowa-bomba` i `ogien` |
| Metal stygnie, zostaje posąg. Morgrath odchodzi | `ognista-szarza`, `sarkofag` |
| W posągu zapala się oko | `bicie-serca`, `garda-zlamana` |
| Morgrath odwraca się i rozbija go pięścią, w środku jest już tylko żar | `unik`, kadr cięcia, `wybuch` + `roztrzaskanie` + `starcie-ostrzy` + `ogien` |

### Finisher 4: Smocza Paszcza (`morgrath3`)

| Co się dzieje | Dźwięki |
|---|---|
| Pęka ziemia, trzy wstrząsy coraz bliżej | `wybuch`, 3× `bicie-serca` + `trafienie-ciezkie` |
| Spod areny wynurza się paszcza lawowego smoka | `slup-ognia`, `nurkowanie` + `rece-z-ziemi` + `ogien` |
| Rywal wisi między szczękami: cisza | `syk-weza`, `bicie-serca` |
| Szczęki się zatrzaskują | 2× kadr cięcia, `ugryzienie-duszy` + `wybuch` + `sarkofag` |
| Smok przeżuwa, zieje w niebo, wypluwa hełm i wraca pod ziemię | 3× `ugryzienie-duszy`, `slup-ognia` + `ogien`, `sarkofag` |
| Zostaje dymiący hełm. Morgrath go rozdeptuje | `bicie-serca`, `garda-zlamana` + `wybuch` |

---

## 9. Isvara — Królowa Zimy

**Kim jest:** wojowniczka w smukłej zbroi z lodu, z koroną z sopli i płaszczem ze szronu. Walczy lodową halabardą. Drugi kolor: różowo-śliwkowy.

**Styl gry:** trzyma rywala na dystans, zamraża go pociskiem i dobiega z ciosem. Z bliska ma mniej do powiedzenia.

**Własna zasada, Szron:** jej lodowe pociski zamrażają rywala od razu, a pozostałe moce zostawiają na nim kryształek szronu, widoczny nad głową.

- **Lodowa Włócznia i Grad** zamrażają na 30 klatek (pół sekundy), także w powietrzu: rywal spada wtedy w bryle lodu. Następne sople tego samego Gradu ranią, ale nie rozbijają lodu.
- **Ślizg, Kolce Zimy i Lodowa Ściana** dokładają szron. Trzeci kryształek też zamraża na pół sekundy.
- Zamrożenie to czas na dowolny atak. Pierwszy inny cios rozbija lód.
- Zamrożenie działa raz na combo. Od szronu zamarza tylko rywal stojący na ziemi, w powietrzu zatrzymuje się na dwóch kryształkach.
- Szron znika po 7 sekundach bez nowego trafienia. Zablokowana moc i superatak nie szronią ani nie zamrażają.

**Dźwięki stałe**

| Rola | Plik |
|---|---|
| Zamach lekki / ciężki | `bron/zamach-lekki-isvara` / `bron/zamach-ciezki-isvara` |
| Broń przy trafieniu | `bron/ostrze-isvara` |
| Kroki | `ruch/krok-isvara` |
| Żywioł | `magia/lod` |

### Moce specjalne

| Moc | Nazwa w kodzie | Obrażenia | Start / całość | Co robi |
|---|---|---|---|---|
| Lodowa Włócznia (sam przycisk) | `isvaraS`, `icicle` | 7,7 | 14 / 38 | Szybki, prosty pocisk, zamraża |
| Ślizg (do przodu) | `isvaraF` | 11,0 | 9 / 44 | Sunie tuż nad ziemią i podcina. Od 7. do 27. klatki przechodzi pod pociskami |
| Kolce Zimy (w dół) | `isvaraD`, `ZONE.spike` | 9,6 | 16 / 50 | Pięć kolców wyrasta z ziemi, coraz dalej od niej; trafić może tylko jeden |
| Grad (w powietrzu) | `isvaraA`, `icicle` | 10,4 za trzy | 11 / 42 | Zawisa i ciska trzy sople skośnie w dół. Pierwszy, który trafi, zamraża |
| Lodowa Ściana (do tyłu) | `isvaraB`, `ZONE.wall` | 4,8 | 14 / 32 | Stawia przed sobą bryłę na 2,5 sekundy. Zatrzymuje rywala i pociski, pęka od jednego ciosu albo mocnego pocisku. Można ją przeskoczyć albo ominąć teleportem. Naraz tylko jedna |

| Moc | Na starcie | W trakcie | Przy trafieniu |
|---|---|---|---|
| Lodowa Włócznia, Grad | `zamach-ciezki-isvara` + `lod` | `lodowa-wlocznia` (każdy sopel) | `lod` + trafienie + `ostrze-isvara` + `pekajacy-lod` |
| Ślizg | `zamach-ciezki-isvara` + `lod` | `slizg` | `lod` + `trafienie-ciezkie` + `ostrze-isvara` |
| Kolce Zimy | `zamach-ciezki-isvara` + `lod` | `kolce-lodu`, przy dalszych kolcach `pekajacy-lod` | `lod` + `trafienie-ciezkie` + `ostrze-isvara` |
| Lodowa Ściana | `zamach-ciezki-isvara` + `lod` | `lodowa-sciana`, przy rozbiciu `pekajacy-lod` | `lod` + `trafienie-lekkie` + `ostrze-isvara` |

Zamrożenie ma własny dźwięk `zamrozenie`, a rozbicie lodu `pekajacy-lod`.

### Superatak 1: Oddech Zimy (`isvaraU`)

Szeroki podmuch lodu z bliska, 28,7 obrażeń. Dźwięki według punktu 3.5, żywioł `magia/lod`, a zamiast `unik` gra `magia/wichura`.

### Superatak 2: Lodowy Olbrzym (`isvaraV`, scena `+isvara`)

Fala po ziemi i przyzwanie, 28,7 obrażeń.

| Co się dzieje | Dźwięki |
|---|---|
| Zrywa się śnieżyca | `gong` + `wichura` |
| Za rywalem wyrasta olbrzym z lodu, zapalają mu się oczy | `rece-z-ziemi`, potem `ladowanie-mocy` + `lodowa-sciana` |
| Trzy uderzenia pięścią | każde: `nurkowanie`, potem `wybuch` + `wybuch-bas` |
| Rywal zamarza w bryle | `zamrozenie`, potem `bicie-serca` |
| Olbrzym rozbija bryłę oburącz i sam się rozpada | `nurkowanie`, potem `pekajacy-lod` + `roztrzaskanie` + `wybuch` |

### Superatak 3: Taniec na Lodzie (`isvaraW`, scena `+isvara3`)

Fala po ziemi i szybka scena w ruchu, 28,7 obrażeń.

| Co się dzieje | Dźwięki |
|---|---|
| Arena zamarza w lodowisko | `gong`, potem `zamrozenie` + `wichura` |
| Dziesięć przejazdów z cięciem, co trzeci z wyskokiem i obrotem | `zamach-ciezki-isvara` lub `slizg`, przy trafieniu na zmianę `ciecie` i `pekajacy-lod` |
| Piruet | `ladowanie-mocy`, `zamach-lekki-isvara`, potem `bicie-serca` |
| Spod rywala wyrasta lodowy kwiat i pęka | `kolce-lodu` + `roztrzaskanie`, potem `pekajacy-lod` |

### Finisher 1: Lodowa Rzeźba (`isvara0`)

| Co się dzieje | Dźwięki |
|---|---|
| Zbiera zimno | `ladowanie-mocy` |
| Lodowy oddech, rywal powoli zamarza z zasłoniętą twarzą | `wichura` |
| Zamyka się wokół niego bryła lodu | `zamrozenie`, potem `lodowa-sciana` |
| Isvara spokojnie podchodzi | `bicie-serca` |
| Stuka palcem, po lodzie biegną pęknięcia | 3× `pekajacy-lod` |
| Rzeźba się rozpada | kadr cięcia, `roztrzaskanie` + `pekajacy-lod` + `wybuch` |

### Finisher 2: Pod Taflą (`isvara1`)

| Co się dzieje | Dźwięki |
|---|---|
| Wbija halabardę, posadzka zamarza | `ladowanie-mocy`, potem `zamrozenie` + `wichura` |
| Lód pod rywalem trzeszczy | 3× `pekajacy-lod`, potem `bicie-serca` |
| Rywal wpada pod lód | `roztrzaskanie` + `pekajacy-lod` + `gniazdo` |
| Przerębel zamarza nad nim | `zamrozenie` |
| Dłonie uderzają od spodu, coraz słabiej | 3× `bicie-serca` |

### Finisher 3: Kula Śnieżna (`isvara2`)

| Co się dzieje | Dźwięki |
|---|---|
| Wokół rywala zamyka się szklana kula | `ladowanie-mocy`, `zamrozenie` + `wichura`, `lodowa-sciana` |
| Rywal wali w szkło, a kula maleje i leci do jej ręki | `blok`, `teleport` + `pekajacy-lod`, `lod` |
| Zbliżenie: wielka Isvara zagląda do środka | `dusza` |
| Potrząsa kulą, rywal lata w śnieżycy | na zmianę `blok` i `pekajacy-lod`, `wichura` |
| Nudzi się i upuszcza ją | kadr cięcia |
| Z rozbitej kuli wybucha cała zima | `roztrzaskanie` + `pekajacy-lod` + `wybuch` + `wichura` |

### Finisher 4: Zimowy Walc (`isvara3`)

| Co się dzieje | Dźwięki |
|---|---|
| Arena zamarza, Isvara kłania się i podaje rękę | `ladowanie-mocy`, `zamrozenie`, `bicie-serca` |
| Osiem taktów walca: z każdym obrotem rywal bardziej zamarza, a na niebie rośnie płatek śniegu | walc grany przez grę, `slizg`, `lod`, pod koniec `pekajacy-lod` |
| Ostatni obrót i ukłon, rywal stoi z wyciągniętą ręką | `zamrozenie`, `bicie-serca`, `pekajacy-lod` |
| Rozpada się w wielki płatek śniegu | kadr cięcia, `roztrzaskanie` + `pekajacy-lod` + `wybuch` + `gong` |

---

## 10. Zhaira — Jadowa Żmija

**Kim jest:** zwinna wojowniczka w lekkiej zbroi z łusek, w kapturze kobry, z dwoma pasami łusek jak wężowe ogony. Walczy dwoma zakrzywionymi sztyletami. Drugi kolor: fiolet i miedź.

**Styl gry:** najszybsza w grze, ale jej pojedyncze ciosy są słabe. Kłuje, zatruwa i odskakuje.

**Własna zasada, Trucizna:** trafiona moc zatruwa rywala, a nad jego głową pojawia się kropla jadu.

- Jad zabiera ok. 4 punkty życia przez 4 sekundy. Nie sumuje się, tylko odnawia.
- Nigdy nie zabiera ostatniego punktu i stoi w miejscu podczas scen superataków.
- Zablokowana moc i superatak nie zatruwają.

**Dźwięki stałe**

| Rola | Plik |
|---|---|
| Zamach lekki / ciężki | `bron/zamach-lekki-zhaira` / `bron/zamach-ciezki-zhaira` |
| Broń przy trafieniu | `bron/ostrze-zhaira` |
| Kroki | `ruch/krok-zhaira` |
| Żywioł | `magia/jad` |

### Moce specjalne

Do podanych obrażeń dochodzi trucizna.

| Moc | Nazwa w kodzie | Obrażenia | Start / całość | Co robi |
|---|---|---|---|---|
| Plucie Jadem (sam przycisk) | `zhairaS`, `SHOT.spit` | 4,3 | 10 / 28 | Najszybszy strzał w grze, ale jad opada po ok. 140 pikselach |
| Atak Żmii (do przodu) | `zhairaF` | 8,9 (3,5 + 5,4) | 10 / 44 | Dwa błyskawiczne pchnięcia, drugie przewraca |
| Gniazdo (w dół) | `zhairaD`, `ZONE.nest` | 4,3 | 28 / 42 | Kałuża jadu pod rywalem (40–150 pikseli od niej). Zostaje na ok. 3 sekundy i zatruwa każdego, kto w niej stoi bez bloku. Naraz tylko jedna |
| Spadający Kieł (w powietrzu) | `zhairaA` | 6,9 | 9 / do ziemi | Spada skośnie i odbija się od rywala z powrotem w powietrze, także od bloku |
| Zrzucona Skóra (do tyłu) | `zhairaB`, `ZONE.skin` | 4,6 | 4 / 32 | Odskakuje i zostawia pustą skórę na 2,5 sekundy. Kto jej dotknie lub ją uderzy, obrywa i jest zatruty. Superatak ją zdmuchuje. Naraz tylko jedna |

| Moc | Na starcie | W trakcie | Przy trafieniu |
|---|---|---|---|
| Plucie Jadem | `zamach-ciezki-zhaira` + `jad` | `plucie-jadem` | `jad` + `trafienie-lekkie` + `ostrze-zhaira` |
| Atak Żmii | `zamach-ciezki-zhaira` + `jad` | `atak-zmii`, potem `zamach-lekki-zhaira` | `jad` + trafienie lekkie, potem ciężkie + `ostrze-zhaira` |
| Gniazdo | `zamach-ciezki-zhaira` + `jad` | `gniazdo` | `jad` + `trafienie-lekkie` + `ostrze-zhaira` |
| Spadający Kieł | `zamach-ciezki-zhaira` + `jad` | `atak-zmii` | `jad` + `trafienie-ciezkie` + `ostrze-zhaira` |
| Zrzucona Skóra | `zamach-ciezki-zhaira` + `jad` | `zrzucona-skora`, przy pęknięciu `jad` + `syk-weza` | `jad` + `trafienie-lekkie` + `ostrze-zhaira` |

### Superatak 1: Sto Ukąszeń (`zhairaU`)

Szarża na wprost, 24,2 obrażeń. Dźwięki według punktu 3.5, żywioł `magia/jad`, a zamiast `unik` gra `magia/syk-weza`.

### Superatak 2: Matka Węży (`zhairaV`, scena `+zhaira`)

Fala po ziemi i przyzwanie, 24,2 obrażeń.

| Co się dzieje | Dźwięki |
|---|---|
| Z ziemi wynurza się olbrzymia kobra i rozkłada kaptur | `gong` + `rece-z-ziemi`, potem `syk-weza` |
| Trzy ukąszenia z góry | każde: `atak-zmii`, potem `ugryzienie-duszy` |
| Połyka rywala, widać, jak wędruje przez cielsko | `bicie-serca`, `syk-weza`, potem `ugryzienie-duszy` + `wybuch`, `gniazdo` |
| Wypluwa go o ziemię | `plucie-jadem` + `syk-weza`, potem `roztrzaskanie` |

### Superatak 3: Splot (`zhairaW`, scena `+zhaira3`)

Fala po ziemi i szybka scena w ruchu, 24,2 obrażeń.

| Co się dzieje | Dźwięki |
|---|---|
| Wokół rywala owija się olbrzymi wąż | `gong` + `syk-weza`, potem `wir-piasku` i `bicie-serca` |
| Zhaira dwanaście razy przelatuje między zwojami i tnie | `atak-zmii` lub `zamach-lekki-zhaira`, co trzeci raz `ugryzienie-duszy` i mocniejszy ścisk |
| Ostatni uścisk | `syk-weza` + `ladowanie-mocy`, potem `bicie-serca` |
| Spada z góry z oboma sztyletami | `nurkowanie`, potem `roztrzaskanie` + `wybuch` |

### Finisher 1: Kamienny Wzrok (`zhaira0`)

| Co się dzieje | Dźwięki |
|---|---|
| Pochyla głowę | `syk-weza` |
| W ciemności otwierają się dwoje olbrzymich oczu węża | `gong` + `kontra` |
| Rywal zasłania się i kamienieje | `bicie-serca`, `piasek`, na końcu `sarkofag` |
| Oczy gasną, Zhaira podchodzi i trąca posąg ostrzem | `bicie-serca`, potem `pekajacy-lod` i `garda-zlamana` |
| Posąg się osypuje | `roztrzaskanie` + `wybuch` |

### Finisher 2: Jama Węży (`zhaira1`)

| Co się dzieje | Dźwięki |
|---|---|
| Gasną wszystkie światła | `ladowanie-mocy`, potem `syk-weza` |
| Zapalają się pary oczu, najpierw pojedynczo, potem dziesiątki | `tykanie`, potem `syk-weza` i `bicie-serca` |
| Otwiera się jama i wysuwają się z niej węże | `rece-z-ziemi` + `gniazdo` |
| Kąsają rywala | na zmianę `trafienie-lekkie` i `ugryzienie-duszy` |
| Wciągają go pod ziemię | `bicie-serca`, `syk-weza`, potem `sarkofag` |
| Oczy gasną, zostaje czarna jama i cisza | `bicie-serca` |
| Z jamy wystrzeliwuje olbrzymia kobra i wyrzuca rywala w górę, oczy znów się zapalają | `wybuch` + `syk-weza` + `rece-z-ziemi`, potem `gong` |
| Zwolnienie: rywal wisi nad otwartą paszczą | `bicie-serca`, potem `atak-zmii` |
| Kły się zatrzaskują, rywal rozpada się w deszcz jadu | 2× kadr cięcia, `ugryzienie-duszy` + `roztrzaskanie` + `wybuch` |
| Kobra syczy, wraca do jamy, a oczy gasną | `syk-weza`, potem `sarkofag` + `wybuch` |

### Finisher 3: Wylinka (`zhaira2`)

| Co się dzieje | Dźwięki |
|---|---|
| Jedno ukłucie | `syk-weza`, `atak-zmii` + `ugryzienie-duszy` |
| Jad działa od środka | 4× `bicie-serca` |
| Rywal puchnie, a jego skóra pęka | `zrzucona-skora` + `garda-zlamana`, potem `bicie-serca` |
| Ze szczelin wychodzi dwanaście węży | na zmianę `gniazdo` i `syk-weza` |
| Skóra pęka do końca, w środku urosła olbrzymia kobra | `ladowanie-mocy`, kadr cięcia, `roztrzaskanie` + `wybuch` + `syk-weza`, `gong` |
| Małe węże wracają do Zhairy, kobra chowa się w ziemi | `syk-weza` |

### Finisher 4: Pocałunek Żmii (`zhaira3`)

| Co się dzieje | Dźwięki |
|---|---|
| Podchodzi bez pośpiechu i gryzie w szyję | `tykanie-koniec`, `bicie-serca`, `ugryzienie-duszy` |
| Obraz zaczyna falować, rywal widzi trzy Zhairy | `zrzucona-skora`, `dusza`, `klon-cienia` + `syk-weza` |
| Dwa razy uderza, za każdym razem w złudzenie | 2× `zamach-ciezki-vaelis`, `teleport` + `jad` |
| Prawdziwa stoi za nim, w górze otwierają się wielkie oczy | `syk-weza`, `bicie-serca` |
| Trzy żmije uderzają naraz | `atak-zmii` + `unik`, 3× kadr cięcia + `ugryzienie-duszy`, `wybuch` + `roztrzaskanie` |

---

## 11. Gorvald — Kowal Gór

**Kim jest:** najszersza postać w grze. Zbroja z kamiennych płyt ze świecącymi runami, broda z żelaznych pierścieni, skórzany fartuch, futrzany płaszcz i wielki młot. Drugi kolor: piaskowiec i turkus.

**Styl gry:** najsilniejszy i najwolniejszy. Powoli podchodzi, a z bliska rzuca rywalem. Najtrudniej mu z tymi, którzy trzymają go z daleka.

**Własna zasada, Chwyt i pancerz**

- **Chwyt:** jako jedyny ma ruch, którego nie da się zablokować. Można go uniknąć skokiem, unikiem albo szybkim ciosem. Po pudle stoi odsłonięty.
- **Pancerz:** jeden lekki cios nie przerywa jego ciężkiego. Drugi już tak, podobnie jak ciężki cios, moc i superatak.
- **Twardość:** dostaje 90% obrażeń.

**Dźwięki stałe**

| Rola | Plik |
|---|---|
| Zamach lekki / ciężki | `bron/zamach-lekki-gorvald` / `bron/zamach-ciezki-gorvald` |
| Broń przy trafieniu | `bron/ostrze-gorvald` |
| Kroki | `ruch/krok-gorvald` |
| Żywioł | `magia/kamien` |

Dźwięki `zamach-lekki-gorvald`, `zamach-ciezki-gorvald`, `kowadlo` i `dzwon` stworzył autor gry.

### Moce specjalne

| Moc | Nazwa w kodzie | Obrażenia | Start / całość | Co robi |
|---|---|---|---|---|
| Rzut Głazem (sam przycisk) | `gorvaldS`, `SHOT.boulder` | 11,1 | 21 / 46 | Wyrywa głaz z ziemi i rzuca nim po łuku. Wolny, ale przewraca |
| Chwyt Kowala (do przodu) | `gorvaldF`, rzut `gorvaldT` | 12,1 | 16 / 50 | Krótki dobieg i rzut o ziemię. Łapie z ok. 70 pikseli i omija blok |
| Wstrząs (w dół) | `gorvaldD`, `ZONE.slab` | 10,1 | 19 / 54 | Młot w ziemię: skały wyrastają kolejno przed nim i trochę za nim. Trafia tylko nisko, więc można przeskoczyć |
| Spadająca Góra (w powietrzu) | `gorvaldA` | 12,1 | 11 / do ziemi | Spada pionowo. Zablokowana zabiera połowę gardy |
| Runa Żelaza (do tyłu) | `gorvaldB`, `STONE_TIME` | – | 11 / 28 | Kamienna skóra na 100 klatek (1,7 s): połowa obrażeń, a lekkie ciosy i pociski go nie zatrzymują. Może chodzić, skakać i blokować, ale nie atakuje i nie robi uniku. Ciężki cios z bliska ją rozbija |

| Moc | Na starcie | W trakcie | Przy trafieniu |
|---|---|---|---|
| Rzut Głazem | `zamach-ciezki-gorvald` + `kamien` | `rzut-glazem` | `kamien` + `trafienie-ciezkie` + `ostrze-gorvald`, głaz pęka: `pekniecie-glazu` |
| Chwyt Kowala | `zamach-ciezki-gorvald` + `kamien` | `chwyt` | `wstrzas` + `wybuch-bas` |
| Wstrząs | `zamach-ciezki-gorvald` + `kamien` | `wstrzas` + `wybuch-bas` | `kamien` + `trafienie-ciezkie` + `ostrze-gorvald` |
| Spadająca Góra | `zamach-ciezki-gorvald` + `kamien` | `nurkowanie` | `kamien` + `trafienie-ciezkie` + `ostrze-gorvald` |
| Runa Żelaza | `zamach-ciezki-gorvald` + `kamien` | `runa-zelaza` | gdy skóra pęka: `pekniecie-glazu` |

### Superatak 1: Młot Przodków (`gorvaldU`)

Jeden potężny zamach z bliska, 30,4 obrażeń (więcej zadaje tylko Morgrath). Na końcu z ziemi wyrasta rząd skał. Dźwięki według punktu 3.5, żywioł `magia/kamien`, przy uderzeniu także `wstrzas` + `kowadlo`.

### Superatak 2: Przebudzenie Góry (`gorvaldV`, scena `+gorvald`)

Fala po ziemi i przyzwanie, 30,4 obrażeń.

| Co się dzieje | Dźwięki |
|---|---|
| Uderza młotem, za rywalem wyrasta twarz w skale | `gong`, potem `wstrzas` + `kowadlo`, `zawal` |
| Zapalają się oczy, góra ryczy, a ze stropu lecą kamienie | `bicie-serca`, `runa-zelaza`, potem `wstrzas` + `rece-z-ziemi`, 5× `kamien` |
| Wciąga rywala do paszczy | `wichura`, potem `nurkowanie` |
| Żuje go | `pekniecie-glazu` + `wybuch`, potem na zmianę `chwyt` i `pekniecie-glazu` |
| Wypluwa go w górę i się rozpada | `bicie-serca`, potem `wstrzas`, na końcu `pekniecie-glazu` |

### Superatak 3: Kuźnia (`gorvaldW`, scena `+gorvald3`)

Fala po ziemi i szybka scena w ruchu, 30,4 obrażeń.

| Co się dzieje | Dźwięki |
|---|---|
| Podbija rywala, a spod ziemi wyrasta kowadło | `unik`, `zawal`, potem `kowadlo` + `ladowanie` |
| Dziesięć uderzeń, coraz szybszych; rywal się rozżarza | 10× `kowadlo` |
| Cisza i wyskok | `bicie-serca`, `skok` + `ladowanie-mocy` |
| Spada razem z olbrzymim młotem z nieba | `nurkowanie`, potem `kowadlo` + `wstrzas` + `wybuch` |

### Finisher 1: Wykuty (`gorvald0`)

| Co się dzieje | Dźwięki |
|---|---|
| Pod rywalem wyrasta kowadło | `ladowanie-mocy`, `wstrzas`, `zawal`, `bicie-serca` |
| Trzy ciężkie uderzenia spłaszczają go w rozżarzoną sztabę | kadr cięcia, 3× `kowadlo` + `trafienie-ciezkie` |
| Siedem szybkich uderzeń wykuwa z niej ostrze | 7× `kowadlo` |
| Ostrze syczy i stygnie; na rękojeści został hełm | `syk-weza` + `ladowanie` |
| Cisza i długi zamach | `tykanie-koniec`, `bicie-serca` |
| Jednym ciosem wbija je w ziemię po hełm | kadr cięcia, `wybuch` + `kowadlo` + `wstrzas` + `roztrzaskanie` |

### Finisher 2: Zawalony Tunel (`gorvald1`)

| Co się dzieje | Dźwięki |
|---|---|
| Nad areną opuszcza się skalny strop | `ladowanie-mocy` + `zawal` |
| Trzy uderzenia w ziemię, po każdym strop pęka mocniej | 3× `wstrzas`, w środku `kowadlo` |
| Odwraca się plecami, a strop spada na rywala | `bicie-serca`, `pekniecie-glazu`, potem `zawal` |
| Cisza. Z gruzu wysuwa się rękawica | `kamien`, `bicie-serca` |
| Ogląda się i stuka młotem w ziemię | `krok-gorvald`, `kowadlo` |
| Spada ostatni, olbrzymi głaz | `nurkowanie`, kadr cięcia, `wybuch` + `wstrzas` + `pekniecie-glazu` + `zawal` |

### Finisher 3: Dłoń Góry (`gorvald2`)

| Co się dzieje | Dźwięki |
|---|---|
| Uderza w ziemię, a coś pod nią odpowiada | `ladowanie-mocy`, `wstrzas`, 2× `bicie-serca` |
| Wyrasta kamienna dłoń i podnosi rywala | `zawal` |
| Gorvald zaciska pięść, a skalna dłoń robi to samo, na raty | `bicie-serca`, `kamien`, `pekniecie-glazu` |
| Dłoń się zamyka | kadr cięcia, `chwyt` + `pekniecie-glazu` + `wybuch` |
| Cisza, a potem pięść wali w ziemię | `bicie-serca`, `nurkowanie`, `wybuch` + `wstrzas` + `roztrzaskanie` + `zawal` |
| Dłoń chowa się pod ziemią | `rece-z-ziemi` |

### Finisher 4: Dzwon Podziemi (`gorvald3`)

| Co się dzieje | Dźwięki |
|---|---|
| Z góry zjeżdża wielki dzwon | `ladowanie-mocy`, 5× `tykanie-koniec`, `bicie-serca` |
| Spada i zamyka rywala w środku, a ten dobija się od środka | `nurkowanie`, `sarkofag` + `wstrzas`, 2× `blok` |
| Dwa uderzenia młotem; dźwięk faluje w powietrzu, dzwon pęka | 2× `dzwon` + `kowadlo` |
| Cisza i rozbieg | `bicie-serca` |
| Trzecie uderzenie rozbija dzwon | `unik`, kadr cięcia, `dzwon` + `kowadlo` + `wybuch` + `roztrzaskanie` |
| Rywal stoi jeszcze chwilę, drży i rozsypuje się od samego dźwięku | `dzwon` + `garda-zlamana` + `wybuch` |

---

## 12. Orryn — Pan Godzin

**Kim jest:** mosiężna zbroja z obracającymi się trybami, tarcza zegara zamiast twarzy (wskazówki naprawdę chodzą) i ostrze zrobione ze wskazówki. Turkusowa peleryna. Drugi kolor: srebro i czerwień z bursztynowym światłem.

**Styl gry:** zastawia pułapki. Zostawia cień, przechodzi na drugą stronę i atakuje z dwóch stron naraz. Bez przygotowania jest przeciętny i nie ma szybkiego ratunku z bliska.

**Własna zasada, Echo**

- Moc do tyłu zostawia w miejscu cień i kosztuje tylko 10 mocy (`cost` w `CHARS`).
- Cień czeka 270 klatek (4,5 s) na następną moc Orryna. Zapamiętuje ją i po 60 klatkach (1 s) powtarza za darmo ze swojego miejsca, zwrócony w stronę rywala. Zadaje 60% obrażeń.
- Cień jest prześwitujący, a nad głową ma mały zegar, który odlicza czas do ataku. Rywal widzi więc, skąd i kiedy przyjdzie cios.
- Cień można zablokować, stojąc przodem do Orryna, nawet gdy uderza zza pleców.
- Naraz może stać jeden cień. Superataku nie powtarza.
- Czas czekania, przerwę i siłę cienia ustawia `shade` w `js/postacie/orryn.js`.

**Dźwięki stałe**

| Rola | Plik |
|---|---|
| Zamach lekki / ciężki | `bron/zamach-lekki-orryn` / `bron/zamach-ciezki-orryn` |
| Broń przy trafieniu | `bron/ostrze-orryn` |
| Kroki | `ruch/krok-orryn` |
| Żywioł | `magia/mechanizm` |

Wszystkie czternaście własnych dźwięków Orryna stworzył autor gry.

### Moce specjalne

| Moc | Nazwa w kodzie | Obrażenia | Start / całość | Co robi |
|---|---|---|---|---|
| Zębatka (sam przycisk) | `orrynS`, `SHOT.gear` | 11,0 | 17 / 40 | Toczy się po ziemi, staje i jeszcze 105 klatek wiruje w miejscu, zagradzając drogę. Cios rywala ją rozbija |
| Cofnięcie (do przodu) | `orrynF` | 12,0 | 15 / 48 | Skok z cięciem. Drugie naciśnięcie mocy przenosi go z powrotem na miejsce startu, bez dodatkowego kosztu |
| Zatrzymana Chwila (w dół) | `orrynD`, `ZONE.still` | 6,6 | 15 / 44 | Krąg na 190 klatek (3,2 s): pociski rywala stają w miejscu i znikają, a sam rywal rusza się w nim o połowę wolniej |
| Wahadło (w powietrzu) | `orrynA`, `ZONE.pend` | 12,0 | 9 / 44 | Szeroki zamach pod sobą. Orryn wisi przez ten czas w powietrzu |
| Echo (do tyłu) | `orrynB`, `ZONE.echo` | – | 8 / 20 | Zostawia cień, który powtórzy następną moc |

| Moc | Na starcie | W trakcie | Przy trafieniu |
|---|---|---|---|
| Zębatka | `zamach-ciezki-orryn` + `mechanizm` | `zebatka`, potem `tykanie` | `mechanizm` + `trafienie-ciezkie` + `ostrze-orryn` |
| Cofnięcie | `zamach-ciezki-orryn` + `mechanizm` | powrót: `cofniecie` | `mechanizm` + `trafienie-ciezkie` + `ostrze-orryn` |
| Zatrzymana Chwila | `zamach-ciezki-orryn` + `mechanizm` | `zatrzymana-chwila`, zatrzymany pocisk: `tykanie-koniec` | `mechanizm` + `trafienie-lekkie` + `ostrze-orryn` |
| Wahadło | `zamach-ciezki-orryn` + `mechanizm` | `wahadlo` | `mechanizm` + `trafienie-ciezkie` + `ostrze-orryn` |
| Echo | `zamach-ciezki-orryn` + `mechanizm` | `echo`; odliczanie: 3× `tykanie`, potem `tykanie-koniec` + `zamach-ciezki-orryn` | jak powtarzana moc |

### Superatak 1: Dwunasta (`orrynU`, scena `=orryn`)

Szarża z bliska, 28,5 obrażeń. Zamiast pięciu czarnych kadrów ma własną serię: za rywalem staje tarcza zegara i pada dwanaście cięć, każde z innej godziny.

| Co się dzieje | Dźwięki |
|---|---|
| Rusza do przodu, za rywalem rozwija się tarcza | `kurant`, potem `zatrzymana-chwila` |
| Jedenaście cięć, coraz szybszych; zapalają się kolejne godziny | 11× `kurant` + trafienie, co trzecie z kadrem cięcia |
| Cisza i dwunaste cięcie | `bicie-serca`, `kurant`, kadr cięcia |

### Superatak 2: Wielki Zegar (`orrynV`, scena `+orryn`)

Fala po ziemi i przyzwanie, 28,5 obrażeń.

| Co się dzieje | Dźwięki |
|---|---|
| Z ziemi wyrastają olbrzymie tryby | `gong`, `wielkie-tryby` |
| Tryb podrywa rywala i wciąga go między zęby | `chwyt`, `wielkie-tryby`, 8× trafienie |
| Tryby chowają się, wschodzi tarcza, trzy tyknięcia do północy | 3× `tykanie-koniec`, `kurant` |
| Wskazówka spada na rywala | `wahadlo`, `kurant` + `wstrzas` |

### Superatak 3: Cofnięty Czas (`orrynW`, scena `+orryn3`)

Fala po ziemi i szybka scena w ruchu, 28,5 obrażeń.

| Co się dzieje | Dźwięki |
|---|---|
| Sześć ciosów, dwa ostatnie w powietrzu | `tykanie-koniec`, `unik`, 6× trafienie |
| Wskazówki stają i ruszają wstecz: cała seria cofa się jak film | `zatrzymana-chwila`, `cofniecie` + `mechanizm` |
| Ta sama seria jeszcze raz, dwa razy szybciej | `tykanie-koniec`, `unik`, `kurant`, kadr cięcia |

### Finisher 1: Starość (`orryn0`)

| Co się dzieje | Dźwięki |
|---|---|
| Nad areną staje tarcza zegara | `ladowanie-mocy`, `zatrzymana-chwila`, `tykanie-koniec` |
| Słońce i księżyc mijają coraz szybciej, a zbroja rywala rdzewieje i on sam się garbi | `rdza`, `tykanie`, `kamien` |
| Zegar staje, Orryn podchodzi | `tykanie-koniec`, `krok-orryn`, `bicie-serca` |
| Jedno stuknięcie i rywal rozsypuje się w rdzę | `tykanie`, potem `roztrzaskanie` + `wybuch` + `rdza` |

### Finisher 2: Zatrzymany (`orryn1`)

| Co się dzieje | Dźwięki |
|---|---|
| Rywal rzuca się do ostatniego ataku | `bicie-serca`, `unik` |
| Świat staje w miejscu, a rywal zawisa w pół skoku | `zatrzymana-chwila`, `tykanie-koniec` |
| Orryn spokojnie go obchodzi i zostawia w powietrzu zatrzymane cięcia | `krok-orryn`, `ciecie` |
| Po drodze sprawdza godzinę | 2× `tykanie` |
| Odwraca się plecami i czas rusza: wszystkie cięcia trafiają naraz | `bicie-serca`, `tykanie-koniec`, `kurant`, kadr cięcia, `wybuch` + `roztrzaskanie` |

### Finisher 3: Kukułka (`orryn2`)

| Co się dzieje | Dźwięki |
|---|---|
| Z nieba spada wielki zegar z kukułką | `ladowanie-mocy`, `nurkowanie`, `wstrzas` + `wielkie-tryby` |
| Bije pełna godzina, drzwi się otwierają i ptak dziobie rywala | `tykanie-koniec`, `kurant`, `sarkofag`, `kukulka` |
| Łapie go dziobem i wciąga do środka | `bicie-serca`, `chwyt`, `cofniecie`, `sarkofag` |
| Cisza. Tyk, tyk | 2× `tykanie`, `bicie-serca`, `tykanie-koniec`, kadr cięcia |
| Zegar wybucha od środka | `kurant` + `wybuch` + `wstrzas` + `roztrzaskanie` |
| Kukułka wychodzi jeszcze raz, z hełmem w dziobie | `kukulka`, `ladowanie` |

### Finisher 4: Północ (`orryn3`)

| Co się dzieje | Dźwięki |
|---|---|
| Z ziemi wyrasta wielka tarcza | `ladowanie-mocy`, `wielkie-tryby` + `gong` |
| Łańcuchy podnoszą rywala i przykuwają go do niej | `waga-dusz`, `chwyt` |
| Pięć minut do północy, wskazówki schodzą się skokami | `tykanie-koniec` i `bicie-serca` na zmianę |
| Cisza | `bicie-serca` |
| Wybija dwunasta: wskazówki zamykają się jak nożyce | kadr cięcia, 3× `kurant`, `garda-zlamana` |
| Tarcza pęka | `wybuch` + `roztrzaskanie` + `wstrzas` |

---

## 13. Gdzie co zmienić

| Chcę zmienić…                                                            | Plik              | Czego szukać                                                                                                                             |
| --------------------------------------------------------------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Nazwę, tytuł, siłę, szybkość, paski, nazwy superataków i finisherów | `js/moves.js`   | `const CHARS`                                                                                                                           |
| Kolejność na ekranie wyboru                                               | `js/moves.js`   | `const ROSTER`                                                                                                                          |
| Obrażenia, zasięg, tempo i animację ciosu                                | `js/moves.js`   | nazwa w kodzie, np. `ankharF`                                                                                                           |
| Pociski i ataki z ziemi lub nieba                                           | `js/game.js`    | `shoot`, `stars`, `whirl`, `hands`, `quicksand`, `spears`, `skyBolt`, `pillars`, `nova`, `hunter`, `clone`, `lob` |
| Zasady bloku, parady, gardy, obrażeń                                      | `js/game.js`    | `strike(` i `hurt(`                                                                                                                   |
| Bombę Morgratha (czas do wybuchu, zasięg) | `js/game.js` | `bomb: {` |
| Długość combo (klatki przerwy, liczba pełnych ogłuszeń) | `js/fighter.js` | `COMBO_GAP`, `COMBO_FULL` |
| Moc na początku rundy | `js/fighter.js` | `START_POWER` |
| Wyrwanie się (koszt, siła odrzucenia)                                     | `js/fighter.js` | `BREAK_COST`, `breakOut(`                                                                                                             |
| Koszt mocy, ładowanie, chodzenie, skok, bota                               | `js/fighter.js` | `act(`, `tick(`, `think(`                                                                                                           |
| Finishery 1 i 2 i scenę superataku 1                                             | `js/cinema.js`  | np. `*ankhar0`, `*ultIn`, `*ultHit`                                                                                                 |
| Finishery 3 i 4 starej piątki | `js/finishery.js` | np. `*ankhar2`, `*ankhar3`; rysunki (miecz, nagrobek, klepsydra, żuraw, paszcza) w `Object.assign(Big` |
| Który przycisk odpala który finisher | `js/fighter.js`, `js/game.js` | `'SHLU'` w `act(`; napisy pod „DOBIJ GO!” przy `'HGFY'` |
| Sceny superataku 2                                                          | `js/ults.js`    | np. `+vaelis`; rysunki (smok, żniwiarz, meteor) w `const Big`                                                                        |
| Sceny superataku 3                                                          | `js/ults3.js`   | np. `+vaelis3`; rysunki (koń, pięść, Anubis, lis, feniks) w `Object.assign(Big`                                                   |
| Losowanie superataku                                                        | `js/game.js`    | `ultDraw(`                                                                                                                              |
| Kolory, hełm, broń, zbroję                                               | `js/knight.js`  | `STYLES`, `HELM`, `drawSword`, `drawKnight`                                                                                       |
| Trudność kampanii: próby, poziomy botów, siła Cienia | `js/tower.js` | `const TOWER_LEVEL` |
| Liczbę zapisów kampanii (lista mieści sześć) | `js/tower.js` | `const SAVES` |
| Do ilu wygranych trwają walki w kampanii | `js/tower.js` | `TOWER_WINS` |
| Kto jest na start w kampanii i kto kogo uwalnia | `js/tower.js` | `CAMP_START`, `CAMP_FREE`, `KEEPER_NEED` |
| Małe figurki na wieży i ich broń | `js/mini.js` | `drawMini`, `MINI_ARM` |
| Na jakiej arenie walczy postać w kampanii | `js/tower.js` | `const TOWER_HOME` |
| Teksty rozmów w kampanii | `js/story.js` | `STORY` (plik powstaje z `robocze/historia/wszystkie.md` poleceniem `node robocze/historia/do-gry.js`) |
| Wygląd okienka rozmowy i tempo pisania | `js/talk.js` | `const Talk` |
| Zachowanie rywala i opcje treningu | `js/training.js` | `const TRAIN_FOE`, `foe(`, `items(` |
| Kolory złotej i mrocznej zbroi | `js/mode.js` | `STYLES[c][2]`, `STYLES[c][3]` |
| Wygląd aren (kolory, tło, cząsteczki) | `js/arenas/*.js` | nazwa areny, np. `wisnie.js`; wspólne narzędzia w `js/stage.js` |
| Ekran wyboru areny | `js/arena.js` | `const Arena` |
| Efekty: iskry, ogień, piasek, kolory energii                               | `js/fx.js`      | `const EN`, `const Fx`                                                                                                                |
| Przypisanie i głośność dźwięków                                      | `js/sounds.js`  | `const SOUNDS`                                                                                                                          |
| Sterowanie dotykowe: układ, wielkość i czułość gałki | `js/touch.js` | `layout(`, `R:`, `DEAD:` |
| Klawisze i przyciski pada                                                   | `js/input.js`   | `const KB`, `Pads.read`                                                                                                               |
| Okno „Sterowanie”                                                 | `js/help.js`    | `KEY` (oznaczenia przycisków), `LISTS` (lista ciosów)                                                                               |
| Sam dźwięk                                                                | `assets/sounds` | podmień plik `.wav` pod tą samą nazwą                                                                                               |

Isvara, Zhaira, Gorvald i Orryn mają prawie wszystko w jednym pliku: `js/postacie/isvara.js`, `js/postacie/zhaira.js`, `js/postacie/gorvald.js` i `js/postacie/orryn.js`. Są tam wygląd, dźwięki, ruchy, pociski, sceny superataków i finishery. Poza nimi leżą tylko zasady: zamrożenie w `frost(` w `js/game.js`, tempo trucizny w `js/fighter.js` (`pois`), chwyt i pancerz w `canGrab(`, `grab(` i `absorb(` w `js/game.js`, a siła spowolnienia w `SLOW` w `js/game.js`.

**Najważniejsze wartości w opisie ciosu (`hits`)**

| Wartość      | Znaczenie                                                            |
| -------------- | -------------------------------------------------------------------- |
| `s`, `e`   | klatki, między którymi cios trafia                                 |
| `x`, `y`   | obszar trafienia przed postacią, w pikselach                        |
| `dmg`        | obrażenia przed mnożnikami                                         |
| `st`         | jak długo trafiony nie może się ruszyć                           |
| `kb`, `vy` | siła odrzutu w bok i w górę (ujemne `vy` = w górę)            |
| `kd: 1`      | przewraca                                                            |
| `gd`         | ile zabiera gardy (bez wpisu 13)                                     |
| `bs`         | ile klatek stoi po bloku (bez wpisu 13, a przy `big` 19)             |
| `big: 1`     | ciężkie trafienie: większy efekt i dźwięk `trafienie-ciezkie` |
| `el: 1`      | cios żywiołem: efekt i dźwięk żywiołu                          |
| `drain: 1`   | leczy atakującego                                                   |
| `pull: 1`    | przyciąga trafionego                                                |
| `grow`       | obszar trafienia rośnie do pełnego zasięgu przez tyle klatek      |
| `frost: 1`   | dodaje kryształek szronu (Isvara) |
| `ice: 1`     | zamraża od razu (Isvara); czas to `ICE_TIME` w `js/game.js` |
| `ven: 1`     | zatruwa (Zhaira) |
| `bounce: 1`  | atakujący odbija się od trafionego |
| `grab: 1`    | chwyt: omija blok i zaczyna rzut (Gorvald) |

Poza `hits` ruch może mieć `again: [od, do]` i `undo`: drugie naciśnięcie mocy między tymi klatkami uruchamia `undo` (powrót Orryna). Inny koszt mocy wpisuje się w `cost` w `CHARS`, np. `cost: { B: 10 }`.

### Skąd w kodzie bierze się dźwięk

Kod nie używa nazw plików, tylko krótkich nazw zdarzeń. Zdarzenie z końcówką postaci (np. `swing:kage`) ma pierwszeństwo przed ogólnym.

| Zdarzenie           | Pliki                                                  | Głośność |
| ------------------- | ------------------------------------------------------ | ------------ |
| `swing`           | `bron/zamach-lekki-nekros`                           | 0,3          |
| `swing2`          | `bron/zamach-ciezki-vaelis`                          | 0,45         |
| `hit`             | `walka/trafienie-lekkie`                             | 0,75         |
| `heavy`           | `walka/trafienie-ciezkie`                            | 1            |
| `slice`           | `bron/ciecie`                                        | 0,7          |
| `block`           | `walka/blok`                                         | 1            |
| `parry`           | `walka/parada`                                       | 1            |
| `clash`           | `walka/starcie-ostrzy`                               | 1            |
| `break`           | `walka/garda-zlamana`                                | 0,8          |
| `jump`            | `ruch/skok`                                          | 0,3          |
| `land`            | `ruch/ladowanie`                                     | 0,4          |
| `dash`            | `ruch/unik`                                          | 0,35         |
| `burst`           | `magia/krag-gromow` + `magia/wybuch-bas`           | 0,7 + 0,5    |
| `thunder`         | `magia/piorun`                                       | 0,45         |
| `zap`             | `magia/prad`                                         | 0,6          |
| `fire`            | `magia/ogien`                                        | 0,65         |
| `soul`            | `magia/dusza`                                        | 0,5          |
| `sand`            | `magia/piasek`                                       | 0,6          |
| `whirl`           | `magia/wir-piasku`                                   | 0,6          |
| `spear`           | `magia/wlocznia-z-piasku`                            | 0,6          |
| `coffin`          | `magia/sarkofag`                                     | 1            |
| `scales`          | `magia/waga-dusz`                                    | 0,8          |
| `wave`            | `magia/fala-blyskawic`                               | 0,6          |
| `lunge`           | `magia/szarza-blyskawic`                             | 0,6          |
| `nova` | `magia/wybuch-gromu` | 0,7 |
| `dragon` | `magia/smok-burzy` | 0,8 |
| `greatsword` | `magia/miecz-z-nieba` | 0,8 |
| `scythe`          | `magia/rzut-kosa`                                    | 0,6          |
| `teleport`        | `magia/teleport`                                     | 0,6          |
| `hands`           | `magia/rece-z-ziemi`                                 | 0,7          |
| `spin`            | `magia/wirujaca-kosa`                                | 0,6          |
| `shuriken`        | `magia/shurikeny`                                    | 0,5          |
| `iaido`           | `magia/iaido`                                        | 0,6          |
| `stance`          | `magia/kontra`                                       | 0,5          |
| `fireball`        | `magia/kula-ognia`                                   | 0,6          |
| `firedash`        | `magia/ognista-szarza`                               | 0,6          |
| `pillar`          | `magia/slup-ognia`                                   | 0,5          |
| `dive`            | `magia/nurkowanie`                                   | 0,6          |
| `rise`            | `magia/wznoszacy-grom`                               | 0,6          |
| `hunt`            | `magia/glodna-dusza`                                 | 0,55         |
| `bite`            | `magia/ugryzienie-duszy`                             | 0,6          |
| `whip`            | `magia/bicz-pustyni`                                 | 0,7          |
| `clone`           | `magia/klon-cienia`                                  | 0,5          |
| `needles`         | `magia/ciecia-klona`                                 | 0,6          |
| `lob`             | `magia/rzut-bomby`                                   | 0,5          |
| `ember`           | `magia/zarowa-bomba` + `magia/wybuch-bas`          | 0,75 + 0,4   |
| `charge`          | `magia/ladowanie-mocy`                               | 0,65         |
| `boom`            | `magia/wybuch` + `magia/wybuch-bas`                | 0,9 + 0,6    |
| `shatter`         | `magia/roztrzaskanie`                                | 1            |
| `gong`            | `sygnaly/gong`                                       | 0,8          |
| `ready`           | `sygnaly/superatak-gotowy`                           | 1            |
| `heart`           | `sygnaly/bicie-serca` + `sygnaly/bicie-serca`      | 1 + 0,7      |
| `pulse`           | `sygnaly/bicie-serca` + `sygnaly/bicie-serca`      | 0,6 + 0,42   |
| `tick`            | `sygnaly/tykanie`                                    | 0,8          |
| `tick2`           | `sygnaly/tykanie-koniec`                             | 0,9          |
| `combo`           | `sygnaly/combo`                                      | 0,45         |
| `deny`            | `sygnaly/brak-mocy`                                  | 0,9          |
| `move`            | `menu/przesuniecie`                                  | 0,9          |
| `ok`              | `menu/zatwierdzenie`                                 | 0,5          |
| `swing:vaelis`    | `bron/zamach-lekki-vaelis`                           | 0,4          |
| `swing2:vaelis`   | `bron/zamach-ciezki-vaelis`                          | 0,9          |
| `step:vaelis`     | `ruch/krok-vaelis`                                   | 0,2          |
| `hit:vaelis`      | `walka/trafienie-lekkie` + `bron/ostrze-vaelis`    | 0,75 + 0,4   |
| `heavy:vaelis`    | `walka/trafienie-ciezkie` + `bron/ostrze-vaelis`   | 1 + 0,55     |
| `swing:kage`      | `bron/zamach-lekki-kage`                             | 0,4          |
| `swing2:kage`     | `bron/zamach-ciezki-kage`                            | 0,5          |
| `step:kage`       | `ruch/krok-kage`                                     | 0,2          |
| `hit:kage`        | `walka/trafienie-lekkie` + `bron/ostrze-kage`      | 0,75 + 0,4   |
| `heavy:kage`      | `walka/trafienie-ciezkie` + `bron/ostrze-kage`     | 1 + 0,55     |
| `swing:nekros`    | `bron/zamach-lekki-nekros`                           | 0,4          |
| `swing2:nekros`   | `bron/zamach-ciezki-nekros`                          | 0,5          |
| `step:nekros`     | `ruch/krok-nekros`                                   | 0,2          |
| `hit:nekros`      | `walka/trafienie-lekkie` + `bron/ostrze-nekros`    | 0,75 + 0,4   |
| `heavy:nekros`    | `walka/trafienie-ciezkie` + `bron/ostrze-nekros`   | 1 + 0,55     |
| `swing:morgrath`  | `bron/zamach-lekki-morgrath`                         | 0,4          |
| `swing2:morgrath` | `bron/zamach-ciezki-morgrath`                        | 0,5          |
| `step:morgrath`   | `ruch/krok-morgrath`                                 | 0,2          |
| `hit:morgrath`    | `walka/trafienie-lekkie` + `bron/ostrze-morgrath`  | 0,75 + 0,4   |
| `heavy:morgrath`  | `walka/trafienie-ciezkie` + `bron/ostrze-morgrath` | 1 + 0,55     |
| `swing:ankhar`    | `bron/zamach-lekki-ankhar`                           | 0,4          |
| `swing2:ankhar`   | `bron/zamach-ciezki-ankhar`                          | 0,5          |
| `step:ankhar`     | `ruch/krok-ankhar`                                   | 0,2          |
| `hit:ankhar`      | `walka/trafienie-lekkie` + `bron/ostrze-ankhar`    | 0,75 + 0,4   |
| `heavy:ankhar`    | `walka/trafienie-ciezkie` + `bron/ostrze-ankhar`   | 1 + 0,55     |
| `frost` | `magia/lod` | 0,5 |
| `lance` | `magia/lodowa-wlocznia` | 0,6 |
| `slide` | `magia/slizg` | 0,6 |
| `spikes` | `magia/kolce-lodu` | 0,6 |
| `wall` | `magia/lodowa-sciana` | 0,65 |
| `freeze` | `magia/zamrozenie` | 0,7 |
| `ice` | `magia/pekajacy-lod` | 0,7 |
| `blizzard` | `magia/wichura` | 0,75 |
| `venom` | `magia/jad` | 0,55 |
| `spit` | `magia/plucie-jadem` | 0,6 |
| `lash` | `magia/atak-zmii` | 0,6 |
| `nest` | `magia/gniazdo` | 0,65 |
| `skin` | `magia/zrzucona-skora` | 0,6 |
| `hiss` | `magia/syk-weza` | 0,65 |
| `swing:isvara` | `bron/zamach-lekki-isvara` | 0,4 |
| `swing2:isvara` | `bron/zamach-ciezki-isvara` | 0,5 |
| `step:isvara` | `ruch/krok-isvara` | 0,2 |
| `hit:isvara` | `walka/trafienie-lekkie` + `bron/ostrze-isvara` | 0,75 + 0,4 |
| `heavy:isvara` | `walka/trafienie-ciezkie` + `bron/ostrze-isvara` | 1 + 0,55 |
| `swing:zhaira` | `bron/zamach-lekki-zhaira` | 0,4 |
| `swing2:zhaira` | `bron/zamach-ciezki-zhaira` | 0,5 |
| `step:zhaira` | `ruch/krok-zhaira` | 0,2 |
| `hit:zhaira` | `walka/trafienie-lekkie` + `bron/ostrze-zhaira` | 0,75 + 0,4 |
| `heavy:zhaira` | `walka/trafienie-ciezkie` + `bron/ostrze-zhaira` | 1 + 0,55 |
| `stone` | `magia/kamien` | 0,55 |
| `boulder` | `magia/rzut-glazem` | 0,6 |
| `rubble` | `magia/pekniecie-glazu` | 0,75 |
| `quake` | `magia/wstrzas` + `magia/wybuch-bas` | 0,8 + 0,4 |
| `rune` | `magia/runa-zelaza` | 0,7 |
| `cavein` | `magia/zawal` | 0,9 |
| `grab` | `magia/chwyt` | 0,8 |
| `anvil` | `magia/kowadlo` | 0,7 |
| `bell` | `magia/dzwon` | 0,95 |
| `swing:gorvald` | `bron/zamach-lekki-gorvald` | 0,4 |
| `swing2:gorvald` | `bron/zamach-ciezki-gorvald` | 0,5 |
| `step:gorvald` | `ruch/krok-gorvald` | 0,2 |
| `hit:gorvald` | `walka/trafienie-lekkie` + `bron/ostrze-gorvald` | 0,75 + 0,4 |
| `heavy:gorvald` | `walka/trafienie-ciezkie` + `bron/ostrze-gorvald` | 1 + 0,55 |
| `clock` | `magia/mechanizm` | 0,55 |
| `cogwheel` | `magia/zebatka` | 0,6 |
| `undo` | `magia/cofniecie` | 0,6 |
| `stasis` | `magia/zatrzymana-chwila` | 0,7 |
| `pendulum` | `magia/wahadlo` | 0,7 |
| `echo` | `magia/echo` | 0,6 |
| `chime` | `magia/kurant` | 0,8 |
| `gears` | `magia/wielkie-tryby` | 0,85 |
| `cuckoo` | `magia/kukulka` | 0,8 |
| `rust` | `magia/rdza` | 0,7 |
| `swing:orryn` | `bron/zamach-lekki-orryn` | 0,4 |
| `swing2:orryn` | `bron/zamach-ciezki-orryn` | 0,5 |
| `step:orryn` | `ruch/krok-orryn` | 0,2 |
| `hit:orryn` | `walka/trafienie-lekkie` + `bron/ostrze-orryn` | 0,75 + 0,4 |
| `heavy:orryn` | `walka/trafienie-ciezkie` + `bron/ostrze-orryn` | 1 + 0,55 |

Zdarzenia ogólne `swing` i `swing2` (bez postaci) to tylko zapas dla postaci bez własnych zamachów. Obecnie nic ich nie używa: każda postać ma swoje.

---

## 14. Jak dodać nową postać

Cała postać mieści się w jednym pliku. Najłatwiej skopiować `js/postacie/isvara.js` i zmieniać po kolei:

1. **Wygląd**: hełm w `HELM`, dwa zestawy kolorów w `STYLES`, zbroja i peleryna w `LOOK`, broń w `WEAPON`.
2. **Dźwięki**: własne zdarzenia w `SOUNDS` i wywołanie `heroSounds('<nazwa>')`. Głosy to `VOX` i `CRY`.
3. **Postać**: wpis w `CHARS` i `ROSTER.push('<nazwa>')`. Pole `back` mówi botowi, kiedy użyć mocy do tyłu, a `near` to samo dla mocy do przodu (potrzebne tylko chwytowi). Funkcja `think` pozwala dopisać botowi własne pomysły (Orryn używa jej do Echa i powrotu).
4. **Ruchy** w `MOVES`: `<nazwa>S`, `F`, `B`, `D`, `A` i `U`, a potem `bigUlts('<nazwa>')`, które tworzy `<nazwa>V` i `<nazwa>W`.
5. **Własne pociski i ataki z ziemi** w `SHOT` i `ZONE`, jeśli moce ich potrzebują.
6. **Sceny** w `Cine`: superataki `+<nazwa>` i `+<nazwa>3`, cztery finishery od `<nazwa>0` do `<nazwa>3` (nazwy po kolei w polu `fin` w `CHARS`). Scena `=<nazwa>` jest dodatkowa: zastępuje pięć czarnych kadrów superataku 1.

Poza tym plikiem:

7. Jedna linijka `<script>` w `index.html`, obok pozostałych postaci.
8. `js/fx.js`: kolory energii w `EN`, jeśli żywioł jest nowy.
9. `assets/sounds`: cztery obowiązkowe pliki, `bron/zamach-lekki-…`, `bron/zamach-ciezki-…`, `bron/ostrze-…`, `ruch/krok-…`, oraz dźwięki własnych mocy.
10. Dopisanie postaci tutaj, dźwięków w `assets/sounds/LISTA.md`, a nowych źródeł w `LICENCJE.md`.

Pierwsza piątka jest zrobiona starszym sposobem i rozłożona po plikach z rozdziału 13.

Ekran wyboru sam układa portrety w dwóch rzędach na środku. Nowa postać trafia też od razu do puli losowej postaci, którą może wybrać gracz albo bot (`draft(` w `js/select.js`). Do rywali w kampanii dołącza sama (gra losuje wtedy siedmiu z większej grupy), razem ze złotą i mroczną zbroją. Rozmowy dopisuje się w `js/story.js`; gdy ich brakuje, gra po prostu je pomija. Żeby dało się nią grać w kampanii, dopisz w `CAMP_FREE` w `js/tower.js`, kto ją uwalnia (Nekros, Gorvald i Morgrath mają wolne miejsce); kto już przeszedł wieżę tą postacią, dostanie nową od razu. Broń małej figurki dopisz w `MINI_ARM` w `js/mini.js`, bez tego trzyma miecz; jeśli ma własną arenę, dopisz ją w `TOWER_HOME` w `js/tower.js`, bez tego walczy na losowej.

### Jak dodać nową arenę

1. Nowy plik w `js/arenas`, najłatwiej jako kopia istniejącego, z wpisem `ARENAS.push({ … })` na końcu.
2. Jedna linijka `<script>` w `index.html`, obok pozostałych aren. Kolejność linijek to kolejność na ekranie wyboru.

Miniatura i opcja LOSOWA działają same. Na ekranie widać sześć kafelków, a że aren jest więcej, lista się przewija.

| Pole          | Co to jest                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------------ |
| `name`        | Pełna nazwa na ekranie wyboru                                                                    |
| `short`       | Podpis pod miniaturą, do 9 znaków                                                               |
| `music`       | Opcjonalnie: utwór z `TRACKS` w `js/music.js`. Bez tego pola gra wspólna muzyka walki             |
| `themes`      | Trzy zestawy kolorów: runda 1, 2 i 3 (dalej od początku)                                         |
| `build(T)`    | Rysuje warstwy tła, od nieba do posadzki. Bez tego pola arena ma napis „WKRÓTCE” i nie da się jej wybrać |
| `tick(T, dt)` | Cząsteczki w powietrzu: płatki, iskry, piasek                                                    |
| `live`        | Opcjonalnie: ruchome tło rysowane w każdej klatce, np. lampiony albo lawa                        |

Zasady:

- **Tarcza na niebie** (księżyc, słońce, zaćmienie) musi być w miejscu `ECL`, bo rozpala ją finisher Morgratha Gniew Zaćmienia.
- **Tylko kostka wyglądu** (`rnd`, `chance`), nigdy `Dice`. Arena nie może wpływać na walkę, bo online każdy gracz może mieć inną.
- **Rysunek szerszy niż arena**: posadzka i mur muszą sięgać o 200 pikseli (`EDGE`) poza oba końce, bo tam zagląda kamera w scenkach.
- **Tło ciemniejsze od postaci**, żeby walka była czytelna.

---

## 15. Rzeczy, o których warto wiedzieć

### Dwie kostki: walka i wygląd

Gra online wymaga, żeby oba komputery policzyły dokładnie tę samą walkę. Dlatego losowanie jest rozdzielone:

- **Kostka walki** (`Dice.rnd`, `Dice.irnd`, `Dice.pick`, `Dice.chance`): wszystko, co wpływa na przebieg gry, czyli pozycje, trafienia, wybór superataku i decyzje bota.
- **Kostka wyglądu** (`rnd`, `irnd`, `pick`, `chance`): iskry, płatki, drgania ekranu i głosy.

W kodzie walki trzeba też używać `sin`, `cos`, `atan2`, `hypot` i `pow` z `js/core.js`, a nie `Math.sin` i podobnych, bo wbudowane mogą się minimalnie różnić między przeglądarkami.

### Walka online

Przez sieć idą tylko przyciski, a walkę liczy każdy komputer sam (`js/net.js`).

- **Opóźnienie**: przycisk działa po kilku klatkach (2 do 9, zależnie od połączenia), po równo u obu graczy. Gdy przyciski rywala nie dotrą na czas, gra na chwilę staje.
- **Kontrola zgodności**: co pół sekundy obie gry porównują skrót stanu walki. Gdy się różni, obaj gracze wracają do wyboru postaci.
- **Wersja gry**: obaj muszą mieć ten sam kod walki. Po każdej zmianie ciosów lub postaci trzeba odświeżyć stronę u obu graczy.
- **Arena**: każdy gracz wybiera swoją i tylko on ją widzi. Walka rusza, gdy wybiorą obaj.

### Areny

Arenę wybiera się po wyborze postaci. Na jednym komputerze wybiera gracz 1, a rewanż zostaje na tej samej arenie. Areny różnią się tylko wyglądem: wielkość i zasady są wszędzie takie same.

| Arena            | Plik                     | Runda 1           | Runda 2         | Runda 3           | Co się rusza                                  |
| ---------------- | ------------------------ | ----------------- | --------------- | ----------------- | --------------------------------------------- |
| Miasto Zaćmienia | `js/arenas/miasto.js`    | Zmierzch          | Noc z deszczem  | Krwawe zaćmienie  | Pochodnie, iskry, deszcz i błyskawice         |
| Świątynia Wiśni  | `js/arenas/wisnie.js`    | Różowy świt       | Błękitna noc    | Czerwony księżyc  | Płatki, świetliki, kołyszące się lampiony     |
| Grobowiec Słońca | `js/arenas/grobowiec.js` | Złote popołudnie  | Turkusowa noc   | Burza piaskowa    | Ogień w misach, piasek na wietrze             |
| Serce Wulkanu    | `js/arenas/wulkan.js`    | Żar               | Popiół i dym    | Erupcja           | Lawospady, iskry, popiół, wybuchy krateru     |
| Cmentarz Dusz    | `js/arenas/cmentarz.js`  | Północ            | Fioletowa mgła  | Noc dusz          | Dusze, nietoperze, wiszące klatki, mgła       |
| Zamarznięta Twierdza | `js/arenas/twierdza.js` | Zielona zorza | Zamieć | Szkarłatna zorza | Ruchoma zorza, śnieg, zimny ogień w misach, mgła |
| Świątynia Węży | `js/arenas/dzungla.js` | Zmierzch w dżungli | Nocna ulewa | Jadowa pełnia | Wodospady, oczy posągu i w gęstwinie, węże na pnączach, świetliki, deszcz |
| Podziemna Kuźnia | `js/arenas/kuznia.js` | Rozpalony piec | Nocna zmiana, błękitne runy | Wielki wytop | Koła zębate, dwa młoty mechaniczne, lejący się metal, żar pieca, pulsujące runy, światło księżyca z szybu |

### Muzyka

Całą muzykę gra kod, bez plików dźwiękowych. Menu, wybór postaci i wspólny utwór walki są w `js/audio.js`, a utwory aren i ich instrumenty w `js/music.js`.

| Arena            | Utwór    | Charakter                                                        |
| ---------------- | -------- | ---------------------------------------------------------------- |
| Świątynia Wiśni  | `wisnie` | Spokojny: koto, bębny taiko, od 9. taktu flet                    |
| Serce Wulkanu    | `wulkan` | Ciężki: przesterowane riffy, kowadło, od 9. taktu rogi           |
| Grobowiec Słońca | `grobowiec` | Orientalny: lutnia, darbuka, od 9. taktu piszczałka           |
| Cmentarz Dusz    | `cmentarz`  | Szybki gotycki: klawesyn, organy, gitara, od 9. taktu chór    |
| Zamarznięta Twierdza | `twierdza` | Mroźny i podniosły: ostre smyczki, szklane dzwonki, janczary, od 9. taktu skrzypce z rogami i chór |
| Świątynia Węży | `dzungla` | Plemienny i niepokojący: marimba, kongi, grzechotka, od 9. taktu piszczałka zaklinacza węży i chór |
| Podziemna Kuźnia | `kuznia` | Pieśń pracy: niski męski chór, dwa młoty na kowadle, miech, galop smyczków, od 9. taktu rogi |
| Miasto Zaćmienia i areny bez własnego utworu | wspólny | Mroczna pętla z basem, bębnami i melodią |

Runda finałowa jest szybsza i wyższa. W `TRACKS` zmienia się tempo (`bpm`, `fin`), głośność (`vol`) i same nuty. Online każdy słyszy muzykę swojej areny.

### Obecny stan

| Co                     | Szczegóły                                                                                                                                                                                                                |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Głosy postaci         | Celowo wyłączone. Włącza je `on: true` w `js/voice.js`                                                                                                                                                             |
| Zasięg superataków   | Superataki 2 i 3 każdej postaci sięgają ok. 300 pikseli. Superatak 1: ataki Ankhara i Morgratha sięgają ok. 260 pikseli, z większej odległości chybiają. Vaelis, Nekros, Kage, Zhaira i Orryn sięgają dalej, a Isvara najbliżej, ok. 140 pikseli. Gorvald ma ten sam ruch co Morgrath |
| Własne dźwięki mocy | Każda moc ma własny dźwięk. Wyjątkami są piorun z nieba Vaelisa (`piorun`) oraz przejście pod piaskiem i ruchome piaski Ankhara (`piasek`). Grad Isvary brzmi jak jej włócznia, a Spadający Kieł Zhairy jak Atak Żmii                                                                      |

---

## 16. Wyniki testów

Testy z 25.12.2026. Walczyły ze sobą boty tego samego poziomu, każda postać z każdą. Boty nie grają jak ludzie, więc liczby pokazują kierunek, a nie wyrok.

„Przed” to gra sprzed zmian bomby Morgratha i mocy na początku rundy, „po” to gra z tymi dwiema zmianami, a „teraz” to gra także ze skróconymi combo (3.3).

Liczby w tym rozdziale są sprzed osłabienia lekkich ciosów (26.12.2026). Osobna próba na ok. 9 tysiącach rund pokazała, że siła postaci prawie się przez nie nie zmieniła.

### Dziewięć postaci: stan obecny

Testy z 27.12.2026, już z Gorvaldem i z superatakiem, którego nie da się przerwać. Ile meczów wygrywa każda postać:

| Postać | Średni bot | Trudny bot |
|---|---|---|
| Nekros | 57% | 59% |
| Gorvald | 52% | 47% |
| Zhaira | 51% | 52% |
| Morgrath | 52% | 50% |
| Isvara | 52% | 46% |
| Ankhar | 47% | 47% |
| Kage | 47% | 49% |
| Vaelis | 39% | 47% |
| Orryn (dodany później) | 50% | 50% |

- Ok. 3200 meczów na poziom, ok. 800 na postać, margines ok. 3,5 punktu. Żaden mecz się nie zawiesił.
- Superataki trafiają częściej: przed zmianą na średnim poziomie wchodziło 73%, teraz 91%. Układ sił prawie się przy tym nie zmienił.
- Wynik Gorvalda zmierzono osobno po obniżeniu jego mnożnika siły z 1,17 na 1,10 (ok. 2800 meczów na poziom, margines ok. 2 punktów). Wcześniej miał 55% i 51%. Wyniki pozostałych postaci są sprzed tej zmiany.
- Gorvald przeciw samemu Morgrathowi wygrywa ok. 45% meczów na obu poziomach (ok. 400 meczów na poziom).
- Nekros nadal jest za silny, a Vaelis najsłabszy.
- Bot trafia chwytem mniej więcej co piąty raz. Człowiek, który umie do niego podejść, może grać Gorvaldem lepiej. Bot nie wykorzystuje też zamrożenia Isvary.

- Orryna zmierzono osobno (ok. 4500 meczów na poziom, margines ok. 1,5 punktu). Najtrudniej mu z Nekrosem (44% i 41%), najłatwiej z Vaelisem (54% i 52%) i Gorvaldem (51% i 57%). Wyniki pozostałych postaci są sprzed jego dodania. Ich moce i siła się nie zmieniły: 112 walk na starym i nowym kodzie przebiegło identycznie.
- Bot używa Echa prosto. Człowiek, który ustawi cień po drugiej stronie rywala, może wycisnąć z Orryna więcej.

Dalsze punkty (16.1 i 16.2) to starsze pomiary, z czasów pięciu postaci.

### Klepanie samego lekkiego ciosu

Ile rund wygrywa gracz, który tylko idzie do przodu i wciska lekki, z botem:

| | Łatwy bot | Średni | Trudny |
|---|---|---|---|
| Przed osłabieniem | 99% | 52% | 23% |
| Teraz | 75% | 4% | 1% |

### 16.1. Turniej: ile meczów wygrywa każda postać

| Postać | Średni bot: przed | po | teraz | Trudny bot: przed | po | teraz |
|---|---|---|---|---|---|---|
| Nekros | 69% | 65% | 66% | 62% | 63% | 61% |
| Morgrath | 51% | 54% | 55% | 52% | 50% | 57% |
| Ankhar | 50% | 50% | 47% | 52% | 51% | 51% |
| Kage | 42% | 43% | 45% | 44% | 42% | 43% |
| Vaelis | 38% | 39% | 38% | 41% | 45% | 39% |

- Średni bot: 2000 meczów, margines błędu ok. 3,5 punktu. Trudny bot: 1000 meczów, margines ok. 5 punktów. Mniejsze różnice mogą być przypadkiem.
- Nekros jest wyraźnie za silny, Vaelis i Kage są najsłabsi. Żadna ze zmian tego nie naprawiła.
- Strony są równe: lewa wygrywa 49–53% meczów. Runda trwa średnio 26–28 s. Żaden mecz się nie zawiesił.

**Kto z kim wygrywa** (średni bot, po zmianach; wiersz wygrywa z kolumną, 200 meczów na parę, margines ok. 7 punktów)

| | Vaelis | Nekros | Ankhar | Kage | Morgrath |
|---|---|---|---|---|---|
| Vaelis | – | 36% | 38% | 44% | 38% |
| Nekros | 65% | – | 60% | 70% | 65% |
| Ankhar | 62% | 41% | – | 55% | 42% |
| Kage | 57% | 31% | 45% | – | 40% |
| Morgrath | 62% | 35% | 58% | 61% | – |

### 16.2. Statystyki mocy

Średni bot, przed zmianami.

**Jak często trafia** (Kage rani jedną mocą kilka razy, więc jego procentów nie da się porównać)

| | Sam przycisk | Do przodu | Do tyłu | W dół | W skoku |
|---|---|---|---|---|---|
| Vaelis | 55% | 62% | 57% | 26% | 70% |
| Nekros | 89% | 69% | 45% | 61% | 67% |
| Ankhar | 56% | 53% | 71% | 52% | 70% |
| Kage | – | – | 71% | – | – |
| Morgrath | 48% | 60% | 29% | 62% | 47% |

**Średnie obrażenia na jedno użycie** (razem z chybieniami; kontra Kage liczy się osobno: 10,8, gdy się uda)

| | Sam przycisk | Do przodu | Do tyłu | W dół | W skoku |
|---|---|---|---|---|---|
| Vaelis | 4,0 | 5,5 | 4,8 | 2,7 | 6,5 |
| Nekros | 5,4 | 6,6 | 2,8 | 5,2 | 6,0 |
| Ankhar | 4,4 | 5,1 | 3,5 | 2,8 | 6,3 |
| Kage | 5,1 | 5,3 | 4,8 | – | 3,6 |
| Morgrath | 4,8 | 7,1 | 1,9 | 6,5 | 5,1 |

**Jak często ktoś obrywa w trakcie własnej mocy** (im mniej, tym bezpieczniejsza)

| | Sam przycisk | Do przodu | Do tyłu | W dół | W skoku |
|---|---|---|---|---|---|
| Vaelis | 22% | 12% | 15% | 27% | 22% |
| Nekros | 20% | 10% | 25% | 44% | 6% |
| Ankhar | 21% | 13% | 26% | 43% | 26% |
| Kage | 15% | 10% | 9% | 19% | 14% |
| Morgrath | 24% | 17% | 44% | 32% | 10% |

- Moc do przodu daje każdej postaci najwięcej obrażeń: 22–27% wszystkich.
- Superataki trafiają w 58–88% użyć.
- Najsłabsze moce: bomba Morgratha (przed zmianą) i Wybuch gromu Vaelisa (moc w dół).

**Żarowa Bomba przed zmianą i po niej**

| | Przed | Po |
|---|---|---|
| Czas od upadku do wybuchu | 22 klatki | 12 klatek |
| Zasięg wybuchu od środka w każdą stronę | 44 piksele | 64 piksele |
| Trafienia, średni / trudny bot | 29% / 29% | 37% / 38% |
| Obrażenia na użycie, średni / trudny bot | 1,9 / 2,0 | 2,5 / 2,6 |
| Morgrath obrywa w trakcie rzutu, średni / trudny bot | 44% / 46% | 44% / 45% |

---

## 17. Pomysły na później

Tego jeszcze nie ma w grze.

### Drugi wariant mocy

Każda moc miałaby dwa warianty, a gra losowałaby, który wyjdzie. Proponowane zasady:

1. **Następny wariant widać z góry**, jako małą ikonę przy pasku mocy. Losowość zostaje, ale obaj gracze wiedzą, czego się spodziewać. Przy losowaniu w ciemno gracz przegrywałby przez pecha, a serii ciosów nie dałoby się powtórzyć.
2. **Oba warianty mają tę samą rolę**, ten sam koszt i podobną siłę. Różnią się przebiegiem.
3. **Najpierw tylko moc do przodu**, czyli 8 nowych ruchów zamiast 40. Jeśli się sprawdzi, dojdą następne.

| Postać | Moc do przodu teraz | Drugi wariant |
|---|---|---|
| Vaelis | Szarża | **Skok Gromu:** przelatuje nad pociskami i spada z piorunem |
| Nekros | Teleport | **Hak Kosy:** sunie nisko przy ziemi i podcina rywala |
| Ankhar | Przejście pod piaskiem | **Szarża Skarabeuszy:** pędzi na fali piasku i wybija rywala w górę |
| Kage | Iaido | **Taniec Cieni:** trzy szybkie doskoki, każdy z cięciem |
| Morgrath | Ognista szarża | **Taran Pożogi:** wolniejszy, ale jeden cios go nie zatrzyma |

Dla Isvary, Zhairy, Gorvalda i Orryna drugi wariant trzeba dopiero wymyślić.

Najpierw warto wyrównać siłę postaci (rozdział 16), bo nowe moce utrudnią balans.

### Zbijanie paska mocy

Dziś pełny pasek można trzymać bez ryzyka i czekać na okazję, a bicie rywala jeszcze go ładuje. Zasada po zmianie: **kto czeka z pełnym paskiem, ten ryzykuje, że go straci.**

Do wprowadzenia razem (liczby są na start, do sprawdzenia w testach):

1. **Ciosy zbijają pełny pasek.** Kto ma 100 mocy i obrywa, traci 8 za ciężki cios i 4 za cios kończący serię. Lekkie ciosy nic nie zabierają, żeby nie wróciło klepanie jednego przycisku.
2. **Parada kradnie moc.** Dziś daje 15 mocy, a po zmianie zabierałaby je rywalowi.
3. **Złamana garda** zabiera 30 mocy.

Zabezpieczenia:

- Jedna seria zbija najwyżej 25 mocy.
- Zbijanie za ciosy działa tylko przy pełnym pasku i do końca tej serii. Przy niższym moc rośnie za otrzymane obrażenia tak jak dziś, więc przegrywający może się odkuć.
- Przy stracie pasek błyska, wypadają z niego iskry i gra krótki dźwięk.

Do sprawdzenia turniejem botów: czy mecze się nie wydłużą i czy nie zyskają za bardzo Gorvald i Morgrath, którzy mają najmocniejszy ciężki cios.

Pomysły zapasowe:

- **Wyciekanie:** pełny pasek trzyma się 8 sekund, potem powoli spada do 80. Wada: karze też kogoś, kto uczciwie szuka okazji.
- **Rozproszenie:** osobny cios (blok + ciężki), wolny i prawie bez obrażeń, zabiera 40 mocy. Wada: kolejny przycisk do zapamiętania, a boty trzeba by go nauczyć.

### Nowa postać: Karmilla

Propozycja do dyskusji, nic z tego nie jest jeszcze w kodzie. Z pierwotnej piątki pomysłów Isvara, Zhaira, Gorvald i Orryn są już w grze (rozdziały 9–12). Imiona, moce i liczby można dowolnie zmieniać.

**Założenia**

1. **Postać gra inaczej niż obecne postacie**, a nie tylko ma inny kolor.
2. **Jedna własna zasada na postać.** To ona odróżnia styl gry, reszta działa jak u innych: pięć mocy, trzy superataki, cztery finishery (poniżej są pomysły na pierwsze dwa).
3. **Ma wyraźną słabość**, żeby dało się z nią walczyć.

| | Karmilla |
|---|---|
| Przydomek | Krwawa Hrabina |
| Żywioł | krew |
| Broń | rapier |
| Kolory | karmin i czerń |
| Styl | ryzykuje własnym życiem |
| Własna zasada | Płaci życiem |
| Siła / szybkość / magia | 4 / 4 / 3 |
| Słabość | sama się osłabia |
| Trudność dla gracza | trudna |
| Ile pracy w kodzie | średnio |

#### Karmilla — Krwawa Hrabina

**Wygląd:** zdobiona czarna zbroja, wysoki kołnierz, blada maska, nietoperze zamiast peleryny.

**Własna zasada, Płaci życiem:** gdy brakuje jej mocy, może zapłacić za ruch 6 punktami życia. Trafiając, odzyskuje do połowy tego, co zapłaciła. Nie może się tak zabić.

| Moc | Nazwa | Co robi |
|---|---|---|
| Sam przycisk | Krwawe Ostrze | Półksiężyc krwi o średnim zasięgu |
| Do przodu | Pchnięcie Hrabiny | Najdłuższe pchnięcie w grze, ale tylko na wprost |
| W dół | Róża | Kolce z krwi wyrastają wokół niej i odpychają |
| W powietrzu | Stado | Zamienia się w nietoperze i leci na ukos |
| Do tyłu | Mgła | Znika na chwilę i wraca krok dalej, bez ataku |

- **Superataki:** Ostatni Walc (seria pchnięć), Krwawy Księżyc (z księżyca spada deszcz ostrzy), Polowanie (chmara nietoperzy ciska rywalem po całej arenie).
- **Finishery:** Pocałunek Nocy (rywal blednie i rozsypuje się w płatki róż), Trumna (wieko zamyka się, a ona siada na nim z kielichem).
- **Arena:** Sala Balowa z witrażami i świecznikami.
- **Uwaga:** Nekros też się leczy. Różnica: on okrada rywala, a ona odzyskuje tylko to, co sama zapłaciła.

**Co trzeba przygotować wcześniej**

- **Siła postaci:** Nekros jest za silny, a Vaelis za słaby (rozdział 16). Najlepiej wyrównać ich przed dodaniem nowej.
- **Dźwięki:** potrzebne są co najmniej cztery własne pliki i dźwięki mocy.
- **Bot:** musi nauczyć się nowej zasady, czyli płacenia życiem.

### Arena Wieża Zegarowa

Arena dla Orryna z ruchomym wahadłem i trybami w tle oraz własną muzyką opartą na tykaniu i kurantach. Orryn jest już w grze, areny jeszcze nie ma.
