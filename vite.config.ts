import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react';


export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    base: '/MusicQuillWeb/',
    server: {
      port: 3231,
      host: '0.0.0.0',
      fs: {
        allow: ['..'] // Allow serving files from one level up to the project root
      },
      headers: {
        "Cross-Origin-Opener-Policy": "same-origin",
        "Cross-Origin-Embedder-Policy": "require-corp",
      },
    },
    plugins: [
      react(),
      tailwindcss(),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
      dedupe: ["@tensorflow/tfjs"]
    },
    optimizeDeps: {
      exclude: ['onnxruntime-web']
    }
  };
});
