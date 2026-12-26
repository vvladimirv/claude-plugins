# STATUS

**Ažurirano:** 2026-11-30 · Faza 3: usklađivanje pluginova i lični sloj (`claude-licno`)
**Zadnja sesija:** f814ec7e-45b0-4969-b2c7-ef7188db6d3a · DESKTOP-T8J0JEQ · claude-desktop · grana docs/status-poslije-grana · 2026-11-30

## Radi
- Šest pluginova: guard 0.13.3, kickstart 0.7.7, memory 0.10.4, quality 0.2.3, market 0.1.1, radni-stol 0.1.4; šabloni 0.5.3. Detalji: README i docs/UNIVERZALNI-PLUGINI.md.
- `project-guard`: tajne, kapija, brava (prepoznaje komande za čitanje: git, diff, petlje, PowerShell), sinhronizacija (i grana bez upstreama sa commitovima kojih nema na GitHubu), lični sloj (pull `claude-licno` i `claude-plugins`, poruka kad treba setup), obim, zavisnosti = ADR, Godot, limit fajlova, `/grane`, `/zdravlje` (šest pluginova + lični sloj), jedno upozorenje prije `claude --cloud` bez GitHub remotea ili sa necommitovanim izmjenama; spor hook u `~/.claude/pravila.log` navodi i sporo pravilo
- Svi projekti: `/gdje-smo` (tabela, upozorenja, jedna preporuka); guard: chat van projekta, „već urađeno“ prije rada, blaži čuvar obima bez VIZIJA.md; `/izdanje` predlaže provjere, `/kraj-sesije` nudi najviše jednu komandu po situaciji (ista tabela situacija u PODSJETNIKU → „Tok rada“)
- `project-memory`: STATUS u kontekstu (≤ 30 linija, isto pravilo kao `/stanje`), napredak, pomoćne sesije, `/kraj-sesije` (ff-only, push po pravilu projekta, linija „Zadnja sesija“ u STATUS-u, pitanje za lekciju u `claude-licno/znanje/`), `/stanje`, `/vrati`, `/objavi`, `/izdanje`, `/docs-audit`
- `project-kickstart`: `/kickstart` (`--lagano`, `--postojeci`, `--nadogradi`), `/nova-funkcija`, `/ui-izmjena` (maketa kroz `/mockup-izgleda` kad postoji), `/adr`, `/pomoc`, agenti `arhitekta` i `ux-recenzent`
- `project-launch` (ADR 0002, faze 1–3): `/plan-objave`, `/store-tekst`, `/recenzije`, `/landing`, `/ab-test`, `/izvjestaj-objave`; `landing.js` (provjera, krediti), `ab.js` (veličina uzorka, rezultat); `scripts/play.js` čita Play Developer API (trackovi, listing, recenzije), a piše (izdanje na test track, listing, odgovor na recenziju) samo sa `--potvrdi`; Production track odbija.
- `project-quality`: `/dubinska-provjera`, `/provjera-izgleda`, `/mockup-izgleda`, `/balans` · `project-market`: `/trziste`, `/isplativost`
- Testovi čuvaju: verziju plugina uz svaku izmjenu (`test/plugin-hash.js --upisi`), `model:` u skillovima, kopije funkcija guard → memory. CI: `plugins.yml` (Windows i Linux), `ci.yml` (Linux + `claude plugin validate .`).
- `radni-stol` (ADR 0001): panel pored chata u desktop aplikaciji (gdje sam stao, dugmad koja samo upišu komandu, svi projekti); testovi `claude plugin test plugins/radni-stol` i u CI-ju.

## Sljedeće
1. Na T8 `node scripts/setup.js --apply` i novi chat (kickstart 0.7.7, memory 0.10.4)
2. Radni stol, dugme „Sada predlažem“: samo prijedlog, čeka odluku (ekrani → `/provjera-izgleda`, gotov milestone bez taga → `/izdanje`, STATUS > 30 linija → `/stanje`)
3. Krojna lista: lokalni klon na svjež `master` (stare kopije skillova 0.4.x); radi se u tom projektu
4. `project-launch` (ADR 0002): faze 0 i 1 gotove 2026-12-26 (spojeno, instalirano na RQH8CLR, `play.js trackovi` iz Pet Meds foldera radi bez opcija). Faza 2 spojena (#60). Faza 3 u PR-u: `/landing`, `/ab-test`, A/B bez kolačića. Otvoreno: prvi stvarni commit na internal tracku (da li „Managed publishing“ mijenja ponašanje), prvi poslani odgovor na recenziju. Zatim faza 4 (mejl kampanje, čeka domen). Plan: https://claude.ai/artifact/BTfzejjPH1YdkAGChBkwif
5. Prva stvarna proba `/dubinska-provjera` i `/provjera-izgleda` na `Sole-KP`; `/trziste` i `/isplativost` na stvarnoj ideji

## Blokeri / otvorena pitanja
- Cloud okruženje `moji-pluginsi`: setup skripta `# v3` iz README.md i `CLAUDE_CODE_PLUGIN_DIR_WATCH=1`, pa provjera verzija u novoj sesiji
- Na T8 `claude plugin test plugins/radni-stol`: test panela ističe na 5 s (i na čistom `main`; CI prolazi)
- Lokalno ostali grana `claude/alati-1-2-6-8-17f857` (ne dirati) i folder `.claude/worktrees/lab-pomoc-ideja-provjera-0c70b6` bez grane, sa svojim commitovima: odluka vlasnika
- Drugi računar (laptop) još nije podešen po uputstvu iz OneDrivea (`claude-licno` + setup)

## Ograničenja
- Hook nije sandbox za proizvoljne shell/MCP radnje; brava prepoznaje uobičajene komande za čitanje, ostalo tretira kao pisanje.
- Povjerenje hookova i zaštita grane na GitHubu su zasebni koraci; instalacija ih ne odobrava.
