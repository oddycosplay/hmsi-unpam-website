import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Alias "@/" untuk komponen yang disalin dari beUI (mengacu ke src/).
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    port: 5176,
    strictPort: true,
    // Permintaan /api diteruskan ke server Express (npm run dev menjalankan keduanya).
    proxy: { '/api': 'http://localhost:3001' },
    // Header keamanan dev agar CSP dan kebijakan browser bisa diuji langsung di localhost.
    // Catatan: 'unsafe-inline' pada script-src dan ws:/wss: pada connect-src hanya untuk HMR Vite dev;
    // pada server produksi (server/src/index.js) script-src 100% ketat ('self').
    headers: {
      'Content-Security-Policy': [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob: https://i.ytimg.com https://drive.google.com https://lh3.googleusercontent.com",
        "font-src 'self' data:",
        "connect-src 'self' ws: wss:",
        "frame-src 'self' https://www.youtube-nocookie.com https://www.youtube.com https://drive.google.com",
        "frame-ancestors 'none'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self' https://accounts.google.com",
      ].join('; '),
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    clearMocks: true,
    restoreMocks: true,
  },
})
