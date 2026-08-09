import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        hud: {
          bg: "rgba(15, 17, 23, 0.82)",
          border: "rgba(255, 255, 255, 0.08)",
          accent: "#6366f1",
          success: "#22c55e",
          warning: "#f59e0b",
          danger: "#ef4444",
        },
      },
      backdropBlur: {
        hud: "20px",
      },
    },
  },
  plugins: [],
};

export default config;
