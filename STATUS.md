# STATUS

**Ažurirano:** 2026-11-29 · Faza 3: usklađivanje pluginova i lični sloj (`claude-licno`)
**Zadnja sesija:** f811f2f5-11b1-415f-ad30-0f59a33b542c · DESKTOP-T8J0JEQ · claude-desktop · grana main · 2026-11-29

## Radi
- Šest pluginova: guard 0.13.3, kickstart 0.7.6, memory 0.10.3, quality 0.2.3, market 0.1.1, radni-stol 0.1.4; šabloni 0.5.3. Detalji: README i docs/UNIVERZALNI-PLUGINI.md.
- `project-guard`: tajne, kapija, brava (prepoznaje komande za čitanje: git, diff, petlje, PowerShell), sinhronizacija (i grana bez upstreama sa commitovima kojih nema na GitHubu), lični sloj (pull `claude-licno` i `claude-plugins`, poruka kad treba setup), obim, zavisnosti = ADR, Godot, limit fajlova, `/grane`, `/zdravlje` (šest pluginova + lični sloj), jedno upozorenje prije `claude --cloud` bez GitHub remotea ili sa necommitovanim izmjenama
- Svi projekti: `/gdje-smo` (tabela, upozorenja, jedna preporuka); guard: chat van projekta, „već urađeno“ prije rada, blaži čuvar obima bez VIZIJA.md; `/kraj-sesije` i `/izdanje` predlažu provjere
- `project-memory`: STATUS u kontekstu (≤ 30 linija, isto pravilo kao `/stanje`), napredak, pomoćne sesije, `/kraj-sesije` (ff-only, push po pravilu projekta, linija „Zadnja sesija“ u STATUS-u, pitanje za lekciju u `claude-licno/znanje/`), `/stanje`, `/vrati`, `/objavi`, `/izdanje`, `/docs-audit`
- `project-kickstart`: `/kickstart` (`--lagano`, `--postojeci`, `--nadogradi`), `/nova-funkcija`, `/ui-izmjena` (maketa kroz `/mockup-izgleda` kad postoji), `/adr`, `/pomoc`, agenti `arhitekta` i `ux-recenzent`
- `project-quality`: `/dubinska-provjera`, `/provjera-izgleda`, `/mockup-izgleda`, `/balans` · `project-market`: `/trziste`, `/isplativost`
- Testovi čuvaju: verziju plugina uz svaku izmjenu (`test/plugin-hash.js --upisi`), `model:` u skillovima, kopije funkcija guard → memory. CI: `plugins.yml` (Windows i Linux), `ci.yml` (Linux + `claude plugin validate .`).
- `radni-stol` (ADR 0001): panel pored chata u desktop aplikaciji (gdje sam stao, dugmad koja samo upišu komandu, svi projekti); testovi `claude plugin test plugins/radni-stol` i u CI-ju.
- Spor hook u `~/.claude/pravila.log` sada navodi i sporo pravilo.

## Sljedeće
1. Analiza alata (`docs/provjere/analiza-alata-2026-11-29.md`): radi sesija „Nastavak ispravki“; Codex uklonjen 2026-11-30 (`/codex-worktree`, patch u guardu, skillovi `arhitekta` i `ux-recenzent`; agenti ostaju) i sync više ne prijavi vlastiti commit kroz `cd /c/...` kao tuđi; čeka izričito „da“: obrisati 37 starih grana (`/grane pocisti`)
2. Neiskorištene komande ne brisati: dodati „kad se desi X → komanda“ u PODSJETNIK i prijedlog u `/kraj-sesije`
3. Krojna lista: lokalni klon na svjež `master` (stare kopije skillova 0.4.x); radi se u tom projektu
4. Prva stvarna proba `/dubinska-provjera` i `/provjera-izgleda` na `Sole-KP`; `/trziste` i `/isplativost` na stvarnoj ideji

## Blokeri / otvorena pitanja
- Cloud okruženje `moji-pluginsi`: setup skripta `# v3` iz README.md i `CLAUDE_CODE_PLUGIN_DIR_WATCH=1`, pa provjera verzija u novoj sesiji
- Drugi računar (laptop) još nije podešen po uputstvu iz OneDrivea (`claude-licno` + setup)

## Ograničenja
- Hook nije sandbox za proizvoljne shell/MCP radnje; brava prepoznaje uobičajene komande za čitanje, ostalo tretira kao pisanje.
- Povjerenje hookova i zaštita grane na GitHubu su zasebni koraci; instalacija ih ne odobrava.
