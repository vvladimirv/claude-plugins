const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { generateKeyPairSync } = require('node:crypto');
const { execFileSync } = require('node:child_process');

const { createClient, allowed } = require('../lib/play-api');
const { resolveKeyPath, resolvePackage } = require('../lib/config');
const { checkLengths } = require('../lib/limits');
const { main, simplifyReviews } = require('../play');

const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const PEM = privateKey.export({ type: 'pkcs8', format: 'pem' });
const KEY = { type: 'service_account', client_email: 'bot@proba.iam.gserviceaccount.com', private_key: PEM };
const PKG = 'com.primjer.app';

// Lažni Google: bilježi pozive, vraća odgovore po putanji.
function fakeFetch(routes = {}) {
  const calls = [];
  const fn = async (url, opts = {}) => {
    const method = opts.method || 'GET';
    calls.push({ method, url, body: opts.body });
    if (url.startsWith('https://oauth2.googleapis.com/token')) return res(200, { access_token: 'tok' });
    const p = url.split(`/applications/${PKG}`)[1].split('?')[0];
    if (method === 'POST' && p === '/edits') return res(200, { id: 'e1' });
    if (method === 'DELETE') return res(204, '');
    const hit = routes[`${method} ${p}`];
    if (hit instanceof Error) return res(500, { error: { message: hit.message } });
    return res(200, hit || {});
  };
  fn.calls = calls;
  return fn;
}
const res = (status, body) => ({ ok: status < 300, status, text: async () => (typeof body === 'string' ? body : JSON.stringify(body)) });

test('faza 1 dozvoljava samo čitanje, otvaranje i brisanje edita', () => {
  assert.ok(allowed('GET', '/edits/e1/tracks'));
  assert.ok(allowed('POST', '/edits'));
  assert.ok(allowed('DELETE', '/edits/e1'));
  assert.ok(!allowed('POST', '/edits/e1:commit'));
  assert.ok(!allowed('PUT', '/edits/e1/tracks/production'));
  assert.ok(!allowed('PATCH', '/edits/e1/listings/en-US'));
  assert.ok(!allowed('POST', '/reviews/r1:reply'));
});

test('trackovi: edit se otvori, pročita i obriše, bez commita', async () => {
  const f = fakeFetch({ 'GET /edits/e1/tracks': { tracks: [{ track: 'production', releases: [{ status: 'completed', versionCodes: ['13'] }] }] } });
  const c = createClient({ key: KEY, pkg: PKG, fetchFn: f });
  const tracks = await c.tracks();
  assert.strictEqual(tracks[0].track, 'production');
  const api = f.calls.filter((x) => x.url.includes('androidpublisher'));
  assert.deepStrictEqual(api.map((x) => x.method), ['POST', 'GET', 'DELETE']);
  assert.ok(!f.calls.some((x) => x.url.includes(':commit')));
});

test('edit se briše i kad čitanje padne', async () => {
  const f = fakeFetch({ 'GET /edits/e1/listings': new Error('pukao') });
  const c = createClient({ key: KEY, pkg: PKG, fetchFn: f });
  await assert.rejects(c.listings(), /HTTP 500 pukao/);
  assert.ok(f.calls.some((x) => x.method === 'DELETE' && x.url.endsWith('/edits/e1')));
});

test('prijava šalje potpisan JWT, a greška ne sadrži ključ', async () => {
  const calls = [];
  const f = async (url, opts) => { calls.push(opts.body); return res(400, { error: 'invalid_grant', error_description: 'Invalid grant' }); };
  const c = createClient({ key: KEY, pkg: PKG, fetchFn: f });
  const err = await c.tracks().catch((e) => e);
  assert.match(err.message, /prijava servisnog naloga: HTTP 400/);
  assert.ok(!err.message.includes('PRIVATE KEY'));
  const assertion = new URLSearchParams(calls[0]).get('assertion');
  const claim = JSON.parse(Buffer.from(assertion.split('.')[1], 'base64url').toString());
  assert.strictEqual(claim.iss, KEY.client_email);
  assert.strictEqual(claim.scope, 'https://www.googleapis.com/auth/androidpublisher');
});

test('neispravan ključ i package se odbijaju prije mreže', () => {
  assert.throws(() => createClient({ key: { type: 'x' }, pkg: PKG }), /servisnog naloga/);
  assert.throws(() => createClient({ key: KEY, pkg: 'nije package' }), /neispravan package/);
});

test('recenzije: listanje po stranicama i sažetak', async () => {
  let n = 0;
  const f = async (url) => {
    if (url.includes('oauth2')) return res(200, { access_token: 't' });
    n++;
    const page = n === 1
      ? { reviews: [{ reviewId: 'r1', authorName: 'A', comments: [{ userComment: { text: ' Super ', starRating: 5, lastModified: { seconds: String(Math.floor(Date.now() / 1000)) }, reviewerLanguage: 'en', appVersionName: '1.5.0' } }] }], tokenPagination: { nextPageToken: 'x' } }
      : { reviews: [{ reviewId: 'r2', comments: [{ userComment: { text: 'Staro', starRating: 2, lastModified: { seconds: '1000' } } }, { developerComment: { text: 'Hvala' } }] }] };
    return res(200, page);
  };
  const c = createClient({ key: KEY, pkg: PKG, fetchFn: f });
  const all = await c.reviews({ max: 10 });
  assert.strictEqual(all.length, 2);
  const recent = simplifyReviews(all, 7);
  assert.deepStrictEqual(recent.map((r) => r.id), ['r1']);
  assert.strictEqual(recent[0].tekst, 'Super');
  assert.strictEqual(simplifyReviews(all, 0)[1].odgovor, 'Hvala');
});

test('ključ unutar git repoa se odbija, van repoa prihvata', () => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'pl-repo-'));
  execFileSync('git', ['init', '-q'], { cwd: repo });
  const inRepo = path.join(repo, 'kljuc.json');
  fs.writeFileSync(inRepo, JSON.stringify(KEY));
  assert.throws(() => resolveKeyPath({ flag: inRepo, pkg: PKG, cwd: repo }), /unutar git repoa/);
  const outside = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pl-kljuc-')), 'k.json');
  fs.writeFileSync(outside, JSON.stringify(KEY));
  assert.strictEqual(resolveKeyPath({ flag: outside, pkg: PKG, cwd: repo }), outside);
});

test('ključ iz ~/.claude/project-launch.json po packageu, package iz .claude/launch.json', () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'pl-home-'));
  const k = path.join(home, 'k.json');
  fs.writeFileSync(k, '{}');
  fs.mkdirSync(path.join(home, '.claude'));
  fs.writeFileSync(path.join(home, '.claude', 'project-launch.json'), JSON.stringify({ kljucevi: { [PKG]: k } }));
  const proj = fs.mkdtempSync(path.join(os.tmpdir(), 'pl-proj-'));
  fs.mkdirSync(path.join(proj, '.claude'));
  fs.writeFileSync(path.join(proj, '.claude', 'launch.json'), JSON.stringify({ package: PKG }));
  assert.strictEqual(resolvePackage({ cwd: proj }), PKG);
  assert.strictEqual(resolveKeyPath({ pkg: PKG, env: {}, home, cwd: proj }), k);
  assert.throws(() => resolveKeyPath({ pkg: 'com.drugi.app', env: {}, home: proj, cwd: proj }), /nema ključa/);
});

test('dužine: naziv preko 30 znakova je predug, kvačice se broje kao jedan znak', () => {
  const rows = checkLengths({ 'bs-BA': { title: 'Podsjetnik za lijekove ljubimca', shortDescription: 'Čšćžđ' } });
  assert.strictEqual(rows.find((r) => r.field === 'naziv').ok, false);
  assert.strictEqual(rows.find((r) => r.field === 'kratki opis').n, 5);
});

test('CLI duzine: izlaz 1 kad je nešto predugo', async () => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pl-t-')), 't.json');
  fs.writeFileSync(f, JSON.stringify({ 'en-US': { releaseNotes: 'x'.repeat(501) } }));
  const out = [];
  assert.strictEqual(await main(['duzine', f], { log: (s) => out.push(s) }), 1);
  assert.match(out.join('\n'), /PREDUGO en-US šta je novo: 501\/500/);
});
