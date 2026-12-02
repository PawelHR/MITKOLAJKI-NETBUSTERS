# Operacja Biegun — uruchomienie i bezpieczna migracja

## 1. Firebase Spark

1. Utwórz projekt Firebase, bez Analytics i bez płatnego planu.
2. Włącz Authentication: Anonymous dla uczniów, Email/Password dla prowadzących. Zweryfikuj na projekcie testowym, że ustawienia blokujące publiczną rejestrację kont e-mail nie wyłączają logowania anonimowego. Nie dodawaj formularza rejestracji organizatorów.
3. Konta prowadzących utwórz w konsoli. W Firestore w trybie produkcyjnym dodaj `admins/{UID}` (np. pole `role: organizer`). Zwykłe konto e-mail **nie daje** uprawnień organizatora.
4. Nie używaj kont emulatora w produkcji. Oddziel profil przeglądarki organizatora od stanowisk uczniów, włącz ochronę kont organizatorów.
5. Hosting pobiera konfigurację SDK z `/__/firebase/init.json`. Plik `local-config.json` dotyczy tylko localhost i projektu `demo-operacja-biegun`.

## 2. Najpierw lokalnie

Node 20+, npm i Java 21+ (np. JDK 22) w PATH/JAVA_HOME:

```powershell
npm ci
npm test
npm run test:rules
npm run emulators
```

W drugim terminalu:

```powershell
$env:FIRESTORE_EMULATOR_HOST='127.0.0.1:8080'
node tests/seed.cjs
```

Otwórz `http://127.0.0.1:5000`. Panel ma testowe konto z `tests/seed.cjs` (wyłącznie emulator). Testy reguł czyścić mogą tylko projekt demonstracyjny. Nie uruchamiaj ich z produkcyjnym ID. Przed ponownym `test:rules` zatrzymaj interaktywny emulator korzystający z tych samych portów.

## 3. Migracja istniejącej gry — obowiązkowa, kontrolowana

Nowe reguły **nie są zgodne ze starym schematem**. Nie ma samoczynnego usuwania ani przenoszenia danych. Przeprowadź próbę na kopii projektu, nie podczas trwającej gry. Poniższa procedura pozostaje instrukcją dla kolejnych instalacji lub kontroli ręcznej.

1. Uzgodnij okno techniczne. Wykonaj prywatną kopię starych dokumentów dostępnymi narzędziami organizatora (konsola / lokalny odczyt Admin SDK). Nie commituj eksportu: zawiera dawne sekrety i pseudonimy. Eksport zarządzany Google może wymagać Blaze — nie jest wymagany do tej migracji.
2. Uznaj dawne PIN-y i zaproszenia za ujawnione, także te w historii Git i na wydrukach. Nie używaj ich ponownie. Stare `config/ranking` nie jest już publicznie czytane.
3. Wdróż **najpierw reguły** z tego repozytorium, aby zamknąć publiczny odczyt `teams` i stare ścieżki zapisu. Stare telefony chwilowo nie zapiszą wyników — to zamierzone.
4. W konsoli Firestore (uprawnienia IAM omijają reguły aplikacji) ustaw `config/main`: `phase: break`, `mainEndsAt: Timestamp` z właściwą datą. Zachowaj nazwy szkół. Nie dodawaj sekretów do `config`.
5. Dla każdej zachowywanej drużyny doprowadź dokument do dokładnego schematu:
   - `name`, `school` 0–2, `createdAt` Timestamp, `createdBy` UID;
   - `unlocked`: tylko `s1`–`s4` ze statusem **true**, nigdy tekstem PIN-u;
    - `side`: `p1`–`p8` ze statusem true (szyfr też true), bez oficjalnych punktów; wcześniejsze `p9` zachowaj wyłącznie jako historię, nowe zapisy są zabronione;
   - `soc: {}` (nie importuj postępu z localStorage), `registrationOpen: false`, `bonus` liczba całkowita 0–100; krótki `joinCode` i indeks kodów uzupełnia się osobnym krokiem opisanym niżej; `memberCount` (liczba członków, maks. 4) ustaw w panelu: `#admin → Prowadź → Ustaw licznik` — bez niego nikt nie dołączy kodem;
   - usuń nieznane pola ze schematu po zabezpieczeniu kopii. Nie usuwaj dokumentów drużyn ani członków bez decyzji organizatora.
6. W konsoli utwórz dla historycznych zaliczeń `teams/{ID}/awards/{s1…s4}` z `by`, `at`, `emergency:true`, `reason: Migracja zatwierdzona przez organizatora`. Sam `unlocked` nie może już zawierać sekretu.
7. Dla każdej drużyny utwórz `leaderboard/{ID}` **wyłącznie** z `name`, `school`, `unlocked` (booleany), `bonus`, `updatedAt` Timestamp. Nie kopiuj całego prywatnego dokumentu. Sprawdź spójność z prywatnym stanem.
8. Przejrzyj członkostwa — dotychczas mogły powstawać bez autoryzacji. Cofnij nieuprawnione urządzenia i dodaj ich UID do `revoked`. Dawnego ID nie traktuj jako kodu dołączania. Nowy 6-znakowy kod tworzy założyciel lub organizator w panelu.
9. Wdróż Hosting i wykonaj próbę dwóch telefonów. Dopiero potem ustaw etap Gra główna, właściwy deadline i otwórz dołączanie wybranych drużyn (etapu rejestracji już nie ma). Wersja kodu i reguł musi być zgodna.

Konto organizatora jest zaufane; konsola IAM/Admin SDK zawsze omija reguły. Dostępu do nich nie przekazujemy uczniom. `firestore.local.rules` jest identycznym zestawem bez PIN-ów, ale wdrażany jest `firestore.rules`.

### Narzędzia operatorskie użyte przy wdrożeniu

Korzystają wyłącznie z istniejącej sesji Firebase CLI. Token jest w pamięci, nie w plikach ani logach. Projekt jest celowo ograniczony do `operacja-biegun`. Wymagają `npm ci` i uprawnień właściciela/operatora.

1. Przygotuj **nowy, prywatny katalog poza repozytorium**. Na Windows ogranicz jego ACL do swojego konta i SYSTEM, bez dziedziczenia praw innych użytkowników. Backup zawiera dane kont Auth i dawne sekrety — nie publikuj go.
2. `node narzedzia/kopia-firebase.cjs KATALOG_PRYWATNY` — tylko odczyty: spójny `readTime` Firestore, podkolekcje, Auth, reguły, Hosting i kopia Git/kodu roboczego. Manifest SHA-256 sprawdza pliki; istniejący niepusty katalog nie zostanie nadpisany.
3. `node narzedzia/migracja-firebase.cjs KATALOG_PRYWATNY` — **wyłącznie plan**, bez zapisów. Niezgodne szkoły/bonusy zatrzymują migrację, zamiast po cichu zmieniać wynik.
4. Po testach i wdrożeniu restrykcyjnych reguł: `node narzedzia/migracja-firebase.cjs KATALOG_PRYWATNY --apply operacja-biegun`. Jeden atomowy commit, kontrola `updateTime` chroni zmiany od wykonania kopii. Zachowuje zaliczenia, szkoły, twórców i dokładnie istniejące członkostwa; nie dopisuje usuniętych członków. Zamyka dołączanie i ustawia przerwę.
5. `node narzedzia/migracja-firebase.cjs KATALOG_PRYWATNY --verify` — ponownie sprawdza prywatne/publiczne stany i zachowanie członkostw, bez modyfikacji.
6. Po wdrożeniu Hostingu: `node narzedzia/sprawdz-produkcje.cjs` — porównuje pliki z lokalną wersją i sprawdza odmowy publicznego odczytu danych prywatnych.
7. `node narzedzia/sprawdz-produkcje.cjs` — wyłącznie odczyt: zgodność plików Hostingu, publiczny ranking i odmowy dostępu do danych prywatnych. Etap ustawia organizator w panelu (etapu rejestracji już nie ma).
8. Uzupełnienie krótkich kodów starszych drużyn: `node narzedzia/kody-druzyn.cjs NOWA_KOPIA` pokazuje plan. Zapis wymaga `--apply operacja-biegun`; dodatkowe `--open-existing` świadomie otwiera dołączanie do uzupełnianych drużyn. Operacja jest atomowa, kontroluje `updateTime`, nie zmienia wyników ani członkostw i nie wypisuje kodów w logach. Przed nią wykonaj nową kopię; nie używaj starej kopii sprzed zmian stanu gry.
9. Flagi labów: po prywatnej kopii `node narzedzia/flagi-stacji.cjs NOWA_KOPIA` pokazuje plan czterech dokumentów `stationFlags/{s1…s4}`. Po wdrożeniu reguł użyj `--apply operacja-biegun`, potem `--verify`, następnie wdróż Hosting. Zapisuje tylko konfigurację flag zgodną z publicznym `station-flags.js`; nie zmienia drużyn, członkostw, wyników ani etapu. Przy nowej instalacji innego projektu operator ustawia w konsoli cztery dokumenty z `value` zgodnym z modułem i `active: true`. Publiczny moduł jest rekwizytem, nie sekretem.

Kopia nie jest zarządzanym backupem Google Cloud i nie wymaga Blaze. Odtwarzanie to oddzielna, świadoma czynność operatorska z prywatnych plików; skrypty nie nadpisują automatycznie działającej bazy przy awarii. Nie cofaj reguł do wersji ujawniającej PIN-y.

## 4. Komendy wdrożenia — uruchamia ręcznie organizator

Po testach i kopii danych, z jawnym ID właściwego projektu:

```powershell
npx firebase login
npx firebase deploy --only firestore:rules --project TWOJ-PROJEKT
# Tutaj ręczna migracja w konsoli oraz kontrola prywatności.
npx firebase deploy --only hosting --project TWOJ-PROJEKT
```

Nie uruchamiaj ogólnego deploy w ciemno. Nie wdrażaj starych reguł przy rollbacku strony — przywróciłoby to wyciek. W awarii pozostaw restrykcyjne reguły, ustaw przerwę i popraw zgodność schematu.

## 5. Obsługa wydarzenia

Plan klasy: dwa bloki sali po 20 minut (1 min wstępu + dwie stacje po **9 min** + 1 min podsumowania), zmiana sal 3 min i zakończenie 2 min = **45 min**. Czasy są wskazówką dla prowadzących, nie blokadą formularzy. Próg audytu szybkich zaliczeń to mniej niż 2 min, wyłącznie sygnał do wyjaśnienia.

- `#admin`: nazwy szkół, sale 1–4 (oddzielone `|`, np. `Sala 1 | Sala 1 | Sala 2 | Sala 2`), wiadomość centrali, etap i **pełny deadline**. Etapy: Gra główna → Przerwa → Wydarzenie zakończone (bez osobnej rejestracji i bez finału). Nie ustawiamy tur ani godzin zmiany sal.
- Gracz wybiera **Zakładam drużynę**, wpisuje nazwę/szkołę/pseudonim i sam tworzy drużynę. Na jej ekranie widzi **6-znakowy kod do dołączenia**.
- Koledzy wybierają **Mam kod drużyny**, wpisują kod i pseudonim, klikają **Dołącz** i od razu są członkami. Nie ma długiego zaproszenia ani zatwierdzania przez prowadzącego. Wielkość liter i spacje nie mają znaczenia. Kod jest widoczny członkom po ponownym otwarciu aplikacji.
- Zakładanie drużyn i dołączanie działa w każdym etapie oprócz „Wydarzenie zakończone”, przy otwartej i niepełnej drużynie. Publiczny ID dla prowadzącego nie jest kodem. Twórca może zamknąć dołączanie lub zmienić kod; organizator ma te same możliwości w **Prowadź**. Stary kod po zmianie nie działa, ale obecni członkowie pozostają.
- Cofnięcie członkostwa blokuje UID; nawet poprawny kod nie przywraca usuniętego telefonu. Organizator może świadomie usunąć blokadę. Starsze prośby pozostają dostępne w panelu dla zgodności, ale nowi gracze ich nie tworzą.
- Kto zna krótki kod, może dołączyć. Nie pokazuj kodu w publicznym rankingu ani na rzutniku. Na Spark nie ma pełnego serwerowego limitowania prób — przy wycieku zmień kod lub zamknij drużynę.
- Stacja: drużyna otwiera stronę ćwiczenia, kończy zadanie i wpisuje pokazaną flagę w **Laboratoria → właściwy lab → Zalicz lab**. Nie czeka na prowadzącego. SOC rozpoczyna sama; flaga pojawia się po czterech zadaniach (konsola SOC = 4) i osobnej reakcji (5). Serwer porównuje flagę, sprawdza członkostwo, etap i deadline; zapisuje audyt, status i ranking atomowo, bez powtórnych punktów.
- Awaria sprzętu / późny zapis: zaznacz **Tryb awaryjny**, wpisz uzasadnienie min. 5 znaków i zatwierdź. Zapisuje się organizator, czas serwera i przyczyna. To świadomy wyjątek, nie furtka dla ucznia.
- Punktów bonusowych nie ma: oficjalnie liczą się tylko stacje (maks. 400). Zadania edukacyjne nie zmieniają oficjalnych punktów.
- `#ekran` działa bez logowania i nie musi być otwarty. Po zmianie etapu na „Wydarzenie zakończone” pokazuje „wyniki końcowe” i podium szkół. Finału `#final` ani teleturnieju już nie ma.
- Po ostatniej klasie w karcie **Etap wydarzenia** wybierz „Wydarzenie zakończone” i potwierdź. Zamknie to również zakładanie drużyn i dołączanie. Pobierz CSV. Usuń uprawnienia organizatorów, którzy nie powinni ich zachować; ustal termin retencji danych.

## 6. Urządzenia i ograniczenia

### Terminal bez telefonu i dodatkowy komputer

1. Na własnym telefonie/tablecie/laptopie wybierz **Własne urządzenie**. Na stanowisku sali wybierz **Wspólny komputer**. Kont e-mail dla uczestników nie ma.
   Wyboru dokonaj w jednej karcie terminala. Zmiana trybu zmienia trwałość bieżącego anonimowego konta, bez wylogowania i tworzenia nowego UID. Wybrany przycisk jest złoty i ma opis „Wybrany tryb”. Przy zablokowanym storage pojawi się jawny błąd. Inne karty mogą utracić sesję przy zmianie trwałości — zamknij je i odśwież właściwy terminal, nie czyść danych witryny.
2. Bez telefonu: załóż drużynę albo dołącz jej 6-znakowym kodem i pseudonimem. Komputer to podstawowy terminal uczestnika, zajmuje jedno z czterech miejsc. Ćwiczenia `/#gra`, `/#skarbiec`, `/#siem` otwieraj osobno; wracaj do terminala, by wpisać flagę/PIN.
3. Z już działającym terminalem: na komputerze kliknij **Sparuj dodatkowy komputer**. Na urządzeniu członka: **Dodaj komputer** → 8-znakowy kod z komputera → **Sprawdź kod** → **Tak, sparuj ten komputer**. Sprawdzenie nie jest jeszcze zgodą. Nie zatwierdzaj kodów z obcych stanowisk.
4. Kod jednorazowy, ważny 5 minut. Dostęp na 60 minut od serwerowego utworzenia kodu, bez zajmowania miejsca nawet w pełnej drużynie. Jeden dodatkowy komputer na uczestnika; nowe parowanie unieważnia poprzednie. Komputer nie zatwierdza kolejnych urządzeń. Członek może wybrać **Odłącz dodatkowy komputer**; utrata członkostwa opiekuna również odbiera dostęp.
5. **Przed zmianą sal i przed oddaniem stanowiska:** wróć do terminala → **Zakończ sesję na tym komputerze** → potwierdź. Podstawowy terminal opuszcza drużynę i zwalnia miejsce, sparowany usuwa tylko swój dostęp. Wyniki i zadania drużyny zostają. Następna osoba dostaje nowy anonimowy UID. Reset gry/skarbca/SIEM nie zastępuje wylogowania.
6. Przy błędzie/offline prywatny widok i lokalne wskaźniki są czyszczone, ale serwerowe odłączenie może nie być potwierdzone. Sprawdź je z członkiem/organizatorem, w razie potrzeby odłącz komputer lub popraw członkostwo/licznik. Sesja sparowana wygasa najpóźniej po godzinie od utworzenia kodu. Gdy nie potwierdzono wylogowania, nie przekazuj stanowiska — zamknij wszystkie karty profilu.
7. Tryb komputerowy używa `browserSessionPersistence` i `sessionStorage`. Odświeżenie tej samej karty zachowuje terminal. Zamknięcie karty nie zwalnia miejsca na serwerze; przywracanie lub duplikowanie kart może przywrócić/skopiować storage. Po zakończeniu sesji zamknij wszystkie karty stanowiska. Profil organizatora zawsze oddzielny od uczniowskiego.

Ta aktualizacja dodaje kolekcje parowania, nie wymaga migracji istniejących drużyn ani zmiany etapu. Po świeżej kopii i testach wdróż reguły, potem Hosting. Nie uruchamiaj ponownie historycznej migracji z rozdziału 3 na bieżących danych.

### Ćwiczenia

- Cyberhamownia: piaskownica bez sieci. Pomiar fabryczny (0,6 bar, 6500 obr/min) rusza sam, a tabela „Co panel czyta z przeglądarki” na żywo pokazuje zmienne do zmiany. F12 → Console → ramka `about:srcdoc`: `gra.doladowanie = 1.2` (pomiar rusza sam), potem `gra.wynik.moc = 420` (raport synchronizuje się sam). Rzeczywisty dla symulatora pomiar pozostaje na wykresie, a raport pokazuje podmienioną liczbę. Nastawy poza 0–1,5 bar / 4500–7200 obr/min blokują próbę. Etap 3: **Application → Local Storage → adres strony**, `rola`: **`mechanik` → `diagnosta`**, Enter — panel diagnosty otwiera się sam, bez odświeżania. Punkty audytu (300) są lokalne; ranking nadal zalicza flagę labu za 100 pkt. Strona przekazuje ramce tylko rolę ćwiczenia, nigdy sesję Firebase. Pełny reset usuwa pomiary i raport, resetuje też rzeczywiste `rola=mechanik`, bez czyszczenia reszty storage. Reset ćwiczenia nie wylogowuje terminala.
- Czytnik: Android Chrome, HTTPS, NFC i własny tag NDEF koła. Zalogowany organizator zapisuje UID. **Nie ma pola PIN ani przycisku udającego kartę.** Użyj pełnego ekranu oraz systemowego przypięcia aplikacji Android (pełny ekran strony nie jest blokadą urządzenia).
- Stacja 4: karta koła RFID 125 kHz. Uczniowie kopiują ją Flipperem (125 kHz RFID → Read → Save → Emulate), prowadzący odczytuje emulację drugim Flipperem, porównuje numer z kartką i podaje flagę labu 4 słownie. Pokaz obejmuje proste karty bez szyfrowania, nie zabezpieczenia wszystkich kart. Nie skanuj kart uczniów.
- Podczas awarii sieci ćwiczenie można dokończyć z wcześniej wczytanej strony. Potwierdzanie wymaga sieci; nie ma fałszywego lokalnego „zaliczono”. Nie czyść danych przeglądarki ucznia — utraci anonimowy UID i będzie potrzebował nowego zaproszenia.
- Skrypt `szyfruj-odpowiedzi.js` generuje jawny rekwizyt skarbca, którego wynik jest flagą labu 2. Nie przekazuj mu sekretów prawdziwych kont. Wspólne flagi można podejrzeć w źródłach i przekazać innym drużynom — to świadomy kompromis, nie dowód samodzielnego wykonania zadania.
- Ewentualny lokalny `SEKRETY.md` jest historyczną, ignorowaną przez Git ściągą. Aplikacja go nie czyta, a stare instrukcje i kody nie obowiązują. Zachowaj go wyłącznie w prywatnym archiwum lub usuń świadomie po kopii — nie publikuj go.

Próba generalna: [CHECKLISTA.md](CHECKLISTA.md). Scenariusze: [STACJE.md](STACJE.md).
