import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { checkPackedExports } from '../scripts/prepare-release.mjs'

const directory = mkdtempSync(join(tmpdir(), 'zubrium-consumer-'))
try {
  const manifest = JSON.parse(readFileSync('package.json', 'utf8'))
  const [packed] = JSON.parse(execFileSync('npm', [
    'pack', '--json', '--ignore-scripts', '--pack-destination', directory,
  ], { encoding: 'utf8' }))
  checkPackedExports(manifest, packed.files)
  for (const file of ['licenses/material-symbols/LICENSE', 'licenses/material-symbols/NOTICE']) {
    if (!packed.files.some(entry => entry.path === file)) throw new Error('Missing ' + file)
  }
  writeFileSync(join(directory, 'package.json'), JSON.stringify({
    name: 'zubrium-consumer-test', version: '1.0.0', private: true, type: 'module',
  }))
  execFileSync('npm', [
    'install', '--ignore-scripts', '--omit=optional', '--no-audit', '--no-fund',
    join(directory, packed.filename), 'react@19', 'react-dom@19',
  ], { cwd: directory, stdio: 'inherit' })
  execFileSync(process.execPath, ['--input-type=module', '--eval', `
    import { Hero } from '@zubrium/ui/layouts'
    import { Button, Heading, Text } from '@zubrium/ui/primitives'
    import { Icon, Home } from '@zubrium/ui/icons'
    import { Tabs } from '@zubrium/ui/components/navigation'
    import { access } from 'node:fs/promises'
    if (!Hero) throw new Error('Missing Hero export')
    if (!Heading || !Text) throw new Error('Missing typography exports')
    if (!Button) throw new Error('Missing Button export')
    if (!Icon || !Home || !Tabs) throw new Error('Missing icons or navigation exports')
    await access(new URL(import.meta.resolve('@zubrium/ui/styles.css')))
  `], { cwd: directory, stdio: 'inherit' })
  console.log('Packed package installed and imported successfully.')
} finally {
  rmSync(directory, { recursive: true, force: true })
}
