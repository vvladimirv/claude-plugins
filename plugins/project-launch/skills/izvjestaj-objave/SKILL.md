---
name: izvjestaj-objave
description: "Sedmični izvještaj objavljene aplikacije prema cilju projekta: verzije na Playu, nove recenzije i zvjezdice, šta fali za mjeru uspjeha i do kog datuma. Samo čita. Za \"/izvjestaj-objave\", \"kako ide aplikacija na Playu\", \"jesmo li blizu cilja\"."
argument-hint: "[broj dana, npr. 7]"
model: sonnet
---

# /izvjestaj-objave: gdje je aplikacija prema cilju

*Zašto:* cilj (npr. „100 preuzimanja u trećem mjesecu“) se zna tek na kraju roka. Sedmični pogled na isti način rano pokaže da li treba mijenjati kanal, tekst ili cijenu.

Period: `$ARGUMENTS` (prazno = 7 dana)

## Pravila
- Brojevi samo iz izvora: Play API (skripta), Play Console (vlasnik pošalje broj), GoatCounter ili drugi alat projekta. Uz svaki broj izvor i datum. Broj koji nemaš piše se „nema podatka“, ne procjenjuje se.
- Ova verzija plugina nema broj instalacija ni kupovina iz API-ja (servisni nalog nema prava za izvještaje i finansije). Te brojeve pitaj vlasnika ili ih označi kao „nema podatka“.

## Koraci
1. Cilj: nađi mjeru uspjeha u projektu (ADR o mjeri uspjeha, `docs/VIZIJA.md` → uspjeh, STATUS.md) i dan objave (dan 0). Ako cilja nema, reci to i predloži da se zapiše; ne izmišljaj ga.
2. `node ../../scripts/play.js trackovi` (od foldera ovog skilla): šta je u Productionu i na testu.
3. `node ../../scripts/play.js recenzije --dana <period> --json`: broj novih recenzija, prosjek zvjezdica, neodgovorene.
4. Ostali izvori koje projekat već koristi (npr. GoatCounter za landing): ako treba prijava ili token, pitaj vlasnika za broj.
5. Izvještaj (u odgovoru; u repo samo ako projekat to traži, npr. tabela u STATUS-u):
   - dan X od roka, datum kraja mjerenja;
   - tabela: pokazatelj · cilj · sada · izvor;
   - jedna preporuka za sljedeću sedmicu (npr. „odgovori na 2 recenzije“, „store listing eksperiment na prvi snimak“, „kanal X nije donio ništa 4 sedmice: prekini“).

## Kraj
Odgovor: jedna rečenica da li je aplikacija na putu do cilja, sa brojem i rokom, i preporuka.
