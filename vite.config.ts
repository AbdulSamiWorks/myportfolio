import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { siteFiles } from "./build/site-files.ts";

export default defineConfig({
  plugins: [react(), siteFiles()],
  build: {
    outDir: "dist",
    target: "es2020",
  },
});
