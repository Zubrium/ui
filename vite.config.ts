import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      { find: /^@zubrium\/ui\/layouts$/, replacement: path.resolve(import.meta.dirname, './src/ui/layouts/index.ts') },
      { find: /^@zubrium\/ui\/primitives$/, replacement: path.resolve(import.meta.dirname, './src/ui/primitives/index.ts') },
      { find: /^@zubrium\/ui\/components\/overlay$/, replacement: path.resolve(import.meta.dirname, './src/ui/components/Overlay/index.tsx') },
      { find: '@', replacement: path.resolve(import.meta.dirname, './src') },
    ],
  },
})
