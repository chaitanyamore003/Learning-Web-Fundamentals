/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],

  theme: {
    extend: {
      colors: {
        // Existing colors - backward compatibility
        lavender: "#9B82BC",
        cream: "#F8F5F0",
        charcoal: "#302B35",

        // Blissora brand identity
        brand: {
          DEFAULT: "#51366D",
          hover: "#402654",
          accent: "#BCA8D4",
          soft: "#F5F1F8",
        },

        // Semantic interface colors
        canvas: "#FAF9F6",
        surface: "#FFFFFF",
        ink: "#242126",
        muted: "#625D66",
        line: "#E5E0E7",

        // Feedback states
        success: {
          DEFAULT: "#237A57",
          soft: "#EAF6EF",
        },
        warning: {
          DEFAULT: "#925B16",
          soft: "#FFF5E4",
        },
        danger: {
          DEFAULT: "#B42318",
          soft: "#FEF0EF",
        },
      },

      fontFamily: {
        // Body text, navigation and forms
        sans: ["Inter", "system-ui", "sans-serif"],

        // Modern, professional headings
        display: ["Manrope", "system-ui", "sans-serif"],

        // Compatibility with existing heading classes
        serif: ["Manrope", "system-ui", "sans-serif"],

        // Premium editorial typography
        editorial: ['"Cormorant Garamond"', "Georgia", "serif"],
      },

      letterSpacing: {
        headline: "-0.045em",
        eyebrow: "0.12em",
      },

      maxWidth: {
        content: "80rem",
      },

      borderRadius: {
        card: "1rem",
        panel: "1.5rem",
      },

      boxShadow: {
        soft: "0 2px 8px rgba(36, 33, 38, 0.04)",
        card: "0 8px 28px rgba(36, 33, 38, 0.07)",
        floating: "0 16px 48px rgba(36, 33, 38, 0.12)",
      },
    },
  },

  plugins: [],
};
