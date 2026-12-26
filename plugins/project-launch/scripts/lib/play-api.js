// Klijent za Google Play Developer API (androidpublisher v3), bez npm zavisnosti.
// Podrazumijevano samo čita (faza 1, ADR 0002): GET, otvaranje edita (POST /edits) i njegovo
// brisanje. Sa { write: true } (faza 2) dozvoljava još: listing po jeziku, test trackove,
// upload bundlea, validate, commit i odgovor na recenziju. Production track je uvijek odbijen,
// i kad bi servisni nalog imao to pravo. Sve ostalo se odbija prije nego što ode na mrežu.

const { createSign } = require('node:crypto');

const SCOPE = 'https://www.googleapis.com/auth/androidpublisher';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const HOST = 'https://androidpublisher.googleapis.com';
const API = `${HOST}/androidpublisher/v3/applications/`;
const UPLOAD = `${HOST}/upload/androidpublisher/v3/applications/`;
const REPLY_MAX = 350;

const b64 = (v) => Buffer.from(typeof v === 'string' ? v : JSON.stringify(v)).toString('base64url');

const isProduction = (track) => {
  try { return decodeURIComponent(track).trim().toLowerCase() === 'production'; } catch { return true; }
};

// Da li je poziv dozvoljen. path je dio poslije /applications/{package}.
function allowed(method, path, { write = false } = {}) {
  if (method === 'GET') return true;
  if (method === 'POST' && path === '/edits') return true;
  if (method === 'DELETE' && /^\/edits\/[^/:]+$/.test(path)) return true;
  if (!write) return false;
  const track = path.match(/^\/edits\/[^/:]+\/tracks\/([^/:]+)$/);
  if (track) return (method === 'PUT' || method === 'PATCH') && !isProduction(track[1]);
  if ((method === 'PUT' || method === 'PATCH') && /^\/edits\/[^/:]+\/listings\/[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(path)) return true;
  if (method === 'POST' && /^\/edits\/[^/:]+(:validate|:commit|\/bundles)$/.test(path)) return true;
  if (method === 'POST' && /^\/reviews\/[^/:]+:reply$/.test(path)) return true;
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

function createClient({ key, pkg, write = false, fetchFn = globalThis.fetch, now = () => Math.floor(Date.now() / 1000) }) {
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

  // body: objekt (JSON) ili Buffer (upload bundlea na upload adresu).
  async function call(method, path, query, body) {
    if (!allowed(method, path, { write })) {
      throw new Error(`odbijeno: ${method} ${path} ${write ? 'nije dozvoljen (Production i ostalo ostaje vlasniku)' : 'nije dozvoljen bez pisanja (samo čitanje)'}`);
    }
    const qs = query ? '?' + new URLSearchParams(query).toString() : '';
    const headers = { authorization: `Bearer ${await getToken()}` };
    const opts = { method, headers };
    let base = API;
    if (Buffer.isBuffer(body)) { base = UPLOAD; headers['content-type'] = 'application/octet-stream'; opts.body = body; }
    else if (body !== undefined) { headers['content-type'] = 'application/json'; opts.body = JSON.stringify(body); }
    const r = await fetchFn(base + pkg + path + qs, opts);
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

  // Pisanje kroz edit: fn upiše izmjene, Google ih provjeri (validate). Bez confirm se edit
  // briše i ništa nije objavljeno; sa confirm ide commit koji ne poništava izmjene na pregledu.
  async function withWriteEdit(fn, { confirm = false, notForReview = false } = {}) {
    const edit = await call('POST', '/edits');
    let committed = false;
    try {
      const result = await fn(edit.id);
      await call('POST', `/edits/${edit.id}:validate`);
      if (confirm) {
        const q = { changesInReviewBehavior: 'ERROR_IF_IN_REVIEW' };
        if (notForReview) q.changesNotSentForReview = 'true';
        await call('POST', `/edits/${edit.id}:commit`, q);
        committed = true;
      }
      return { committed, result };
    } finally {
      if (!committed) await call('DELETE', `/edits/${edit.id}`).catch(() => {});
    }
  }

  return {
    account: key.client_email,
    // texts: { "en-US": { title, shortDescription, fullDescription }, ... }; mijenja samo data polja.
    updateListings: (texts, opts) => withWriteEdit(async (id) => {
      const done = [];
      for (const [lang, t] of Object.entries(texts)) {
        const patch = {};
        for (const f of ['title', 'shortDescription', 'fullDescription']) if (t[f] != null) patch[f] = t[f];
        if (!Object.keys(patch).length) continue;
        await call('PATCH', `/edits/${id}/listings/${lang}`, undefined, { language: lang, ...patch });
        done.push({ lang, polja: Object.keys(patch) });
      }
      return done;
    }, opts),
    // Izdanje na test track: upload bundlea, pa release sa tim versionCodeom i „šta je novo“.
    release: ({ track, bundle, notes = {}, status = 'completed', name }, opts) => {
      if (isProduction(track)) return Promise.reject(new Error('odbijeno: Production pokreće vlasnik u Play Consoleu (ADR 0002)'));
      if (!['completed', 'draft'].includes(status)) return Promise.reject(new Error(`status mora biti completed ili draft, ne ${status}`));
      return withWriteEdit(async (id) => {
        const up = await call('POST', `/edits/${id}/bundles`, { uploadType: 'media' }, bundle);
        const rel = { versionCodes: [String(up.versionCode)], status };
        if (name) rel.name = name;
        const rn = Object.entries(notes).map(([language, text]) => ({ language, text }));
        if (rn.length) rel.releaseNotes = rn;
        await call('PUT', `/edits/${id}/tracks/${encodeURIComponent(track)}`, undefined, { track, releases: [rel] });
        return { versionCode: up.versionCode, track, status };
      }, opts);
    },
    async reply(reviewId, text) {
      const t = String(text || '').trim();
      if (!t) throw new Error('prazan odgovor');
      if ([...t].length > REPLY_MAX) throw new Error(`odgovor ima ${[...t].length} znakova, Google prima najviše ${REPLY_MAX}`);
      return call('POST', `/reviews/${encodeURIComponent(reviewId)}:reply`, undefined, { replyText: t });
    },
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

module.exports = { createClient, allowed, isProduction, REPLY_MAX };
