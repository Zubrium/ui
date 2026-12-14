import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const manifest = JSON.parse(
  readFileSync(`${process.cwd()}/package.json`, 'utf8'),
) as { exports: Record<string, unknown> }

describe('public catalog taxonomy', () => {
  it('keeps domain entrypoints inside primitives, components, and layouts', () => {
    const exports = manifest.exports

    for (const entry of ['./primitives', './components', './layouts']) {
      expect(exports).toHaveProperty(entry)
    }

    for (const entry of [
      './components/calendar',
      './components/chart',
      './components/commands',
      './components/files',
      './components/media',
      './components/editor',
      './components/image-editor',
      './components/canvas',
      './components/navigation',
      './components/overlay',
      './components/menu',
      './components/table',
      './components/sound',
      './layouts/collection',
    ]) {
      expect(exports).toHaveProperty(entry)
    }
  })

  it('does not expose the former domain roots as parallel catalog categories', () => {
    for (const entry of [
      './media',
      './files',
      './image',
      './editor',
      './canvas',
      './calendar',
      './charts',
      './collections',
      './interactions',
    ]) {
      expect(manifest.exports).not.toHaveProperty(entry)
    }
  })
})
