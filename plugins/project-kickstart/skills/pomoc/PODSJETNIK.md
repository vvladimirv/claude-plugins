# Podsjetnik: rad sa projektima

Sve navedeno radi.

## Komande koje kucaš
Većinu vremena pričaš normalno. Na kraju odgovora Claude napiše `➡️ Sljedeće:` i tu je tvoj sljedeći korak.

| Kad | Kucaš | Ulaz → izlaz (fajl) |
|---|---|---|
| Ideja za aplikaciju: ima li kupaca i isplati li se (prije kickstarta) | `/trziste <ideja>`, pa `/isplativost` | ideja → `docs/TRZISTE.md` |
| Ideja iz Oblaka ideja sa odlukom build | u Oblaku `npm run predaj -- I-NNN <folder>`, pa u tom folderu `/kickstart` (čita analize i pita samo za praznine) | predaja iz Oblaka → temeljni dokumenti |
| Nov projekat (jednom) | napravi folder `C:\dev\<ime>`, otvori ga, pa `/kickstart <o čemu je aplikacija>` | intervju → `AGENTS.md`, `STATUS.md`, `docs/*` |
| Ne znaš na kojem projektu danas raditi, u kojoj je fazi koji | `/gdje-smo` (iz bilo kog foldera) · vizuelno `/gdje-smo html` | `claude-licno/projekti.md`, STATUS i git svih projekata → tabela, upozorenja i jedna preporuka (folder za chat) · uz tvoje da osvježi kolonu Stanje |
| Početak svakog rada | otvori folder projekta, pa `nastavi` ili `šta je sljedeće?` | `STATUS.md` → rad |
| Nova mogućnost aplikacije | napiši šta hoćeš (ili `/nova-funkcija <ime>`) | `docs/VIZIJA.md` → F-broj u `docs/INVENTAR-FUNKCIJA.md`, test, kod |
| Promjena izgleda | `/ui-izmjena <šta promijeniti>` | `docs/DIZAJN-SISTEM.md`, `docs/EKRANI.md` → kod, snimci |
| Šta ne valja u izgledu (snimci svih ekrana, pristupačnost) | `/provjera-izgleda` · prijedlog novog izgleda u varijantama: `/mockup-izgleda` | aplikacija → izvještaj u `docs/provjere/` · mockup HTML van aplikacije |
| Hoću da simulirani korisnici mjesecima koriste aplikaciju i paze na pravila | `pusti botove korisnika za ovu aplikaciju` (skill `/botovi-korisnika` sa tvog claude.ai naloga) | aplikacija → botovi i provjera pravila poslije svake radnje |
| Igra: da li su brojke u balansu (bot + zapisi testera) | `/balans [bot\|testeri\|sve] [tema]` | bot alat, zapisi testera → `docs/bot-*.txt` |
| Prije izdanja ili poslije izmjene obračuna: greške koje obični testovi ne vide | `/dubinska-provjera` | kod i testovi → izvještaj u `docs/provjere/` |
| Vidi koliko ste odmakli | `/napredak html` | `docs/BLUEPRINT.md` → pregled |
| Samostalan zadatak usput (npr. popravka sa strane) | ništa: Claude sam napravi karticu **pomoćne sesije**, ti klikneš · ručno: `/pomocna <zadatak>` | zadatak → PR u baznu granu |
| Ideja za nešto drugo | `/ideja <opis>` | opis → prvo provjera „imam li ovo već“, pa repo `C:\dev\ideje` |
| Nešto se pokvarilo, a radilo je | `/vrati` (predomislio si se: `/vrati poništi`) | git → zadnje stanje koje je radilo |
| Ne razumiješ upozorenje | `objasni mi ovo upozorenje i riješi ga` | — |
| Izgubio si se | `ne znam šta sad, vodi me` ili `/pomoc` · pregled svih projekata i onoga što čeka tebe: privatna stranica **Firma** (link u `claude-licno/firma/FIRMA_MASTER_STATE.md`) | ovaj podsjetnik |
| Ne znaš koja grana je gotova, koja čeka koju, gdje je ostao rad | `/grane` (gotove počisti `/grane pocisti`) | git grane → pregled |
| Novi zadatak paralelno sa ovim | `/grane nova <zadatak>` (kartica nove sesije sa preporukom modela) | zadatak → nova grana i kartica |
| Plugini kao da ne rade, ili nov računar | `/zdravlje` | instalacija, `pravila.log`, lični sloj → izvještaj |
| Android aplikacija ide na Google Play: plan izdanja, tekstovi za Play, recenzije, landing, A/B test, kako ide prema cilju | `/plan-objave [verzija]` · `/store-tekst` · `/recenzije` · `/landing` · `/ab-test` · `/izvjestaj-objave` (na Play piše tek kad odobriš: test track, listing, odgovor; Production pokrećeš ti u Play Consoleu) | Play trackovi, listing i recenzije + repo → lista koraka, `docs/play/`, odgovori, izdanje na test tracku |
| Aplikacija treba da radi bez Claudea | `/objavi` (na ovom računaru, na kućnoj mreži ili na internetu) | `docs/VIZIJA.md` → `README.md` (`Kako se koristi`) |
| Prva verzija gotova | `/izdanje` (Claude ga sam predloži) | → `CHANGELOG.md`, git tag |
| Poruka „Razgovor je velik" | kad završi korak: `/kraj-sesije`, pa nova sesija | — |
| **Kraj svakog rada** | `/kraj-sesije` | rad → commitovi, `STATUS.md`, push · opšta lekcija → `claude-licno/znanje/` |

## Paralelni rad: kada koji
| Hoćeš | Komanda | Gdje radi | Kako se vraća |
|---|---|---|---|
| Sporedan zadatak koji Claude završi bez tebe | `/pomocna <zadatak>` (Claude sam nudi karticu) | nativni worktree aplikacije | sama testira i spoji PR u granu glavne sesije |
| Nov zadatak koji ćeš voditi u drugoj sesiji | `/grane nova <zadatak>` | nova grana i sesija (kartica sa modelom) | ti, kroz `/kraj-sesije` u toj sesiji |

## Tok rada
### Kad se desi X → komanda
Jedna situacija, jedna komanda. Ne moraš ih pamtiti: napiši šta se desilo, a `/kraj-sesije` na kraju ponudi jednu kad neka situacija odgovara.

| Kad se desi | Kucaš |
|---|---|
| Imaš ideju i ne znaš ima li kupaca | `/trziste <ideja>` |
| Znaš tržište, a ne znaš da li se isplati (ili mijenjaš cijenu) | `/isplativost` |
| Počinješ nov projekat, ili postojeći nema temelj | `/kickstart` (`--postojeci`, `--lagano`) |
| Sjedneš da radiš, a ne znaš na kojem projektu | `/gdje-smo` |
| Hoćeš novu mogućnost u aplikaciji | `/nova-funkcija <ime>` |
| Pravilo ima rubne slučajeve (obračun, ko šta smije) | `/poslovna-pravila` |
| Mijenjaš izgled ekrana | `/ui-izmjena <šta>` |
| Izgled ti se ne sviđa, a ne znaš kakav hoćeš | `/mockup-izgleda` |
| Mijenjani su ekrani i hoćeš vidjeti šta ne valja | `/provjera-izgleda` |
| Dirani su obračuni, novac, datumi ili rokovi | `/dubinska-provjera` |
| U igri su mijenjane brojke (cijene, ciljevi, protivnici) | `/balans` |
| Projekat ima obavezne provjere i treba dokaz da prolaze | `/provjera` |
| Prije prihvatanja važne izmjene (obračun, migracija, pristup) | `/pregled-izmjene` |
| Dodaje se biblioteka ili se donosi tehnička odluka | `/adr <odluka>` |
| Nova verzija Android aplikacije treba na Google Play | `/plan-objave` |
| Aplikacija je na Playu: šta pišu korisnici, jesmo li blizu cilja | `/recenzije`, `/izvjestaj-objave` |
| Landing ide u objavu, ili treba vidjeti koja varijanta bolje prodaje | `/landing`, `/ab-test` |
| Isto pravilo se zaboravilo drugi put | `/pravilo-u-hook` |
| Pitaš se koliko ste odmakli i kasnite li | `/napredak` |
| `STATUS.md` ne odgovara stvarnosti ili je predug | `/stanje` |
| Dokumenti su neuredni ili tvrde suprotno | `/docs-audit` |
| Radilo je, a sada ne radi | `/vrati` |
| Aplikacija treba da radi bez Claudea (računar, mreža, internet) | `/objavi` |
| Milestone ili prva verzija su gotovi | `/izdanje` |
| Usput iskrsne ideja za nešto drugo | `/ideja <opis>` |
| Ta tema zaslužuje svoj projekat | `/novi-projekat <opis>` |
| Mali zadatak sa strane koji Claude može sam | `/pomocna <zadatak>` |
| Izgubio si se u granama ili treba nova | `/grane` |
| Brava drži folder, a ta sesija je zatvorena | `/preuzmi-lock` |
| Blokada ti trenutno smeta (tajne ostaju zaštićene) | `/pravila-pauza [minuta]` |
| Hook javlja grešku, usporava ili je nov računar | `/zdravlje` |
| Ne znaš koju komandu da kucaš | `/pomoc` |
| Završavaš rad ili je razgovor velik | `/kraj-sesije` |

### Šta ide samo, a šta radiš ti
| Kad | Automatski | Ti radiš |
|---|---|---|
| **Nov projekat** | ✅ kapija: u novom folderu u `C:\dev\` kod je blokiran dok ne uradiš kickstart | napravi folder u `C:\dev\<ime>`, otvori ga, pokreni `/kickstart <tema>` i odgovori na intervju (prvo: aplikacija, igra ili web; pa mjerila kvaliteta, stručnjak struke ili osjećaj igre; kickstart pravi i `docs/ALATI.md` sa alatima i lekcijama) · mala lična aplikacija: **lagani start** (kickstart sam pita, ili `--lagano`): samo VIZIJA, STATUS, AGENTS i CLAUDE, bez plana sa rokovima; `/napredak` tu ne radi, a `/izdanje`, `/nova-funkcija` i `/ui-izmjena` rade smanjeno · kad poraste: `/kickstart --nadogradi` → prelazak na puni |
| **Postojeći projekat bez temelja** | ✅ jednom predloži kickstart, ali ne blokira | `/kickstart --postojeci` (pravi samo dokumente koji fale) · projekat sa svojim sistemom dokumenata: `.claude/bez-kickstarta` (vidi ispod) |
| **Start sesije** | ✅ STATUS.md, zadnjih 10 commitova, obim projekta, upozorenja (OneDrive, brava, repo iza GitHuba, grana sa commitovima kojih nema na GitHubu) · guard sam mijenja dvije stvari: čist repo iza GitHuba povuče (`git merge --ff-only`) i, ako projekat ima `.githooks/`, a `core.hooksPath` nije postavljen, upiše `git config core.hooksPath .githooks` · ✅ lični sloj: najviše jednom u 10 min povuče čiste `claude-licno` i `claude-plugins` i javi kad su pluginovi u izvoru noviji od instaliranih (tada `node scripts/setup.js --apply`) | otvori sesiju **u folderu projekta**, ne u drugom folderu · ✅ chat otvoren van projekta (npr. `C:dev`): jedna linija „ovaj chat nije u projektu, otvori folder X“ i prijedlog `/gdje-smo` |
| **Repo se promijenio ispod sesije** | ✅ na startu sesije čist repo se sam povuče sa GitHuba · cloud sesija: i pluginovi se sami povuku sa GitHuba i javi se nova verzija · repo iza GitHuba sa lokalnim izmjenama: pisanje čeka `git pull` · druga sesija commitovala: prva izmjena staje jednom, uz listu commitova | `git pull --ff-only`, pročitaj šta je novo, pa nastavi |
| **Tokom rada** | ✅ zaštita tajni (čitanje, pretraga i komande) · ✅ `claude --cloud "zadatak"` (nova cloud sesija) staje jednom kad repo nema `origin` na GitHubu ili ima necommitovane izmjene: na Windowsu bi otišle u cloud kakve jesu, i `.env` ako je praćen; ista komanda drugi put prolazi · ✅ limit fajla (300 upozori, 500 blokira rast; i Godot `.gd`) · ✅ boje samo iz tokena (i `Color(...)` u GDScriptu van `tokens.gd`) · ✅ čuvar obima (projekat bez Obima u `docs/VIZIJA.md` ili bez kickstarta: jedna linija na startu) · ✅ **već urađeno**: kad zahtjev za rad liči na commit, STATUS „Radi“, ADR, izvještaj u `docs/provjere/`, karticu znanja ili ideju, Claude to kaže jednom rečenicom prije rada (ne blokira) | `/nova-funkcija <ime>`, `/ui-izmjena <opis>` (uz agenta ux-recenzent), `/adr <odluka>` |
| **Zahtjev van obima** | ✅ Claude pita za vezu i nudi 4 izbora | povezano / proširenje obima / `/novi-projekat` / `/ideja` · izuzetak: "svjesno, nastavi" |
| **Nova biblioteka** | ✅ podsjetnik ako nijedan ADR ne spominje novu zavisnost (i nov Godot dodatak u `addons/`) | `/adr` (zašto baš ona, alternative) |
| **Godot izvoz** | ✅ pri izmjeni `export_presets.cfg`, test foldera ili podataka (`maps/*.txt`; json je resurs pa se ne traži): javlja test folder koji `exclude_filter` ne pokriva i podatke koji nisu resursi a fale u `include_filter` | — |
| **Commit** | ✅ pre-commit (u projektima od kickstarta 0.3.0): brava, tajne, veličina fajla, brzi testovi. Važi i za tebe iz terminala | nikad `--no-verify` |
| **Testovi** | ✅ `scripts/test` ispisuje samo sažetak · CI na GitHubu pokreće pune, E2E i screenshot testove · `/kraj-sesije` i `/ui-izmjena` pokreću prvo što nađu: `scripts/test` → „Brzi testovi" iz AGENTS.md → `npm run test:fast` (inače pitaju) | — |
| **Grane** | ✅ nova grana sama zapamti iz koje je grane nastala · ✅ na startu sesije: grana, zadatak, šta čeka, preporuka modela i broj gotovih grana | `/grane`: sve grane sa stanjem (čeka pregled, stala, radi se, čeka granu, otvorena, stara, gotova) i jednom radnjom za svaku; brava ostala iza zatvorene sesije, sesije na gotovim granama i pogrešan model sesije · `/grane pocisti` (uz tvoje da) · `/grane nova <zadatak>` · `/grane ceka <X> <Y>` (X se spaja tek kad je Y gotova) |
| **Paralelni rad** | ✅ brava: u istom folderu piše samo jedna sesija (oslobađa se na kraju sesije, a istekne i nakon 20 min bez pisanja; worktree ima svoju bravu) · ✅ glavna sesija samostalne zadatke daje **pomoćnim sesijama**: kartica (klikneš), pomoćna radi u svom worktreeu i na kraju sama `/kraj-sesije auto`: testovi, commit, PR i squash spajanje u granu na kojoj je glavna bila (ne uvijek `main`), obavještenje, arhiviranje. Uz crvene testove, konflikt ili potrebnu odluku ne spaja nego javi „Čeka tebe". STATUS.md piše samo glavna | druga sesija ide u **worktree** (`/pomocna` ili `/grane nova`) · `/preuzmi-lock` ako je prva sesija zatvorena |
| **Nešto se pokvarilo** | — | `/vrati`: odbaci nesnimljene izmjene ili poništi zadnje commitove. Ništa se ne briše zauvijek, a `/vrati poništi` vraća nazad |
| **Kraj rada** | ✅ podsjetnik kad ima ≥ 10 necommitovanih fajlova ili su stariji od 2 h · ✅ upozorenje kad razgovor pređe ~100k i ~150k tokena (svaka poruka je tada skuplja) · sesija vezana za PR se sama arhivira kad se PR spoji | `/kraj-sesije`: testovi, STATUS, commit, push, sam osvježi red projekta (kolonu Stanje) u `claude-licno/projekti.md`, **najviše jedan prijedlog komande** kad situacija odgovara (npr. obračuni → `/dubinska-provjera`, ekrani → `/provjera-izgleda`, gotov milestone → `/izdanje`; ništa se ne pokreće samo) (radna grana uz zelene testove sama, glavna grana po pravilu projekta; pomoćna sesija: `/kraj-sesije auto` sama spoji i zatvori se), jedno pitanje za opštu lekciju u `claude-licno/znanje/` (zapis samo uz tvoje da), pa ponudi **novu sesiju sa prvom stavkom iz „Sljedeće"** (u desktop aplikaciji kartica, jedan klik je otvara, a ova se arhivira; u terminalu gotov prompt za kopiranje; u cloud sesiji, npr. sa telefona, arhiviranje radi, a model druge sesije se ne može postaviti, pa ga biraš u njenom meniju); na „Ne" ponudi **zatvaranje sesije** kad je sve commitovano; ako je ostaviš otvorenu, `/kraj-sesije` oslobodi bravu (kad milestone završi: `Status` → `gotovo YYYY-MM-DD` u BLUEPRINT.md) · jednom po repou: uključi *Automatically delete head branches* (GitHub → Settings → General → Pull Requests), pa GitHub briše granu čim se PR spoji |
| **Napredak** | ✅ na startu sesije linija: milestone, % funkcija, kašnjenje, prognoza MVP-a | `/napredak` (terminal) · `/napredak html` (vizuelni pregled) · kad se kasni: smanji obim (`odloženo (v2)`), novi rok ili nastavi |
| **Hoću da AI testeri probaju aplikaciju** (Universal AI User Lab) | — (ne pokreće se samo; Claude ga ponudi) | **kada:** web aplikacija radi i hoćeš vidjeti gdje bi korisnik zapeo (UX, izgled, pristupačnost); igre i mobilne aplikacije za sada ne · **kako:** u chatu tog projekta napiši `testiraj ovu aplikaciju Labom`; Claude pročita `C:\dev\Universal-AI-User-Lab\plugin\skills\kampanja\SKILL.md` preko te putanje i prati ga (komande `uv run uail` pokreće iz foldera Laba, a `<plugin>` je `C:\dev\Universal-AI-User-Lab\plugin`). Plugin Laba nije u `moji-pluginsi` i instalacija ne treba · za projekat koji Lab još nije testirao prvo treba `project.yaml` (opis projekta za Lab), koji ti odobriš · **trošak:** prije pokretanja Claude kaže procjenu (oko 1–2 $ po kampanji; više persona košta više) i čeka tvoje „da“ · Lab ne preuzima `/balans`, `/dubinska-provjera` ni `/trziste` |
| **Aplikacija za korištenje** | — | `/objavi`: samo na ovom računaru (`Pokreni.cmd`, dvoklik), na kućnoj mreži (i telefon u kući) ili na internetu (hosting, instalacija na telefon). Kickstart zapisuje izbor u VIZIJA.md → `Gdje se koristi` |
| **MVP gotov** | ✅ Claude predloži izdanje umjesto novih funkcija (i prvo `/objavi`, ako README nema `Kako se koristi`) | `/izdanje`: spisak provjera koje treba proći (ti biraš koje), CHANGELOG, tag v1.0, obim se zamrzava (održavanje). Nova verzija samo kroz plan sa rokovima |
| **Povremeno** | — | `/dubinska-provjera` (invarijante, mutacije testova, simulacija više perioda, statička analiza; uz ugrađene `/code-review` i `/security-review`) · `/provjera-izgleda` (`--regresija` kad je izgled usvojen) · `/trziste` u projektu (šta dalje razvijati prema konkurenciji) · `/isplativost <nova cijena>` · `/stanje` · `/docs-audit` (red u dokumentima) · `/kickstart --nadogradi` (novi šabloni u starom projektu) · `/pravilo-u-hook` (pravilo koje se zaboravlja postaje provjera) |
| **Hook smeta ili ima grešku** | — | `/zdravlje` (provjera instalacije, greške i spori hookovi) · `/pravila-pauza [minuta]` (tajne ostaju zaštićene) · `/pravila-pauza stop` · greške: `~/.claude/pravila.log` |

## Gdje je šta u projektu
| Fajl | Samo za |
|---|---|
| `AGENTS.md` | pravila za agente |
| `CLAUDE.md` | uvozi AGENTS.md + ono što je samo za Claude |
| `STATUS.md` | trenutno stanje (≤ 30 linija, prepisuje se; linija „Zadnja sesija“ kaže ID, računar, površinu i granu zadnje glavne sesije: lokalna se nastavlja `claude --resume <ID>` na tom računaru, cloud `claude --teleport <ID>`; duži se na startu skrati, a `/stanje` ga prepiše iz dnevnika u stanje) |
| `git log` | historija (ne piše se u .md) |
| `docs/VIZIJA.md` | problem, **Obim**, **Van obima** (čita ih čuvar obima) |
| `docs/TRZISTE.md` | (opciono) tržište, niše, isplativost i izvori (`/trziste`, `/isplativost`) ili predaja iz Oblaka ideja (`npm run predaj`) |
| `docs/POJMOVI.md` | rječnik pojmova domene |
| `docs/ARHITEKTURA.md` | moduli, folderi, slojevi |
| `docs/INVENTAR-FUNKCIJA.md` | F-lista = ugovor (redizajn ne smije izgubiti funkciju) |
| `docs/adr/` | odluke sa razlogom |
| `.claude/granice.json` | (opciono) drugi limiti fajla: `{"upozorenje":300,"maks":500,"iskljuci":["legacy/**"]}` |
| `.claude/zasticeno.txt` | (opciono) dodatni fajlovi koje agent ne smije dirati, jedan glob po liniji |
| `.claude/bez-kickstarta` | (opciono) projekat ima svoj sistem dokumenata, a pravila rada su u njegovom AGENTS.md/CLAUDE.md. Nema kapije ni punog čuvara obima (ostaje jedna linija na startu). `/kickstart`, `/nova-funkcija`, `/ui-izmjena`, `/adr`, `/docs-audit`, `/napredak`, `/objavi` i `/izdanje` tu staju i ništa ne prave, a `/stanje` i `/kraj-sesije` rade samo ako `STATUS.md` postoji. Tajne, limit fajla, brava i sinhronizacija rade i dalje |

## Koji model za šta
| Posao | Model | Effort |
|---|---|---|
| Nov projekat, arhitektura, refaktor, analiza, plan, odluka, migracija, sigurnost, teški bug | Opus | visok |
| Svakodnevno kodiranje po planu | Sonnet | srednji |
| STATUS, dokumentacija, pravopis, tekst, README, CHANGELOG, čišćenje | Haiku | nizak |

Preporuku za sljedeći zadatak daju kartica nove sesije (`/kraj-sesije`, `/grane nova`) i start sesije. Model sesije u kojoj radiš biraš ti u meniju modela, jer sesija sama sebi ne može promijeniti model. Drugim sesijama ga može postaviti `/grane`. Skillovi i agenti iz plugina imaju svoj model upisan.

## 5 zlatnih pravila
1. Projekti u `C:\dev\`, nikad u OneDriveu. Sinhronizacija ide preko gita.
2. Commit poslije svakog zaokruženog koraka. Commit je save point.
3. Pravila su u AGENTS.md, stanje u STATUS.md, historija u git logu.
4. Jedan projekat = jedna tema. Nova tema dobija nov projekat.
5. Jedan agent = jedan folder (worktree) = jedna grana.

## Plugini
Šest pluginova (guard, memory, kickstart, quality, market, launch). Panel `radni-stol` je ugašen 2026-12-26; kod je ostao u repou. Repo: `C:\dev\claude-plugins` (GitHub: vvladimirv/claude-plugins) · instalacija i ažuriranje: `README.md` u tom repou.


## Instalacija pluginova
- Jedan repozitorij i sedam paketa. `node scripts/setup.js` u repozitoriju prikazuje plan, `--apply` ažurira korisničku Claude instalaciju. Projektne instalacije se ne brišu.
- Shell i MCP nisu opći sigurnosni sandbox; nepodržane putanje ne predstavljaju potvrđenu zaštitu.
- `/zdravlje`: razlikuje opaženo izvršavanje hooka od potpune pokrivenosti; provjerava i svježinu dokaza projekta.
- `/provjera`: `.agent-checks.json` definiše obavezne komande; stage namjeravanih fajlova → runner → commit. Novi sadržaj ili Git indeks poništava raniji dokaz. Runner provjerava izlazni status, a projektna skripta mora odbiti nula testova i preskočene obavezne grupe.
- `/poslovna-pravila`: potvrđeni ulazi i očekivani rezultati prije promjene važnog ponašanja.
- `/pregled-izmjene`: read-only pregled posljedica diffa i dokaza testiranja. Recenzija nije zamjena za testove.
- `arhitekta` i `ux-recenzent`: agenti; ciljni uređaji dolaze iz projekta.
