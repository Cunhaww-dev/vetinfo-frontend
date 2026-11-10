import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// O front chama /backend/... e o Vite repassa para a API na porta 3334.
// Assim o navegador vê um endereço só, e o cookie do login funciona.
export default defineConfig({
  plugins: [
    tanstackRouter({ target: 'react', autoCodeSplitting: true }),
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    port: 5173,
    // O backend só aceita login vindo desta porta (BETTER_AUTH_TRUSTED_ORIGINS).
    // Se ela estiver ocupada, o Vite para com erro em vez de ir para a 5174.
    strictPort: true,
    proxy: {
      '/backend': {
        target: 'http://localhost:3334',
        rewrite: (path) => path.replace(/^\/backend/, ''),
      },
    },
  },
})
