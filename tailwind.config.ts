import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/state/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "rgb(var(--rgb-canvas) / <alpha-value>)",
        surface: "rgb(var(--rgb-surface) / <alpha-value>)",
        elevated: "rgb(var(--rgb-elevated) / <alpha-value>)",
        borderSubtle: "rgb(var(--rgb-border-subtle) / <alpha-value>)",
        borderStrong: "rgb(var(--rgb-border-strong) / <alpha-value>)",
        textPrimary: "rgb(var(--rgb-text-primary) / <alpha-value>)",
        textSecondary: "rgb(var(--rgb-text-secondary) / <alpha-value>)",
        textMuted: "rgb(var(--rgb-text-muted) / <alpha-value>)",
        accentTheory: "rgb(var(--rgb-accent-theory) / <alpha-value>)",
        accentPractical: "rgb(var(--rgb-accent-practical) / <alpha-value>)",
        accentBridge: "rgb(var(--rgb-accent-bridge) / <alpha-value>)",
        accentXp: "rgb(var(--rgb-accent-xp) / <alpha-value>)",
        danger: "rgb(var(--rgb-accent-danger) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
