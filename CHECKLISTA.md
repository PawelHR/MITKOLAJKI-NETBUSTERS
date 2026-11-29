# Checklista organizacji wydarzenia

Tylko to, co trzeba zrobić przed wydarzeniem, w jego trakcie i po nim. Szczegóły stacji: [STACJE.md](STACJE.md), konfiguracja: [INSTRUKCJA.md](INSTRUKCJA.md).

## Kilka dni przed
- [ ] Ustalona kolejność i godziny czterech klas (45 min + 10 min przerwy między klasami).
- [ ] Zarezerwowane dwie sale z komputerami (Sala 1: stacje 1–2, Sala 2: stacje 3–4) oraz telewizor lub projektor na `/#ekran`.
- [ ] Prowadzący przydzieleni: Sala 1 — 2 osoby, Sala 2 — 2–3 osoby (SOC + pokaz stacji 4), koordynator.
- [ ] Konta organizatorów utworzone (UID w `admins`), każdy prowadzący raz zalogował się w `#admin`.
- [ ] W `#admin` → Ustawienia: nazwy **czterech** szkół, sale `Sala 1 | Sala 1 | Sala 2 | Sala 2`, wiadomość centrali.
- [ ] Termin gry (`mainEndsAt`) z **datą i godziną** po turze **ostatniej** klasy; etap „Gra główna”.
- [ ] Wydrukowane: plakaty z QR do gry, ulotki, rekwizyty stacji 2 (kalendarz, zdjęcie, karteczka, wydruk hasha), dyplomy uczestnictwa (`plakaty/dyplom.pdf`) z zapasem i podpisane.
- [ ] Sprzęt stacji 4: Flipper Zero, karta koła NTAG215, etui, Android z Chrome i NFC (np. telefon prowadzącego), rekwizyty biurka; opcjonalnie laptop koła do BadUSB.
- [ ] Karta koła zapisana w `#drzwi` na telefonie, który będzie czytnikiem; próba oryginału i kopii z Flippera.

## Próba generalna (dzień wcześniej lub rano)
- [ ] Pełna tura na czas z kilkoma osobami: założenie drużyny, dołączenie kodem, wszystkie cztery flagi, SIEM z PIN-em, wynik na `#ekran`.
- [ ] Na komputerach w Sali 1 otwarte i odświeżone (Ctrl + F5) `/#gra` i `/#skarbiec`; w Sali 2 `/#siem`.
- [ ] Sieć w salach działa na telefonach uczniów i komputerach; QR z plakatu otwiera grę.
- [ ] Stacja 4 przećwiczona jako wspólny pokaz na ok. 9 minut (kopia karty, każda drużyna przykłada ją do czytnika).

## W dniu wydarzenia, przy każdej klasie
- [ ] Przed wejściem: uczniowie skanują QR i zakładają drużyny (3–4 osoby, terminalem jest telefon ucznia).
- [ ] Po 20 minutach zamiana sal; prowadzący pilnują czasu i od razu dają podpowiedzi.
- [ ] Na koniec tury: wynik szkoły na `#ekran`, dyplomy.
- [ ] W 10-minutowej przerwie: reset każdego komputera (Sala 1 — reset w `/#gra` i `/#skarbiec`, Sala 2 — reset w `/#siem`), na komputerach nikt nie zostaje w drużynie; usunięte kopie karty z Flippera.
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
