import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import basicSsl from '@vitejs/plugin-basic-ssl'

// `npm run dev:mobile` : HTTPS (certificat auto-signé) pour tester les capteurs sur l'iPhone.
export default defineConfig(({ mode }) => ({
  build: {
    rolldownOptions: {
      input: {
        app: 'index.html',
        dashboard: 'dashboard/index.html',
      },
    },
  },
  plugins: [
    vue(),
    mode === 'mobile' && basicSsl(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: { globPatterns: ['**/*.{js,css,html,png,mp3}'] },
      manifest: {
        name: 'BAO — Bulbe A Optimisme',
        short_name: 'BAO',
        lang: 'fr',
        display: 'fullscreen',
        orientation: 'portrait',
        background_color: '#1a1630',
        theme_color: '#1a1630',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
    }),
  ],
}))
