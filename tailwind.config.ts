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
        alabaster: "#FAF9F6",
        surface: "#FFFFFF",
        ink: {
          DEFAULT: "#18181B",
          muted: "#52525B",
          subtle: "#71717A",
        },
        line: "#E7E5E0",
        crimson: {
          50: "#FEF3F2",
          100: "#FEE4E2",
          500: "#F04438",
          600: "#D92D20",
          700: "#B42318",
        },
        jade: {
          50: "#ECFDF5",
          600: "#059669",
          700: "#047857",
        },
        amberjp: {
          50: "#FFFBEB",
          600: "#D97706",
          700: "#B45309",
        },
        proxy: {
          50: "#EEF2FF",
          600: "#4F46E5",
          700: "#4338CA",
        },
      },
      fontFamily: {
        sans: ["var(--font-be-vietnam)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        gallery: "0 1px 2px rgba(24,24,27,0.04), 0 8px 24px -12px rgba(24,24,27,0.08)",
        "gallery-hover": "0 4px 12px rgba(24,24,27,0.06), 0 16px 32px -12px rgba(24,24,27,0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
