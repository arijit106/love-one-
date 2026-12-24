import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "var(--font-bengali)", "var(--font-devanagari)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "var(--font-bengali)", "var(--font-devanagari)", "Georgia", "serif"],
        script: ["var(--font-script)", "var(--font-serif)", "cursive"],
      },
      colors: {
        rosewood: {
          50: "#FFF5F7",
          100: "#FFE6EC",
          200: "#FFCCD9",
          300: "#FFA1BA",
          400: "#F46891",
          500: "#DF3A6D",
          600: "#C52256",
          700: "#A41645",
          800: "#89153D",
          900: "#4A1228",
          950: "#2B0C18",
        },
        cream: {
          50: "#FFFDFB",
          100: "#FFF8F5",
          200: "#FBECE6",
          300: "#F4DDD2",
        },
        champagne: {
          300: "#E8C8A9",
          400: "#D4A373",
          500: "#B88450",
        },
      },
      boxShadow: {
        soft: "0 12px 40px -12px rgba(74, 18, 40, 0.12)",
        luxe: "0 24px 60px -16px rgba(74, 18, 40, 0.18)",
        glow: "0 0 40px -8px rgba(223, 58, 109, 0.35)",
      },
      keyframes: {
        floatSlow: {
          "0%, 100%": { transform: "translateY(0px) rotate(0deg)" },
          "50%": { transform: "translateY(-14px) rotate(3deg)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "0.75", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.04)" },
        },
      },
      animation: {
        "float-slow": "floatSlow 6s ease-in-out infinite",
        shimmer: "shimmer 2.2s linear infinite",
        "pulse-soft": "pulseSoft 3s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
