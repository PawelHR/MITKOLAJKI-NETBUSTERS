# Checklista organizacji wydarzenia

Tylko to, co trzeba zrobić przed wydarzeniem, w jego trakcie i po nim. Szczegóły stacji: [STACJE.md](STACJE.md), konfiguracja: [INSTRUKCJA.md](INSTRUKCJA.md).

## Kilka dni przed
- [ ] Ustalona kolejność i godziny czterech klas (45 min + 10 min przerwy między klasami).
- [ ] Zarezerwowane dwie sale z komputerami (Sala 1: stacje 1–2, Sala 2: stacje 3–4) oraz telewizor lub projektor na `/#ekran`.
- [ ] Prowadzący przydzieleni: Sala 1 — 2 osoby, Sala 2 — 2–3 osoby (SOC + pokaz stacji 4), koordynator.
- [ ] Konta organizatorów utworzone (UID w `admins`), każdy prowadzący raz zalogował się w `#admin`.
- [ ] W `#admin` → Ustawienia: nazwy **czterech** szkół, sale `Sala 1 | Sala 1 | Sala 2 | Sala 2`, wiadomość centrali.
- [ ] Termin gry (`mainEndsAt`) z **datą i godziną** po turze **ostatniej** klasy; etap „Gra główna”.
- [ ] Wydrukowane: plakaty z QR do gry, ulotki, dyplomy uczestnictwa (`plakaty/dyplom.pdf`) z zapasem i podpisane. Skarbiec działa bez podpowiedzi rozłożonych po sali.
- [ ] Sprzęt stacji 4: dwa Flippery Zero (kopiowanie i „czytnik” prowadzącego), jedna karta koła RFID 125 kHz, kartka z jej numerem; opcjonalnie laptop koła do BadUSB.
- [ ] Próba: kopia karty Flipperem (125 kHz RFID → Read → Save → Emulate) i odczyt emulacji drugim Flipperem — numery zgodne. Prowadzący zna flagę labu 4 i podaje ją słownie.

## Próba generalna (dzień wcześniej lub rano)
- [ ] Pełna tura na czas z kilkoma osobami: założenie drużyny, dołączenie kodem, wszystkie cztery flagi, SIEM z PIN-em, wynik na `#ekran`.
- [ ] Rytm: 1 min wstępu + 2 × 9 min stacji + 1 min podsumowania w każdej sali; zmiana sal 3 min, zakończenie 2 min — razem 45 min.
- [ ] Próba bez telefonu: „Wspólny komputer”, dołączenie kodem/pseudonimem, flaga, zakończenie sesji i zwolnione miejsce bez utraty wyniku.
- [ ] Próba pełnej drużyny + dodatkowy komputer: kod 8 znaków, osobna zgoda na urządzeniu członka, odświeżenie, zdalne odłączenie. Stanowiska bez kont organizatorów.
- [ ] Na komputerach w Sali 1 otwarte i odświeżone (Ctrl + F5) `/#gra` i `/#skarbiec`; w Sali 2 `/#siem`.
- [ ] Sieć w salach działa na telefonach uczniów i komputerach; QR z plakatu otwiera grę.
- [ ] Stacja 4 przećwiczona jako wspólny pokaz na ok. 9 minut (kopia karty, każda drużyna przykłada ją do czytnika).

## W dniu wydarzenia, przy każdej klasie
- [ ] Przed wejściem: uczniowie skanują QR i zakładają drużyny (3–4 osoby). Bez telefonu terminal działa na wspólnym komputerze; dodatkowy komputer parujemy bez zajmowania miejsca.
- [ ] Po 20 minutach zamiana sal; prowadzący pilnują czasu i od razu dają podpowiedzi.
- [ ] Na koniec tury: wynik szkoły na `#ekran`, dyplomy.
- [ ] Przed zmianą sal i przed kolejną klasą: „Zakończ sesję na tym komputerze”, potwierdzenie, sprawdzone ostrzeżenia, zamknięte wszystkie karty stanowiska. Sam reset ćwiczenia nie wylogowuje terminala.
- [ ] W 10-minutowej przerwie: osobno reset ćwiczeń (Sala 1 — `/#gra` i `/#skarbiec`, Sala 2 — `/#siem`), kontrola wylogowania stanowisk, usunięte kopie karty z Flippera.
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
