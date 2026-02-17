// Plugins
import Components from 'unplugin-vue-components/vite'
import Vue from '@vitejs/plugin-vue'
import Vuetify, { transformAssetUrls } from 'vite-plugin-vuetify'
import Fonts from 'unplugin-fonts/vite'
import VueRouter from 'unplugin-vue-router/vite'

// Utilities
import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'

// Determinar el valor de VITE_API_URL para la inyección.
// Esto lee la variable pasada por el entorno de Docker (que es '/api' en producción).
const apiBaseUrl = process.env.VITE_API_URL || '/api';

// https://vitejs.dev/config/
export default defineConfig({
  base: '/fitai/',
  plugins: [
    VueRouter(),
    Vue({
      template: { transformAssetUrls },
    }),
    Vuetify({
      autoImport: true,
      styles: {
        configFile: 'src/styles/settings.scss',
      },
    }),
    Components(),
    Fonts({
      fontsource: {
        families: [
          {
            name: 'Roboto',
            weights: [100, 300, 400, 500, 700, 900],
            styles: ['normal', 'italic'],
          },
        ],
      },
    }),
  ],
  optimizeDeps: {
    exclude: [
      'vuetify',
      'vue-router',
      'unplugin-vue-router/runtime',
      'unplugin-vue-router/data-loaders',
      'unplugin-vue-router/data-loaders/basic',
    ],
  },
  define: {
    'process.env': {},
    // CORRECCIÓN CLAVE: Sobrescribir forzadamente el valor de VITE_API_URL.
    // JSON.stringify es necesario porque Vite realiza una sustitución literal de cadenas.
    //'import.meta.env.VITE_API_URL': JSON.stringify(apiBaseUrl),
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('src', import.meta.url)),
    },
    extensions: [
      '.js',
      '.json',
      '.jsx',
      '.mjs',
      '.ts',
      '.tsx',
      '.vue',
    ],
  },
  server: {
    port: 3000,
    host: true,
    proxy: {
      // Redirige las peticiones /api al servidor Express en el puerto 9000
      '/api': {
        target: 'http://localhost:9000',
        changeOrigin: true, // Necesario para vhosts
      },
      // Redirige las peticiones /ws al servidor de WebSockets en el puerto 8082
      '/ws': {
        target: 'ws://localhost:8082',
        ws: true, // ¡Esta línea es crucial para que funcionen los WebSockets!
      }
    }
  },
})