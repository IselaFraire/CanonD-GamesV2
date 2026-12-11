import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Normaliza VITE_BASE_PATH para desarrollo local ("/") y subrutas en GitHub Pages ("/NombreRepo/")
const rawBasePath = process.env.VITE_BASE_PATH?.trim();
const normalizedBase =
  rawBasePath && rawBasePath !== "/"
    ? `${rawBasePath.startsWith("/") ? "" : "/"}${rawBasePath}${rawBasePath.endsWith("/") ? "" : "/"}`
    : "/";

// URL pública absoluta para metadatos Open Graph / Twitter Card (requieren URL con https://)
const rawSiteUrl = process.env.VITE_SITE_URL?.trim();
const defaultSiteOrigin = "https://iselafraire.github.io";
const normalizedSiteUrl = rawSiteUrl
  ? `${rawSiteUrl.replace(/\/+$/, "")}/`
  : `${defaultSiteOrigin}${normalizedBase}`;

// https://vite.dev/config/
export default defineConfig({
  base: normalizedBase,
  plugins: [
    react(),
    {
      name: "html-site-url",
      transformIndexHtml(html) {
        return html.replaceAll("__SITE_URL__", normalizedSiteUrl);
      },
    },
  ],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "vendor-firebase-firestore",
              test: /node_modules[\\/]@?firebase[\\/]firestore/,
            },
            {
              name: "vendor-firebase-core",
              test: /node_modules[\\/]@?firebase/,
            },
            {
              name: "vendor-react",
              test: /node_modules[\\/](react|react-dom|react-router)/,
            },
          ],
        },
      },
    },
  },
});
