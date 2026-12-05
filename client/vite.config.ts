import { defineConfig } from 'vite';

// `--mode pages` builds for GitHub Pages, which serves the game from /Apex-Rush/. Kept out of env vars on purpose:
// Git Bash rewrites values like "/Apex-Rush/" into Windows paths.
export default defineConfig(({ mode }) => ({
  base: mode === 'pages' ? '/Apex-Rush/' : '/',
  server: { port: 5180, strictPort: true },
  build: { target: 'es2022', chunkSizeWarningLimit: 1500 },
}));
