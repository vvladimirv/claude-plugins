# Analiza svih alata (2026-11-29, T8)

Pregled pluginova `moji-pluginsi`, ličnog sloja `claude-licno` i alata u projektima. Ništa nije
mijenjano; svaka izmjena ide tek uz „da“ vlasnika.

**Kako je mjereno**
- Upotreba: zapisi razgovora na T8 (`~/.claude/projects`, od 2026-11-05), tragovi u projektima
  (`docs/`, tagovi, git log). Drugi računar i cloud se odavde ne vide, pa „ne koristi se“ znači
  „nema traga na T8“.
- Brzina: `~/.claude/pravila.log` (254 linije, upisuje samo hook sporiji od 200 ms).
- Testovi: `npm test` u `claude-plugins`: **221 prošlo, 0 palo, 2 preskočena** (3 min).
- Veličina konteksta: hookovi pokrenuti ručno na `mjerenje`, `lazni-trag`, `claude-plugins`.

## Najvažnije u tri rečenice
1. Alati rade i testovi su zeleni, ali se od 33 komande stvarno koriste samo četiri:
   `/kraj-sesije` (oko 150 puta), `/grane` (17), `/preuzmi-lock` (13) i `/pomocna` (3).
2. Najveći trošak je na startu sesije: STATUS ulazi skraćen na 30 **linija**, ali linije su
   duge, pa u `lazni-trag` ulazi ~6,7 KB (~2.000 tokena). Uz svaki alat guard troši oko pola
   sekunde, najviše zbog pravila sinhronizacije.
3. Postoje tri stare kopije koje zastarijevaju: skillovi u Krojnoj listi (lokalno verzija 0.4),
   zapisi o instalaciji za obrisan worktree Oblaka i dijelovi za Codex, koji se više ne koristi.

## Usput: zašto `claude plugin list` ispisuje plugin tri puta
**Nije dupla instalacija.** U `~/.claude/plugins/installed_plugins.json` guard, kickstart i
memory imaju po tri zapisa: jedan za korisnika i dva za projekat, oba za Oblak-ideja:
- `C:\dev\Oblak-ideja`: iste verzije (0.13.0, 0.7.5, 0.10.1), jer Oblakov `.claude/settings.json`
  uključuje ove pluginove (za cloud).
- `C:\dev\Oblak-ideja\.claude\worktrees\spajanje-v12-b96127`: **taj folder više ne postoji**,
  a zapis drži stare verzije (guard 0.11.0, memory 0.8.0, kickstart 0.7.0).

Ispis zbunjuje jer kod svakog zapisa piše isti „Read from“ (izvorni folder), a ne verziju iz
zapisa. Učitava se jednom. Popravka: obrisati zapis za nepostojeći worktree (vidi listu, stavka 6).
Usput: u kešu pluginova je 32 stare verzije (7,5 MB); nije hitno.

## Tabela

Trud: **mali** = do sat vremena · **srednji** = pola dana · **veći** = dan ili više.

### Pluginovi

| Alat | Stanje | Problem | Prijedlog | Korist | Trud |
|---|---|---|---|---|---|
| **project-memory** start sesije (STATUS + 10 commitova) | radi na svakom startu | Pravilo „≤ 30 linija“ ne ograničava veličinu: u `lazni-trag` jedna stavka „Sljedeće“ ima ~1.500 znakova, ukupno 6,7 KB. Plus blokovi „Pomoćne sesije“ i „Vođenje korisnika“ na svakom startu. | Ograničiti i po broju znakova (npr. 2.500); preduga stavka se skrati uz „…“. „Vođenje korisnika“ već piše u GLOBALNO.md (nije programer, objasni pojam): ostaviti samo liniju `➡️ Sljedeće`. | ~1.000–1.500 tokena manje na svakom startu u velikim projektima | mali |
| **project-memory** `session-size` (upozorenje o veličini razgovora) | radi | Nema: broji stvarnu potrošnju iz zapisa razgovora (provjereno u kodu). Ranija sumnja je bila pogrešna. | Ništa. | — | — |
| **project-guard** sinhronizacija (`sync`) | radi, najsporiji dio | Kriv za 110 od 140 sporih zapisa u `pravila.log`; srednje 229 ms, najviše 1,9 s. Pokreće se za skoro svaku Bash/PowerShell komandu jer većinu tretira kao pisanje. Pozadinski `git fetch` na Windowsu sam košta 150–300 ms. | Pokrenuti provjeru najviše jednom u minuti po projektu (zapamćen rezultat), a pozadinski fetch pustiti tek kad je prošlo 10 min i kad komanda zaista piše. | oko pola sekunde manje na većini komandi | srednji |
| **project-guard** brava (`lock`) | radi | 17 sporih zapisa, do 0,9 s (na Edit/Write). | Isto kao gore: kratko pamćenje rezultata unutar iste sesije. | brže izmjene fajlova | mali |
| **project-guard** „već urađeno“ (`duplicate`) | novo (0.13.0), radi | 4 spora zapisa, do 0,35 s po poruci; granica je 200 ms. Na ovoj sesiji javio se i van projekta i kad posao nije bio isti. | Pratiti sedmicu; ako ostane > 200 ms, keširati indeks kao `duplicate-warm`. | brži odgovor na svaku poruku | mali |
| **project-guard** poruka „van projekta“ | radi | Dvije poruke su namjerne: jedna na startu, druga jednom uz prvi zahtjev za izmjenu (ima svoj test). | Ništa. | — | — |
| **project-guard** sinhronizacija u drugom worktreeu | greška, nađena usput | Commit u `C:\tmp\analiza-alata` (komanda `cd … && git commit` iz sesije otvorene drugdje) sljedeća izmjena je prijavila kao „neko drugi je commitovao“. Ponovilo se i drugi put (ista vrsta komande), pa je greška potvrđena; uzrok nije nađen. | Ponoviti slučaj u testu i popraviti. | manje lažnih zaustavljanja | mali |
| **project-guard** dijelovi za Codex (`portable.js`, `runtime-status.js`, `/codex-worktree`) | održava se, ne koristi | SISTEM.md: „Codex se više ne koristi“. Kod i skill ostaju, testovi ih čuvaju, a `/codex-worktree` je opis u listi skillova u svakoj sesiji. | Odluka o Codexu je već na listi u STATUS-u (stavka 3). Prijedlog za odluku: ukloniti `/codex-worktree` i Codex grane u guardu (`/grane` radi isti posao), samo uz izričito „da“ i pojedinačnu listu. | jednostavniji guard, manje testova | srednji |
| **project-guard** ostali hookovi (tajne, kapija, limit fajlova, obim, zavisnosti, Godot, cloud) | rade, nema grešaka | Nema. Dvije greške u logu (`SyntaxError` 29.11. u 20:18) potiču iz test-worktreea i ručnog pokretanja s neispravnim JSON-om, ne iz stvarne sesije. | Ništa. | — | — |
| `/kraj-sesije` | **glavni alat**, oko 150 poziva | Najduži skill (16 KB), radi na sonnetu. | Ostaviti; kad se dalje mijenja, ne dodavati nove korake nego skraćivati. | — | — |
| `/grane`, `/preuzmi-lock`, `/pomocna` | koriste se (17, 13, 3) | Nema. | Ništa. | — | — |
| `/gdje-smo` | nov (29.11.), jedno pokretanje | Prerano za ocjenu. | Pogledati upotrebu za 2 sedmice. | — | — |
| `/zdravlje`, `/kickstart`, `/adr`, `/ideja`, `/novi-projekat`, `/pomoc` | rijetko (1–2) | Nema. | Ništa. | — | — |
| `/stanje`, `/vrati`, `/napredak`, `/objavi`, `/izdanje`, `/docs-audit`, `/pregled-izmjene`, `/nova-funkcija`, `/ui-izmjena`, `/poslovna-pravila`, `/pravila-pauza`, `/pravilo-u-hook`, `/provjera` | **nema traga na T8** | Postoje, dokumentovani, ali se ne pozivaju. `/stanje` radi isto što i korak u `/kraj-sesije`. | **Ne brisati i ne spajati zbog nekorištenja.** Lakše pronaći: situacija „kad se desi X → komanda“ u PODSJETNIKU („Tok rada“), prijedlog u `/kraj-sesije` kad situacija odgovara (npr. `/izdanje` kad je milestone gotov) i dugme na Radnom stolu. | alati se koriste kad trebaju | mali do srednji |
| **project-quality**: `/dubinska-provjera`, `/provjera-izgleda`, `/mockup-izgleda`, `/balans` | nema traga poziva | `docs/provjere` postoji samo u `pet-meds-reminder` (1 fajl). `lazni-trag` ima 37 `docs/bot-*.txt`, ali ih pravi vlastiti bot, ne `/balans`. STATUS već traži „prvu stvarnu probu na Sole-KP“. | Uraditi tu prvu probu kad `/kraj-sesije` ili `/izdanje` predloži provjeru (već ugrađeno u 0.13.0). | provjere stvarno počnu da se koriste | mali |
| **project-market**: `/trziste`, `/isplativost` | nema traga | Nijedan projekat nema `docs/TRZISTE.md`; Oblak ima svoje skillove za isto (`istrazi`, `ocijeni`). | Odlučiti ko je vlasnik istraživanja tržišta: Oblak (SISTEM: „šta vrijedi praviti“) ili ovaj plugin. Jedan od dva skupa ide u pozadinu. | jedno mjesto za tržište | mali (odluka) |
| **project-kickstart** agenti `arhitekta`, `ux-recenzent` + istoimeni skillovi | agent `arhitekta` 2 puta | Isti posao dva puta: agent (37 linija) i skill (45–49 linija) sa skoro istim tekstom; oba ulaze u listu opisa. | Skillovi su Codex kopije agenata (čuva ih `test/skill-sync.test.js`). Ide uz odluku o Codexu, samo uz izričito „da“. | manje duplikata koji se razilaze | mali |
| **radni-stol** | instaliran 28.11. | `/radni-stol` 4 poziva; ostalo prerano. | Ništa za sada. | — | — |
| **Opisi skillova** (svih 35) | uvijek u kontekstu | ~6.900 znakova (~2.000 tokena) u svakoj sesiji, i van projekta. | Manje komandi (gornje stavke) samo po sebi smanjuje ovo. | ~300–600 tokena manje | dolazi uz ostalo |
| **Stare grane** u `claude-plugins` | 38 grana na GitHubu, 0 otvorenih PR-ova | Sve su gotove ili napuštene; spajanje „squash“ ih ne briše. Isto je STATUS stavka 6. | Na GitHubu uključiti *Automatically delete head branches* (vlasnik, 1 klik), pa `/grane pocisti`. | lakše snalaženje u `/grane` | mali |
| **PODSJETNIK.md** | dosljedan | Svih 33 skilla je u njemu; nema komande koja ne postoji (osim namjerno navedenih ugrađenih, npr. `/code-review`). | Ništa. | — | — |

### Lični sloj (`claude-licno`)

| Alat | Stanje | Problem | Prijedlog | Korist | Trud |
|---|---|---|---|---|---|
| GLOBALNO.md (71 linija) + `racunari/T8` (62) | u svakoj sesiji (~8 KB) | U granici. Dio „nije programer, objasni pojam“ ponavlja i hook memorije (vidi gore). | Ostaviti ovdje, ukloniti iz hooka. | — | mali |
| SISTEM.md (148 linija) | čita se na zahtjev | Dobro vođen. Piše „Codex se više ne koristi“, a guard ga i dalje podržava. | Uskladiti kad se odluči o Codexu. | — | — |
| projekti.md | čita `/gdje-smo` | Kolona „Stanje“ zastarjela za 4 projekta (`/gdje-smo` 29.11.: claude-plugins, mjerenje, Krojna, OA). `/kraj-sesije` od 0.10.1 sad sam osvježava red. | Ništa novo; jednom osvježiti ta 4 reda uz „da“. | tačan pregled | mali |
| znanje/INDEX.md, katalog-alata.md | dobro | Katalog kaže da su KL kopije „0.4.x, zastarjelo“: na GitHubu (master) su već 0.7.2 / 0.9.0 / 0.12.1, a lokalna grana je i dalje na 0.4 (vidi dolje). | Ispraviti red kataloga poslije stavke o KL. | — | mali |
| Auto memorija (MEMORY.md) | 8 kartica | U redu. | — | — | — |

### Alati u projektima (iz kataloga)

| Alat | Stanje | Problem | Prijedlog | Korist | Trud |
|---|---|---|---|---|---|
| **Krojna lista** `.claude/skills` i `agents` (kopije pluginova za cloud) | lokalno **zastarjelo** | Lokalna grana `claude/migracije-osteceni-fajl` je 596 commitova iza `origin/master` i drži kopije 0.4.x. Hookovi su zaštićeni (`cloud-only.cjs` ih lokalno preskače), ali **skillovi nisu**: lokalno se vide dvije `/kraj-sesije`, dvije `/kickstart` itd., stara i nova. Claude može uzeti staru. Uz to `cloud-only.cjs` pokreće Node uz svaku komandu samo da odmah izađe. | 1) Lokalni klon prebaciti na svjež master (posao u KL). 2) U pluginovima ili u KL dogovoriti da kopije za cloud ne ulaze u `.claude/skills` lokalno (npr. drugi folder koji cloud setup kopira). | nema miješanja starih i novih uputstava | srednji |
| Oblak `dizajner-igara` + kopija u pet-meds + vlastiti u lazni-trag | koristi se (2) | Katalog to već pravilno vodi (izvor, razlog kopije, okidač „treći projekat“). | Ništa. | — | — |
| Oblak `istrazi`, `ocijeni`, `trazi-ideje` | nema traga na T8 | Preklapa se s `/trziste`, `/isplativost` (vidi gore). | Ista odluka kao kod project-market. | — | — |
| Sole-KP `cuvar-dokumentacije`, `sole-kp-layout-check`, `sole-kp-reviewer` | nema traga (projekat parkiran) | `cuvar-dokumentacije` i `/docs-audit` rade sličan posao; katalog kaže da se ne spajaju. | Ništa dok je projekat parkiran. | — | — |
| inhome `cuvar-dokumentacije`, `cuvar-pravila`, `dnevnik`, `tester` | rijetko (po 1) | Isto ime `cuvar-dokumentacije` kao u Sole-KP, različit sadržaj. | Ništa (projektno specifično). | — | — |
| KL `popravka-krojne`, `pravilo-struke` | nema traga na T8 | Možda se koriste u cloudu (ne vidi se odavde). | Ništa. | — | — |
| Lab `kampanja` + leće (`lens-*`, `verifier`) | 1 pokretanje | Nije pokretano u ovoj analizi (košta). Pravilo „procjena troška pa da“ je na tri mjesta: GLOBALNO, SISTEM, katalog. | Ostaviti samo u GLOBALNO; ostala dva neka upućuju na njega. | jedno pravilo umjesto tri | mali |

## Šta fali za cilj „Claude vodi računa i predlaže u pravom trenutku“
- **Prijedlog provjera već postoji** (`/kraj-sesije`, `/izdanje`), ali nijedna provjera još nije
  stvarno pokrenuta. Prvi korak nije nov alat nego jedna stvarna proba (stavka 5).
- **Skretanje s teme i suvišan posao**: čuvar obima i „već urađeno“ postoje. Fali samo mjera
  koliko često pogode; za to je dovoljno pogledati sedmicu razgovora, bez novog alata.
- **Sitne komande koje niko ne kuca** (`/stanje`, `/napredak`…) ne pomažu cilju ako ih Claude ne
  ponudi sam. Bolje manje komandi koje Claude zaista nudi nego mnogo koje stoje.

## Šta je urađeno poslije analize (vlasnik: „ispravi sve“, 29.11.)
- Stavka 1: memory 0.10.2. Preduge linije u „Sljedeće“ i „Blokerima“ se skrate, a STATUS u kontekstu
  ima najviše ~3.000 znakova. Start sesije u `lazni-trag` pao je sa 6,7 KB na 4,5 KB. „Vođenje
  korisnika“ je skraćeno na jednu rečenicu; pola rečenice „nije programer“ ostaje zbog cloud sesija,
  koje nemaju GLOBALNO.md.
- Stavka 2: guard 0.13.1. Poslije vlastitog commita sync više ne pokreće git (0,4–0,7 s na T8), a
  brava čita `info/exclude` iz fajlova, bez gita. Pozadinski fetch ostaje, jer košta samo ~13 ms.
- Stavke 6 i 7 i lični sloj: vidi PR i commit u `claude-licno`.
- Ništa nije obrisano. Stavke 4 i 8 (Codex, skillovi `arhitekta` i `ux-recenzent`, koji su Codex
  kopije agenata) čekaju izričito „da“ vlasnika s pojedinačnom listom. Stavka 3 (Krojna lista) je
  zaseban posao u tom projektu.
- Stavke 5 i 9 nisu popravke: 5 se dešava pri sljedećem `/kraj-sesije`, a 9 je odluka vlasnika.

**Pravilo vlasnika (29.11.):** nijedan alat se ne briše i ne spaja zato što se nije koristio;
„možda nisam znao kada i kako da ga koristim“. Za takve alate prijedlog je da se lakše pronađu i
ponude u pravom trenutku. Brisanje ili spajanje samo uz izričito „da“, s pojedinačnom listom.

## Prioritetna lista (najveća korist, najmanje truda)

1. **Ograničiti STATUS na startu i po znakovima** (memory hook) i izbaciti blok „Vođenje
   korisnika“ koji ponavlja GLOBALNO. ~1.000–1.500 tokena manje po sesiji. *Mali trud.*
2. **Ubrzati `sync` i `lock` u guardu** kratkim pamćenjem rezultata (najviše jednom u minuti po
   projektu). Oko pola sekunde manje na većini komandi. *Srednji trud.*
3. **Krojna lista: lokalni klon na svjež master**, pa dogovor da kopije za cloud ne budu lokalno
   vidljive kao skillovi. Nema više dvije `/kraj-sesije`. *Srednji trud, posao u KL.*
4. **Odluka o Codexu** (već STATUS stavka 3): ukloniti `/codex-worktree` i Codex grane u guardu,
   samo uz izričito „da“ i pojedinačnu listu. *Mali trud za odluku, srednji za izmjenu.*
5. **Prva stvarna provjera** (`/dubinska-provjera` ili `/provjera-izgleda` na jednom projektu)
   kad je `/kraj-sesije` sljedeći put predloži, da se vidi da li quality alati vrijede. *Mali trud.*
6. **Obrisati zapis za nepostojeći worktree Oblaka** iz `installed_plugins.json` (preko
   `claude plugin uninstall` sa scope `project` u tom putu, ili ručno uz backup). Ispis postaje
   jasan. *Mali trud.*
7. **Uključiti automatsko brisanje grana na GitHubu** i pokrenuti `/grane pocisti`
   (STATUS stavka 6). *Mali trud, jedan klik vlasnika.*
8. **Skillovi `arhitekta` i `ux-recenzent`**: idu uz odluku o Codexu, samo uz izričito „da“. *Mali trud.*
9. **Ko vodi istraživanje tržišta**: Oblak ili project-market. Oba skupa ostaju; odluka samo kaže
   koji Claude nudi prvi. *Mali trud (odluka).*
10. **Neiskorištene komande lakše pronaći, ne brisati**: u PODSJETNIKU („Tok rada“) svaka dobija
    situaciju „kad se desi X → komanda“, `/kraj-sesije` ponudi jednu kad situacija odgovara, a Radni
    stol dobija dugme. *Mali do srednji trud.*
