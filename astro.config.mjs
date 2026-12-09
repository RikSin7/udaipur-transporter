// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

import sitemap from "@astrojs/sitemap";

// https://astro.build/config
export default defineConfig({
  site: process.env.URL || "https://cabsinudaipur.com",
  vite: {
    plugins: [tailwindcss()],
  },
  server: {
    host: true,
  },

  integrations: [sitemap()],
  redirects: {
    "/enquiry": "/contact/#enquiry-form-section",
  },
});
