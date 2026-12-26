// Zajedničko za testove: lažni ključ servisnog naloga i lažni Google koji bilježi pozive.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { generateKeyPairSync } = require('node:crypto');

const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const KEY = { type: 'service_account', client_email: 'bot@proba.iam.gserviceaccount.com', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }) };
const PKG = 'com.primjer.app';

const res = (status, body) => ({ ok: status < 300, status, text: async () => (typeof body === 'string' ? body : JSON.stringify(body)) });

function fakeFetch(routes = {}) {
  const calls = [];
  const fn = async (url, opts = {}) => {
    const method = opts.method || 'GET';
    calls.push({ method, url, body: opts.body, headers: opts.headers || {} });
    if (url.startsWith('https://oauth2.googleapis.com/token')) return res(200, { access_token: 'tok' });
    const p = url.split(`/applications/${PKG}`)[1].split('?')[0];
    if (method === 'POST' && p === '/edits') return res(200, { id: 'e1' });
    if (method === 'DELETE') return res(204, '');
    const hit = routes[`${method} ${p}`];
    if (hit instanceof Error) return res(500, { error: { message: hit.message } });
    return res(200, hit || {});
  };
  fn.calls = calls;
  fn.api = () => calls.filter((c) => c.url.includes('androidpublisher')).map((c) => `${c.method} ${c.url.split(`/applications/${PKG}`)[1]}`);
  return fn;
}

// Privremeni folder van git repoa, sa ključem i fajlovima.
function tmpFiles(files = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pl-w-'));
  const key = path.join(dir, 'k.json');
  fs.writeFileSync(key, JSON.stringify(KEY));
  const out = { dir, key };
  for (const [name, content] of Object.entries(files)) {
    out[name] = path.join(dir, name);
    fs.writeFileSync(out[name], typeof content === 'string' || Buffer.isBuffer(content) ? content : JSON.stringify(content));
  }
  return out;
}

module.exports = { KEY, PKG, res, fakeFetch, tmpFiles };
