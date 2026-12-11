import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

function githubPagesRoutes(): Plugin {
  return {
    name: 'conecta:github-pages-routes',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const index = bundle['index.html']
      if (index?.type !== 'asset') this.error('No se generó el index.html de Conecta.')

      // GitHub Pages serves directory indexes when a client-side route is reloaded.
      for (const route of ['configurar', 'jugar', 'resultados']) {
        this.emitFile({
          type: 'asset',
          fileName: route + '/index.html',
          source: index.source,
        })
      }
    },
  }
}

export default defineConfig(({ mode }) => {
  const githubPages = mode === 'github-pages'
  return {
    base: githubPages ? '/CONECTA/' : '/',
    plugins: [react(), tailwindcss(), githubPages && githubPagesRoutes()],
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/tests/setup.ts'],
    },
  }
})
