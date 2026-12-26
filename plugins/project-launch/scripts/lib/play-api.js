// Klijent za Google Play Developer API (androidpublisher v3), bez npm zavisnosti.
// Faza 1 (ADR 0002): samo čitanje. Dozvoljeni su GET pozivi, otvaranje edita (POST /edits)
// i njegovo brisanje (DELETE /edits/{id}). Commit i svako drugo pisanje klijent odbija
// prije nego što ode na mrežu.

const { createSign } = require('node:crypto');

const SCOPE = 'https://www.googleapis.com/auth/androidpublisher';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const API = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/';

const b64 = (v) => Buffer.from(typeof v === 'string' ? v : JSON.stringify(v)).toString('base64url');

// Da li je poziv dozvoljen u fazi 1. path je dio poslije /applications/{package}.
function allowed(method, path) {
  if (method === 'GET') return true;
  if (method === 'POST' && path === '/edits') return true;
  if (method === 'DELETE' && /^\/edits\/[^/:]+$/.test(path)) return true;
  return false;
}

function signedAssertion(key, now) {
  const head = b64({ alg: 'RS256', typ: 'JWT' });
  const claim = b64({ iss: key.client_email, scope: SCOPE, aud: TOKEN_URL, iat: now, exp: now + 600 });
  const sig = createSign('RSA-SHA256').update(`${head}.${claim}`).sign(key.private_key, 'base64url');
  return `${head}.${claim}.${sig}`;
}

// Greška bez tajni: samo status i Googleova poruka, skraćena.
function apiError(what, status, body) {
  let msg = '';
  try { const j = JSON.parse(body); msg = (j.error && (j.error.message || j.error)) || j.error_description || ''; } catch { msg = String(body || ''); }
  return new Error(`${what}: HTTP ${status} ${String(msg).slice(0, 200)}`.trim());
}

function createClient({ key, pkg, fetchFn = globalThis.fetch, now = () => Math.floor(Date.now() / 1000) }) {
  if (!key || key.type !== 'service_account' || !key.client_email || !key.private_key) {
    throw new Error('ključ nije JSON ključ servisnog naloga (type, client_email, private_key)');
  }
  if (!/^[A-Za-z][\w]*(\.[A-Za-z][\w]*)+$/.test(pkg || '')) throw new Error(`neispravan package: ${pkg}`);
  let token = null;

  async function getToken() {
    if (token) return token;
    const r = await fetchFn(TOKEN_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: signedAssertion(key, now()) }).toString(),
    });
    const text = await r.text();
    if (!r.ok) throw apiError('prijava servisnog naloga', r.status, text);
    token = JSON.parse(text).access_token;
    return token;
  }

  async function call(method, path, query) {
    if (!allowed(method, path)) throw new Error(`odbijeno: ${method} ${path} nije dozvoljen u fazi 1 (samo čitanje)`);
    const qs = query ? '?' + new URLSearchParams(query).toString() : '';
    const r = await fetchFn(API + pkg + path + qs, { method, headers: { authorization: `Bearer ${await getToken()}` } });
    const text = await r.text();
    if (!r.ok) throw apiError(`${method} ${path}`, r.status, text);
    return text ? JSON.parse(text) : {};
  }

  // Edit se otvara samo za čitanje i uvijek se briše, i kad čitanje padne.
  async function withEdit(fn) {
    const edit = await call('POST', '/edits');
    try {
      return await fn(edit.id);
    } finally {
      await call('DELETE', `/edits/${edit.id}`);
    }
  }

  return {
    account: key.client_email,
    tracks: () => withEdit(async (id) => (await call('GET', `/edits/${id}/tracks`)).tracks || []),
    listings: () => withEdit(async (id) => (await call('GET', `/edits/${id}/listings`)).listings || []),
    details: () => withEdit((id) => call('GET', `/edits/${id}/details`)),
    async reviews({ max = 100 } = {}) {
      const out = [];
      let tokenPage;
      do {
        const q = { maxResults: String(Math.min(100, max - out.length)) };
        if (tokenPage) q.token = tokenPage;
        const page = await call('GET', '/reviews', q);
        out.push(...(page.reviews || []));
        tokenPage = page.tokenPagination && page.tokenPagination.nextPageToken;
      } while (tokenPage && out.length < max);
      return out;
    },
  };
}

module.exports = { createClient, allowed };
