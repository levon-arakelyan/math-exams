import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/** The site has its own address (study.matexams.com), so it is at the root of it. */
export default defineConfig({ plugins: [react()] });
