---
name: ab-test
description: "Plan, postavka i ocjena A/B testa za aplikaciju: landing bez kolačića (dvije varijante, GoatCounter) ili eksperiment na Play stranici (store listing experiment, ručno u Play Consoleu). Računa potreban broj posjeta prije starta i kaže kad test nema smisla. Za \"/ab-test\", \"testiraj naslov\", \"koja slika bolje prodaje\", \"rezultat testa\"."
argument-hint: "[plan <šta> | landing <ime> | play | rezultat <ime>]"
model: sonnet
---

# /ab-test: jedna promjena, unaprijed zapisan cilj, presuda iz brojeva

*Zašto:* bez dovoljno posjeta A/B test samo bira slučajnog pobjednika. Bez cilja zapisanog prije starta, svaki rezultat izgleda kao uspjeh. Zato prvo računica, pa test.

Zahtjev: `$ARGUMENTS`

## Gdje se testira
| Mjesto | Mjeri | Kako |
|---|---|---|
| Play stranica (store listing experiment) | instalacije | Play Console → Grow users → Store listing experiments. API to ne podržava: plugin pripremi varijante, vlasnik ga pokrene. Varijante: ikona, slike, video, kratki i puni opis po jeziku. |
| Landing | klik na Play dugme po posjeti | šablon `../../templates/ab-varijanta.html` (od foldera ovog skilla): varijanta se bira na svakom učitavanju, bez kolačića i bez spremanja na uređaj, pa ne treba pristanak. |
| U aplikaciji | — | Ne radi se ako aplikacija obećava „bez analitike“. Za to treba posebna odluka (ADR) u projektu. |

Netlify split testing (po granama) postavlja kolačić `nf_ab`. Da li taj kolačić u EU traži pristanak nije jasno: izvori se ne slažu. Zato ga ne koristi bez vlasnikove odluke, zapisane u ADR-u projekta.

## Pravila
- Jedan test u isto vrijeme na jednom mjestu. Jedna promjena po testu (naslov, ili slika, ili dugme).
- Prije starta zapiši: hipotezu, metriku, sadašnju stopu, očekivanu razliku, potreban broj posjeta, krajnji datum. Test se ne prekida ranije zato što „izgleda dobro“.
- Računica: `node ../../scripts/ab.js velicina --osnova <stopa> --razlika <%> --dnevno <posjeta>`. Ako izađe preko 60 dana, reci da test nema smisla. Predloži veću promjenu ili prvo dovođenje prometa.
- Ocjena: `node ../../scripts/ab.js rezultat --a posjete:klikovi --b posjete:klikovi`. Pobjednik je samo ako je razlika stvarna (p < 0,05) i ako je planirani broj posjeta dostignut.

## Koraci
1. **Plan**: zapis u `docs/marketing/ab-<ime>.md` u projektu (hipoteza, metrika, brojevi, datum). Sadašnju stopu uzmi iz GoatCountera (vlasnik je čita, ili API token kad postoji) ili iz Play Consolea (konverzija stranice).
2. **Landing**: na `<html>` dodaj `data-ab-test="<ime>"`, ubaci šablon u `<head>`, a dva elementa označi sa `data-ab="a"` i `data-ab="b"`. Postojeći `data-event` klikovi same dobiju oznaku `-<ime>-a` ili `-<ime>-b`, a posjeta varijante ide kao događaj `ab-view-<ime>-<v>`. Provjeri sa `?ab=a` i `?ab=b`, pa pokreni `/landing provjera`. Objava ide po pravilima projekta (Netlify krediti).
3. **Play**: u `docs/play/` pripremi tekst varijante po jeziku (dužine provjeri sa `play.js duzine`) ili spisak slika. Vlasniku daj korake: Store listing experiments → Create experiment → default listing, jedna varijanta, 50 %, metrika „Retained first-time installers“. Datum starta upiši u plan.
4. **Rezultat**: brojke upiši u plan, pokreni `ab.js rezultat` i zapiši presudu. Pobjednika na landingu ugradi i ukloni šablon. Na Playu pobjednika primjenjuje vlasnik.

## Kraj
Odgovor: plan u jednoj rečenici (šta, metrika, koliko posjeta, do kada), ili presuda sa brojevima, i ko radi sljedeći korak.
