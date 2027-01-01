import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" lets the built site work from any folder (GitHub Pages project sites, subpaths, etc.)
export default defineConfig({ base: "./", plugins: [react()] });
