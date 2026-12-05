# Checklista organizacji wydarzenia

Tylko to, co trzeba zrobić przed wydarzeniem, w jego trakcie i po nim. Szczegóły stacji: [STACJE.md](STACJE.md), konfiguracja: [INSTRUKCJA.md](INSTRUKCJA.md).

## Kilka dni przed
- [ ] Ustalona kolejność i godziny czterech klas (45 min + 10 min przerwy między klasami).
- [ ] Zarezerwowana sala z komputerami (wszystkie 4 stacje w jednej sali) oraz telewizor lub projektor na `/#ekran`.
- [ ] Prowadzący przydzieleni: po jednej osobie przy stacjach 1–3, jedna lub dwie przy stacji 4 (chodzą z Flipperem i telefonem-czytnikiem na podniesioną rękę), koordynator.
- [ ] Konta organizatorów utworzone (UID w `admins`), każdy prowadzący raz zalogował się w `#admin`.
- [ ] W `#admin` → Ustawienia: nazwy **czterech** szkół i wiadomość centrali; etap „Gra główna” (godziny końca gry nie ma).
- [ ] Wydrukowane: plakaty z QR do gry, ulotki, dyplomy uczestnictwa (`plakaty/dyplom.pdf`) z zapasem i podpisane. Skarbiec działa bez podpowiedzi rozłożonych po sali.
- [ ] Sprzęt stacji 4: Flipper Zero, jedna karta koła NFC NTAG215, telefon prowadzącego z Androidem, Chrome i NFC; opcjonalnie laptop koła do BadUSB.
- [ ] Karta koła zapisana w `#drzwi` na telefonie prowadzącego; próba oryginału i kopii z Flippera (NFC → Read → Save → Emulate) — „DOSTĘP PRZYZNANY” i flaga.

## Próba generalna (dzień wcześniej lub rano)
- [ ] Pełna tura na czas z kilkoma osobami: założenie drużyny, dołączenie kodem, wszystkie cztery flagi, SIEM z PIN-em, wynik na `#ekran`.
- [ ] Rytm: 2 min wstępu, 4 stacje po ok. 9 min w jednej sali, 5 min na wynik i dyplomy — razem 45 min.
- [ ] Próba bez telefonu: „Wspólny komputer”, dołączenie kodem/pseudonimem, flaga, zakończenie sesji i zwolnione miejsce bez utraty wyniku.
- [ ] Próba pełnej drużyny + dodatkowy komputer: kod 8 znaków, osobna zgoda na urządzeniu członka, odświeżenie, zdalne odłączenie. Stanowiska bez kont organizatorów.
- [ ] Na komputerach sali odświeżona strona (Ctrl + F5); linki w labach otwierają `/#gra`, `/#skarbiec` i `/#siem` w nowej karcie.
- [ ] Sieć w sali działa na telefonach uczniów i komputerach; QR z plakatu i z `#ekran` otwiera grę.
- [ ] Stacja 4 przećwiczona: kopia karty, przyłożenie do telefonu prowadzącego, flaga na ekranie.

## W dniu wydarzenia, przy każdej klasie
- [ ] Wstęp dla klasy (2 min) według [STACJE.md](STACJE.md#wstęp-dla-klasy--co-powiedzieć-ok-2-minuty): każdy dołącza na swoim telefonie, komputer parujemy jako dodatkowy, bez telefonu „Wspólny komputer”.
- [ ] Przed wejściem: uczniowie skanują QR i zakładają drużyny (3–4 osoby). Bez telefonu terminal działa na wspólnym komputerze; dodatkowy komputer parujemy bez zajmowania miejsca.
- [ ] Drużyny przechodzą stacje w jednej sali; prowadzący pilnują czasu i od razu dają podpowiedzi.
- [ ] Na koniec tury: wynik szkoły na `#ekran`, dyplomy.
- [ ] Przed kolejną klasą: „Zakończ sesję na tym komputerze”, potwierdzenie, sprawdzone ostrzeżenia, zamknięte wszystkie karty stanowiska. Sam reset ćwiczenia nie wylogowuje terminala.
- [ ] W 10-minutowej przerwie: kontrola wylogowania stanowisk i usunięte kopie karty z Flippera. Ćwiczenia (`/#gra`, `/#skarbiec`, `/#siem`) resetują się same przy otwarciu i po 10 min bezczynności; ręczny reset tylko, gdy kolejna drużyna siada od razu.
- [ ] W `#admin` → „Sprawdź zaliczenia” (kolejne klasy mogą usłyszeć flagi od poprzednich).
- [ ] Etapu nie zmieniamy między klasami — ma zostać „Gra główna”.

## Bezpieczeństwo przez cały dzień
- [ ] Tylko sprzęt, karty i dane koła; żadnych prywatnych kart i urządzeń uczniów. BadUSB tylko na własnym laptopie koła.
- [ ] Na rzutniku tylko `#ekran`, nigdy panel `#admin` ani kody drużyn.
- [ ] Panel organizatora tylko na urządzeniach prowadzących, niedostępny uczniom.

## Po ostatniej klasie
- [ ] `#admin` → „Sprawdź zaliczenia”; oznaczone drużyny wyjaśnione z prowadzącymi.
- [ ] Etap „Wydarzenie zakończone” → `#ekran` pokazuje wyniki końcowe i podium szkół.
- [ ] Pobrany CSV z wynikami.
- [ ] Odebrane uprawnienia organizatorów, którzy nie powinni ich zachować; ustalony termin usunięcia danych.
