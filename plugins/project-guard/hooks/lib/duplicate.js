// Suvišan posao: zahtjev za rad (izmjena ili analiza) se uporedi sa onim što je već urađeno ili zapisano.
// Pravilo „Ne dupliraj“ iz GLOBALNO.md ovdje postaje vidljivo: hook nađe do 3 slična zapisa i kaže ih Claudeu,
// a Claude korisniku kaže jednom rečenicom prije rada. Ne blokira. Bez pogotka ništa ne ubacuje u kontekst.
// Izvori: git log (300), STATUS.md, docs/adr i docs/provjere (imena), znanje/INDEX.md, ideje/IDEJE.md,
// a van projekta i projekti.md.

const fs = require('fs');
const path = require('path');
const { git, isGitRepo, kickstartRoots, loadState, saveState, norm } = require('./common');

const ANALYZE = /(^|[\s,.;:!?"'(])(provjer|analiz|istraž|istraz|ispitaj|pregledaj|audit|(review|check|research|analy[sz]e)(?:s|ed|ing)?(?![a-z]))/i;
const STOP = new Set([
  'napravi', 'napraviti', 'dodaj', 'dodati', 'molim', 'hocu', 'treba', 'trebam', 'kako', 'koji', 'koja', 'koje', 'ovaj', 'ovo',
  'ova', 'taj', 'tako', 'onda', 'jos', 'sada', 'sad', 'samo', 'mozes', 'mozemo', 'hajde', 'ajde', 'neka', 'nesto', 'sve', 'svaki',
  'svaku', 'izmijeni', 'promijeni', 'popravi', 'provjeri', 'analiziraj', 'pregledaj', 'uradi', 'uradimo', 'napisi', 'ubaci',
  'sredi', 'ukloni', 'obrisi', 'projekat', 'projekta', 'projektu', 'aplikacija', 'aplikacije', 'aplikaciju', 'fajl', 'fajla',
  'fajlove', 'kroz', 'iz', 'za', 'na', 'u', 'sa', 'od', 'do', 'kod', 'kada', 'kad', 'gdje', 'zasto', 'please', 'with', 'that',
  'this', 'from', 'into', 'make', 'create', 'change', 'check', 'review', 'should', 'would', 'could', 'have', 'there', 'about',
]);
const MIN_WORD = 4;
const STEM = 6;
const LOG_TTL_MS = 10 * 60 * 1000;
const MIN_HITS = 2;
const MAX_NEEDED = 3;
const MAX_SHOW = 3;
const MAX_TEXT = 100;
const MAX_FILE = 200 * 1024;

function fold(text) {
  return text.toLowerCase().replace(/[čć]/g, 'c').replace(/š/g, 's').replace(/ž/g, 'z').replace(/đ/g, 'd');
}

// Korijen riječi (prvih 6 slova) jer bosanski mijenja nastavke: „izvještaj“, „izvještaja“, „izvještaju“.
// Šest, ne pet: „prijedlog“ i „prije“ se ne smiju pobrkati.
function stems(text) {
  const out = new Set();
  for (const w of fold(text).split(/[^a-z0-9]+/)) {
    if (w.length < MIN_WORD || STOP.has(w) || /^\d+$/.test(w)) continue;
    out.add(w.slice(0, STEM));
  }
  return out;
}

function readSmall(file) {
  try {
    if (fs.statSync(file).size > MAX_FILE) return '';
    return fs.readFileSync(file, 'utf8');
  } catch {
    return '';
  }
}

function listNames(dir) {
  try {
    return fs.readdirSync(dir).filter((n) => !n.startsWith('.'));
  } catch {
    return [];
  }
}

// git log je na Windowsu spor (~250 ms), a UserPromptSubmit mora ostati brz: naslovi commitova se čuvaju 10 minuta,
// a start sesije ih osvježi (warm). Commit iz iste sesije ova sesija ionako zna.
function gitSubjects(root, now = Date.now(), force = false) {
  const state = loadState('vec-uradjeno', 'git-log');
  const key = norm(root);
  const hit = state[key];
  if (!force && hit && now - hit.at < LOG_TTL_MS) return hit.lines;
  const lines = git(root, ['log', '-300', '--no-merges', '--format=%h %s']).split('\n').filter(Boolean);
  for (const k of Object.keys(state)) if (now - state[k].at > 24 * LOG_TTL_MS) delete state[k];
  state[key] = { at: now, lines };
  saveState('vec-uradjeno', 'git-log', state);
  return lines;
}

function warm(root) {
  if (isGitRepo(root)) gitSubjects(root, Date.now(), true);
}

// Iz STATUS.md samo urađeno („Radi“, „Urađeno“, „Gotovo“): „Sljedeće“ je plan, ne već urađen posao.
function doneLines(md) {
  const out = [];
  let on = false;
  for (const line of md.split(/\r?\n/)) {
    if (/^##\s/.test(line)) on = /^##\s+(radi|ura[dđ]j?eno|gotovo)\b/i.test(line);
    else if (on) out.push(line);
  }
  return out;
}

// Kandidati: { src, text }. Svaki je jedan red ili jedno ime fajla.
function candidates(root, outside) {
  const out = [];
  // Oznake liste i naslova („- “, „## “, „1. “, „0003 “) skidaju se samo iz teksta: red iz git loga počinje hashom,
  // koji često počinje ciframa.
  const add = (src, lines, marker = /^\s*[-*|#\d.]+\s*/) => {
    for (const l of lines) {
      const text = l.replace(marker, '').trim();
      if (text.length >= 8) out.push({ src, text });
    }
  };
  if (!outside && isGitRepo(root)) {
    add('git log', git(root, ['log', '-300', '--no-merges', '--format=%h %s']).split('\n'), '');
  }
  if (!outside) {
    add('STATUS.md', doneLines(readSmall(path.join(root, 'STATUS.md'))));
    add('docs/adr', listNames(path.join(root, 'docs', 'adr')).map((n) => n.replace(/[-_]/g, ' ')));
    add('docs/provjere', listNames(path.join(root, 'docs', 'provjere')).map((n) => n.replace(/[-_]/g, ' ')));
  }
  const base = kickstartRoots()[0];
  add('znanje/INDEX.md', readSmall(path.join(base, 'claude-licno', 'znanje', 'INDEX.md')).split(/\r?\n/));
  add('ideje', readSmall(path.join(base, 'ideje', 'IDEJE.md')).split(/\r?\n/));
  if (outside) add('projekti.md', readSmall(path.join(base, 'claude-licno', 'projekti.md')).split(/\r?\n/));
  return out;
}

function isWork(prompt, changeRe) {
  return changeRe.test(prompt) || ANALYZE.test(prompt);
}

// Vraća listu pogodaka { src, text, hits } ili [] (bez dovoljno ključnih riječi nema poređenja, da ne bude šuma).
function findSimilar(prompt, root, outside) {
  const want = stems(prompt);
  if (want.size < MIN_HITS) return [];
  // Kratak zahtjev: 2 zajednička korijena; duži: pola korijena, najviše 3.
  const need = Math.min(MAX_NEEDED, Math.max(MIN_HITS, Math.ceil(want.size / 2)));
  const found = [];
  const seen = new Set();
  for (const c of candidates(root, outside)) {
    const have = stems(c.text);
    let hits = 0;
    for (const s of want) if (have.has(s)) hits += 1;
    if (hits < need) continue;
    const key = fold(c.text);
    if (seen.has(key)) continue;
    seen.add(key);
    found.push({ ...c, hits });
  }
  return found.sort((a, b) => b.hits - a.hits).slice(0, MAX_SHOW);
}

function promptCheck(input, root, { changeRe, outside }) {
  const prompt = (input.prompt || '').trim();
  if (!prompt || prompt.startsWith('/') || !isWork(prompt, changeRe)) return null;
  const found = findSimilar(prompt, root, outside);
  if (!found.length) return null;
  const list = found.map((f) => `${f.src}: „${f.text.length > MAX_TEXT ? f.text.slice(0, MAX_TEXT) + '…' : f.text}“`).join('; ');
  return `Možda je već urađeno ili zapisano: ${list}. Ako je to isti posao, reci korisniku jednom rečenicom prije rada (pravilo „Ne dupliraj“); ako nije, radi bez komentara.`;
}

module.exports = { warm, promptCheck, findSimilar, stems, isWork, ANALYZE };
