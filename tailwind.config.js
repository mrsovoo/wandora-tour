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
          DEFAULT: "#101113",
          soft: "#3d4046",
          mute: "#82868f",
        },
        shell: "#f1f1ee",
        paper: "#fafaf8",
        sand: "#efeee9",
        accent: "#c8f169",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.75rem",
      },
      boxShadow: {
        card: "0 18px 45px -22px rgba(16, 17, 19, 0.28)",
        float: "0 24px 70px -30px rgba(16, 17, 19, 0.45)",
        nav: "0 20px 45px -18px rgba(16, 17, 19, 0.55)",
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
