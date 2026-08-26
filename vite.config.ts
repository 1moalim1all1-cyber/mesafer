import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Set to '/' instead if you later attach a custom domain
  // (like eldalel-elshamel.online) — the app would then live at the domain root.
  base: '/mesafer/',
});
