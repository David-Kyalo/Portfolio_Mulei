import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { routes } from './src/routes.js'

// Emit a real HTML file for every page so direct visits work on static hosts.
const staticRoutes = {
  name: 'static-routes',
  apply: 'build',
  enforce: 'post',
  generateBundle(_, bundle) {
    const html = String(bundle['index.html'].source)
    Object.values(routes).forEach(({ path, title, description }) => {
      if (path === '/') return
      this.emitFile({
        type: 'asset',
        fileName: `${path.slice(1)}index.html`,
        source: html
          .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
          .replace(/(name="description"\s+content=")[^"]*/, `$1${description}`),
      })
    })
  },
}

export default defineConfig({
  plugins: [react(), staticRoutes],
})
