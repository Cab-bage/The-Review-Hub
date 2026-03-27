import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import { apiServerPlugin } from './vite-plugin-api-server.js'

export default defineConfig({
  plugins: [vue(), apiServerPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  }
})
