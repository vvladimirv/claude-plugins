# Znanje: UX i UI aplikacija (zajedničko za sve projekte)

Čitaju ga `/provjera-izgleda`, agent `ux-recenzent` (kad je project-quality instaliran) i sočiva Laba, **prije** traženja po internetu. Model je isti kao `ZNANJE-DIZAJNA-IGARA.md`: svaka stavka je **IZVOR** (link, datum provjere), **ISKUSTVO** (izmjereno ili nađeno u našim projektima) ili **SUD** (procjena). Na internet se ide samo za ono čega ovdje nema ili je starije od godinu dana; novo se upiše nazad (PR u `claude-plugins`, verzija plugina gore). Struka projekta (npr. stolarija u KL Pro) je u samom projektu (`DOMAIN_RULES`, ADR-ovi) i čita se uz ovo.

## 1. Okviri za gledanje
- **Nielsenovih 10 heuristika**: vidljivost stanja, jezik korisnika, kontrola i poništavanje, dosljednost, sprečavanje grešaka, prepoznavanje umjesto pamćenja, efikasnost, minimalizam, poruke o greškama, pomoć. IZVOR: https://www.nngroup.com/articles/ten-usability-heuristics/ (2026-12-04)
- **Težina problema 0–4** (0 nije problem, 1 kozmetika, 2 manji, 3 veliki, 4 katastrofa, popraviti prije izdanja); kombinacija učestalosti, uticaja i ponavljanja. Ocjene jednog ocjenjivača su nepouzdane, prosjek tri je zadovoljavajući. IZVOR: https://www.nngroup.com/articles/how-to-rate-the-severity-of-usability-problems/ (2026-12-04)
- **Kognitivni prolaz**: za svaki korak zadatka: zna li korisnik šta da uradi, vidi li kontrolu, poveže li je s ciljem, vidi li da je uspjelo. SUD: najbolji alat za "raspored funkcija ne prati posao".

## 2. Mjere (provjerljivo)
- Kontrast teksta ≥ 4,5:1; velik tekst (≥ 18 pt ili bold ≥ 14 pt) ≥ 3:1; ikone i obrubi prema pozadini ≥ 3:1. IZVOR: https://developer.android.com/guide/topics/ui/accessibility/apps , WCAG 1.4.3/1.4.11 (2026-12-04)
- Dodirna površina na Androidu ≥ 48×48 dp, razmak ~8 dp. IZVOR: isti link Android (2026-12-04)
- Web/desktop: cilj ≥ 24×24 CSS px ili dovoljan razmak (WCAG 2.2 2.5.8, AA); 44×44 je AAA (2.5.5). IZVOR: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum (2026-12-04)
- Donja navigacija (Material 3): 3–5 jednako važnih odredišta; više od 5 → drawer, ali je lošiji na telefonu. IZVOR: https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-and-nav-patterns (2026-12-04)
- Android 15+ (targetSdk 35): edge-to-edge je obavezan; boje status/navigacione trake se ne poštuju; sadržaj se odmiče od traka preko insetsa. IZVOR: https://developer.android.com/about/versions/15/behavior-changes-15 (2026-12-04)
- Uvećan font 200 %: ništa odsječeno ni preklopljeno. SUD (WCAG 1.4.4 traži 200 % za tekst na webu).

## 3. Raspored i grupisanje funkcija
- Jedna glavna radnja po ekranu, vizuelno najjača. SUD.
- Povezane radnje zajedno (blizina, isti panel); česta radnja ispred rijetke; "Podešavanja" nisu skladište funkcija koje nemaju mjesto. SUD.
- Važna radnja najviše 3 dodira/klika od početnog ekrana. SUD (pravilo palca, ne standard).
- Ista radnja = isti naziv, ikona i mjesto na svim ekranima (heuristika "dosljednost"). IZVOR: NN/g gore.
- Isti podatak prikazan na više mjesta mora imati isti broj i istu jedinicu. ISKUSTVO: KL Pro 2026-11 (ADR 0155).
- Natpis u formi mora opisivati ono što izlaz stvarno radi. ISKUSTVO: KL Pro 2026-11 (ADR 0142, "preko" vs "između").

## 4. Tipične greške koje pregledi propuštaju (ISKUSTVO)
- Pregled samo početnog stanja s demo podacima; ne vide se dijalozi, paneli, greške, prazno, dugi tekst. (KL Pro, Pet Meds 2026-11)
- Pregled samo diffa; cjelina ekrana i mapa funkcija se ne vide. (ux-recenzent, 2026-12)
- Snimci stariji od zadnje izmjene izgleda. (Pet Meds, Lažni trag 2026-11)
- Plutajuće dugme prekriva kontrolu na dnu liste. (Pet Meds 2026-11)
- Kvačica koja gasi upozorenje, a ne mijenja podatke; polja koja nigdje nemaju učinak. (KL Pro ADR 0145, 0162)
- Automatika ("složi sve") pravi stanje koje validator iste aplikacije proglasi greškom. (KL Pro ADR 0143)
- Kopija/duplikat gubi polja. (KL Pro ADR 0150)
- Masovna radnja ("označi sve") spaja stavke samo po vremenu, pa jednim dodirom upiše i ono što se potvrđuje pojedinačno (vakcina, pregled). Provjeri koje vrste ulaze u svaku masovnu radnju. (Pet Meds 2026-12)
- Masovna ili teško povratna radnja na jedan dodir bez potvrde ("mark all N as given" odmah upisao sve lijekove; Undo nestane za par sekundi). Za svaku radnju koja mijenja više zapisa: dodirni je jednom i provjeri da prije upisa postoji potvrda sa spiskom ili Undo koji ostaje. Botovi ovo ne vide (slučajan zapis je ispravan podatak), a Lab persone ne dodiruju slučajno. (Pet Meds 2026-12, našao vlasnik na telefonu)
- Zadani izbor u čarobnjaku ("ne znam") pravi obavezu za danas za sve stavke; snimi ekran odmah poslije prvog pokretanja sa zadanim izborima. (Pet Meds 2026-12)
- Ikone statusne trake bijele na svijetloj pozadini (edge-to-edge bez `SystemUiOverlayStyle`); izmjeri kontrast piksela iza sata. (Pet Meds 2026-12, 1,16:1)

## 5. Kontrolna lista (kratko)
1. Svi ekrani i stanja snimljeni iz zadnjeg commita?
2. Mapa funkcija: povezano zajedno, česte radnje blizu, nema duplih naziva?
3. Kognitivni prolaz 3–5 glavnih zadataka?
4. Mjere iz sekcije 2 (kontrast, cilj, font 200 %, insets)?
5. Isti podatak isti na svim mjestima; natpis = ponašanje?
6. Sekcija 4 prođena stavka po stavka?
7. Svaki ekran ima red u izvještaju (nalaz ili "bez nalaza")?

## 6. Lekcije (dopunjava se poslije svakog pregleda)
Format: datum, projekat, šta je propušteno ili naučeno, koja provjera bi to uhvatila. Lekcija koja vrijedi šire ide i u sekciju 2–4.
- 2026-12-04 (KL Pro): greške iz "Pregleda svih funkcija" (ADR 0141–0164) su uglavnom logika i dosljednost između ekrana, ne izgled; zato je uvedena 3e u `/dubinska-provjera` i 3b u `/provjera-izgleda`. Vladine primjedbe na izgled i raspored KL Pro nisu zapisane; kad ih zapiše, idu ovdje.
- 2026-12-05 (Pet Meds, Flutter Android): `snimci.js` radi samo u pregledniku; za mobilnu aplikaciju snimaj na emulatoru preko `adb shell screencap` i `uiautomator dump` (granice elemenata u px za mjere dodirnih površina), a stanja proizvedi kroz aplikaciju (prvi start, plan, font 200 % preko `settings put system font_scale 2.0`, tamna tema preko `cmd uimode night yes`). Za snimke gradi `--profile --target-platform android-x64`: debug APK sa ovog Windowsa nije imao `libdartjni.so` i rušio se na startu (provjeri `lib/*/libdartjni.so` u APK-u). Ne šalji `adb input keyevent` u Flutter aplikaciju na emulatoru: tri puta je izazvao "isn't responding" (čekanje na KeyEvent), pa koristi dodire.
- 2026-12-05 (Pet Meds): pregled je kod "Confirm all" provjerio samo koje vrste termina ulaze, a propustio da jedan dodir bez potvrde upisuje sve; vlasnik je to našao na telefonu. Provjera koja bi to uhvatila: za svaku masovnu radnju jedan stvarni dodir pa pogled u historiju (dodato u sekciju 4).
- 2026-12-06 (Pet Meds): popravka jedne masovne radnje ("Confirm all") nije provjerila druge iste vrste; "Clear N unmarked" je i dalje jednim dodirom sklanjao propuštene vakcine. Provjera: prije pregleda nađi sve masovne radnje u kodu (pozivi koji upisuju listu zapisa) i za svaku jedan dodir + snimak poslije. Flutter bez emulatora: widget test sa `matchesGoldenFile` i lažnim komparatorom daje snimke za 12 varijanti za ~1,5 min, ali bez sistemskih traka.
