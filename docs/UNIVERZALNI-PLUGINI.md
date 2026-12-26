# Zajednički sistem pluginova za Claude Code

Izvor je ovaj repozitorij. Sedam pluginova su odvojeni paketi; svaki radi bez npm zavisnosti.
Claude čita `.claude-plugin` (manifest svakog plugina i `marketplace.json`). Test čuva jednake verzije.
Codex podrška je uklonjena 2026-11-28 (manifesti, profili) i 2026-11-30 (`/codex-worktree`, patch u guardu, kopije agenata kao skillovi); vraća se iz git historije ako zatreba.
Instalacijski cache nije mjesto za ručne popravke. Izmjena ide u izvor, pa test, verzija i setup.

## Šta je zajedničko, a šta projektno

- Zajedničko: postupci, parseri, pravila zaštite, šabloni i testovi kompatibilnosti.
- Projektno: poslovna pravila, komande za testove, dozvoljeni uređaji i putanje, stanje i arhitektura.
- Postojeće `.claude/granice.json`, `zasticeno.txt`, `bez-kickstarta` i `kickstart.json` ostaju kompatibilne
  projektne postavke. Naziv foldera nije dokaz da ih koristi samo Claude.
- Agent ne nameće Flask, React, mobilni prikaz, jedan test runner ni jedan model svim projektima.

## Instalacija i ažuriranje na računaru

1. `node scripts/setup.js` prikazuje tačne komande bez izmjena.
2. `node scripts/setup.js --apply` registruje ovaj lokalni izvor i osvježava korisničke instalacije kroz `claude` CLI.
   Skripta ne prepisuje korisnički config.
3. Otvoriti novi chat.
4. `/zdravlje` i listanje plugina provjeravaju verzije i opaženo izvršavanje. Provjera svakog pravila je zaseban test.

Lokalna registracija omogućava testiranje i korištenje bez objavljivanja na internetu. Nakon `git pull` u izvoru
ponovo pokrenuti setup. Time se GitHub auto-update za ovu lokalnu registraciju zamjenjuje eksplicitnim lokalnim osvježavanjem.
Projektne instalacije se ne brišu. Setup pregleda postojeće registracije istog GitHub repozitorija ili istog lokalnog
izvora i uskladi njihov pokazivač i verzije uz backup konfiguracije u `~/.claude/backups/universal-plugins`.
Tuđi projektni izvor, aktivna/nečitljiva brava ili nestala konfiguracija ostaju bez izmjene i ispisuju se kao preskočeni.
Ako CLI nije dostupan ili komanda padne, setup staje s greškom i navodi gdje. Djelimična instalacija nije uspjeh.

## Pokrivenost hookova

Zaštita tajni ostaje aktivna i uz pauzu. Greška ostalih pravila dopušta nastavak, ali daje vidljivo upozorenje.
Brava je po radnom folderu i identitetu sesije. Git hook prihvata samo identitet vlasnika:
`CC_AGENT_SESSION_ID` ili `CLAUDE_CODE_SESSION_ID`. Nepoznat identitet nije vlasnik.

Ovo nije opći sandbox za proizvoljan kod. Shell provjera naziva i putanja ne može dokazati sve ponašanje
dinamičke skripte. MCP alati koji pišu fajlove nisu automatski obuhvaćeni Write/Edit provjerama.
Sistemske dozvole i Git/CI provjere ostaju zasebni slojevi. Ključna pokrivenost testira se i stvarnim probama u alatima.

## Dokaz provjera projekta

`.agent-checks.json` definiše obavezne komande kao argv, bez shell spajanja:

```json
{"checks":[{"name":"testovi","command":"node","args":["scripts/test.mjs"]}]}
```

Runner iz guarda je `plugins/project-guard/scripts/checks.js`. Projekt dobija identičnu samostalnu kopiju
`scripts/checks.cjs` kroz šablone. Prvo stage namjeravanih fajlova, pa `node scripts/checks.cjs`, zatim commit.
`--verify` samo provjerava postojeći zapis. Zapis je u Git metapodacima worktreea i ne commituje se.
SHA-256 pokriva plan, Git indeks i sadržaj tracked i neignorisanih untracked fajlova. Ignorisane build/test
artefakte urediti kroz projektni `.gitignore`; promjene izvora ne smiju biti ignorisane radi zaobilaženja provjere.
Promjena tokom provjere, nedostajuća komanda, timeout i pad bilo koje obavezne komande znače nepotpun rezultat.

Runner vjeruje izlaznim kodovima komandi. Projektna skripta mora odbiti preskočenu obaveznu grupu i nula izvršenih
testova. Lokalni zapis nije nekrivotvoriv: za prihvatanje PR-a uključiti nezavisni CI i potrebne statusne provjere.
Hookovi se mogu zaobići lokalnim Git opcijama; zaštita grane na serveru je poseban sloj i podešava se po projektu.
Početni kostur bez testova još nema plan provjera i ne predstavlja se kao testirana aplikacija.

## Dodatni postupci

- `/poslovna-pravila`: potvrđeni primjeri prije promjene obračuna, dozvola i drugog važnog ponašanja.
- `/pregled-izmjene`: read-only recenzija posljedica i dokaza; samopregled se ne predstavlja kao nezavisan pregled.
- `/provjera`: pokretanje i provjera važenja dokaza.
- `/zdravlje`: verzije kroz CLI-jeve, zabilježeno izvršavanje hookova i svježina projektnog dokaza.
- Arhitekta i UX recenzent su agenti plugina `project-kickstart`; ciljni uređaji dolaze iz projekta.

## Razvoj i prihvatanje izmjene

`npm test` provjerava pravila i stvarne commitove u privremenim repozitorijima. `claude plugin validate .`
provjerava marketplace; provjeriti i pojedinačne pakete. CI radi isti test skup na Windowsu i Linuxu.
Promjena šablona podiže verziju šablona i osvježava otisak; promjena paketa podiže oba manifesta i katalog.
Nova ili izmijenjena zaštita dobija najmanje dozvoljen i zabranjen primjer.
Podržani format transkripta je verzionisan testovima, ne pretpostavlja se da će budući formati raditi.
