import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vite"

import { deterministic } from "./tools/deterministic"

const ui = fileURLToPath(new URL("../../packages/ui/src", import.meta.url))

export default defineConfig({
  plugins: [react(), tailwindcss(), deterministic()],
  base: "./",
  resolve: {
    alias: [
      { find: "@workspace/ui/globals.css", replacement: `${ui}/styles/globals.css` },
      { find: /^@workspace\/ui\/(.*)$/, replacement: `${ui}/$1` },
    ],
  },
  build: {
    outDir: "film/app",
    emptyOutDir: true,
    cssCodeSplit: false,
    assetsInlineLimit: 0,
    rollupOptions: {
      input: fileURLToPath(new URL("src/main.tsx", import.meta.url)),
      output: {
        entryFileNames: "film.js",
        chunkFileNames: "[name].js",
        assetFileNames: (asset) => (asset.names?.[0]?.endsWith(".css") ? "film.css" : "[name][extname]"),
      },
    },
  },
})
