---
name: recenzije
description: "Čita nove recenzije aplikacije sa Google Playa i piše nacrte odgovora na jeziku recenzenta; nacrte vlasnik odobri, ništa se ne šalje. Grupiše prijavljene greške i prijedloge. Za \"/recenzije\", \"šta kažu korisnici\", \"odgovori na recenzije\"."
argument-hint: "[broj dana, npr. 7]"
model: sonnet
---

# /recenzije: šta korisnici pišu i nacrti odgovora

*Zašto:* brz i ljubazan odgovor na lošu recenziju često vrati zvjezdice, a prijavljena greška u recenziji je besplatan izvještaj testera. Odgovor je javan i nosi ime aplikacije, pa ga uvijek odobri vlasnik.

Period: `$ARGUMENTS` (prazno = 7 dana)

## Granice
- Skripta samo čita. U ovoj verziji plugina odgovori se **ne šalju**: vlasnik ih kopira u Play Console (Ratings and reviews). Slanje kroz API dolazi u fazi 2, i tada tek poslije vlasnikovog odobrenja svakog odgovora.
- API vraća samo recenzije sa tekstom i samo novije (otprilike zadnja sedmica). Starije recenzije i broj ocjena bez teksta vide se u Play Consoleu.
- Imena recenzenata i tekstovi recenzija ne idu u git ako je repo javan. Nacrti idu u `docs/marketing/` samo u privatnom repou; u javnom ih daj samo u odgovoru.

## Koraci
1. `node ../../scripts/play.js recenzije --dana <period> --json` (od foldera ovog skilla).
2. Za svaku recenziju bez odgovora napiši nacrt na jeziku recenzenta (polje `jezik`), najviše 350 znakova: zahvali se, odgovori na konkretnu stvar, za grešku reci šta je popravljeno ili da se gleda i pozovi na kontakt mejl iz projekta. Ne obećavaj datum ni funkciju koja nije u planu. Bez kopiranja istog teksta za sve.
3. Grupiši sadržaj: prijavljene greške (sa verzijom aplikacije), prijedlozi funkcija, pohvale. Greška koja se ponavlja ide u STATUS.md projekta kao zadatak; prijedlog van obima ide kroz `/ideja` ako postoji.
4. U privatnom repou sačuvaj `docs/marketing/recenzije-YYYY-MM-DD.md`: tabela datum · zvjezdice · jezik · verzija · sažetak · nacrt odgovora.

## Kraj
Odgovor: broj novih recenzija i prosjek zvjezdica u periodu, najvažnija prijavljena greška, i nacrti spremni za odobrenje.
