import path from 'node:path'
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
        entry: path.resolve(import.meta.dirname, 'src/index.ts'),
        formats: ['es'],
        fileName: 'index',
        cssFileName: 'styles',
      },
      rollupOptions: {
        external: (id) => externalPackages.some((name) => id === name || id.startsWith(`${name}/`)),
      },
    },
  }),
)
