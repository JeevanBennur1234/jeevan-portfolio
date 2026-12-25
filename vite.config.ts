import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
  // React Flow imports only the memo-cache helper. React 19 ships it natively.
  resolve: { alias: [{ find: /^react-compiler-runtime$/, replacement: 'react/compiler-runtime' }] },
  server: {
    fs: {
      strict: true,
      allow: ['.'],
      deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.qa/**'],
    },
  },
})
