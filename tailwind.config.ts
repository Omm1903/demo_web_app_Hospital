import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "var(--navy)", teal: "var(--theme-primary)", mint: "var(--theme-soft)", canvas: "var(--canvas)", rose: "#D6A3B6", themeInk: "var(--theme-primary-ink)", themeOnPrimary: "var(--theme-primary-text)"
      },
      fontFamily: { sans: ["Arial", "sans-serif"] }
    }
  },
  plugins: []
} satisfies Config;
