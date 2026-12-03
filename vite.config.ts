import { defineConfig } from "vitest/config";
import { resolve } from "node:path";

export default defineConfig({
  base: "./",
  build: {
    target: "es2022",
    // The modulePreload polyfill touches `document` at load time, which breaks cubing's scramble Web Worker.
    modulePreload: false,
    cssCodeSplit: false,
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, "index.html"),
        learn: resolve(import.meta.dirname, "learn.html"),
        algs: resolve(import.meta.dirname, "algs.html"),
        timer: resolve(import.meta.dirname, "timer.html"),
      },
    },
  },
  worker: { format: "es" },
  test: { environment: "node", include: ["tests/**/*.test.ts"] },
});
