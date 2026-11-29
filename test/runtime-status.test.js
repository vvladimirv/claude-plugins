const h = require('../plugins/project-guard/hooks/test/helpers');
const test = require('node:test');
const assert = require('node:assert/strict');
const { run } = require('../plugins/project-guard/hooks/guard');
const { inspect } = require('../plugins/project-guard/hooks/lib/runtime-status');

test('zdravlje: bilježi stvarno opaženo izvršavanje Claude hooka', () => {
  const root = h.project({ marker: true });
  run(h.pre(root, 'Read', { file_path: 'a.js' }));
  const rows = inspect(h.HOME);
  assert.deepStrictEqual(rows.map(r => r.runtime), ['claude']);
  assert.ok(rows.every(r => r.observed && r.fresh && r.version));
});
