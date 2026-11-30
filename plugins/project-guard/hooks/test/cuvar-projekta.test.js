// Čuvar projekta tokom rada: chat van projekta, „već urađeno“ i blaži čuvar obima bez docs/VIZIJA.md.
const h = require('./helpers');
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const { run } = require('../guard');
const duplicate = require('../lib/duplicate');

const ctx = (out) => (out && out.hookSpecificOutput ? out.hookSpecificOutput.additionalContext : '');
const prompt = (root, text, sid = 'A') => run({ hook_event_name: 'UserPromptSubmit', cwd: root, session_id: sid, prompt: text });
const start = (root) => run({ hook_event_name: 'SessionStart', cwd: root, session_id: 'S', source: 'startup' });

test('van projekta: korijen projekata dobija jednu liniju i /gdje-smo na startu', () => {
  const out = ctx(start(h.DEV));
  assert.match(out, /Van projekta/);
  assert.match(out, /\/gdje-smo/);
  assert.doesNotMatch(out, /Čuvar obima/);
});

test('van projekta: folder sa dva git repoa ispod je pregled, folder projekta nije', () => {
  const parent = path.join(h.BASE, 'drugi-korijen');
  for (const n of ['a', 'b']) fs.mkdirSync(path.join(parent, n, '.git'), { recursive: true });
  assert.match(ctx(start(parent)), /Van projekta/);
  const proj = h.project({ marker: true, commit: true });
  assert.doesNotMatch(ctx(start(proj)), /Van projekta/);
});

test('van projekta: podsjetnik na zahtjev za rad samo jednom po sesiji, pitanje bez njega', () => {
  assert.match(ctx(prompt(h.DEV, 'dodaj izvoz u PDF', 'V1')), /nije u folderu projekta/);
  assert.doesNotMatch(ctx(prompt(h.DEV, 'dodaj izvoz u PDF', 'V1')), /nije u folderu projekta/);
  assert.strictEqual(prompt(h.DEV, 'kako radi git?', 'V2'), null);
});

test('već urađeno: sličan commit ili ADR se kaže, nepovezan zahtjev ne', () => {
  const root = h.project({ marker: true, commit: true, files: { 'docs/adr/0003-izvoz-izvjestaja-pdf.md': '# ADR' } });
  h.write(root, 'a.txt', 'a');
  h.git(root, 'add', '-A');
  h.git(root, 'commit', '-qm', 'feat: mjesečni izvještaj troškova u PDF');
  duplicate.warm(root); // kao start sesije: naslovi commitova se čuvaju 10 min
  const out = ctx(prompt(root, 'napravi mjesečni izvještaj troškova'));
  assert.match(out, /već urađeno/);
  assert.match(out, /git log: „\w+ feat: mjesečni izvještaj troškova u PDF“/);
  assert.match(ctx(prompt(root, 'provjeri izvoz izvještaja u PDF')), /docs\/adr/);
  assert.strictEqual(prompt(root, 'napravi login ekran sa lozinkom'), null);
  assert.strictEqual(prompt(root, 'šta je izvještaj troškova?'), null); // pitanje nije zahtjev za rad
});

test('već urađeno: naslovi commitova se čitaju iz keša, git log se ne zove na svaki zahtjev', () => {
  const root = h.project({ marker: true, commit: true });
  duplicate.warm(root); // keš bez commita koji slijedi
  h.write(root, 'a.txt', 'a');
  h.git(root, 'add', '-A');
  h.git(root, 'commit', '-qm', 'feat: mjesečni izvještaj troškova u PDF');
  assert.strictEqual(prompt(root, 'napravi mjesečni izvještaj troškova'), null);
  duplicate.warm(root); // novi start sesije osvježi keš
  assert.match(ctx(prompt(root, 'napravi mjesečni izvještaj troškova')), /git log: „/);
});

// Commit čiji hash počinje sa 8 cifara: mijenja se samo vrijeme commita dok takav ne ispadne (~40 pokušaja).
function commitWithDigitHash(root, subject) {
  const read = (args, input) => execFileSync('git', args, { cwd: root, input, encoding: 'utf8' }).trim();
  const head = ['tree ' + read(['write-tree']), 'parent ' + read(['rev-parse', 'HEAD'])];
  for (let time = 1700000000; time < 1700100000; time += 1) {
    const who = `t <t@t> ${time} +0000`;
    const body = Buffer.from([...head, `author ${who}`, `committer ${who}`, '', subject, ''].join('\n'));
    const store = Buffer.concat([Buffer.from(`commit ${body.length}`), Buffer.alloc(1), body]);
    const sha = crypto.createHash('sha1').update(store).digest('hex');
    if (!/^[0-9]{8}/.test(sha)) continue;
    assert.strictEqual(read(['hash-object', '-t', 'commit', '-w', '--stdin'], body), sha);
    read(['update-ref', 'HEAD', sha]);
    return read(['rev-parse', '--short', 'HEAD']);
  }
  throw new Error('nema hasha sa 8 početnih cifara');
}

test('već urađeno: hash iz git loga ostaje cijeli i kad su mu početni znakovi cifre', () => {
  const root = h.project({ marker: true, commit: true });
  const short = commitWithDigitHash(root, 'feat: mjesečni izvještaj troškova u PDF');
  assert.match(short, /^[0-9]+$/);
  const out = ctx(prompt(root, 'napravi mjesečni izvještaj troškova'));
  assert.ok(out.includes(`git log: „${short} feat: mjesečni izvještaj troškova u PDF“`), out);
});

test('već urađeno: STATUS „Sljedeće“ je plan i ne broji se, „Radi“ se broji', () => {
  const status = '# STATUS\n## Radi\n- uvoz bankovnih izvoda iz CSV\n## Sljedeće\n1. rezervna kopija baze na disk\n';
  const root = h.project({ marker: true, files: { 'STATUS.md': status } });
  assert.match(ctx(prompt(root, 'dodaj uvoz bankovnih izvoda')), /STATUS\.md: „uvoz bankovnih izvoda iz CSV“/);
  assert.strictEqual(prompt(root, 'napravi rezervnu kopiju baze'), null);
});

test('već urađeno: ideje i znanje iz ličnog sloja, i van projekta', () => {
  h.write(h.DEV, 'ideje/IDEJE.md', '# Ideje\n- podsjetnik za vakcine ljubimaca na telefonu\n');
  h.write(h.DEV, 'claude-licno/znanje/INDEX.md', '| putanja | tema |\n| tehnika/electron.md | electron run as node zamka |\n');
  assert.match(ctx(prompt(h.DEV, 'napravi podsjetnik za vakcine', 'V3')), /ideje: „podsjetnik za vakcine/);
  const root = h.project({ marker: true });
  assert.match(ctx(prompt(root, 'popravi electron zamku sa run as node')), /znanje\/INDEX\.md/);
});

test('već urađeno: „prijedlog“ nije „prije“, a dug zahtjev traži 3 zajednička korijena', () => {
  const root = h.project({ marker: true, files: { 'STATUS.md': '## Radi\n- upozorenje prije kraja sesije\n- uvoz izvoda banke\n' } });
  assert.strictEqual(prompt(root, 'dodaj prijedlog provjera na kraju sesije'), null);
  assert.strictEqual(prompt(root, 'napravi uvoz izvoda za drugu banku sa novim formatom datuma i iznosa'), null);
  assert.match(ctx(prompt(root, 'napravi uvoz izvoda banke')), /uvoz izvoda banke/);
});

test('već urađeno: korijen riječi hvata padeže, a jedna ključna riječ nije dovoljna', () => {
  assert.ok(duplicate.stems('izvještaja troškovima').has('izvjes'));
  const root = h.project({ marker: true, files: { 'STATUS.md': '## Radi\n- izvještaj\n' } });
  assert.strictEqual(prompt(root, 'napravi izvještaj'), null);
});

test('blaži čuvar obima: projekat bez VIZIJA.md i bez kickstarta dobija jednu liniju na startu', () => {
  const own = h.project({ commit: true, files: { '.claude/bez-kickstarta': '' } });
  assert.match(ctx(start(own)), /Čuvar obima \(bez docs\/VIZIJA\.md\)/);
  const withScope = h.project({ marker: true, files: { 'docs/VIZIJA.md': '## Obim\n- budžet\n' } });
  assert.doesNotMatch(ctx(start(withScope)), /bez docs\/VIZIJA/);
});
