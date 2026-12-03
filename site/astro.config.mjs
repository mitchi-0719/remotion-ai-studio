import process from "node:process";
import { defineConfig } from "astro/config";

const local = process.env.REMOTION_DOCS_LOCAL === "1";

export default defineConfig({
  site: "https://mitchi-0719.github.io",
  base: local ? "/" : "/remotion-ai-studio/",
  outDir: local ? "../build/docs-local" : "../build/docs",
  publicDir: "../build/docs-assets",
  trailingSlash: "ignore",
});
