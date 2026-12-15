import { mkdirSync, readFileSync, writeFileSync, chmodSync, existsSync, copyFileSync } from 'node:fs'
import path from 'node:path'
import ts from 'typescript'
import { build } from 'esbuild'
import { descriptions } from '../tools/mcp/metadata.mjs'

const root = process.cwd()
const output = path.join(root, 'dist/ai')
mkdirSync(output, { recursive: true })
const config = ts.readConfigFile('tsconfig.json', ts.sys.readFile)
if (config.error) throw new Error(ts.flattenDiagnosticMessageText(config.error.messageText, '\n'))
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root)
const entries = [
  ['@zubrium/ui/primitives', 'src/ui/primitives/index.ts'],
  ['@zubrium/ui/layouts', 'src/ui/layouts/index.ts'],
  ['@zubrium/ui/components', 'src/ui/components/index.ts'],
  ['@zubrium/ui', 'src/index.ts'],
]
const program = ts.createProgram(entries.map(([, file]) => path.join(root, file)), parsed.options)
const checker = program.getTypeChecker()
const local = (node) => {
  if (!node) return false
  const file = path.relative(root, node.getSourceFile().fileName)
  return file.startsWith('src' + path.sep) && !file.includes('node_modules')
}
const common = new Set(['children', 'as', 'ref', 'render', 'variant', 'size', 'disabled', 'value',
  'defaultValue', 'onChange', 'onOpenChange', 'open', 'defaultOpen', 'className', 'mode', 'presentation'])
const format = (type, node) => checker.typeToString(type, node,
  ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope | ts.TypeFormatFlags.NoTruncation).slice(0, 400)
const doc = (symbol) => ts.displayPartsToString(symbol.getDocumentationComment(checker))
function describe(symbol, name, entry, parent) {
  const resolved = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol
  const node = resolved.valueDeclaration ?? resolved.declarations?.[0]
  if (!node) return null
  const type = checker.getTypeOfSymbolAtLocation(resolved, node)
  const signatures = type.getCallSignatures()
  const props = new Map()
  const variants = []
  const definitions = new Map()
  function collectTypes(typeNode, depth = 0) {
    if (!typeNode || depth > 2 || definitions.size >= 24) return
    function visit(child) {
      if (ts.isIdentifier(child)) {
        let target = checker.getSymbolAtLocation(child)
        if (target?.flags & ts.SymbolFlags.Alias) target = checker.getAliasedSymbol(target)
        const declaration = target?.declarations?.[0]
        if (declaration && local(declaration) &&
          (ts.isTypeAliasDeclaration(declaration) || ts.isInterfaceDeclaration(declaration)) &&
          !definitions.has(target.name)) {
          definitions.set(target.name, declaration.getText().slice(0, 1600))
          if (depth < 2) collectTypes(declaration.type ?? declaration, depth + 1)
        }
      }
      ts.forEachChild(child, visit)
    }
    ts.forEachChild(typeNode, visit)
    if (ts.isIdentifier(typeNode)) visit(typeNode)
  }
  let variantCount = 0
  for (const signature of signatures) {
    const parameter = signature.parameters[0]
    if (!parameter) continue
    const input = checker.getTypeOfSymbolAtLocation(parameter, node)
    const inputs = input.isUnion() ? input.types : [input]
    for (const variant of inputs) {
      variantCount++
      const required = []
      const discriminants = {}
      for (const prop of checker.getPropertiesOfType(variant)) {
        const declaration = prop.valueDeclaration ?? prop.declarations?.[0]
        if (!declaration || (!local(declaration) && !common.has(prop.name))) continue
        const propType = format(checker.getTypeOfSymbolAtLocation(prop, declaration), declaration)
        const isRequired = !(prop.flags & ts.SymbolFlags.Optional)
        if (isRequired) required.push(prop.name)
        if (['mode', 'kind', 'presentation'].includes(prop.name)) discriminants[prop.name] = propType
        if (declaration.type && local(declaration)) collectTypes(declaration.type)
        const existing = props.get(prop.name)
        if (existing) {
          existing.count++
          existing.required &&= isRequired
          if (!existing.types.includes(propType)) existing.types.push(propType)
        } else {
          props.set(prop.name, {
            name: prop.name, types: [propType], required: isRequired, count: 1,
            ...(doc(prop) && { description: doc(prop) }),
          })
        }
      }
      if (Object.keys(discriminants).length) variants.push({ discriminants, required })
    }
  }
  const position = node.getSourceFile().getLineAndCharacterOfPosition(node.getStart())
  return {
    name, entry, kind: /^use[A-Z]/.test(name) ? 'hook' : /^[A-Z]/.test(name) ? 'component' : 'utility',
    description: descriptions[name] ?? doc(resolved),
    source: path.relative(root, node.getSourceFile().fileName).split(path.sep).join('/') + ':' + (position.line + 1),
    ...(parent && { parent }),
    props: [...props.values()].map(({ types, count, ...prop }) => ({
      ...prop, type: types.join(' | '), required: prop.required && count === variantCount,
    })).sort((a, b) => a.name.localeCompare(b.name)),
    ...(variants.length > 1 && { variants: variants.slice(0, 20) }),
    ...(definitions.size && { typeDefinitions: Object.fromEntries(definitions) }),
  }
}

const items = []
const seen = new Set()
for (const [entry, file] of entries) {
  const source = program.getSourceFile(path.join(root, file))
  const module = source && checker.getSymbolAtLocation(source)
  if (!module) throw new Error('Cannot read ' + file)
  for (const symbol of checker.getExportsOfModule(module)) {
    const declaration = symbol.declarations?.[0]
    if (declaration && ts.isExportSpecifier(declaration) &&
      (declaration.isTypeOnly || declaration.parent.parent.isTypeOnly)) continue
    const resolved = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol
    if (!(resolved.flags & ts.SymbolFlags.Value) || seen.has(symbol.name)) continue
    seen.add(symbol.name)
    const item = describe(symbol, symbol.name, entry)
    if (!item) continue
    items.push(item)
    const node = resolved.valueDeclaration ?? resolved.declarations?.[0]
    const type = checker.getTypeOfSymbolAtLocation(resolved, node)
    for (const member of checker.getPropertiesOfType(type)) {
      const memberNode = member.valueDeclaration ?? member.declarations?.[0]
      if (!/^[A-Z]/.test(member.name) || !local(memberNode)) continue
      const part = describe(member, symbol.name + '.' + member.name, entry, symbol.name)
      if (part) items.push(part)
    }
  }
}
const tokens = {}
const css = readFileSync('src/styles/tokens.css', 'utf8')
for (const match of css.matchAll(/^\s*(--[\w-]+):\s*([^;]+);/gm)) {
  const [, name, value] = match
  if (/^--(color|surface|font|type|space|radius|weight|line-height|tracking|letter-spacing|duration|ease|layer|local-layer|page|layout|measure)-/.test(name)) {
    if (!tokens[name]) tokens[name] = []
    if (!tokens[name].includes(value.trim())) tokens[name].push(value.trim())
  }
}
const manifest = JSON.parse(readFileSync('package.json', 'utf8'))
writeFileSync(path.join(output, 'catalog.json'), JSON.stringify({ version: manifest.version, items, tokens }))
const bundle = await build({
  entryPoints: ['tools/mcp/server.mjs'], outfile: path.join(output, 'server.mjs'),
  bundle: true, platform: 'node', format: 'esm', target: 'node22',
  banner: { js: "import { createRequire as __createRequire } from 'node:module'; const require = __createRequire(import.meta.url);" },
  logLevel: 'warning', metafile: true,
})
const licenseDir = path.join(output, 'licenses')
mkdirSync(licenseDir, { recursive: true })
const packages = new Set()
for (const input of Object.keys(bundle.metafile.inputs)) {
  const parts = input.split('/')
  const index = parts.lastIndexOf('node_modules')
  if (index < 0 || !parts[index + 1]) continue
  const end = index + (parts[index + 1].startsWith('@') ? 3 : 2)
  packages.add(path.resolve(root, ...parts.slice(0, end)))
}
for (const directory of packages) {
  const info = path.join(directory, 'package.json')
  if (!existsSync(info)) continue
  const manifest = JSON.parse(readFileSync(info, 'utf8'))
  const prefix = manifest.name.replace(/[^\w.-]/g, '_') + '-' + manifest.version
  for (const filename of ['LICENSE', 'LICENSE.md', 'LICENSE.txt', 'NOTICE', 'NOTICE.md']) {
    const source = path.join(directory, filename)
    if (existsSync(source)) copyFileSync(source, path.join(licenseDir, prefix + '-' + filename))
  }
}
chmodSync(path.join(output, 'server.mjs'), 0o755)
console.log('Built Zubrium MCP catalog with ' + items.length + ' public exports.')
