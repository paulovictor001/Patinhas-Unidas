import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server:{
    allowedHosts:[
      'patinhas-unidas-front.onrender.com',
      'patinhas-unidas-front-qgm7.onrender.com',
    ]
  }
})
