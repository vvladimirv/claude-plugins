#!/usr/bin/env node
// Play Developer API iz Claude Codea (ADR 0002).
// Čitanje (faza 1):
//   node play.js trackovi   [--package p] [--key k] [--json]
//   node play.js listing    [--package p] [--key k] [--json]
//   node play.js recenzije  [--package p] [--key k] [--dana 7] [--max 100] [--json]
//   node play.js duzine <fajl.json>        (provjera dužine tekstova, bez mreže)
// Pisanje (faza 2), uvijek tek poslije vlasnikovog odobrenja:
//   node play.js listing-posalji <fajl.json>                       [--potvrdi] [--ne-salji-na-pregled]
//   node play.js izdanje --track internal --aab <app.aab> [--napomene <fajl.json>] [--status completed|draft] [--naziv ime] [--potvrdi]
//   node play.js odgovor <reviewId> --tekst "..."                  [--potvrdi]
// Bez --potvrdi: listing i izdanje se upišu u edit, Google ga provjeri (validate) i edit se obriše;
// odgovor se samo pokaže. Ništa nije objavljeno. Production track je uvijek odbijen.

const fs = require('node:fs');
const { createClient, isProduction } = require('./lib/play-api');
const { resolvePackage, resolveKeyPath } = require('./lib/config');
const { checkLengths } = require('./lib/limits');

const FLAGS = new Set(['json', 'potvrdi', 'ne-salji-na-pregled']);

function parse(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--') && FLAGS.has(a.slice(2))) out[a.slice(2)] = true;
    else if (a.startsWith('--')) out[a.slice(2)] = argv[++i];
    else out._.push(a);
  }
  return out;
}

const day = (ts) => (ts && ts.seconds ? new Date(Number(ts.seconds) * 1000).toISOString().slice(0, 10) : '?');

function formatTracks(tracks) {
  return tracks.map((t) => {
    const rel = (t.releases || []).map((r) => {
      const pct = r.userFraction ? ` ${Math.round(r.userFraction * 1000) / 10} %` : '';
      return `${r.status} ${r.name || ''} (vc ${(r.versionCodes || []).join(',') || '-'})${pct}`.replace(/\s+/g, ' ');
    });
    return `- ${t.track}: ${rel.join(' | ') || 'bez izdanja'}`;
  }).join('\n');
}

function formatListings(listings) {
  return listings.map((l) => [
    `## ${l.language}`,
    `naziv (${[...(l.title || '')].length}/30): ${l.title || ''}`,
    `kratki opis (${[...(l.shortDescription || '')].length}/80): ${l.shortDescription || ''}`,
    `puni opis: ${[...(l.fullDescription || '')].length}/4000 znakova`,
    l.video ? `video: ${l.video}` : '',
  ].filter(Boolean).join('\n')).join('\n\n');
}

function simplifyReviews(reviews, sinceDays) {
  const limit = sinceDays ? Date.now() / 1000 - sinceDays * 86400 : 0;
  return reviews.map((r) => {
    const user = (r.comments || []).find((c) => c.userComment)?.userComment || {};
    const dev = (r.comments || []).find((c) => c.developerComment)?.developerComment;
    return {
      id: r.reviewId,
      autor: r.authorName || '',
      zvjezdice: user.starRating,
      datum: day(user.lastModified),
      sekunde: Number(user.lastModified?.seconds || 0),
      jezik: user.reviewerLanguage || '',
      verzija: user.appVersionName || '',
      tekst: (user.text || '').trim(),
      odgovor: dev ? (dev.text || '').trim() : null,
    };
  }).filter((r) => r.sekunde >= limit).map(({ sekunde, ...r }) => r);
}

function formatReviews(list) {
  if (!list.length) return 'Nema recenzija sa tekstom u periodu koji API vraća.';
  return list.map((r) => `- ${r.datum} ${'★'.repeat(r.zvjezdice || 0)} ${r.jezik} v${r.verzija} [${r.id}]${r.odgovor ? ' (odgovoreno)' : ''}\n  ${r.tekst}`).join('\n');
}

async function main(argv, { cwd = process.cwd(), fetchFn, log = console.log } = {}) {
  const args = parse(argv);
  const cmd = args._[0];
  if (cmd === 'duzine') {
    const rows = checkLengths(JSON.parse(fs.readFileSync(args._[1], 'utf8')));
    if (args.json) log(JSON.stringify(rows, null, 2));
    else log(rows.map((r) => `${r.ok ? 'ok ' : 'PREDUGO'} ${r.lang} ${r.field}: ${r.n}/${r.max}`).join('\n'));
    return rows.every((r) => r.ok) ? 0 : 1;
  }
  if (cmd === 'odgovor' && !args.potvrdi) {
    const t = String(args.tekst || '').trim();
    log(`Nacrt odgovora na ${args._[1] || '?'} (${[...t].length}/350 znakova), NIJE poslan:\n${t}\nZa slanje dodaj --potvrdi, tek kad vlasnik odobri ovaj tekst.`);
    return t && [...t].length <= 350 && args._[1] ? 0 : 1;
  }
  const WRITE = ['listing-posalji', 'izdanje', 'odgovor'];
  if (![...WRITE, 'trackovi', 'listing', 'recenzije'].includes(cmd)) {
    log('Komande: trackovi | listing | recenzije | duzine <fajl.json> | listing-posalji <fajl.json> | izdanje --track t --aab f | odgovor <id> --tekst t');
    return 2;
  }
  const write = WRITE.includes(cmd);
  let texts;
  if (cmd === 'listing-posalji' || (cmd === 'izdanje' && args.napomene)) {
    texts = JSON.parse(fs.readFileSync(cmd === 'izdanje' ? args.napomene : args._[1], 'utf8'));
    if (cmd === 'izdanje') texts = Object.fromEntries(Object.entries(texts).map(([l, v]) => [l, { releaseNotes: typeof v === 'string' ? v : v.releaseNotes }]).filter(([, v]) => v.releaseNotes));
    const bad = checkLengths(texts).filter((r) => !r.ok);
    if (bad.length) { log('Predugo, ništa nije poslano:\n' + bad.map((r) => `- ${r.lang} ${r.field}: ${r.n}/${r.max}`).join('\n')); return 1; }
  }
  if (cmd === 'izdanje') {
    if (!args.track || !args.aab) { log('izdanje traži --track i --aab'); return 2; }
    if (isProduction(args.track)) { log('Odbijeno: Production pokrećeš ti u Play Consoleu (ADR 0002). Ovdje samo test trackovi.'); return 1; }
  }
  const pkg = resolvePackage({ flag: args.package, cwd });
  const keyPath = resolveKeyPath({ flag: args.key, pkg, cwd });
  const client = createClient({ key: JSON.parse(fs.readFileSync(keyPath, 'utf8')), pkg, write, fetchFn });
  const opts = { confirm: !!args.potvrdi, notForReview: !!args['ne-salji-na-pregled'] };
  const stanje = (r) => (r.committed ? 'POSLANO na Play (commit).' : 'Google je provjerio izmjene (validate) i edit je obrisan: ništa nije objavljeno. Za slanje dodaj --potvrdi.');
  if (cmd === 'listing-posalji') {
    const r = await client.updateListings(texts, opts);
    log(`${pkg} · listing: ${r.result.map((x) => `${x.lang} (${x.polja.join(', ')})`).join('; ') || 'nema polja za izmjenu'}\n${stanje(r)}`);
    return 0;
  }
  if (cmd === 'izdanje') {
    const notes = Object.fromEntries(Object.entries(texts || {}).map(([l, v]) => [l, v.releaseNotes]));
    const r = await client.release({ track: args.track, bundle: fs.readFileSync(args.aab), notes, status: args.status || 'completed', name: args.naziv }, opts);
    log(`${pkg} · ${r.result.track}: vc ${r.result.versionCode}, ${r.result.status}, šta je novo: ${Object.keys(notes).join(', ') || '-'}\n${stanje(r)}`);
    return 0;
  }
  if (cmd === 'odgovor') {
    await client.reply(args._[1], args.tekst);
    log(`Odgovor na ${args._[1]} je POSLAN i javno vidljiv na Playu.`);
    return 0;
  }
  let data;
  if (cmd === 'trackovi') data = await client.tracks();
  if (cmd === 'listing') data = await client.listings();
  if (cmd === 'recenzije') data = simplifyReviews(await client.reviews({ max: Number(args.max || 100) }), Number(args.dana || 0));
  if (args.json) log(JSON.stringify(data, null, 2));
  else log(`${pkg} · ${client.account}\n` + (cmd === 'trackovi' ? formatTracks(data) : cmd === 'listing' ? formatListings(data) : formatReviews(data)));
  return 0;
}

module.exports = { main, simplifyReviews, formatTracks };

if (require.main === module) {
  main(process.argv.slice(2)).then((code) => process.exit(code), (e) => { console.error(`Greška: ${e.message}`); process.exit(1); });
}
