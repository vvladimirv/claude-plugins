# 0002: Sedmi plugin „project-launch“ (objava i marketing aplikacija)

**Datum:** 2026-12-22 · **Status:** prihvaćeno

## Kontekst
Vlasnik pravi više aplikacija za Google Play, a objavu i promociju radi ručno, posebno za svaku.
Pet Meds Reminder je javno na Playu od 2026-12-12 (1.4.0, versionCode 11) i to već pokazuje:
`docs/OBJAVA-KORAK-PO-KORAK.md`, `docs/play/` (tekstovi na 6 jezika, posebne stranice, promo
kodovi, kanali) i ADR 0038 (mjera uspjeha s Playa) su stanje marketinga, pisano i održavano rukom.
Isti posao čeka svaku sljedeću aplikaciju.

Plan sa provjerom mogućnosti: https://claude.ai/artifact/BTfzejjPH1YdkAGChBkwif (2026-12-19).
Provjereno u zvaničnom opisu Play Developer API-ja (`androidpublisher` v3, revizija 2026-12-16):
API pokriva upload AAB-a, trackove i postupni rollout (`status`, `userFraction`), „šta je novo“,
tekstove i slike glavne stranice po jeziku, testere, recenzije (čitanje i odgovor), proizvode i
narudžbe. **Ne pokriva:** store listing eksperimente, posebne stranice (`listing=…`), promo kodove
ni zahtjev za Production. `edits.commit` bez parametra radi `CANCEL_IN_REVIEW_AND_SUBMIT`.

## Odluka
Pravi se sedmi plugin `plugins/project-launch` u marketplaceu `moji-pluginsi`.

**Podjela**
- Plugin nosi ono što se ponavlja: skillove (plan izdanja, tekstovi za store i „šta je novo“,
  odgovori na recenzije, sedmični izvještaj prema cilju aplikacije, landing, plan A/B testa) i
  skriptu `play.js` za Play Developer API (Node bez npm zavisnosti, kao hookovi).
- Stanje svake aplikacije ostaje u njenom repou (`docs/play/`, `docs/marketing/`). Poseban
  claude.ai projekat za marketing se ne pravi dok nema 2–3 objavljene aplikacije.

**Granice (važe za svaku verziju)**
- Production ne dira ni plugin ni servisni nalog. Servisni nalog nema pravo za Production; plugin
  piše samo u internal i closed track, a vlasnik u Play Consoleu unaprijedi release u Production
  i pokreće rollout. (Plan je predviđao Production release kao `draft`; to otpada jer bi tražilo
  pravo za Production. Da li se nacrt može napraviti bez tog prava nije provjereno.)
- Svaki commit edita ide poslije `edits.validate`, sa izričito postavljenim
  `changesInReviewBehavior`, i sa pregledom razlike koju vlasnik vidi prije slanja.
- Odgovor na recenziju se šalje tek kad ga vlasnik odobri.
- Ključ servisnog naloga i drugi ključevi nikad u repou: lokalni fajl van repoa ili tajna cloud
  okruženja.
- Masovno slanje mejlova (Brevo) čeka vlastitu domenu i listu sa pristankom; do tada samo nacrti
  pojedinačnih poruka.
- A/B u aplikaciji (Firebase) se ne nudi aplikaciji koja obećava „no analytics“ (Pet Meds), jer
  Firebase A/B traži Google Analytics.

**Faze:** 0 odluka i pristupi · 1 samo čitanje i nacrti · 2 pisanje u test trackove, listing i
odgovori · 3 landing i A/B · 4 mejl kampanje. Svaka faza se prvo provjeri na Pet Meds Reminderu.

## Razmotrene alternative
| Opcija | Zašto ne |
|---|---|
| Poseban claude.ai projekat „Objava i marketing“ sa stanjem svih aplikacija | Dupliralo bi stanje koje Pet Meds već drži u repou; sesija u repou aplikacije ne bi vidjela marketing. Ostaje opcija kad bude više aplikacija. |
| Gotovi alati (fastlane supply, Gradle Play Publisher) | Rade samo upload i listing; ne pokrivaju recenzije, izvještaj ni pravila vlasnika, a traže Ruby ili Gradle podešavanje po projektu. `play.js` je mali i radi i za Flutter i za Godot. |
| Servisni nalog sa pravom za Production, a zaštita samo u skripti i hooku | Hook nije sandbox (vidi Ograničenja u STATUS.md); greška ili prompt bi mogli pokrenuti rollout. Pravo koje ne postoji je jača zaštita. |
| Proširiti `project-memory` (`/objavi`, `/izdanje`) | Ti skillovi su za pokretanje aplikacije i git izdanje; Play API, ključevi i marketing su druga tema i drugačiji rizik. |
| Firebase Remote Config + A/B u aplikaciji kao standard | Traži Google Analytics, što krši obećanje privatnosti Pet Medsa. Ostaje opcija za aplikaciju koja već ima analitiku, uz svoj ADR u toj aplikaciji. |

## Posljedice
- Dobijamo: jedan alat za objavu za svaku aplikaciju; sedmični pregled recenzija i instalacija
  prema cilju (za Pet Meds ADR 0038, rok 2027-03-12); Production ostaje tehnički u rukama vlasnika.
- Plaćamo: sedmi plugin za održavanje (verzija, hash, testovi, `/zdravlje` broji sedam); servisni
  nalog i ključ koji treba čuvati i jednom godišnje provjeriti; Production rollout i postupno
  povećanje procenta ostaju ručni u Play Consoleu.
- Mreža: cloud sesije dosežu `*.googleapis.com`, pa `play.js` radi i u cloudu uz ključ kao tajnu
  okruženja. Brevo i GoatCounter nisu na listi dozvoljenih adresa (rade lokalno).
- Otvoreno prije faze 1: tačni nazivi prava u Play Consoleu za servisni nalog i da li „Managed
  publishing“ mijenja ponašanje commita kroz API (provjeriti prvim commitom na internal tracku).

## Dopuna 2026-12-27: A/B na landingu bez kolačića
Netlify split testing postavlja kolačić `nf_ab`, a za A/B kolačiće izvori se ne slažu oko toga da li u EU traže pristanak. Zato plugin podrazumijevano koristi A/B bez kolačića (`templates/ab-varijanta.html`): varijanta se bira na svakom učitavanju i ništa se ne sprema na uređaj, a posjete i klikovi idu kao GoatCounter događaji. Cijena: posjetilac koji se vrati može vidjeti drugu varijantu, pa se mjeri po posjeti, ne po osobi. Netlify split ostaje opcija tek uz odluku vlasnika o kolačiću, u ADR-u projekta.
