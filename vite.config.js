import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const page = (path) => fileURLToPath(new URL(path, import.meta.url))

// Vite's dev and preview servers would otherwise serve the home page for /about.
const aboutRedirect = {
  name: 'about-redirect',
  configureServer: (server) => redirectAbout(server),
  configurePreviewServer: (server) => redirectAbout(server),
}

function redirectAbout(server) {
  server.middlewares.use((req, res, next) => {
    if (req.url === '/about' || req.url.startsWith('/about?')) {
      res.statusCode = 301
      res.setHeader('Location', req.url.replace('/about', '/about/'))
      res.end()
      return
    }
    next()
  })
}

export default defineConfig({
  plugins: [react(), aboutRedirect],
  build: {
    rollupOptions: {
      input: {
        main: page('./index.html'),
        about: page('./about/index.html'),
      },
    },
  },
})
