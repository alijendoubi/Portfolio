import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./effects/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#0a0a0a",
        "card-bg": "#111111",
        "card-border": "#1a1a1a",
        "text-primary": "#e0e0e0",
        "text-dim": "#666666",
        cyan: "#00ffd5",
        green: "#39ff14",
        "accent-red": "#ff3366",
        "accent-purple": "#a855f7",
      },
      fontFamily: {
        mono: ["var(--font-jetbrains)", "monospace"],
        sans: ["var(--font-inter)", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
