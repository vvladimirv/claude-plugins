// Računica za A/B test sa dvije varijante (test razlike dvije proporcije, dvostrano).
// Bez zavisnosti: normalna raspodjela preko aproksimacije erf (Abramowitz-Stegun 7.1.26).

const Z_ALPHA = 1.959964; // 95 % (alfa 0,05, dvostrano)
const Z_POWER = 0.841621; // snaga 80 %

function erf(x) {
  const s = Math.sign(x);
  const a = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * a);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
  return s * y;
}
const normCdf = (z) => 0.5 * (1 + erf(z / Math.SQRT2));

// Koliko posjeta po varijanti treba da se razlika p1 → p2 vidi sa 95 % sigurnosti i 80 % snage.
function sampleSize(p1, p2) {
  if (!(p1 > 0 && p1 < 1 && p2 > 0 && p2 < 1) || p1 === p2) throw new Error('stope moraju biti između 0 i 1 i različite');
  const pBar = (p1 + p2) / 2;
  const n = (Z_ALPHA * Math.sqrt(2 * pBar * (1 - pBar)) + Z_POWER * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2))) ** 2 / (p2 - p1) ** 2;
  return Math.ceil(n);
}

// Rezultat: stope, relativna razlika, z i p (dvostrano). Ništa ne zaključuje ispod 'minPerArm' posjeta.
function compare(a, b) {
  for (const [name, g] of [['A', a], ['B', b]]) {
    if (!(g.n > 0) || g.k < 0 || g.k > g.n) throw new Error(`varijanta ${name}: treba posjete > 0 i 0 ≤ konverzije ≤ posjete`);
  }
  const pa = a.k / a.n;
  const pb = b.k / b.n;
  const pool = (a.k + b.k) / (a.n + b.n);
  const se = Math.sqrt(pool * (1 - pool) * (1 / a.n + 1 / b.n));
  const z = se === 0 ? 0 : (pb - pa) / se;
  const p = 2 * (1 - normCdf(Math.abs(z)));
  return { pa, pb, lift: pa === 0 ? null : (pb - pa) / pa, z, p, significant: p < 0.05 };
}

module.exports = { sampleSize, compare, normCdf };
