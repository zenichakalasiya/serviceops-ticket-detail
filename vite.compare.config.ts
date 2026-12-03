import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

/* The old-vs-new create-page comparison, built as ONE self-contained file for an artifact:
 * every chunk inlined, assets as data URIs. Run: npx vite build --config vite.compare.config.ts */
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  assetsInclude: ['**/*.svg', '**/*.csv'],
  build: {
    outDir: 'dist-compare',
    emptyOutDir: true,
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    rollupOptions: { input: path.resolve(__dirname, 'compare.html'), output: { inlineDynamicImports: true } },
  },
})
