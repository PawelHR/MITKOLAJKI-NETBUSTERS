# Scenariusze czterech stacji — dla prowadzących

**Cztery szkoły, dwie sale po ok. 15 komputerów, klasy po kolei — każda na ok. 45 minut.** Sala 1: stacje 1 i 2. Sala 2: stacje 3 i 4. Na telewizorze lub projektorze `/#ekran`.
**Prowadzący:** Sala 1 — dwie osoby; Sala 2 — dwie lub trzy (SOC + kącik stacji 4); do tego koordynator. Plan tury jednej klasy: [README](README.md#jak-wygląda-wydarzenie).
W każdej sali jest naraz połowa klasy, zwykle 4–5 drużyn 3–4-osobowych (ok. 15 osób). **Każda stacja trwa orientacyjnie 9 minut**. Blok sali: 1 minuta wstępu + 2 × 9 minut + 1 minuta podsumowania = 20 minut. Potem 3 minuty zmiany sal, drugi blok 20 minut i 2 minuty zakończenia: razem 45 minut. Prowadzący od razu dają podpowiedzi. Zabawa bez oceniania: pomagamy dojść do końca; czas nie blokuje formularza flagi.
Drużyna dostaje flagę na stronie stacji i sama wpisuje ją w odpowiednim labie. Nie czeka na akceptację prowadzącego. `#admin → Prowadź` pozostaje opcją pomocy i awaryjnego zaliczenia.
Każda stacja daje **100 punktów oficjalnych**, maks. 400. Zadania poboczne to oddzielne punkty edukacyjne.

## Wspólne zasady i rytm

1. „Pokazujemy to, żeby umieć się bronić. Działanie bez zgody na cudzym systemie może być przestępstwem”.
2. Tylko sprzęt, karty, konta i fikcyjne dane koła. Nie odczytujemy prywatnych kart, nie podłączamy USB do komputerów uczniów, nie prosimy o prawdziwe hasła.
3. Prowadzący obsługuje panel we własnym profilu przeglądarki. Terminal ucznia może działać na telefonie albo komputerze: bez telefonu wybierz „Wspólny komputer” i dołącz kodem/pseudonimem (1 miejsce). Dodatkowy komputer sparuj jednorazowym kodem, zatwierdzanym na urządzeniu członka drużyny (bez dodatkowego miejsca). Ćwiczenie `#gra` pozostaje odizolowane.
4. Po zadaniu drużyna przepisuje flagę do swojego terminala: Laboratoria → numer stacji. Nie pokazuj na rzutniku kodów dołączania do drużyn ani panelu z prywatnymi danymi.
5. Zwykłe zapisy wymagają etapu Gra główna i niewygasłego deadline. Przy awarii prowadzący używa jawnego trybu awaryjnego z uzasadnieniem. Flagi są jawnymi rekwizytami, nie sekretami kont.

Blok w jednej sali trwa ok. 20 minut i obejmuje dwie stacje:

| Minuty bloku | Sala 1 (stacje 1 i 2) | Sala 2 (stacje 3 i 4) |
|---|---|---|
| 0–1 | Jedno zdanie fabuły i zasady | Jedno zdanie fabuły i zasady |
| 1–10 | Stacja 1: prowadzący pokazuje poziom 1 na jednym komputerze, drużyny robią poziomy 2–3 same | Stacja 4 jako wspólny pokaz: kopia karty elfa Flipperem z pomocą prowadzącego, każda drużyna przykłada kopię do czytnika i dostaje flagę |
| 10–19 | Stacja 2: skarbiec, porównywanie ustawień i kolejne próby w symulatorze | Stacja 3: mail, portal, logi, SIEM i reakcja; równolegle na urządzeniach lub kolejno na komputerze z pomocą |
| 19–20 | Sprawdzenie flag, jeden wniosek obronny | Sprawdzenie flag, jeden wniosek obronny |

Jeśli czas się kończy: flagę można wpisać później na własnym terminalu (termin obejmuje ostatnią klasę), a dodatki skarbca i zadania poboczne są dla chętnych po turze. Na wspólnym komputerze wpisz flagi przed zakończeniem sesji.

**Przed zmianą sal i przed kolejną klasą:** na terminalu wspólnego komputera wróć do `/` → „Zakończ sesję na tym komputerze” → potwierdź. Podstawowy terminal zwalnia miejsce, sparowany odłącza tylko komputer; wynik drużyny zostaje. Przy ostrzeżeniu o braku potwierdzenia sprawdź dostęp/licznik z uczestnikiem lub organizatorem. Samo zamknięcie karty nie potwierdza odłączenia na serwerze. Osobno resetuj ćwiczenia: w Sali 1 „Nowa drużyna (reset hamowni)” w `/#gra` (także `rola=mechanik`) i „Nowa drużyna (reset)” w `/#skarbiec`; w Sali 2 „Nowa drużyna (reset)” w `/#siem`. Reset ćwiczenia nie wylogowuje terminala. W 10-minutowej przerwie sprawdź wszystkie stanowiska.

## 1 · Cyberhamownia — nie ufaj przeglądarce

**Sprzęt:** komputery w Sali 1 (Chrome/Edge/Firefox), jeden lub dwa na drużynę. Bez sprzętu sieciowego.
Otwórz `/#gra`. To audyt oprogramowania stanowiska HX-1, nie wyścig ani strojenie prawdziwego silnika. Prototyp RS-24 stoi na rolkach. Osobny wykres ma stałe osie mocy [KM] i momentu [Nm]; obok siebie są wynik pomiaru i raport z przeglądarki. Nie ma pomiaru przyspieszenia, tabeli rekordów ani zręcznościówki. Panel działa **na żywo**: tabela „Co panel czyta z przeglądarki” pokazuje `gra.doladowanie`, `gra.limitObrotow`, `gra.wynik.moc` i `rola` (Local Storage), odświeża się kilka razy na sekundę i podświetla zmienione pola na czerwono. Cele etapów od początku nazywają zmienną do zmiany; podpowiedzi uczą tylko, jak dojść do konsoli i Local Storage. Przycisk „Powtórz pomiar” (albo spacja) jest opcjonalny.

Pomiar fabryczny rusza sam po otwarciu: 0,6 bar i 6500 obr/min daje w tym modelu około 200 KM i zapisuje punkt odniesienia. Potem trzy etapy, po kolei, bez klikania przycisków:

1. **Zmiana ECU bez uprawnień:** po pomiarze fabrycznym F12 (czasem Fn + F12) → Console / Konsola → lista **top** → **about:srcdoc** → `gra.doladowanie = 1.2` i Enter. Panel sam wykrywa nową nastawę i uruchamia pomiar. Moc rośnie do około 250 KM, o ponad wymagane 15%. Naruszenie polega na braku autoryzacji zmiany, nie na nieskończonej mocy. Rozwijana instrukcja wyjaśnia wybór konsoli i błąd `gra is not defined`.
2. **Raport to nie pomiar:** w tej samej konsoli `gra.wynik.moc = 420` i Enter. Panel od razu synchronizuje raport, bez przycisku. Dwie karty pokazują około 250 KM z próby i 420 KM w raporcie. Wykres się nie zmienia: nadal pochodzi z pomiaru, nie z pola raportu. Sam poprawny format liczby nie oznacza prawdziwego wyniku.
3. **Panel diagnosty — bez konsoli:** F12 → **Application / Aplikacja → Local Storage → adres strony** (na produkcji `https://operacja-biegun.web.app`, nie `about:srcdoc`). Klucz **`rola`**: `mechanik` → `diagnosta`, Enter. Bez odświeżania panel diagnosty otwiera się sam (przycisk pokazuje bieżącą rolę). Protokół podsumowuje trzy naruszenia i pokazuje flagę labu 1. Sama rola bez ukończenia etapów ECU i raportu nie daje flagi.

Każde naruszenie daje **100 lokalnych punktów audytu**, łącznie 300, bez wpływu na ranking wydarzenia. Oficjalne 100 pkt za lab nadal daje flaga. Trzy poziomy pomocy: **trop → narzędzie → polecenie**. Nastawy modelu mają jawny zakres: doładowanie **0–1,5 bar**, obroty **4500–7200 obr/min**. Wartość 100, NaN, Infinity i inne błędne nastawy blokują próbę z komunikatem, zamiast rozciągać wykres. „Ustawienia fabryczne ECU” przywraca nastawy bez kasowania audytu; „Nowa drużyna” resetuje całość.

**Przebieg (9 min):** 0–1 zadanie audytora, automatyczny pomiar fabryczny i tabela zmiennych; 1–3 zmiana ECU i porównanie krzywych; 3–5 podmiana raportu; 5–7 rola diagnosty; 7–8 flaga i zaliczenie labu; 8–9 wniosek: nastawa, wynik raportu i uprawnienia potrzebują niezależnej weryfikacji. Analogia: przekręcony licznik, czyli odczyt bez potwierdzonego pochodzenia danych.

**Wnioski:** walidacja zakresu nie zastępuje autoryzacji, a sprawdzenie formatu raportu nie potwierdza pomiaru. W rzeczywistym systemie zaufany sterownik pilnuje bezpiecznych nastaw, system weryfikuje uprawnienia, a raport wiąże z autentycznymi danymi stanowiska. Tutaj cały pomiar jest dydaktyczną symulacją po stronie klienta, nie rzeczywistym zaufanym serwerem. Serwer gry zatwierdza dopiero wpisanie flagi — nie dowodzi samodzielnego wykonania audytu.

**Izolacja:** sandbox bez `allow-same-origin`, brak sieci i bezpośredniego dostępu do sesji lub storage rodzica. Strona przekazuje ramce wyłącznie demonstracyjną rolę `mechanik`/`diagnosta`; ramka może poprosić tylko o jej reset do `mechanik`. Kanał nie przekazuje wyników, flag zaliczenia ani uprawnień Firebase. Nie zdejmuj sandboxa: Console w ramce służy etapom 1–2, a Application → Local Storage głównej strony etapowi 3. Wpis `rola=diagnosta` nie nadaje uprawnień organizatora.
**Reset:** „Nowa drużyna (reset hamowni)” przywraca nastawy, usuwa pomiar fabryczny, raport, punkty audytu, protokół i podpowiedzi oraz resetuje rzeczywisty wpis `rola=mechanik`. Nie czyści innych danych przeglądarki ani sesji terminala. Pomiar zatrzymuje się na czas ukrycia karty; w spoczynku i po zakończeniu nie ma ciągłej animacji.
**Plan B:** prowadzący pokazuje F12 na rzutniku. Za korzystanie z instrukcji nie odejmujemy punktów.

## 2 · Złam skarbiec — symulator haseł

**Sprzęt:** te same komputery w Sali 1 z `/#skarbiec`. Bez kalendarza, zdjęcia i karteczek z odpowiedzią po sali. Wszystkie opcje i hash są w symulatorze.

**Przebieg (9 min):** 0–1 fabuła i hash; 1–5 samodzielny dobór opcji, porównywanie wyników i kolejne próby; 5–7 otwarcie skarbca i flaga labu 2; 7–9 wniosek o mocnym haśle i soli. Pełny pokaz soli i projekt zabezpieczeń tylko dla najszybszych lub po turze.

| Ustawienie | Odpowiedź w tej symulacji | Notatka dla prowadzącego (nie wywieszamy) |
|---|---|---|
| Hash | MD5 | 32 znaki hex; długość nie przesądza (np. NTLM też ma 32) |
| Słownik | Imiona reniferów | Zimowa fabuła; wybór słownika w symulatorze |
| Maska | Słowo + 2 cyfry | Sprawdzenie wariantów słowa z cyframi |
| Litery | WIELKIE | Porównanie trzech wariantów wielkości liter |

Po błędach symulator pokazuje wynik próby; po czterech nieudanych podejściach wskazuje kategorię ustawienia do sprawdzenia, bez odsyłania do rekwizytów w sali. Animacja trwa kilka sekund, ale nie jest prawdziwym crackingiem. Odzyskane hasło jest flagą labu 2 — drużyna wpisuje je sama w terminalu.
AES-GCM w kodzie nie ukrywa odpowiedzi skutecznie, bo materiał klucza pochodzi z publicznych opcji. To świadomy prosty tryb gry, a nie zabezpieczenie przed kopiowaniem flag.

**Opcjonalnie po otwarciu skarbca (bez punktów, dodatkowe ok. 4 min poza podstawowym planem):**
- **Sól:** dwa elfy z tym samym hasłem. Bez soli hashe są identyczne, z solą różne. Sól jest jawna, zmusza do łamania każdego konta osobno, ale nie ratuje słabego hasła.
- **Zaprojektujcie zabezpieczenie skarbca:** samo hasło, hasło + SMS, hasło + aplikacja uwierzytelniająca albo passkey. Symulator sprawdza pięć ataków: zgadywanie, hasło z cudzego wycieku, phishing, SIM swap i wyciek bazy. Wynik: 0/5, 3/5, 4/5, 5/5. Puenta: każdy drugi składnik pomaga, ale tylko passkey nie da się wpisać na fałszywej stronie.

**Obrona:** imiona i daty padają pierwsze; długa losowa fraza i menedżer haseł; po stronie serwisu wolna funkcja z solą. Zalecany jest **Argon2id** (pamięciożerny, memory-hard). **bcrypt** to starsza alternatywa: też wolny i z solą, ale używa stałych ok. 4 KB pamięci, więc nie jest funkcją pamięciożerną tego rodzaju co Argon2id. Przy odpowiednim koszcie nadal akceptowalny. Nigdy zwykły MD5. Czasy na ekranie są ilustracją zależną od sprzętu i parametrów, nie gwarancją.
**Reset:** „Nowa drużyna (reset)” zeruje opcje i próby. **Plan B:** wybór opcji na kartce, zatwierdzenie przez prowadzącego.

## 3 · Fałszywy Mikołaj — wspólny SOC

**Sprzęt:** terminal drużyny na telefonie lub komputerze, **komputery w Sali 2 z otwartym `/#siem`** — każda drużyna przy swoim komputerze, telefon/laptop prowadzącego z panelem. Kilka urządzeń pozwala pracować równolegle; bez telefonów zadania wykonuje się kolejno z bezpośrednimi podpowiedziami prowadzącego. Terminal i SIEM można otworzyć w osobnych kartach tej samej sesji.
**Przygotowanie:** prowadzący otwiera na komputerach w Sali 2 `https://operacja-biegun.web.app/#siem` (działa bez logowania i bez sieci po wczytaniu) i przed każdą grupą klika **Nowa drużyna (reset)**. Drużyna wchodzi w lab 3 → **Otwórz śledztwo** → **Rozpocznij śledztwo**. Uruchamia je samodzielnie w czasie gry głównej; panel prowadzącego nie jest wymagany.

**0–1:** „Księgowa zatwierdziła przelew 48 000 zł. Chwilę potem ktoś eksportował listę prezentów. Zbierzcie dowody i opanujcie incydent”.
**1–4:** trzy pierwsze zadania, równolegle na urządzeniach lub kolejno na komputerze. Prowadzący od razu wskazuje tropy, jeśli zespół utknie. Postęp zapisuje się na serwerze pod drużyną i jest wspólny dla terminali. Nie ma importu starego `ob_s3`.

| Zadanie | Co uczniowie robią | Odpowiedź dydaktyczna |
|---|---|---|
| Skrzynka księgowej | Oceniają 5 maili: phishing czy wiarygodny | 3 phishingi: „prezes” z Reply-To i SPF fail, podpis dokumentu z obcej domeny (SPF pass nie znaczy „bezpieczny”), „hasło wygasa” z podrobioną nazwą nadawcy. 2 wiarygodne: komunikat IT i faktura od znanego dostawcy. Nagłówki pod „Pokaż nagłówki”, prawdziwy adres linku po dotknięciu |
| Portal (IDOR) | Zmieniają numer w atrapie adresu | Lista 1043 daje trop do konta 1337; portal nie sprawdza właściciela |
| Logi | Wskazują pierwsze skuteczne wejście po zgadywaniu | 03:12:03, zewnętrzny adres, admin LOGIN OK po setkach FAIL |
| 4 · North Pole SIEM (komputer w Sali 2) | Przeszukują zdarzenia, oddzielają szum od ataku i zgłaszają incydent; PIN z ekranu wpisują w terminalu drużyny | Alerty 03:10, 03:12 i 03:14; adres 185.220.101.7; konto admin; wejście 03:12:03; sesja S-7731; priorytet wysoki. Skan kont test/root, zaplanowana kopia, pomyłka Ani i VPN z MFA to szum. PIN: **481927** |

**4–7: North Pole SIEM (zadanie 4).** Jeden lub dwóch uczniów przy komputerze, reszta podpowiada. Pierwsze zapytania: `result:FAIL`, `user:admin -result:FAIL`. Kliknięcie wartości w tabeli zawęża wyniki, a kliknięcie słupka histogramu zawęża czas. Przy alertach: „Zdarzenia” pokazuje dowody, „Do incydentu” dołącza alert. Zaznacz wszystkie alerty tego ataku. Przy błędnym zgłoszeniu SIEM od razu wymienia elementy do poprawy. To analiza alertów, **nie zastępuje reakcji**. Puenta: korelacja konta, adresu, sesji i czasu pokazuje incydent. PIN przepisz do terminala drużyny.

**7–8: osobny etap 5 — reakcja.** Dopiero po **czterech potwierdzonych zadaniach** odblokowuje się istniejąca układanka kolejności (przeciąganie albo strzałki/przyciski klawiaturą):

1. Zgłoś incydent i izoluj komputer.
2. Odetnij dostęp: unieważnij sesje, zmień hasło administratora.
3. Zabezpiecz logi i ustal zakres naruszenia.
4. Przywróć czysty system i wróć do pracy.

To kolejność **konkretnego uproszczonego scenariusza**, nie uniwersalna procedura IR. W rzeczywistości dowody zabezpiecza się możliwie wcześnie, działania bywają równoległe, a priorytety zależą od zagrożenia.
Przed reakcją nie pojawia się flaga. Po potwierdzeniu czterech zadań i reakcji przez serwer hub pokaże **flagę labu 3**. Drużyna wraca do formularza labu i wpisuje ją bez prowadzącego. Jak inne flagi, pozostaje ona publicznym rekwizytem ćwiczenia.

**8–9:** wpisanie flagi i wnioski: potwierdzaj przelewy innym kanałem; serwer sprawdza własność danych; logi są dowodami. Opcjonalne „Fałszywe strony” poza podstawowym planem, bez blokowania misji.
**Plan B:** komputer drużyny nie działa → drużyna siada przy innym komputerze w Sali 2 albo prowadzący otwiera `/#siem` na swoim laptopie lub telefonie i prowadzi drużynę przez zapytania. SIEM po wczytaniu działa bez sieci (dane są w stronie). **Offline:** wcześniej wczytane treści lub wydruki. Zaliczenie flagą dopiero online; po upływie terminu prowadzący może użyć uzasadnionego trybu awaryjnego.
**Reset:** postęp pozostaje przy drużynie. Na wspólnym komputerze zakończ sesję przed przekazaniem stanowiska; nowa sesja nie dziedziczy SOC. Na własnym urządzeniu nie czyść danych przeglądarki ucznia — zmieni to anonimowe konto.

## 4 · Biuro Grincha — kopiowanie karty NFC

**Pokaz w Sali 2, 2 osoby:** przy turze 45-minutowej stacja 4 jest **wspólnym pokazem dla całej grupy (ok. 9 minut)**, a nie zadaniem każdej drużyny osobno. Uczniowie od razu wiedzą, co robić: skopiować jedyną kartę elfa i otworzyć nią drzwi. Prowadzący pomaga przy Flipperze, potem każda drużyna przykłada kopię do czytnika i dostaje flagę. Nie ma szukania właściciela karty ani etui. Polecany jest **wariant uproszczony** z czytnikiem na telefonie prowadzącego. BadUSB tylko, jeśli zostanie czas.

**Sprzęt:** Flipper Zero, jedna karta koła NDEF NTAG215 z tekstem „Karta elfa”, telefon Android Chrome NFC z ładowarką (może to być telefon prowadzącego — zob. wariant uproszczony niżej), taśma/karton na drzwi. Do pokazu BadUSB: własny laptop Windows i `stacja4-badusb/operacja-biegun.txt` w Flipperze.

**Ważna granica pokazu:** demonstrujemy proste czytniki podejmujące decyzję na podstawie UID. Nie wszystkie karty NFC można tak skopiować; nowoczesne systemy z kryptograficznym uwierzytelnieniem są inne. Po wpisaniu flagi terminal drużyny zamiast fabuły pokazuje objaśnienie: dlaczego kopia zadziałała (jawny UID), jak działa wyzwanie i odpowiedź w nowoczesnej karcie (np. MIFARE DESFire EV2/EV3, karta w telefonie), tabelę porównania i pułapki (złamane MIFARE Classic, czytnik sprawdzający tylko UID, jednorazowy kod karty płatniczej). Web NFC i emulację trzeba sprawdzić na docelowym zestawie sprzętu.

### Konfiguracja przed grupą

1. Organizator loguje się w `#admin`, przechodzi na `#drzwi`, uruchamia czytnik i zezwala na NFC.
2. W autoryzowanych ustawieniach klika „Zapisz kartę elfa” i przykłada wyłącznie kartę koła. Nie ma pola PIN ani przycisku „udawaj kartę”.
3. Testuje prawdziwy odczyt oryginału i kopii z Flippera; „DOSTĘP PRZYZNANY” pokazuje flagę labu 4. Sam odczyt nie zapisuje punktów — drużyna wpisuje flagę w terminalu.
4. Włącza **Pełny ekran · kiosk** i systemowe przypięcie aplikacji Android. Pełny ekran nie zabezpiecza fizycznie urządzenia ani sesji organizatora. Uczniowie nie obsługują ustawień; telefon pozostaje pod nadzorem.
5. W razie zmiany urządzenia używa „Wyczyść konfigurację urządzenia”. Nie przechowujemy sekretów ani PIN-ów w czytniku.

### Przebieg

- **0–1:** zadanie wprost: „Skopiujcie kartę elfa i otwórzcie nią drzwi”. Jest tylko jedna karta, bez etui.
- **1–4:** prowadzący pokazuje i pomaga: Flipper NFC → Read → Save → Emulate. **Nigdy nie proponujemy próby prywatnymi kartami uczniów**, nawet bez kopiowania.
- **4–7:** każda drużyna przykłada Flippera z kopią do czytnika, dostaje flagę i wpisuje ją w labie 4.
- **7–9:** wspólnie czytają objaśnienie, które terminal pokazuje po zaliczeniu: UID to jawny numer, a nowoczesna karta odpowiada na wyzwanie tajnym kluczem. BadUSB tylko przy zapasie czasu, na własnym laptopie prowadzącego.

**Plan B:** emulacja nie działa → pokaż zapisany odczyt i użyj oryginału karty koła. Czytnik nie działa → prowadzący obserwuje zadanie i zalicza awaryjnie z przyczyną. BadUSB nie działa → przeczytaj nieszkodliwy skrypt z rzutnika.
Po grupie usuń kopie **własnej karty koła** z Flippera, zresetuj pokaz i zabierz rekwizyty z prawdziwych obszarów biura. Żadnych prywatnych kart ani urządzeń uczniów.

### Wariant uproszczony (polecany przy mniejszej ilości sprzętu)

Ten sam przebieg i te same wnioski, mniej sprzętu i mniej rzeczy, które mogą zawieść.

**Czytnik na telefonie prowadzącego zamiast telefonu na drzwiach.**
- Prowadzący używa **własnego Androida z Chrome** (Web NFC działa tylko w Chrome na Androidzie, na iPhonie nie). Loguje się w `#admin`, otwiera `#drzwi`, zapisuje kartę koła. Konfiguracja zostaje w jego telefonie.
- Trzyma telefon w ręce albo kładzie go przy „drzwiach” z kartonu. Nie trzeba kiosku, systemowego przypięcia aplikacji ani montowania telefonu na drzwiach.
- Uczniowie przykładają oryginał albo Flippera z kopią do telefonu prowadzącego. „DOSTĘP PRZYZNANY” i flaga labu 4 pojawiają się na jego ekranie.
- Zaleta: sesja organizatora nie zostaje na urządzeniu bez nadzoru. Miejsce anteny NFC (zwykle środek tylnej ścianki) warto oznaczyć naklejką.

**Bez Androida albo gdy Web NFC zawodzi.**
- Czytnikiem może być drugi Flipper (NFC → Read) albo dowolny telefon z aplikacją do odczytu NFC. Pokazuje UID kopii, a prowadzący porównuje go z UID karty elfa zapisanym na kartce.
- Zgodny UID = „drzwi otwarte”. Prowadzący pokazuje wtedy flagę labu 4 z kartki (to jawny rekwizyt, jak flagi na stronach stacji).

**BadUSB — jak to działa i jak uprościć.**
- Flipper Zero ma wbudowaną aplikację **Bad USB**. Po podłączeniu kablem USB-C komputer widzi go jako **zwykłą klawiaturę** (urządzenie HID), nie jako pendrive. Nie trzeba niczego przerabiać ani udawać pendrive'a: skrypt `stacja4-badusb/operacja-biegun.txt` w folderze `badusb/` na karcie SD wystarczy.
- „Podrzucony pendrive” to fabuła. Prowadzący mówi wprost: prawdziwe urządzenia tego typu (np. USB Rubber Ducky) wyglądają jak zwykły pendrive, a komputer ufa każdej „klawiaturze”.
- Przed wydarzeniem raz podłącz Flippera do laptopa koła: Windows przy pierwszym razie instaluje sterownik klawiatury. Skrypt używa układu US, dlatego tekst jest bez polskich znaków.
- Jeszcze prościej: zamiast podłączania pokaż treść skryptu i krótkie nagranie z próby. Gdy brakuje czasu, BadUSB można pominąć — flaga labu 4 od niego nie zależy.

## Dodatkowe pokazy (opcjonalne)

Fajne uzupełnienie w Sali 2 dla drużyn czekających na kącik stacji 4, przy `#ekran` na koniec tury albo dla drużyn, które skończą przed czasem. Bez punktów i bez aplikacji — liczy się zabawa i rozmowa o obronie. Prowadzi je członek koła ze swoim sprzętem.

### Pilot Grincha — przejmowanie pilota (Sub-GHz)

- **Sprzęt:** Flipper Zero i **tani własny pilot 433 MHz** koła z odbiornikiem: brama od zabawki, listwa LED, dzwonek bezprzewodowy. Opcjonalnie drugi pilot z **kodem zmiennym (rolling code)** do porównania.
- **Przebieg:** uczniowie nagrywają Flipperem sygnał pilota (**Sub-GHz → Read**), zapisują go i odtwarzają (**Send**). Urządzenie reaguje jak na oryginał. Potem to samo z pilotem rolling code — powtórka nie działa.
- **Lekcja:** stare piloty z kodem stałym da się skopiować i powtórzyć, dlatego piloty samochodowe i bramowe używają kodu zmiennego.
- **Bezpieczeństwo i prawo:** kopiujemy **wyłącznie własny sprzęt koła**. Nagrywanie i odtwarzanie cudzego pilota do bramy, auta czy szlabanu jest nielegalne — to dobry temat do omówienia.

### Kłódki — otwieranie zamków (lockpicking)

- **Sprzęt:** przezroczyste kłódki treningowe i kilka tanich kłódek koła, zestaw napinaczy i wytrychów, ewentualnie kłódka z certyfikatem do porównania. Wszystkie zamki należą do koła.
- **Przebieg:** prowadzący pokazuje na przezroczystej kłódce, jak działają zapadki (bolce), potem uczniowie próbują sami: napinacz lekko obraca bębenek, wytrych unosi zapadki po kolei. Tania kłódka często puszcza w kilkanaście sekund, certyfikowana — nie.
- **Lekcja:** zabezpieczenie fizyczne jest tak mocne jak najsłabszy element. Tanie zamki chronią głównie przed okazją; ważne rzeczy wymagają lepszej klasy zamka, kilku warstw ochrony i monitoringu. To ten sam wniosek co przy kartach UID na stacji 4.
- **Zasady:** ćwiczymy **tylko na zamkach koła**. Nigdy na zamkach w użyciu (drzwi szkoły, szafki, rowery), nawet „dla żartu”. Otwieranie cudzego zamka bez zgody właściciela jest przestępstwem; samo posiadanie narzędzi treningowych nie jest. Nie dajemy uczniom zestawów do domu.

## Zadania w drodze i zakończenie

Zadania poboczne są opcjonalne, bez wpływu na ranking: Prezent czy pułapka, Hasło do sań, Szyfr elfów, Elf-bot (z drugim etapem o bezpieczeństwie agenta AI), SQL injection i **Przepełnienie sań** (buffer overflow: za długie imię kierowcy nadpisuje bajt uprawnień i cel lotu) oraz **Agent Grincha** i **Analiza incydentu**. Łącznie 8 zadań i 220 pkt edukacyjnych.

**Analiza incydentu** (ok. 4 min): 5 zgłoszeń z objawami (crack gry z koparką, „zobacz moją grę” z infostealerem, ransomware, spyware, komputer w botnecie). W każdym dwa pytania: co to jest i jaka reakcja jest najbezpieczniejsza. Zaliczenie od 8/10, po każdej odpowiedzi krótkie „dlaczego”. Tylko opisy, nic nie jest pobierane ani uruchamiane.

**Agent Grincha** (ok. 4 min) jest wzorowany na prawdziwym narzędziu ARTEX (2026). To otwarte narzędzie do testów bezpieczeństwa sterowane przez AI, nadużywane przez grupy powiązane z państwami. Agent w grze jest fikcyjny. Drużyna przechodzi 3 etapy:
1. Czyta log ataku i rozpoznaje, co jest najgroźniejsze. Nie nowa technika, tylko tempo i praca w pętli.
2. Ma 4 poprawki na 10 usług elfów. Musi znaleźć 3 dziury: starą bibliotekę, upload dowolnych plików i konto testowe. Jeśli zostawi choć jedną, agent wchodzi właśnie przez nią.
3. Układa plan po wycieku kont: zmiana powtórzonych haseł, 2FA lub passkey, czujność na phishing „Twoje dane wyciekły” i zastrzeżenie PESEL. Bez pułapek, takich jak wpisywanie hasła na stronie „sprawdzającej wyciek” albo płacenie za „usunięcie danych”.

Przy podsumowaniu prowadzący może dodać, że ARTEX nie wymyśla nowych ataków. Robi znane rzeczy szybko i głośno, więc liczy się szybka reakcja na alarm. Punkty edukacyjne pokazuje osobna tabela „Hakerzy” na rzutniku `#ekran`. Nie pobieramy plików wykonywalnych, nie kopiujemy nic do schowka, nie używamy aktywnych podejrzanych linków ani API AI.

Cztery stacje wystarczą, zadania poboczne są dodatkiem. Na koniec tury każdej klasy pokazujemy wyniki szkoły na `#ekran` i wręczamy dyplomy uczestnictwa. Finału ani teleturnieju nie ma. **Po ostatniej klasie** koordynator zmienia etap na „Wydarzenie zakończone” (wcześniej zablokowałby flagi kolejnym klasom): `#ekran` pokazuje wyniki końcowe i podium szkół. Na koniec pobiera CSV z wynikami.

## Zbiorcza lista wyposażenia

| Stacja | Wyposażenie |
|---|---|
| 1 | Komputery w Sali 1 (ok. 15) z przeglądarką |
| 2 | Te same komputery w Sali 1 z symulatorem skarbca; bez podpowiedzi po sali |
| 3 | Terminale na telefonach lub komputerach, komputery w Sali 2 (ok. 15) z `/#siem`, wydruki awaryjne |
| 4 | Flipper, jedna karta koła NTAG215 NDEF, Android NFC + ładowarka, opcjonalnie laptop Windows z bezpiecznym skryptem BadUSB |
| Pokazy dodatkowe | Flipper + własny pilot 433 MHz z odbiornikiem (opcjonalnie pilot rolling code), przezroczyste kłódki treningowe, tanie kłódki koła, napinacze i wytrychy |
| Wspólne | 4–5 prowadzących (Sala 1: 2, Sala 2: 2–3) + koordynator, telewizor lub projektor z `/#ekran`, dyplomy uczestnictwa, przedłużacze, dostęp do internetu, plakaty, plan sal, zegar; konta organizatorów tylko na nadzorowanych urządzeniach |

Przed wydarzeniem wykonaj [CHECKLISTA.md](CHECKLISTA.md). Konfiguracja i migracja: [INSTRUKCJA.md](INSTRUKCJA.md).
