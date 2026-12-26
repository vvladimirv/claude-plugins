#!/usr/bin/env node
// A/B računica bez mreže (faza 3, ADR 0002).
//   node ab.js velicina --osnova 0.03 --razlika 20 [--dnevno 40]
//       osnova = sadašnja stopa (npr. klik na Play / posjete), razlika = očekivano poboljšanje u %
//   node ab.js rezultat --a 1200:36 --b 1180:52
//       posjete:konverzije po varijanti

const { sampleSize, compare } = require('./lib/ab-stats');

function parse(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) if (argv[i].startsWith('--')) out[argv[i].slice(2)] = argv[++i];
  return out;
}
const pct = (x, d = 1) => `${(x * 100).toFixed(d)} %`;

function main(argv, { log = console.log } = {}) {
  const [cmd, ...rest] = argv;
  const a = parse(rest);
  if (cmd === 'velicina') {
    const p1 = Number(a.osnova);
    const p2 = p1 * (1 + Number(a.razlika) / 100);
    const n = sampleSize(p1, p2);
    const lines = [`Za ${pct(p1)} → ${pct(p2)} treba ${n} posjeta po varijanti (${2 * n} ukupno), 95 % sigurnost, 80 % snaga.`];
    if (a.dnevno) {
      const days = Math.ceil((2 * n) / Number(a.dnevno));
      lines.push(`Uz ${a.dnevno} posjeta dnevno: oko ${days} dana.`);
      if (days > 60) lines.push('Preko 60 dana: test nema smisla sa ovim prometom. Traži veću razliku ili prvo dovedi promet.');
    }
    log(lines.join('\n'));
    return 0;
  }
  if (cmd === 'rezultat') {
    const g = (s) => { const [n, k] = String(s || '').split(':').map(Number); return { n, k }; };
    const r = compare(g(a.a), g(a.b));
    const verdict = r.significant
      ? `Razlika je stvarna (p = ${r.p.toFixed(3)}): ${r.pb > r.pa ? 'B' : 'A'} je bolja.`
      : `Razlika nije dokazana (p = ${r.p.toFixed(3)}). Ne proglašavaj pobjednika; pusti test do planiranog broja posjeta.`;
    log(`A: ${pct(r.pa, 2)} · B: ${pct(r.pb, 2)} · B prema A: ${r.lift == null ? '-' : (r.lift >= 0 ? '+' : '') + pct(r.lift)}\n${verdict}`);
    return 0;
  }
  log('Komande: velicina --osnova 0.03 --razlika 20 [--dnevno 40] | rezultat --a posjete:konverzije --b posjete:konverzije');
  return 2;
}

module.exports = { main };
if (require.main === module) {
  try { process.exit(main(process.argv.slice(2))); } catch (e) { console.error(`Greška: ${e.message}`); process.exit(1); }
}
