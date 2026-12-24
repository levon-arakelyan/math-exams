import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/** GitHub Pages serves the site from a folder named after the repository. */
const PUBLISHED_FOLDER = '/math-exams/';
const LOCAL_FOLDER = '/';

export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? PUBLISHED_FOLDER : LOCAL_FOLDER,
  plugins: [react()],
}));
