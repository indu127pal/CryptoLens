import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#06d6a0",
          dim: "#06d6a015",
          dark: "#04a87e",
          glow: "#06d6a040",
        },
        surface: {
          DEFAULT: "#080b12",
          card: "#0d1220",
          elevated: "#131929",
          border: "#ffffff0d",
          hover: "#ffffff08",
        },
        up: "#10b981",
        down: "#ef4444",
      },
      backgroundImage: {
        "gradient-brand": "linear-gradient(135deg, #06d6a0 0%, #4cc9f0 100%)",
        "gradient-card": "linear-gradient(135deg, #0d1220 0%, #131929 100%)",
        "gradient-dark": "linear-gradient(180deg, #080b12 0%, #0a0f1c 100%)",
      },
      boxShadow: {
        "brand-glow": "0 0 30px #06d6a025",
        "card": "0 4px 24px #00000040",
        "card-hover": "0 8px 40px #00000060",
      },
      animation: {
        "ticker": "ticker 35s linear infinite",
        "fade-in": "fadeIn 0.3s ease",
        "slide-up": "slideUp 0.3s ease",
        "pulse-slow": "pulse 3s ease-in-out infinite",
        "shimmer": "shimmer 1.5s infinite",
      },
      keyframes: {
        ticker: { "0%": { transform: "translateX(0)" }, "100%": { transform: "translateX(-50%)" } },
        fadeIn: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        slideUp: { "0%": { opacity: "0", transform: "translateY(12px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        shimmer: { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
      },
    },
  },
  plugins: [],
};

export default config;
