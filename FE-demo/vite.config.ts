import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  server: { host: 'localhost', port: 5175, strictPort: true },
  build: { rollupOptions: { input: { storefront: 'index.html', admin: 'admin/index.html' } } },
  plugins: [react(), tailwindcss()],
})


