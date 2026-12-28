'use strict';
// ───────── Teksty kampanii: wstęp, rozmowy z rywalami (przed walką, po wygranej), Cień i zakończenie ─────────
const STORY = {
  vaelis: {
    in: ['Miałem jedno zadanie: przegonić armię spod miasta.', 'Udało mi się to zrobić, ale miasto zostało zburzone.', 'W tej wieży odzyskam godzinę swojego życia. I dzięki temu naprawię miasto.'],
    r: {
      kage: [[['kage', 'Słychać cię od samej bramy. Skradanie ci nie idzie.'], ['vaelis', 'Wcale nie próbowałem się skradać.'], ['kage', 'Teraz to bez znaczenia. Broń się!']], [['kage', 'Śmierć podczas walki to dla mnie zaszczyt.']]],
      ankhar: [[['ankhar', 'Imię, cel wizyty, broń do depozytu.'], ['vaelis', 'Serio? Do mnie mówisz?'], ['ankhar', 'Poznaj siłę moich skarabeuszy!']], [['ankhar', 'Dobra, wchodź. Ale wpisuję cię do zeszytu.']]],
      isvara: [[['isvara', 'Ciszej, mój dwór śpi. Nie pozwolę ci przejść dalej.'], ['vaelis', 'Ja wcale nie pytam o pozwolenie.']], [['isvara', 'Robiłam, co mogłam. Mam nadzieję, że dwór mi wybaczy.']]],
      zhaira: [[['zhaira', 'Zmęczony schodami? Mam coś do picia.'], ['vaelis', 'Od trucicielki? Dziękuję, postoję.']], [['zhaira', 'To była zwykła woda, wiesz?']]],
      nekros: [[['nekros', 'Rycerz Burzy. Jesteś pierwszy na mojej liście.'], ['vaelis', 'Twoja lista przestanie dziś kogokolwiek obchodzić.']], [['nekros', 'Na liście miałem jeszcze pół miasta...']]],
      gorvald: [[['gorvald', 'Co to za blaszka? Ja z takiej robię garnki.'], ['vaelis', 'Na ciebie w zupełności wystarczy.']], [['gorvald', 'Faktycznie, porządna zbroja.']]],
      morgrath: [[['morgrath', 'Klękaj! Stoisz przed królem!'], ['vaelis', 'Chyba królem popiołu. Spaliłeś całe swoje królestwo.']], [['morgrath', 'Ani słowa moim poddanym.']]],
      orryn: [[['orryn', 'Witam. Spóźnienie: cztery minuty.'], ['vaelis', 'Wcale nie byliśmy umówieni.'], ['orryn', 'Każdy tak mówi. Twoja godzina czeka na górze i jest w fatalnym humorze.']], [['orryn', 'Idź. Tylko błagam, niczego tam nie przestawiaj.']]],
      cien: [[['cien', 'No wreszcie. Wiesz, ile razy oglądałem tę burzę?'], ['vaelis', 'Dziś zobaczysz ją po raz ostatni. Przyszedłem odebrać swoją godzinę.']], [['cien', 'Długo ci to zajęło. Bierz swoją godzinę.']]]
    },
    end: [['vaelis', 'Dzień dobry, Isvaro. Zamek puścił, jesteś wolna.'], ['isvara', 'Sto lat na to czekałam. Teraz się odsuń, idę na górę po swoją godzinę.']],
    fin: 'Armii nie ma, a miasto stoi. Na wszelki wypadek montuję piorunochron.'
  },
  kage: {
    in: ['Mój mistrz wezwał mnie na pomoc.', 'Biegłem całą noc. Spóźniłem się o godzinę.', 'Ta wieża odda mi tę godzinę. Tym razem zdążę.'],
    r: {
      vaelis: [[['vaelis', 'Skąd się tu wziąłeś? Nie słyszałem kroków.'], ['kage', 'I nie usłyszysz ostrza.'], ['vaelis', 'To posłuchaj grzmotu!']], [['vaelis', 'Następnym razem chociaż zapukaj.']]],
      ankhar: [[['ankhar', 'Stać! Hasło!'], ['kage', 'Moim hasłem jest katana.'], ['ankhar', 'Nie zgadza się. Ale próbuj dalej.']], [['ankhar', 'Uznajmy, że to było hasło.']]],
      isvara: [[['isvara', 'Dokąd tak pędzisz? Zostań. Na zawsze.'], ['kage', 'Raz się już zatrzymałem. Nigdy więcej.']], [['isvara', 'Biegnij więc. Zazdroszczę każdemu, kto ma do kogo.']]],
      zhaira: [[['zhaira', 'Dwa sztylety na jedną katanę. Uczciwie?'], ['kage', 'Policz jeszcze raz, kiedy skończę.']], [['zhaira', 'Szybki jesteś. Szkoda, że nie jesteś po mojej stronie.']]],
      nekros: [[['nekros', 'Twój mistrz już u mnie był. Pytał o ciebie.'], ['kage', 'Oddasz mi go.'], ['nekros', 'Zapraszam. Kolejka jest tylko w jedną stronę.']], [['nekros', 'Kazał przekazać, że nie jest zły.']]],
      gorvald: [[['gorvald', 'Ta igła to miecz?'], ['kage', 'Wystarczy jedno cięcie.'], ['gorvald', 'A u mnie jedno uderzenie. Zobaczmy, kto pierwszy.']], [['gorvald', 'Dobra stal. Ten, kto ją kuł, znał się na rzeczy.']]],
      morgrath: [[['morgrath', 'Wojownik bez pana! Służ mi!'], ['kage', 'Miałem jednego mistrza. Ty nim nie jesteś.']], [['morgrath', 'Zwalniam cię ze służby. Możesz odejść.']]],
      orryn: [[['orryn', 'Coś takiego. Pierwszy raz jesteś o czasie.'], ['kage', 'Zejdź mi z drogi, zegarmistrzu.'], ['orryn', 'Pośpiech cię zgubił. Pośpiech cię tu przyprowadził.']], [['orryn', 'Zdążysz. Tym razem naprawdę zdążysz.']]],
      cien: [[['cien', 'Zawsze godzinę za mną. Nigdy mnie nie dogonisz.'], ['kage', 'Nie muszę cię gonić. Stoisz mi na drodze.']], [['cien', 'Biegnij. On czeka.']]]
    },
    end: [['kage', 'Droga wolna. Zamek pękł.'], ['zhaira', 'Bez haczyka? Bez zapłaty? Podejrzane.'], ['kage', 'Idź, zanim zmienię zdanie.'], ['zhaira', 'Już idę. Mam na górze jeden kieliszek do podmiany.']],
    fin: 'Zdążyłem. Mistrz spojrzał na mnie i powiedział, że jestem za wcześnie.'
  },
  ankhar: {
    in: ['Tysiąc lat pilnowałem grobowca. Ani razu nie zmrużyłem oka.', 'Raz zmrużyłem. Na godzinę. Wynieśli wszystko.', 'Odzyskam tę godzinę. I przestoję ją z otwartymi oczami.'],
    r: {
      vaelis: [[['vaelis', 'Zejdź ze schodów, szakalu. Nadciąga burza.'], ['ankhar', 'Przetrwałem tysiąc burz. Piaskowych.']], [['vaelis', 'Dobra, piasek w zbroi to nie jest uczciwa walka.']]],
      kage: [[['kage', 'Minąłem cię dwa razy. Nie zauważyłeś.'], ['ankhar', 'Trzeci raz ci się nie uda.']], [['kage', 'Teraz patrzyłeś. Dobrze.']]],
      isvara: [[['isvara', 'Pustynia przyszła do zimy. Zaraz zamarzniesz.'], ['ankhar', 'Noce na pustyni też są zimne, królowo.']], [['isvara', 'Ciepły ten twój piasek. Prawie zapomniałam, jak to jest.']]],
      zhaira: [[['zhaira', 'Węże i piasek zawsze się lubiły. Przepuścisz mnie?'], ['ankhar', 'Nikogo już nie przepuszczam.']], [['zhaira', 'Sztywny jesteś. Ale skuteczny.']]],
      nekros: [[['nekros', 'Twój faraon pyta, gdzie jego złoto.'], ['ankhar', 'Powiedz mu, że właśnie po nie idę.']], [['nekros', 'Przekażę. Ucieszy się, od wieków nic się u nas nie dzieje.']]],
      gorvald: [[['gorvald', 'Słyszałem o twoich drzwiach. Kiepskie zawiasy.'], ['ankhar', 'Drzwi były ze złota!'], ['gorvald', 'No właśnie. Ze złota się drzwi nie robi.']], [['gorvald', 'Zrobię ci nowe. Z żelaza.']]],
      morgrath: [[['morgrath', 'Oddaj włócznię, strażniku. Król potrzebuje łupów.'], ['ankhar', 'Kolejny złodziej. Na ciebie czekałem.']], [['morgrath', 'Nie jestem złodziejem! Jestem poborcą.']]],
      orryn: [[['orryn', 'Proszę, proszę. Ktoś tu się wyspał.'], ['ankhar', 'Jeszcze jedno słowo o spaniu...'], ['orryn', 'Dobranoc.']], [['orryn', 'Na górze masz całą godzinę. Radzę kawę.']]],
      cien: [[['cien', 'Cicho. Obudzisz mnie.'], ['ankhar', 'Taki mam zamiar.']], [['cien', 'Dobrze, już wstaję. Twoja warta.']]]
    },
    end: [['ankhar', 'Zamek otwarty. Możesz wyjść.'], ['nekros', 'Strażnik, który wypuszcza? Świat się kończy.'], ['ankhar', 'Nie przyzwyczajaj się.'], ['nekros', 'Idę na górę. Mam do oddania jedną duszę.']],
    fin: 'Złodzieje przyszli o północy. Czekałem na nich pod drzwiami. Drzwi zostały.'
  },
  isvara: {
    in: ['Mój dwór chciał wojny. Zamroziłam go, żeby ochłonął.', 'Miało to potrwać chwilę. Trwa sto lat.', 'Oddajcie mi tę godzinę. Chcę znowu usłyszeć swój zamek.'],
    r: {
      vaelis: [[['vaelis', 'Robi się zimno. To twoja sprawka?'], ['isvara', 'To dopiero przeciąg, rycerzu.']], [['vaelis', 'Moja zbroja przymarzła do schodów. Poproszę o pomoc.']]],
      kage: [[['kage', 'Płatki śniegu. Myślałem, że to wiśnie.'], ['isvara', 'Jedne i drugie opadają. Jak ty za chwilę.']], [['kage', 'Piękna walka. Nawet jeśli nie czuję palców.']]],
      ankhar: [[['ankhar', 'Wstęp tylko dla umarłych i zaproszonych.'], ['isvara', 'Królowa nie potrzebuje zaproszenia.'], ['ankhar', 'W takim razie zostaje pierwsza opcja.']], [['ankhar', 'Wpisuję: królowa, sztuk jeden.']]],
      zhaira: [[['zhaira', 'Królowa! Zdejmij koronę, porozmawiamy jak dziewczyny.'], ['isvara', 'Dobrze. Ja mówię, ty marzniesz.']], [['zhaira', 'Zimna krew to moja działka. Byłam pewna, że wygram.']]],
      nekros: [[['nekros', 'Sto lat czekam na twój dwór. Ani żywi, ani martwi.'], ['isvara', 'I nie doczekasz się.']], [['nekros', 'Skreślam ich z listy. Bałagan mi robili w papierach.']]],
      gorvald: [[['gorvald', 'Lód. Najgorszy materiał świata.'], ['isvara', 'Zaraz sprawdzisz jego twardość.']], [['gorvald', 'Cofam to o lodzie. Bolało.']]],
      morgrath: [[['morgrath', 'Ogień i lód! Pobierzmy się i rządźmy razem!'], ['isvara', 'Prędzej stopnieję.'], ['morgrath', 'To się da załatwić!']], [['morgrath', 'Rozumiem, że to było nie.']]],
      orryn: [[['orryn', 'Jedyny gość, który zatrzymał czas beze mnie.'], ['isvara', 'Zatrzymałam ludzi. To gorsze.'], ['orryn', 'Dlatego tak ładnie tu pasujesz.']], [['orryn', 'Idź. Rozmroź, co trzeba.']]],
      cien: [[['cien', 'Tu jest cicho i nikt się nie kłóci. Zostańmy.'], ['isvara', 'Wolę ich krzyk od twojej ciszy.']], [['cien', 'Będą na ciebie wściekli. Idź do nich.']]]
    },
    end: [['isvara', 'Wyjdź, kowalu. Lód puścił.'], ['gorvald', 'Nareszcie. Kolana mi tu przemarzły.'], ['isvara', 'Podziękowałbyś.'], ['gorvald', 'Podziękuję, jak odzyskam górę.']],
    fin: 'Dwór się obudził i od razu zaczął się kłócić. Nigdy nie słyszałam nic piękniejszego.'
  },
  zhaira: {
    in: ['Jedna uczta, dwa kieliszki, jedna kropla. Prosta robota.', 'Kieliszki się zamieniły. Wypił ktoś, kogo lubiłam.', 'Dajcie mi tę godzinę. Pomylę się tylko raz w życiu.'],
    r: {
      vaelis: [[['vaelis', 'Przepuszczę cię, jeśli pokażesz, co chowasz w rękawie.'], ['zhaira', 'Bliżej, rycerzu. To pokażę.']], [['vaelis', 'Mogłem się domyślić, że to sztylet.']]],
      kage: [[['kage', 'Trucizna to broń tchórza.'], ['zhaira', 'Tchórze żyją dłużej, skarbie.']], [['kage', 'Myliłem się. To była uczciwa walka. Prawie.']]],
      ankhar: [[['ankhar', 'Kontrola bagażu. Co jest w tej fiolce?'], ['zhaira', 'Perfumy. Chcesz powąchać?']], [['ankhar', 'To nie były perfumy.']]],
      isvara: [[['isvara', 'Pełzasz po moich schodach.'], ['zhaira', 'Pełzam szybciej, niż ty chodzisz, królowo.']], [['isvara', 'Masz jeszcze to wino? Tylko bez dodatków.']]],
      nekros: [[['nekros', 'Moja najlepsza dostawczyni! Co za spotkanie.'], ['zhaira', 'Dziś wysyłam tylko ciebie.']], [['nekros', 'Reklamacji nie przyjmuję. Zwrotów też.']]],
      gorvald: [[['gorvald', 'Mała jesteś. Łatwo cię nadepnąć.'], ['zhaira', 'Duży jesteś. Łatwo trafić.']], [['gorvald', 'Swędzi. Powinno swędzieć?']]],
      morgrath: [[['morgrath', 'Ty! Miałaś próbować moje jedzenie!'], ['zhaira', 'Próbowałam. Dlatego nie jadłam.']], [['morgrath', 'Zwolniona! Od dziś gotuję sam.']]],
      orryn: [[['orryn', 'Dwa kieliszki, jedna pomyłka. Pamiętam, patrzyłem.'], ['zhaira', 'I nic nie powiedziałeś?'], ['orryn', 'Ja tylko mierzę czas.']], [['orryn', 'Lewy. Tym razem podaj lewy.']]],
      cien: [[['cien', 'Ładnie się uśmiechałaś, kiedy to wypił.'], ['zhaira', 'Bo jeszcze nie wiedziałam.']], [['cien', 'Pilnuj kieliszków. I siebie.']]]
    },
    end: [['zhaira', 'Pobudka, Wasza Wysokość. Zamek puścił.'], ['morgrath', 'Kto śmie budzić króla?!'], ['zhaira', 'Kobieta, która może cię zamknąć z powrotem.'], ['morgrath', '...Wstaję.']],
    fin: 'Tym razem podpisałam kieliszki. A potem wylałam oba.'
  },
  nekros: {
    in: ['Tysiąc lat pracy i ani jednej pomyłki w papierach.', 'Aż raz źle przeczytałem nazwisko. Zabrałem nie tę duszę.', 'Potrzebuję tylko godziny, żeby ją odnieść.'],
    r: {
      vaelis: [[['vaelis', 'Kostucha. Przyszedłeś po mnie?'], ['nekros', 'Nie dzisiaj. Dziś tylko stoisz mi na drodze.']], [['vaelis', 'To znaczy, że żyję? Dobrze wiedzieć.']]],
      kage: [[['kage', 'Czekałem na ciebie od śmierci mistrza.'], ['nekros', 'To mogłeś umówić termin.']], [['kage', 'Powiedz mu, że trenuję.']]],
      ankhar: [[['ankhar', 'Umarli wchodzą, umarli nie wychodzą. Zasady.'], ['nekros', 'Ja te zasady napisałem.']], [['ankhar', 'W takim razie proszę o podpis.']]],
      isvara: [[['isvara', 'Oddaj mi moich ludzi, Żniwiarzu.'], ['nekros', 'Nie mam ich. Sama trzymasz ich w zamrażarce.']], [['isvara', 'Więc jeszcze żyją? Dziękuję.']]],
      zhaira: [[['zhaira', 'Czym otruć kogoś, kto nie ma żołądka?'], ['nekros', 'Mnie się nie truje. Mnie się unika.']], [['zhaira', 'Trudny klient. Zero skóry, zero efektu.']]],
      gorvald: [[['gorvald', 'Kości na moich schodach. Kto to posprząta?'], ['nekros', 'Ty. Jak skończymy.']], [['gorvald', 'Zgubiłeś żebro. Trzymaj.']]],
      morgrath: [[['morgrath', 'Królowie nie umierają!'], ['nekros', 'Mam całą szufladę królów.']], [['morgrath', 'Zapisz mnie chociaż pod K. Jak Król.']]],
      orryn: [[['orryn', 'Pan od końca u pana od godzin. Wreszcie.'], ['nekros', 'Twoje nazwisko leży u mnie od trzystu lat. Wciąż bez daty.'], ['orryn', 'I tak zostanie.']], [['orryn', 'Jedna dusza, jedna godzina. Nie zgub paragonu.']]],
      cien: [[['cien', 'Jedno nazwisko! Jedno! I wszyscy to pamiętają!'], ['nekros', 'Dlatego dziś to poprawię.']], [['cien', 'Przeczytaj dwa razy. Głośno.']]]
    },
    end: [['nekros', 'Zamek puścił, ale w celi nikogo nie ma.'], ['orryn', 'Bo to cela na następnego gościa.'], ['nekros', 'Skreśl ją. Mam dość papierów.']],
    fin: 'Oddałem duszę właścicielowi. Nie podziękował. A ja kupiłem okulary.'
  },
  gorvald: {
    in: ['Wykułem młot, jakiego świat nie widział.', 'Stuknąłem nim raz. Na próbę. Góra się zawaliła.', 'Chcę cofnąć to jedno stuknięcie.'],
    r: {
      vaelis: [[['vaelis', 'Schody się trzęsą. To ty?'], ['gorvald', 'To ja. A ledwo idę.']], [['vaelis', 'Następnym razem poproszę windę. Dla ciebie.']]],
      kage: [[['kage', 'Jesteś wolny jak góra.'], ['gorvald', 'Góry nie muszą się spieszyć.']], [['kage', 'A jednak trafiłeś. Muszę to przemyśleć.']]],
      ankhar: [[['ankhar', 'Młot zostaje w szatni.'], ['gorvald', 'Młot idzie ze mną. Zawsze.']], [['ankhar', 'Szatni już nie ma. Zadowolony?']]],
      isvara: [[['isvara', 'Cały zamek z lodu, a ty wchodzisz z młotem?'], ['gorvald', 'Będę delikatny.']], [['isvara', 'To było delikatnie?!']]],
      zhaira: [[['zhaira', 'Taki duży, a taki smutny. Opowiesz mi?'], ['gorvald', 'Nie rozmawiam przy robocie.']], [['zhaira', 'Jestem robotą? Bywałam już gorzej nazywana.']]],
      nekros: [[['nekros', 'Przez ciebie miałem w papierach całą górę.'], ['gorvald', 'Zaraz będziesz miał jeszcze jedną pozycję.']], [['nekros', 'Góra przeszła. Ale bez dopłaty.']]],
      morgrath: [[['morgrath', 'Kowalu! Wykuj mi większą koronę!'], ['gorvald', 'Najpierw wyklepię ci tę.']], [['morgrath', 'Teraz jest za ciasna!']]],
      orryn: [[['orryn', 'Ostrożnie z tym młotem. Tu wszystko jest delikatne.'], ['gorvald', 'Solidna robota nie boi się stukania.'], ['orryn', 'Tak samo mówiłeś o górze.']], [['orryn', 'Trzy schody do wymiany. Rachunek wyślę.']]],
      cien: [[['cien', 'Stuknij. Tylko raz. Przecież chcesz wiedzieć.'], ['gorvald', 'Już wiem. Odłóż młot.']], [['cien', 'Dobra robota, kowalu. Najlepsza, jakiej nie zrobiłeś.']]]
    },
    end: [['gorvald', 'Zamek otwarty. Kiepski był, nawiasem mówiąc.'], ['orryn', 'Trzymał trzysta lat!'], ['gorvald', 'Mówię, że kiepski. Zrobię ci lepsze drzwi. Bez zamka.']],
    fin: 'Góra stoi. Młot wisi na ścianie. Na próbę stukam teraz w garnki.'
  },
  morgrath: {
    in: ['Zdobyłem całe królestwo w jedną noc!', 'Spłonęło w jedną godzinę. Trochę mnie poniosło.', 'Żądam zwrotu! Królowi należy się królestwo!'],
    r: {
      vaelis: [[['vaelis', 'Kolejny, który zniszczył to, co chciał zdobyć.'], ['morgrath', 'Ty zniszczyłeś przypadkiem! Ja z rozmachem!']], [['vaelis', 'Mamy ze sobą więcej wspólnego, niż bym chciał.']]],
      kage: [[['kage', 'Królowie padają od jednego cięcia.'], ['morgrath', 'Ten król pali miecze na śniadanie!']], [['kage', 'Moja katana jest gorąca. Dosłownie.']]],
      ankhar: [[['ankhar', 'Pilnowałem prawdziwych królów. Ty nim nie jesteś.'], ['morgrath', 'Mam koronę! To wystarczy!']], [['ankhar', 'Korona prawdziwa. Reszta do sprawdzenia.']]],
      isvara: [[['isvara', 'Zgaś się, zanim wejdziesz.'], ['morgrath', 'Król nie gaśnie, królowo!']], [['isvara', 'Stopiłeś mi schody. Gratuluję.']]],
      zhaira: [[['zhaira', 'Wasza Wysokość życzy sobie wina?'], ['morgrath', 'Nareszcie ktoś z manierami! ...Zaraz, co w nim jest?']], [['zhaira', 'Uczysz się. Szkoda.']]],
      nekros: [[['nekros', 'Twoi poddani stali do mnie w kolejce przez tydzień.'], ['morgrath', 'Milcz i klękaj!'], ['nekros', 'Nie zginam się. Kolana.']], [['nekros', 'Oddaj im królestwo, a skreślę wszystkich.']]],
      gorvald: [[['gorvald', 'Twój ogień ledwo by mi nagrzał kuźnię.'], ['morgrath', 'Zaraz ci ją nagrzeję razem z brodą!']], [['gorvald', 'Broda jest z żelaza. Ale doceniam.']]],
      orryn: [[['orryn', 'Wasza Wysokość wybaczy, tron jest w naprawie.'], ['morgrath', 'Oddawaj moją godzinę, sługo!'], ['orryn', 'Każdy zegar bije tak samo. Królom też.']], [['orryn', 'Proszę na górę. I proszę niczego nie podpalać.']]],
      cien: [[['cien', 'Patrz, jak pięknie się paliło!'], ['morgrath', 'Pięknie. I ani jednego świadka.']], [['cien', 'Bądź królem. Tym razem dla kogoś.']]]
    },
    end: [['morgrath', 'Ogłaszam wieżę częścią mojego królestwa!'], ['orryn', 'Wasza Wysokość nie ma jeszcze królestwa.'], ['morgrath', 'Za godzinę będę miał. Szykuj się na podatki!']],
    fin: 'Królestwo stoi, poddani żyją. Mój pierwszy rozkaz: zakaz świeczek.'
  },
  orryn: {
    in: ['Trzysta lat temu zgubiłem jedną godzinę.', 'Zbudowałem wieżę, żeby ją znaleźć. Przychodzili inni, każdy po swoją.', 'Oddałem osiem. Teraz moja kolej.'],
    r: {
      vaelis: [[['vaelis', 'Kto pilnuje wieży, kiedy ty po niej chodzisz?'], ['orryn', 'Nikt. Dlatego się spieszę.']], [['vaelis', 'Powodzenia. Mówię to jako były klient.']]],
      kage: [[['kage', 'Spóźniłeś się. O trzysta lat.'], ['orryn', 'Od ciebie boli to podwójnie.']], [['kage', 'Lepiej późno. Wiem coś o tym.']]],
      ankhar: [[['ankhar', 'Imię, cel wizyty...'], ['orryn', 'To moja wieża.'], ['ankhar', 'Każdy tak mówi. Broń do depozytu!']], [['ankhar', 'Rzeczywiście jest pan na liście. Na samej górze.']]],
      isvara: [[['isvara', 'Sto lat słuchałam twojego tykania.'], ['orryn', 'Ja trzysta. I nie narzekam.']], [['isvara', 'Znajdź swoją godzinę. I wyłącz to.']]],
      zhaira: [[['zhaira', 'Gospodarz! Napijesz się ze mną?'], ['orryn', 'Pijam tylko herbatę. Własną.']], [['zhaira', 'A ja ją wymieniłam na świeżą. Nie ma za co.']]],
      nekros: [[['nekros', 'Mam cię na liście od trzystu lat.'], ['orryn', 'Poczekaj jeszcze godzinę.']], [['nekros', 'Jedną. Liczę.']]],
      gorvald: [[['gorvald', 'Krzywe masz te schody.'], ['orryn', 'Stoją od trzystu lat.'], ['gorvald', 'Krzywo.']], [['gorvald', 'Dobra konstrukcja. Schody poprawię.']]],
      morgrath: [[['morgrath', 'Służący! Bunt przeciwko królowi?'], ['orryn', 'Tu jest tylko jeden pan i ma tarczę zamiast twarzy.']], [['morgrath', 'Żądam lepszego pokoju!']]],
      cien: [[['cien', 'Szukałeś mnie na każdym piętrze. A ja byłam w środku.'], ['orryn', 'Trzysta lat cudzych godzin. I ani jednej własnej.']], [['cien', 'To ją wreszcie weź. I nic z nią nie rób.']]]
    },
    end: [['orryn', 'Zatrzymałem zegar. Wszystkie zamki są otwarte.'], ['vaelis', 'I co teraz zrobisz?'], ['orryn', 'Nie wiem. Pierwszy raz mam na to czas.']],
    fin: 'Zaparzyłem herbatę. Wypiłem, zanim wystygła.'
  }
};
