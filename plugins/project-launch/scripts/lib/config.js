// Gdje su package aplikacije i ključ servisnog naloga. Ključ nikad nije u repou.
//   package: --package, ili `.claude/launch.json` u projektu ({ "package": "com.primjer.app" })
//   ključ:   --key, ili PLAY_KLJUC, ili ~/.claude/project-launch.json
//            ({ "kljucevi": { "com.primjer.app": "D:\\kljucevi\\play.json" }, "kljuc": "<podrazumijevani>" })

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
}

function gitRoot(dir) {
  try {
    return execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch { return null; }
}

// Stvarna putanja: na Windowsu git daje dugo ime (runneradmin), a tmpdir kratko (RUNNER~1); i velika/mala slova.
function real(p) {
  const abs = path.resolve(p);
  let out;
  try { out = fs.realpathSync.native(abs); } catch {
    try { out = path.join(fs.realpathSync.native(path.dirname(abs)), path.basename(abs)); } catch { out = abs; }
  }
  return process.platform === 'win32' ? out.toLowerCase() : out;
}

function inside(child, parent) {
  const rel = path.relative(real(parent), real(child));
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

function resolvePackage({ flag, cwd }) {
  if (flag) return flag;
  const root = gitRoot(cwd) || cwd;
  const cfg = readJson(path.join(root, '.claude', 'launch.json'));
  if (cfg && cfg.package) return cfg.package;
  throw new Error('nema package: dodaj --package ili .claude/launch.json sa {"package": "..."} u projekat');
}

function resolveKeyPath({ flag, pkg, env = process.env, home = os.homedir(), cwd }) {
  let file = flag || env.PLAY_KLJUC;
  if (!file) {
    const cfg = readJson(path.join(env.CLAUDE_CONFIG_DIR || path.join(home, '.claude'), 'project-launch.json')) || {};
    file = (cfg.kljucevi && cfg.kljucevi[pkg]) || cfg.kljuc;
  }
  if (!file) throw new Error('nema ključa: dodaj --key, PLAY_KLJUC ili ~/.claude/project-launch.json (vidi /plan-objave)');
  const root = gitRoot(cwd);
  if (root && inside(file, root)) throw new Error('ključ je unutar git repoa; premjesti ga van repoa (ADR 0002)');
  if (!fs.existsSync(file)) throw new Error(`ključ ne postoji: ${file}`);
  return file;
}

module.exports = { resolvePackage, resolveKeyPath, inside };
