#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { McpServer } from '@modelcontextprotocol/server'
import { serveStdio } from '@modelcontextprotocol/server/stdio'
import * as z from 'zod/v4'

const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8')
const catalog = JSON.parse(read('./catalog.json'))
const manifest = JSON.parse(read('../../package.json'))
const guide = {
  skill: read('../../skills/zubrium-ui/SKILL.md'),
  api: read('../../skills/zubrium-ui/references/api.md'),
  composition: read('../../skills/zubrium-ui/references/composition.md'),
}
const result = (value) => ({
  content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value, null, 2) }],
})
const readOnly = { readOnlyHint: true, idempotentHint: true, openWorldHint: false }

serveStdio(() => {
  const server = new McpServer({ name: 'zubrium-ui', version: manifest.version })

  server.registerTool('search_components', {
    description: 'Find public Zubrium UI components, hooks and utilities by name or purpose. Russian and English keywords are supported.',
    inputSchema: z.object({
      query: z.string().describe('Component name or purpose, for example calendar, диалог, layout'),
      limit: z.number().int().min(1).max(50).default(15),
      kind: z.enum(['component', 'hook', 'utility', 'all']).default('component'),
    }),
    annotations: readOnly,
  }, async ({ query, limit, kind }) => {
    const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
    const matches = catalog.items.filter((item) => kind === 'all' || item.kind === kind)
      .map((item) => {
        const name = item.name.toLowerCase()
        const text = (item.name + ' ' + item.description + ' ' + item.entry).toLowerCase()
        const score = words.reduce((n, word) => n + (name === word ? 10 : name.includes(word) ? 5 : text.includes(word) ? 1 : 0), 0)
        return { item, score }
      }).filter(({ score }) => !words.length || score > 0)
      .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name))
    return result({ version: manifest.version, total: matches.length,
      results: matches.slice(0, limit).map(({ item }) => ({
        name: item.name, entry: item.entry, kind: item.kind, description: item.description,
      })) })
  })

  server.registerTool('get_component', {
    description: 'Get the public import, source location and declared props for a component or compound part, such as Table.Row.',
    inputSchema: z.object({ name: z.string().min(1) }),
    annotations: readOnly,
  }, async ({ name }) => {
    const item = catalog.items.find((entry) => entry.name.toLowerCase() === name.trim().toLowerCase())
    if (!item) return { ...result({ error: 'Unknown public export. Use search_components to find a name.' }), isError: true }
    return result({ version: manifest.version, ...item,
      note: 'Props are summarized from the published API. For unions and inherited HTML props, consult the installed TypeScript declarations.' })
  })

  server.registerTool('get_design_tokens', {
    description: 'Read design token names and declared values. Values can differ by theme or density.',
    inputSchema: z.object({
      category: z.enum(['color', 'surface', 'font', 'type', 'space', 'radius', 'weight',
        'line-height', 'tracking', 'letter-spacing', 'duration', 'ease', 'layer', 'local-layer', 'page', 'layout', 'measure', 'all']).default('all'),
    }),
    annotations: readOnly,
  }, async ({ category }) => result({ version: manifest.version,
    tokens: Object.fromEntries(Object.entries(catalog.tokens)
      .filter(([name]) => category === 'all' || name.startsWith('--' + category + '-'))) }))

  server.registerTool('get_guidance', {
    description: 'Read Zubrium UI composition examples, entry point guidance or the complete skill instructions.',
    inputSchema: z.object({ topic: z.enum(['skill', 'api', 'composition']).default('composition') }),
    annotations: readOnly,
  }, async ({ topic }) => result(guide[topic]))

  for (const [name, content] of Object.entries(guide)) {
    server.registerResource(name, 'zubrium://guidance/' + name, {
      title: 'Zubrium UI ' + name, mimeType: 'text/markdown',
      description: 'Versioned Zubrium UI guidance',
    }, async (uri) => ({ contents: [{ uri: uri.href, text: content }] }))
  }

  return server
})
