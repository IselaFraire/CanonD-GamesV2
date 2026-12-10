// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // <-- Debe cubrir todos los componentes y páginas
  ],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "sans-serif"],
        heading: ['"Chakra Petch"', "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      colors: {
        neon: {
          pink: "#ff2a75",
          cyan: "#00e5ff",
          yellow: "#ffe600",
          green: "#39ff14",
          dark: "#050508",
        },
      },
      boxShadow: {
        "neon-pink":
          "0 0 15px rgba(255, 42, 119, 0.5), 0 0 30px rgba(255, 42, 119, 0.2)",
        "neon-cyan":
          "0 0 15px rgba(0, 229, 255, 0.5), 0 0 30px rgba(0, 229, 255, 0.2)",
        "neon-yellow":
          "0 0 15px rgba(255, 230, 0, 0.5), 0 0 30px rgba(255, 230, 0, 0.2)",
        "neon-green":
          "0 0 15px rgba(57, 255, 20, 0.5), 0 0 30px rgba(57, 255, 20, 0.2)",
      },
    },
  },
  plugins: [],
};
