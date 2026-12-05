/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        lavender: "#9B82BC",
        cream: "#F8F5F0",
        charcoal: "#302B35",
      },
      fontFamily: {
        // Outfit for crisp, geometric headings
        serif: ['"Outfit"', "system-ui", "sans-serif"],
        // Plus Jakarta Sans for highly readable body text
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
