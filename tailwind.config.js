/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans Variable"', "Plus Jakarta Sans", "system-ui", "sans-serif"],
      },
      colors: {
        ink: {
          DEFAULT: "#14161a",
          soft: "#3c4450",
          mute: "#7c8797",
        },
        brand: {
          DEFAULT: "#0a7fe0",
          50: "#eef8ff",
          100: "#d9eeff",
          200: "#b9e1ff",
          300: "#87cfff",
          400: "#4fb5fb",
          500: "#2698ef",
          600: "#0a7fe0",
          700: "#0466bf",
          800: "#08549b",
          900: "#0c457d",
        },
        shell: "#f2f6fb",
        paper: "#fbfcff",
        sand: "#e7eef7",
        accent: "#0a7fe0",
        star: "#f5b544",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.75rem",
      },
      boxShadow: {
        card: "0 18px 45px -22px rgba(12, 38, 66, 0.24)",
        float: "0 24px 70px -30px rgba(9, 42, 78, 0.38)",
        nav: "0 20px 45px -18px rgba(7, 45, 88, 0.42)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: 0, transform: "translateY(14px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        "sheet-up": {
          "0%": { transform: "translateY(100%)" },
          "100%": { transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
      animation: {
        "fade-up": "fade-up .5s cubic-bezier(.22,.8,.32,1) both",
        "fade-in": "fade-in .4s ease-out both",
        "sheet-up": "sheet-up .38s cubic-bezier(.22,.8,.32,1) both",
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
