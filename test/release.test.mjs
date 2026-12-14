import assert from 'node:assert/strict'
import test from 'node:test'
import { checkPackedExports, readPublishedSha, readRegistryPackage, selectReleaseVersion } from '../scripts/prepare-release.mjs'

const sha = 'a'.repeat(40)

test('selects initial, patch, minor and major releases', () => {
  const latest = { version: '0.1.7', gitHead: 'b'.repeat(40) }
  assert.deepEqual(selectReleaseVersion('0.1.0', null, sha), { version: '0.1.0', skip: false })
  assert.deepEqual(selectReleaseVersion('0.1.0', latest, sha), { version: '0.1.8', skip: false })
  assert.deepEqual(selectReleaseVersion('0.2.0', latest, sha), { version: '0.2.0', skip: false })
  assert.deepEqual(selectReleaseVersion('1.0.0', latest, sha), { version: '1.0.0', skip: false })
})

test('skips an already published commit and rejects invalid versions', () => {
  assert.deepEqual(selectReleaseVersion('0.1.0', { version: '0.1.8', gitHead: sha }, sha), {
    version: '0.1.8', skip: true,
  })
  for (const version of ['01.0.0', '1.2', '1.0.0-beta', 'invalid']) {
    assert.throws(() => selectReleaseVersion(version, null, sha))
  }
  assert.throws(() => selectReleaseVersion('1.0.0', { version: 'invalid' }, sha))
})

test('only treats a missing package as absent', () => {
  const failure = (code) => () => ({ status: 1, stdout: JSON.stringify({ error: { code } }) })
  assert.equal(readRegistryPackage('@zubrium/ui', failure('E404')), null)
  for (const code of ['E401', 'E403', 'ENETUNREACH']) {
    assert.throws(() => readRegistryPackage('@zubrium/ui', failure(code)), new RegExp(code))
  }
  const metadata = { version: '0.1.1', gitHead: sha }
  assert.deepEqual(readRegistryPackage('@zubrium/ui', () => ({
    status: 0, stdout: JSON.stringify(metadata),
  })), metadata)
})

test('checks every conditional export in the packed files', () => {
  const manifest = { exports: { '.': { types: './dist/index.d.ts', import: './dist/index.js' } } }
  assert.doesNotThrow(() => checkPackedExports(manifest, [
    { path: 'dist/index.d.ts' }, { path: 'dist/index.js' },
  ]))
  assert.throws(() => checkPackedExports(manifest, [{ path: 'dist/index.js' }]), /dist\/index.d.ts/)
})

test('reads the commit from the published archive when registry metadata omits it', () => {
  const run = (command) => command === 'npm'
    ? JSON.stringify([{ filename: 'package.tgz' }])
    : JSON.stringify({ name: '@zubrium/ui', version: '0.1.8', gitHead: sha })
  assert.equal(readPublishedSha('@zubrium/ui', '0.1.8', run), sha)
  assert.throws(() => readPublishedSha('@zubrium/ui', '0.1.9', run), /does not match/)
})
