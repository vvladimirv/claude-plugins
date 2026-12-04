---
name: provjera-izgleda
description: "Provjera izgleda u pravom pregledniku: snimci svih ekrana po ulogama i širinama, prelom i preširoki elementi, greške u konzoli, pristupačnost (axe-core), po želji Lighthouse, pa izvještaj s prijedlozima po važnosti. --regresija dodaje vizuelne regresijske testove kad je izgled usvojen."
argument-hint: "[--regresija] [uloga|ekran ili oblast]"
model: sonnet
---

# /provjera-izgleda

*Zašto:* ekran s razbijenim rasporedom i dalje vraća HTTP 200 i prolazi sve testove. Samo pravi preglednik vidi preklapanje, vodoravni prelom, nečitljiv kontrast i polje bez naziva. Ova komanda ništa ne mijenja u aplikaciji: daje snimke, mjerenja i prijedloge. Izmjene idu kroz `/ui-izmjena` (ili postupak projekta) tek uz korisnikov OK.

Zahtjev: `$ARGUMENTS`

## 0. Znanje prvo
Pročitaj [ZNANJE-UX-APLIKACIJA.md](ZNANJE-UX-APLIKACIJA.md) (okviri, mjere, tipični promašaji, kontrolna lista) i znanje struke projekta ako postoji (`DOMAIN_RULES`, ADR-ovi). Na internet idi samo za ono čega tamo nema ili je staro; novo upiši nazad sa izvorom i datumom.

## 1. Konfiguracija ekrana
Ako projekt već ima svoju skriptu za snimke ili raspored (npr. `scripts/layout_check.*`), koristi nju i samo dopuni ono što ova komanda daje više (pristupačnost, uloge, širine). Inače napravi `.claude/izgled.json`:

```json
{
  "adresa": "http://127.0.0.1:5000",
  "sirine": [1440, 1280, 1024],
  "visina": 900,
  "uloge": [
    { "ime": "knjigovodja",
      "prijava": { "putanja": "/prijava", "polja": { "#username": "knjigovodja", "#password": "$DEMO_LOZINKA" },
                   "dugme": "button[type=submit]", "cekaj": "/pocetna" } },
    { "ime": "gost" }
  ],
  "ekrani": [
    { "ime": "pocetna", "putanja": "/pocetna" },
    { "ime": "plate", "putanja": "/plate", "uloge": ["knjigovodja"] }
  ],
  "sakrij": [".trenutno-vrijeme"]
}
```

- **Ekrani:** uzmi iz `docs/EKRANI.md` ako postoji, inače iz ruta aplikacije. Za ekran sa podacima koristi demo ili seed podatke projekta, ne prazne liste.
- **Uloge:** svaka uloga koja vidi drugačiji meni ili ekran. `uloge` na ekranu ograničava ko ga snima. Uloga bez `prijava` je neprijavljen korisnik.
- **Širine:** ciljni uređaji iz projekta (`docs/VIZIJA.md`, `docs/DIZAJN-SISTEM.md`, frontend pravila). Mobilnu širinu dodaj samo ako je telefon ciljni uređaj.
- **Lozinke** samo kao `$IME_VARIJABLE` iz okruženja, nikad doslovno u fajlu. `sakrij` maskira dijelove koji se mijenjaju (sat, datum).

## 2. Snimanje
1. Pokreni aplikaciju s demo podacima kako projekt to radi (`AGENTS.md`, `DEVELOPMENT.md`, README).
2. Playwright i axe-core: skripta ih traži u projektu, u `~/.cache/provjera-izgleda`, kroz `NODE_PATH` i u globalnoj npm instalaciji. Ako je Playwright već negdje instaliran zajedno s Chromiumom, koristi tu kopiju, jer nova kopija druge verzije ne nalazi taj preglednik. Ako ga nema nigdje, instaliraj ih van projekta, da ne mijenjaš njegove zavisnosti: `npm i --prefix ~/.cache/provjera-izgleda playwright axe-core` i `npx --prefix ~/.cache/provjera-izgleda playwright install chromium`.
3. Skripta je u folderu ovog skilla: `<folder ovog skilla>/snimci.js`. Iz korijena projekta: `node <folder ovog skilla>/snimci.js --izlaz <folder>` (opcije: `--config`, `--uloga`, `--ekran`, `--sirina`, `--bez-axe`; `PROVJERA_IZGLEDA_CHROMIUM` = putanja do već instaliranog Chromiuma). Snimci idu van repoa (scratch ili `docs/provjere/izgled-<datum>/` samo ako ih korisnik želi čuvati).
4. Skripta ispisuje napredak po ulozi i širini i piše `izvjestaj.md` i `izvjestaj.json`: HTTP status, prelom, preširoki elementi, greške u konzoli, pravila pristupačnosti, ekrani zabranjeni ulozi (4xx; provjeri da je zabrana namjerna) i ekrani gdje snimak postoji, ali pristupačnost nije izmjerena. Stroga CSP aplikacije ne smeta, jer se axe ubacuje uz `bypassCSP` samo u pregledniku za provjeru. Izlaz 1 znači da neki ekran nije snimljen; prijavi ga, ne preskači.
5. **Lighthouse** (po želji, za brzinu učitavanja i ocjenu pristupačnosti): `npx lighthouse <adresa ekrana> --only-categories=performance,accessibility --output=json --output-path=<folder>/lh-<ekran>.json --chrome-flags="--headless"`. Za ekran iza prijave Lighthouse treba sesiju; ako to ne ide jednostavno, mjeri samo javne ekrane i reci to.

## 3. Pregled snimaka
Pogledaj **svaki** snimak (Read na PNG), ne samo tabelu. Za svaki ekran ocijeni:
- raspored: šta se preklapa, lomi ili gubi na užoj širini, prazan prostor koji gura važno ispod ekrana;
- brojevi i tabele: poravnanje iznosa udesno, jednak broj decimala, razdvajanje hiljada, zaglavlje vidljivo kod dugih tabela;
- dosljednost: ista radnja ima isto dugme i boju na svim ekranima, poruke istim tonom, isti nazivi kao u `docs/POJMOVI.md`;
- formulari: redoslijed polja prati posao korisnika, oznake uz polja, greška uz polje na koje se odnosi;
- rad samo tastaturom: tab redoslijed i vidljiv fokus (provjeri ručno na 2–3 ključna formulara kroz Playwright `keyboard.press('Tab')` ako je potrebno);
- uloge: korisnik ne vidi meni ili dugme za radnju koju ne smije izvršiti.

## 3b. Stanja, interakcije i cjelina (ovdje pregledi najčešće propuštaju)
Snimak početnog stanja s demo podacima nije dovoljan. Ljudski stručnjak prolazi i ovo; snimi ručno (Playwright klik/unos, ili `--ekran` sa posebnom putanjom) bar za ključne ekrane:
- **Stanja:** prazno, puno (dugi nazivi, 50+ redova), greška validacije, učitavanje, prvi start, otvoren dijalog, otvoren bočni panel ili meni, poslije poništavanja (Undo).
- **Tekst i veličina:** najduži jezik/naziv, uvećan font (browser zoom 200 % ili sistemski font), najuža i najšira ciljna širina.
- **Mapa funkcija:** tabela funkcija → ekran → broj klikova od početnog ekrana → povezane funkcije i gdje su. Traži: povezane radnje razbacane po ekranima, istu radnju pod dva naziva, važnu radnju dublje od 3 klika, rijetku radnju na najvidljivijem mjestu, "Podešavanja" kao skladište.
- **Isti podatak na više mjesta:** isti broj/mjera prikazan na dva ekrana (panel, tabela, izvoz, PDF, narudžba) mora biti isti. Uporedi ih na istom primjeru; razlika je 🔴 (npr. panel pokazuje mjeru prije korekcija, tabela poslije).
- **Hijerarhija:** jedna glavna radnja po ekranu i ona je najuočljivija; grupisanje po blizini i poravnanju; plutajuće dugme ne prekriva sadržaj na dnu skrola.
- **Kognitivni prolaz:** 3–5 najčešćih zadataka korak po korak: zna li korisnik šta da uradi, vidi li kontrolu, razumije li natpis, vidi li da je uspjelo?
- **Mjere pristupačnosti** (izvori na dnu): kontrast teksta ≥ 4,5:1 (velik ≥ 3:1), ikone i obrubi ≥ 3:1; dodirna površina ≥ 24×24 CSS px (WCAG 2.2 AA), na telefonu 48×48 dp (Android); značenje ne samo bojom.
- **Desktop (Electron) aplikacija:** `snimci.js` radi po URL-u. Za Electron pokreni aplikaciju preko Playwrighta (`const { _electron } = require('playwright'); const app = await _electron.launch({ args: ['.'] }); const page = await app.firstWindow();`) i prođi iste ekrane ručno, ili navedi u izvještaju da desktop dio nije snimljen.

Ocjenjuj u odvojenim prolazima (raspored i hijerarhija → mapa funkcija → pristupačnost → tekst), pa spoji; jedan prolaz propušta više.

## 4. Izvještaj
`docs/provjere/IZGLED-<YYYY-MM-DD>.md` (ili mjesto koje projekt koristi), bez izmjene koda:
1. Sažetak u 3–5 rečenica.
2. Prijedlozi rangirani po važnosti (🔴 smeta radu ili pristupačnosti, 🟡 dosljednost i čitljivost, 🟢 dorada). Uz svaki: ekran(i), širina, uloga, šta je problem, prijedlog i koji token ili komponenta se mijenja. Grupiši isti problem s više ekrana u jednu stavku.
3. Pristupačnost po pravilu iz axe-a (kritično i ozbiljno prvo).
4. Mapa funkcija (iz 3b) i nalazi o povezanosti funkcija.
5. Šta nije provjereno (ekrani bez podataka, uloge bez demo naloga, stanja koja nisu snimljena, Lighthouse iza prijave). Svaki ekran ima bar jedan red: nalaz ili "provjereno, bez nalaza".

Korisniku pošalji sažetak, 2–3 najvažnija prijedloga i link na izvještaj. Za novi izgled ponudi `/mockup-izgleda`, a za ispravke `/ui-izmjena`.

## --regresija (tek kad je izgled usvojen)
Vizuelni regresijski testovi pamte kako ekrani izgledaju i padnu kad izmjena nešto slučajno pomjeri. Prije usvajanja izgleda samo smetaju, jer se svaka namjerna izmjena javlja kao greška.
- Dodaj ih u test alat projekta (Playwright `expect(page).toHaveScreenshot()`, ili ekvivalent za Python), za ključne ekrane i jednu do dvije širine, s istim maskama kao `sakrij`.
- Referentne snimke (baseline) pravi u istom okruženju u kojem će testovi raditi (isti OS i fontovi), inače padaju zbog razlike u iscrtavanju.
- Nove ili promijenjene referentne snimke usvoji **tek uz korisnikov OK**, nakon što ih vidi.
- U CI ih stavi odvojeno od brzih testova; ako projekt nema CI, dodaj ih u obavezne provjere samo ako su stabilni lokalno.

## Učenje (poslije svakog pregleda)
Skill ne uči sam. Lekcije i novo znanje idu u `ZNANJE-UX-APLIKACIJA.md` (sekcija 6, a šire u 2–4). Svaka greška koju korisnik nađe **poslije** ovog pregleda je promašaj: dopiši ga u "Promašaji" (datum, projekat, šta, koja provjera bi ga uhvatila) i, ako treba, novu provjeru u 3b, u istom PR-u u `claude-plugins` (verzija plugina gore). Pravila koja se mijenjaju (WCAG, Android, Material) provjeri na zvaničnom izvoru u trenutku korištenja.

## Promašaji (provjeri svaki put)
- 2026-11 (Pet Meds, Lažni trag): snimci stariji od zadnje izmjene izgleda; pregled je ocjenjivao stari izgled. Snimaj iz zadnjeg commita i navedi ga.
- 2026-11 (Pet Meds): plutajuće dugme je prekrivalo kvačicu na dnu liste; snimi dno svakog skrolanog ekrana.
- 2026-11 (Pet Meds): poslije više propuštenih dana vidjela se najstarija stavka, a današnja ne; snimi stanje "poslije pauze od N dana".
- 2026-11 (KL Pro): panel dijela je pokazivao mjeru reza prije korekcija, a tabela i narudžba poslije; vidi "Isti podatak na više mjesta".
- 2026-11 (KL Pro): forma je za L-ugaoni govorila "preko", a krojna lista je rezala "između"; natpis u formi uporedi s izlazom (lista, PDF).

## Izvori
- WCAG 2.2 (kontrast 1.4.3/1.4.11, cilj 2.5.8): https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/
- Android pristupačnost (48 dp, kontrast): https://developer.android.com/guide/topics/ui/accessibility/apps
- NN/g heuristike i težina problema: https://www.nngroup.com/articles/ten-usability-heuristics/ · https://www.nngroup.com/articles/how-to-rate-the-severity-of-usability-problems/
- Playwright Electron: https://playwright.dev/docs/api/class-electron
