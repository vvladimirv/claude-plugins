---
name: gdje-smo
description: "Pregled svih projekata iz projekti.md: faza, zadnji rad, sljedeći korak, ko čeka koga, upozorenja (rad samo lokalno, star STATUS, nema klona, isti zadatak u dva projekta) i jedna preporuka za danas. Radi iz bilo kog foldera. \"/gdje-smo\", \"/gdje-smo html\", \"na čemu da radim\"."
argument-hint: "[html]"
model: sonnet
allowed-tools: [Read, Write, Edit, Bash, PowerShell, Glob, Grep, AskUserQuestion]
---

# /gdje-smo: svi projekti na jednom mjestu

*Zašto:* vlasnik radi na više projekata paralelno. Bez pregleda ne zna u kojoj je fazi koji projekat, pa radi isto dvaput ili ne zna sljedeći korak. Ovo je „Za odluku“ iz `claude-licno/SISTEM.md`: pravi se na zahtjev, čitanjem, bez posebnog programa. Samo čita; jedina izmjena je kolona „Stanje“ u `projekti.md`, i to tek uz „da“.

Radi iz bilo kog foldera. Korijen projekata je prva linija iz `~/.claude/kickstart-korijeni.txt` (inače `C:\dev`); dalje `<korijen>`.

1. **Spisak:** `git -C <korijen>/claude-licno pull --ff-only` (ne uspije → nastavi sa lokalnim i reci to), pa pročitaj tabelu iz `<korijen>/claude-licno/projekti.md` (Folder · GitHub repo · Tip · Stanje · Praćenje). Uzmi redove sa Praćenjem `aktivan` i `parkiran` čiji je zapisani povratak došao (npr. „kad klijent odgovori“: pitaj samo ako iz STATUS-a ne vidiš). `ugašen`, `nije razvrstan` i parkirane bez povratka samo prebroj na dnu („+ N parkiranih“).
2. **Po projektu** (folder je u koloni Folder; kad piše „git kopija u X“, koristi X). Komande pokreći jednu po jednu, sa `git -C <folder>`, i ne mijenjaj ništa u projektu:
   - `fetch --quiet --prune` (bez mreže: nastavi i označi „bez fetcha“),
   - `branch --show-current`, `status --porcelain` (broj necommitovanih fajlova),
   - `rev-list --count @{u}..HEAD` (nepushani commiti; bez upstreama → `git log --oneline --branches --not --remotes | wc -l`),
   - `for-each-ref --format="%(refname:short) %(committerdate:short)" refs/heads` (otvorene grane osim zadane),
   - `log -1 --format=%cs` (datum zadnjeg rada) i `gh pr list --repo <GitHub repo> --state open --json number,title,isDraft` (otvoreni PR-ovi; `gh` ne radi → „PR nepoznato“),
   - `STATUS.md`: linija „Ažurirano“ (datum), faza, prva stavka „Sljedeće“, „Blokeri“. Ako postoji `docs/BLUEPRINT.md`, trenutni milestone (prvi koji nije `gotovo`) i njegov rok.
   - Nema lokalnog klona: `gh repo view <repo> --json pushedAt,defaultBranchRef` i `gh api repos/<repo>/contents/STATUS.md` (sadržaj je base64) umjesto lokalnog čitanja.
3. **Ko čeka:** „vlasnik“ kad Sljedeće ili Blokeri traže njegovu odluku, probu, snimak ili „da“, ili PR čeka spajanje; „<ime>“ kad čeka nekog drugog (klijent, tester, Google Play); inače „Claude“ (posao se može nastaviti u chatu).
4. **Upozorenja** (samo kad važe, kratko):
   - **samo lokalno**: nepushani commiti ili lokalne grane kojih nema na GitHubu;
   - **necommitovano**: izmjene u radnoj kopiji;
   - **STATUS star**: „Ažurirano“ starije od 14 dana od danas, a projekat je `aktivan`;
   - **nema klona**: folder ne postoji na ovom računaru;
   - **zastario red**: kolona Stanje u `projekti.md` kaže nešto drugo nego STATUS.md;
   - **isti zadatak u dva projekta**: prve stavke Sljedeće (ili otvorene grane/PR-ovi) dva projekta govore o istom poslu (npr. ista funkcija, isti alat, ista objava). Navedi oba i gdje je posao bliže kraju.
5. **Ispis** u terminalu, jedna tabela, bez dodatnih sekcija:

   | Projekat | Faza / milestone | Zadnji rad | Sljedeći korak | Čeka | Upozorenja |
   |---|---|---|---|---|---|

   Sljedeći korak je jedna kratka rečenica iz STATUS-a (ne izmišljaj; nema STATUS-a → „nema STATUS.md“). Zatim **jedna preporuka**: na kojem projektu danas raditi i zašto (jedna rečenica), sa folderom u kojem otvoriti chat (`<korijen>\<folder>`) i prvom porukom za taj chat (npr. `nastavi`). Prednost redom: rad koji je samo lokalno (gubi se), pa rok koji prolazi, pa projekat koji čeka samo Claudea, pa najstariji aktivni rad. Projekat koji čeka nekog drugog ne preporučuj. Bez menija opcija.
6. **`projekti.md`** (samo kad ima zastarjelih redova; red projekta na kojem se radilo inače osvježi `/kraj-sesije`, korak 6a): pitaj (AskUserQuestion) „Da osvježim kolonu Stanje za <N> projekata?“ sa „Da“ / „Ne“. Uz „Da“: u `projekti.md` mijenjaj **samo** kolonu Stanje (kratko, sa datumom STATUS-a u zagradi, npr. `M4 u toku (11-29)`) i datum u liniji „Ažurirano … na <računar>“. Kolonu **Praćenje nikad ne mijenjaj**: nju određuje vlasnik; ako misliš da treba drugačija, reci to jednom rečenicom. Zatim `git -C <korijen>/claude-licno add projekti.md`, commit `projekti: stanje <YYYY-MM-DD>` i push.
7. **`/gdje-smo html`** (samo kad je argument `html`): isti podaci kao jedan HTML fajl u privremenom folderu (`$env:TEMP\gdje-smo.html`, u bashu `$TMPDIR` ili `/tmp`), bez spoljnih skripti i fontova; nigdje se ne commituje. Tabela, upozorenja crvenom oznakom, preporuka gore; čita se na 1366×768. Fajl je prikaz, ne izvor istine. Otvori ga korisniku (`Start-Process <putanja>`).

Na kraju, kao i uvijek, `➡️ Sljedeće:` je preporuka iz koraka 5.
