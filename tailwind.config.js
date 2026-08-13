/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],

  presets: [require("nativewind/preset")],

  theme: {
    extend: {
      colors: {
        primary: "#446153",
        secondary: "#4f6072",
        tertiary: "#8a492e",
        background: "#F7F5F1",
        surface: "#FFFFFF",
        "surface-container": "#f1edea",
        "surface-container-highest": "#e6e2de",
        "border-subtle": "#E5E1D8",
        "text-secondary": "#7A756D",
        "surface-alt": "#FBF9F6",
        "accent-sage": "#5C7A6B",
        "primary-fixed": "#c9ead8",
        "on-primary-fixed": "#032015",
        error: "#ba1a1a",
        "error-container": "#ffdad6",
        "on-background": "#1c1b1a",
      },

      spacing: {
        xs: "8px",
        sm: "12px",
        md: "16px",
        lg: "24px",
        base: "4px",
      },
    },
  },

  plugins: [],
};
