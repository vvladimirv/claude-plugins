// Granice dužine teksta na Play stranici (Play Console, poznate granice; provjeriti ako Google javi grešku).
const LIMITS = { title: 30, shortDescription: 80, fullDescription: 4000, releaseNotes: 500 };
const LABEL = { title: 'naziv', shortDescription: 'kratki opis', fullDescription: 'puni opis', releaseNotes: 'šta je novo' };

// Broji znakove kao korisnik (emoji i slova sa kvačicama = jedan znak).
const len = (s) => [...String(s || '')].length;

// texts: { "en-US": { title, shortDescription, fullDescription, releaseNotes }, ... }
function checkLengths(texts) {
  const rows = [];
  for (const [lang, t] of Object.entries(texts || {})) {
    for (const [field, max] of Object.entries(LIMITS)) {
      if (t[field] == null) continue;
      const n = len(t[field]);
      rows.push({ lang, field: LABEL[field], n, max, ok: n <= max });
    }
  }
  return rows;
}

module.exports = { LIMITS, checkLengths, len };
