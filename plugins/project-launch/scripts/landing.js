#!/usr/bin/env node
// Landing stranica (faza 3, ADR 0002). Ništa ne objavljuje: objava ide kroz git kao i do sada.
//   node landing.js provjera [folder] [--package p]   linkovi, Play linkovi, brojanje klikova, A/B
//   node landing.js krediti  [--repo dir] [--cijena 15] [--limit 300]   procjena Netlify kredita ovog mjeseca

const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { checkLanding, publishDir } = require('./lib/landing-check');
const { resolvePackage } = require('./lib/config');

function parse(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) out[argv[i].slice(2)] = argv[++i];
    else out._.push(argv[i]);
  }
  return out;
}

function main(argv, { cwd = process.cwd(), log = console.log, now = new Date() } = {}) {
  const a = parse(argv);
  const cmd = a._[0];
  if (cmd === 'provjera') {
    const root = path.resolve(cwd, a._[1] || publishDir(cwd) || 'landing');
    let pkg = a.package;
    if (!pkg) { try { pkg = resolvePackage({ cwd }); } catch { pkg = null; } }
    const r = checkLanding(root, { pkg });
    log([`${r.files} stranica u ${root}${pkg ? ` · aplikacija ${pkg}` : ''}`,
      ...r.errors.map((e) => `GREŠKA ${e}`), ...r.warnings.map((w) => `pažnja ${w}`),
      r.errors.length ? 'Ne objavljuj dok greške ne nestanu.' : 'Grešaka nema.'].join('\n'));
    return r.errors.length ? 1 : 0;
  }
  if (cmd === 'krediti') {
    const repo = path.resolve(cwd, a.repo || '.');
    const dir = publishDir(repo) || 'landing';
    const since = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
    const out = execFileSync('git', ['log', '--first-parent', `--since=${since}`, '--format=%h', 'HEAD', '--', dir, 'netlify.toml'], { cwd: repo, encoding: 'utf8' }).trim();
    const n = out ? out.split('\n').length : 0;
    const price = Number(a.cijena || 15);
    const limit = Number(a.limit || 300);
    const used = n * price;
    log(`Procjena od ${since}: ${n} objava × ${price} = ${used} od ${limit} kredita, ostaje oko ${Math.floor((limit - used) / price)} objava.\n`
      + 'Broji commitove na trenutnoj grani koji mijenjaju landing; tačan broj je u Netlifyju (Usage).');
    return used >= limit ? 1 : 0;
  }
  log('Komande: provjera [folder] [--package p] | krediti [--repo dir]');
  return 2;
}

module.exports = { main };
if (require.main === module) {
  try { process.exit(main(process.argv.slice(2))); } catch (e) { console.error(`Greška: ${e.message}`); process.exit(1); }
}
