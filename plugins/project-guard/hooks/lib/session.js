// Start i kraj sesije: upozorenja o lokaciji, git hookovi, podsjetnik na necommitovan rad.

const fs = require('fs');
const path = require('path');
const { git, isGitRepo, loadState, saveState, noKickstart, kickstartRoots, norm } = require('./common');

const SYNC_DIRS = /onedrive|dropbox|google drive|icloud/i;
const UI_FILE = /\.(css|scss|sass|less|jsx|tsx|vue|svelte|html?)$/i;
const MAX_FILES = 10;
const MAX_AGE_MS = 2 * 60 * 60 * 1000;

const PROJECT_FILES = ['.git', 'STATUS.md', 'AGENTS.md', 'CLAUDE.md', '.claude/kickstart.json'];
const MIN_CHILD_REPOS = 2;

// Chat otvoren iznad projekata (npr. `C:\dev`): korijen projekata, ili folder bez svojih fajlova projekta
// sa bar dva git repoa ispod. Tu se STATUS nijednog projekta ne učitava, pa se lako radi dvaput isto.
function outsideProject(root) {
  if (!root) return false;
  if (kickstartRoots().some((r) => norm(r) === norm(root))) return true;
  if (PROJECT_FILES.some((f) => fs.existsSync(path.join(root, f)))) return false;
  let repos = 0;
  try {
    for (const d of fs.readdirSync(root, { withFileTypes: true })) {
      if (d.isDirectory() && fs.existsSync(path.join(root, d.name, '.git')) && ++repos >= MIN_CHILD_REPOS) return true;
    }
  } catch {
    // folder se ne može čitati: nije pregled projekata
  }
  return false;
}

const OUTSIDE = (root) => '## Van projekta\n'
  + `Ovaj chat nije otvoren u folderu projekta (\`${root}\`), pa se STATUS, obim i pravila projekta ne učitavaju. `
  + 'Na početku reci korisniku jednu liniju: „Ovaj chat nije u projektu; za rad na projektu otvori njegov folder. Pregled svih projekata: `/gdje-smo`.“ '
  + `Kad korisnik imenuje projekat, reci: „za rad na <projekat> otvori folder \`${path.join(root, '<folder>')}\`“ (folder iz \`claude-licno/projekti.md\`). Pitanja i pregledi su slobodni i ovdje.`;

const OUTSIDE_PROMPT = 'Ovaj chat nije u folderu projekta: prije izmjena reci u kojem je projektu posao i predloži da se otvori njegov folder (stanje projekta se učitava samo tamo).';

function locationMessage(root) {
  const notes = [];
  if (outsideProject(root)) return OUTSIDE(root);
  if (SYNC_DIRS.test(root)) {
    notes.push('⚠️ Projekat je u sync folderu (OneDrive/Dropbox). Git i sync servis se svađaju: pokvaren `.git`, konflikti. '
      + 'Predloži korisniku premještanje u `C:\\dev\\<ime>` i sinhronizaciju preko GitHuba.');
  }
  return notes.length ? '## Lokacija\n' + notes.join('\n') : null;
}

// Git hookovi iz .githooks/ se ne kloniraju automatski, pa ih uključi na ovom računaru.
function ensureHooksPath(root) {
  if (!isGitRepo(root) || !fs.existsSync(path.join(root, '.githooks'))) return;
  if (git(root, ['config', '--get', 'core.hooksPath']) === '') {
    git(root, ['config', 'core.hooksPath', '.githooks']);
  }
}

function uncommitted(root, now) {
  if (!isGitRepo(root)) return null;
  const files = git(root, ['status', '--porcelain', '-uall']).split('\n').filter(Boolean)
    .map((l) => l.slice(3).replace(/^"|"$/g, '').split(' -> ').pop());
  if (!files.length) return null;
  let oldest = now;
  for (const f of files) {
    try {
      oldest = Math.min(oldest, fs.statSync(path.join(root, f)).mtimeMs);
    } catch {
      // obrisan fajl: nema mtime
    }
  }
  return { count: files.length, ageMs: now - oldest, ui: files.some((f) => UI_FILE.test(f)) };
}

// U projektu bez kickstarta i bez STATUS.md /kraj-sesije stane, pa podsjetnik upućuje na pravila projekta.
function saveHint(root) {
  return noKickstart(root) && !fs.existsSync(path.join(root, 'STATUS.md'))
    ? 'commit po pravilima projekta (AGENTS.md/CLAUDE.md)' : '`/kraj-sesije`';
}

// Stop: podsjetnik korisniku, najviše jednom po sesiji za isti nivo.
function stopReminder(input, root, now = Date.now()) {
  const u = uncommitted(root, now);
  if (!u || (u.count < MAX_FILES && u.ageMs < MAX_AGE_MS)) return null;
  const level = `${u.count >= MAX_FILES ? 'f' : ''}${u.ageMs >= MAX_AGE_MS ? 't' : ''}`;
  const state = loadState('stop', input.session_id);
  if (state[root] === level) return null;
  state[root] = level;
  saveState('stop', input.session_id, state);
  const hours = Math.floor(u.ageMs / 3600000);
  let msg = `💾 Necommitovano: ${u.count} fajlova` + (hours >= 2 ? `, najstarija izmjena prije ${hours} h` : '')
    + `. Snimi save point: ${saveHint(root)}.`;
  if (u.ui) msg += ' Mijenjan je UI: prije commita pokreni screenshot testove.';
  return msg;
}

module.exports = { locationMessage, ensureHooksPath, stopReminder, uncommitted, outsideProject, OUTSIDE_PROMPT };
