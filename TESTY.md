# Weryfikacja i ograniczenia zmian

## Wykonane testy

### Wygodniejszy lab 1, skarbiec bez rekwizytów i nazwa ARTEX — 29.11.2026

- `npm test`: **63/63**. Testy wykonują prawdziwą pętlę gry z kontrolowanymi klatkami: domyślne 9 nie pokonuje pierwszej przepaści, 18 i 100 przechodzą do poziomu 2 bez śmierci. Skok 18 działa także z wcześniejszym odbiciem, bez precyzji jednej klatki.
- Maksymalna prędkość skoku wynika z grawitacji i dostępnej wysokości. Postać nie przekracza sufitu także po zmianie grawitacji w locie. Usunięto liczbowy napis o szerokości przepaści; podpowiedź zaleca 18. Instrukcja pokazuje dokładnie Console → lista top → about:srcdoc i wyjaśnia `gra is not defined`.
- Skarbiec: pięć nieudanych prób nie pokazuje odsyłaczy do kalendarza, zdjęcia ani karteczek. Po czterech próbach zostaje techniczna wskazówka o kategorii ustawienia. Zadanie p11 nazywa się „Agent Grincha”; scenariusz i punktacja bez zmian.
- Lokalna przeglądarka wczytała nową grę w `about:srcdoc` razem z funkcją ograniczającą skok i instrukcją. Automatyczna próba animacji została przerwana limitem narzędzia; zrzut był niedostępny z powodu niewidocznego okna. Weryfikacja ruchu opiera się na testach prawdziwej pętli, nie na deklaracji pełnego ręcznego przejścia w przeglądarce.
- Reguły i schemat danych nie zmieniły się. Przed wdrożeniem Hostingu wykonano nową zweryfikowaną prywatną kopię produkcji; nie uruchamiano migracji ani zapisów konfiguracji.

### Poprawka wyboru urządzenia w Chrome — 29.11.2026

- `npm test`: **54/54**, w tym utrzymanie UID bez operacji sieciowych, blokada storage, widoczny błąd Auth, zaznaczenie trybu oraz utrata sesji w trakcie przełączania. Reguły Firestore nie zmieniły się w tej poprawce.
- Wybór trybu nie wykonuje już `signOut` i `signInAnonymously`: zmienia tylko trwałość istniejącego konta. Nowy UID nadal powstaje po jawnym zakończeniu sesji komputera.
- Błędy Auth/storage są widoczne przy przyciskach; wybrany tryb jest opisany i zaznaczony kolorem. Utrata sesji między kartami nie uruchamia automatycznego tworzenia kont w pętli ani wiecznego ładowania. Dodano jawne ponowienie przez odświeżenie.
- 29.11.2026 (Cyberhamownia): `npm test` **62/62**, reguły na emulatorze **54/54**. Lab 1 to teraz hamownia zamiast gry platformowej. Testy wykonują prawdziwą pętlę hamowni z kontrolowanymi klatkami: seryjny pomiar nie bije rekordu, `gra.doladowanie = 2.5` daje naruszenie 1, uczciwy czas nie bije rekordu 0–100, a `gra.wynik.czas = 1.9` daje naruszenie 2 bez żadnego przycisku (panel sam zapisuje rekord; ten sam fałszywy czas w etapie 1 nic nie daje). Widok nie ma tablicy rekordów ani przycisku wysyłania. Mechanik nie wchodzi do panelu diagnosty, diagnosta dostaje kody (P0234) i flagę dopiero po etapach 1–2, a reset przywraca parametry, wynik i `rola=mechanik`. Model silnika jest odporny na wartości nieliczbowe, a limit przyczepności (3,0 s) jest wyższy od rekordu stanowiska (2,4 s). Kanał roli przyjmuje tylko `mechanik`/`diagnosta`. SOC zadanie 1 to skrzynka z 5 mailami: nagłówki, prawdziwy adres linku, zła ocena nie zdradza odpowiedzi, zaliczenie po wszystkich poprawnych. Zadanie poboczne „Analiza incydentu” (`side.p12`): 10/10 zapisuje, błędne odpowiedzi nie. Reguły przyjmują p12 i odrzucają p13; 8 zadań daje maks. 220 pkt edukacyjnych.
- 29.11.2026: `npm test` **55/55**, reguły na emulatorze **54/54**. Nowe testy: zadanie „Agent Grincha” (pytanie o tempo, jedna pozostawiona dziura wpuszcza agenta, limit 4 poprawek, plan po wycieku odrzuca pułapki, zapis tylko `side.p11`).
- Próba lokalnego Chromium: przełączenie Własne urządzenie → Wspólny komputer zachowało UID, ustawiło `aria-pressed=true` i złote tło, bez błędu. Próba z dwiema kartami wykazała zmianę sesji między kartami; nowa obsługa pokazuje komunikat zamiast tworzyć kolejne konta.
- Nie udało się bezpośrednio odtworzyć zgłoszonego braku działania w Chrome użytkownika na telefonie i komputerze. Testy obejmują wykryte problemy przełączania, blokadę storage i widoczność błędów; końcowe potwierdzenie na tych urządzeniach pozostaje po stronie użytkownika.

### Aktualizacja terminali i czasu stacji — 29.11.2026

- `npm test`: **49/49**. Nowe przypadki: wybór trwałości Auth, `sessionStorage`, odświeżenie i brak odziedziczenia wskaźników w nowej niezależnej karcie, osobna zgoda na parowanie, zakończenie sesji podstawowej i sparowanej, nowy UID, offline, błąd zapisu, błąd wylogowania i limit oczekiwania na serwer.
- Testy reguł: **54/54**, ostatni przebieg na osobnym emulatorze Firestore (port 8181), bez czyszczenia używanej sesji przeglądarkowej. Pełna drużyna + dodatkowy komputer bez piątego członka; flagi i edukacyjne statusy z komputera; zakaz samodzielnej zgody i dalszego parowania; kod jednorazowy przez 5 minut; czas serwera, atomowy zapis trzech dokumentów, zastąpienie, cofnięcie opiekuna, odłączenie i wygaśnięcie; prywatność kolekcji i współbieżna zgoda. Dodatkowo dawny twórca używający dostępu sparowanego nie zarządza dołączaniem.
- Próba lokalnego Chromium na dwóch niezależnych anonimowych UID (`127.0.0.1` i `localhost`): podstawowy komputer utworzył drużynę bez telefonu i zakończył sesję, zwalniając miejsce oraz uzyskując nowy UID. Następna sesja dołączyła kodem; trzech klientów SDK dopełniło skład do czterech.
- Komputer z drugim UID wyświetlił kod; opiekun sprawdził go i osobno zatwierdził w interfejsie. Komputer po odświeżeniu przywrócił sparowanie, wpisał flagę labu 2 i wykonał Przepełnienie sań. Serwer potwierdził `memberCount: 4`, `unlocked.s2: true` i `side.p10: true`.
- Zdalne odłączenie usunęło prywatny widok komputera i zmieniło UID. Po ponownym sparowaniu zwykłe zakończenie sesji usunęło dostęp, kod i powiązanie; wynik, zadanie poboczne i czterej członkowie pozostali.
- Stacja: **9 minut**, blok: **20 minut**, tura: **45 minut**. Audyt oznacza odstęp poniżej **2 minut**, nie zwykłe 9 minut; brak automatycznych kar i blokady czasu stacji.
- Wdrożenie 29.11.2026: po nowej prywatnej kopii z ograniczonym ACL wdrożono wyłącznie Firestore Rules, następnie Hosting. Odczytowa kontrola potwierdziła zgodność plików, 3 dokumenty publicznego rankingu, etap `main` i odmowy publicznego dostępu (także `devicePairs`, `devices`, `deviceOwners`). Wszystkie **43 istniejące dokumenty** miały niezmienione `updateTime` względem kopii; nie zmieniono konfiguracji, członkostw ani wyników.

Poniżej historyczny zakres wcześniejszych testów (ówczesne liczby i usunięte funkcje nie opisują obecnego interfejsu).

Środowisko testów: Windows, Node/npm, lokalny Firebase Emulator Suite, przenośna Java 21. Testy i seed korzystają wyłącznie z `demo-operacja-biegun`.

- `npm test`: **39/39** (w tym cztery szkoły: starsza konfiguracja z trzema nazwami dostaje „Szkoła 4”) (w tym pamięć i przejście „Przepełnienia sań”, tabela hakerów z remisami i kontrola podejrzanych zaliczeń) testów punktacji, remisów, CSV, składni, zgodności reguł, piaskownicy, resetu i misji, w tym zgodności wersji SDK (aplikacja, service worker, testy), spójności limitu drużyny, zapytań SIEM, odrzucenia złego zgłoszenia i PIN-u przyjmowanego przez telefon, soli i projektu zabezpieczeń skarbca. Obejmuje konsolę SOC jako zadanie 4, osobną reakcję 5, formularz flagi, potwierdzenie wyścigu przez serwer, atrapę Web NFC, usunięcie ClickFix, proste dołączanie i model migracji.
- Poziom 3 gry korzysta teraz z rzeczywistego wpisu `rola` na stronie rodzica. Testy sprawdzają synchronizację po edycji storage bez zdarzenia `storage`, dopuszczanie tylko wartości `elf`/`admin`, weryfikację źródła i schematu wiadomości, reset wyłącznie tego wpisu, brak przekazywania innych danych oraz sprzątanie listenerów/timera. Sandbox nadal nie ma `allow-same-origin` i ma CSP blokującą sieć.
- Finał usunięty (28.11.2026): brak widoku `#final`, sterowania finałem i pola bonusu w panelu; etapu Finał nie da się ustawić, a bonusu zmienić nawet organizatorowi. Zakończenie wydarzenia w karcie etapu ma ostrzeżenie, a `#ekran` pokazuje wtedy „wyniki końcowe”.
- Remis drużyn na rzutniku: 1, 1, 3; obie szkoły na wspólnym pierwszym miejscu są wyróżnione. Usunięte zadania (Co zdradza zdjęcie, Darmowe pierniki z `#pulapka`, Grand Scam Auto VI) nie pojawiają się w terminalu, a reguły nie przyjmują ich nowych zaliczeń. Etap 2 elf-bota to pytanie wielokrotnego wyboru zamiast klikania w treść promptu.
- Testy reguł na działającym emulatorze: `$env:FIRESTORE_EMULATOR_HOST='127.0.0.1:8080'; node --test tests/firestore.test.cjs`. Wynik finalny: **41/41** (w tym usunięte zadania p4, p5 i p8 bez nowych zaliczeń) (w tym szkoła nr 4 dopuszczona, piąta odrzucona) (w tym publiczne statusy zadań pobocznych zgodne z drużyną, aktywne p10, zablokowane p9) (w tym zakładanie i dołączanie w grze, przerwie i finale, blokada po zakończeniu i odrzucenie dawnego etapu `registration`), w tym limit 4 osób (piąta odrzucona, odejście zwalnia miejsce), odporność licznika na fałszowanie i drużyny sprzed limitu. `npm run test:rules` uruchamia ten sam zestaw we własnym emulatorze.
- Reguły: prywatność, atomowe zakładanie drużyny, autoryzowane członkostwo, cofnięcie i zamknięcie rejestracji, blokada zmiany punktów/admina, duplikaty, współbieżny SOC, cztery zadania przed nową reakcją, zachowanie wcześniejszej reakcji, etapy/deadline serwera, niezmienialny audyt, awaryjne zaliczenie, bonus niezmienialny (bez finału), ważność i powiązanie zaproszenia oraz zakaz ponownego użycia wycofanego ID.
- Flagi: poprawna/błędna/z innego labu/wyłączona, brak częściowego zapisu, zakaz dla osoby spoza drużyny, cztery flagi = 400 pkt, dwa telefony = jeden audyt. Surowe powtórne zapisy pozostają zabronione; aplikacja w razie wyścigu sprawdza `getDocFromServer`, nie udaje sukcesu na podstawie cache. Refaktoryzacja wyboru ścieżki reguł usunęła błąd limitu 1000 wyrażeń w odmowach.
- Historyczne `side.p9` nie jest kasowane, ale nowych zaliczeń nie można dopisać; siedem aktywnych zadań daje maks. 190 pkt edukacyjnych (p11 przyjmowane, p12 odrzucane, p11 nie da się cofnąć); historyczne p4, p5 i p8 zostają w danych, ale nie dają punktów.
- `git diff --check`: bez błędów whitespace (Git zgłasza jedynie lokalną konwersję LF/CRLF).
- Uruchomiono generator rekwizytu, bez argumentów z sekretami.

### Próba w przeglądarce Chromium z lokalnym Hosting/Auth/Firestore

Pierwsze próby poniżej opisują też historyczny model zatwierdzania przez prowadzącego. Aktualną próbę flag opisano na końcu listy.

- Utworzenie drużyny przez interfejs, widoczny publiczny ID i postęp 0/4.
- Drugi anonimowy klient SDK złożył prośbę; zatwierdzenie telefonu wykonano przyciskiem panelu i potwierdzono odczyt prywatnej drużyny przez nowego członka.
- Logowanie organizatora, zmiana etapu/deadline, otwarcie SOC i zaliczenie czterech stacji. Publiczna projekcja osiągnęła 400 pkt bez udziału rzutnika.
- Pełne przejście trzech poziomów Skoku Mikołaja przez modyfikację parametrów w ramce; sprawdzono blokadę dostępu do `parent.document`. Po mecie `gameRaf` jest zatrzymany. Reset przywrócił rolę elf, skok 9, prędkość 4, grawitację 0,5, zero kluczy, poziom 1 i puste gwiazdki.
- Pełne Grand Scam Auto VI (wersja historyczna, z odznaką; obecnie misja ukryta i bez odznaki); ClickFix (bezpieczna decyzja); bezpośredni bot i drugi etap indirect prompt injection. Punkty edukacyjne nie weszły do oficjalnych 400.
- (Historycznie, finał już usunięty) Finał: 5 sekund odliczania, 12-sekundowa sekwencja czterech systemów, zielony status, gotowość 1/1 drużyny i podium.
- Czytnik w anonimowej sesji: **zero pól PIN**, brak ustawień zapisu karty, brak przycisku udającego dobrą kartę; jest przycisk pełnego ekranu i wyjaśnienie zakresu UID.
- Dodatkowa próba lokalna czwartego zadania: przed analizą alertów etap 5 i kod raportu były ukryte; po wskazaniu dwóch skorelowanych alertów i wysokiego priorytetu potwierdzono cztery wspólne zaliczenia i odblokowanie **osobnej reakcji**, nadal bez kodu raportu.
- Aktualny prosty tryb: dwa osobne anonimowe konta na `127.0.0.1` i `localhost`. Pierwszy gracz sam utworzył drużynę w interfejsie, drugi wpisał krótki kod małymi literami i od razu dołączył, bez panelu organizatora. Obie sesje pokazały 2 członków i kod długości 6. Po przeładowaniu telefonu założyciela kod i skład drużyny pozostały dostępne.
- Reguły krótkich kodów: brak listowania i publicznego publikowania, odmowa dla publicznego ID/błędnego kodu/innego UID, samodzielne poprawne dołączenie, zamknięcie etapu i drużyny, blokada cofniętego UID, rotacja kodu i równoczesne dołączenie dwóch telefonów. Pełny stan wszystkich zadań nadal pozwala zapisać ostatnie zadanie.
- Aktualny tryb flag: przejście trzech poziomów gry pokazało flagę labu 1; dostęp ramki do dokumentu rodzica był zablokowany. Poprawne opcje skarbca pokazały hasło/flagę labu 2. Drużynę utworzono tylko lokalnie; błędną flagę odrzucono, poprawną wpisaną małymi literami i ze spacjami zaliczono za 100 pkt bez panelu. Terminal ma 8 zadań, bez ClickFix.
- SOC uruchomiono przyciskiem uczestnika. Na lokalnej próbce z trzema przygotowanymi dowodami przeklikano konsolę SOC: po niej reakcja była dostępna, ale flaga nadal ukryta. Ułożenie reakcji przyciskami i potwierdzenie zapisu na serwerze pokazało flagę labu 3 oraz powrót do formularza.
- Web NFC sprawdzono automatycznie atrapą czytnika: zły UID bez flagi, zgodny UID z flagą labu 4, bez automatycznego zapisu punktów. Nie zastępuje to fizycznej próby sprzętu.

- Limit drużyny i panel (osobne emulatory na wolnych portach, 28.11.2026): założenie drużyny w interfejsie, trzy dołączenia klientem SDK, piąta osoba odrzucona przez serwer i komunikat „może być pełna” w interfejsie; po odejściu założyciela piąty telefon dołączył. Zmiana etapu przez kartę z potwierdzeniem, zapis ustawień wysłał tylko zmienione pola, etap pozostał bez zmian. Drużyna bez licznika: panel pokazał ostrzeżenie, przycisk ustawił licznik 4.
- North Pole SIEM i skarbiec (28.11.2026, izolowany emulator): zapytanie z wykluczeniem (`user:admin -result:FAIL`) dało 5 zdarzeń sesji S-7731; zgłoszenie z błędną sesją odrzucone („1 z 6”), poprawne pokazało PIN. Skarbiec po odzyskaniu hasła pokazał pokaz soli i projekt zabezpieczeń (SMS 3/5).
- (Historycznie, finał już usunięty) Bezpieczny finał (lokalny Hosting/Auth, 28.11.2026): logowanie testowego organizatora, pytanie o start z wybranymi 45 s i liczbą gotowych drużyn; anulowanie przywróciło 45 s. Zakończenie pokazało osobne ostrzeżenie i potwierdzenie. Obie akcje anulowano — nie zapisywano konfiguracji wydarzenia ani drużyn. Nie uruchamiano czyszczących testów reguł na używanym emulatorze; reguły nie zmieniły się w tej aktualizacji.
- (Historycznie, finał już usunięty) Dodatkowa próba integracyjna prawdziwego `finaleControls` z SDK i aktualnymi regułami: w osobnym, tymczasowym projekcie `demo-final-qa-*` potwierdzono brak zapisu przed akceptacją i po anulowaniu, start do Finału, zakończenie do etapu ended, zachowanie deadline i odrzucenie nadpisania zmiany drugiego organizatora. Usunięto wyłącznie dane tego tymczasowego projektu; bieżący `demo-operacja-biegun` i produkcja nie zostały zmienione przez tę próbę.
- Local Storage poziomu 3 (28.11.2026, lokalny Chromium): po dwóch pierwszych poziomach ramka pozostała na poziomie 3 z rolą `elf`, bez flagi. Zmieniono prawdziwy wpis `rola` na stronie rodzica, symulując edycję panelu Application; bez odświeżania rola w grze zmieniła się na `admin` i przejście mety pokazało flagę. Przycisk pełnego resetu przywrócił rzeczywiste `rola=elf`, poziom 1 i początkowe parametry, zachowując inny testowy wpis storage. Dostęp ramki do `parent.document` był zablokowany.

Naprawiono też problemy ujawnione w tej próbie: tablice elementów stringifikowane przez natywne `replaceChildren`, niepotwierdzony pusty cache drużyny oraz odczyt roli organizatora z cache zamiast serwera. Lokalny emulator używa long-pollingu, aby uniknąć buforowania streamów w przeglądarce testowej. Sukcesy zapisów drużyny uwzględniają metadane potwierdzenia serwera.

## Co pozostaje świadomym ograniczeniem

1. **Wspólne flagi są publicznymi rekwizytami.** Uczestnik może podejrzeć je w module źródłowym albo przekazać innej drużynie i w ten sposób zaliczyć lab bez samodzielnego wykonania. To świadomie przywrócony prosty tryb. Serwer sprawdza flagę, członkostwo, etap, deadline i jednokrotność, nie rzetelność symulacji. Edukacyjne punkty są oddzielne.
2. **Migracja starych danych jest obowiązkowa dla starych instalacji.** Dla bieżącej produkcji została wykonana z prywatną kopią i weryfikacją. Dawne PIN-y pozostają nieaktualne również w historii Git. Istniejące członkostwa zachowano bez automatycznego przywracania; ich zgodność z faktycznym składem drużyn nadal powinien sprawdzić organizator.
3. **NFC wymaga próby fizycznej.** Nie było dostępu do Androida NFC, kart i Flippera. Zgodność Web NFC/emulacji, ekranowanie, BadUSB, systemowe przypięcie kiosku i nadzór nad urządzeniem muszą zostać sprawdzone na miejscu. Pełny ekran strony nie jest zabezpieczeniem urządzenia.
4. **Offline jest częściowe.** Wczytane zadania działają w bieżącej stronie; worker zachowuje tylko publiczny shell i wcześniej pobrane moduły. Brak pełnej kopii prywatnego stanu po zamknięciu sesji. Zapisy wymagają sieci. Realne odcięcie internetu, słaby zasięg i ponowienia na telefonach pozostają elementem próby generalnej.
5. **Limity Spark:** brak serwerowego antyspamu/rate limitu zakładania anonimowych kont i drużyn. Zamykać dołączanie do drużyn, gdy nie jest potrzebne, kontrolować liczbę drużyn, odczyty i liczbę otwartych ekranów. Ranking telefonu kosztuje N odczytów na odświeżenie; duży ekran nie agreguje go dla innych klientów. Nie wykonano obciążenia całej szkoły.
   Krótki kod jest świadomym kompromisem UX: kto go zna, może dołączyć do otwartej, niepełnej drużyny do końca wydarzenia. Kod nie jest hasłem wysokiej entropii, brak pełnego serwerowego limitowania prób; nie publikować go, a w razie wycieku zmienić kod lub zamknąć dołączanie.
6. **Weryfikacja sprzętowa/UX:** konieczna końcowa próba na małych Androidach/iPhone'ach, z klawiaturą, dotykiem, VoiceOver/TalkBack, ograniczeniem ruchu i docelowym rzutnikiem. Przyciski zastępują przeciąganie; zadania nie mają blokującego limitu czasu.
7. **Retencja:** usunięcie drużyny w panelu wycofuje ID i usuwa jej wynik, ale celowo nie usuwa rekurencyjnie historycznych podkolekcji. Organizator ustala ich prywatną retencję i sprzątanie w konsoli po kopii danych.
8. **Wspólny komputer:** trzeba jawnie zakończyć sesję i zamknąć wszystkie karty stanowiska. Reset ćwiczenia, zamknięcie karty lub odtworzenie karty nie gwarantują serwerowego zwolnienia miejsca. Przy błędzie/offline lokalny widok znika, lecz dostęp/licznik trzeba sprawdzić; automatyczne wygaśnięcie dotyczy tylko dostępu sparowanego. Przeglądarka może kopiować `sessionStorage` przy duplikowaniu karty. Nie wykonano obciążeniowej próby 30 stanowisk ani fizycznego odcięcia sieci w salach.

## Lista zmienionych/dodanych plików

- `.gitignore` — oba bezsekretowe pliki reguł mogą być wersjonowane; prywatna historyczna ściąga nadal ignorowana.
- `public/index.html` — bezpieczeństwo UI, członkostwo, SOC, NFC, piaskownica, nowe misje, etapy, ranking, CSV i UX.
- `public/core.js` — wspólna oficjalna punktacja, remisy i CSV.
- `public/station-flags.js` — jawne flagi ćwiczeń; `narzedzia/flagi-stacji.cjs` — kontrolowana konfiguracja czterech flag na serwerze, bez zmian drużyn i etapu.
- `public/sw.js` — cache wyłącznie publicznych treści.
- `public/local-config.json` — demonstracyjny projekt emulatora, nie konfiguracja produkcji.
- `firestore.rules`, `firestore.local.rules` — identyczne reguły bez PIN-ów.
- `firebase.json` — kanoniczne reguły, konfiguracja emulatorów i nagłówki.
- `narzedzia/szyfruj-odpowiedzi.js` — generator wyłącznie demonstracyjnego rekwizytu.
- `package.json`, `package-lock.json` — powtarzalne narzędzia testowe (devDependencies).
- `tests/core.test.mjs`, `tests/static.test.cjs`, `tests/missions.test.cjs`, `tests/firestore.test.cjs`, `tests/migration.test.cjs`, `tests/seed.cjs`.
- `narzedzia/firebase-admin-api.cjs`, `narzedzia/kopia-firebase.cjs`, `narzedzia/migracja-model.cjs`, `narzedzia/migracja-firebase.cjs`, `narzedzia/sprawdz-produkcje.cjs` — jawnie uruchamiane narzędzia operatorskie, bez sekretów w kodzie.
- `narzedzia/kody-druzyn.cjs` — kontrolowane uzupełnienie krótkich kodów istniejących drużyn, bez zmiany wyników i członkostw.
- `README.md`, `STACJE.md`, `INSTRUKCJA.md`, `CHECKLISTA.md`, `TESTY.md`.

Wdrożenie i migrację produkcji wykonano dopiero po osobnym poleceniu właściciela. Nie usunięto drużyn, członkostw ani kont produkcyjnych; prywatne kopie nie są częścią repozytorium.
