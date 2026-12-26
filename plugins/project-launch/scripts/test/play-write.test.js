// Faza 2: pisanje samo uz --potvrdi, Production nikad, edit se briše kad nema commita.
const test = require('node:test');
const assert = require('node:assert');
const { allowed, createClient } = require('../lib/play-api');
const { main } = require('../play');
const { KEY, PKG, fakeFetch, tmpFiles } = require('./helpers');

const run = async (argv, f, t) => {
  const out = [];
  const code = await main([...argv, '--package', PKG, '--key', t.key], { cwd: t.dir, fetchFn: f, log: (s) => out.push(s) });
  return { code, out: out.join('\n') };
};

test('pisanje: dozvoljeno samo sa write, Production nikad', () => {
  assert.ok(!allowed('PATCH', '/edits/e1/listings/en-US'));
  assert.ok(allowed('PATCH', '/edits/e1/listings/en-US', { write: true }));
  assert.ok(allowed('PUT', '/edits/e1/tracks/internal', { write: true }));
  assert.ok(allowed('PUT', '/edits/e1/tracks/Pet%20Meds%20Reminder%3A%20Pet%20Care', { write: true }));
  for (const t of ['production', 'Production', '%70roduction', ' production']) {
    assert.ok(!allowed('PUT', `/edits/e1/tracks/${t}`, { write: true }), t);
  }
  assert.ok(allowed('POST', '/edits/e1:commit', { write: true }));
  assert.ok(allowed('POST', '/reviews/r1:reply', { write: true }));
  assert.ok(!allowed('DELETE', '/edits/e1/listings/en-US', { write: true }));
  assert.ok(!allowed('POST', '/edits/e1/tracks/production:promote', { write: true }));
});

test('listing-posalji bez --potvrdi: upis, validate i brisanje, bez commita', async () => {
  const t = tmpFiles({ 'l.json': { 'en-US': { title: 'Petbell', shortDescription: 'Pills on time', releaseNotes: 'x' } } });
  const f = fakeFetch();
  const r = await run(['listing-posalji', t['l.json']], f, t);
  assert.strictEqual(r.code, 0);
  assert.deepStrictEqual(f.api(), ['POST /edits', 'PATCH /edits/e1/listings/en-US', 'POST /edits/e1:validate', 'DELETE /edits/e1']);
  const body = JSON.parse(f.calls.find((c) => c.method === 'PATCH').body);
  assert.deepStrictEqual(body, { language: 'en-US', title: 'Petbell', shortDescription: 'Pills on time' });
  assert.match(r.out, /ništa nije objavljeno/);
});

test('listing-posalji --potvrdi: commit ne poništava izmjene na pregledu', async () => {
  const t = tmpFiles({ 'l.json': { de: { title: 'Petbell' } } });
  const f = fakeFetch();
  const r = await run(['listing-posalji', t['l.json'], '--potvrdi'], f, t);
  assert.strictEqual(r.code, 0);
  const commit = f.calls.find((c) => c.url.includes(':commit'));
  assert.match(commit.url, /changesInReviewBehavior=ERROR_IF_IN_REVIEW/);
  assert.ok(!f.calls.some((c) => c.method === 'DELETE'));
  assert.match(r.out, /POSLANO/);
});

test('predug tekst se odbija prije mreže', async () => {
  const t = tmpFiles({ 'l.json': { fr: { shortDescription: 'x'.repeat(81) } } });
  const f = fakeFetch();
  const r = await run(['listing-posalji', t['l.json'], '--potvrdi'], f, t);
  assert.strictEqual(r.code, 1);
  assert.strictEqual(f.calls.length, 0);
});

test('izdanje: upload na upload adresu, release na test track, bez --potvrdi nema commita', async () => {
  const t = tmpFiles({ 'a.aab': Buffer.from('PK-lazni-bundle'), 'n.json': { 'en-US': { releaseNotes: 'Faster reminders' }, de: 'Schnellere Erinnerungen' } });
  const f = fakeFetch({ 'POST /edits/e1/bundles': { versionCode: 14 } });
  const r = await run(['izdanje', '--track', 'internal', '--aab', t['a.aab'], '--napomene', t['n.json']], f, t);
  assert.strictEqual(r.code, 0, r.out);
  assert.deepStrictEqual(f.api(), ['POST /edits', 'POST /edits/e1/bundles?uploadType=media', 'PUT /edits/e1/tracks/internal', 'POST /edits/e1:validate', 'DELETE /edits/e1']);
  const up = f.calls.find((c) => c.url.includes('/bundles'));
  assert.ok(up.url.startsWith('https://androidpublisher.googleapis.com/upload/'));
  assert.strictEqual(up.headers['content-type'], 'application/octet-stream');
  const rel = JSON.parse(f.calls.find((c) => c.method === 'PUT').body).releases[0];
  assert.deepStrictEqual(rel.versionCodes, ['14']);
  assert.strictEqual(rel.status, 'completed');
  assert.deepStrictEqual(rel.releaseNotes, [{ language: 'en-US', text: 'Faster reminders' }, { language: 'de', text: 'Schnellere Erinnerungen' }]);
});

test('izdanje na Production se odbija prije mreže, i u CLI-ju i u klijentu', async () => {
  const t = tmpFiles({ 'a.aab': 'x' });
  const f = fakeFetch();
  const r = await run(['izdanje', '--track', 'Production', '--aab', t['a.aab'], '--potvrdi'], f, t);
  assert.strictEqual(r.code, 1);
  assert.strictEqual(f.calls.length, 0);
  const c = createClient({ key: KEY, pkg: PKG, write: true, fetchFn: f });
  await assert.rejects(c.release({ track: 'production', bundle: Buffer.from('x') }, { confirm: true }), /Production/);
  assert.strictEqual(f.calls.length, 0);
});

test('greška usred pisanja: edit se briše, commita nema', async () => {
  const t = tmpFiles({ 'a.aab': 'x' });
  const f = fakeFetch({ 'POST /edits/e1/bundles': new Error('APK signature') });
  await assert.rejects(run(['izdanje', '--track', 'internal', '--aab', t['a.aab'], '--potvrdi'], f, t), /APK signature/);
  assert.ok(f.calls.some((c) => c.method === 'DELETE'));
  assert.ok(!f.calls.some((c) => c.url.includes(':commit')));
});

test('odgovor: bez --potvrdi samo nacrt bez mreže, sa --potvrdi jedan POST', async () => {
  const t = tmpFiles();
  const f = fakeFetch();
  let r = await run(['odgovor', 'r1', '--tekst', 'Hvala na ocjeni!'], f, t);
  assert.strictEqual(r.code, 0);
  assert.strictEqual(f.calls.length, 0);
  assert.match(r.out, /NIJE poslan/);
  r = await run(['odgovor', 'r1', '--tekst', 'Hvala na ocjeni!', '--potvrdi'], f, t);
  assert.deepStrictEqual(f.api(), ['POST /reviews/r1:reply']);
  assert.deepStrictEqual(JSON.parse(f.calls.at(-1).body), { replyText: 'Hvala na ocjeni!' });
  const c = createClient({ key: KEY, pkg: PKG, write: true, fetchFn: f });
  await assert.rejects(c.reply('r1', 'x'.repeat(351)), /najviše 350/);
});

test('bez write klijent i dalje odbija pisanje', async () => {
  const c = createClient({ key: KEY, pkg: PKG, fetchFn: fakeFetch() });
  await assert.rejects(c.reply('r1', 'Hvala'), /samo čitanje/);
});
