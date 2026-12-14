import path from 'node:path'
import { existsSync } from 'node:fs'
import { defineConfig, mergeConfig } from 'vite'
import packageJson from './package.json' with { type: 'json' }
import baseConfig from './vite.config.ts'

const externalPackages = [
  ...Object.keys(packageJson.dependencies),
  ...Object.keys(packageJson.peerDependencies),
]

export default mergeConfig(
  baseConfig,
  defineConfig({
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      cssCodeSplit: false,
      assetsInlineLimit: 0,
      assetsDir: 'assets',
      lib: {
        entry: Object.fromEntries(Object.entries(packageJson.exports)
          .filter(([, value]) => typeof value === 'object')
          .map(([key, value]) => {
            const name = key === '.' ? 'index' : key.slice(2)
            const sourceBase = (value as { types: string }).types.replace('./dist/', 'src/').replace('.d.ts', '')
            const source = existsSync(path.resolve(import.meta.dirname, `${sourceBase}.ts`))
              ? `${sourceBase}.ts`
              : `${sourceBase}.tsx`
            return [name, path.resolve(import.meta.dirname, source)]
          })),
        formats: ['es'],
        fileName: (_, name) => name + '.js',
        cssFileName: 'styles',
      },
      rollupOptions: {
        external: (id) => externalPackages.some((name) => id === name || id.startsWith(`${name}/`)),
      },
    },
  }),
)
