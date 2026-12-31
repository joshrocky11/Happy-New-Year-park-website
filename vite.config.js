import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Relative paths also work when GitHub Pages serves this from /<repo>/.
  base: './',
  plugins: [react(), tailwindcss()],
})
