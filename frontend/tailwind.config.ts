import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        // Champagne gold accent — spec: #C69A5B
        gold: {
          50: "#FBF7EF",
          100: "#F5EBD8",
          200: "#EBD9B8",
          300: "#DEC48F",
          400: "#D2B073",
          500: "#C69A5B",
          600: "#A97F45",
          700: "#8A6438",
          800: "#6E4E2E",
          900: "#5C4228",
          950: "#33240F",
        },
        // Warm neutrals — "rose" scale repurposed as taupe/espresso for the
        // ivory-champagne luxury palette (keeps existing rose-* classes cohesive)
        rose: {
          50: "#F7F3EE",
          100: "#EFE9E1",
          200: "#E2D8CC",
          300: "#CBBCA9",
          400: "#AE9C87",
          500: "#8A7968",
          600: "#6E5F51",
          700: "#574A3E",
          800: "#413730",
          900: "#2C2520",
          950: "#1B1714",
        },
        // Luxury neutrals — spec tokens
        ivory: {
          DEFAULT: "#F7F1E8",
          dark: "#F1E8DA",
        },
        cream: {
          DEFAULT: "#EFE3D4",
          light: "#F5EDE1",
          dark: "#E4D5C0",
        },
        sand: {
          DEFAULT: "#DCC5A8",
          light: "#EADFCB",
          dark: "#C9AE8C",
        },
        charcoal: {
          DEFAULT: "#292521",
          light: "#3E3833",
          dark: "#1D1A17",
        },
        taupe: {
          DEFAULT: "#8A7968",
          light: "#A89885",
          dark: "#6E5F51",
        },
      },
      fontFamily: {
        sans: ["var(--font-jost)", "system-ui", "sans-serif"],
        display: ["var(--font-cormorant)", "Georgia", "serif"],
      },
      letterSpacing: {
        widest2: "0.35em",
      },
    },
  },
  plugins: [],
};
export default config;
