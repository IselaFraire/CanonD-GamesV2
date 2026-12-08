import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Normaliza VITE_BASE_PATH para desarrollo local ("/") y subrutas en GitHub Pages ("/NombreRepo/")
const rawBasePath = process.env.VITE_BASE_PATH?.trim();
const normalizedBase =
  rawBasePath && rawBasePath !== "/"
    ? `${rawBasePath.startsWith("/") ? "" : "/"}${rawBasePath}${rawBasePath.endsWith("/") ? "" : "/"}`
    : "/";

// https://vite.dev/config/
export default defineConfig({
  base: normalizedBase,
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "vendor-firebase",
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
