/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    fontFamily: {
      // Dela Gothic One has a real "I", so "AI" never reads as "Al".
      display: ['"Dela Gothic One"', '"Space Grotesk Variable"', "sans-serif"],
      sans: ['"Space Grotesk Variable"', "system-ui", "sans-serif"],
      urdu: ['"Noto Nastaliq Urdu Subset"', '"Noto Nastaliq Urdu"', "serif"],
    },
    extend: {
      colors: {
        cream: "#FEFFF0",
        ink: "#0A0A0A",
        sun: "#FACC15",
        cobalt: "#2563EB",
        sky: "#DBEAFE",
        leaf: "#B9F2C6",
        coral: "#FFA48E",
      },
      boxShadow: {
        block: "6px 6px 0 0 #0A0A0A",
        "block-sm": "4px 4px 0 0 #0A0A0A",
        "block-lg": "10px 10px 0 0 #0A0A0A",
      },
      maxWidth: {
        page: "77.5rem",
      },
      screens: {
        xs: "420px",
      },
    },
  },
  plugins: [],
};
