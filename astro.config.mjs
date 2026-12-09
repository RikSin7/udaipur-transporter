// @ts-check
import { cpSync, existsSync } from "node:fs";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

import sitemap from "@astrojs/sitemap";

/**
 * Mirrors src/assets into dist/assets after build so Decap CMS (/admin/)
 * can resolve relative ../../assets/... paths while public pages keep using
 * Astro's optimized /_astro/*.webp assets.
 * @returns {import("astro").AstroIntegration}
 */
function copyAssetsForCms() {
  return {
    name: "copy-assets-for-cms",
    hooks: {
      "astro:build:done": ({ dir, logger }) => {
        const srcDir = fileURLToPath(new URL("./src/assets", import.meta.url));
        if (!existsSync(srcDir)) return;

        const destDir = fileURLToPath(new URL("assets/", dir));
        cpSync(srcDir, destDir, {
          recursive: true,
          filter: (src) => basename(src) !== ".DS_Store",
        });
        logger.info("Copied src/assets -> dist/assets for Decap CMS previews");
      },
    },
  };
}

// https://astro.build/config
export default defineConfig({
  site: process.env.URL || "https://cabsinudaipur.com",
  vite: {
    plugins: [tailwindcss()],
  },
  server: {
    host: true,
  },

  integrations: [sitemap(), copyAssetsForCms()],
  redirects: {
    "/enquiry": "/contact/#enquiry-form-section",
  },
});
