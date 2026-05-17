/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        body: ["Inter", "sans-serif"],
        display: ["Instrument Serif", "serif"],
      },
      colors: {
        bg: "hsl(var(--bg-hsl))",
        surface: "hsl(var(--surface-hsl))",
        "text-primary": "hsl(var(--text-hsl))",
        muted: "hsl(var(--muted-hsl))",
        stroke: "hsl(var(--stroke-hsl))",
      },
    },
  },
  plugins: [],
};
