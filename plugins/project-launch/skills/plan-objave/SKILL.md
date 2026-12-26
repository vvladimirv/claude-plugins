---
name: plan-objave
description: "Plan izdanja nove verzije Android aplikacije na Google Playu: stanje trackova sa Playa, šta je spremno u repou (AAB, \"šta je novo\", slike), lista koraka sa oznakom ko šta radi. Production rollout ostaje vlasniku. Za \"/plan-objave\", \"objavi novu verziju na Play\", \"šta treba za izdanje\", i za prvo podešavanje Play ključa."
argument-hint: "[verzija, npr. 1.5.1]"
model: sonnet
---

# /plan-objave: šta treba da nova verzija stigne na Play

*Zašto:* izdanje ima dvadesetak sitnih koraka u Play Consoleu i repou, a jedan zaboravljen (stari „šta je novo“, pogrešan versionCode, prevod bez teksta) košta dan Googleovog pregleda. Ovaj skill skupi stanje sa Playa i iz repoa u jednu listu.

Verzija: `$ARGUMENTS`

## Granice (ADR 0002 u claude-plugins)
- Play API se ovdje **samo čita**. Skripta odbija svako pisanje prije nego što ode na mrežu.
- **Production ne dira ni skripta ni servisni nalog.** Release u Production unaprijedi i rollout pokrene vlasnik u Play Consoleu.
- Ključ servisnog naloga se ne otvara, ne ispisuje i ne kopira. Skripta ga čita sama.

## Skripta
`node <ovaj plugin>/scripts/play.js <komanda>` (od foldera ovog skilla: `../../scripts/play.js`). Komande: `trackovi`, `listing`, `recenzije`, `duzine <fajl.json>`; `--json` za mašinski izlaz.

## Prvo podešavanje (samo ako skripta javi „nema package“ ili „nema ključa“)
1. U projektu napravi `.claude/launch.json`: `{ "package": "<applicationId iz Gradle fajla>" }` i commituj ga (nije tajna).
2. Ključ: pitaj vlasnika za putanju JSON ključa servisnog naloga (van repoa, npr. `D:\claud-lanch\...json`). Upiši je u `~/.claude/project-launch.json`: `{ "kljucevi": { "<package>": "<putanja>" } }`. Ako ključ ne postoji, uputi vlasnika na „Faza 0: servisni nalog“ u planu (https://claude.ai/artifact/BTfzejjPH1YdkAGChBkwif) i stani.
3. Ako je ključ unutar git repoa, skripta ga odbija: traži od vlasnika da ga premjesti, ne zaobilazi provjeru.

## Koraci
1. `play.js trackovi`: koja verzija je na kojem tracku (production, beta, alpha, internal, zatvoreni trackovi sa imenom) i najveći versionCode.
2. Repo: verzija u build fajlu (npr. `pubspec.yaml`, `build.gradle`), postoji li AAB za nju, je li versionCode veći od najvećeg na Playu. Iz `STATUS.md` pročitaj šta čeka provjeru na telefonu.
3. Tekstovi: gdje projekat drži store tekstove i „šta je novo“ (npr. `docs/play/LISTING.md`). Za svaki jezik iz `play.js listing` provjeri da „šta je novo“ za ovu verziju postoji. Dužine provjeri sa `play.js duzine` (granice: naziv 30, kratki opis 80, puni opis 4000, „šta je novo“ 500 znakova). Ako fali tekst: `/store-tekst`.
4. Napiši listu koraka, svaki sa oznakom **[TI]** (vlasnik) ili **[AGENT]**:
   - [AGENT] build AAB-a, provjera versionCodea, tekstovi;
   - [TI] provjera na telefonu (lista iz STATUS-a);
   - [TI] upload na test track (u fazi 2 plugina to radi skripta);
   - [TI] Play Console → Production → unaprijedi release → postupni rollout (prijedlog: 20 %, pa 50 % i 100 % ako za 2–3 dana nema novih padova ni loših recenzija);
   - [AGENT] poslije objave: `/izvjestaj-objave` i `/recenzije` za sedmicu dana.
5. Plan upiši u STATUS.md projekta (sekcija Sljedeće), ne u poseban fajl, osim ako projekat već ima uputstvo za objavu (npr. `docs/OBJAVA-KORAK-PO-KORAK.md`): tada dopuni njega.

## Kraj
Odgovor: jedna rečenica šta je na Playu, šta fali za ovu verziju, i prvi korak sa oznakom ko ga radi.
