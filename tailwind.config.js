/** Every colour is a variable in src/index.css, so light and dark share one set of names. */
const color = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    fontFamily: {
      // Its capital I has small bars, so "AI" never reads as "Al".
      sans: ['"Schibsted Grotesk Variable"', "system-ui", "sans-serif"],
      urdu: ['"Noto Nastaliq Urdu Subset"', '"Noto Nastaliq Urdu"', "serif"],
    },
    extend: {
      colors: {
        page: color("page"),
        surface: color("surface"),
        ink: color("ink"),
        soft: color("soft"),
        line: color("line"),
        accent: color("accent"),
        tint: color("tint"),
        sand: color("sand"),
        warn: color("warn"),
      },
      borderColor: { DEFAULT: color("line") },
      maxWidth: { page: "74rem" },
      screens: { xs: "420px" },
    },
  },
  plugins: [],
};
