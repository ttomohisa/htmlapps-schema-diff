const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { gunzipSync } = require('node:zlib');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const { repository } = require('../app.config.json');
const project = `https://github.com/${repository.owner}/${repository.name}`;
const readable = fs.readFileSync(path.join(root, 'dist/index.html'));
const alias = fs.readFileSync(path.join(root, 'schema-diff.html'));
const wrapper = fs.readFileSync(path.join(root, 'dist/index.self-extract.html'), 'utf8');

function normalize(value, file) {
  const html = value.toString('utf8').replace(/\r\n/g, '\n');
  const metadata = html.match(/<div data-bk-info [^>]*data-built="([^"]*)" data-revision="([^"]*)"/);
  assert.ok(metadata, file + ': missing build information');
  const [, built, revision] = metadata;
  const timestamp = html.match(/"generatedAtUtc":"([^"]+)"/)?.[1];
  assert.equal(built, new Date(timestamp).toISOString().slice(0, 16).replace('T', ' ') + ' UTC', file + ': build time');

  // The tracked download is committed after its source. Only local builds with
  // uncommitted inputs or no Git metadata may omit their source revision.
  const tracked = file === 'schema-diff.html';
  const ci = process.env.GITHUB_ACTIONS === 'true';
  if (tracked || ci || revision) assert.match(revision, /^[a-f0-9]{40}$/, file + ': build from a clean source commit');
  if (!tracked && ci) assert.equal(revision, process.env.GITHUB_SHA, file + ': expected the Actions checkout');
  const url = revision ? `${project}/tree/${revision}` : project;
  const source = html.match(/<a data-bk-source href="([^"]+)"[^>]*>([^<]+)<\/a>/);
  assert.equal(source?.[1], url, file + ': source link');
  assert.equal(source[2], url, file + ': offline source address');

  return html.replace(`"generatedAtUtc":"${timestamp}"`, '"generatedAtUtc":"BUILD_TIME"')
    .replace(`data-built="${built}" data-revision="${revision}"`, 'data-built="BUILD_TIME" data-revision=""')
    .replace(source[0], source[0].replaceAll(url, project));
}

assert.equal(normalize(alias, 'schema-diff.html'), normalize(readable, 'dist/index.html'),
  'Rebuild and copy dist/index.html to schema-diff.html. Only build time and verified source metadata may differ.');
const payload = wrapper.match(/<script id="self-extract-payload" type="application\/octet-stream">([A-Za-z0-9+/=\s]+)<\/script>/);
assert.ok(payload, 'Self-extract payload exists');
const restored = gunzipSync(Buffer.from(payload[1], 'base64'));
assert.deepEqual(restored, readable, 'Self-extract restores the exact readable HTML');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'schema-diff-release-'));
try {
  const restoredPath = path.join(temp, 'restored.html'); fs.writeFileSync(restoredPath, restored);
  for (const html of [path.join(root, 'dist/index.html'), path.join(root, 'schema-diff.html'), restoredPath]) {
    console.log(`Testing runtime: ${html}`);
    const result = spawnSync(process.execPath, ['--test', path.join(__dirname, 'test-schema-diff.cjs')], {
      env: { ...process.env, SCHEMA_DIFF_HTML: html }, stdio: 'inherit'
    });
    assert.equal(result.status, 0, `Runtime tests passed: ${html}`);
  }
} finally { fs.rmSync(temp, { recursive: true, force: true }); }
console.log('Release alias parity and all three generated runtimes passed.');
