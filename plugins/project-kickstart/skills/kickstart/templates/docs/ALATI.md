# Alati projekta i kako uče

<!-- UPUTA: popuni iz intervjua (pitanje 0, krug po vrsti, mjerila kvaliteta). Obriši redove koji ne važe za vrstu projekta. -->

Alati (pluginovi, skillovi, agenti, botovi, skripte) **ne uče sami**. Učenje = zapisana izmjena: poslije korištenja alata agent zapiše šta je alat propustio ili šta je našao na internetu, u sam alat ili u sekciju "Naučene lekcije" ispod. Sljedeća sesija i sljedeći projekat kreću od tog znanja.

## Kako znamo da je dobro (mjerila kvaliteta)
{{MJERILA}}
<!-- UPUTA: 2–4 mjerila iz intervjua, mjerljivo. Igra: npr. trajanje partije, stopa pobjede, "kill" kriterij. Aplikacija: npr. glavni zadatak u ≤ N koraka, nula izgubljenih podataka u botovima. -->

## Znanje (čita se prije interneta)
- Zajedničko: {{ZNANJE}}
  <!-- UPUTA: igra → docs/ZNANJE-DIZAJNA-IGARA.md (kopija iz Oblak-ideja); aplikacija → ZNANJE-UX-APLIKACIJA.md iz plugina project-quality (ne kopira se). -->
- Struka projekta: {{STRUKA}}
  <!-- UPUTA: ko je stručnjak (stolar, knjigovođa, veterinar…) i gdje su pravila (docs/ZNANJE-STRUKE.md, ADR-ovi). "nema" ako ne važi. -->
- Znanje sa interneta upisuje se sa linkom i datumom (IZVOR), izmjereno kao ISKUSTVO, procjena kao SUD. Na internet samo za ono čega nema ili je starije od godinu dana.

## Popis alata
| Alat | Gdje | Čemu služi | Kad |
|---|---|---|---|
| Brzi testovi | `scripts/test.mjs` | testovi sa tihim izlazom | prije svakog commita |
| Pre-commit | `.githooks/` | brava, tajne, veličina, testovi | automatski |
| Botovi korisnika / igrači | `{{FOLDER_BOTOVA}}` | simulirani korisnici sa seedom, pravila poslije svake radnje | od M1–M2, prije svakog izdanja |
| `/dubinska-provjera` | plugin project-quality | invarijante, dosljednost ekrana i izlaza, mutacije | prije izdanja, uz novac/datume/pravila |
| `/provjera-izgleda` | plugin project-quality | snimci svih ekrana i stanja, mapa funkcija, pristupačnost | poslije većih UI izmjena, prije izdanja |
| `ux-recenzent` | plugin project-kickstart | pregled UI diffa | uz `/ui-izmjena` |
| `dizajner-igara` | `.claude/agents/` (samo igre) | pregled igre po kontrolnoj listi | rijetko: prije testera i izdanja |
| `/balans` | plugin project-quality (samo igre) | balans botom i testerima | poslije promjene pravila |
| `mobile-release-check` | plugin (samo mobilno) | odbijanje na storeu, tajne | prije svakog izdanja |

## Pravilo učenja
Na kraju sesije (`/kraj-sesije`), za svaki korišten alat: šta je bilo pogrešno, sporo ili zaobiđeno? Ništa → ništa ne piši. Inače: alat u repou → popravi ga i dodaj red ispod; plugin iz `claude-plugins` → stavka "Promašaji" u njegovom SKILL.md (PR u `claude-plugins`); skill sa claude.ai naloga → prijedlog izmjene (`propose_skills`). Greška koju čovjek nađe **poslije** pregleda je promašaj i uvijek se zapiše.

## Naučene lekcije
<!-- UPUTA: prazno na startu. Format: datum, alat, šta se desilo, pravilo za ubuduće. -->
