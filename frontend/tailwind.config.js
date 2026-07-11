/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eefdf5", 100: "#d6f9e6", 400: "#34d399",
          500: "#10b981", 600: "#059669", 700: "#047857",
        },
        ink: {
          900: "#0b0f16", 800: "#111827", 700: "#1a2233",
          600: "#232d40", 500: "#3a4a63",
        },
      },
    },
  },
  plugins: [],
};
