import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#14211b",
        muted: "#728078",
        canvas: "#f5f7f4",
        forest: "#1d6b4d",
        mint: "#e8f4ec",
      },
      boxShadow: {
        card: "0 2px 12px rgba(24, 44, 34, 0.045)",
      },
    },
  },
  plugins: [],
};

export default config;
