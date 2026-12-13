import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  root: 'src',
  publicDir: '../public',
  plugins: [react()],
  resolve: {
    alias: {
      'three-core': fileURLToPath(new URL('./node_modules/three/build/three.core.js', import.meta.url)),
    },
  },
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    target: 'es2022',
    rollupOptions: {
      output: {
        onlyExplicitManualChunks: true,
        manualChunks(id) {
          if (id.endsWith('/three/build/three.module.js')) return 'webgl'
          if (id.includes('node_modules/three/')) return 'three-core'
          if (id.includes('node_modules/@react-three/') || id.includes('node_modules/react-reconciler'))
            return 'renderer'
          if (id.includes('node_modules/gsap/') || id.includes('node_modules/lenis/')) return 'scroll'
        },
      },
    },
  },
})
