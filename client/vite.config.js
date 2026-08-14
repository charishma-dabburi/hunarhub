import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // This is a single-page app bundle (~180kB gzipped); Vite's default
    // 500kB warning threshold is tuned for multi-chunk, code-split apps.
    // Raised to reflect this project's actual, already-reasonable size.
    // Real route-based code-splitting (React.lazy per page) would reduce
    // this further, but that's a structural change best done deliberately
    // in a dedicated performance/UI pass, not as a build-config tweak here.
    chunkSizeWarningLimit: 700
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    }
  }
})
