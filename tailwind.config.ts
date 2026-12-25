import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#173B54", teal: "#168B89", mint: "#E9F5F2", canvas: "#F6F8FB", rose: "#D6A3B6"
      },
      fontFamily: { sans: ["Arial", "sans-serif"] }
    }
  },
  plugins: []
} satisfies Config;
