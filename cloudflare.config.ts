import { defineConfig } from "cf/config";

// Publishes the built site (_site/, made from website/) as plain files. imagezoom.yellowgorilla.net is
// attached in the Cloudflare dashboard, under this Worker's Domains.
export default defineConfig({
  worker: {
    name: "imagezoom-website",
    compatibilityDate: "2026-12-28",
    workersDev: false,
    previewUrls: false,
    assets: {
      // Serve pages at their exact names, such as /install/install.html.
      htmlHandling: "none",
      notFoundHandling: "none",
    },
  },
});
