---
name: landing
description: "Provjera i dorada landing stranice aplikacije prije objave: pokvareni linkovi, Play linkovi sa UTM oznakom, brojanje klikova (GoatCounter), A/B oznake i procjena Netlify kredita. Objava ide kroz git. Za \"/landing\", \"provjeri landing\", \"dodaj UTM na Play dugme\", \"koliko imamo Netlify kredita\"."
argument-hint: "[provjera | utm <kampanja> | krediti]"
model: sonnet
---

# /landing: landing stranica spremna za objavu

*Zašto:* landing je ulaz za ljude sa letaka, grupa i mejlova. Pokvaren link ili Play dugme bez oznake znače da posjeta nikad ne postane instalacija, ili da se ne zna odakle je došla. Svaka objava na Netlifyu troši kredite, pa se objavljuje rijetko i provjereno.

Zahtjev: `$ARGUMENTS`

## Granice
- Mijenjaš samo fajlove landinga u repou. Objava je merge u glavnu granu, kao i do sada. Ako projekat traži odobrenje za izmjene landinga (npr. Pet Meds AGENTS.md, pravilo 13), pitaj vlasnika prije commita.
- Bez kolačića i bez novih skripti za praćenje. Brojanje je samo GoatCounter, koji projekat već koristi. Nov alat za praćenje traži ADR u projektu i izmjenu politike privatnosti.
- Tvrdnje na stranici moraju odgovarati Play stranici i aplikaciji. Tekstove uzmi iz `docs/play/` ili iz `/store-tekst`.

## Skripta
`node ../../scripts/landing.js <komanda>` (od foldera ovog skilla), pokreni iz korijena projekta:
- `provjera [folder]`: lokalni linkovi i slike, Play link vodi na pravi package (iz `.claude/launch.json`), UTM na Play linkovima, `data-event` na Play dugmadima, GoatCounter na stranicama, A/B oznake, ostaci `TODO-`. Izlaz 1 znači grešku i tada se ne objavljuje.
- `krediti`: procjena Netlify kredita ovog mjeseca (commitovi koji mijenjaju landing × 15, od 300). Tačan broj je u Netlifyju (Usage).

## UTM na Play linkovima
Play link sa oznakom izvora: `https://play.google.com/store/apps/details?id=<package>&referrer=utm_source%3Dlanding%26utm_campaign%3D<kampanja>`. U HTML-u napiši `&amp;` umjesto `&`. Play Console tada te instalacije prikaže pod „Tracked channels (UTM)“. Važi samo za posjete koje otvore Play aplikaciju (telefon). Klik na play.google.com u pregledniku na računaru se tu ne broji.
- `utm_source`: odakle je posjeta (landing, letak, grupa, mejl).
- `utm_campaign`: šta se mjeri (npr. `naslov-b`, `letak-vet-2027-01`). Kratko, malim slovima, bez razmaka.
- Za letak ili grupu bez landinga napravi direktan Play link sa svojim `utm_source`.

## Koraci
1. `landing.js krediti`. Ako ostaje manje od 4 objave, reci to vlasniku i spoji sve izmjene u jednu objavu.
2. `landing.js provjera`. Popravi greške, a upozorenja riješi ako su u obimu zahtjeva (npr. UTM).
3. Izmjene uradi na grani, provjeri ponovo i pokaži diff. Commit i merge idu po pravilima projekta.
4. Za A/B test na landingu koristi `/ab-test`.

## Kraj
Odgovor: rezultat provjere (greške i upozorenja), šta je izmijenjeno, procjena kredita i da li čeka vlasnikovo odobrenje za objavu.
