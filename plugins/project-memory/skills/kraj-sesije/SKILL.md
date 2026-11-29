---
name: kraj-sesije
description: "Kraj rada: testovi, STATUS.md, mali logični commitovi, push, pa nova sesija sa sljedećim zadatkom ili zatvaranje. Za \"/kraj-sesije\", \"završavamo\", \"snimi sve\"."
argument-hint: "[auto [bazna-grana]]"
model: sonnet
allowed-tools: [Read, Write, Edit, Bash, Glob, Grep, AskUserQuestion, ToolSearch, PushNotification, mcp__ccd_session__spawn_task, mcp__ccd_session_mgmt__archive_session, mcp__claude-code-remote__archive_session, mcp__claude-code-remote__get_session]
---

# /kraj-sesije: snimi save point

**Prvo, projekat bez kickstarta:** ako `STATUS.md` postoji, ovaj pasus preskoči i radi normalno. Ako ne postoji, a projekat ima fajl `.claude/bez-kickstarta`, ovu komandu ovdje ne izvršavaj i ništa ne pravi (ni `STATUS.md`, ni `CHANGELOG.md`, ni `docs/*`, ni `.claude/kickstart.json`). Reci korisniku da projekat ima svoj sistem dokumenata i da pravila rada nađe u `AGENTS.md`/`CLAUDE.md` projekta. Ako ta pravila kažu kako se ovaj posao ovdje radi, navedi to u jednoj rečenici. Zatim stani.

*Zašto:* necommitovan rad je rad bez save pointa. Ako sutra nešto krene po zlu, nema se na šta vratiti. Rad koji nije pushovan ne vidi ni druga sesija ni drugi računar. Svaka sesija završava čistim stanjem i zatvara se kad je posao gotov.

1. **Pregled:** `git status --short` i `git diff --stat`. Ako nema izmjena, preskoči na korak 6 (push, nova sesija i zatvaranje). Ako je grana iza GitHuba (`git status -sb` pokazuje `behind`), prvo `git pull --ff-only` (isto kao guard na startu: ništa se ne prepisuje). Ako ne prođe, jer i ovdje i na GitHubu ima novih commitova, stani i reci korisniku; spajanje (`git pull --rebase`) radi tek uz njegovo „da“.
2. **Sigurnost:** u izmjenama ne smije biti `.env`, `data/`, stvarnih podataka ni ključeva. Ako ih vidiš, stani i pitaj.
3. **Testovi:** pokreni brze testove (vidi **Brzi testovi** ispod). Ako testovi padnu, **ne commituj**. Pokaži sažetak greške i pitaj korisnika: popraviti sada ili commitovati kao WIP na posebnu granu.
4. **STATUS.md:** osvježi ga po pravilima iz `/stanje` (prepiši, ≤ 30 linija, samo sadašnjost). Ispod „Ažurirano“ prepiši (ne dodaj novu) liniju `**Zadnja sesija:** <ID> · <računar> · <površina> · grana <grana> · <YYYY-MM-DD>`; ona ulazi u 30 linija. ID je `${CLAUDE_SESSION_ID}`, grana `git branch --show-current`, a računar i površinu daje (isto u PowerShellu i bashu):
   ```bash
   node -e "const e=process.env;console.log((e.COMPUTERNAME||require('os').hostname())+' · '+(e.CLAUDE_CODE_REMOTE==='true'?'cloud':(e.CLAUDE_CODE_ENTRYPOINT||'nepoznato')))"
   ```
   Površina je `CLAUDE_CODE_ENTRYPOINT` (npr. `claude-desktop`, `cli`), u cloudu `cloud`. Lokalna sesija se nastavlja samo na računaru gdje je nastala (`claude --resume <ID>`), cloud sesija sa bilo kojeg (`claude --teleport <ID>`).
5. **Commitovi:** grupiši izmjene u logične cjeline (jedna cjelina = jedan commit). Poruke idu po Conventional Commits, opis na bosanskom, npr. `feat(budzet): unos troška`. STATUS.md ide u zadnji commit.
6. **Push:** ako repo ima `origin`, a grana ima commitove koji nisu na GitHubu: radnu granu (nije `main`/`master`) pushuj bez pitanja kad su testovi zeleni. Za glavnu granu važi pravilo projekta (`AGENTS.md`/`CLAUDE.md`); ako ga nema, pitaj i pushuj samo uz izričito "da".
6a. **Red projekta u `projekti.md`** (da spisak svih projekata ne zastari; vlasnik je to odobrio jednom za sve sesije, pa se ne pita): fajl je `<korijen projekata>/claude-licno/projekti.md` (korijen kao u koraku 7a). Nema fajla → preskoči bez riječi.
   - `git -C <claude-licno> pull --ff-only` (ne uspije → preskoči i reci jednom rečenicom).
   - Nađi red ovog projekta: kolona „GitHub repo“ je `vlasnik/ime` iz `git remote get-url origin`, inače kolona „Folder“ je ime foldera projekta (u worktreeu folder glavnog repoa). Nema reda → ne dodaji ga, nego u završnoj poruci jedna linija: „projekat nije u `projekti.md`; dodaj ga sa `/gdje-smo`“.
   - Novi tekst kolone **Stanje**: jedna kratka rečenica iz upravo osvježenog STATUS.md (faza ili milestone i šta čeka), sa datumom `(MM-DD)` na kraju. Ostale kolone ne mijenjaj; **Praćenje nikad**. Ako je tekst isti kao prije (bez datuma), ništa ne radi.
   - Zatim `git -C <claude-licno> add projekti.md`, commit `projekti: <folder> <YYYY-MM-DD>` i push. Ne uspije push → ostavi commit i reci jednom rečenicom.
7. **Završna poruka** (kratko): commitovi (hash + poruka), stanje testova, da li je pushovano i prva stavka iz "Sljedeće" za sutra. Ako sekcija „Grane" sa starta sesije kaže da ima gotovih grana, dodaj jednu liniju: „<N> grana je gotovo → `/grane pocisti`". Tu sekciju daje project-guard, pa je bez njega nema ni ove linije.
7a. **Lekcija za znanje** (jedno pitanje, pa dalje): lični repo znanja je `claude-licno` u korijenu projekata (prva linija iz `~/.claude/kickstart-korijeni.txt`, inače `C:dev`). Ako tog foldera nema, ovaj korak preskoči bez riječi.
   - Pitaj (AskUserQuestion): **"Ima li iz ove sesije opšta lekcija za `claude-licno/znanje/`?"** Ako vidiš kandidata (provjerena zamka ili lekcija koja važi i za druge projekte), navedi ga u pitanju jednom rečenicom. Opcije: "Ne" / "Da, zapiši".
   - Samo uz "Da": `git -C <claude-licno> pull --ff-only`, pa pogledaj `znanje/INDEX.md`. Ako kartica za tu temu već postoji, dopuni nju. Inače napravi `znanje/<tehnika|lekcije|istrazivanja>/<tema-kratko>.md`: zaglavlje između `---` linija sa poljima `tema`, `izvor` (projekat, commit ili datum sesije), `provjereno` (današnji datum), `vazi_do` (datum ili „dok se ne promijeni <alat/verzija>“) i `povjerljivo: ne`, pa 3–10 linija: šta je problem, šta radi, kako se provjerava. U `znanje/INDEX.md` dodaj red `putanja | tema | ključne riječi | provjereno` (fajla nema → napravi ga sa tim zaglavljem tabele). Zatim `git add`, commit `znanje: <tema>` i push u `claude-licno`.
   - Ne zapisuj lekciju koja ima lozinke, ključeve, lične podatke ili podatke klijenata, ni lekciju koja važi samo za ovaj projekat (ona ide u projekat: AGENTS.md, ADR ili STATUS).
7b. **Prijedlog komande** (samo ponuda: ništa ne pokreći, provjere su duge i neke koštaju). Pogledaj ovu sesiju (commitovi iz koraka 5, `git diff --stat` za njih i šta se dešavalo) i u završnu poruku (korak 7) dodaj **najviše jednu** liniju, „<šta se desilo> → `/komanda`“. Uzmi prvu situaciju odozgo koja važi:
   - nešto je radilo, a sada ne radi i nije popravljeno → `/vrati`;
   - dirani obračuni, novac, porezi, datumi ili rokovi → `/dubinska-provjera`;
   - mijenjani ekrani (css, html, komponente, `.tscn`), a najnoviji izvještaj izgleda u `docs/provjere/` je stariji od tih izmjena ili ga nema → `/provjera-izgleda`;
   - u igri mijenjane brojke (cijene, ciljevi, protivnici) → `/balans`;
   - u ovoj sesiji je završen milestone (`docs/BLUEPRINT.md`) → `/izdanje`;
   - mobilni projekat (`android/`, `ios/`, `pubspec.yaml`, `export_presets.cfg` sa Androidom) a sljedeći korak je izdanje ili objava → `/mobile-check`;
   - u `~/.claude/pravila.log` ima novih grešaka od početka sesije (linije sa današnjim datumom koje nisu `sporo/`) → `/zdravlje` (iz project-guard);
   - isto pravilo je u ovoj sesiji prekršeno ili ponovljeno drugi put → `/pravilo-u-hook` (iz project-guard);
   - dodana biblioteka ili donesena tehnička odluka bez zapisa u `docs/adr/` → `/adr`;
   - mijenjano ≥ 5 `.md` dokumenata, ili si vidio da dva dokumenta tvrde suprotno → `/docs-audit`.
   Ponudi samo komandu koja postoji u listi skillova ove sesije. Ništa ne važi → bez ove linije. Isti prijedlog kao u prošloj sesiji (vidi STATUS) ne ponavljaj, nego uzmi sljedeću situaciju.
8. **Nova sesija sa sljedećim zadatkom:** samo ako je sve prije uspjelo: testovi prošli, `git status` čist i push urađen (ili repo nema `origin`). Ako su testovi pali, commit nije uspio, push nije uspio ili ga je korisnik odbio, ili „Sljedeće" u STATUS.md nema nijednu stavku, ovaj korak preskoči i idi na korak 9.
   - Uzmi prvu stavku iz „Sljedeće" u STATUS.md (bez rednog broja). Za pitanje je skrati na jednu rečenicu, a u prompt ide cijela.
   - Model i effort za nju odredi po **Preporuka modela** ispod.
   - Pitaj (AskUserQuestion): **"Zatvaram ovu sesiju i pripremam novu sa zadatkom: <stavka>?"** sa opcijama "Da, nova sesija" (preporučeno, prva) / "Ne, samo završi".
   - **Da, nova sesija:**
     1. Ako alati nisu učitani, učitaj ih: ToolSearch `select:mcp__ccd_session__spawn_task,mcp__ccd_session_mgmt__archive_session,mcp__claude-code-remote__archive_session,mcp__claude-code-remote__get_session` (vidi **Alati sesije**).
     2. Ako postoji `mcp__ccd_session__spawn_task` (desktop aplikacija), pozovi ga: `title` je zadatak kao naredba (< 60 znakova), `tldr` jedna-dvije rečenice bez žargona i na kraju preporuka (npr. „Preporuka: Sonnet, effort srednji."), `cwd` je korijen projekta (`git rev-parse --show-toplevel`; ako je sesija u worktreeu, korijen glavnog repoa, tj. folder iznad `git rev-parse --path-format=absolute --git-common-dir`), ali samo ako shema alata ima `cwd` (vidi **Alati sesije**). `prompt` mora stajati sam za sebe. Prvi red: `Ako postoji komanda /grane, prvo pokreni /grane upisi --zadatak "<stavka u jednoj rečenici>" --model <opus|sonnet|haiku> --effort <low|medium|high>.` Zatim `Pročitaj STATUS.md i nastavi: <cijela stavka>`, pa bitan kontekst iz ove sesije (grana, zadnji commit, šta je urađeno, otvorena pitanja i odluke korisnika). Zadnji red: `Preporučen model: <Model>, effort <effort>. Ako ova sesija radi na drugom, reci korisniku da ga promijeni u meniju modela.` Bez tajni i ključeva.
     3. Tek kad je kartica napravljena, reci jednom rečenicom: „Kartica za novu sesiju je ispod, jedan klik je otvara." Zatim oslobodi bravu naredbom iz koraka 9 („Ne, ostavi otvorenu"), jer arhiviranje je ne oslobađa uvijek, pa arhiviraj ovu sesiju alatom za arhiviranje (vidi **Alati sesije**; razlog: "kraj-sesije: nova sesija pripremljena"). Ako alata za arhiviranje nema, reci korisniku da ovu sesiju zatvori sa `/exit`.
     4. Ako `spawn_task` ne postoji (terminal, druga okruženja) ili javi grešku, ne arhiviraj i ne prijavljuj grešku. Ispiši gotov prompt u bloku koda (isti tekst kao u tački 2) i reci: „Otvori novu sesiju u ovom folderu i zalijepi ovo. Ovu zatvori sa `/exit`."
   - **Ne, samo završi:** idi na korak 9, kao do sada.
9. **Zatvaranje sesije:** ako je `git status` čist (sve je commitovano), pitaj (AskUserQuestion): **"Posao je gotov. Da zatvorim ovu sesiju?"** sa opcijama "Da, zatvori" / "Ne, ostavi otvorenu".
   - **Da:** oslobodi bravu naredbom iz „Ne, ostavi otvorenu" (ispod), pa arhiviraj ovu sesiju alatom za arhiviranje sesija (vidi **Alati sesije**; razlog: "kraj-sesije: sve commitovano"). Sesija se kasnije može otvoriti iz liste arhiviranih. Razgovor tu završava, pa završna poruka (korak 7) mora biti prije toga.
   - Ako nijedan alat za arhiviranje nije dostupan (terminal), reci korisniku da sesiju zatvori sa `/exit`.
   - **Ne, ostavi otvorenu:** oslobodi bravu ove sesije, da druga sesija u istom folderu ne čeka do 20 min. Iz korijena projekta pokreni doslovno (briše bravu samo ako je ova sesija drži; sljedeće pisanje u ovoj sesiji uzima je opet):
     ```bash
     node -e "const fs=require('fs'),f='.agent-lock.json';try{const l=JSON.parse(fs.readFileSync(f,'utf8'));if(l.session_id==='${CLAUDE_SESSION_ID}'){fs.unlinkSync(f);console.log('brava oslobođena')}else{console.log('brava je tuđa, nije dirana')}}catch(e){console.log(e.code==='ENOENT'?'brave nema':'brava nije dirana: '+e.message)}"
     ```
   - Ako ima necommitovanog rada, ne nudi zatvaranje, nego reci šta je ostalo. Brava ostaje, jer štiti nesnimljene izmjene.

## Režim auto (pomoćna sesija)
Kad je prvi argument `auto` (`$ARGUMENTS`), ovo je pomoćna sesija iz `/pomocna`: radi u svom worktreeu i sama spaja svoj rad. Drugi argument je bazna grana (nema ga → `main`). Korisnik je push i spajanje odobrio unaprijed, ali **samo uz zelene testove**. Ništa ne pitaj; ako nešto ne ide, vidi **Ne ide**.

1. Koraci 1–3 kao gore (bez pulla; grana pomoćne sesije je samo njena, pa se u tački 3 namjerno rebasea na baznu granu). Korak 4 preskoči: STATUS.md (i liniju „Zadnja sesija“) piše samo glavna sesija. Ako je STATUS.md izmijenjen, vrati ga (`git checkout -- STATUS.md`).
2. Commitovi kao u koraku 5, na grani worktreea.
3. `git fetch origin`. Ako `git ls-remote --exit-code --heads origin <bazna>` ne nađe granu → **Ne ide**. Zatim `git rebase origin/<bazna>`; uz konflikt `git rebase --abort` → **Ne ide**. Ako je rebase donio tuđe commitove, ponovo brzi testovi (vidi **Brzi testovi**).
4. `git push -u origin HEAD`, pa `gh pr create --base <bazna> --title "<glavni commit>" --body "<commitovi i stanje testova>"` (opis završava linijom `🤖 Generated with [Claude Code](https://claude.com/claude-code)`), pa `gh pr merge <PR> --squash` (bez `--delete-branch`). Zatim provjeri `gh pr view <PR> --json state`: tek kad je `MERGED`, obriši granu `git push origin --delete <grana>` (greška znači da ju je GitHub već obrisao). Ako spajanje javi grešku (npr. mreža), a stanje je i dalje `OPEN`, ponovi `gh pr merge` jednom; i dalje nije `MERGED` → **Ne ide**. Granu nikad ne briši prije `MERGED`: brisanje zatvara PR bez spajanja.
5. Završna poruka (kratko): PR link i šta je spojeno u <bazna>. Ako alati nisu učitani: ToolSearch `select:PushNotification,mcp__ccd_session_mgmt__archive_session,mcp__claude-code-remote__archive_session,mcp__claude-code-remote__get_session`. `PushNotification`: „Gotovo i spojeno: <zadatak> (PR #N)". Zatim `git fetch origin`, `git switch --detach origin/<bazna>` i `git branch -D <grana>`: rad je već u <bazna>, a worktree bez svojih commitova aplikacija pri arhiviranju preuzme kao čist folder za sljedeće sesije (squash ostavlja stari commit, pa bi worktree ostao zadržan kao nesnimljen rad). Zatim oslobodi bravu naredbom iz koraka 9 („Ne, ostavi otvorenu"), iz korijena worktreea, pa arhiviraj ovu sesiju (`archive_session`, vidi **Alati sesije**; razlog: "kraj-sesije auto: spojeno"). Folder ostaje na disku, čist, a aplikacija ga sama ponovo koristi ili briše; to nije greška.
6. **Ne ide** (crveni testovi, konflikt u rebaseu, bazne grane nema na GitHubu, push, PR ili spajanje odbijeno, zadatak nije gotov, treba odluka korisnika): ne spajaj i ne arhiviraj, brava ostaje (čuva rad), `PushNotification` „Čeka tebe: <razlog u par riječi>", pa poruka šta je urađeno i šta treba, sa `➡️ Sljedeće:`.
7. Koraci 6, 6a, 7a, 7b, 8 i 9 (push iz glavne sesije, red u projekti.md, lekcija za znanje, prijedlog komande, nova sesija, zatvaranje) se u auto režimu ne izvode.

Za važnu izmjenu obračuna, migracije ili pristupa prije završetka primijeni `/pregled-izmjene`. Ne predstavljaj samopregled kao nezavisnu recenziju.

## Alati sesije
Desktop aplikacija i cloud sesija (npr. sa telefona; `CLAUDE_CODE_REMOTE=true`) imaju iste radnje pod različitim imenima. Koristi ono što ToolSearch nađe:
- **Arhiviranje:** `mcp__ccd_session_mgmt__archive_session` sa `session_id: "self"` (desktop), ili `mcp__claude-code-remote__archive_session` (cloud) sa `session_id` = `ccr.id` iz `mcp__claude-code-remote__get_session` bez argumenata. Nema nijednog → `/exit`.
- **Kartica nove sesije** (`mcp__ccd_session__spawn_task`): `cwd` šalji samo ako ga shema alata ima. Ako ga nema (cloud), prvi red prompta je `Korijen projekta: <putanja>`, a ostalo ide ispod.

## Brzi testovi
Ako postoji `.agent-checks.json`, koristi runner projekta `node scripts/checks.cjs` (ili `/provjera` iz project-guard). Prije commita stage samo namjeravanih fajlova, pa obnovi dokaz nad tim sadržajem i indeksom. Ne preskači obavezne grupe.

Bez tog plana vrijedi postojeći postupak:
Traži u folderu koji testiraš i uzmi prvo što postoji:
1. `scripts/test` (ili `scripts/test.mjs`, `.js`, `.ps1`),
2. komanda za brze testove iz `AGENTS.md` (sekcija „Komande" ili „Brzi testovi"),
3. `npm run test:fast`, ako `package.json` ima skriptu `test:fast`.

Ako nema ničega, pitaj korisnika koju komandu da pokreneš.

## Preporuka modela

- **Opus, effort visok:** arhitektura, refaktor, istraživanje, analiza, plan, odluka, migracija, sigurnost, težak bug.
- **Haiku, effort nizak:** STATUS, dokumentacija, pravopis, dijakritika, tekst, README, CHANGELOG, čišćenje.
- **Sonnet, effort srednji:** sve ostalo (svakodnevno kodiranje po planu).

Sesija sama sebi ne može promijeniti model: bira ga korisnik u meniju modela, a drugoj sesiji ga može postaviti `/grane` (komanda iz project-guard).
