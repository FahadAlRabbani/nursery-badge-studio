import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Relative asset paths so the built app works from any sub-folder.
  base: './',
  test: {
    environment: 'jsdom',
    // Lets Testing Library clean up the DOM after each test automatically.
    globals: true,
  },
});
