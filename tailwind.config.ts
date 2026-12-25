import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        garage: {
          bg: "#0b0d10",
          surface: "#12161c",
          card: "#171c24",
          elevated: "#1f2631",
          border: "#2a3342",
          ink: "#f3f5f8",
          muted: "#9aa5b6",
        },
        hd: {
          orange: "#f97316",
          amber: "#fb923c",
          rust: "#c2410c",
        },
      },
      fontFamily: {
        sans: [
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "Liberation Mono",
          "monospace",
        ],
      },
    },
  },
  plugins: [],
} satisfies Config;
