/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    fontFamily: {
      codefont: ['"Space Grotesk"', "sans-serif"],
    },
    extend: {
      colors: {
        cream: "#FEFFF0",
        ink: "#0A0A0A",
        accent: {
          DEFAULT: "#2563eb", // blue-600
          soft: "#dbeafe", // blue-100
        },
        sun: "#FACC15", // yellow-400
      },
      boxShadow: {
        neo: "4px 4px 0px 0px rgba(0,0,0,1)",
        "neo-lg": "6px 6px 0px 0px rgba(0,0,0,1)",
        "neo-xl": "10px 10px 0px 0px rgba(0,0,0,1)",
        "neo-sun": "5px 5px 0px 0px #FACC15",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      animation: {
        marquee: "marquee 30s linear infinite",
        "fade-up": "fade-up 0.5s ease-out both",
        float: "float 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
