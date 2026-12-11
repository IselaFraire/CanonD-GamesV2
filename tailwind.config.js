// tailwind.config.js
// Nota: El proyecto utiliza Tailwind CSS v4 (@tailwindcss/postcss).
// La fuente única de verdad de colores, sombras y tipografías vive en el bloque @theme de src/index.css.
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  plugins: [],
};
