import { readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

/** The page description says how many lines there are; it is counted from the data so it cannot go stale. */
const lineCount = (): Plugin => ({
  name: "line-count",
  transformIndexHtml: (html) => html.replaceAll("%LINES%", String(JSON.parse(readFileSync("data/events.json", "utf8")).length)),
});

export default defineConfig({
  plugins: [react(), lineCount()],
  build: { outDir: "dist", sourcemap: false },
  server: { port: 5173 },
});
