// Faza 3: A/B računica, provjera landinga i šablon varijante bez kolačića.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { sampleSize, compare, normCdf } = require('../lib/ab-stats');
const { checkLanding } = require('../lib/landing-check');
const landing = require('../landing');
const ab = require('../ab');

const TEMPLATE = fs.readFileSync(path.join(__dirname, '..', '..', 'templates', 'ab-varijanta.html'), 'utf8');

test('veličina uzorka odgovara standardnoj formuli', () => {
  assert.ok(Math.abs(normCdf(1.959964) - 0.975) < 1e-4);
  // 5 % → 6,5 %: standardni kalkulatori daju oko 3 800 po varijanti
  const n = sampleSize(0.05, 0.065);
  assert.ok(n > 3700 && n < 3900, String(n));
  assert.ok(sampleSize(0.05, 0.10) < n);
  assert.throws(() => sampleSize(0.05, 0.05), /različite/);
});

test('rezultat: velika razlika je stvarna, mala nije', () => {
  assert.strictEqual(compare({ n: 2000, k: 60 }, { n: 2000, k: 110 }).significant, true);
  const small = compare({ n: 300, k: 10 }, { n: 300, k: 13 });
  assert.strictEqual(small.significant, false);
  assert.ok(small.p > 0.3);
  assert.throws(() => compare({ n: 10, k: 11 }, { n: 10, k: 1 }), /konverzije/);
});

test('ab.js velicina upozori kad test traje predugo', () => {
  const out = [];
  ab.main(['velicina', '--osnova', '0.05', '--razlika', '30', '--dnevno', '30'], { log: (s) => out.push(s) });
  assert.match(out[0], /nema smisla/);
});

function site(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pl-land-'));
  for (const [name, body] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), body);
  }
  return dir;
}
const GC = '<script data-goatcounter="https://x.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>';

test('provjera landinga: pokvaren link, tuđi Play package i TODO su greške', () => {
  const dir = site({
    'index.html': `<html>${GC}<a href="privacy.html">p</a><a href="nema.html">x</a><img src="img/a.png">
      <a class="btn" href="https://play.google.com/store/apps/details?id=com.drugi.app">Play</a> TODO-kontakt</html>`,
    'privacy.html': `<html>${GC}</html>`,
    'google0123abcd.html': 'google-site-verification',
  });
  const r = checkLanding(dir, { pkg: 'com.primjer.app' });
  assert.strictEqual(r.files, 2);
  assert.ok(r.errors.some((e) => /nema\.html/.test(e)));
  assert.ok(r.errors.some((e) => /img\/a\.png/.test(e)));
  assert.ok(r.errors.some((e) => /com\.drugi\.app/.test(e)));
  assert.ok(r.errors.some((e) => /TODO-/.test(e)));
  assert.ok(r.warnings.some((w) => /bez data-event/.test(w)));
  assert.ok(r.warnings.some((w) => /utm_source/.test(w)));
});

test('provjera landinga: ispravan Play link sa UTM-om i A/B testom prolazi bez upozorenja', () => {
  const play = 'https://play.google.com/store/apps/details?id=com.primjer.app&amp;referrer=utm_source%3Dlanding%26utm_campaign%3Dnaslov';
  const dir = site({
    'index.html': `<html data-ab-test="naslov">${TEMPLATE}${GC}<h1 data-ab="a">A</h1><h1 data-ab="b">B</h1>
      <a class="btn" href="${play}" data-event="click-google-play">Play</a></html>`,
  });
  const r = checkLanding(dir, { pkg: 'com.primjer.app' });
  assert.deepStrictEqual(r.errors, []);
  assert.deepStrictEqual(r.warnings, []);
});

test('A/B test bez varijante B ili bez skripte je greška', () => {
  const dir = site({ 'index.html': `<html data-ab-test="t">${GC}<h1 data-ab="a">A</h1></html>` });
  const r = checkLanding(dir, {});
  assert.ok(r.errors.some((e) => /data-ab="b"/.test(e)));
  assert.ok(r.errors.some((e) => /ab-varijanta/.test(e)));
});

test('šablon varijante ne koristi kolačiće ni spremanje na uređaj', () => {
  assert.ok(!/document\.cookie|localStorage|sessionStorage|indexedDB/.test(TEMPLATE.replace(/<!--[\s\S]*?-->/g, '')));
  assert.match(TEMPLATE, /Math\.random\(\) < 0\.5/);
});

test('krediti: broji commitove koji mijenjaju landing ovog mjeseca', () => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'pl-kred-'));
  const g = (...a) => execFileSync('git', a, { cwd: repo, stdio: 'ignore' });
  g('init', '-q'); g('config', 'user.email', 't@t'); g('config', 'user.name', 't');
  fs.writeFileSync(path.join(repo, 'netlify.toml'), '[build]\n  publish = "web"\n');
  fs.mkdirSync(path.join(repo, 'web'));
  fs.writeFileSync(path.join(repo, 'web', 'index.html'), '1'); g('add', '-A'); g('commit', '-qm', 'a');
  fs.writeFileSync(path.join(repo, 'web', 'index.html'), '2'); g('commit', '-qam', 'b');
  fs.writeFileSync(path.join(repo, 'README'), 'x'); g('add', '-A'); g('commit', '-qm', 'c');
  const out = [];
  assert.strictEqual(landing.main(['krediti'], { cwd: repo, log: (s) => out.push(s) }), 0);
  assert.match(out[0], /2 objava × 15 = 30 od 300/);
});
