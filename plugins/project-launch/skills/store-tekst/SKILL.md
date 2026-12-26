---
name: store-tekst
description: "Piše ili dopunjava tekstove za Google Play stranicu (naziv, kratki i puni opis, \"šta je novo\") na svim jezicima aplikacije, poredi ih sa onim što je sada na Playu i provjerava dužine. Na Play šalje tek kad vlasnik odobri tekst. Za \"/store-tekst\", \"napiši šta je novo\", \"opis za Play\", \"prevedi listing\"."
argument-hint: "[sta-je-novo <verzija> | opis | prevod <jezik>]"
model: sonnet
---

# /store-tekst: tekstovi za Play stranicu

*Zašto:* tekst na Playu prodaje aplikaciju i ide na Googleov pregled. Tekst koji obećava nešto čega nema, ili predugačak prevod, vraća izmjenu i gubi dane.

Zahtjev: `$ARGUMENTS`

## Pravila
- Tvrdi samo ono što aplikacija stvarno radi: provjeri u kodu, `CHANGELOG.md` ili git logu za tu verziju. Bez imena konkurenata, bez „najbolji“, „#1“, bez zdravstvenih obećanja.
- Ako projekat ima pravila za store tekstove (npr. u `docs/play/LISTING.md`), ona važe prije ovih.
- Granice dužine: naziv 30, kratki opis 80, puni opis 4000, „šta je novo“ 500 znakova po jeziku. Provjera: `node ../../scripts/play.js duzine <fajl.json>` (od foldera ovog skilla), fajl `{ "<jezik>": { "title", "shortDescription", "fullDescription", "releaseNotes" } }`. Privremeni fajl drži van repoa ili ga obriši.
- Prevod nije doslovan: prirodno na tom jeziku, isti smisao i iste tvrdnje. Jezike uzmi iz `play.js listing` (šta je na Playu) i iz repoa.
- Tekst prvo ide u repo. Na Play (naziv, kratki i puni opis) šalje `node ../../scripts/play.js listing-posalji <fajl.json>`, tek kad vlasnik u ovom chatu odobri tačno te tekstove: prvo bez `--potvrdi` (Google provjeri, edit se obriše), pa sa `--potvrdi`. Izmjena listinga ide na Googleov pregled. „Šta je novo“ ide uz izdanje (`/plan-objave`), ne kroz listing.

## Koraci
1. `node ../../scripts/play.js listing` (od foldera ovog skilla): šta je sad na Playu po jeziku. Ako skripta javi da nema ključa, radi samo iz repoa i reci to.
2. Nađi gdje projekat drži tekstove (`docs/play/` ili sličan). Ako ih nema, napravi `docs/play/LISTING.md` sa sekcijom po jeziku.
3. Napiši ili dopuni tražene tekstove. Za „šta je novo“: 3–5 kratkih stavki koje korisnik primijeti, bez internih naziva i brojeva zadataka.
4. Provjeri dužine skriptom. Predugo skrati, ne odsijecaj usred riječi.
5. Pokaži razliku prema Playu: koji jezik i polje se mijenja, staro → novo (samo naziv i kratki opis cijeli; za puni opis samo izmijenjene rečenice).

## Kraj
Odgovor: koji tekstovi su upisani u repo, rezultat provjere dužina, i pitanje da li da ih pošalješ na Play (ili potvrda da su poslani).
