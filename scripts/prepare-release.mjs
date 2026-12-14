import { execFileSync, spawnSync } from 'node:child_process'
import { appendFileSync, mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const registry = 'https://npm.pkg.github.com'

function parseVersion(value) {
  if (typeof value !== 'string' || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(value)) {
    throw new Error(`Expected a stable version, received ${value}`)
  }
  const parts = value.split('.').map(Number)
  if (!parts.every(Number.isSafeInteger)) throw new Error('Version exceeds safe integer range')
  return parts
}

function compareVersions(left, right) {
  const a = parseVersion(left)
  const b = parseVersion(right)
  for (let index = 0; index < 3; index++) {
    if (a[index] !== b[index]) return a[index] > b[index] ? 1 : -1
  }
  return 0
}

export function selectReleaseVersion(declared, latest, releaseSha) {
  parseVersion(declared)
  if (!latest) return { version: declared, skip: false }
  const parts = parseVersion(latest.version)
  if (latest.gitHead === releaseSha) return { version: latest.version, skip: true }
  if (parts[2] === Number.MAX_SAFE_INTEGER) throw new Error('Patch version exceeds safe integer range')
  const next = `${parts[0]}.${parts[1]}.${parts[2] + 1}`
  return { version: compareVersions(declared, next) > 0 ? declared : next, skip: false }
}

export function readRegistryPackage(name, run = spawnSync) {
  const result = run('npm', ['view', name, '--json', '--prefer-online', `--registry=${registry}`], {
    encoding: 'utf8',
  })
  if (result.error) throw result.error
  if (result.status !== 0) {
    let response
    try { response = JSON.parse(result.stdout) } catch { /* npm may report only on stderr */ }
    if (response?.error?.code === 'E404') return null
    throw new Error(`Cannot read package from GitHub Packages: ${response?.error?.code ?? result.stderr ?? 'unknown error'}`)
  }
  const metadata = JSON.parse(result.stdout)
  if (!metadata || typeof metadata.version !== 'string') throw new Error('Invalid registry metadata')
  return metadata
}

export function readPublishedSha(name, version, run = execFileSync) {
  parseVersion(version)
  const directory = mkdtempSync(join(tmpdir(), 'zubrium-release-'))
  try {
    const [packed] = JSON.parse(run('npm', [
      'pack', `${name}@${version}`, '--json', '--ignore-scripts',
      '--registry', registry, '--pack-destination', directory,
    ], { encoding: 'utf8' }))
    const manifest = JSON.parse(run('tar', [
      '-xOf', join(directory, packed.filename), 'package/package.json',
    ], { encoding: 'utf8' }))
    if (manifest.name !== name || manifest.version !== version) {
      throw new Error('Published package metadata does not match the requested version')
    }
    return manifest.gitHead
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
}

export function checkPackedExports(manifest, files) {
  const paths = new Set(files.map((file) => file.path))
  const targets = []
  function collect(value) {
    if (typeof value === 'string' && value.startsWith('./')) targets.push(value.slice(2))
    else if (value && typeof value === 'object') Object.values(value).forEach(collect)
  }
  collect(manifest.exports)
  for (const target of targets) {
    if (!paths.has(target)) throw new Error(`Package is missing export target: ${target}`)
  }
}

function main() {
  const sha = process.env.RELEASE_SHA
  const output = process.env.GITHUB_OUTPUT
  const temporaryDirectory = process.env.RUNNER_TEMP
  if (!/^[a-f0-9]{40}$/.test(sha ?? '') || !output || !temporaryDirectory) {
    throw new Error('Release SHA, output file and temporary directory are required')
  }
  const manifest = JSON.parse(readFileSync('package.json', 'utf8'))
  if (manifest.name !== '@zubrium/ui' || manifest.publishConfig?.registry !== registry) {
    throw new Error('Unexpected package name or publishing registry')
  }
  const latest = readRegistryPackage(manifest.name)
  if (latest && !latest.gitHead) {
    latest.gitHead = readPublishedSha(manifest.name, latest.version)
  }
  const release = selectReleaseVersion(manifest.version, latest, sha)
  appendFileSync(output, `version=${release.version}\nskip=${release.skip}\n`)
  if (release.skip) return

  // Only the disposable checkout used for packaging is changed.
  manifest.version = release.version
  manifest.gitHead = sha
  writeFileSync('package.json', `${JSON.stringify(manifest, null, 2)}\n`)
  const packed = JSON.parse(execFileSync('npm', [
    'pack', '--json', '--ignore-scripts', '--pack-destination', temporaryDirectory,
  ], { encoding: 'utf8' }))[0]
  checkPackedExports(manifest, packed.files)
  appendFileSync(output, `tarball=${join(temporaryDirectory, packed.filename)}\n`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main()
