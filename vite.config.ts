import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Default base '/' works if you deploy with a custom domain (like
  // eldalel-elshamel.online) — the app lives at the domain root.
  // If you deploy WITHOUT a custom domain (i.e. at
  // https://username.github.io/repo-name/), uncomment and set this:
  // base: '/repo-name/',
});
