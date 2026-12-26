// Provjera landing stranice prije objave: lokalni linkovi, Play linkovi, brojanje klikova, A/B oznake.
// Samo čita fajlove; greške (errors) blokiraju objavu, upozorenja (warnings) ne.

const fs = require('node:fs');
const path = require('node:path');

const SKIP = /^(https?:|mailto:|tel:|data:|javascript:|#|\/\/)/i;

function htmlFiles(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...htmlFiles(p));
    else if (e.name.endsWith('.html') && !/^google[0-9a-f]+\.html$/.test(e.name)) out.push(p); // bez Googleove verifikacije
  }
  return out;
}

function localTarget(root, file, ref) {
  const clean = decodeURI(ref.split(/[?#]/)[0]);
  if (!clean) return null;
  let p = clean.startsWith('/') ? path.join(root, clean) : path.join(path.dirname(file), clean);
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
  else if (!path.extname(p) && fs.existsSync(p + '.html')) p += '.html';
  return p;
}

function checkLanding(root, { pkg } = {}) {
  const errors = [];
  const warnings = [];
  const files = htmlFiles(root);
  if (!files.length) errors.push(`nema .html fajlova u ${root}`);
  for (const file of files) {
    const rel = path.relative(root, file).split(path.sep).join('/');
    const html = fs.readFileSync(file, 'utf8');
    if (/TODO-/.test(html)) errors.push(`${rel}: ostao privremeni tekst (TODO-)`);
    if (!/data-goatcounter=/.test(html) && !/name=["']robots["'][^>]*noindex/i.test(html)) warnings.push(`${rel}: nema GoatCounter skripte, posjete se ne broje`);
    for (const m of html.matchAll(/\s(?:href|src)=["']([^"']+)["']/g)) {
      const ref = m[1];
      if (SKIP.test(ref)) continue;
      const target = localTarget(root, file, ref);
      if (target && !fs.existsSync(target)) errors.push(`${rel}: link ne vodi nigdje: ${ref}`);
    }
    for (const m of html.matchAll(/<a\b[^>]*href=["'](https:\/\/play\.google\.com\/store\/apps\/details\?[^"']+)["'][^>]*>/g)) {
      const url = new URL(m[1].replace(/&amp;/g, '&'));
      const id = url.searchParams.get('id');
      if (pkg && id !== pkg) errors.push(`${rel}: Play link vodi na ${id}, a aplikacija je ${pkg}`);
      const ref = url.searchParams.get('referrer') || '';
      if (!/utm_source/.test(ref)) warnings.push(`${rel}: Play link bez referrer=utm_source..., instalacije sa landinga se u Play Consoleu (Tracked channels, UTM) ne vide odvojeno`);
      if (/class=["'][^"']*btn/.test(m[0]) && !/data-(?:event|goatcounter-click)=/.test(m[0])) warnings.push(`${rel}: Play dugme bez data-event, klik se ne broji`);
    }
    const test = html.match(/<html\b[^>]*data-ab-test=["']([^"']+)["']/);
    if (test) {
      if (!/data-ab=["']a["']/.test(html) || !/data-ab=["']b["']/.test(html)) errors.push(`${rel}: A/B test „${test[1]}“ bez elemenata data-ab="a" i data-ab="b"`);
      if (!/getAttribute\('data-ab-test'\)/.test(html)) errors.push(`${rel}: A/B test „${test[1]}“ bez skripte iz templates/ab-varijanta.html`);
    } else if (/data-ab=["'][ab]["']/.test(html)) {
      warnings.push(`${rel}: ima data-ab elemente, a <html> nema data-ab-test: vidi se samo A`);
    }
  }
  const dedupe = (list) => [...list.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map())].map(([x, n]) => (n > 1 ? `${x} (${n}×)` : x));
  return { files: files.length, errors: dedupe(errors), warnings: dedupe(warnings) };
}

// Procjena Netlify kredita ovog mjeseca: svaki commit na glavnoj grani koji mijenja landing
// ili netlify.toml je jedna produkcijska objava (cijena i limit iz netlify.toml projekta).
function publishDir(repo) {
  try { return (fs.readFileSync(path.join(repo, 'netlify.toml'), 'utf8').match(/^\s*publish\s*=\s*"([^"]+)"/m) || [])[1] || null; } catch { return null; }
}

module.exports = { checkLanding, publishDir };
