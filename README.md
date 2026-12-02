# 🎅 Operacja Biegun

Mikołajkowa gra edukacyjna koła cyberbezpieczeństwa NETBUSTERS dla uczniów czterech szkół średnich.
Drużyny po 3–4 osoby przechodzą 4 laboratoria ze sprzętem, a między laboratoriami rozwiązują zadania poboczne. Telefon, tablet lub komputer służy za **terminal misji**: prowadzi fabułę, przyjmuje flagi zdobyte na stacjach i pokazuje **ranking szkół**. Telefon nie jest wymagany.

**Gra:** https://operacja-biegun.web.app

---

## Spis treści
- [Jak wygląda wydarzenie](#jak-wygląda-wydarzenie)
- [Stacje](#stacje)
- [Widoki aplikacji](#widoki-aplikacji)
- [Bezpieczeństwo i dane](#bezpieczeństwo-i-dane)
- [Uruchomienie i testy](#uruchomienie-i-testy)
- [Bezpieczne wdrożenie](#bezpieczne-wdrożenie)

---

## Jak wygląda wydarzenie

**Cztery szkoły, dwie sale po ok. 15 komputerów. Klasy przychodzą po kolei, każda na ok. 45 minut.** W tym czasie klasa przechodzi wszystkie cztery stacje:

| Sala | Stacje | Na czym |
|---|---|---|
| **Sala 1** | 1 · Cyberhamownia, 2 · Złam skarbiec | komputery z `/#gra` i `/#skarbiec` |
| **Sala 2** | 3 · Fałszywy Mikołaj (SOC i SIEM), 4 · Biuro Grincha | telefony uczniów + komputery z `/#siem`; pokaz stacji 4 z Flipperem i czytnikiem |
| **Telewizor / projektor** | — | `/#ekran`: ranking szkół, najlepsze drużyny i tabela hakerów na żywo |

Drużyny po 3–4 osoby (limit 4 pilnuje serwer). Wybierz „Własne urządzenie” albo „Wspólny komputer”. Bez telefonu dołącz na komputerze kodem i pseudonimem — zajmuje jedno zwykłe miejsce. Jeśli uczestnik ma już terminal, może sparować dodatkowy komputer bez zajmowania miejsca. Komputery obsługują też strony stacji w osobnej karcie. **Nie ma osobnego etapu rejestracji:** drużyny można zakładać, a osoby dołączać w każdej chwili, aż do etapu „Wydarzenie zakończone”.
**Prowadzący:** w Sali 1 dwie osoby, w Sali 2 dwie lub trzy (SOC + pokaz stacji 4, gdzie pomocnik jest elfem z kartą i operatorem Flippera) oraz koordynator.

**Tura jednej klasy (ok. 45 minut + 10 minut między klasami):**

| Czas | Gdzie | Co się dzieje |
|---|---|---|
| przed wejściem | korytarz | Uczniowie skanują QR z plakatu i zakładają drużyny (jedna osoba zakłada, reszta wpisuje 6-znakowy kod). Prowadzący dzieli klasę na grupy A i B. |
| 0:00–0:20 | obie sale | Grupa A: stacje 1 i 2 w Sali 1. Grupa B: stacje 3 i 4 w Sali 2. |
| 0:20–0:23 | — | Grupy zamieniają się salami. |
| 0:23–0:43 | obie sale | Grupa A w Sali 2, grupa B w Sali 1. |
| 0:43–0:45 | przy `#ekran` | Wynik szkoły na ekranie, dyplomy uczestnictwa. |
| przerwa 10 min | obie sale | Reset komputerów i pokazu stacji 4, wejście kolejnej klasy. |

Cztery klasy to razem ok. 3 h 40 min z przerwami i przygotowaniem. **Każda stacja: orientacyjnie 9 minut. Każdy blok sali: 1 min wstępu + 9 min + 9 min + 1 min podsumowania = 20 min.** Dwa bloki, zmiana sal 3 min i zakończenie 2 min dają 45 minut. Czas stacji nie jest automatyczną blokadą flagi. Prowadzący od razu dają podpowiedzi; dodatki skarbca i zadania poboczne są dla najszybszych lub po turze na własnym urządzeniu. Liczą się do tabeli hakerów, nie do rankingu. Przed zmianą sal i oddaniem wspólnego komputera zakończ na nim sesję, osobno resetuj ćwiczenie.

**Po ostatniej klasie** koordynator przełącza etap na „Wydarzenie zakończone”: `#ekran` pokazuje wtedy wyniki końcowe i podium szkół. Finału ani teleturnieju nie ma. Wcześniej etapu nie zmieniamy: Przerwa i Zakończenie blokują wpisywanie flag kolejnym klasom.

Stacje są **dla zabawy, bez oceniania**: pomoc i podpowiedzi nie odbierają punktów, a flaga to rekwizyt ćwiczenia, nie egzamin. Ranking szkół to średnia na drużynę, więc jest porównywalny także wtedy, gdy szkoły grają w różnych turach i mają różną liczbę drużyn.

Nazwy czterech szkół, sale i komunikat centrali ustaw organizacyjnie w panelu (sale stacji 1–4: `Sala 1 | Sala 1 | Sala 2 | Sala 2`); zapis wysyła tylko zmienione pola, więc kilku organizatorów nie nadpisuje sobie ustawień. **Etap wydarzenia zmienia się w osobnej karcie, z potwierdzeniem.** Deadline zapisów ma **datę i godzinę** i musi obejmować turę ostatniej klasy — to jedyny termin, liczy też odliczanie na `#ekran`. Ograniczenie sprawdza Firestore przez `request.time`, nawet jeśli organizator zapomni zmienić etap.

## Stacje

| # | Laboratorium | Co robią uczniowie | Skąd flaga |
|---|---|---|---|
| 1 | Cyberhamownia | Audyt stanowiska HX-1 w izolowanej piaskownicy `#gra`: fabryczny pomiar odniesienia, zmiana ECU przez `gra.doladowanie = 1.2`, podmiana `gra.wynik.moc = 420` i jawny zapis raportu, a następnie `rola`: `mechanik` → `diagnosta` w Local Storage. Wykres o stałych skalach pokazuje pomiar, dwie karty ujawniają różnicę między nim a raportem. Nastawy spoza zakresu blokują próbę. Bez przyspieszenia i tabeli rekordów; 300 lokalnych pkt audytu nie zmienia rankingu. | W protokole diagnosty po trzech naruszeniach |
| 2 | Złam skarbiec | W symulatorze `#skarbiec` dobierają typ hasha (32 znaki hex), słownik i maskę. Samodzielnie porównują ustawienia i próbują kombinacji — bez podpowiedzi rozłożonych po sali. Po otwarciu skarbca porównują MD5, bcrypt i Argon2id i widzą, jak sól różnicuje hashe tego samego hasła. Dla chętnych projekt logowania do nowego skarbca: samo hasło, SMS, aplikacja albo passkey, sprawdzone na pięciu typach ataków. | Odzyskane hasło jest flagą |
| 3 | Fałszywy Mikołaj | Śledztwo SOC całej drużyny, ze wspólnym postępem na serwerze. Na telefonach: skrzynka księgowej z 5 mailami (nagłówki, prawdziwe adresy linków, phishing czy wiarygodny), podgląd cudzych list przez zmianę numeru w adresie (IDOR) i moment włamania w logach. Na komputerach w Sali 2: **North Pole SIEM** (`#siem`), czyli uproszczony prawdziwy SIEM. Przeszukują w nim ok. 480 zdarzeń zapytaniami `pole:wartość`, czytają histogram i alerty reguł korelacyjnych i oddzielają szum od ataku. Zgłoszenie incydentu (alerty, adres, konto, moment wejścia, sesja, priorytet) daje PIN, który wpisują w telefonie. Na koniec osobno układają reakcję na incydent. | W hubie śledztwa po reakcji |
| 4 | Biuro Grincha | Z pomocą prowadzącego kopiują Flipperem (125 kHz RFID) jedyną kartę RFID elfa (karta koła) i pokazują działającą kopię. Prowadzący sprawdza ją drugim Flipperem i podaje flagę słownie. Po wpisaniu flagi terminal wyjaśnia, dlaczego tę kartę dało się skopiować, a nowoczesnej karty z kryptograficznym wyzwaniem i odpowiedzią nie. Na koniec prowadzący podłącza do własnego laptopa „podrzucony pendrive” (BadUSB), który sam pisze ostrzeżenie w Notatniku. | Prowadzący słownie, po sprawdzeniu kopii |

**Drużyna sama wpisuje flagę ze strony stacji w odpowiednim labie, bez akceptacji prowadzącego.** To inny kod niż 6-znakowy kod dołączenia do drużyny. Prowadzący zachowuje tryb awaryjny z uzasadnieniem. Scenariusze minuta po minucie, sprzęt i plan B: **[STACJE.md](STACJE.md)**.

**Zasada bezpieczeństwa stacji:** wszystko dzieje się na sprzęcie, kontach i fikcyjnych danych koła. Nie używamy prywatnych kart, kont ani urządzeń uczniów, a demonstracje niczego naprawdę nie atakują.

## Widoki aplikacji

| Adres | Zastosowanie |
|---|---|
| `/` | Drużyna, misja, sale, zadania (ranking tylko na `#ekran`) |
| `/#admin` | Logowanie organizatora, etapy, członkostwo, stacje, kontrola podejrzanych zaliczeń, CSV |
| `/#ekran` | Publiczny ranking na żywo, tabela hakerów (punkty za zadania poboczne) oraz kod QR i adres strony do dołączenia; logowanie nie jest potrzebne |
| `/#gra` | Izolowana piaskownica Cyberhamowni |
| `/#skarbiec` | Komputery w Sali 1 (stacja 2): symulator haseł, sól, projekt zabezpieczeń logowania; odpowiedź to jawny rekwizyt |
| `/#siem` | Komputery w Sali 2 (stacja 3): North Pole SIEM — zapytania, histogram, alerty, zgłoszenie incydentu i PIN zadania 4 |
| `/#drzwi` | Opcjonalny czytnik NFC 13,56 MHz (Web NFC); przy kartach RFID 125 kHz nieużywany |

### Punkty

- **Oficjalnie:** 100 za stację, maks. **400**.
- **Edukacyjnie, poza rankingiem:** Prezent czy pułapka 30, Hasło do sań 20, Szyfr elfów 20, Elf-bot (oba etapy) 30, SQL injection 30, Przepełnienie sań (buffer overflow) 30, Agent Grincha (agent AI w stylu ARTEX i wyciek kont) 30, Analiza incydentu (malware) 30. Maksimum **220**. Na rzutniku pokazuje je osobna tabela „Hakerzy”.
- Ranking szkoły: dokładna średnia oficjalnych punktów drużyn z co najmniej jedną stacją. Zaokrąglamy tylko wyświetlanie. **Remis = wspólne miejsce**, bez premii za sumę czy liczbę drużyn.
- CSV UTF-8 z BOM i średnikami, z zabezpieczeniem przed formułami w nazwach.

## Bezpieczeństwo i dane

```
config/main                         publiczne etapy, deadline, sale
leaderboard/{publicznyID}            publiczna projekcja: nazwa, szkoła, statusy true, bonus, statusy zadań pobocznych (zgodne z drużyną), aktualizacja
teams/{publicznyID}                  prywatny stan drużyny, wspólne dowody SOC, licznik memberCount (maks. 4)
teams/{ID}/members/{uid}             członkowie: czytają drużyna i organizatorzy
teams/{ID}/devices/{uid}             czasowy dostęp dodatkowych komputerów (bez miejsca)
teams/{ID}/deviceOwners/{uid}        jedno aktywne powiązanie na uczestnika
devicePairs/{kod8znakowy}            jednorazowa prośba komputera, bez listowania
teams/{ID}/requests/{uid}            starsze prośby: kompatybilność z poprzednią wersją
teams/{ID}/revoked/{uid}             cofnięte członkostwo: tylko organizatorzy
teams/{ID}/awards/{stacja}           jednokrotny audyt zaliczenia
stationFlags/{stacja}               konfiguracja sprawdzana przez reguły, bez odczytu klienta
joinCodes/{kod6znakowy}              odczyt konkretnego kodu po logowaniu; bez listowania
invites/{losowy128bitToken}          starsze zaproszenia (nieużywane przez nowy interfejs)
retiredTeams/{ID}                    wycofane ID: zakaz ponownego użycia
admins/{uid}                        lista organizatorów, dodawana w konsoli
```

**Proste dołączanie:** gracz sam zakłada drużynę i dostaje **6-znakowy kod**. Koledzy wpisują kod i pseudonim — od razu dołączają, **bez prowadzącego, długiego tokenu i oczekiwania na akceptację**. Kod pozostaje widoczny członkom drużyny także po odświeżeniu. Drużynę, pierwszego członka i indeks kodu tworzy jeden atomowy batch.

**Limit 4 osób na drużynę.** Dołączenie i odejście zmieniają `memberCount` o 1 w tym samym batchu co dokument członka; reguły odrzucają piątą osobę, fałszywy licznik i odejście bez zwolnienia miejsca. Gdy drużyna jest pełna, kod znika z ekranu członków. Drużyny sprzed limitu nie mają licznika i nikogo nie przyjmą, dopóki organizator nie kliknie w `#admin → Prowadź` przycisku **Ustaw licznik**.

**Parowanie komputera:** na komputerze „Wspólny komputer” → „Sparuj dodatkowy komputer”. Na własnym terminalu członek wybiera „Dodaj komputer”, wpisuje 8-znakowy kod i osobno potwierdza zgodę. Kod jest jednorazowy i ważny 5 minut; dostęp wygasa 60 minut od serwerowego utworzenia kodu (ok. 55–60 minut od zgody). Jeden aktywny dodatkowy komputer na uczestnika; nowe sparowanie unieważnia poprzednie. Komputer może rozwiązywać zadania i wpisywać flagi, ale nie zatwierdza kolejnych komputerów ani nie zyskuje uprawnień organizatora. Zdalne odłączenie, cofnięcie członkostwa opiekuna i wygaśnięcie odbierają dostęp. Działa także przy pełnej drużynie.

**Wspólne stanowisko:** Auth korzysta z trwałości sesyjnej, a prywatne wskaźniki terminala z `sessionStorage`, nie z trwałego Local Storage. Przed odejściem kliknij „Zakończ sesję na tym komputerze”. Czyści prywatny widok i stan lokalny, próbuje odłączyć dostęp na serwerze (limit 4 s), wylogowuje i tworzy nowe anonimowe konto. Podstawowy terminal zwalnia miejsce; sparowany usuwa tylko dostęp urządzenia. Postęp drużyny zostaje. Offline lub błąd nie udaje potwierdzenia — komunikat każe sprawdzić dostęp/licznik. Sam reset ćwiczenia albo zamknięcie karty nie gwarantuje serwerowego odłączenia. Po sesji zamknij wszystkie karty stanowiska; nie duplikuj karty terminala dla kolejnej drużyny (przeglądarka może skopiować `sessionStorage`).

Publiczny czteroznakowy ID służy prowadzącemu i rankingowi, **nie pozwala dołączyć**. Kod do dołączania jest osobny i nie trafia do rankingu ani URL. Nie można pobrać listy kodów; reguły sprawdzają podany kod, etap i stan drużyny przed dodaniem konkretnego UID. Twórca lub organizator może zmienić kod; stary przestaje działać bez wyrzucania obecnych członków.

Dołączanie do konkretnej drużyny zamyka jej założyciel lub organizator („Zamknij dołączanie”), limit 4 osób albo zakończenie wydarzenia. Usuniętego użytkownika nie przywracamy automatycznie. Cofnięcie członkostwa zapisuje blokadę UID; powrót wymaga jej świadomego usunięcia przez organizatora, a następnie ponownego wpisania aktualnego kodu.

**Kompromis prostoty:** kto pozna kod, może dołączyć do otwartej, niepełnej drużyny aż do zakończenia wydarzenia. Kod nie jest silnym hasłem (ok. 30 bitów losowości) i nie ma serwerowego limitera zgadywania na Spark. Udostępniajcie go tylko kolegom; w razie wycieku zmieńcie kod lub zamknijcie dołączanie. Członkostwo nie daje praw administratora; do zaliczenia labu potrzebna jest flaga stacji.

Zaliczenie flagą zapisuje członek drużyny atomowo ze statusem `true`, publiczną projekcją i niezmienialnym prywatnym audytem. Flaga nie trafia do rankingu. Powtórka, także z drugiego telefonu, nie dodaje punktów. Zwykłe zaliczenia wymagają gry głównej i terminu serwera; **tryb awaryjny jest jawnym wyjątkiem wyłącznie organizatora z uzasadnieniem**, także po zamknięciu gry.

**Kontrola zaliczeń:** w `#admin` przycisk „Sprawdź zaliczenia” oznacza dwie stacje zaliczone w odstępie **poniżej 2 minut** oraz to samo konto urządzenia wpisujące flagi w kilku drużynach. Zwykłe 9 minut nie budzi alarmu. To sygnał do rozmowy, nie dowód ani automatyczna kara — można wpisać zaległe flagi razem, a wspólne stanowisko powinno mieć nowy UID po zakończeniu sesji.

**Kompromis flag:** strona pokazuje je po ćwiczeniu, ale ich publiczny moduł `station-flags.js` można podejrzeć, a flagę przekazać innej drużynie. Serwer sprawdza wartość, członkostwo, etap, termin i jednokrotność — nie udowadnia samodzielnego wykonania zadania. AES-GCM w skarbcu i w SIEM jest dekoracją dydaktyczną, nie tajnością: PIN SIEM, jak flagi, jest jawnym rekwizytem, który poprawne zgłoszenie incydentu odszyfrowuje, a telefon porównuje z hashem. Nie ma Functions, zewnętrznych usług AI ani płatnego serwera.

Piaskownica gry ma `sandbox="allow-scripts"` **bez** `allow-same-origin`, blokadę sieci CSP i brak mostu do rankingu. Wąski kanał przekazuje jej wyłącznie demonstracyjną rolę `mechanik`/`diagnosta` z wpisu `rola` w Local Storage; z ramki przyjmuje tylko reset tej roli do `mechanik`. Nie udostępnia innych danych storage ani sesji Firebase. Zmiana roli gry nie daje uprawnień organizatora. Pozostałe demonstracje też niczego naprawdę nie atakują. Używamy tylko sprzętu i kart koła, nigdy prywatnych kart, kont i danych uczniów.

### Odczyty i offline

Telefony słuchają własnej drużyny i członków oraz jednego dokumentu konfiguracji. **Rankingu nie czytają**: pokazuje go tylko `#ekran` (i panel organizatora), który słucha publicznych wyników na żywo i przy każdej zmianie czyta tylko zmienioną drużynę. Punkty publikowane są przy zaliczeniu, bez zależności od rzutnika. Szacunek dla 500 uczniów (ok. 140 drużyn, ok. 450 urządzeń, jeden dzień): ok. 30–40 tys. odczytów (drużyny, członkowie, konfiguracja, odczyty reguł, ekran i panel) i ok. 7–10 tys. zapisów — w limitach Spark 50 tys. odczytów i 20 tys. zapisów dziennie. Limity odnawiają się o północy czasu pacyficznego (9:00 w Polsce). Monitoruj zużycie w konsoli Firebase; „Sprawdź zaliczenia” czyta audyt wszystkich drużyn, więc nie klikaj go co chwilę.

Service worker przechowuje wyłącznie publiczną stronę, moduły punktacji/flag i wcześniej pobrane moduły SDK. Nie cache'uje odpowiedzi Auth/Firestore. Wczytane zadania można dokończyć bez sieci; nowa sesja i zaliczenie wymagają połączenia. Transakcja nie pokazuje sukcesu przed potwierdzeniem serwera. Offline nie jest pełną lokalną kopią gry.

## Uruchomienie i testy

Wymagane Node 20+ i Java 21+ do emulatora (JDK 22 też działa; stara Java 7/8 na PATH go nie uruchomi — ustaw `JAVA_HOME`). Żadnych zależności runtime poza SDK z CDN. Testy używają **tej samej wersji SDK co aplikacja (10.12.2)**; test statyczny pilnuje zgodności `index.html`, `sw.js` i `package.json`.

```powershell
npm ci
npm test
npm run test:rules
npm run emulators
```

Projekt `demo-operacja-biegun` nie dotyka produkcji. Lokalna aplikacja na `http://127.0.0.1:5000` automatycznie używa emulatorów Auth/Firestore. Konto i konfigurację demonstracyjną można przygotować w drugim terminalu:

```powershell
$env:FIRESTORE_EMULATOR_HOST='127.0.0.1:8080'
node tests/seed.cjs
```

Konto testowe jest wyłącznie w `tests/seed.cjs`; nigdy nie używaj go na produkcji. Testy reguł obejmują izolację, zaproszenia, członkostwo, punkty, duplikaty, współbieżność SOC, etapy, czas serwera i organizatorów. `npm test` sprawdza punktację, remisy, CSV, składnię, osłony piaskownicy, zapytania i zgłoszenie incydentu w SIEM, sól i projekt zabezpieczeń skarbca.

## Bezpieczne wdrożenie

**Nie wdrażaj na stare dokumenty bez migracji schematu.** Dawne PIN-y uznaj za ujawnione. Usunięcie z pliku nie usuwa ich z historii repozytorium. Nie używaj ich nigdzie ponownie.

Szczegóły konfiguracji, kontrolowanej migracji bez kasowania drużyn i kolejności wdrażania: **[INSTRUKCJA.md](INSTRUKCJA.md)**. Jedynym źródłem wdrażanych reguł jest `firestore.rules`; `firestore.local.rules` zawiera ten sam bezsekretowy zestaw dla zgodności lokalnej, nie inne PIN-y. Narzędzia nie wdrażają nic samoczynnie.

Materiały drukowane pozostają w `plakaty/` (plakaty, ulotki i dyplom uczestnictwa `dyplom.pdf`: A4 poziomo, imię i szkołę wpisuje się ręcznie), skrypt demonstracyjny w `stacja4-badusb/`.

**Przed wydarzeniem:** [CHECKLISTA.md](CHECKLISTA.md). Wyniki weryfikacji i ograniczenia: [TESTY.md](TESTY.md).
