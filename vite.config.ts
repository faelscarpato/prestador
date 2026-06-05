import { defineConfig } from 'vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite'; // <- O caminho e a função corretos
import viteReact from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    tanstackStart(), // Plugin oficial do TanStack Start
    viteReact(),     // Plugin oficial do React
    tsconfigPaths(), // Resolução de caminhos (paths) do TypeScript
tailwindcss(),
  ],
  server: {
    port: 5173,
    strictPort: false,
  }
});